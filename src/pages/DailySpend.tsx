import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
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

const filters: { id: SpendFilter; label: string; idle: string }[] = [
  { id: "today", label: "Today", idle: "border-[#C5E6D0] bg-[#D8F0E0] text-[#143D32]" },
  { id: "under", label: "Under spent", idle: "border-[#DCE8DF] bg-white text-[#18251F]" },
  { id: "over", label: "Over spent", idle: "border-[#F5CFCB] bg-[#FDE3E1] text-[#C0362F]" },
  { id: "upcoming", label: "Upcoming", idle: "border-[#DCE8DF] bg-white text-[#18251F]" },
];

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

const formatAmount = (value: number) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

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
  const cols = useColumns();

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
        const res = await getDailySpend({ month, category });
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

  const monthLabel = new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const selectMonth = (value: string) => {
    if (!value) return;
    setMonth(value);
    setActiveFilter("all");
  };

  const changeMonth = (direction: number) => {
    const date = new Date(`${month}-01T00:00:00`);
    date.setMonth(date.getMonth() + direction);
    selectMonth(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
    );
  };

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

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F1F8F3] p-3 md:p-6">
      {/* Heading, month and income source */}
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#143D32]">Daily Spend</h1>
          <p className="mt-1 text-sm text-[#78857E]">Monthly income divided across days</p>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:w-[340px]">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526B5D]">Month</label>
            <div className="flex h-10 items-center gap-1 rounded-xl border border-[#DCE8DF] bg-white px-2">
              <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">
                <Icon size={14} d="m15 18-6-6 6-6" />
              </button>
              <input
                type="month"
                value={month}
                onChange={(e) => selectMonth(e.target.value)}
                className="w-full min-w-0 bg-transparent text-xs font-semibold text-[#18251F] outline-none"
              />
              <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">
                <Icon size={14} d="m9 18 6-6-6-6" />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526B5D]">Income source</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#DCE8DF] bg-white px-3 text-xs font-semibold text-[#18251F] outline-none focus:border-[#25856A]"
            >
              <option value="all">All income</option>
              {incomeCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        {[
          { label: "Monthly income", value: monthlyIncome, icon: "M3 7h18v13H3zM3 7l13-4v4M16 13h2" },
          { label: "Daily limit", value: dailyLimit, icon: "M3 5h18v16H3zM8 3v4M16 3v4M3 10h18" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 rounded-xl border border-[#DFE9E1] bg-white p-3 md:p-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAF5ED] text-[#176B4D]">
              <Icon size={22} d={item.icon} />
            </span>
            <div>
              <p className="text-xs font-medium text-[#526B5D]">{item.label}</p>
              <p className="text-2xl font-bold text-[#18251F]">{formatAmount(item.value)}</p>
            </div>
          </div>
        ))}
      </div>

      {monthlyIncome <= 0 && !loading && (
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-[#CFE6D7] bg-[#E3F2E8] p-3 text-xs text-[#315C48]">
          <Icon size={20} d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01" />
          <p>Add income for this month to see daily limits. Expenses will still show below.</p>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-[#F0C9C5] bg-[#FFF5F3] p-3 text-sm text-[#B94D4D]">
          {error}
        </div>
      )}

      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#143D32]">Spending calendar</h2>
          <p className="mt-0.5 text-xs text-[#78857E]">{monthLabel}</p>
        </div>
        <span className="text-xs font-medium text-[#78857E]">{days.length} days</span>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveFilter(active ? "all" : filter.id)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold shadow-sm ${
                active ? "border-[#143D32] bg-[#143D32] text-white" : filter.idle
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Calendar: 3 columns on mobile, 7 on desktop */}
      {loading ? (
        <div className="grid grid-cols-3 gap-2 md:grid-cols-7">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="h-[160px] animate-pulse rounded-lg bg-white" />
          ))}
        </div>
      ) : filteredDays.length > 0 ? (
        <div className="grid grid-cols-3 md:grid-cols-7">
          {filteredDays.map((day, index) => {
            const tone: Tone =
              day.kind === "today" ? "today"
              : day.kind === "upcoming" ? "upcoming"
              : day.status === "over" ? "over"
              : "under";

            return (
              <PuzzlePiece key={day.date} tone={tone} sides={sidesFor(index, filteredDays.length, cols)}>
                {day.kind === "today" && (
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-[#7C4DCC] px-2 py-0.5 text-[9px] font-bold text-white">
                    Today
                  </span>
                )}

                <div className="flex flex-1 flex-col items-center px-3 pb-1 pt-5">
                  <div className="flex items-baseline gap-1 self-start">
                    <span className="text-lg font-bold text-[#18251F]">{day.date.slice(-2)}</span>
                    <span className="text-xs text-[#526B5D]">{day.day.slice(0, 3)}</span>
                  </div>

                  {day.kind === "upcoming" ? (
                    <p className="mt-4 flex items-center gap-1 text-[11px] text-[#526B5D] md:text-xs">
                      <Icon size={14} d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />
                      Upcoming
                    </p>
                  ) : (
                    <>
                      <p className="mt-2 text-base font-bold text-[#18251F]">{formatAmount(day.spent)}</p>
                      <div
                        className={`mt-1 flex items-start justify-center gap-1 text-center text-[11px] font-bold leading-tight ${
                          day.status === "over" ? "text-[#C0362F]" : "text-[#176B4D]"
                        }`}
                      >
                        {day.status === "over" && (
                          <Icon size={14} d="M12 9v4M12 17h.01M10.3 4.2 1.8 19a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z" />
                        )}
                        <span>
                          {day.status === "over" ? "Over spent" : "Under spent"}
                          <span className="block">({formatAmount(Math.abs(day.remaining))})</span>
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className="mx-auto mb-4 flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-[#18251F] hover:bg-black/5 md:text-xs"
                >
                  <Icon size={15} d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                  Details
                </button>
              </PuzzlePiece>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D5EADF] bg-white px-4 py-12 text-center">
          <p className="text-sm font-bold text-[#143D32]">No days found</p>
          <p className="mt-1 text-xs text-[#78857E]">There are no days matching this filter.</p>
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

      <DayDetailModal
        open={selectedDay !== null}
        day={selectedDay}
        onClose={() => setSelectedDay(null)}
      />
    </div>
  );
}

export default DailySpend;

function Icon({ d, size }: { d: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={d} />
    </svg> 
  );
}

/* Puzzle piece */

/** 7 columns from 768px up, 3 below. */
function useColumns() {
  const query = "(min-width: 768px)";
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setWide(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return wide ? 7 : 3;
}

const TONES = {
  under: { fill: "#F0F8F2", stroke: "#CFE6D7" },
  over: { fill: "#FDE8E6", stroke: "#F0BDB8" },
  today: { fill: "#F3EDFD", stroke: "#B79CE8" },
  upcoming: { fill: "#FFFFFF", stroke: "#DCE5DF" },
};

type Tone = keyof typeof TONES;

interface Sides {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

/** Which edges touch another piece in the grid. */
function sidesFor(index: number, total: number, cols: number): Sides {
  return {
    top: index >= cols,
    right: index % cols < cols - 1 && index + 1 < total,
    bottom: index + cols < total,
    left: index % cols > 0,
  };
}

function piecePath(w: number, h: number, k: number, sides: Sides) {
  const i = 1; // inset, leaves a thin seam between pieces
  const r = 7; // corner radius

  // One edge from (x,y) along (ux,uy). (nx,ny) points out of the piece.
  // bulge: 1 = tab, -1 = socket, 0 = straight.
  const edge = (
    x: number, y: number, ux: number, uy: number,
    nx: number, ny: number, len: number, bulge: number,
  ) => {
    const p = (t: number, d: number) =>
      `${x + ux * t + nx * d * bulge},${y + uy * t + ny * d * bulge}`;
    const end = `L${x + ux * (len - r)},${y + uy * (len - r)}`;
    if (!bulge) return end;

    const m = len / 2;
    return [
      `L${p(m - 0.7 * k, 0)}`,
      `C${p(m - 0.25 * k, 0)} ${p(m - 0.35 * k, 0.2 * k)} ${p(m - 0.55 * k, 0.45 * k)}`,
      `C${p(m - 0.85 * k, 0.85 * k)} ${p(m - 0.4 * k, k)} ${p(m, k)}`,
      `C${p(m + 0.4 * k, k)} ${p(m + 0.85 * k, 0.85 * k)} ${p(m + 0.55 * k, 0.45 * k)}`,
      `C${p(m + 0.35 * k, 0.2 * k)} ${p(m + 0.25 * k, 0)} ${p(m + 0.7 * k, 0)}`,
      end,
    ].join(" ");
  };

  const W = w - 2 * i;
  const H = h - 2 * i;
  const R = w - i;
  const B = h - i;

  return [
    `M${i + r},${i}`,
    edge(i, i, 1, 0, 0, -1, W, sides.top ? -1 : 0),
    `Q${R},${i} ${R},${i + r}`,
    edge(R, i, 0, 1, 1, 0, H, sides.right ? 1 : 0),
    `Q${R},${B} ${R - r},${B}`,
    edge(R, B, -1, 0, 0, 1, W, sides.bottom ? 1 : 0),
    `Q${i},${B} ${i},${B - r}`,
    edge(i, B, 0, -1, -1, 0, H, sides.left ? -1 : 0),
    `Q${i},${i} ${i + r},${i}`,
    "Z",
  ].join(" ");
}

function PuzzlePiece({
  tone,
  sides,
  children,
}: {
  tone: Tone;
  sides: Sides;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // The path is drawn at the real pixel size, so knobs never stretch.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const k = Math.min(14, Math.max(9, size.w * 0.11));

  return (
    <div ref={ref} className="relative flex min-h-[160px] min-w-0 flex-col">
      {size.w > 0 && (
        <svg
          aria-hidden="true"
          width={size.w}
          height={size.h}
          className="pointer-events-none absolute inset-0 overflow-visible drop-shadow-[0_1px_1px_rgba(20,61,50,0.10)]"
        >
          <path
            d={piecePath(size.w, size.h, k, sides)}
            fill={TONES[tone].fill}
            stroke={TONES[tone].stroke}
            strokeWidth={1.5}
          />
        </svg>
      )}
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
}
