import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import Layout from "../components/Layout";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import EscrowStepper from "../components/EscrowStepper";
import StatusBadge, { STATUS_META } from "../components/StatusBadge";
import {
  ArrowLeft, Wallet, Truck, CheckCircle2, ShieldAlert, X, Loader2,
  FileText, User, Clock,
} from "lucide-react";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;

const PAY_LOGOS = {
  bkash: "bKash", nagad: "Nagad", rocket: "Rocket",
};

export default function TransactionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useLang();
  const [txn, setTxn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [fundOpen, setFundOpen] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get(`/transactions/${id}`);
      setTxn(data);
    } catch (e) {
      toast.error("Could not load transaction");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const act = async (fn) => {
    setActing(true);
    try {
      await fn();
      await load();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setActing(false);
    }
  };

  if (loading) return <Layout><div className="py-24 text-center text-nl-textMuted">{t("common.loading")}</div></Layout>;
  if (!txn) return <Layout><div className="py-24 text-center">Not found</div></Layout>;

  const isBuyer = txn.buyer_id === user?.user_id;
  const isSeller = txn.seller_id === user?.user_id;

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/transactions" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-nl-textSecondary hover:text-nl-primary">
          <ArrowLeft className="h-4 w-4" /> {t("txn.backList")}
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono-accent text-xs text-nl-textMuted">{txn.txn_id}</p>
            <h1 className="font-display text-3xl font-bold text-nl-text">{txn.title}</h1>
            <p className="mt-1 text-sm text-nl-textSecondary">{t(`txn.${txn.type}`)}</p>
          </div>
          <StatusBadge status={txn.status} />
        </div>

        {/* Stepper */}
        <div className="mt-8 rounded-2xl border border-nl-border bg-white p-8">
          <EscrowStepper status={txn.status} />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {/* Details */}
          <div className="md:col-span-2 space-y-6">
            <div className="rounded-2xl border border-nl-border bg-white p-6">
              <h3 className="font-display text-lg font-bold text-nl-text">{t("txn.details")}</h3>
              <p className="mt-3 text-nl-textSecondary">{txn.description}</p>
              {txn.terms && (
                <div className="mt-4 rounded-xl bg-nl-surfaceAlt p-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-nl-textMuted"><FileText className="h-4 w-4" /> {t("txn.contractTerms")}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-nl-text">{txn.terms}</p>
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-nl-textMuted" />
                  <span className="text-nl-textMuted">{t("txn.buyer")}:</span> <span className="font-semibold text-nl-text">{txn.buyer?.name}{isBuyer ? ` (${t("txn.you")})` : ""}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-nl-textMuted" />
                  <span className="text-nl-textMuted">{t("txn.seller")}:</span> <span className="font-semibold text-nl-text">{txn.seller?.name}{isSeller ? ` (${t("txn.you")})` : ""}</span>
                </div>
              </div>
            </div>

            {/* History timeline */}
            <div className="rounded-2xl border border-nl-border bg-white p-6">
              <h3 className="font-display text-lg font-bold text-nl-text">{t("txn.timeline")}</h3>
              <ol className="mt-4 space-y-4">
                {txn.history?.map((h, i) => (
                  <li key={i} className="flex gap-3" data-testid={`history-${i}`}>
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: (STATUS_META[h.status]?.bg) || "#EFF1EC", color: STATUS_META[h.status]?.color || "#7A8A81" }}>
                      <Clock className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-nl-text">{h.note}</p>
                      <p className="text-xs text-nl-textMuted">{new Date(h.at).toLocaleString()}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Money + actions */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-nl-border bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-nl-textMuted">{t("txn.escrowAmount")}</p>
              <p className="font-display text-3xl font-bold text-nl-text">{taka(txn.amount)}</p>
              <div className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between"><span className="text-nl-textMuted">{t("txn.platformFee")}</span><span className="text-nl-text">{taka(txn.fee)}</span></div>
                <div className="flex justify-between"><span className="text-nl-textMuted">{t("txn.sellerReceives")}</span><span className="font-semibold text-nl-success">{taka(txn.seller_receives)}</span></div>
                <div className="flex justify-between"><span className="text-nl-textMuted">{t("txn.payVia")}</span><span className="font-semibold text-nl-text">{PAY_LOGOS[txn.payment_method]}</span></div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              {isBuyer && txn.status === "created" && (
                <button data-testid="fund-btn" onClick={() => setFundOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white hover:bg-nl-primaryHover btn-press">
                  <Wallet className="h-4 w-4" /> {t("txn.fundBtn")}
                </button>
              )}
              {isSeller && txn.status === "funded" && (
                <button data-testid="ship-btn" disabled={acting} onClick={() => act(() => api.post(`/transactions/${id}/ship`).then(() => toast.success("Marked as delivered")))} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white hover:bg-nl-primaryHover btn-press">
                  <Truck className="h-4 w-4" /> {t("txn.markDelivered")}
                </button>
              )}
              {isBuyer && (txn.status === "shipped" || txn.status === "funded") && (
                <button data-testid="confirm-delivery-btn" disabled={acting} onClick={() => act(() => api.post(`/transactions/${id}/deliver`).then(() => toast.success("Funds released to seller!")))} className="flex w-full items-center justify-center gap-2 rounded-full bg-nl-success px-6 py-3 font-semibold text-white btn-press">
                  <CheckCircle2 className="h-4 w-4" /> {t("txn.confirmRelease")}
                </button>
              )}
              {(isBuyer || isSeller) && ["funded", "shipped"].includes(txn.status) && (
                <button data-testid="dispute-btn" onClick={() => setDisputeOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-full border border-nl-error/40 bg-white px-6 py-3 font-semibold text-nl-error hover:bg-nl-error/5 btn-press">
                  <ShieldAlert className="h-4 w-4" /> {t("txn.raiseDispute")}
                </button>
              )}
              {(isBuyer || isSeller) && txn.status === "created" && (
                <button data-testid="cancel-btn" disabled={acting} onClick={() => act(() => api.post(`/transactions/${id}/cancel`).then(() => toast.success("Transaction cancelled")))} className="w-full rounded-full border border-nl-border bg-white px-6 py-3 font-semibold text-nl-textSecondary hover:bg-nl-surfaceAlt btn-press">
                  {t("txn.cancelTxn")}
                </button>
              )}
              {txn.status === "released" && (
                <div className="rounded-xl bg-nl-success/10 p-4 text-center text-sm font-semibold text-nl-success">
                  ✓ {t("txn.completedMsg")}
                </div>
              )}
              {txn.status === "disputed" && (
                <div className="rounded-xl bg-nl-error/10 p-4 text-center text-sm font-semibold text-nl-error">
                  {t("txn.disputedMsg")}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {fundOpen && <FundModal id={id} onClose={() => setFundOpen(false)} method={txn.payment_method} onDone={load} />}
      {disputeOpen && <DisputeModal id={id} onClose={() => setDisputeOpen(false)} onDone={load} />}
    </Layout>
  );
}

function FundModal({ id, onClose, method, onDone }) {
  const { t } = useLang();
  const [m, setM] = useState(method || "bkash");
  const [account, setAccount] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const pay = async () => {
    setLoading(true);
    try {
      await api.post(`/transactions/${id}/fund`, { payment_method: m, account_number: account, txn_pin: pin });
      toast.success("Escrow funded! Money is held safely.");
      onClose();
      onDone();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} title={t("txn.fundTitle")} testid="fund-modal">
      <p className="text-sm text-nl-textSecondary">{t("txn.fundDesc")}</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {["bkash", "nagad", "rocket"].map((p) => (
          <button key={p} data-testid={`pay-${p}`} onClick={() => setM(p)} className={`rounded-xl border py-3 text-sm font-bold capitalize ${m === p ? "border-nl-primary bg-nl-primary/5 text-nl-primary" : "border-nl-border text-nl-textSecondary"}`}>{p}</button>
        ))}
      </div>
      <input data-testid="fund-account-input" value={account} onChange={(e) => setAccount(e.target.value)} placeholder={`${m} ${t("txn.accountNo")}`} className="mt-4 w-full rounded-xl border border-nl-border px-4 py-3 outline-none focus:border-nl-primary" />
      <input data-testid="fund-pin-input" value={pin} onChange={(e) => setPin(e.target.value)} placeholder={t("txn.pinDemo")} type="password" className="mt-3 w-full rounded-xl border border-nl-border px-4 py-3 outline-none focus:border-nl-primary" />
      <button data-testid="fund-confirm-btn" disabled={loading || !account} onClick={pay} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-nl-primary px-6 py-3 font-semibold text-white btn-press disabled:opacity-60">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("txn.payHold")}
      </button>
      <p className="mt-3 text-center text-xs text-nl-textMuted">{t("txn.demoPay")}</p>
    </Modal>
  );
}

function DisputeModal({ id, onClose, onDone }) {
  const { t } = useLang();
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    setLoading(true);
    try {
      await api.post(`/transactions/${id}/dispute`, { reason });
      toast.success("Dispute raised. An admin will review.");
      onClose();
      onDone();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Modal onClose={onClose} title={t("txn.disputeTitle")} testid="dispute-modal">
      <p className="text-sm text-nl-textSecondary">{t("txn.disputeDesc")}</p>
      <textarea data-testid="dispute-reason-input" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("txn.disputePlaceholder")} className="mt-4 w-full rounded-xl border border-nl-border px-4 py-3 outline-none focus:border-nl-primary" />
      <button data-testid="dispute-submit-btn" disabled={loading || !reason} onClick={submit} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-nl-error px-6 py-3 font-semibold text-white btn-press disabled:opacity-60">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t("txn.submitDispute")}
      </button>
    </Modal>
  );
}

function Modal({ children, onClose, title, testid }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose} data-testid={testid}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-nl-text">{title}</h3>
          <button onClick={onClose} className="text-nl-textMuted hover:text-nl-text"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
