import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api, { formatApiError } from "../lib/api";
import { TrendingUp, ShoppingBag, FileSignature, Handshake, Loader2, ArrowLeft, Info } from "lucide-react";

const TYPES = [
  { v: "sell_safely", label: "Sell Safely", icon: TrendingUp, desc: "You're selling — invite the buyer." },
  { v: "buy_safely", label: "Buy Safely", icon: ShoppingBag, desc: "You're buying — invite the seller." },
  { v: "custom", label: "Custom Deal", icon: FileSignature, desc: "Service or freelance work." },
  { v: "contract", label: "Contract Deal", icon: Handshake, desc: "Add written terms & conditions." },
];

export default function CreateTransactionPage() {
  const navigate = useNavigate();
  const location = useLocation();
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

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inputCls = "w-full rounded-xl border border-nl-border bg-white px-4 py-3 outline-none focus:border-nl-primary focus:ring-1 focus:ring-nl-primary";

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
      <div className="mx-auto max-w-2xl px-6 py-12 md:px-12">
        <Link to="/transactions" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-nl-textSecondary hover:text-nl-primary">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <h1 className="font-display text-3xl font-bold text-nl-text">Create a Safe Deal</h1>
        <p className="mt-2 text-nl-textSecondary">Funds stay in escrow until the buyer confirms delivery.</p>

        <form onSubmit={submit} className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-nl-text">Transaction type</label>
            <div className="grid grid-cols-2 gap-3">
              {TYPES.map((t) => (
                <button
                  type="button"
                  key={t.v}
                  data-testid={`txn-type-${t.v}`}
                  onClick={() => set("type", t.v)}
                  className={`flex flex-col gap-1 rounded-xl border p-4 text-left transition-all ${
                    form.type === t.v ? "border-nl-primary bg-nl-primary/5" : "border-nl-border bg-white"
                  }`}
                >
                  <t.icon className={`h-5 w-5 ${form.type === t.v ? "text-nl-primary" : "text-nl-textMuted"}`} />
                  <span className="font-semibold text-nl-text">{t.label}</span>
                  <span className="text-xs text-nl-textMuted">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">Title</label>
            <input data-testid="txn-title-input" className={inputCls} placeholder="e.g. iPhone 13 Pro 256GB" value={form.title} onChange={(e) => set("title", e.target.value)} required />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">Description</label>
            <textarea data-testid="txn-desc-input" rows={3} className={inputCls} placeholder="Describe the item or service and condition" value={form.description} onChange={(e) => set("description", e.target.value)} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">Amount (৳)</label>
              <input data-testid="txn-amount-input" type="number" min="1" className={inputCls} placeholder="10000" value={form.amount} onChange={(e) => set("amount", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">Payment method</label>
              <select data-testid="txn-payment-method" className={inputCls} value={form.payment_method} onChange={(e) => set("payment_method", e.target.value)}>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="rocket">Rocket</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">Counterparty (email or phone)</label>
            <input data-testid="txn-counterparty-input" className={inputCls} placeholder={form.listing_id ? "Auto-filled from listing (seller)" : "Their registered email or phone"} value={form.counterparty_identifier} onChange={(e) => set("counterparty_identifier", e.target.value)} required={!form.listing_id} />
            <p className="mt-1 flex items-center gap-1 text-xs text-nl-textMuted"><Info className="h-3 w-3" /> {form.listing_id ? "The seller from the listing will be used automatically." : "The other party must be registered on Nirapod Lenden."}</p>
          </div>

          {form.type === "contract" && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">Contract terms & conditions</label>
              <textarea data-testid="txn-terms-input" rows={4} className={inputCls} placeholder="Delivery timeline, quality standards, penalties…" value={form.terms} onChange={(e) => set("terms", e.target.value)} />
            </div>
          )}

          <button data-testid="txn-submit-btn" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3.5 font-semibold text-white hover:bg-nl-primaryHover btn-press disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Create Safe Deal
          </button>
        </form>
      </div>
    </Layout>
  );
}
