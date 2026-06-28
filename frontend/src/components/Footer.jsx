import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useLang } from "../context/LanguageContext";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="mt-24 border-t border-nl-border bg-nl-primary text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold">Nirapod Lenden</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">{t("footer.tagline")}</p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-nl-gold">{t("footer.platform")}</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/75">
              <li><Link to="/marketplace" className="hover:text-white">{t("nav.marketplace")}</Link></li>
              <li><Link to="/register" className="hover:text-white">{t("footer.becomeSeller")}</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">{t("nav.dashboard")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-nl-gold">{t("footer.payments")}</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/75">
              <li>bKash</li>
              <li>Nagad</li>
              <li>Rocket</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-white/10 pt-6 text-sm text-white/50">
          © {new Date().getFullYear()} Nirapod Lenden. {t("footer.rights")}
        </div>
      </div>
    </footer>
  );
}
