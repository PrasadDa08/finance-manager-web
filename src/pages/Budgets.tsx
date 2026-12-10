
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getBudgets, deleteBudget } from "../api/budgets";
import { useToastStore } from "../store/toastStore";
import ConfirmModal from "../components/ConfirmModal";

interface BudgetItem {
  id: number;
  type: "account" | "overall";
  account_id: number;
  amount: number;
  month_start: string;
  spent: number;
  remaining: number;
  percent: number;
  status: "over" | "near" | "under";
  account: {
    id: number;
    name: string;
    type: string;
  };
}

type BudgetFilter = "all" | "overall" | "account";

function currentMonth() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function formatCurrency(value: number) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

function getStatusLabel(status: BudgetItem["status"]) {
  if (status === "over") return "Over Budget";
  if (status === "near") return "Near Limit";
  return "On Track";
}

function getStatusStyles(status: BudgetItem["status"]) {
  if (status === "over") {
  return {
    text: "text-[#E53935]",
    badge: "bg-[#FFF0F0] text-[#E53935]",
    bar: "bg-[#F5222D]",
    ring: "#F5222D",
  };
}

  if (status === "near") {
    return {
      text: "text-[#C58A25]",
      badge: "bg-[#FFF6E5] text-[#C58A25]",
      bar: "bg-[#E5A94B]",
      ring: "#E5A94B",
    };
  }

  return {
    text: "text-[#25856A]",
    badge: "bg-[#E7F6ED] text-[#25856A]",
    bar: "bg-[#25856A]",
    ring: "#25856A",
  };
}

