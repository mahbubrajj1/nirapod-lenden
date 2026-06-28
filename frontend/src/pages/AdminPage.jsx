import { useEffect, useState } from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api, { formatApiError } from "../lib/api";
import StatusBadge from "../components/StatusBadge";
import {
  Users, BadgeCheck, ShieldAlert, Store, TrendingUp, Layers,
  Check, X, Loader2, Gavel,
} from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const TABS = [
  { k: "overview", label: "Overview", icon: TrendingUp },
  { k: "verifications", label: "Verifications", icon: BadgeCheck },
  { k: "disputes", label: "Disputes", icon: Gavel },
  { k: "users", label: "Users", icon: Users },
];

export default function AdminPage() {
  const [tab, setTab] = useState("overview");
  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-6 py-12 md:px-12">
        <h1 className="font-display text-3xl font-bold text-nl-text">Admin Panel</h1>
        <p className="mt-1 text-nl-textSecondary">Manage verifications, resolve disputes, and oversee the platform.</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t.k} data-testid={`admin-tab-${t.k}`} onClick={() => setTab(t.k)} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${tab === t.k ? "bg-nl-primary text-white" : "border border-nl-border bg-white text-nl-textSecondary"}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "overview" && <Overview />}
          {tab === "verifications" && <Verifications />}
          {tab === "disputes" && <Disputes />}
          {tab === "users" && <UsersTab />}
        </div>
      </div>
    </Layout>
  );
}

function Overview() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get("/admin/stats").then((r) => setStats(r.data)); }, []);
  const cards = [
    { label: "Total Users", value: stats?.total_users, icon: Users, c: "#0D4F38" },
    { label: "Sellers", value: stats?.total_sellers, icon: Store, c: "#CD5C41" },
    { label: "Pending Verifications", value: stats?.pending_verifications, icon: BadgeCheck, c: "#F2A633" },
    { label: "Listings", value: stats?.total_listings, icon: Layers, c: "#2977A8" },
    { label: "Transactions", value: stats?.total_transactions, icon: TrendingUp, c: "#1E7D5B" },
    { label: "Open Disputes", value: stats?.open_disputes, icon: ShieldAlert, c: "#D33F3F" },
    { label: "Escrow Volume", value: taka(stats?.escrow_volume), icon: TrendingUp, c: "#0D4F38" },
  ];
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="nl-card p-6" data-testid={`admin-stat-${c.label.replace(/\s+/g, "-").toLowerCase()}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-nl-textMuted">{c.label}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${c.c}1A`, color: c.c }}><c.icon className="h-4 w-4" /></span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-nl-text">{c.value ?? 0}</p>
        </div>
      ))}
    </div>
  );
}

