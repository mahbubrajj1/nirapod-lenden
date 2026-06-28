import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, BadgeCheck, Loader2, ShieldCheck } from "lucide-react";

export default function VerificationPage() {
  const navigate = useNavigate();
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.name || "", nid_number: "", business_name: "", address: "", phone: user?.phone || "",
  });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inputCls = "w-full rounded-xl border border-nl-border bg-white px-4 py-3 outline-none focus:border-nl-primary focus:ring-1 focus:ring-nl-primary";

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/seller/apply-verification", form);
      await refresh();
      toast.success("Verification submitted! We'll review it shortly.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user?.is_verified) {
    return (
      <Layout>
        <div className="mx-auto max-w-lg px-6 py-20 text-center">
          <BadgeCheck className="mx-auto h-14 w-14 text-nl-success" />
          <h1 className="mt-4 font-display text-2xl font-bold text-nl-text">You're verified!</h1>
          <p className="mt-2 text-nl-textSecondary">You can now post listings and sell on the marketplace.</p>
          <Link to="/listings/new" className="mt-6 inline-block rounded-full bg-nl-primary px-7 py-3 font-semibold text-white btn-press">Post a listing</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-6 py-12 md:px-12">
        <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-nl-textSecondary hover:text-nl-primary">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-nl-primary/10 text-nl-primary"><ShieldCheck className="h-6 w-6" /></span>
          <div>
            <h1 className="font-display text-3xl font-bold text-nl-text">Seller Verification</h1>
            <p className="text-nl-textSecondary">Build trust — verified sellers get a badge and can post listings.</p>
          </div>
        </div>

        {user?.verification_status === "pending" ? (
          <div className="mt-8 rounded-2xl border border-nl-warning/30 bg-nl-warning/10 p-6 text-nl-text">
            <p className="font-semibold">Your verification is under review.</p>
            <p className="mt-1 text-sm text-nl-textSecondary">An admin will approve it soon. You'll be able to post listings once approved.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">Full name (as on NID)</label>
              <input data-testid="verify-name-input" className={inputCls} value={form.full_name} onChange={(e) => set("full_name", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">National ID (NID) number</label>
              <input data-testid="verify-nid-input" className={inputCls} placeholder="10 or 17 digit NID" value={form.nid_number} onChange={(e) => set("nid_number", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">Business name (optional)</label>
              <input data-testid="verify-business-input" className={inputCls} value={form.business_name} onChange={(e) => set("business_name", e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">Phone</label>
              <input data-testid="verify-phone-input" className={inputCls} value={form.phone} onChange={(e) => set("phone", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-nl-text">Address</label>
              <textarea data-testid="verify-address-input" rows={3} className={inputCls} value={form.address} onChange={(e) => set("address", e.target.value)} required />
            </div>
            <button data-testid="verify-submit-btn" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3.5 font-semibold text-white hover:bg-nl-primaryHover btn-press disabled:opacity-60">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Submit for Verification
            </button>
          </form>
        )}
      </div>
    </Layout>
  );
}
