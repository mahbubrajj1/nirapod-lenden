"""Backend tests for Nirapod Lenden escrow + marketplace."""
import os
import uuid
import time
import requests
import pytest

BASE = os.environ.get("REACT_APP_BACKEND_URL", "https://nirapod-lenden.preview.emergentagent.com").rstrip("/")
API = f"{BASE}/api"

ADMIN_EMAIL = "admin@nirapod.com"
ADMIN_PASS = "Admin@123"
SELLER_EMAIL = "seller1@test.com"
SELLER_PHONE = "01711111111"
SELLER_PASS = "Test@123"
BUYER_EMAIL = "buyer1@test.com"
BUYER_PHONE = "01722222222"
BUYER_PASS = "Test@123"


def _auth_headers(token):
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


def login(identifier, password):
    r = requests.post(f"{API}/auth/login", json={"identifier": identifier, "password": password}, timeout=20)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    return r.json()["token"], r.json()["user"]


@pytest.fixture(scope="session")
def admin():
    return login(ADMIN_EMAIL, ADMIN_PASS)


@pytest.fixture(scope="session")
def seller():
    return login(SELLER_EMAIL, SELLER_PASS)


@pytest.fixture(scope="session")
def buyer():
    return login(BUYER_EMAIL, BUYER_PASS)


# ---------- Health ----------
def test_health():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


# ---------- Auth ----------
def test_register_buyer_then_login_email_and_phone():
    suffix = uuid.uuid4().hex[:6]
    email = f"TEST_buyer_{suffix}@test.com"
    phone = f"0177{suffix[:7]}"
    r = requests.post(f"{API}/auth/register", json={
        "name": "Test Buyer", "email": email, "phone": phone, "password": "Test@123", "role": "buyer"
    }, timeout=20)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user"]["role"] == "buyer"
    assert data["user"]["email"] == email.lower()
    assert "token" in data

    # login with email
    t1, _ = login(email, "Test@123")
    assert t1
    # login with phone
    t2, _ = login(phone, "Test@123")
    assert t2


def test_register_seller_unverified():
    suffix = uuid.uuid4().hex[:6]
    email = f"TEST_seller_{suffix}@test.com"
    r = requests.post(f"{API}/auth/register", json={
        "name": "Test Seller", "email": email, "password": "Test@123",
        "role": "seller", "seller_tier": "small_trader"
    }, timeout=20)
    assert r.status_code == 200, r.text
    user = r.json()["user"]
    assert user["role"] == "seller"
    assert user["is_verified"] is False
    assert user["verification_status"] == "none"


def test_login_invalid():
    r = requests.post(f"{API}/auth/login", json={"identifier": "nope@no.com", "password": "x"})
    assert r.status_code == 401


def test_me_and_logout(buyer):
    token, _ = buyer
    r = requests.get(f"{API}/auth/me", headers=_auth_headers(token))
    assert r.status_code == 200
    # don't actually logout the session-scoped buyer; use a fresh login
    t2, _ = login(BUYER_EMAIL, BUYER_PASS)
    r = requests.post(f"{API}/auth/logout", headers=_auth_headers(t2))
    assert r.status_code == 200
    r2 = requests.get(f"{API}/auth/me", headers=_auth_headers(t2))
    assert r2.status_code == 401


# ---------- Verification flow ----------
def test_seller_verification_flow(admin):
    admin_token, _ = admin
    # Create a fresh seller and apply for verification
    suffix = uuid.uuid4().hex[:6]
    email = f"TEST_vseller_{suffix}@test.com"
    reg = requests.post(f"{API}/auth/register", json={
        "name": "Verif Seller", "email": email, "password": "Test@123",
        "role": "seller", "seller_tier": "small_trader"
    }).json()
    token = reg["token"]
    user_id = reg["user"]["user_id"]

    # apply
    r = requests.post(f"{API}/seller/apply-verification", headers=_auth_headers(token), json={
        "full_name": "Verif Seller", "nid_number": "1234567890", "business_name": "X",
        "address": "Dhaka", "phone": "01700000001"
    })
    assert r.status_code == 200
    assert r.json()["verification_status"] == "pending"

    # admin sees it
    r = requests.get(f"{API}/admin/verifications", headers=_auth_headers(admin_token))
    assert r.status_code == 200
    assert any(u["user_id"] == user_id for u in r.json())

    # approve
    r = requests.post(f"{API}/admin/users/{user_id}/verify",
                      headers=_auth_headers(admin_token), json={"decision": "approve"})
    assert r.status_code == 200
    assert r.json()["is_verified"] is True
    assert r.json()["verification_status"] == "approved"


