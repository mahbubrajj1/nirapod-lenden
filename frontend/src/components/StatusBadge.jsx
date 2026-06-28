import { CheckCircle2, Clock, Truck, ShieldAlert, XCircle, Wallet, FileCheck } from "lucide-react";

export const STATUS_META = {
  created: { label: "Created", color: "#2977A8", bg: "#E4F0F8", icon: FileCheck },
  funded: { label: "Funded (In Escrow)", color: "#F2A633", bg: "#FCEFD6", icon: Wallet },
  shipped: { label: "Delivered by Seller", color: "#2977A8", bg: "#E4F0F8", icon: Truck },
  released: { label: "Completed", color: "#1E7D5B", bg: "#E2F2EB", icon: CheckCircle2 },
  disputed: { label: "Disputed", color: "#D33F3F", bg: "#FBE3E3", icon: ShieldAlert },
  refunded: { label: "Refunded", color: "#7A8A81", bg: "#EFF1EC", icon: XCircle },
  cancelled: { label: "Cancelled", color: "#7A8A81", bg: "#EFF1EC", icon: XCircle },
};

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.created;
  const Icon = meta.icon || Clock;
  return (
    <span
      data-testid={`status-badge-${status}`}
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
      style={{ color: meta.color, backgroundColor: meta.bg }}
    >
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}
