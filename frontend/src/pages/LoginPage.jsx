import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, Loader2 } from "lucide-react";

const HERO_BG =
  "https://images.unsplash.com/photo-1633788989414-8a8d43ff985e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwzfHxkaGFrYSUyMGNpdHklMjBiYW5nbGFkZXNofGVufDB8fHx8MTc4MjYyMzYwMnww&ixlib=rb-4.1.0&q=85";

export function GoogleButton({ label = "Continue with Google" }) {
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
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden md:block">
        <img src={HERO_BG} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ backgroundColor: "rgba(13,79,56,0.92)" }} />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><ShieldCheck className="h-5 w-5" /></span>
            <span className="font-display text-xl font-extrabold">Nirapod Lenden</span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight">Trade with total peace of mind.</h2>
            <p className="mt-4 max-w-md text-white/80">
              Escrow-protected payments mean your money is safe until the deal is done. Join thousands of
              buyers and sellers across Bangladesh.
            </p>
          </div>
          <p className="text-sm text-white/50">কেউ কাউকে ঠকাতে পারবে না।</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-nl-bg px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2 md:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-nl-primary text-white"><ShieldCheck className="h-5 w-5" /></span>
            <span className="font-display text-xl font-extrabold text-nl-primary">Nirapod Lenden</span>
          </Link>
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

  return (
    <AuthShell title="Log in" subtitle="Welcome back. Access your safe transactions.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-nl-text">Email or Phone</label>
          <input
            data-testid="login-identifier-input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@email.com or 017XXXXXXXX"
            className="w-full rounded-xl border border-nl-border bg-white px-4 py-3 outline-none focus:border-nl-primary focus:ring-1 focus:ring-nl-primary"
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-nl-text">Password</label>
          <input
            data-testid="login-password-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-nl-border bg-white px-4 py-3 outline-none focus:border-nl-primary focus:ring-1 focus:ring-nl-primary"
            required
          />
        </div>
        <button
          data-testid="login-submit-btn"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-nl-primaryHover btn-press disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Log in
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-nl-textMuted">
        <span className="h-px flex-1 bg-nl-border" /> or <span className="h-px flex-1 bg-nl-border" />
      </div>
      <GoogleButton />
      <p className="mt-6 text-center text-sm text-nl-textSecondary">
        New to Nirapod Lenden?{" "}
        <Link to="/register" data-testid="goto-register-link" className="font-semibold text-nl-primary hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
