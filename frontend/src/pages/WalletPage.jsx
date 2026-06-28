import { useEffect, useState } from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { Wallet, ArrowDownToLine, ArrowUpRight, Loader2, X } from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;

export default function WalletPage() {
  const { refresh } = useAuth();
  const { t } = useLang();
  const [data, setData] = useState({ balance: 0, history: [] });
  const [open, setOpen] = useState(false);

  const load = () => api.get("/wallet").then((r) => setData(r.data));
  useEffect(() => { load(); }, []);

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-nl-text">{t("wallet.title")}</h1>

        <div className="mt-6 overflow-hidden rounded-3xl bg-nl-primary p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-wider text-white/50">{t("wallet.available")}</p>
              <p className="mt-2 font-display text-5xl font-bold">{taka(data.balance)}</p>
              <p className="mt-1 text-sm text-white/50">{t("wallet.earnings")}</p>
            </div>
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10"><Wallet className="h-8 w-8" /></span>
          </div>
          <button data-testid="withdraw-btn" onClick={() => setOpen(true)} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-nl-primary btn-press">
            <ArrowDownToLine className="h-4 w-4" /> {t("wallet.withdraw")}
          </button>
        </div>

        <h2 className="mt-10 font-display text-xl font-bold text-nl-text">{t("wallet.history")}</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-nl-border bg-white">
          {data.history.length === 0 ? (
            <div className="py-16 text-center text-nl-textMuted">{t("wallet.noActivity")}</div>
          ) : (
            <div className="divide-y divide-nl-border">
              {data.history.map((h) => (
                <div key={h.id} className="flex items-center justify-between p-5" data-testid={`wallet-row-${h.id}`}>
                  <div className="flex items-center gap-3">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-full ${h.type === "credit" ? "bg-nl-success/10 text-nl-success" : "bg-nl-error/10 text-nl-error"}`}>
                      {h.type === "credit" ? <ArrowDownToLine className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                    </span>
                    <div>
                      <p className="font-semibold text-nl-text">{h.note}</p>
                      <p className="text-xs text-nl-textMuted">{new Date(h.at).toLocaleString()}</p>
                    </div>
                  </div>
                  <span className={`font-mono-accent font-bold ${h.type === "credit" ? "text-nl-success" : "text-nl-error"}`}>
                    {h.type === "credit" ? "+" : "-"}{taka(h.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {open && <WithdrawModal balance={data.balance} onClose={() => setOpen(false)} onDone={() => { load(); refresh(); }} t={t} />}
    </Layout>
  );
}

function WithdrawModal({ balance, onClose, onDone, t }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bkash");
  const [account, setAccount] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await api.post("/wallet/withdraw", { amount: parseFloat(amount), method, account_number: account });
      toast.success("Withdrawal successful (demo)");
      onClose();
      onDone();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose} data-testid="withdraw-modal">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-nl-text">{t("wallet.withdrawTitle")}</h3>
          <button onClick={onClose}><X className="h-5 w-5 text-nl-textMuted" /></button>
        </div>
        <p className="mt-2 text-sm text-nl-textSecondary">{t("wallet.availableShort")}: {taka(balance)}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {["bkash", "nagad", "rocket"].map((p) => (
            <button key={p} onClick={() => setMethod(p)} className={`rounded-xl border py-2.5 text-sm font-bold capitalize ${method === p ? "border-nl-primary bg-nl-primary/5 text-nl-primary" : "border-nl-border text-nl-textSecondary"}`}>{p}</button>
          ))}
        </div>
        <input data-testid="withdraw-amount-input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={t("wallet.amount")} className="mt-4 w-full rounded-xl border border-nl-border px-4 py-3 outline-none focus:border-nl-primary" />
        <input data-testid="withdraw-account-input" value={account} onChange={(e) => setAccount(e.target.value)} placeholder={`${method} ${t("wallet.number")}`} className="mt-3 w-full rounded-xl border border-nl-border px-4 py-3 outline-none focus:border-nl-primary" />
        <button data-testid="withdraw-confirm-btn" disabled={loading || !amount || !account} onClick={submit} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white btn-press disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("wallet.withdraw")}
        </button>
      </div>
    </div>
  );
}
