import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import api from "../lib/api";
import { useLang } from "../context/LanguageContext";
import { Search, BadgeCheck, MapPin, SlidersHorizontal, PackageSearch } from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const FALLBACK = "https://images.unsplash.com/photo-1573739022854-abceaeb585dc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwxfHxzbWFydHBob25lJTIwZmxhdGxheXxlbnwwfHx8fDE3ODI2MjM2MDJ8MA&ixlib=rb-4.1.0&q=85";

export default function MarketplacePage() {
  const { t } = useLang();
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);

  const fetchListings = () => {
    setLoading(true);
    const params = {};
    if (q) params.q = q;
    if (category) params.category = category;
    if (condition) params.condition = condition;
    if (sort) params.sort = sort;
    api.get("/listings", { params }).then((r) => setListings(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data)); }, []);
  useEffect(() => { fetchListings(); /* eslint-disable-next-line */ }, [category, condition, sort]);

  return (
    <Layout>
      {/* Search header */}
      <div className="border-b border-nl-border bg-nl-primary">
        <div className="mx-auto max-w-7xl px-6 py-12 md:px-12">
          <h1 className="font-display text-3xl font-bold text-white lg:text-4xl">{t("market.title")}</h1>
          <p className="mt-2 text-white/60">{t("market.subtitle")}</p>
          <form onSubmit={(e) => { e.preventDefault(); fetchListings(); }} className="mt-6 flex max-w-2xl gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-nl-textMuted" />
              <input data-testid="marketplace-search-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("market.searchPlaceholder")} className="w-full rounded-full border-0 bg-white py-3.5 pl-12 pr-4 outline-none" />
            </div>
            <button data-testid="marketplace-search-btn" className="rounded-full bg-nl-gold px-7 py-3.5 font-semibold text-nl-primary hover:bg-nl-goldHover btn-press">{t("common.search")}</button>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-10 md:px-12">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Filters */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-nl-border bg-white p-5">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-nl-textMuted"><SlidersHorizontal className="h-4 w-4" /> {t("market.categories")}</p>
              <div className="mt-3 space-y-1">
                <button data-testid="cat-all" onClick={() => setCategory("")} className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium ${category === "" ? "bg-nl-primary/10 text-nl-primary" : "text-nl-textSecondary hover:bg-nl-surfaceAlt"}`}>{t("market.allCategories")}</button>
                {categories.map((c) => (
                  <button key={c} data-testid={`cat-${c}`} onClick={() => setCategory(c)} className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium ${category === c ? "bg-nl-primary/10 text-nl-primary" : "text-nl-textSecondary hover:bg-nl-surfaceAlt"}`}>{c}</button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-nl-border bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-nl-textMuted">{t("market.condition")}</p>
              <div className="mt-3 flex gap-2">
                {["", "new", "used"].map((c) => (
                  <button key={c || "any"} data-testid={`cond-${c || "any"}`} onClick={() => setCondition(c)} className={`flex-1 rounded-lg border py-2 text-sm font-semibold ${condition === c ? "border-nl-primary bg-nl-primary/5 text-nl-primary" : "border-nl-border text-nl-textSecondary"}`}>{c === "" ? t("market.any") : c === "new" ? t("market.new") : t("market.used")}</button>
                ))}
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-nl-textSecondary">{listings.length} {t("market.listings")}</p>
              <select data-testid="sort-select" value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-nl-border bg-white px-3 py-2 text-sm font-medium">
                <option value="newest">{t("market.newest")}</option>
                <option value="price_low">{t("market.priceLow")}</option>
                <option value="price_high">{t("market.priceHigh")}</option>
              </select>
            </div>
            {loading ? (
              <div className="py-24 text-center text-nl-textMuted">Loading…</div>
            ) : listings.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-nl-border bg-white py-24 text-center">
                <PackageSearch className="h-12 w-12 text-nl-textMuted" />
                <p className="text-nl-textSecondary">{t("market.empty")}</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((l, i) => (
                  <motion.div key={l.listing_id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                    <Link to={`/marketplace/${l.listing_id}`} data-testid={`listing-card-${l.listing_id}`} className="nl-card nl-card-hover block overflow-hidden">
                      <div className="relative aspect-[4/3] overflow-hidden bg-nl-surfaceAlt">
                        <img src={l.images?.[0] || FALLBACK} alt={l.title} className="h-full w-full object-cover" />
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold uppercase text-nl-text">{l.condition === "new" ? t("market.new") : t("market.used")}</span>
                      </div>
                      <div className="p-5">
                        <p className="font-mono-accent text-lg font-bold text-nl-primary">{taka(l.price)}</p>
                        <h3 className="mt-1 line-clamp-1 font-display font-bold text-nl-text">{l.title}</h3>
                        <p className="mt-1 line-clamp-1 flex items-center gap-1 text-xs text-nl-textMuted"><MapPin className="h-3 w-3" /> {l.location}</p>
                        <div className="mt-3 flex items-center gap-1 text-xs font-bold text-nl-gold">
                          <BadgeCheck className="h-4 w-4" /> {l.seller_name}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
