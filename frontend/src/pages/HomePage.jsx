import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { useLang } from "../context/LanguageContext";
import {
  ShieldCheck, TrendingUp, ShoppingBag, FileSignature, Handshake,
  Wallet, BadgeCheck, ArrowRight, Lock, Scale, Truck, CheckCircle2, Sparkles,
} from "lucide-react";

const BUY_IMG = "https://images.unsplash.com/photo-1599050751795-6cdaafbc2319?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzJ8MHwxfHNlYXJjaHwxfHxzZWN1cmUlMjBkaWdpdGFsJTIwdHJhbnNhY3Rpb24lMjBidXNpbmVzcyUyMG1vZGVybnxlbnwwfHx8fDE3ODI2MjY0NjR8MA&ixlib=rb-4.1.0&q=85";
const CONTRACT_IMG = "https://images.pexels.com/photos/4963359/pexels-photo-4963359.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const MP1 = "https://images.unsplash.com/photo-1560617544-b4f287789e24?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MDV8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBzbWFydHBob25lcyUyMGRlc2slMjBlbGVjdHJvbmljc3xlbnwwfHx8fDE3ODI2MjY0NjR8MA&ixlib=rb-4.1.0&q=85";
const MP2 = "https://images.unsplash.com/photo-1690052591883-31fe33e2c5ab?w=800&q=85";

const taka = (n) => `৳${Number(n).toLocaleString("en-BD")}`;

