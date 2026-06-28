import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { ShieldCheck, Loader2, CheckCircle2 } from "lucide-react";

export function GoogleButton({ label }) {
  const handleGoogle = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/dashboard";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };
  return (
    <button
      type="button"
      onClick={handleGoogle}
      data-testid="google-login-btn"
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-nl-border bg-white px-4 py-3 font-semibold text-nl-text transition-colors hover:bg-nl-surfaceAlt btn-press"
    >
      <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="" className="h-5 w-5" />
      {label}
    </button>
  );
}

export function AuthShell({ title, subtitle, children }) {
  const { t } = useLang();
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-nl-primary md:block">
        <div className="nl-grain absolute inset-0 opacity-[0.05]" />
        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-nl-mint/10 blur-3xl" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-nl-gold/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><ShieldCheck className="h-5 w-5" /></span>
            <span className="font-display text-xl font-bold">Nirapod Lenden</span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight">{t("auth.welcomeSide")}</h2>
            <p className="mt-4 max-w-md text-white/70">{t("auth.welcomeSideDesc")}</p>
            <div className="mt-8 space-y-3">
              {[t("home.trust1"), t("home.trust2"), t("home.trust3")].map((tx) => (
                <p key={tx} className="flex items-center gap-2 text-sm text-white/80"><CheckCircle2 className="h-4 w-4 text-nl-mint" /> {tx}</p>
              ))}
            </div>
          </div>
          <p className="font-display text-sm text-white/40">কেউ কাউকে ঠকাতে পারবে না।</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-nl-bg px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 md:invisible">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-nl-primary text-white"><ShieldCheck className="h-5 w-5" /></span>
              <span className="font-display text-lg font-bold text-nl-primary">Nirapod Lenden</span>
            </Link>
            <LanguageSwitcher />
          </div>
          <h1 className="font-display text-3xl font-bold text-nl-text">{title}</h1>
          <p className="mt-2 text-nl-textSecondary">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginWithData } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { identifier, password });
      loginWithData(data);
      toast.success("Welcome back!");
      navigate(location.state?.from || "/dashboard");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full rounded-xl border border-nl-border bg-nl-surfaceAlt px-4 py-3 outline-none transition-all focus:bg-white focus:border-nl-primary focus:ring-2 focus:ring-nl-primary/15";

  return (
    <AuthShell title={t("auth.loginTitle")} subtitle={t("auth.loginSubtitle")}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("auth.emailOrPhone")}</label>
          <input data-testid="login-identifier-input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@email.com or 017XXXXXXXX" className={inputCls} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-nl-text">{t("auth.password")}</label>
          <input data-testid="login-password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={inputCls} required />
        </div>
        <button data-testid="login-submit-btn" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white transition-transform hover:scale-[1.02] btn-press disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("auth.login")}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-nl-textMuted">
        <span className="h-px flex-1 bg-nl-border" /> {t("auth.or")} <span className="h-px flex-1 bg-nl-border" />
      </div>
      <GoogleButton label={t("auth.continueGoogle")} />
      <p className="mt-6 text-center text-sm text-nl-textSecondary">
        {t("auth.noAccount")}{" "}
        <Link to="/register" data-testid="goto-register-link" className="font-semibold text-nl-primary hover:underline">{t("auth.createAccount")}</Link>
      </p>
    </AuthShell>
  );
}
