import { useState } from "react";
import { confirmRecurring, skipRecurring } from "../api/recurring";
import { useToastStore } from "../store/toastStore";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function DueRecurringModal({
  open,
  items,
  onClose,
  onUpdated,
}: {
  open: boolean;
  items: any[];
  onClose: () => void;
  onUpdated: (id: number) => void;
}) {
  const [actingId, setActingId] = useState<number | null>(null);
  const showToast = useToastStore((s) => s.show);
  const month = currentMonth();

  if (!open) return null;

  const handleConfirm = async (id: number) => {
    try {
      setActingId(id);
      await confirmRecurring(id, { month });
      showToast("Transaction added", "success");
      onUpdated(id);
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to add", "error");
    } finally {
      setActingId(null);
    }
  };

  const handleSkip = async (id: number) => {
    try {
      setActingId(id);
      await skipRecurring(id, { month });
      showToast("Skipped for this month", "success");
      onUpdated(id);
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to skip", "error");
    } finally {
      setActingId(null);
    }
  };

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
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#143D32]">Due this month</h2>
            <p className="mt-1 text-xs text-[#78857E]">
              Add a transaction or skip for this month only
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F2FAF2] text-xl leading-none text-[#52645B] transition-colors hover:bg-[#E7F2EB]"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Due items */}
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCEAE0] bg-[#FAFDFA] px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#143D32]">Nothing due</p>
            <p className="mt-1 text-xs text-[#78857E]">
              You're all caught up for this month.
            </p>
          </div>
        ) : (
          <div className="mt-2 space-y-3">
            {items.map((t) => {
              const isActing = actingId === t.id;
              // const isAdding = isActing && false;

              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-[#E3EEE6] bg-white p-3.5 transition-colors"
                >
                  {/* Payment details */}
                  <div className="mb-3">
                    <p className="text-sm font-bold text-[#143D32]">
                      {t.category?.name || "Category"} · ₹
                      {Number(t.amount).toFixed(0)}
                    </p>

                    <p className="mt-1 text-xs text-[#78857E]">
                      {t.account?.name}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#25856A]">
                      {formatDueDay(Number(t.day_of_month))}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isActing}
                      onClick={() => handleConfirm(t.id)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25856A] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D7058] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isActing ? (
                        <svg
                          className="h-4 w-4 animate-spin"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          aria-label="Processing"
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
                      ) : null}
                      {isActing ? "Please wait..." : "Add"}
                    </button>

                    <button
                      type="button"
                      disabled={isActing}
                      onClick={() => handleSkip(t.id)}
                      className="flex-1 rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] px-3 py-2.5 text-sm font-semibold text-[#143D32] transition-colors hover:bg-[#E7F2EB] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Skip this month
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function formatDueDay(day: number) {
  const suffix =
    day % 100 >= 11 && day % 100 <= 13
      ? "th"
      : day % 10 === 1
        ? "st"
        : day % 10 === 2
          ? "nd"
          : day % 10 === 3
            ? "rd"
            : "th";

  return `Due on ${day}${suffix} of every month`;
}

export default DueRecurringModal;
