import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { AuthShell, GoogleButton } from "./LoginPage";
import { Loader2, ShoppingBag, Store } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", role: "buyer",
    seller_tier: "small_trader", buyer_tier: "general",
  });
  const [loading, setLoading] = useState(false);
  const { loginWithData } = useAuth();
  const { t } = useLang();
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
      toast.success("Account created!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full rounded-xl border border-nl-border bg-nl-surfaceAlt px-4 py-3 outline-none transition-all focus:bg-white focus:border-nl-primary focus:ring-2 focus:ring-nl-primary/15";

  return (
    <AuthShell title={t("auth.registerTitle")} subtitle={t("auth.registerSubtitle")}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[
            { v: "buyer", label: t("auth.imBuyer"), icon: ShoppingBag },
            { v: "seller", label: t("auth.imSeller"), icon: Store },
          ].map((r) => (
            <button type="button" key={r.v} data-testid={`role-select-${r.v}`} onClick={() => set("role", r.v)}
              className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all ${form.role === r.v ? "border-nl-primary bg-nl-primary/5 text-nl-primary" : "border-nl-border bg-white text-nl-textSecondary"}`}>
              <r.icon className="h-4 w-4" /> {r.label}
            </button>
          ))}
        </div>

        <input data-testid="register-name-input" className={inputCls} placeholder={t("auth.fullName")} value={form.name} onChange={(e) => set("name", e.target.value)} required />
        <input data-testid="register-email-input" type="email" className={inputCls} placeholder={t("auth.emailOpt")} value={form.email} onChange={(e) => set("email", e.target.value)} />
        <input data-testid="register-phone-input" className={inputCls} placeholder={t("auth.phoneOpt")} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        <input data-testid="register-password-input" type="password" className={inputCls} placeholder={t("auth.password")} value={form.password} onChange={(e) => set("password", e.target.value)} required />

        {form.role === "seller" ? (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("auth.sellerType")}</label>
            <select data-testid="register-seller-tier" className={inputCls} value={form.seller_tier} onChange={(e) => set("seller_tier", e.target.value)}>
              <option value="merchant">{t("roles.merchant")}</option>
              <option value="small_trader">{t("roles.small_trader")}</option>
              <option value="big_trader">{t("roles.big_trader")}</option>
            </select>
            <p className="mt-1 text-xs text-nl-textMuted">{t("auth.sellerNote")}</p>
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("auth.buyerType")}</label>
            <select data-testid="register-buyer-tier" className={inputCls} value={form.buyer_tier} onChange={(e) => set("buyer_tier", e.target.value)}>
              <option value="general">{t("roles.general")}</option>
              <option value="premium">{t("roles.premium")}</option>
            </select>
          </div>
        )}

        <button data-testid="register-submit-btn" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white transition-transform hover:scale-[1.02] btn-press disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("auth.createBtn")}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-nl-textMuted">
        <span className="h-px flex-1 bg-nl-border" /> {t("auth.or")} <span className="h-px flex-1 bg-nl-border" />
      </div>
      <GoogleButton label={t("auth.signupGoogle")} />
      <p className="mt-6 text-center text-sm text-nl-textSecondary">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" data-testid="goto-login-link" className="font-semibold text-nl-primary hover:underline">{t("auth.login")}</Link>
      </p>
    </AuthShell>
  );
}
