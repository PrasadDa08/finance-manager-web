
import { useEffect, useState } from "react";
import { getDailySummary } from "../api/dailySpend";

function DayDetailModal({
  open,
  onClose,
  day,
}: {
  open: boolean;
  onClose: () => void;
  day: {
    date: string;
    day: string;
    daily_limit: number;
    spent: number;
    remaining: number;
    status: string;
    kind: string;
  } | null;
}) {
  const [txns, setTxns] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !day) return;

    const load = async () => {
      try {
        setLoading(true);
        const res = await getDailySummary(day.date);
        setTxns(res.data.data || []);
      } catch (err: any) {
        setTxns([]);
        console.log("err: ", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [open, day]);

  if (!open || !day) return null;

  const quote =
    day.kind === "upcoming"
      ? "Day not started yet. A small plan goes a long way."
      : day.status === "over"
        ? "You spent more than the limit — no need to worry. You can control spending on other days."
        : "Nice control today. Small wins add up.";

  const statusLabel =
    day.kind === "upcoming"
      ? "Upcoming"
      : day.status === "over"
        ? "Over spent"
        : "Under spent";

  const statusColor =
    day.kind === "upcoming"
      ? "text-[#78857E]"
      : day.status === "over"
        ? "text-[#F5222D]"
        : "text-[#25856A]";

  const title = `${day.day.slice(0, 3)}, ${day.date.slice(-2)} ${monthName(day.date)}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl border border-[#E3EEE6] bg-white p-4 sm:p-5 shadow-2xl shadow-black/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#143D32]">
              {title}
            </h2>

            {day.kind === "today" && (
              <span className="mt-1 inline-flex rounded-full bg-[#DDF3E8] px-2.5 py-1 text-[11px] font-semibold text-[#25856A]">
                Today
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2FAF2] text-xl leading-none text-[#52645B] transition-colors hover:bg-[#E7F2EB]"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] p-2.5 text-center">
            <p className="text-[10px] font-medium text-[#78857E]">
              Limit
            </p>
            <p className="mt-1 text-sm font-bold text-[#143D32]">
              {Number(day.daily_limit).toFixed(0)} Rs.
            </p>
          </div>

          <div className="rounded-xl border border-[#E8EEE9] bg-white p-2.5 text-center">
            <p className="text-[10px] font-medium text-[#78857E]">
              Spent
            </p>
            <p className="mt-1 text-sm font-bold text-[#143D32]">
              {Number(day.spent).toFixed(0)} Rs.
            </p>
          </div>

          <div className="rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] p-2.5 text-center">
            <p className="text-[10px] font-medium text-[#78857E]">
              Left
            </p>
            <p className="mt-1 text-sm font-bold text-[#143D32]">
              {Number(day.remaining).toFixed(0)} Rs.
            </p>
          </div>
        </div>

        {/* Status */}
        <p className={`mb-2 text-sm font-bold ${statusColor}`}>
          {statusLabel}
        </p>

        {/* Daily message */}
        <div className="mb-5 rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] p-3">
          <p className="text-sm leading-relaxed text-[#52645B]">
            {quote}
          </p>
        </div>

        {/* Transactions */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-[#143D32]">
            Transactions
          </h3>

          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#E3EEE6] bg-[#FAFDFA] px-4 py-8">
              <svg
                className="h-8 w-8 animate-spin text-[#25856A]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-label="Loading"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V1C5.925 1 1 5.925 1 12h3z"
                />
              </svg>

              <p className="mt-3 text-sm font-semibold text-[#143D32]">
                Loading transactions...
              </p>

              <p className="mt-1 text-xs text-[#78857E]">
                Please wait a moment
              </p>
            </div>
          ) : txns.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DCEAE0] bg-[#FAFDFA] px-4 py-7 text-center">
              <p className="text-sm font-medium text-[#52645B]">
                No transactions this day
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {txns.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E3EEE6] bg-white px-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#143D32]">
                      {t.category?.name || "Category"}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-[#78857E]">
                      {t.account?.name || "Account"}
                      {t.note ? ` · ${t.note}` : ""}
                    </p>
                  </div>

                  <p
                    className={`shrink-0 text-sm font-bold ${
                      t.type === "expense"
                        ? "text-[#F5222D]"
                        : "text-[#25856A]"
                    }`}
                  >
                    {t.type === "expense" ? "-" : "+"}₹
                    {Number(t.amount).toFixed(0)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DayDetailModal;

function monthName(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleString("en-IN", { month: "short" });
}