function Icon({
  name,
  size = 18,
}: {
  name: "calendar" | "chevron" | "plus" | "edit" | "delete" | "wallet" | "info";
  size?: number;
}) {
  const paths = {
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    chevron: <path d="m6 9 6 6 6-6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z" />
      </>
    ),
    delete: (
      <>
        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v7m6-7v7" />
      </>
    ),
    wallet: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 9h18m-5 5h.01" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5m0-8h.01" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function ProgressRing({
  percent,
  status,
}: {
  percent: number;
  status: BudgetItem["status"];
}) {
  const size = 142;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(percent, 0), 100);
  const offset = circumference - (progress / 100) * circumference;
  const styles = getStatusStyles(status);

  return (
    <div className="relative flex h-[142px] w-[142px] items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E7F3EB"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={styles.ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill="none"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold tracking-tight text-[#143D32]">
          {Math.round(percent)}%
        </span>
        <span className="mt-0.5 text-xs font-medium text-[#78857E]">
          Spent
        </span>
      </div>
    </div>
  );
}

function BudgetActions({
  budgetId,
  onDelete,
}: {
  budgetId: number;
  onDelete: (id: number) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Link
        to={`/budgets/${budgetId}/edit`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDF3E8] bg-[#F2FAF2] px-3 py-2 text-xs font-bold text-[#143D32] transition hover:bg-[#DDF3E8]"
      >
        <Icon name="edit" size={14} />
        Edit
      </Link>

      <button
        type="button"
        onClick={() => onDelete(budgetId)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4DADA] bg-[#FFF5F5] px-3 py-2 text-xs font-bold text-[#D96868] transition hover:bg-[#FDEAEA]"
      >
        <Icon name="delete" size={14} />
        Delete
      </button>
    </div>
  );
}

function OverallBudgetCard({
  budget,
  onDelete,
}: {
  budget: BudgetItem;
  onDelete: (id: number) => void;
}) {
  const styles = getStatusStyles(budget.status);
  const isOver = budget.remaining < 0;

  return (
    <div className="rounded-2xl border border-[#DDF3E8] bg-white p-4 shadow-sm md:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DDF3E8] text-[#143D32]">
              <Icon name="wallet" size={18} />
            </span>
            <h2 className="text-base font-extrabold text-[#143D32]">
              Overall Budget
            </h2>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${styles.badge}`}
        >
          {getStatusLabel(budget.status)}
        </span>
      </div>

      <div className="flex justify-center py-5">
        <ProgressRing percent={budget.percent} status={budget.status} />
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-[#E7F1EB] pt-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#78857E]">Spent</p>
          <p className="mt-1 break-words text-sm font-extrabold text-[#18251F] md:text-base">
            {formatCurrency(budget.spent)}
          </p>
        </div>

        <div className="min-w-0 text-center">
          <p className="text-xs font-medium text-[#78857E]">Limit</p>
          <p className="mt-1 break-words text-sm font-extrabold text-[#18251F] md:text-base">
            {formatCurrency(budget.amount)}
          </p>
        </div>

        <div className="min-w-0 text-right">
          <p className={`text-xs font-medium ${isOver ? "text-[#D96868]" : "text-[#78857E]"}`}>
            {isOver ? "Over by" : "Remaining"}
          </p>
          <p className={`mt-1 break-words text-sm font-extrabold md:text-base ${isOver ? "text-[#D96868]" : "text-[#25856A]"}`}>
            {formatCurrency(Math.abs(budget.remaining))}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-[#E7F1EB] pt-3">
        <BudgetActions budgetId={budget.id} onDelete={onDelete} />
      </div>
    </div>
  );
}

function AccountBudgetCard({
  budget,
  onDelete,
}: {
  budget: BudgetItem;
  onDelete: (id: number) => void;
}) {
  const styles = getStatusStyles(budget.status);
  const progress = Math.min(Math.max(budget.percent, 0), 100);
  const isOver = budget.remaining < 0;

  return (
    <div className="rounded-2xl border border-[#DDF3E8] bg-white p-4 shadow-sm transition hover:shadow-md md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E8] text-[#143D32]">
            <Icon name="wallet" size={18} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-extrabold text-[#18251F] md:text-base">
              {budget.account?.name || "Account"}
            </h3>
            <p className="mt-0.5 text-xs capitalize text-[#78857E]">
              {budget.account?.type || "Account"}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${styles.badge}`}
        >
          {getStatusLabel(budget.status)}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <p className="text-xs text-[#78857E]">Spent</p>
          <p className="mt-1 text-lg font-extrabold text-[#18251F]">
            {formatCurrency(budget.spent)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-[#78857E]">Budget limit</p>
          <p className="mt-1 text-sm font-bold text-[#18251F]">
            {formatCurrency(budget.amount)}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-[#78857E]">
            {Math.round(budget.percent)}% used
          </span>

          <span className={`font-bold ${isOver ? "text-[#D96868]" : "text-[#25856A]"}`}>
            {isOver
              ? `${formatCurrency(Math.abs(budget.remaining))} over`
              : `${formatCurrency(budget.remaining)} left`}
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#EAF4ED]">
          <div
            className={`h-full rounded-full transition-all ${styles.bar}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 border-t border-[#E7F1EB] pt-3">
        <BudgetActions budgetId={budget.id} onDelete={onDelete} />
      </div>
    </div>
  );
}

function Budgets() {
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [month, setMonth] = useState(currentMonth());
  const [filter, setFilter] = useState<BudgetFilter>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await getBudgets(month);
        const list: BudgetItem[] = res.data.data || [];

        list.sort((a, b) => {
          if (a.type === "overall" && b.type !== "overall") return -1;
          if (a.type !== "overall" && b.type === "overall") return 1;
          return 0;
        });

        setBudgets(list);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load budgets"
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [month]);

  const hasOverall = budgets.some((budget) => budget.type === "overall");
  const hasAccount = budgets.some((budget) => budget.type === "account");

  const filteredBudgets = useMemo(() => {
    if (filter === "overall") {
      return budgets.filter((budget) => budget.type === "overall");
    }

    if (filter === "account") {
      return budgets.filter((budget) => budget.type === "account");
    }

    return budgets;
  }, [budgets, filter]);

  const overallBudget = filteredBudgets.find(
    (budget) => budget.type === "overall"
  );

  const accountBudgets = filteredBudgets.filter(
    (budget) => budget.type === "account"
  );

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      setDeleting(true);
      setError(null);

      await deleteBudget(deleteId);

      setBudgets((prev) => prev.filter((budget) => budget.id !== deleteId));

      showToast("Budget deleted", "success");
      setDeleteId(null);
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to delete budget";

      setError(message);
      showToast(message, "error");
    } finally {
      setDeleting(false);
    }
  };

  const filters: { label: string; value: BudgetFilter }[] = [
    { label: "All", value: "all" },
    ...(hasOverall ? [{ label: "Overall", value: "overall" as const }] : []),
    ...(hasAccount ? [{ label: "Account-wise", value: "account" as const }] : []),
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-3 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32]">
              Budgets
            </h1>
            <p className="mt-1 text-sm text-[#78857E]">
              Manage your monthly spending limits
            </p>
          </div>

          <Link
            to="/budgets/create"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#143D32] px-3.5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B5142]"
          >
            <Icon name="plus" size={16} />
            <span>Add Budget</span>
          </Link>
        </div>

        {/* Month and filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-auto">
            <label htmlFor="budget-month" className="sr-only">
              Select month
            </label>

            <div className="flex items-center gap-2 rounded-xl border border-[#DDF3E8] bg-white px-3.5 py-2.5 shadow-sm sm:min-w-[210px]">
              <span className="text-[#25856A]">
                <Icon name="calendar" size={17} />
              </span>

              <input
                id="budget-month"
                type="month"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className="w-full bg-transparent text-sm font-semibold text-[#143D32] outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                  filter === item.value
                    ? "border-[#143D32] bg-[#143D32] text-white"
                    : "border-[#DDF3E8] bg-white text-[#143D32] hover:bg-[#E7F6ED]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-[#D96868]">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border border-[#DDF3E8] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#78857E]">
              Loading budgets...
            </p>
          </div>
        ) : budgets.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl border border-[#DDF3E8] bg-white px-5 py-12 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DDF3E8] text-[#143D32]">
              <Icon name="wallet" size={30} />
            </div>

            <h2 className="text-lg font-extrabold text-[#143D32]">
              No budgets yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm text-[#78857E]">
              Set a monthly spending limit for your overall expenses or an individual account.
            </p>

            <Link
              to="/budgets/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#143D32] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1B5142]"
            >
              <Icon name="plus" size={16} />
              Add your first budget
            </Link>
          </div>
        ) : filteredBudgets.length === 0 ? (
          <div className="rounded-2xl border border-[#DDF3E8] bg-white p-8 text-center">
            <p className="font-bold text-[#143D32]">
              No {filter === "overall" ? "overall" : "account-wise"} budgets
            </p>
            <p className="mt-1 text-sm text-[#78857E]">
              There are no budgets of this type for the selected month.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overall Budget */}
            {overallBudget && (
              <section className="space-y-3">
                <OverallBudgetCard
                  budget={overallBudget}
                  onDelete={setDeleteId}
                />
              </section>
            )}

            {/* Account-wise Budgets */}
            {accountBudgets.length > 0 && (
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#143D32]">
                      Account-wise Budgets
                    </h2>
                    <p className="mt-0.5 text-xs text-[#78857E]">
                      Individual monthly limits for your accounts
                    </p>
                  </div>

                  <Link
                    to="/budgets/create"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDF3E8] bg-white px-3 py-2 text-xs font-bold text-[#143D32] transition hover:bg-[#E7F6ED]"
                  >
                    <Icon name="plus" size={14} />
                    Add Account Budget
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {accountBudgets.map((budget) => (
                    <AccountBudgetCard
                      key={budget.id}
                      budget={budget}
                      onDelete={setDeleteId}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Delete confirmation */}
        <ConfirmModal
          open={deleteId !== null}
          title="Delete budget?"
          message="Transactions will not be deleted."
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => {
            if (!deleting) setDeleteId(null);
          }}
        />
      </div>
    </div>
  );
}

export default Budgets;
