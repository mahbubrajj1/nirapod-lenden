import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import StatusBadge from "../components/StatusBadge";
import { Plus, ShieldCheck, ArrowRight } from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const FILTERS = ["all", "buying", "selling"];

export default function TransactionsPage() {
  const { user } = useAuth();
  const { t } = useLang();
  const [txns, setTxns] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/transactions").then((r) => setTxns(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = txns.filter((tx) => {
    if (filter === "buying") return tx.buyer_id === user?.user_id;
    if (filter === "selling") return tx.seller_id === user?.user_id;
    return true;
  });

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold text-nl-text">{t("txn.myTitle")}</h1>
          <Link to="/transactions/new" data-testid="new-txn-btn" className="inline-flex items-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white hover:bg-nl-primaryHover btn-press">
            <Plus className="h-4 w-4" /> {t("common.newDeal")}
          </Link>
        </div>

        <div className="mt-6 flex gap-2">
          {FILTERS.map((f) => (
            <button key={f} data-testid={`filter-${f}`} onClick={() => setFilter(f)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${filter === f ? "bg-nl-primary text-white" : "bg-white text-nl-textSecondary border border-nl-border"}`}>
              {t(`txn.${f}`)}
            </button>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-nl-border bg-white">
          {loading ? (
            <div className="py-16 text-center text-nl-textMuted">{t("common.loading")}</div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <ShieldCheck className="h-10 w-10 text-nl-textMuted" />
              <p className="text-nl-textSecondary">{t("txn.none")}</p>
            </div>
          ) : (
            <div className="divide-y divide-nl-border">
              {filtered.map((tx) => (
                <Link key={tx.txn_id} to={`/transactions/${tx.txn_id}`} data-testid={`txn-item-${tx.txn_id}`} className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-nl-surfaceAlt">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-nl-text">{tx.title}</p>
                    <p className="text-sm text-nl-textMuted">
                      {tx.buyer_id === user?.user_id ? `${t("txn.buyingFrom")} ${tx.seller?.name}` : `${t("txn.sellingTo")} ${tx.buyer?.name}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="font-mono-accent font-bold text-nl-text">{taka(tx.amount)}</span>
                    <StatusBadge status={tx.status} />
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