export default function HomePage() {
  const { t } = useLang();

  const FEATURES = [
    { icon: TrendingUp, title: t("home.f1Title"), desc: t("home.f1Desc"), color: "#0A2E26" },
    { icon: ShoppingBag, title: t("home.f2Title"), desc: t("home.f2Desc"), color: "#C1A661" },
    { icon: FileSignature, title: t("home.f3Title"), desc: t("home.f3Desc"), color: "#2977A8" },
    { icon: Handshake, title: t("home.f4Title"), desc: t("home.f4Desc"), color: "#00A16B" },
  ];
  const STEPS = [
    { icon: FileSignature, title: t("home.s1Title"), desc: t("home.s1Desc") },
    { icon: Wallet, title: t("home.s2Title"), desc: t("home.s2Desc") },
    { icon: Truck, title: t("home.s3Title"), desc: t("home.s3Desc") },
    { icon: CheckCircle2, title: t("home.s4Title"), desc: t("home.s4Desc") },
  ];

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-nl-primary">
        <div className="nl-grain absolute inset-0 opacity-[0.05]" />
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-nl-mint/10 blur-3xl" />
        <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-nl-gold/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-white/90">
              <Lock className="h-3.5 w-3.5" /> {t("home.badge")}
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t("home.heroTitle")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
              {t("home.heroSubtitle")}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/register" data-testid="hero-get-started-btn" className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 font-semibold text-nl-primary transition-transform hover:scale-[1.03] btn-press">
                {t("home.startDeal")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/marketplace" data-testid="hero-marketplace-btn" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-8 py-3.5 font-semibold text-white transition-colors hover:bg-white/10">
                {t("home.browse")}
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-white/60">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-nl-mint" /> {t("home.trust1")}</span>
              <span className="flex items-center gap-2"><Scale className="h-4 w-4 text-nl-mint" /> {t("home.trust2")}</span>
              <span className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-nl-gold" /> {t("home.trust3")}</span>
            </div>
          </motion.div>

          {/* Floating glass escrow card */}
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }} className="relative mx-auto w-full max-w-md">
            <div className="animate-float rounded-3xl border border-white/15 bg-white/10 p-2 backdrop-blur-xl">
              <div className="rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-nl-textMuted">
                    <Sparkles className="h-4 w-4 text-nl-gold" /> {t("home.escrowCardTitle")}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-nl-mint/15 px-3 py-1 text-xs font-bold text-nl-success">
                    <ShieldCheck className="h-3.5 w-3.5" /> {t("home.escrowCardStatus")}
                  </span>
                </div>
                <div className="mt-5 flex items-center gap-3 rounded-xl bg-nl-surfaceAlt p-3">
                  <img src={MP1} alt="" className="h-14 w-14 rounded-lg object-cover" />
                  <div>
                    <p className="font-semibold text-nl-text">{t("home.escrowCardItem")}</p>
                    <p className="font-mono-accent text-lg font-bold text-nl-primary">{taka(85000)}</p>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    { label: t("home.escrowCardHeld"), done: true },
                    { label: t("home.escrowCardRelease"), done: false },
                  ].map((row, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-full ${row.done ? "bg-nl-mint text-nl-primary" : "border-2 border-dashed border-nl-border text-nl-textMuted"}`}>
                        {row.done ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
                      </span>
                      <span className={`text-sm font-semibold ${row.done ? "text-nl-text" : "text-nl-textMuted"}`}>{row.label}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex gap-2">
                  {["bKash", "Nagad", "Rocket"].map((p) => (
                    <span key={p} className="flex-1 rounded-lg border border-nl-border py-2 text-center text-xs font-bold text-nl-textSecondary">{p}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-gold">{t("home.whatYouCanDo")}</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-nl-text lg:text-4xl">{t("home.featuresTitle")}</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }} className="nl-card nl-card-hover p-7" data-testid={`feature-card-${i}`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: `${f.color}14`, color: f.color }}>
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-xl font-bold text-nl-text">{f.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-nl-textSecondary">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Split blocks */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-3xl bg-nl-surfaceAlt p-8 md:grid-cols-2 md:p-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-gold">{t("home.buyBlockTag")}</p>
            <h3 className="mt-3 font-display text-3xl font-bold text-nl-text">{t("home.buyBlockTitle")}</h3>
            <p className="mt-4 leading-relaxed text-nl-textSecondary">{t("home.buyBlockDesc")}</p>
            <ul className="mt-6 space-y-3">
              {[t("home.buyPoint1"), t("home.buyPoint2"), t("home.buyPoint3")].map((tx) => (
                <li key={tx} className="flex items-center gap-3 text-sm font-medium text-nl-text">
                  <CheckCircle2 className="h-5 w-5 text-nl-success" /> {tx}
                </li>
              ))}
            </ul>
          </div>
          <img src={BUY_IMG} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        </div>

        <div className="mt-8 grid items-center gap-10 rounded-3xl bg-nl-primary p-8 text-white md:grid-cols-2 md:p-12">
          <img src={CONTRACT_IMG} alt="" className="order-2 aspect-[4/3] w-full rounded-2xl object-cover md:order-1" />
          <div className="order-1 md:order-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-gold">{t("home.contractTag")}</p>
            <h3 className="mt-3 font-display text-3xl font-bold">{t("home.contractTitle")}</h3>
            <p className="mt-4 leading-relaxed text-white/70">{t("home.contractDesc")}</p>
            <Link to="/register" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-semibold text-nl-primary btn-press">
              {t("home.contractCta")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-gold">{t("home.howTag")}</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-nl-text lg:text-4xl">{t("home.howTitle")}</h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="nl-card h-full p-7" data-testid={`how-step-${i}`}>
              <span className="font-mono-accent text-sm font-bold text-nl-gold">0{i + 1}</span>
              <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-nl-primary/8 text-nl-primary">
                <s.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-nl-text">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-nl-textSecondary">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Marketplace CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-nl-border bg-white p-8 md:p-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-gold">{t("home.mpTag")}</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-nl-text lg:text-4xl">{t("home.mpTitle")}</h2>
              <p className="mt-4 leading-relaxed text-nl-textSecondary">{t("home.mpDesc")}</p>
              <Link to="/marketplace" data-testid="cta-marketplace-btn" className="mt-6 inline-flex items-center gap-2 rounded-full bg-nl-primary px-8 py-3.5 font-semibold text-white hover:bg-nl-primaryHover btn-press">
                {t("home.mpCta")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[MP1, MP2].map((src, i) => (
                <img key={src} src={src} alt="" className={`aspect-square w-full rounded-2xl object-cover ${i === 1 ? "mt-8" : ""}`} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
