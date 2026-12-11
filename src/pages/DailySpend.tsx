import { useState, useEffect } from "react";
import { getDailySpend } from "../api/dailySpend";
import { getCategories } from "../api/categories";
import DayDetailModal from "../components/DayDetailModal";

interface DayItem {
  date: string;
  day: string;
  daily_limit: number;
  spent: number;
  remaining: number;
  kind: "past" | "today" | "upcoming";
  status: "upcoming" | "under" | "over";
}

type SpendFilter = "all" | "today" | "under" | "over" | "upcoming";

function currentMonth() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function DailySpend() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [incomeCategories, setIncomeCategories] = useState<any[]>([]);
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState(currentMonth());

  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [dailyLimit, setDailyLimit] = useState(0);
  const [days, setDays] = useState<DayItem[]>([]);

  const [selectedDay, setSelectedDay] = useState<DayItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<SpendFilter>("all");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await getCategories();

        setIncomeCategories(
          (res.data.data || []).filter((c: any) => c.type === "income"),
        );
      } catch {
        // Keep the page usable if category loading fails.
      }
    };

    loadCategories();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await getDailySpend({
          month,
          category: category === "all" ? "all" : category,
        });

        const data = res.data.data;

        setMonthlyIncome(data.monthly_income || 0);
        setDailyLimit(data.daily_limit || 0);
        setDays(data.days || []);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load Daily spend");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [month, category]);

  const formatAmount = (value: number) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    })}`;

  const monthLabel = new Date(`${month}-01T00:00:00`).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" },
  );

  const changeMonth = (direction: number) => {
    const date = new Date(`${month}-01T00:00:00`);
    date.setMonth(date.getMonth() + direction);

    setMonth(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
    );
    setActiveFilter("all");
  };

  const filters: { id: SpendFilter; label: string }[] = [
    { id: "today", label: "Today" },
    { id: "under", label: "Under spent" },
    { id: "over", label: "Over spent" },
    { id: "upcoming", label: "Upcoming" },
  ];

  const filteredDays = days.filter((day) => {
    switch (activeFilter) {
      case "today":
        return day.kind === "today";
      case "under":
        return day.status === "under" && day.kind !== "upcoming";
      case "over":
        return day.status === "over";
      case "upcoming":
        return day.kind === "upcoming";
      default:
        return true;
    }
  });

  const cardClass = (day: DayItem) => {
    if (day.kind === "today") {
      return "border-[3px] border-[#143D32] bg-white shadow-[0_4px_12px_rgba(20,61,50,0.10)]";
    }

    if (day.kind === "upcoming") {
      return "border border-[#DCE8DF] bg-white";
    }

    if (day.status === "over") {
      return "border border-[#F0BDB8] bg-[#FFF5F3]";
    }

    return "border border-[#D5EADF] bg-white";
  };

  // const filtersCount = (filter: SpendFilter) => {
  //   switch (filter) {
  //     case "today":
  //       return days.filter((d) => d.kind === "today").length;
  //     case "under":
  //       return days.filter((d) => d.status === "under" && d.kind !== "upcoming")
  //         .length;
  //     case "over":
  //       return days.filter((d) => d.status === "over").length;
  //     case "upcoming":
  //       return days.filter((d) => d.kind === "upcoming").length;
  //     default:
  //       return days.length;
  //   }
  // };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F9F6] p-4 md:p-6">
      {/* Page Heading */}
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#143D32]">
            Daily Spend
          </h1>
          <p className="mt-1 text-sm text-[#78857E]">
            Monthly income divided across days
          </p>
        </div>

        {/* Month and Income Source */}
        <div className="grid grid-cols-2 gap-3 xl:w-[340px]">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526B5D]">
              Month
            </label>

            <div className="flex h-10 items-center gap-2 rounded-xl border border-[#DCE8DF] bg-white px-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="text-[#526B5D] hover:text-[#143D32]"
              >
                <ChevronLeftIcon />
              </button>

              <input
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setActiveFilter("all");
                }}
                className="min-w-0 w-full bg-transparent text-xs font-semibold text-[#18251F] outline-none"
              />

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="text-[#526B5D] hover:text-[#143D32]"
              >
                <ChevronRightIcon />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526B5D]">
              Income source
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#DCE8DF] bg-white px-3 text-xs font-semibold text-[#18251F] outline-none focus:border-[#25856A]"
            >
              <option value="all">All income</option>
              {incomeCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#DFE9E1] bg-white p-3 md:p-4">
          <p className="text-xs font-medium text-[#64756B]">Monthly income</p>
          <p className="mt-1 text-2xl font-bold text-[#143D32]">
            {formatAmount(monthlyIncome)}
          </p>
        </div>

        <div className="rounded-xl border border-[#DFE9E1] bg-white p-3 md:p-4">
          <p className="text-xs font-medium text-[#64756B]">Daily limit</p>
          <p className="mt-1 text-2xl font-bold text-[#143D32]">
            {formatAmount(dailyLimit)}
          </p>
        </div>
      </div>

      {/* Income Notice */}
      {monthlyIncome <= 0 && !loading && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-[#CFE6D7] bg-[#EAF5ED] p-3">
          <span className="mt-0.5 text-[#25856A]">
            <InfoIcon />
          </span>
          <p className="text-xs leading-relaxed text-[#315C48]">
            Add income for this month to see daily limits. Expenses will still
            show below.
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-xl border border-[#F0C9C5] bg-[#FFF5F3] p-3 text-sm text-[#B94D4D]">
          {error}
        </div>
      )}

      {/* Calendar Header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#143D32]">
            Spending calendar
          </h2>
          <p className="mt-0.5 text-xs text-[#78857E]">{monthLabel}</p>
        </div>

        <span className="text-xs font-medium text-[#78857E]">
          {days.length} days
        </span>
      </div>

      {/* Filters - wrapping, no horizontal scrolling */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {filters.map((filter) => {
          const active = activeFilter === filter.id;

          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActiveFilter(active ? "all" : filter.id)}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition ${
                active
                  ? "border-[#143D32] bg-[#143D32] text-white"
                  : filter.id === "over"
                    ? "border-[#F0D5D2] bg-[#FFF5F3] text-[#C45C58]"
                    : filter.id === "under"
                      ? "border-[#D5EADF] bg-[#EFF8F1] text-[#25856A]"
                      : "border-[#DCE8DF] bg-white text-[#526B5D]"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Calendar Grid */}
      {loading ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              className="h-[155px] animate-pulse rounded-xl border border-[#E1EAE3] bg-white"
            />
          ))}
        </div>
      ) : filteredDays.length > 0 ? (
        <div className="grid grid-cols-3 gap-x-1 gap-y-1 sm:grid-cols-4 md:grid-cols-7 md:gap-x-2.5 md:gap-y-4">
          {filteredDays.map((day) => (
            <div
              key={day.date}
              className={`relative mt-1 flex min-h-[150px] flex-col rounded-[3px] ${cardClass(day)}`}
            >
              {/* Today Badge */}
              {day.kind === "today" && (
                <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#143D32] px-3 py-1 text-[9px] font-bold tracking-wide text-white shadow-sm">
                  TODAY
                </span>
              )}

              <div
                className={`flex flex-1 flex-col px-2.5 pb-2 pt-3 md:px-3 ${
                  day.kind === "today" ? "pt-5" : ""
                }`}
              >
                {/* Date and Weekday */}
                <div className="flex items-center justify-between gap-1">
                  <span className="text-lg font-bold leading-tight text-[#143D32] md:text-xl">
                    {day.date.slice(-2)}
                  </span>

                  <span className="text-xs font-medium text-[#526B5D] md:text-sm">
                    {day.day.slice(0, 3)}
                  </span>
                </div>

                {/* Amount */}
                {day.kind !== "upcoming" && (
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-bold text-[#143D32] md:text-base">
                    {/* <SpentIcon /> */}
                    {formatAmount(day.spent)}
                  </p>
                )}

                {/* Status */}
                {day.kind === "upcoming" ? (
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#78857E] md:text-xs">
                    <UpcomingIcon />
                    Upcoming
                  </p>
                ) : (
                  <div
                    className={`mt-2 flex items-start justify-center gap-1.5 text-[11px] font-bold leading-snug md:text-xs ${
                      day.status === "over"
                        ? "text-[#C45C58]"
                        : "text-[#176B4D]"
                    }`}
                  >
                    {day.status === "over" ? (
                      <OverSpentIcon />
                    ) : (
                      <UnderSpentIcon />
                    )}

                    <span>
                      {day.status === "over" ? "Over spent" : "Under spent"}
                      <span className="block">
                        ({formatAmount(Math.abs(day.remaining))})
                      </span>
                    </span>
                  </div>
                )}
              </div>

              {/* Details Pill */}
              <div className="px-2.5 pb-2.5 md:px-3 md:pb-3">
                <button
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-bold transition md:text-xs ${
                    day.kind === "upcoming"
                      ? "bg-[#EAF5ED] text-[#315C48] hover:bg-[#DDF3E8]"
                      : day.status === "over"
                        ? "bg-[#F9E2DF] text-[#A84C48] hover:bg-[#F4D2CE]"
                        : "bg-[#DDF3E8] text-[#143D32] hover:bg-[#C8EBDD]"
                  }`}
                  title="View day details"
                >
                  <EyeIcon />
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D5EADF] bg-white px-4 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF5ED] text-[#25856A]">
            <CalendarIcon />
          </div>

          <p className="text-sm font-bold text-[#143D32]">No days found</p>
          <p className="mt-1 text-xs text-[#78857E]">
            There are no days matching this filter.
          </p>

          {activeFilter !== "all" && (
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-3 text-xs font-bold text-[#25856A] hover:underline"
            >
              Show all days
            </button>
          )}
        </div>
      )}

      {/* Existing Day Details Modal */}
      <DayDetailModal
        open={selectedDay !== null}
        day={selectedDay}
        onClose={() => setSelectedDay(null)}
      />
    </div>
  );
}

export default DailySpend;

/* Icons */

// function SpentIcon() {
//   return (
//     <svg
//       width="17"
//       height="17"
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//     >
//       <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
//     </svg>
//   );
// }

function UnderSpentIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function OverSpentIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 9v4M12 17h.01" />
      <path d="M10.3 4.2L1.8 19a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z" />
    </svg>
  );
}

function UpcomingIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
