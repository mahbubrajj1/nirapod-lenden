import { CheckCircle2, Clock, Truck, ShieldAlert, XCircle, Wallet, FileCheck } from "lucide-react";
import { useLang } from "../context/LanguageContext";

export const STATUS_META = {
  created: { color: "#2977A8", bg: "#E4F0F8", icon: FileCheck },
  funded: { color: "#A98F4D", bg: "#F6EFDD", icon: Wallet },
  shipped: { color: "#2977A8", bg: "#E4F0F8", icon: Truck },
  released: { color: "#00A16B", bg: "#D9FBEE", icon: CheckCircle2 },
  disputed: { color: "#EF4444", bg: "#FCE5E5", icon: ShieldAlert },
  refunded: { color: "#6B7280", bg: "#F1F2F0", icon: XCircle },
  cancelled: { color: "#6B7280", bg: "#F1F2F0", icon: XCircle },
};

export default function StatusBadge({ status }) {
  const { t } = useLang();
  const meta = STATUS_META[status] || STATUS_META.created;
  const Icon = meta.icon || Clock;
  return (
    <span
      data-testid={`status-badge-${status}`}
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
      style={{ color: meta.color, backgroundColor: meta.bg }}
    >
      <Icon className="h-3.5 w-3.5" />
      {t(`status.${status}`)}
    </span>
  );
}
