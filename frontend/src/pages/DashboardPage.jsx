import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import {
  Wallet, ArrowRightLeft, ShoppingBag, Store, BadgeCheck, AlertTriangle,
  Plus, ArrowRight, TrendingUp, CheckCircle2, Clock, ShieldCheck,
} from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;

function StatCard({ icon: Icon, label, value, accent, testid }) {
  return (
    <div className="nl-card p-6" data-testid={testid}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-nl-textMuted">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${accent}1A`, color: accent }}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-nl-text">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user, refresh } = useAuth();
  const [stats, setStats] = useState(null);
  const [txns, setTxns] = useState([]);

  useEffect(() => {
    api.get("/dashboard/stats").then((r) => setStats(r.data)).catch(() => {});
    api.get("/transactions").then((r) => setTxns(r.data.slice(0, 5))).catch(() => {});
    refresh().catch(() => {});
    // eslint-disable-next-line
  }, []);

  const isSeller = user?.role === "seller";
  const needsVerification = isSeller && !user?.is_verified;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-6 py-12 md:px-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-nl-textMuted">
                {user?.role} {user?.seller_tier ? `• ${user.seller_tier.replace("_", " ")}` : ""}{user?.buyer_tier ? `• ${user.buyer_tier} buyer` : ""}
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-nl-text lg:text-4xl">
                Hello, {user?.name?.split(" ")[0]} 👋
              </h1>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/transactions/new" data-testid="dash-new-txn-btn" className="inline-flex items-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white hover:bg-nl-primaryHover btn-press">
                <Plus className="h-4 w-4" /> New Safe Deal
              </Link>
              {isSeller && user?.is_verified && (
                <Link to="/listings/new" data-testid="dash-new-listing-btn" className="inline-flex items-center gap-2 rounded-full border border-nl-border bg-white px-6 py-3 font-semibold text-nl-primary hover:bg-nl-surfaceAlt btn-press">
                  <Store className="h-4 w-4" /> Post Listing
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        {/* Verification banner */}
        {needsVerification && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-nl-warning/30 bg-nl-warning/10 p-6" data-testid="verify-banner">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-nl-warning" />
              <div>
                <p className="font-semibold text-nl-text">
                  {user.verification_status === "pending" ? "Verification under review" : "Get verified to start selling"}
                </p>
                <p className="text-sm text-nl-textSecondary">
                  {user.verification_status === "pending"
                    ? "Our team is reviewing your documents. You'll be notified once approved."
                    : "Only verified sellers can post marketplace listings. It only takes a minute."}
                </p>
              </div>
            </div>
            {user.verification_status !== "pending" && (
              <Link to="/verify" data-testid="verify-cta-btn" className="rounded-full bg-nl-primary px-6 py-2.5 font-semibold text-white btn-press">
                Verify now
              </Link>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard testid="stat-wallet" icon={Wallet} label="Wallet Balance" value={taka(stats?.wallet_balance)} accent="#0D4F38" />
          <StatCard testid="stat-active" icon={Clock} label="Active Deals" value={stats?.active_transactions ?? 0} accent="#F2A633" />
          <StatCard testid="stat-completed" icon={CheckCircle2} label="Completed" value={stats?.completed_transactions ?? 0} accent="#1E7D5B" />
          <StatCard testid="stat-volume" icon={TrendingUp} label="Total Volume" value={taka(stats?.total_volume)} accent="#CD5C41" />
        </div>

        {/* Quick links */}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <QuickCard to="/wallet" icon={Wallet} title="Wallet" desc="View balance & withdraw earnings" testid="quick-wallet" />
          <QuickCard to="/transactions" icon={ArrowRightLeft} title="My Transactions" desc="Track all your escrow deals" testid="quick-transactions" />
          <QuickCard to="/marketplace" icon={ShoppingBag} title="Marketplace" desc="Browse verified listings" testid="quick-marketplace" />
        </div>

        {/* Recent transactions */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-nl-text">Recent transactions</h2>
            <Link to="/transactions" className="flex items-center gap-1 text-sm font-semibold text-nl-primary hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-nl-border bg-white">
            {txns.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <ShieldCheck className="h-10 w-10 text-nl-textMuted" />
                <p className="text-nl-textSecondary">No transactions yet. Start your first safe deal.</p>
                <Link to="/transactions/new" className="rounded-full bg-nl-primary px-6 py-2.5 font-semibold text-white btn-press">Create a deal</Link>
              </div>
            ) : (
              <div className="divide-y divide-nl-border">
                {txns.map((t) => (
                  <Link key={t.txn_id} to={`/transactions/${t.txn_id}`} data-testid={`txn-row-${t.txn_id}`} className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-nl-surfaceAlt">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-nl-text">{t.title}</p>
                      <p className="text-sm text-nl-textMuted">
                        {t.buyer_id === user?.user_id ? "You are buying" : "You are selling"} • {t.type.replace("_", " ")}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4">
                      <span className="font-mono-accent font-bold text-nl-text">{taka(t.amount)}</span>
                      <StatusBadge status={t.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function QuickCard({ to, icon: Icon, title, desc, testid }) {
  return (
    <Link to={to} data-testid={testid} className="nl-card nl-card-hover flex items-center gap-4 p-6">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-nl-primary/10 text-nl-primary">
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <p className="font-display font-bold text-nl-text">{title}</p>
        <p className="text-sm text-nl-textSecondary">{desc}</p>
      </div>
    </Link>
  );
}
