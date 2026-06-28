import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import { Plus, ShieldCheck, ArrowRight } from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const FILTERS = ["all", "buying", "selling"];

export default function TransactionsPage() {
  const { user } = useAuth();
  const [txns, setTxns] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/transactions").then((r) => setTxns(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = txns.filter((t) => {
    if (filter === "buying") return t.buyer_id === user?.user_id;
    if (filter === "selling") return t.seller_id === user?.user_id;
    return true;
  });

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-6 py-12 md:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold text-nl-text">My Transactions</h1>
          <Link to="/transactions/new" data-testid="new-txn-btn" className="inline-flex items-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white hover:bg-nl-primaryHover btn-press">
            <Plus className="h-4 w-4" /> New Safe Deal
          </Link>
        </div>

        <div className="mt-6 flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              data-testid={`filter-${f}`}
              onClick={() => setFilter(f)}
              className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors ${
                filter === f ? "bg-nl-primary text-white" : "bg-white text-nl-textSecondary border border-nl-border"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-nl-border bg-white">
          {loading ? (
            <div className="py-16 text-center text-nl-textMuted">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <ShieldCheck className="h-10 w-10 text-nl-textMuted" />
              <p className="text-nl-textSecondary">No transactions in this view.</p>
            </div>
          ) : (
            <div className="divide-y divide-nl-border">
              {filtered.map((t) => (
                <Link key={t.txn_id} to={`/transactions/${t.txn_id}`} data-testid={`txn-item-${t.txn_id}`} className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-nl-surfaceAlt">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-nl-text">{t.title}</p>
                    <p className="text-sm text-nl-textMuted">
                      {t.buyer_id === user?.user_id ? `Buying from ${t.seller?.name}` : `Selling to ${t.buyer?.name}`} • {t.type.replace("_", " ")}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="font-mono-accent font-bold text-nl-text">{taka(t.amount)}</span>
                    <StatusBadge status={t.status} />
                    <ArrowRight className="hidden h-4 w-4 text-nl-textMuted sm:block" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
