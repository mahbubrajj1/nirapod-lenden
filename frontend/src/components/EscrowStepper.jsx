import { Check } from "lucide-react";

const STEPS = [
  { key: "created", label: "Created" },
  { key: "funded", label: "Funded" },
  { key: "shipped", label: "Delivered" },
  { key: "released", label: "Released" },
];

const ORDER = { created: 0, funded: 1, shipped: 2, released: 3, disputed: 1, refunded: 1, cancelled: 0 };

export default function EscrowStepper({ status }) {
  const current = ORDER[status] ?? 0;
  const isTerminalBad = status === "disputed" || status === "refunded" || status === "cancelled";
  return (
    <div className="w-full" data-testid="escrow-stepper">
      <div className="flex items-center">
        {STEPS.map((step, i) => {
          const done = i < current || status === "released";
          const active = i === current && !isTerminalBad;
          return (
            <div key={step.key} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 font-bold transition-all"
                  style={{
                    borderColor: done ? "#1E7D5B" : active ? "#0D4F38" : "#E4E8DF",
                    background: done ? "#1E7D5B" : active ? "#0D4F38" : "#fff",
                    color: done || active ? "#fff" : "#7A8A81",
                  }}
                >
                  {done ? <Check className="h-5 w-5" /> : i + 1}
                </div>
                <span
                  className="mt-2 text-xs font-semibold"
                  style={{ color: done || active ? "#17211C" : "#7A8A81" }}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className="mx-2 h-0.5 flex-1 rounded"
                  style={{ background: i < current ? "#1E7D5B" : "#E4E8DF" }}
                />
              )}
            </div>
          );
        })}
      </div>
      {isTerminalBad && (
        <p className="mt-3 text-center text-sm font-semibold text-nl-error">
          This transaction is currently {status}.
        </p>
      )}
    </div>
  );
}
