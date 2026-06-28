import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { AuthShell, GoogleButton } from "./LoginPage";
import { Loader2, ShoppingBag, Store } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", role: "buyer",
    seller_tier: "small_trader", buyer_tier: "general",
  });
  const [loading, setLoading] = useState(false);
  const { loginWithData } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email && !form.phone) {
      toast.error("Please provide an email or phone number");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      loginWithData(data);
      toast.success("Account created! Welcome to Nirapod Lenden.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full rounded-xl border border-nl-border bg-white px-4 py-3 outline-none focus:border-nl-primary focus:ring-1 focus:ring-nl-primary";

  return (
    <AuthShell title="Create your account" subtitle="Join Bangladesh's safest transaction platform.">
      <form onSubmit={submit} className="space-y-4">
        {/* Role selector */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { v: "buyer", label: "I'm a Buyer", icon: ShoppingBag },
            { v: "seller", label: "I'm a Seller", icon: Store },
          ].map((r) => (
            <button
              type="button"
              key={r.v}
              data-testid={`role-select-${r.v}`}
              onClick={() => set("role", r.v)}
              className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all ${
                form.role === r.v
                  ? "border-nl-primary bg-nl-primary/5 text-nl-primary"
                  : "border-nl-border bg-white text-nl-textSecondary"
              }`}
            >
              <r.icon className="h-4 w-4" /> {r.label}
            </button>
          ))}
        </div>

        <input data-testid="register-name-input" className={inputCls} placeholder="Full name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
        <input data-testid="register-email-input" type="email" className={inputCls} placeholder="Email (optional if phone given)" value={form.email} onChange={(e) => set("email", e.target.value)} />
        <input data-testid="register-phone-input" className={inputCls} placeholder="Phone e.g. 017XXXXXXXX (optional if email given)" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        <input data-testid="register-password-input" type="password" className={inputCls} placeholder="Password" value={form.password} onChange={(e) => set("password", e.target.value)} required />

        {form.role === "seller" ? (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">Seller type</label>
            <select data-testid="register-seller-tier" className={inputCls} value={form.seller_tier} onChange={(e) => set("seller_tier", e.target.value)}>
              <option value="merchant">Merchant</option>
              <option value="small_trader">Small Trader</option>
              <option value="big_trader">Big Trader</option>
            </select>
            <p className="mt-1 text-xs text-nl-textMuted">Sellers must complete verification before posting listings.</p>
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">Buyer type</label>
            <select data-testid="register-buyer-tier" className={inputCls} value={form.buyer_tier} onChange={(e) => set("buyer_tier", e.target.value)}>
              <option value="general">General Buyer</option>
              <option value="premium">Premium Buyer</option>
            </select>
          </div>
        )}

        <button data-testid="register-submit-btn" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white hover:bg-nl-primaryHover btn-press disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Create account
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-nl-textMuted">
        <span className="h-px flex-1 bg-nl-border" /> or <span className="h-px flex-1 bg-nl-border" />
      </div>
      <GoogleButton label="Sign up with Google" />
      <p className="mt-6 text-center text-sm text-nl-textSecondary">
        Already have an account?{" "}
        <Link to="/login" data-testid="goto-login-link" className="font-semibold text-nl-primary hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}
