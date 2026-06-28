import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import {
  ShieldCheck, TrendingUp, ShoppingBag, FileSignature, Handshake,
  Wallet, BadgeCheck, ArrowRight, Lock, Scale, Truck, CheckCircle2,
} from "lucide-react";

const HERO_BG =
  "https://images.unsplash.com/photo-1633788989414-8a8d43ff985e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwzfHxkaGFrYSUyMGNpdHklMjBiYW5nbGFkZXNofGVufDB8fHx8MTc4MjYyMzYwMnww&ixlib=rb-4.1.0&q=85";
const BUY_IMG =
  "https://images.unsplash.com/photo-1563013544-824ae1b704d3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwxfHxzZWN1cmUlMjBvbmxpbmUlMjBwYXltZW50JTIwcGhvbmV8ZW58MHx8fHwxNzgyNjIzNjAyfDA&ixlib=rb-4.1.0&q=85";
const CONTRACT_IMG =
  "https://images.pexels.com/photos/4963359/pexels-photo-4963359.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

const FEATURES = [
  { icon: TrendingUp, title: "Sell Safely", bn: "নিরাপদে বিক্রি", desc: "List your product or service and get paid only after the buyer funds the escrow. No more chasing payments.", color: "#0D4F38" },
  { icon: ShoppingBag, title: "Buy Safely", bn: "নিরাপদে কিনুন", desc: "Your money stays protected in escrow until you confirm you received exactly what was promised.", color: "#CD5C41" },
  { icon: FileSignature, title: "Custom Transactions", bn: "কাস্টম লেনদেন", desc: "Freelance work, services, or one-off deals — create a tailored escrow with any registered user.", color: "#2977A8" },
  { icon: Handshake, title: "Contract Transactions", bn: "চুক্তিভিত্তিক", desc: "Add written terms and conditions to high-value deals. Both parties agree before funds move.", color: "#1E7D5B" },
];

const STEPS = [
  { icon: FileSignature, title: "Create deal", desc: "Buyer or seller creates an escrow transaction and invites the other party." },
  { icon: Wallet, title: "Buyer funds escrow", desc: "Buyer pays into Nirapod Lenden via bKash, Nagad or Rocket. Money is held safely." },
  { icon: Truck, title: "Seller delivers", desc: "Seller ships the product or completes the service and marks it as delivered." },
  { icon: CheckCircle2, title: "Funds released", desc: "Buyer confirms — funds are released to the seller. Disputes are settled by admins." },
];

