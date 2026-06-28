from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta
import logging
import uuid
import secrets
import bcrypt
import httpx

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

PLATFORM_FEE = float(os.environ.get('PLATFORM_FEE_PERCENT', '1.5'))
EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

app = FastAPI(title="Nirapod Lenden API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("nirapod")


def now_utc():
    return datetime.now(timezone.utc)


def iso(dt: datetime) -> str:
    return dt.isoformat()


def gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def public_user(doc: dict) -> dict:
    if not doc:
        return doc
    doc = dict(doc)
    doc.pop("_id", None)
    doc.pop("password_hash", None)
    return doc


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
class RegisterInput(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str
    role: Literal["buyer", "seller"] = "buyer"
    seller_tier: Optional[Literal["merchant", "small_trader", "big_trader"]] = None
    buyer_tier: Optional[Literal["general", "premium"]] = "general"


class LoginInput(BaseModel):
    identifier: str  # email or phone
    password: str


class GoogleSessionInput(BaseModel):
    session_id: str


class VerificationInput(BaseModel):
    full_name: str
    nid_number: str
    business_name: Optional[str] = None
    address: str
    phone: str


class ListingInput(BaseModel):
    title: str
    description: str
    price: float
    category: str
    condition: Literal["new", "used"] = "used"
    location: str
    images: List[str] = []


class TransactionInput(BaseModel):
    type: Literal["sell_safely", "buy_safely", "custom", "contract"]
    title: str
    description: str
    amount: float
    counterparty_identifier: Optional[str] = None  # email or phone of the other party
    payment_method: Literal["bkash", "nagad", "rocket"] = "bkash"
    terms: Optional[str] = None
    listing_id: Optional[str] = None


class FundInput(BaseModel):
    payment_method: Literal["bkash", "nagad", "rocket"] = "bkash"
    account_number: str
    txn_pin: Optional[str] = None


class DisputeInput(BaseModel):
    reason: str


class ResolveInput(BaseModel):
    decision: Literal["release", "refund"]
    note: Optional[str] = None


class WithdrawInput(BaseModel):
    amount: float
    method: Literal["bkash", "nagad", "rocket"] = "bkash"
    account_number: str


# ---------------------------------------------------------------------------
# Auth helpers
# ---------------------------------------------------------------------------
async def create_session(user_id: str) -> str:
    token = f"sess_{secrets.token_urlsafe(32)}"
    await db.user_sessions.insert_one({
        "session_token": token,
        "user_id": user_id,
        "expires_at": iso(now_utc() + timedelta(days=7)),
        "created_at": iso(now_utc()),
    })
    return token


def set_session_cookie(response: Response, token: str):
    response.set_cookie(
        key="session_token", value=token, httponly=True,
        secure=True, samesite="none", max_age=7 * 24 * 3600, path="/",
    )


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("session_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session = await db.user_sessions.find_one({"session_token": token})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")

    expires_at = session["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < now_utc():
        raise HTTPException(status_code=401, detail="Session expired")

    user = await db.users.find_one({"user_id": session["user_id"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return public_user(user)


async def require_role(request: Request, roles: List[str]) -> dict:
    user = await get_current_user(request)
    if user.get("role") not in roles:
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    return user


async def admin_required(request: Request) -> dict:
    return await require_role(request, ["admin", "moderator"])


# ---------------------------------------------------------------------------
# Auth endpoints
# ---------------------------------------------------------------------------
@api_router.post("/auth/register")
async def register(data: RegisterInput, response: Response):
    if not data.email and not data.phone:
        raise HTTPException(status_code=400, detail="Email or phone is required")
    email = data.email.lower().strip() if data.email else None
    phone = data.phone.strip() if data.phone else None

    query = {"$or": []}
    if email:
        query["$or"].append({"email": email})
    if phone:
        query["$or"].append({"phone": phone})
    if await db.users.find_one(query):
        raise HTTPException(status_code=400, detail="An account with this email or phone already exists")

    user_id = gen_id("user")
    doc = {
        "user_id": user_id,
        "name": data.name.strip(),
        "email": email,
        "phone": phone,
        "password_hash": hash_password(data.password),
        "role": data.role,
        "seller_tier": data.seller_tier if data.role == "seller" else None,
        "buyer_tier": data.buyer_tier if data.role == "buyer" else None,
        "is_verified": False,
        "verification_status": "none",
        "wallet_balance": 0.0,
        "picture": None,
        "auth_provider": "password",
        "created_at": iso(now_utc()),
    }
    await db.users.insert_one(doc)
    token = await create_session(user_id)
    set_session_cookie(response, token)
    return {"token": token, "user": public_user(doc)}


@api_router.post("/auth/login")
async def login(data: LoginInput, response: Response):
    ident = data.identifier.lower().strip()
    user = await db.users.find_one({"$or": [{"email": ident}, {"phone": data.identifier.strip()}]})
    if not user or not user.get("password_hash"):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = await create_session(user["user_id"])
    set_session_cookie(response, token)
    return {"token": token, "user": public_user(user)}


@api_router.post("/auth/google/session")
async def google_session(data: GoogleSessionInput, response: Response):
    async with httpx.AsyncClient() as hc:
        r = await hc.get(EMERGENT_SESSION_URL, headers={"X-Session-ID": data.session_id})
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid Google session")
    info = r.json()
    email = info.get("email", "").lower().strip()
    user = await db.users.find_one({"email": email})
    if not user:
        user_id = gen_id("user")
        user = {
            "user_id": user_id,
            "name": info.get("name", "User"),
            "email": email,
            "phone": None,
            "password_hash": None,
            "role": "buyer",
            "seller_tier": None,
            "buyer_tier": "general",
            "is_verified": False,
            "verification_status": "none",
            "wallet_balance": 0.0,
            "picture": info.get("picture"),
            "auth_provider": "google",
            "created_at": iso(now_utc()),
        }
        await db.users.insert_one(user)
    else:
        if info.get("picture") and not user.get("picture"):
            await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"picture": info["picture"]}})
    token = await create_session(user["user_id"])
    set_session_cookie(response, token)
    return {"token": token, "user": public_user(user)}


@api_router.get("/auth/me")
async def me(request: Request):
    return await get_current_user(request)


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ---------------------------------------------------------------------------
# Profile / role selection
# ---------------------------------------------------------------------------
class RoleSwitchInput(BaseModel):
    role: Literal["buyer", "seller"]
    seller_tier: Optional[Literal["merchant", "small_trader", "big_trader"]] = None


@api_router.post("/profile/role")
async def switch_role(data: RoleSwitchInput, request: Request):
    user = await get_current_user(request)
    if user["role"] in ("admin", "moderator"):
        raise HTTPException(status_code=403, detail="Admins cannot switch role")
    update = {"role": data.role}
    if data.role == "seller":
        update["seller_tier"] = data.seller_tier or "small_trader"
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": update})
    fresh = await db.users.find_one({"user_id": user["user_id"]})
    return public_user(fresh)


# ---------------------------------------------------------------------------
# Seller verification
# ---------------------------------------------------------------------------
@api_router.post("/seller/apply-verification")
async def apply_verification(data: VerificationInput, request: Request):
    user = await get_current_user(request)
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {
            "verification_status": "pending",
            "verification_data": data.model_dump(),
            "verification_submitted_at": iso(now_utc()),
        }},
    )
    fresh = await db.users.find_one({"user_id": user["user_id"]})
    return public_user(fresh)


# ---------------------------------------------------------------------------
# Marketplace listings
# ---------------------------------------------------------------------------
CATEGORIES = [
    "Electronics", "Mobile Phones", "Vehicles", "Property", "Home & Living",
    "Fashion", "Computers", "Business & Industry", "Pets & Animals", "Others",
]


@api_router.get("/categories")
async def categories():
    return CATEGORIES


@api_router.get("/listings")
async def list_listings(q: Optional[str] = None, category: Optional[str] = None,
                        condition: Optional[str] = None, min_price: Optional[float] = None,
                        max_price: Optional[float] = None, sort: Optional[str] = "newest"):
    query = {"status": "active"}
    if category:
        query["category"] = category
    if condition:
        query["condition"] = condition
    if q:
        query["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
        ]
    if min_price is not None or max_price is not None:
        query["price"] = {}
        if min_price is not None:
            query["price"]["$gte"] = min_price
        if max_price is not None:
            query["price"]["$lte"] = max_price
    sort_field = ("price", 1) if sort == "price_low" else ("price", -1) if sort == "price_high" else ("created_at", -1)
    docs = await db.listings.find(query, {"_id": 0}).sort([sort_field]).to_list(200)
    return docs


@api_router.get("/listings/{listing_id}")
async def get_listing(listing_id: str):
    doc = await db.listings.find_one({"listing_id": listing_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Listing not found")
    seller = await db.users.find_one({"user_id": doc["seller_id"]}, {"_id": 0})
    doc["seller"] = {
        "user_id": seller["user_id"], "name": seller["name"],
        "is_verified": seller.get("is_verified"), "seller_tier": seller.get("seller_tier"),
        "picture": seller.get("picture"),
    } if seller else None
    return doc


@api_router.post("/listings")
async def create_listing(data: ListingInput, request: Request):
    user = await get_current_user(request)
    if user.get("role") != "seller":
        raise HTTPException(status_code=403, detail="Only sellers can create listings")
    if not user.get("is_verified"):
        raise HTTPException(status_code=403, detail="Only verified sellers can post listings. Please complete verification.")
    listing_id = gen_id("lst")
    doc = {
        "listing_id": listing_id,
        "seller_id": user["user_id"],
        "seller_name": user["name"],
        "seller_verified": True,
        **data.model_dump(),
        "status": "active",
        "created_at": iso(now_utc()),
    }
    await db.listings.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.delete("/listings/{listing_id}")
async def delete_listing(listing_id: str, request: Request):
    user = await get_current_user(request)
    listing = await db.listings.find_one({"listing_id": listing_id})
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing["seller_id"] != user["user_id"] and user["role"] not in ("admin", "moderator"):
        raise HTTPException(status_code=403, detail="Not allowed")
    await db.listings.delete_one({"listing_id": listing_id})
    return {"ok": True}


@api_router.get("/my/listings")
async def my_listings(request: Request):
    user = await get_current_user(request)
    return await db.listings.find({"seller_id": user["user_id"]}, {"_id": 0}).sort([("created_at", -1)]).to_list(200)


# ---------------------------------------------------------------------------
# Escrow transactions
# ---------------------------------------------------------------------------
def add_history(status: str, note: str = "") -> dict:
    return {"status": status, "note": note, "at": iso(now_utc())}


async def serialize_txn(doc: dict) -> dict:
    doc = dict(doc)
    doc.pop("_id", None)
    buyer = await db.users.find_one({"user_id": doc["buyer_id"]}, {"_id": 0, "name": 1, "user_id": 1, "is_verified": 1})
    seller = await db.users.find_one({"user_id": doc["seller_id"]}, {"_id": 0, "name": 1, "user_id": 1, "is_verified": 1})
    doc["buyer"] = buyer
    doc["seller"] = seller
    return doc


@api_router.post("/transactions")
async def create_transaction(data: TransactionInput, request: Request):
    user = await get_current_user(request)
    counterparty = None
    # Resolve counterparty from a marketplace listing when buying directly
    if data.listing_id and not data.counterparty_identifier:
        listing = await db.listings.find_one({"listing_id": data.listing_id})
        if not listing:
            raise HTTPException(status_code=404, detail="Listing not found")
        counterparty = await db.users.find_one({"user_id": listing["seller_id"]})
    elif data.counterparty_identifier:
        ident = data.counterparty_identifier.lower().strip()
        counterparty = await db.users.find_one({"$or": [{"email": ident}, {"phone": data.counterparty_identifier.strip()}]})
    if not counterparty:
        raise HTTPException(status_code=404, detail="Counterparty not found. They must be a registered Nirapod Lenden user.")
    if counterparty["user_id"] == user["user_id"]:
        raise HTTPException(status_code=400, detail="You cannot transact with yourself")
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")

    # Determine buyer/seller based on transaction type / creator intent
    if data.type in ("sell_safely",):
        seller_id, buyer_id = user["user_id"], counterparty["user_id"]
    elif data.type in ("buy_safely",):
        buyer_id, seller_id = user["user_id"], counterparty["user_id"]
    else:  # custom / contract -> creator is the one receiving money (seller) by default unless they're buyer role
        if user["role"] == "buyer":
            buyer_id, seller_id = user["user_id"], counterparty["user_id"]
        else:
            seller_id, buyer_id = user["user_id"], counterparty["user_id"]

    txn_id = gen_id("txn")
    fee = round(data.amount * PLATFORM_FEE / 100, 2)
    doc = {
        "txn_id": txn_id,
        "type": data.type,
        "title": data.title,
        "description": data.description,
        "amount": data.amount,
        "fee": fee,
        "seller_receives": round(data.amount - fee, 2),
        "buyer_id": buyer_id,
        "seller_id": seller_id,
        "created_by": user["user_id"],
        "payment_method": data.payment_method,
        "terms": data.terms,
        "listing_id": data.listing_id,
        "status": "created",
        "history": [add_history("created", f"Transaction created by {user['name']}")],
        "created_at": iso(now_utc()),
        "updated_at": iso(now_utc()),
    }
    await db.transactions.insert_one(doc)
    return await serialize_txn(doc)


@api_router.get("/transactions")
async def list_transactions(request: Request):
    user = await get_current_user(request)
    docs = await db.transactions.find(
        {"$or": [{"buyer_id": user["user_id"]}, {"seller_id": user["user_id"]}]}
    ).sort([("created_at", -1)]).to_list(200)
    return [await serialize_txn(d) for d in docs]


@api_router.get("/transactions/{txn_id}")
async def get_transaction(txn_id: str, request: Request):
    user = await get_current_user(request)
    doc = await db.transactions.find_one({"txn_id": txn_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if user["user_id"] not in (doc["buyer_id"], doc["seller_id"]) and user["role"] not in ("admin", "moderator"):
        raise HTTPException(status_code=403, detail="Not allowed")
    return await serialize_txn(doc)


async def _get_txn_for_party(txn_id: str, user: dict) -> dict:
    doc = await db.transactions.find_one({"txn_id": txn_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return doc


@api_router.post("/transactions/{txn_id}/fund")
async def fund_transaction(txn_id: str, data: FundInput, request: Request):
    user = await get_current_user(request)
    doc = await _get_txn_for_party(txn_id, user)
    if user["user_id"] != doc["buyer_id"]:
        raise HTTPException(status_code=403, detail="Only the buyer can fund the escrow")
    if doc["status"] != "created":
        raise HTTPException(status_code=400, detail="Escrow can only be funded from the 'created' state")
    note = f"Buyer funded ৳{doc['amount']} via {data.payment_method.upper()} ({data.account_number})"
    await db.transactions.update_one(
        {"txn_id": txn_id},
        {"$set": {"status": "funded", "payment_method": data.payment_method, "updated_at": iso(now_utc())},
         "$push": {"history": add_history("funded", note)}},
    )
    return await serialize_txn(await db.transactions.find_one({"txn_id": txn_id}))


@api_router.post("/transactions/{txn_id}/ship")
async def ship_transaction(txn_id: str, request: Request):
    user = await get_current_user(request)
    doc = await _get_txn_for_party(txn_id, user)
    if user["user_id"] != doc["seller_id"]:
        raise HTTPException(status_code=403, detail="Only the seller can mark as delivered/shipped")
    if doc["status"] != "funded":
        raise HTTPException(status_code=400, detail="Escrow must be funded first")
    await db.transactions.update_one(
        {"txn_id": txn_id},
        {"$set": {"status": "shipped", "updated_at": iso(now_utc())},
         "$push": {"history": add_history("shipped", "Seller marked the item/service as delivered")}},
    )
    return await serialize_txn(await db.transactions.find_one({"txn_id": txn_id}))


@api_router.post("/transactions/{txn_id}/deliver")
async def confirm_delivery(txn_id: str, request: Request):
    user = await get_current_user(request)
    doc = await _get_txn_for_party(txn_id, user)
    if user["user_id"] != doc["buyer_id"]:
        raise HTTPException(status_code=403, detail="Only the buyer can confirm delivery")
    if doc["status"] not in ("shipped", "funded"):
        raise HTTPException(status_code=400, detail="Cannot confirm at this stage")
    # release funds to seller wallet
    await db.users.update_one({"user_id": doc["seller_id"]}, {"$inc": {"wallet_balance": doc["seller_receives"]}})
    await db.transactions.update_one(
        {"txn_id": txn_id},
        {"$set": {"status": "released", "updated_at": iso(now_utc())},
         "$push": {"history": add_history("released", f"Buyer confirmed delivery. ৳{doc['seller_receives']} released to seller wallet")}},
    )
    await db.wallet_history.insert_one({
        "id": gen_id("wh"), "user_id": doc["seller_id"], "type": "credit",
        "amount": doc["seller_receives"], "note": f"Escrow released: {doc['title']}",
        "txn_id": txn_id, "at": iso(now_utc()),
    })
    return await serialize_txn(await db.transactions.find_one({"txn_id": txn_id}))


@api_router.post("/transactions/{txn_id}/dispute")
async def raise_dispute(txn_id: str, data: DisputeInput, request: Request):
    user = await get_current_user(request)
    doc = await _get_txn_for_party(txn_id, user)
    if user["user_id"] not in (doc["buyer_id"], doc["seller_id"]):
        raise HTTPException(status_code=403, detail="Not allowed")
    if doc["status"] in ("released", "refunded", "cancelled"):
        raise HTTPException(status_code=400, detail="Cannot dispute a closed transaction")
    dispute_id = gen_id("dsp")
    await db.disputes.insert_one({
        "dispute_id": dispute_id, "txn_id": txn_id, "raised_by": user["user_id"],
        "raised_by_name": user["name"], "reason": data.reason, "status": "open",
        "resolution": None, "created_at": iso(now_utc()),
    })
    await db.transactions.update_one(
        {"txn_id": txn_id},
        {"$set": {"status": "disputed", "updated_at": iso(now_utc())},
         "$push": {"history": add_history("disputed", f"Dispute raised by {user['name']}: {data.reason}")}},
    )
    return await serialize_txn(await db.transactions.find_one({"txn_id": txn_id}))


@api_router.post("/transactions/{txn_id}/cancel")
async def cancel_transaction(txn_id: str, request: Request):
    user = await get_current_user(request)
    doc = await _get_txn_for_party(txn_id, user)
    if user["user_id"] not in (doc["buyer_id"], doc["seller_id"]):
        raise HTTPException(status_code=403, detail="Not allowed")
    if doc["status"] != "created":
        raise HTTPException(status_code=400, detail="Only un-funded transactions can be cancelled")
    await db.transactions.update_one(
        {"txn_id": txn_id},
        {"$set": {"status": "cancelled", "updated_at": iso(now_utc())},
         "$push": {"history": add_history("cancelled", f"Cancelled by {user['name']}")}},
    )
    return await serialize_txn(await db.transactions.find_one({"txn_id": txn_id}))


# ---------------------------------------------------------------------------
# Wallet
# ---------------------------------------------------------------------------
@api_router.get("/wallet")
async def wallet(request: Request):
    user = await get_current_user(request)
    history = await db.wallet_history.find({"user_id": user["user_id"]}, {"_id": 0}).sort([("at", -1)]).to_list(100)
    return {"balance": user.get("wallet_balance", 0.0), "history": history}


@api_router.post("/wallet/withdraw")
async def withdraw(data: WithdrawInput, request: Request):
    user = await get_current_user(request)
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")
    # Atomic conditional decrement to prevent overspend on concurrent withdrawals
    res = await db.users.update_one(
        {"user_id": user["user_id"], "wallet_balance": {"$gte": data.amount}},
        {"$inc": {"wallet_balance": -data.amount}},
    )
    if res.modified_count == 0:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    await db.wallet_history.insert_one({
        "id": gen_id("wh"), "user_id": user["user_id"], "type": "debit",
        "amount": data.amount, "note": f"Withdrawal to {data.method.upper()} ({data.account_number})",
        "txn_id": None, "at": iso(now_utc()),
    })
    fresh = await db.users.find_one({"user_id": user["user_id"]})
    return {"balance": fresh["wallet_balance"]}


# ---------------------------------------------------------------------------
# Dashboard stats
# ---------------------------------------------------------------------------
@api_router.get("/dashboard/stats")
async def dashboard_stats(request: Request):
    user = await get_current_user(request)
    uid = user["user_id"]
    txns = await db.transactions.find({"$or": [{"buyer_id": uid}, {"seller_id": uid}]}).to_list(1000)
    active = [t for t in txns if t["status"] in ("created", "funded", "shipped", "disputed")]
    completed = [t for t in txns if t["status"] == "released"]
    as_buyer = [t for t in txns if t["buyer_id"] == uid]
    as_seller = [t for t in txns if t["seller_id"] == uid]
    total_volume = sum(t["amount"] for t in completed)
    listings_count = await db.listings.count_documents({"seller_id": uid})
    return {
        "wallet_balance": user.get("wallet_balance", 0.0),
        "total_transactions": len(txns),
        "active_transactions": len(active),
        "completed_transactions": len(completed),
        "as_buyer": len(as_buyer),
        "as_seller": len(as_seller),
        "total_volume": total_volume,
        "listings_count": listings_count,
        "is_verified": user.get("is_verified", False),
        "verification_status": user.get("verification_status", "none"),
    }


# ---------------------------------------------------------------------------
# Admin / Moderator
# ---------------------------------------------------------------------------
@api_router.get("/admin/stats")
async def admin_stats(request: Request):
    await admin_required(request)
    return {
        "total_users": await db.users.count_documents({}),
        "total_sellers": await db.users.count_documents({"role": "seller"}),
        "pending_verifications": await db.users.count_documents({"verification_status": "pending"}),
        "total_listings": await db.listings.count_documents({}),
        "total_transactions": await db.transactions.count_documents({}),
        "open_disputes": await db.disputes.count_documents({"status": "open"}),
        "escrow_volume": sum([t["amount"] for t in await db.transactions.find({"status": "released"}).to_list(5000)]),
    }


@api_router.get("/admin/users")
async def admin_users(request: Request):
    await admin_required(request)
    docs = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort([("created_at", -1)]).to_list(500)
    return docs


@api_router.get("/admin/verifications")
async def admin_verifications(request: Request):
    await admin_required(request)
    docs = await db.users.find({"verification_status": "pending"}, {"_id": 0, "password_hash": 0}).to_list(200)
    return docs


class VerifyDecision(BaseModel):
    decision: Literal["approve", "reject"]


@api_router.post("/admin/users/{user_id}/verify")
async def admin_verify(user_id: str, data: VerifyDecision, request: Request):
    await admin_required(request)
    if data.decision == "approve":
        await db.users.update_one({"user_id": user_id}, {"$set": {"is_verified": True, "verification_status": "approved"}})
    else:
        await db.users.update_one({"user_id": user_id}, {"$set": {"is_verified": False, "verification_status": "rejected"}})
    fresh = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
    return fresh


class RoleAssign(BaseModel):
    role: Literal["admin", "moderator", "seller", "buyer"]


@api_router.post("/admin/users/{user_id}/role")
async def admin_set_role(user_id: str, data: RoleAssign, request: Request):
    await require_role(request, ["admin"])
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": data.role}})
    return {"ok": True}


@api_router.get("/admin/disputes")
async def admin_disputes(request: Request):
    await admin_required(request)
    docs = await db.disputes.find({}, {"_id": 0}).sort([("created_at", -1)]).to_list(200)
    for d in docs:
        txn = await db.transactions.find_one({"txn_id": d["txn_id"]}, {"_id": 0})
        d["transaction"] = await serialize_txn(txn) if txn else None
    return docs


@api_router.post("/admin/transactions/{txn_id}/resolve")
async def admin_resolve(txn_id: str, data: ResolveInput, request: Request):
    await admin_required(request)
    doc = await db.transactions.find_one({"txn_id": txn_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if doc["status"] != "disputed":
        raise HTTPException(status_code=400, detail="Transaction is not under dispute")
    if data.decision == "release":
        await db.users.update_one({"user_id": doc["seller_id"]}, {"$inc": {"wallet_balance": doc["seller_receives"]}})
        await db.wallet_history.insert_one({
            "id": gen_id("wh"), "user_id": doc["seller_id"], "type": "credit",
            "amount": doc["seller_receives"], "note": f"Dispute resolved (released): {doc['title']}",
            "txn_id": txn_id, "at": iso(now_utc()),
        })
        new_status = "released"
        msg = "Admin resolved dispute in favour of seller. Funds released."
    else:
        new_status = "refunded"
        msg = "Admin resolved dispute in favour of buyer. Funds refunded."
    await db.transactions.update_one(
        {"txn_id": txn_id},
        {"$set": {"status": new_status, "updated_at": iso(now_utc())},
         "$push": {"history": add_history(new_status, f"{msg} {data.note or ''}")}},
    )
    await db.disputes.update_one(
        {"txn_id": txn_id, "status": "open"},
        {"$set": {"status": "resolved", "resolution": data.decision, "resolved_at": iso(now_utc())}},
    )
    return await serialize_txn(await db.transactions.find_one({"txn_id": txn_id}))


@api_router.delete("/admin/listings/{listing_id}")
async def admin_remove_listing(listing_id: str, request: Request):
    await admin_required(request)
    await db.listings.delete_one({"listing_id": listing_id})
    return {"ok": True}


@api_router.get("/")
async def root():
    return {"message": "Nirapod Lenden API", "status": "ok"}


# ---------------------------------------------------------------------------
# App wiring
# ---------------------------------------------------------------------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("user_id", unique=True)
    await db.users.create_index("email", sparse=True)
    await db.users.create_index("phone", sparse=True)
    await db.user_sessions.create_index("session_token", unique=True)
    await db.listings.create_index("listing_id", unique=True)
    await db.transactions.create_index("txn_id", unique=True)

    admin_email = os.environ.get("ADMIN_EMAIL", "admin@nirapod.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    admin_phone = os.environ.get("ADMIN_PHONE", "01700000000")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "user_id": gen_id("user"), "name": "Platform Admin", "email": admin_email,
            "phone": admin_phone, "password_hash": hash_password(admin_password), "role": "admin",
            "seller_tier": None, "buyer_tier": None, "is_verified": True,
            "verification_status": "approved", "wallet_balance": 0.0, "picture": None,
            "auth_provider": "password", "created_at": iso(now_utc()),
        })
        logger.info("Seeded admin user")
    elif not verify_password(admin_password, existing.get("password_hash", "")):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})


@app.on_event("shutdown")
async def shutdown():
    client.close()
