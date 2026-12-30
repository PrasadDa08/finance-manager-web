import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
  getDailySpendVelocity,
  getDashboard,
  getCategoryPercentage,
} from "../api/dashboard";
import { getAccounts } from "../api/accounts";

function Dashboard() {
  const user = useAuthStore((state) => state.user);

  const [loading, setLoading] = useState(true);
  const [accountId, setAccountId] = useState<number | "">("");
  const [accounts, setAccounts] = useState<any[]>([]);
  const [velocity, setVelocity] = useState({
    daily_limit: 0,
    today_spend: 0,
    remaining_amount: 0,
    spent_percentage: 0,
    state: "On Track",
  });
  const [summary, setSummary] = useState({
    total_income: 0,
    total_expense: 0,
    net: 0,
  });
  const [recent, setRecent] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Category percentage state
  const [categoryData, setCategoryData] = useState<any>(null);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryError, setCategoryError] = useState(false);

  const filtersActive = accountId !== "";

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const res = await getAccounts();
        setAccounts(res.data.data || []);
      } catch (error) {
        console.log(error);
      }
    };

    loadAccounts();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const [res, veloRes] = await Promise.all([
          getDashboard({
            account_id: accountId === "" ? undefined : Number(accountId),
          }),
          getDailySpendVelocity(),
        ]);

        setSummary(res.data.data.summary);
        setVelocity(veloRes.data.data);
        setRecent(res.data.data.recent_transactions || []);
      } catch (error: any) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [accountId]);

  // Load category percentage data independently
  useEffect(() => {
    const loadCategoryPercentage = async () => {
      try {
        setCategoryLoading(true);
        setCategoryError(false);

        const res = await getCategoryPercentage();
        setCategoryData(res.data.data);
      } catch (error) {
        console.log(error);
        setCategoryError(true);
      } finally {
        setCategoryLoading(false);
      }
    };

    loadCategoryPercentage();
  }, []);

  const hasAccounts = accounts.length > 0;
  const hasRecent = recent.length > 0;

  const velocityStyles = getVelocityStyles(velocity.state);
  const progressWidth = Math.min(
    100,
    Math.max(0, Number(velocity.spent_percentage) || 0),
  );

  // Category breakdown calculations
  const categories = Array.isArray(categoryData?.category_percentage)
    ? [...categoryData.category_percentage].sort(
        (a, b) => Number(b.cat_spending) - Number(a.cat_spending),
      )
    : [];

  const topCategories = categories.slice(0, 3);

  const totalCategorySpending = categories.reduce(
    (total, category) => total + Number(category.cat_spending || 0),
    0,
  );

  const monthlyIncome = Number(categoryData?.total_income || 0);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F9F6] px-4 py-5 md:px-8 md:py-8">
      {/* Greeting and filters */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-medium text-[#78857E]">
            Your finances at a glance
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#18251F] md:text-3xl">
            Hello, {user?.name || "User"} 👋
          </h1>
          <p className="mt-1 text-sm text-[#78857E]">
            Here's what's happening with your money.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E5EBE6] bg-white text-[#143D32] shadow-sm transition hover:bg-[#F0F6F1]"
          title="Dashboard filters"
        >
          <FilterIcon />
          {filtersActive && (
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#25856A]" />
          )}
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="mb-6 grid grid-cols-2 gap-3 rounded-2xl border border-[#E5EBE6] bg-white p-4 shadow-sm md:grid-cols-4">
          <FilterField label="Account">
            <select
              value={accountId}
              onChange={(e) =>
                setAccountId(
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              className="filter-input"
            >
              <option value="">All accounts</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </FilterField>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-white"
            />
          ))}
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
            <SummaryCard
              label="Net balance"
              value={summary.net}
              type="balance"
            />
            <SummaryCard
              label="Total income"
              value={summary.total_income}
              type="income"
            />
            <SummaryCard
              label="Total expenses"
              value={summary.total_expense}
              type="expense"
            />
          </div>

          {/* Quick actions */}
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#18251F]">
                Quick actions
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <QuickAction
                to="/transactions/create"
                icon={<PlusIcon />}
                label="Add transaction"
              />
              <QuickAction
                to="/accounts/create"
                icon={<WalletIcon />}
                label="Add account"
              />
              <QuickAction
                to="/daily-spend"
                icon={<CalendarIcon />}
                label="Daily spend"
              />
              <QuickAction
                to="/reports"
                icon={<ChartIcon />}
                label="View reports"
              />
            </div>
          </section>

          {/* Daily spend velocity */}
          <section className="mb-6 rounded-[20px] bg-[#143D32] p-4 text-white shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-[#65DDB5]">
                  <SpeedIcon />
                </div>
                <h2 className="text-sm font-bold tracking-wide text-[#DDF3E8]">
                  DAILY SPEND VELOCITY
                </h2>
              </div>

              <span
                className={`rounded-full border border-[#25856A] bg-[#25856A]/20 px-3 py-1 text-[10px] font-bold tracking-wide ${velocityStyles.pill}`}
              >
                {velocity.state}
              </span>
            </div>

            <div className="mb-1 flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold tracking-tight">
                  {velocity.today_spend}
                </span>
                <span className="text-xs text-[#DDF3E8]">spent today</span>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-[#65DDB5]">
                  {velocity.remaining_amount}
                </p>
                <p className="text-[10px] text-[#A9C9BB]">Remaining limit</p>
              </div>
            </div>

            <p className="mb-3 text-xs text-[#DDF3E8]">
              Daily budget ceiling:{" "}
              <span className="font-semibold text-white">
                {velocity.daily_limit}
              </span>
            </p>

            <div className="h-[6px] overflow-hidden rounded-full bg-[#315D50]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${velocityStyles.bar}`}
                style={{ width: `${progressWidth}%` }}
              />
            </div>
          </section>

          {/* Accounts */}
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#18251F]">
                  Your accounts
                </h2>
                <p className="text-xs text-[#78857E]">
                  Accounts linked to your finance manager
                </p>
              </div>
              <Link
                to="/accounts"
                className="text-sm font-semibold text-[#25856A] hover:text-[#143D32]"
              >
                View all
              </Link>
            </div>

            {hasAccounts ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {accounts.slice(0, 3).map((account) => (
                  <div
                    key={account.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#E5EBE6] bg-white p-4 shadow-sm"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4EC] text-[#25856A]">
                      <WalletIcon />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#18251F]">
                        {account.name}
                      </p>
                      <p className="text-xs text-[#78857E]">Account</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#C9D8CE] bg-white p-5">
                <p className="font-semibold text-[#18251F]">
                  Create your first account
                </p>
                <p className="mt-1 text-sm text-[#78857E]">
                  Add a bank, cash, or wallet account to start tracking.
                </p>
                <Link
                  to="/accounts/create"
                  className="mt-4 inline-flex rounded-xl bg-[#143D32] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#205746]"
                >
                  Add account
                </Link>
              </div>
            )}
          </section>

          {/* Recent transactions */}
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#18251F]">
                  Recent transactions
                </h2>
                <p className="text-xs text-[#78857E]">
                  Your latest money activity
                </p>
              </div>
              <Link
                to="/transactions"
                className="text-sm font-semibold text-[#25856A] hover:text-[#143D32]"
              >
                View all
              </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5EBE6] bg-white shadow-sm">
              {!hasRecent ? (
                <div className="p-6 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F4EC] text-[#25856A]">
                    <TransactionsIcon />
                  </div>
                  <p className="font-semibold text-[#18251F]">
                    {hasAccounts ? "No transactions yet" : "No activity yet"}
                  </p>
                  <p className="mt-1 text-sm text-[#78857E]">
                    {hasAccounts
                      ? "Add your first income or expense to see it here."
                      : "First add an account, then record a transaction."}
                  </p>
                  <Link
                    to={
                      hasAccounts ? "/transactions/create" : "/accounts/create"
                    }
                    className="mt-4 inline-flex rounded-xl bg-[#143D32] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    {hasAccounts ? "Add transaction" : "Add account"}
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#EEF2EE]">
                  {recent.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 px-4 py-4 transition hover:bg-[#FAFCFA] md:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            tx.type === "income"
                              ? "bg-[#E8F4EC] text-[#25856A]"
                              : "bg-[#FCEEEE] text-[#D96868]"
                          }`}
                        >
                          <TransactionsIcon />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#18251F]">
                            {tx.category?.name || "Category"}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[#78857E]">
                            {tx.account?.name || "Account"} ·{" "}
                            {formatDate(tx.transaction_date)}
                          </p>
                        </div>
                      </div>

                      <p
                        className={`shrink-0 text-sm font-bold ${
                          tx.type === "income"
                            ? "text-[#25856A]"
                            : "text-[#D96868]"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Category breakdown */}
          <section className="rounded-2xl border border-[#E5EBE6] bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#18251F]">
                  Category breakdown
                </h2>
                <p className="mt-0.5 text-xs text-[#78857E]">
                  Where your money goes this month
                </p>
              </div>

              {!categoryLoading && categories.length > 3 && (
                <Link
                  to="/reports"
                  className="shrink-0 text-xs font-semibold text-[#25856A] hover:text-[#143D32]"
                >
                  View all in Reports
                </Link>
              )}
            </div>

            {categoryLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="animate-pulse">
                    <div className="mb-2 flex justify-between">
                      <div className="h-3 w-24 rounded bg-[#E8F0EA]" />
                      <div className="h-3 w-16 rounded bg-[#E8F0EA]" />
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EEF2EE]" />
                  </div>
                ))}
              </div>
            ) : categoryError ? (
              <div className="rounded-xl bg-[#F7F9F6] px-4 py-5 text-center">
                <p className="text-sm font-semibold text-[#18251F]">
                  Category data unavailable
                </p>
                <p className="mt-1 text-xs text-[#78857E]">
                  Please try again later.
                </p>
              </div>
            ) : categories.length === 0 ? (
              <div className="rounded-xl bg-[#F7F9F6] px-4 py-5 text-center">
                <p className="text-sm font-semibold text-[#18251F]">
                  No category spending yet
                </p>
                <p className="mt-1 text-xs text-[#78857E]">
                  Your category breakdown will appear here when you record
                  transactions.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-between rounded-xl bg-[#F7F9F6] px-3 py-2.5">
                  <div>
                    <p className="text-[11px] text-[#78857E]">
                      Categories tracked
                    </p>
                    <p className="text-sm font-bold text-[#18251F]">
                      {categories.length}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] text-[#78857E]">
                      Total category spending
                    </p>
                    <p className="text-sm font-bold text-[#18251F]">
                      {formatCurrency(totalCategorySpending)}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {topCategories.map((category: any) => {
                    const percentage = Number(category.percent) || 0;
                    const barWidth = Math.min(
                      100,
                      Math.max(0, percentage),
                    );
                    const isOverIncome = percentage > 100;

                    return (
                      <div key={category.cat_id}>
                        <div className="mb-1.5 flex items-center justify-between gap-3">
                          <p className="min-w-0 truncate text-sm font-semibold text-[#18251F]">
                            {category.cat_name}
                          </p>
                          <p className="shrink-0 text-sm font-bold text-[#18251F]">
                            {formatCurrency(category.cat_spending)}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#EAF0EB]">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isOverIncome
                                  ? "bg-[#F5222D]"
                                  : "bg-[#25856A]"
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>

                          <span
                            className={`w-[62px] shrink-0 text-right text-xs font-bold tabular-nums ${
                              isOverIncome
                                ? "text-[#F5222D]"
                                : "text-[#25856A]"
                            }`}
                          >
                            {monthlyIncome > 0
                              ? `${percentage.toFixed(2)}%`
                              : "—"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 text-[10px] leading-relaxed text-[#78857E]">
                  Percentages show category spending as a share of your monthly
                  income.
                </p>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-medium text-[#78857E]">{label}</span>
      {children}
    </label>
  );
}

function SummaryCard({
  label,
  value,
  type,
}: {
  label: string;
  value: number;
  type: "balance" | "income" | "expense";
}) {
  const styles = {
    balance: {
      icon: <WalletIcon />,
      iconBg: "bg-[#E8F4EC]",
      iconColor: "text-[#25856A]",
      amount: "text-[#18251F]",
    },
    income: {
      icon: <ArrowDownIcon />,
      iconBg: "bg-[#E8F4EC]",
      iconColor: "text-[#25856A]",
      amount: "text-[#25856A]",
    },
    expense: {
      icon: <ArrowUpIcon />,
      iconBg: "bg-[#FCEEEE]",
      iconColor: "text-[#D96868]",
      amount: "text-[#D96868]",
    },
  }[type];

  return (
    <div className="rounded-2xl border border-[#E5EBE6] bg-white p-4 shadow-sm md:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs font-medium text-[#78857E] md:text-sm">{label}</p>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${styles.iconBg} ${styles.iconColor}`}
        >
          {styles.icon}
        </div>
      </div>
      <p
        className={`text-lg font-bold tracking-tight md:text-2xl ${styles.amount}`}
      >
        {formatCurrency(value)}
      </p>
    </div>
  );
}

function QuickAction({
  to,
  icon,
  label,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-2xl border border-[#E5EBE6] bg-white p-3 text-sm font-semibold text-[#18251F] shadow-sm transition hover:-translate-y-0.5 hover:border-[#B8D8C8] hover:bg-[#F9FCF9]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F4EC] text-[#25856A]">
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}

function formatCurrency(value: number | string) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dateValue?: string) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return dateValue;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function FilterIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M4 6h16M7 12h10M10 18h4" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="5" width="20" height="15" rx="2" />
      <path d="M2 10h20M16 15h.01" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18M8 15l4-4 4 3 5-7" />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 4v16m-7-7 7 7 7-7" />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20V4m-7 7 7-7 7 7" />
    </svg>
  );
}

function TransactionsIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function SpeedIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 19a9 9 0 1 1 15 0" />
      <path d="m12 13 4-4" />
      <path d="M12 19h.01" />
    </svg>
  );
}

function getVelocityStyles(state: string) {
  const value = state.toLowerCase();

  if (value.includes("over")) {
    return {
      bar: "bg-[#FF7777]",
      pill: "border-[#FF7777]/50 bg-[#FF7777]/15 text-[#FF9999]",
    };
  }

  if (value.includes("near")) {
    return {
      bar: "bg-[#F5C15D]",
      pill: "border-[#F5C15D]/50 bg-[#F5C15D]/15 text-[#FFD783]",
    };
  }

  return {
    bar: "bg-[#55DDBB]",
    pill: "border-[#55DDBB]/50 bg-[#55DDBB]/15 text-[#8CF0D1]",
  };
}

export default Dashboard;