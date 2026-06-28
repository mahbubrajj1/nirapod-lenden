import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api, { formatApiError } from "../lib/api";
import { useLang } from "../context/LanguageContext";
import { TrendingUp, ShoppingBag, FileSignature, Handshake, Loader2, ArrowLeft, Info } from "lucide-react";

export default function CreateTransactionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLang();
  const prefill = location.state || {};
  const [form, setForm] = useState({
    type: prefill.type || "buy_safely",
    title: prefill.title || "",
    description: "",
    amount: prefill.amount || "",
    counterparty_identifier: prefill.counterparty || "",
    payment_method: "bkash",
    terms: "",
    listing_id: prefill.listing_id || null,
  });
  const [loading, setLoading] = useState(false);

  const TYPES = [
    { v: "sell_safely", icon: TrendingUp },
    { v: "buy_safely", icon: ShoppingBag },
    { v: "custom", icon: FileSignature },
    { v: "contract", icon: Handshake },
  ];

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inputCls = "w-full rounded-xl border border-nl-border bg-nl-surfaceAlt px-4 py-3 outline-none transition-all focus:bg-white focus:border-nl-primary focus:ring-2 focus:ring-nl-primary/15";

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, amount: parseFloat(form.amount) };
      const { data } = await api.post("/transactions", payload);
      toast.success("Safe deal created!");
      navigate(`/transactions/${data.txn_id}`);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/transactions" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-nl-textSecondary hover:text-nl-primary">
          <ArrowLeft className="h-4 w-4" /> {t("txn.backList")}
        </Link>
        <h1 className="font-display text-3xl font-bold text-nl-text">{t("txn.createTitle")}</h1>
        <p className="mt-2 text-nl-textSecondary">{t("txn.createSubtitle")}</p>

        <form onSubmit={submit} className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-nl-text">{t("txn.type")}</label>
            <div className="grid grid-cols-2 gap-3">
              {TYPES.map((tp) => (
                <button type="button" key={tp.v} data-testid={`txn-type-${tp.v}`} onClick={() => set("type", tp.v)}
                  className={`flex flex-col gap-1 rounded-xl border p-4 text-left transition-all ${form.type === tp.v ? "border-nl-primary bg-nl-primary/5" : "border-nl-border bg-white"}`}>
                  <tp.icon className={`h-5 w-5 ${form.type === tp.v ? "text-nl-primary" : "text-nl-textMuted"}`} />
                  <span className="font-semibold text-nl-text">{t(`txn.${tp.v}`)}</span>
                  <span className="text-xs text-nl-textMuted">{t(`txn.${tp.v}D`)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("txn.titleLabel")}</label>
            <input data-testid="txn-title-input" className={inputCls} placeholder="e.g. iPhone 13 Pro 256GB" value={form.title} onChange={(e) => set("title", e.target.value)} required />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("txn.descLabel")}</label>
            <textarea data-testid="txn-desc-input" rows={3} className={inputCls} value={form.description} onChange={(e) => set("description", e.target.value)} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("txn.amountLabel")}</label>
              <input data-testid="txn-amount-input" type="number" min="1" className={inputCls} placeholder="10000" value={form.amount} onChange={(e) => set("amount", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("txn.payMethod")}</label>
              <select data-testid="txn-payment-method" className={inputCls} value={form.payment_method} onChange={(e) => set("payment_method", e.target.value)}>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="rocket">Rocket</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("txn.counterparty")}</label>
            <input data-testid="txn-counterparty-input" className={inputCls} placeholder={form.listing_id ? t("txn.counterpartyAuto") : t("txn.counterpartyManual")} value={form.counterparty_identifier} onChange={(e) => set("counterparty_identifier", e.target.value)} required={!form.listing_id} />
            <p className="mt-1 flex items-center gap-1 text-xs text-nl-textMuted"><Info className="h-3 w-3" /> {form.listing_id ? t("txn.counterpartyNoteAuto") : t("txn.counterpartyNote")}</p>
          </div>

          {form.type === "contract" && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("txn.terms")}</label>
              <textarea data-testid="txn-terms-input" rows={4} className={inputCls} value={form.terms} onChange={(e) => set("terms", e.target.value)} />
            </div>
          )}

          <button data-testid="txn-submit-btn" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3.5 font-semibold text-white hover:bg-nl-primaryHover btn-press disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("txn.createBtn")}
          </button>
        </form>
      </div>
    </Layout>
  );
}
