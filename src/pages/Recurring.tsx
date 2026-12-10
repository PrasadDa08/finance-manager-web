
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToastStore } from "../store/toastStore";
import {
  confirmRecurring,
  deleteRecurring,
  getRecurringDue,
  getRecurrings,
  skipRecurring,
} from "../api/recurring";
import ConfirmModal from "../components/ConfirmModal";

function currentMonth() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function formatCurrency(amount: number) {
  return `₹${Number(amount).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}


function CalendarClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 9h18" />
      <circle cx="12" cy="15" r="3" />
      <path d="M12 13.5V15l1 1" />
    </svg>
  );
}

function RepeatIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11V9a3 3 0 0 1 3-3h15" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v2a3 3 0 0 1-3 3H3" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function Recurring() {
  const [month, setMonth] = useState(currentMonth());
  const [due, setDue] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [actingId, setActingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = useToastStore((s) => s.show);

  const load = async () => {
    try {
      setLoading(true);

      const [dueRes, listRes] = await Promise.all([
        getRecurringDue(month),
        getRecurrings(),
      ]);

      setDue(dueRes.data.data || []);
      setTemplates(listRes.data.data || []);
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to load scheduled payments",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [month]);

  const handleConfirm = async (id: number) => {
    try {
      setActingId(id);

      await confirmRecurring(id, { month });

      showToast("Payment added successfully", "success");
      setDue((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to add payment",
        "error"
      );
    } finally {
      setActingId(null);
    }
  };

  const handleSkip = async (id: number) => {
    try {
      setActingId(id);

      await skipRecurring(id, { month });

      showToast("Skipped this month", "success");
      setDue((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to skip payment",
        "error"
      );
    } finally {
      setActingId(null);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      setDeleting(true);

      await deleteRecurring(deleteId);

      setTemplates((prev) => prev.filter((t) => t.id !== deleteId));
      setDue((prev) => prev.filter((t) => t.id !== deleteId));

      showToast("Payment schedule deleted", "success");
      setDeleteId(null);
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to delete schedule",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-3 md:p-6">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-5 flex items-center justify-between gap-3 md:mb-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32] md:text-3xl">
              Monthly Payments
            </h1>
            <p className="mt-1 text-xs font-medium text-[#78857E] md:text-sm">
              Due items and monthly schedules
            </p>
          </div>

          <Link
            to="/recurring/create"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#143D32] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1C5545]"
          >
            <PlusIcon />
            Add
          </Link>
        </div>

        {/* Month Selector */}
        <div className="mb-5">
          <label className="mb-1.5 block text-xs font-bold text-[#18251F]">
            Month
          </label>

          <div className="relative max-w-sm">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#143D32]">
              <CalendarIcon />
            </span>

            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full rounded-full border border-[#CFE3D6] bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-[#18251F] outline-none transition focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/10"
            />
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#E0EAE2] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-[#78857E]">
              Loading scheduled payments...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.3fr_1fr] lg:gap-6">
            {/* Payments Due */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#18251F]">
                  Payments due this month
                </h2>

                <span className="rounded-full bg-[#DDF3E8] px-3 py-1 text-xs font-bold text-[#143D32]">
                  {due.length} {due.length === 1 ? "due" : "due"}
                </span>
              </div>

              {due.length === 0 ? (
                <div className="rounded-2xl border border-[#E0EAE2] bg-white p-5 text-center">
                  <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#DDF3E8] text-[#25856A]">
                    <CalendarIcon />
                  </div>

                  <p className="text-sm font-bold text-[#18251F]">
                    Nothing due this month
                  </p>

                  <p className="mt-1 text-xs text-[#78857E]">
                    Your upcoming payments will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {due.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-[#E0EAE2] bg-white p-3 shadow-sm transition hover:border-[#CFE3D6] md:p-4"
                    >
                      <div className="mb-3 flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DDF3E8] text-[#143D32]">
                           <CalendarClockIcon/>
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-extrabold text-[#18251F] md:text-base">
                              {t.category?.name || "Category"} ·{" "}
                              {formatCurrency(t.amount)}
                            </h3>

                            <p className="mt-0.5 text-xs text-[#78857E]">
                              {t.account?.name || "Account"} · Day{" "}
                              {t.day_of_month}
                              {t.note ? ` · ${t.note}` : ""}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full bg-[#E5F3EA] px-2.5 py-1 text-[10px] font-bold text-[#143D32] md:text-xs">
                          Due on {t.day_of_month}
                          {t.day_of_month === 1
                            ? "st"
                            : t.day_of_month === 2
                              ? "nd"
                              : t.day_of_month === 3
                                ? "rd"
                                : "th"}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={actingId === t.id}
                          onClick={() => handleConfirm(t.id)}
                          className="flex-1 rounded-full bg-[#143D32] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#1C5545] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {actingId === t.id ? "Please wait..." : "Add Payment"}
                        </button>

                        <button
                          type="button"
                          disabled={actingId === t.id}
                          onClick={() => handleSkip(t.id)}
                          className="flex-1 rounded-full border border-[#CFE3D6] bg-white px-3 py-2.5 text-xs font-semibold text-[#143D32] transition hover:bg-[#F2FAF2] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Skip this month
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Payment Schedules */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#18251F]">
                  My schedules
                </h2>

                <span className="text-xs font-semibold text-[#78857E]">
                  Monthly
                </span>
              </div>

              {templates.length === 0 ? (
                <div className="rounded-2xl border border-[#E0EAE2] bg-white p-5 text-center">
                  <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#DDF3E8] text-[#25856A]">
                    <RepeatIcon />
                  </div>

                  <p className="text-sm font-bold text-[#18251F]">
                    No payment schedules yet
                  </p>

                  <p className="mt-1 text-xs text-[#78857E]">
                    Add rent, salary, SIP and other regular payments.
                  </p>

                  <Link
                    to="/recurring/create"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#143D32] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1C5545]"
                  >
                    <PlusIcon />
                    Add Schedule
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {templates.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#E0EAE2] bg-white p-3 shadow-sm transition hover:border-[#CFE3D6] md:p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E5F3EA] text-[#25856A]">
                          <RepeatIcon />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold text-[#18251F]">
                            {t.category?.name || "Category"} ·{" "}
                            {formatCurrency(t.amount)}
                          </h3>

                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#E5F3EA] px-2.5 py-0.5 text-[10px] font-bold text-[#143D32]">
                              Day {t.day_of_month}
                            </span>

                            {!t.is_active && (
                              <span className="rounded-full bg-[#FFF0F0] px-2.5 py-0.5 text-[10px] font-bold text-[#D96868]">
                                Inactive
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Link
                          to={`/recurring/${t.id}/edit`}
                          className="rounded-full bg-[#DDF3E8] px-3 py-1.5 text-xs font-bold text-[#143D32] transition hover:bg-[#C6EBD7]"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => setDeleteId(t.id)}
                          className="rounded-full bg-[#FFF0F0] px-3 py-1.5 text-xs font-bold text-[#D96868] transition hover:bg-[#FFE1E1]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Delete payment schedule?"
        message="Past payments will remain. This will stop future scheduled payments."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteId(null);
        }}
      />
    </div>
  );
}

export default Recurring;
