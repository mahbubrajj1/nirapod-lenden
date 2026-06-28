import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { ArrowLeft, BadgeCheck, MapPin, ShieldCheck, Tag } from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const FALLBACK = "https://images.unsplash.com/photo-1573739022854-abceaeb585dc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwxfHxzbWFydHBob25lJTIwZmxhdGxheXxlbnwwfHx8fDE3ODI2MjM2MDJ8MA&ixlib=rb-4.1.0&q=85";

export default function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    api.get(`/listings/${id}`).then((r) => setListing(r.data)).catch(() => toast.error("Listing not found"));
  }, [id]);

  if (!listing) return <Layout><div className="py-24 text-center text-nl-textMuted">Loading…</div></Layout>;

  const images = listing.images?.length ? listing.images : [FALLBACK];
  const isOwner = listing.seller_id === user?.user_id;

  const buyViaEscrow = () => {
    if (!user) { navigate("/login"); return; }
    navigate("/transactions/new", {
      state: {
        type: "buy_safely",
        title: listing.title,
        amount: listing.price,
        counterparty: listing.seller?.user_id ? "" : "",
        listing_id: listing.listing_id,
      },
    });
  };

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
        <Link to="/marketplace" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-nl-textSecondary hover:text-nl-primary">
          <ArrowLeft className="h-4 w-4" /> {t("listing.back")}
        </Link>
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-nl-border bg-nl-surfaceAlt">
              <img src={images[active]} alt={listing.title} className="h-full w-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3">
                {images.map((src, i) => (
                  <button key={`${src}-${i}`} onClick={() => setActive(i)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${active === i ? "border-nl-primary" : "border-transparent"}`}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-nl-surfaceAlt px-3 py-1 text-xs font-bold uppercase text-nl-textSecondary"><Tag className="mr-1 inline h-3 w-3" />{listing.category}</span>
              <span className="rounded-full bg-nl-surfaceAlt px-3 py-1 text-xs font-bold uppercase text-nl-textSecondary">{listing.condition}</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold text-nl-text">{listing.title}</h1>
            <p className="mt-2 font-mono-accent text-3xl font-bold text-nl-primary">{taka(listing.price)}</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-nl-textMuted"><MapPin className="h-4 w-4" /> {listing.location}</p>

            <p className="mt-5 whitespace-pre-wrap text-nl-textSecondary">{listing.description}</p>

            {/* Seller */}
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-nl-border bg-white p-4">
              {listing.seller?.picture ? (
                <img src={listing.seller.picture} alt="" className="h-11 w-11 rounded-full" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-nl-primary text-white">{listing.seller_name?.[0]}</span>
              )}
              <div className="flex-1">
                <p className="font-semibold text-nl-text">{listing.seller_name}</p>
                <p className="flex items-center gap-1 text-xs font-bold text-nl-gold"><BadgeCheck className="h-4 w-4" /> {t("common.verifiedSeller")}{listing.seller?.seller_tier ? ` • ${t(`roles.${listing.seller.seller_tier}`)}` : ""}</p>
              </div>
            </div>

            {/* Buy */}
            {!isOwner && (
              <div className="mt-6 rounded-2xl border border-nl-primary/20 bg-nl-primary/5 p-5">
                <p className="flex items-center gap-2 font-semibold text-nl-primary"><ShieldCheck className="h-5 w-5" /> {t("listing.buyTitle")}</p>
                <p className="mt-1 text-sm text-nl-textSecondary">{t("listing.buyDesc")}</p>
                <button data-testid="buy-escrow-btn" onClick={buyViaEscrow} className="mt-4 w-full rounded-full bg-nl-primary px-6 py-3 font-semibold text-white hover:bg-nl-primaryHover btn-press">
                  {t("listing.buyBtn")}
                </button>
              </div>
            )}
            {isOwner && <p className="mt-6 rounded-xl bg-nl-surfaceAlt p-4 text-sm text-nl-textSecondary">{t("listing.yours")}</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
}
