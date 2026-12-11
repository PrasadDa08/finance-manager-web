
import { useEffect, useState } from "react";
import { getInsights } from "../api/insights";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

type Insight = {
  type: string;
  severity: "info" | "warning" | "positive" | string;
  title: string;
  message: string;
};

type Summary = {
  total_income: number;
  total_expense: number;
  net: number;
  savings_rate_percent: number;
  last_month_expense?: number;
  expense_vs_last_month_percent?: number;
};

function Icon({
  name,
  size = 18,
}: {
  name: "calendar" | "income" | "expense" | "net" | "savings";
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

  if (name === "calendar") {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 9h18" />
      </svg>
    );
  }

  if (name === "income") {
    return (
      <svg {...common}>
        <path d="M7 17 17 7M7 7h10v10" />
      </svg>
    );
  }

  if (name === "expense") {
    return (
      <svg {...common}>
        <path d="m7 7 10 10M17 7v10H7" />
      </svg>
    );
  }

  if (name === "net") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="M7 12h10M12 7v10" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function SummaryBox({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: number;
  tone: "good" | "bad" | "neutral";
  icon: "income" | "expense" | "net";
}) {
  const color =
    tone === "good"
      ? "#25856A"
      : tone === "bad"
        ? "#F5222D"
        : "#143D32";

  const iconBackground =
    tone === "good"
      ? "bg-[#DDF3E8]"
      : tone === "bad"
        ? "bg-[#FFE7E7]"
        : "bg-[#EAF2ED]";

  return (
    <div className="rounded-xl border border-[#E1EDE4] bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-1">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#78857E] md:text-[11px]">
          {label}
        </p>

        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${iconBackground}`}
          style={{ color }}
        >
          <Icon name={icon} size={14} />
        </span>
      </div>

      <p
        className="truncate text-lg font-extrabold tracking-tight md:text-xl"
        style={{ color }}
      >
        {Number(value || 0) < 0
          ? `₹-${Math.abs(Number(value || 0)).toLocaleString("en-IN", {
              maximumFractionDigits: 0,
            })}`
          : `₹${Number(value || 0).toLocaleString("en-IN", {
              maximumFractionDigits: 0,
            })}`}
      </p>
    </div>
  );
}

function SavingsRateBox({ value }: { value: number }) {
  const isPositive = value >= 0;

  return (
    <div className="rounded-xl border border-[#E1EDE4] bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-1">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#78857E] md:text-[11px]">
          Savings Rate
        </p>

        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF2ED] text-[#143D32]">
          <Icon name="savings" size={14} />
        </span>
      </div>

      <p
        className={`text-lg font-extrabold tracking-tight md:text-xl ${
          isPositive ? "text-[#143D32]" : "text-[#F5222D]"
        }`}
      >
        {Number(value || 0).toFixed(1)}%
      </p>
    </div>
  );
}

function getInsightStyles(severity: string) {
  switch (severity?.toLowerCase()) {
    case "warning":
      return {
        border: "border-l-[#F5222D]",
        badge: "bg-[#FFE7E7] text-[#D92D35]",
        label: "WARNING",
      };

    case "positive":
      return {
        border: "border-l-[#25856A]",
        badge: "bg-[#DDF3E8] text-[#176B50]",
        label: "POSITIVE",
      };

    case "info":
    default:
      return {
        border: "border-l-[#6366F1]",
        badge: "bg-[#EEF0FF] text-[#5558C9]",
        label: "INFO",
      };
  }
}

function InsightCard({ item }: { item: Insight }) {
  const styles = getInsightStyles(item.severity);

  return (
    <article
      className={`min-w-0 rounded-xl border border-[#E1EDE4] border-l-[3px] bg-white p-3 shadow-sm md:p-4 ${styles.border}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="min-w-0 text-xs font-bold leading-snug text-[#143D32] md:text-sm">
          {item.title}
        </h3>

        <span
          className={`shrink-0 rounded-full px-2 py-1 text-[8px] font-extrabold tracking-wide md:text-[9px] ${styles.badge}`}
        >
          {styles.label}
        </span>
      </div>

      <p className="break-words text-[11px] leading-relaxed text-[#78857E] md:text-xs">
        {item.message}
      </p>
    </article>
  );
}

function Insights() {
  const [month, setMonth] = useState(currentMonth());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await getInsights({ month });
        const data = res.data.data;

        setSummary(data.summary ?? null);
        setInsights(data.insights ?? []);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Failed to load insights"
        );
        setSummary(null);
        setInsights([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [month]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-3 md:p-6">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#143D32]">
              Insights
            </h1>

            <p className="text-xs font-medium text-[#78857E] md:text-sm">
              Simple findings from your transactions
            </p>
          </div>

          <div className="w-full sm:w-48">
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-[#78857E]">
              Month
            </label>

            <div className="relative">
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full rounded-xl border border-[#CFE3D6] bg-white px-3 py-2.5 pr-9 text-xs font-semibold text-[#18251F] outline-none transition focus:border-[#25856A] focus:ring-2 focus:ring-[#DDF3E8]"
              />

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#143D32]">
                <Icon name="calendar" size={16} />
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-[#F4CACA] bg-[#FFF0F0] p-3 text-xs font-medium text-[#D92D35]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-[#E1EDE4] bg-white p-6 text-center text-sm font-medium text-[#78857E]">
            Loading insights...
          </div>
        ) : (
          <>
            {/* Summary */}
            {summary && (
              <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3">
                <SummaryBox
                  label="Income"
                  value={summary.total_income}
                  tone="good"
                  icon="income"
                />

                <SummaryBox
                  label="Expense"
                  value={summary.total_expense}
                  tone="bad"
                  icon="expense"
                />

                <SummaryBox
                  label="Net"
                  value={summary.net}
                  tone={summary.net >= 0 ? "good" : "bad"}
                  icon="net"
                />

                <SavingsRateBox
                  value={summary.savings_rate_percent}
                />
              </div>
            )}

            {/* Dynamic insights */}
            {insights.length === 0 ? (
              <div className="rounded-xl border border-[#E1EDE4] bg-white p-5 text-center">
                <p className="text-sm font-semibold text-[#143D32]">
                  No insights yet
                </p>
                <p className="mt-1 text-xs text-[#78857E]">
                  Add some transactions for this month to see your insights.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {insights.map((item, index) => (
                  <InsightCard
                    key={`${item.type}-${index}`}
                    item={item}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Insights;
