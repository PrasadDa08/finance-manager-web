
import { useEffect, useState } from "react";
import { getReport } from "../api/reports";
import { getAccounts } from "../api/accounts";
import { exportTransactions } from "../api/export";
import { downloadBlob } from "../utils/download";
import { useToastStore } from "../store/toastStore";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

const COLORS = [
  "#E53935",
  "#E5A94B",
  "#25856A",
  "#4285A5",
  "#A78BCA",
  "#D97757",
  "#579A91",
  "#8B9A53",
  "#D16B9B",
  "#64748B",
];

const formatCurrency = (value: number | string) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

function getPercent(item: any, total: number) {
  if (item.percent !== undefined && item.percent !== null) {
    return Math.max(0, Number(item.percent) || 0);
  }

  return total > 0 ? (Number(item.amount || 0) / total) * 100 : 0;
}

function getDonutGradient(items: any[], total: number) {
  if (!items.length || total <= 0) {
    return "#E8EEE9 0% 100%";
  }

  let current = 0;

  const segments = items.map((item, index) => {
    const percent = getPercent(item, total);
    const start = current;
    current += percent;

    return `${item.color || COLORS[index % COLORS.length]} ${start}% ${current}%`;
  });

  return `conic-gradient(${segments.join(", ")})`;
}

function Icon({
  name,
  size = 18,
}: {
  name: "download" | "calendar" | "wallet" | "info";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (name === "download") {
    return (
      <svg {...common}>
        <path d="M12 3v12m-5-5 5 5 5-5" />
        <path d="M5 17v3h14v-3" />
      </svg>
    );
  }

  if (name === "calendar") {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 9h18" />
      </svg>
    );
  }

  if (name === "wallet") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 9h18M16 14h.01" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

function DonutChart({
  items,
  total,
  label,
  size = "large",
}: {
  items: any[];
  total: number;
  label: string;
  size?: "large" | "small";
}) {
  const chartSize = size === "large" ? "h-32 w-32" : "h-28 w-28";
  const innerSize = size === "large" ? "h-[82px] w-[82px]" : "h-[72px] w-[72px]";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full ${chartSize}`}
      style={{
        background: getDonutGradient(items, total),
      }}
    >
      <div
        className={`flex flex-col items-center justify-center rounded-full bg-white ${innerSize}`}
      >
        <span className="text-[9px] font-medium text-[#78857E]">
          {label}
        </span>
        <span className="text-sm font-extrabold tracking-tight text-[#143D32]">
          {formatCurrency(total)}
        </span>
      </div>
    </div>
  );
}

function CategoryLegend({
  items,
  total,
}: {
  items: any[];
  total: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item, index) => (
        <div
          key={item.category_id ?? index}
          className="min-w-0 rounded-lg bg-[#F2FAF2] px-2 py-2"
        >
          <div className="mb-1 flex min-w-0 items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor:
                  item.color || COLORS[index % COLORS.length],
              }}
            />
            <span className="truncate text-[10px] font-semibold text-[#18251F]">
              {item.name}
            </span>
          </div>

          <div className="flex items-center justify-between gap-1">
            <span className="truncate text-[10px] font-bold text-[#143D32]">
              {formatCurrency(item.amount)}
            </span>
            <span className="shrink-0 text-[9px] font-medium text-[#78857E]">
              {getPercent(item, total).toFixed(0)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CategorySection({
  title,
  items,
  total,
  label,
  type,
}: {
  title: string;
  items: any[];
  total: number;
  label: string;
  type: "expense" | "income";
}) {
  const isExpense = type === "expense";

  return (
    <section className="min-w-0 rounded-2xl border border-[#E1EDE4] bg-white p-3 shadow-sm md:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold text-[#143D32]">
          {title}
        </h2>

        <span className="shrink-0 rounded-full bg-[#F2FAF2] px-2 py-1 text-[9px] font-semibold text-[#78857E]">
          {items.length} {items.length === 1 ? "category" : "categories"}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl bg-[#F8FCF9] p-5 text-center text-xs font-medium text-[#78857E]">
          {isExpense
            ? "No expenses this month"
            : "No income this month"}
        </div>
      ) : (
        <>
          {/* Desktop: donut beside category details */}
          <div className="hidden items-center gap-4 md:flex">
            <DonutChart
              items={items}
              total={total}
              label={label}
              size="large"
            />

            <div className="min-w-0 flex-1">
              <CategoryLegend items={items} total={total} />
            </div>
          </div>

          {/* Mobile: centered donut above category details */}
          <div className="flex flex-col items-center gap-3 md:hidden">
            <DonutChart
              items={items}
              total={total}
              label={label}
              size="large"
            />

            <div className="w-full">
              <CategoryLegend items={items} total={total} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function SummaryCard({
  title,
  amount,
  type,
}: {
  title: string;
  amount: number;
  type: "income" | "expense" | "net";
}) {
  const color =
    type === "income"
      ? "#25856A"
      : type === "expense"
        ? "#F5222D"
        : amount >= 0
          ? "#25856A"
          : "#F5222D";

  const background =
    type === "income"
      ? "bg-[#EAF7EF]"
      : type === "expense"
        ? "bg-[#FFF0F0]"
        : "bg-[#F2FAF2]";

  return (
    <div className="min-w-0 rounded-xl border border-[#E1EDE4] bg-white p-2.5 shadow-sm md:p-3">
      <div className="mb-2 flex items-center justify-between gap-1">
        <p className="truncate text-[10px] font-semibold text-[#78857E] md:text-xs">
          {title}
        </p>

        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${background}`}
          style={{ color }}
        >
          {type === "income" ? (
            <span className="text-sm font-bold">↗</span>
          ) : type === "expense" ? (
            <span className="text-sm font-bold">↘</span>
          ) : (
            <Icon name="wallet" size={13} />
          )}
        </span>
      </div>

      <p
        className="truncate text-base font-extrabold tracking-tight md:text-xl"
        style={{ color }}
      >
        {formatCurrency(amount)}
      </p>
    </div>
  );
}