export default function HomePage() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_BG} alt="Dhaka city" className="h-full w-full object-cover" />
          <div className="absolute inset-0" style={{ backgroundColor: "rgba(13,79,56,0.92)" }} />
          <div className="nl-grain absolute inset-0 opacity-[0.04]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-6 py-24 md:px-12 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/90">
              <Lock className="h-3.5 w-3.5" /> Escrow-Protected • Bangladesh
            </span>
            <h1 className="mt-6 font-display text-5xl font-extrabold leading-none tracking-tight text-white lg:text-7xl">
              Buy & sell without fear of getting cheated.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
              Nirapod Lenden holds the payment safely in escrow until the buyer confirms delivery.
              For merchants, traders and everyday buyers across Bangladesh. কেউ কাউকে ঠকাতে পারবে না।
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                data-testid="hero-get-started-btn"
                className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 font-semibold text-nl-primary transition-transform hover:scale-[1.02] btn-press"
              >
                Start a Safe Deal <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace"
                data-testid="hero-marketplace-btn"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-8 py-3.5 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse Marketplace
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/70">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Funds held in escrow</span>
              <span className="flex items-center gap-2"><Scale className="h-4 w-4" /> Admin dispute resolution</span>
              <span className="flex items-center gap-2"><BadgeCheck className="h-4 w-4" /> Verified sellers only</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features bento */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24 md:px-12">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-textMuted">What you can do</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-nl-text lg:text-4xl">
            Four ways to transact, one promise: safety.
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="nl-card nl-card-hover p-8"
              data-testid={`feature-card-${i}`}
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${f.color}1A`, color: f.color }}
              >
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-xl font-bold text-nl-text">{f.title}</h3>
              <p className="font-mono-accent text-xs text-nl-textMuted">{f.bn}</p>
              <p className="mt-3 text-sm leading-relaxed text-nl-textSecondary">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Split feature blocks */}
      <section className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="grid items-center gap-10 rounded-3xl bg-nl-surfaceAlt p-8 md:grid-cols-2 md:p-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-secondary">Buy Safely</p>
            <h3 className="mt-3 font-display text-3xl font-bold text-nl-text">Your money is never at risk.</h3>
            <p className="mt-4 text-base leading-relaxed text-nl-textSecondary">
              Pay into escrow, not directly to a stranger. We only release your payment to the seller
              after you confirm you got what you paid for. If something goes wrong, raise a dispute and
              our moderators step in.
            </p>
            <ul className="mt-6 space-y-3">
              {["Payment held until delivery confirmed", "Full refund on valid disputes", "Trusted by buyers nationwide"].map((t) => (
                <li key={t} className="flex items-center gap-3 text-sm font-medium text-nl-text">
                  <CheckCircle2 className="h-5 w-5 text-nl-success" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <img src={BUY_IMG} alt="Secure payment" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        </div>

        <div className="mt-8 grid items-center gap-10 rounded-3xl bg-nl-primary p-8 text-white md:grid-cols-2 md:p-12">
          <img src={CONTRACT_IMG} alt="Contract handshake" className="order-2 aspect-[4/3] w-full rounded-2xl object-cover md:order-1" />
          <div className="order-1 md:order-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/60">Contract-based deals</p>
            <h3 className="mt-3 font-display text-3xl font-bold">High-value deals, written terms.</h3>
            <p className="mt-4 text-base leading-relaxed text-white/80">
              For big traders and businesses, attach formal terms and conditions to your escrow. Both
              sides agree to the contract before any money moves — perfect for bulk orders, services and
              long-term supply deals.
            </p>
            <Link to="/register" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-semibold text-nl-primary btn-press">
              Create a contract deal <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-6 py-24 md:px-12">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-textMuted">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-nl-text lg:text-4xl">
            Safe in four simple steps
          </h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="relative" data-testid={`how-step-${i}`}>
              <div className="nl-card h-full p-8">
                <span className="font-mono-accent text-sm font-bold text-nl-secondary">0{i + 1}</span>
                <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-nl-primary/10 text-nl-primary">
                  <s.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-nl-text">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-nl-textSecondary">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Marketplace CTA */}
      <section className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="overflow-hidden rounded-3xl border border-nl-border bg-white p-8 md:p-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-textMuted">Classified Marketplace</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-nl-text lg:text-4xl">
                A Bikroy-style marketplace — but every seller is verified.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-nl-textSecondary">
                Buy and sell new & used products across electronics, vehicles, property and more.
                Every listing comes from a verified seller, and you can pay through escrow right from
                the product page.
              </p>
              <Link to="/marketplace" data-testid="cta-marketplace-btn" className="mt-6 inline-flex items-center gap-2 rounded-full bg-nl-primary px-8 py-3.5 font-semibold text-white hover:bg-nl-primaryHover btn-press">
                Explore Marketplace <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                "https://images.unsplash.com/photo-1573739022854-abceaeb585dc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwxfHxzbWFydHBob25lJTIwZmxhdGxheXxlbnwwfHx8fDE3ODI2MjM2MDJ8MA&ixlib=rb-4.1.0&q=85",
                "https://images.unsplash.com/photo-1690052591883-31fe33e2c5ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHwxfHx1c2VkJTIwY2FyJTIwc3RyZWV0fGVufDB8fHx8MTc4MjYyMzYwM3ww&ixlib=rb-4.1.0&q=85",
              ].map((src, i) => (
                <img key={src} src={src} alt="" className={`w-full rounded-2xl object-cover ${i === 0 ? "aspect-square" : "aspect-square mt-8"}`} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