function Verifications() {
  const [list, setList] = useState([]);
  const [busy, setBusy] = useState(null);
  const load = () => api.get("/admin/verifications").then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const decide = async (uid, decision) => {
    setBusy(uid);
    try {
      await api.post(`/admin/users/${uid}/verify`, { decision });
      toast.success(`Seller ${decision}d`);
      load();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally { setBusy(null); }
  };

  if (list.length === 0) return <Empty text="No pending verifications." />;
  return (
    <div className="space-y-4">
      {list.map((u) => (
        <div key={u.user_id} className="rounded-2xl border border-nl-border bg-white p-6" data-testid={`verification-${u.user_id}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold text-nl-text">{u.name}</p>
              <p className="text-sm text-nl-textMuted">{u.email || u.phone} • {u.seller_tier?.replace("_", " ")}</p>
              {u.verification_data && (
                <div className="mt-3 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
                  <p><span className="text-nl-textMuted">NID:</span> {u.verification_data.nid_number}</p>
                  <p><span className="text-nl-textMuted">Phone:</span> {u.verification_data.phone}</p>
                  {u.verification_data.business_name && <p><span className="text-nl-textMuted">Business:</span> {u.verification_data.business_name}</p>}
                  <p className="sm:col-span-2"><span className="text-nl-textMuted">Address:</span> {u.verification_data.address}</p>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button data-testid={`approve-${u.user_id}`} disabled={busy === u.user_id} onClick={() => decide(u.user_id, "approve")} className="inline-flex items-center gap-1 rounded-full bg-nl-success px-5 py-2.5 text-sm font-semibold text-white btn-press">
                {busy === u.user_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Approve
              </button>
              <button data-testid={`reject-${u.user_id}`} disabled={busy === u.user_id} onClick={() => decide(u.user_id, "reject")} className="inline-flex items-center gap-1 rounded-full border border-nl-error/40 px-5 py-2.5 text-sm font-semibold text-nl-error btn-press">
                <X className="h-4 w-4" /> Reject
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Disputes() {
  const [list, setList] = useState([]);
  const [busy, setBusy] = useState(null);
  const load = () => api.get("/admin/disputes").then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const resolve = async (txnId, decision) => {
    setBusy(txnId + decision);
    try {
      await api.post(`/admin/transactions/${txnId}/resolve`, { decision });
      toast.success(`Resolved: funds ${decision === "release" ? "released to seller" : "refunded to buyer"}`);
      load();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally { setBusy(null); }
  };

  if (list.length === 0) return <Empty text="No disputes." />;
  return (
    <div className="space-y-4">
      {list.map((d) => (
        <div key={d.dispute_id} className="rounded-2xl border border-nl-border bg-white p-6" data-testid={`dispute-${d.dispute_id}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <p className="font-display text-lg font-bold text-nl-text">{d.transaction?.title || d.txn_id}</p>
                {d.transaction && <StatusBadge status={d.transaction.status} />}
              </div>
              <p className="mt-1 text-sm text-nl-textMuted">Raised by {d.raised_by_name} • Amount {taka(d.transaction?.amount)}</p>
              <p className="mt-3 rounded-xl bg-nl-surfaceAlt p-3 text-sm text-nl-text">{d.reason}</p>
              {d.status === "resolved" && <p className="mt-2 text-sm font-semibold text-nl-success">Resolved: {d.resolution}</p>}
            </div>
            {d.status === "open" && (
              <div className="flex flex-col gap-2">
                <button data-testid={`release-${d.txn_id}`} disabled={!!busy} onClick={() => resolve(d.txn_id, "release")} className="inline-flex items-center justify-center gap-1 rounded-full bg-nl-success px-5 py-2.5 text-sm font-semibold text-white btn-press">
                  {busy === d.txn_id + "release" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Release to Seller
                </button>
                <button data-testid={`refund-${d.txn_id}`} disabled={!!busy} onClick={() => resolve(d.txn_id, "refund")} className="inline-flex items-center justify-center gap-1 rounded-full border border-nl-secondary/50 px-5 py-2.5 text-sm font-semibold text-nl-secondary btn-press">
                  Refund Buyer
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function UsersTab() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get("/admin/users").then((r) => setList(r.data)); }, []);
  return (
    <div className="overflow-hidden rounded-2xl border border-nl-border bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-nl-surfaceAlt text-xs uppercase tracking-wider text-nl-textMuted">
          <tr>
            <th className="px-5 py-3">Name</th>
            <th className="px-5 py-3">Contact</th>
            <th className="px-5 py-3">Role</th>
            <th className="px-5 py-3">Verified</th>
            <th className="px-5 py-3">Wallet</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-nl-border">
          {list.map((u) => (
            <tr key={u.user_id} data-testid={`admin-user-${u.user_id}`}>
              <td className="px-5 py-3 font-semibold text-nl-text">{u.name}</td>
              <td className="px-5 py-3 text-nl-textSecondary">{u.email || u.phone}</td>
              <td className="px-5 py-3 capitalize">{u.role}{u.seller_tier ? ` (${u.seller_tier.replace("_", " ")})` : ""}</td>
              <td className="px-5 py-3">{u.is_verified ? <span className="inline-flex items-center gap-1 font-semibold text-nl-success"><BadgeCheck className="h-4 w-4" /> Yes</span> : <span className="text-nl-textMuted">No</span>}</td>
              <td className="px-5 py-3 font-mono-accent">{taka(u.wallet_balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Empty({ text }) {
  return <div className="rounded-2xl border border-nl-border bg-white py-16 text-center text-nl-textMuted">{text}</div>;
}