# ---------- Listings ----------
def test_unverified_seller_cannot_create_listing():
    suffix = uuid.uuid4().hex[:6]
    reg = requests.post(f"{API}/auth/register", json={
        "name": "Unv Seller", "email": f"TEST_uv_{suffix}@test.com",
        "password": "Test@123", "role": "seller", "seller_tier": "small_trader"
    }).json()
    token = reg["token"]
    r = requests.post(f"{API}/listings", headers=_auth_headers(token), json={
        "title": "Bad", "description": "x", "price": 100, "category": "Electronics",
        "condition": "new", "location": "Dhaka", "images": []
    })
    assert r.status_code == 403


def test_verified_seller_can_create_listing(seller):
    token, _ = seller
    r = requests.post(f"{API}/listings", headers=_auth_headers(token), json={
        "title": f"TEST Item {uuid.uuid4().hex[:5]}", "description": "Nice item",
        "price": 1500.0, "category": "Electronics", "condition": "new",
        "location": "Dhaka", "images": []
    })
    assert r.status_code == 200, r.text
    assert r.json()["seller_verified"] is True


def test_marketplace_listing_filters():
    # search
    r = requests.get(f"{API}/listings", params={"q": "iPhone"})
    assert r.status_code == 200
    # category
    r = requests.get(f"{API}/listings", params={"category": "Electronics"})
    assert r.status_code == 200
    for it in r.json():
        assert it["category"] == "Electronics"
    # condition
    r = requests.get(f"{API}/listings", params={"condition": "used"})
    assert r.status_code == 200
    for it in r.json():
        assert it["condition"] == "used"
    # sort price_low
    r = requests.get(f"{API}/listings", params={"sort": "price_low"})
    prices = [x["price"] for x in r.json()]
    assert prices == sorted(prices)


def test_listing_detail_includes_seller():
    listings = requests.get(f"{API}/listings").json()
    assert len(listings) > 0
    lid = listings[0]["listing_id"]
    r = requests.get(f"{API}/listings/{lid}")
    assert r.status_code == 200
    assert r.json().get("seller") is not None


# ---------- Escrow lifecycle ----------
def _seller_id_of(seller_token):
    return requests.get(f"{API}/auth/me", headers=_auth_headers(seller_token)).json()["user_id"]


def test_full_escrow_lifecycle(buyer, seller):
    btoken, _ = buyer
    stoken, _ = seller
    # create as buyer with counterparty email
    r = requests.post(f"{API}/transactions", headers=_auth_headers(btoken), json={
        "type": "buy_safely", "title": "TEST Escrow Item",
        "description": "lifecycle", "amount": 1000.0,
        "counterparty_identifier": SELLER_EMAIL, "payment_method": "bkash"
    })
    assert r.status_code == 200, r.text
    txn = r.json()
    txn_id = txn["txn_id"]
    assert txn["status"] == "created"
    assert txn["fee"] == 15.0
    assert txn["seller_receives"] == 985.0

    # fund (buyer)
    r = requests.post(f"{API}/transactions/{txn_id}/fund",
                      headers=_auth_headers(btoken),
                      json={"payment_method": "bkash", "account_number": "01700000099"})
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "funded"

    # ship (seller)
    r = requests.post(f"{API}/transactions/{txn_id}/ship", headers=_auth_headers(stoken))
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "shipped"

    # capture seller balance
    bal_before = requests.get(f"{API}/wallet", headers=_auth_headers(stoken)).json()["balance"]

    # confirm delivery (buyer)
    r = requests.post(f"{API}/transactions/{txn_id}/deliver", headers=_auth_headers(btoken))
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "released"

    bal_after = requests.get(f"{API}/wallet", headers=_auth_headers(stoken)).json()["balance"]
    assert round(bal_after - bal_before, 2) == 985.0