function AccountSummary({ accounts }: { accounts: any[] }) {
  return (
    <section className="rounded-2xl border border-[#E1EDE4] bg-white p-3 shadow-sm md:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[#143D32]">
            By Account
          </h2>
          <p className="mt-0.5 text-[10px] text-[#78857E]">
            Income, expense and net cashflow
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-[#F2FAF2] px-2 py-1 text-[9px] font-semibold text-[#78857E]">
          {accounts.length} {accounts.length === 1 ? "account" : "accounts"}
        </span>
      </div>

      {accounts.length === 0 ? (
        <div className="rounded-xl bg-[#F8FCF9] p-4 text-center text-xs text-[#78857E]">
          No account activity this month
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-[#E8F0EA] text-[10px] font-bold uppercase tracking-wide text-[#78857E]">
                  <th className="pb-3 pr-3">Account</th>
                  <th className="pb-3 px-3 text-right">Income</th>
                  <th className="pb-3 px-3 text-right">Expense</th>
                  <th className="pb-3 px-3 text-right">Net</th>
                  <th className="pb-3 pl-3">Income vs Expense</th>
                </tr>
              </thead>

              <tbody>
                {accounts.map((account) => {
                  const income = Number(account.income || 0);
                  const expense = Number(account.expense || 0);
                  const total = income + expense;
                  const incomePercent =
                    total > 0 ? (income / total) * 100 : 0;
                  const expensePercent =
                    total > 0 ? (expense / total) * 100 : 0;

                  return (
                    <tr
                      key={account.account_id}
                      className="border-b border-[#F0F4F1] last:border-0"
                    >
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DDF3E8] text-xs font-bold text-[#143D32]">
                            {account.name?.charAt(0)?.toUpperCase() || "A"}
                          </span>
                          <span className="text-xs font-bold text-[#18251F]">
                            {account.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right text-xs font-semibold text-[#25856A]">
                        {formatCurrency(income)}
                      </td>

                      <td className="px-3 py-3 text-right text-xs font-semibold text-[#F5222D]">
                        {formatCurrency(expense)}
                      </td>

                      <td
                        className={`px-3 py-3 text-right text-xs font-bold ${
                          Number(account.net) >= 0
                            ? "text-[#25856A]"
                            : "text-[#F5222D]"
                        }`}
                      >
                        {formatCurrency(account.net)}
                      </td>

                      <td className="py-3 pl-3">
                        <div className="mb-1 flex h-2 overflow-hidden rounded-full bg-[#EDF2EE]">
                          <div
                            className="bg-[#25856A]"
                            style={{ width: `${incomePercent}%` }}
                          />
                          <div
                            className="bg-[#F5222D]"
                            style={{ width: `${expensePercent}%` }}
                          />
                        </div>

                        <div className="flex justify-between text-[9px] text-[#78857E]">
                          <span>Income {incomePercent.toFixed(0)}%</span>
                          <span>Expense {expensePercent.toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile account cards */}
          <div className="space-y-2 md:hidden">
            {accounts.map((account) => {
              const income = Number(account.income || 0);
              const expense = Number(account.expense || 0);
              const total = income + expense;
              const incomePercent =
                total > 0 ? (income / total) * 100 : 0;
              const expensePercent =
                total > 0 ? (expense / total) * 100 : 0;

              return (
                <div
                  key={account.account_id}
                  className="rounded-xl border border-[#E8F0EA] bg-[#FBFDFC] p-3"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DDF3E8] text-xs font-bold text-[#143D32]">
                      {account.name?.charAt(0)?.toUpperCase() || "A"}
                    </span>

                    <span className="text-xs font-bold text-[#18251F]">
                      {account.name}
                    </span>
                  </div>

                  <div className="mb-3 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[9px] font-medium text-[#78857E]">
                        Income
                      </p>
                      <p className="text-xs font-bold text-[#25856A]">
                        {formatCurrency(income)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] font-medium text-[#78857E]">
                        Expense
                      </p>
                      <p className="text-xs font-bold text-[#F5222D]">
                        {formatCurrency(expense)}
                      </p>
                    </div>
                  </div>

                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-[#78857E]">
                      Net Cashflow
                    </span>
                    <span
                      className={`text-xs font-extrabold ${
                        Number(account.net) >= 0
                          ? "text-[#25856A]"
                          : "text-[#F5222D]"
                      }`}
                    >
                      {formatCurrency(account.net)}
                    </span>
                  </div>

                  <div className="flex h-2 overflow-hidden rounded-full bg-[#EDF2EE]">
                    <div
                      className="bg-[#25856A]"
                      style={{ width: `${incomePercent}%` }}
                    />
                    <div
                      className="bg-[#F5222D]"
                      style={{ width: `${expensePercent}%` }}
                    />
                  </div>

                  <div className="mt-1 flex justify-between text-[9px] text-[#78857E]">
                    <span>Income {incomePercent.toFixed(0)}%</span>
                    <span>Expense {expensePercent.toFixed(0)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function Reports() {
  const [month, setMonth] = useState(currentMonth());
  const [accountId, setAccountId] = useState<string | number>("all");
  const [accounts, setAccounts] = useState<any[]>([]);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const res = await getAccounts();
        setAccounts(res.data.data || []);
      } catch {
        // Account selector can still show All accounts.
      }
    };

    loadAccounts();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await getReport({
          month,
          account_id: accountId,
        });

        setReport(res.data.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load report"
        );
        setReport(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [month, accountId]);

  const handleExport = async () => {
    try {
      setExporting(true);

      const res = await exportTransactions({
        month,
        account_id: accountId || "all",
      });

      const filename = `transactions-${month}.csv`;

      downloadBlob(res.data, filename);
      showToast("Export downloaded", "success");
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Export failed",
        "error"
      );
    } finally {
      setExporting(false);
    }
  };

  const expenseItems = report?.expense_by_category || [];
  const incomeItems = report?.income_by_category || [];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-3 md:p-6">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32]">
              Reports
            </h1>
            <p className="text-xs font-medium text-[#78857E] md:text-sm">
              Cashflow, category and account analysis
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 md:flex md:items-end">
            <div>
              <label className="mb-1 block text-[10px] font-bold text-[#78857E]">
                Month
              </label>
              <div className="relative">
                <input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full rounded-lg border border-[#CFE3D6] bg-white px-3 py-2 text-xs font-semibold text-[#18251F] outline-none focus:border-[#25856A] focus:ring-2 focus:ring-[#DDF3E8] md:w-40"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold text-[#78857E]">
                Account
              </label>
              <select
                value={accountId}
                onChange={(e) =>
                  setAccountId(
                    e.target.value === "all"
                      ? "all"
                      : Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border border-[#CFE3D6] bg-white px-3 py-2 text-xs font-semibold text-[#18251F] outline-none focus:border-[#25856A] focus:ring-2 focus:ring-[#DDF3E8] md:w-40"
              >
                <option value="all">All accounts</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-[#143D32] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B5142] disabled:cursor-not-allowed disabled:opacity-60 md:col-span-1"
            >
              <Icon name="download" size={15} />
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-[#F4CACA] bg-[#FFF0F0] p-3 text-xs font-medium text-[#D92D35]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#E1EDE4] bg-white p-8 text-center text-sm font-medium text-[#78857E]">
            Loading report...
          </div>
        ) : !report ? (
          <div className="rounded-2xl border border-[#E1EDE4] bg-white p-8 text-center text-sm font-medium text-[#78857E]">
            No report data available.
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="mb-4 grid grid-cols-3 gap-2 md:gap-3">
              <SummaryCard
                title="Total Income"
                amount={Number(report.total_income)}
                type="income"
              />

              <SummaryCard
                title="Total Expense"
                amount={Number(report.total_expense)}
                type="expense"
              />

              <SummaryCard
                title="Net Cashflow"
                amount={Number(report.net)}
                type="net"
              />
            </div>

            {/* Category charts */}
            <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
              <CategorySection
                title="Expenses by Category"
                items={expenseItems}
                total={Number(report.total_expense || 0)}
                label="Total Spent"
                type="expense"
              />

              <CategorySection
                title="Income by Category"
                items={incomeItems}
                total={Number(report.total_income || 0)}
                label="Total Income"
                type="income"
              />
            </div>

            {/* Account summary */}
            {accountId === "all" && (
              <AccountSummary
                accounts={report.accounts_summary || []}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Reports;
