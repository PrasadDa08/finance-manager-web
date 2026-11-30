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
        setError(err.response?.data?.message || "Failed to load insights");
        setSummary(null);
        setInsights([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [month]);

  const cardClass = (severity: string) => {
    if (severity === "warning") return "border-[#FECDD3] bg-[#FFF1F2]";
    if (severity === "positive") return "border-[#99F6E4] bg-[#F0FDFA]";
    return "border-[#E9D5FF] bg-[#F5F3FF]";
  };

  const badgeClass = (severity: string) => {
    if (severity === "warning") return "bg-[#FFE4E6] text-[#E11D48]";
    if (severity === "positive") return "bg-[#CCFBF1] text-[#0F766E]";
    return "bg-[#EDE9FE] text-[#7C3AED]";
  };

  return (
    <div className="p-4 md:p-6 bg-[#EEFCF8] min-h-[calc(100vh-4rem)]">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#134E4A]">Insights</h1>
          <p className="text-sm text-[#5B7A76]">
            Simple findings from your transactions
          </p>
        </div>
        <div className="w-full sm:w-44">
          <label className="block text-xs text-[#5B7A76] mb-1">Month</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-full border border-[#99F6E4] bg-white rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      {loading && <p className="text-sm text-[#5B7A76]">Loading...</p>}
      {error && <p className="text-sm text-[#E11D48]">{error}</p>}

      {!loading && !error && summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <SummaryBox label="Income" value={summary.total_income} tone="good" />
          <SummaryBox
            label="Expense"
            value={summary.total_expense}
            tone="bad"
          />
          <SummaryBox
            label="Net"
            value={summary.net}
            tone={summary.net >= 0 ? "good" : "bad"}
          />
          <div className="rounded-xl border border-[#99F6E4] bg-white p-3">
            <p className="text-xs text-[#5B7A76]">Savings rate</p>
            <p className="text-lg font-bold text-[#134E4A]">
              {Number(summary.savings_rate_percent).toFixed(1)}%
            </p>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {insights.length === 0 ? (
            <p className="text-sm text-[#5B7A76]">
              No insights yet. Add some transactions for this month.
            </p>
          ) : (
            insights.map((item, idx) => (
              <div
                key={`${item.type}-${idx}`}
                className={`rounded-xl border p-4 ${cardClass(item.severity)}`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-[#134E4A]">{item.title}</h3>
                  <span
                    className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full ${badgeClass(
                      item.severity,
                    )}`}
                  >
                    {item.severity}
                  </span>
                </div>
                <p className="text-sm text-[#5B7A76]">{item.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function SummaryBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "good" | "bad";
}) {
  return (
    <div className="rounded-xl border border-[#99F6E4] bg-white p-3">
      <p className="text-xs text-[#5B7A76]">{label}</p>
      <p
        className={`text-lg font-bold ${
          tone === "good" ? "text-[#0F766E]" : "text-[#E11D48]"
        }`}
      >
        ₹{Number(value).toFixed(0)}
      </p>
    </div>
  );
}

export default Insights;