def test_buy_from_listing_resolves_seller(buyer):
    btoken, _ = buyer
    listings = requests.get(f"{API}/listings").json()
    assert listings, "no listings present for test"
    lid = listings[0]["listing_id"]
    r = requests.post(f"{API}/transactions", headers=_auth_headers(btoken), json={
        "type": "buy_safely", "title": "TEST from listing",
        "description": "listing buy", "amount": 500.0, "listing_id": lid,
        "payment_method": "bkash"
    })
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["seller_id"] == listings[0]["seller_id"]


def test_dispute_and_admin_resolve(buyer, seller, admin):
    btoken, _ = buyer
    stoken, _ = seller
    atoken, _ = admin
    # create + fund a fresh txn
    txn = requests.post(f"{API}/transactions", headers=_auth_headers(btoken), json={
        "type": "buy_safely", "title": "TEST Dispute",
        "description": "d", "amount": 800.0,
        "counterparty_identifier": SELLER_EMAIL, "payment_method": "bkash"
    }).json()
    txn_id = txn["txn_id"]
    requests.post(f"{API}/transactions/{txn_id}/fund", headers=_auth_headers(btoken),
                  json={"payment_method": "bkash", "account_number": "01700000099"})
    # dispute
    r = requests.post(f"{API}/transactions/{txn_id}/dispute",
                      headers=_auth_headers(btoken), json={"reason": "Item missing"})
    assert r.status_code == 200
    assert r.json()["status"] == "disputed"
    # admin sees it
    disputes = requests.get(f"{API}/admin/disputes", headers=_auth_headers(atoken)).json()
    assert any(d["txn_id"] == txn_id for d in disputes)
    # admin refund
    r = requests.post(f"{API}/admin/transactions/{txn_id}/resolve",
                      headers=_auth_headers(atoken), json={"decision": "refund"})
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "refunded"


# ---------- Wallet ----------
def test_wallet_withdraw(seller):
    stoken, _ = seller
    bal = requests.get(f"{API}/wallet", headers=_auth_headers(stoken)).json()["balance"]
    if bal < 10:
        pytest.skip("Seller has insufficient balance for withdraw test")
    r = requests.post(f"{API}/wallet/withdraw", headers=_auth_headers(stoken),
                      json={"amount": 10, "method": "bkash", "account_number": "01711111111"})
    assert r.status_code == 200
    assert round(bal - r.json()["balance"], 2) == 10.0


def test_withdraw_over_balance(buyer):
    btoken, _ = buyer
    r = requests.post(f"{API}/wallet/withdraw", headers=_auth_headers(btoken),
                      json={"amount": 9999999, "method": "bkash", "account_number": "0"})
    assert r.status_code == 400


# ---------- Admin gating ----------
def test_admin_endpoints_require_admin(buyer):
    btoken, _ = buyer
    r = requests.get(f"{API}/admin/stats", headers=_auth_headers(btoken))
    assert r.status_code == 403
    r = requests.get(f"{API}/admin/users", headers=_auth_headers(btoken))
    assert r.status_code == 403


def test_admin_stats(admin):
    atoken, _ = admin
    r = requests.get(f"{API}/admin/stats", headers=_auth_headers(atoken))
    assert r.status_code == 200
    for k in ["total_users", "total_sellers", "pending_verifications",
              "total_listings", "total_transactions", "open_disputes"]:
        assert k in r.json()


def test_dashboard_stats(buyer):
    btoken, _ = buyer
    r = requests.get(f"{API}/dashboard/stats", headers=_auth_headers(btoken))
    assert r.status_code == 200
    for k in ["wallet_balance", "total_transactions", "active_transactions", "completed_transactions"]:
        assert k in r.json()
