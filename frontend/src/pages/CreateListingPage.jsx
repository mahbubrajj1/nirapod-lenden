import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { ArrowLeft, Loader2, ImagePlus, X, ShieldAlert } from "lucide-react";

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLang();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: "", description: "", price: "", category: "Electronics",
    condition: "used", location: "Dhaka", images: [],
  });
  const [imgUrl, setImgUrl] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data)); }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inputCls = "w-full rounded-xl border border-nl-border bg-nl-surfaceAlt px-4 py-3 outline-none transition-all focus:bg-white focus:border-nl-primary focus:ring-2 focus:ring-nl-primary/15";

  const addImage = () => {
    if (imgUrl.trim()) { set("images", [...form.images, imgUrl.trim()]); setImgUrl(""); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/listings", { ...form, price: parseFloat(form.price) });
      toast.success("Listing published!");
      navigate(`/marketplace/${data.listing_id}`);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user && user.role === "seller" && !user.is_verified) {
    return (
      <Layout>
        <div className="mx-auto max-w-lg px-6 py-20 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-nl-warning" />
          <h1 className="mt-4 font-display text-2xl font-bold text-nl-text">{t("verify.required")}</h1>
          <p className="mt-2 text-nl-textSecondary">{t("verify.requiredDesc")}</p>
          <Link to="/verify" className="mt-6 inline-block rounded-full bg-nl-primary px-7 py-3 font-semibold text-white btn-press">{t("verify.getVerified")}</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/marketplace" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-nl-textSecondary hover:text-nl-primary">
          <ArrowLeft className="h-4 w-4" /> {t("common.back")}
        </Link>
        <h1 className="font-display text-3xl font-bold text-nl-text">{t("listingForm.title")}</h1>
        <p className="mt-2 text-nl-textSecondary">{t("listingForm.subtitle")}</p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <input data-testid="listing-title-input" className={inputCls} placeholder={t("listingForm.titlePlaceholder")} value={form.title} onChange={(e) => set("title", e.target.value)} required />
          <textarea data-testid="listing-desc-input" rows={4} className={inputCls} placeholder={t("listingForm.descPlaceholder")} value={form.description} onChange={(e) => set("description", e.target.value)} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <input data-testid="listing-price-input" type="number" min="1" className={inputCls} placeholder={t("listingForm.price")} value={form.price} onChange={(e) => set("price", e.target.value)} required />
            <input data-testid="listing-location-input" className={inputCls} placeholder={t("listingForm.location")} value={form.location} onChange={(e) => set("location", e.target.value)} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <select data-testid="listing-category-select" className={inputCls} value={form.category} onChange={(e) => set("category", e.target.value)}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select data-testid="listing-condition-select" className={inputCls} value={form.condition} onChange={(e) => set("condition", e.target.value)}>
              <option value="new">{t("listingForm.newOpt")}</option>
              <option value="used">{t("listingForm.usedOpt")}</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("listingForm.imageUrls")}</label>
            <div className="flex gap-2">
              <input data-testid="listing-image-input" className={inputCls} placeholder={t("listingForm.pasteUrl")} value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} />
              <button type="button" data-testid="add-image-btn" onClick={addImage} className="flex shrink-0 items-center gap-1 rounded-xl border border-nl-border bg-white px-4 font-semibold text-nl-primary hover:bg-nl-surfaceAlt">
                <ImagePlus className="h-4 w-4" /> {t("listingForm.add")}
              </button>
            </div>
            {form.images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {form.images.map((src, i) => (
                  <div key={`${src}-${i}`} className="relative h-20 w-20 overflow-hidden rounded-lg border border-nl-border">
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => set("images", form.images.filter((_, idx) => idx !== i))} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-1 text-xs text-nl-textMuted">{t("listingForm.optionalImg")}</p>
          </div>

          <button data-testid="listing-submit-btn" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3.5 font-semibold text-white hover:bg-nl-primaryHover btn-press disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("listingForm.publish")}
          </button>
        </form>
      </div>
    </Layout>
  );
}
