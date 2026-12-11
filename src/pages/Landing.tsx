
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

type IconName =
  | "dashboard"
  | "transactions"
  | "accounts"
  | "categories"
  | "budgets"
  | "calendar"
  | "reports"
  | "insights"
  | "daily"
  | "manual"
  | "shield"
  | "lock"
  | "wallet";

function Icon({
  name,
  size = 21,
}: {
  name: IconName;
  size?: number;
}) {
  const icons: Record<IconName, React.ReactNode> = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    transactions: (
      <>
        <path d="M4 7h15m-4-4 4 4-4 4" />
        <path d="M20 17H5m4-4-4 4 4 4" />
      </>
    ),
    accounts: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 9h18M16 15h2" />
      </>
    ),
    categories: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M8 8h3M8 12h8M8 16h5" />
      </>
    ),
    budgets: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <path d="M12 12 17 7" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    reports: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>
    ),
    insights: (
      <>
        <path d="M9 18h6M10 22h4" />
        <path d="M8 14c-1.5-1.2-2.5-3-2.5-5.2a6.5 6.5 0 1 1 13 0c0 2.2-1 4-2.5 5.2-.8.7-1 1.3-1 2.2h-6c0-.9-.2-1.5-1-2.2Z" />
      </>
    ),
    daily: (
      <>
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v5c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 10v5c0 1.7 3.6 3 8 3M20 10v5M4 15v4c0 1.7 3.6 3 8 3" />
      </>
    ),
    manual: (
      <>
        <path d="m14 6 4 4" />
        <path d="m4 20 4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" />
      </>
    ),
    wallet: (
      <>
        <path d="M4 6h15a2 2 0 0 1 2 2v12H5a2 2 0 0 1-2-2V6Z" />
        <path d="M3 6V5a2 2 0 0 1 2-2h13M15 12h6v4h-6a2 2 0 0 1 0-4Z" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

const features: {
  icon: IconName;
  title: string;
  text: string;
}[] = [
  {
    icon: "dashboard",
    title: "Dashboard",
    text: "A clear overview of your money.",
  },
  {
    icon: "transactions",
    title: "Transactions",
    text: "Record income and expenses.",
  },
  {
    icon: "accounts",
    title: "Accounts",
    text: "Manage cash, savings and other accounts manually.",
  },
  {
    icon: "categories",
    title: "Categories",
    text: "Organize income and expenses.",
  },
  {
    icon: "budgets",
    title: "Budgets",
    text: "Set spending limits and track progress.",
  },
  {
    icon: "calendar",
    title: "Monthly Payments",
    text: "Keep track of recurring bills and payments.",
  },
  {
    icon: "reports",
    title: "Reports",
    text: "Understand your income and expenses.",
  },
  {
    icon: "insights",
    title: "Insights",
    text: "Understand your spending habits.",
  },
  {
    icon: "daily",
    title: "Daily Spend",
    text: "Monitor your daily spending limit.",
  },
];

function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#143D32] text-sm font-extrabold text-white">
        FM
      </div>
      <span className="text-[15px] font-bold text-[#18251F]">
        Finance Manager
      </span>
    </div>
  );
}

/* Compact illustrative dashboard preview */
function DashboardPreview() {
  return (
    <div className="mx-auto w-full max-w-[430px]">
      <div className="border border-[#C9DCD0] bg-white shadow-[0_8px_25px_rgba(20,61,50,0.09)]">
        <div className="flex items-center justify-between border-b border-[#E5EFE9] px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#143D32] text-[8px] font-bold text-white">
              FM
            </span>
            <span className="text-[10px] font-bold text-[#18251F]">
              Finance Manager
            </span>
          </div>
          <span className="text-[10px] text-[#78857E]">Dashboard</span>
        </div>

        <div className="p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#18251F]">Overview</h3>
            <span className="text-[9px] text-[#78857E]">This month</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="border-l-2 border-[#25856A] bg-[#F3FAF5] p-2">
              <p className="text-[8px] text-[#78857E]">Balance</p>
              <p className="mt-1 text-[11px] font-bold text-[#143D32]">
                ₹48,500
              </p>
            </div>
            <div className="border-l-2 border-[#65A98B] bg-[#F3FAF5] p-2">
              <p className="text-[8px] text-[#78857E]">Income</p>
              <p className="mt-1 text-[11px] font-bold text-[#25856A]">
                ₹20,000
              </p>
            </div>
            <div className="border-l-2 border-[#D96868] bg-[#FCF5F5] p-2">
              <p className="text-[8px] text-[#78857E]">Expenses</p>
              <p className="mt-1 text-[11px] font-bold text-[#D96868]">
                ₹7,400
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="border border-[#E5EFE9] p-2.5">
              <p className="text-[9px] font-bold text-[#18251F]">
                Spending by category
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div
                  className="h-14 w-14 shrink-0 rounded-full"
                  style={{
                    background:
                      "conic-gradient(#25856A 0 32%, #E5A94B 32% 50%, #8CA9D9 50% 68%, #A8E5C5 68% 88%, #D96868 88% 100%)",
                  }}
                >
                  <div className="m-[11px] h-8 w-8 rounded-full bg-white" />
                </div>
                <div className="space-y-1.5">
                  {["Food", "Bills", "Shopping", "Travel"].map(
                    (item, index) => (
                      <div
                        key={item}
                        className="flex items-center gap-1 text-[7px] text-[#78857E]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: [
                              "#25856A",
                              "#E5A94B",
                              "#8CA9D9",
                              "#A8E5C5",
                            ][index],
                          }}
                        />
                        {item}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="border border-[#E5EFE9] p-2.5">
              <p className="text-[9px] font-bold text-[#18251F]">
                Monthly activity
              </p>
              <div className="mt-3 flex h-14 items-end justify-around gap-1.5">
                {[35, 55, 43, 75, 60, 90, 68].map((height, index) => (
                  <div
                    key={index}
                    className="w-full bg-[#25856A]"
                    style={{ height: `${height}%`, opacity: 0.55 + index * 0.06 }}
                  />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[7px] text-[#9AA69F]">
                <span>W1</span>
                <span>W2</span>
                <span>W3</span>
                <span>W4</span>
              </div>
            </div>
          </div>

          <div className="mt-3 border border-[#E5EFE9]">
            <div className="flex items-center justify-between border-b border-[#E5EFE9] px-2.5 py-2">
              <span className="text-[9px] font-bold text-[#18251F]">
                Recent transactions
              </span>
              <span className="text-[8px] text-[#25856A]">View all</span>
            </div>
            {[
              ["Salary", "+ ₹20,000"],
              ["Groceries", "- ₹1,200"],
            ].map(([name, amount]) => (
              <div
                key={name}
                className="flex justify-between border-b border-[#F0F4F1] px-2.5 py-2 last:border-0"
              >
                <span className="text-[8px] text-[#52665D]">{name}</span>
                <span
                  className={`text-[8px] font-bold ${
                    amount.startsWith("+")
                      ? "text-[#25856A]"
                      : "text-[#D96868]"
                  }`}
                >
                  {amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto h-2 w-[94%] bg-gradient-to-b from-[#B8C7BF] to-[#E1E9E4]" />
    </div>
  );
}

/* Keep this skeleton loader unchanged */
export function LandingSkeleton() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#F2FAF2]">
      <style>{`
        @keyframes fm-shimmer {
          0% { background-position: -500px 0; }
          100% { background-position: 500px 0; }
        }
        .fm-skeleton {
          background: linear-gradient(
            90deg,
            #E7F2EB 25%,
            #F7FCF8 50%,
            #E7F2EB 75%
          );
          background-size: 1000px 100%;
          animation: fm-shimmer 1.7s infinite linear;
        }
      `}</style>

      <header className="border-b border-[#DCEAE0] bg-white px-4 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="fm-skeleton h-10 w-10 rounded-xl" />
            <div className="fm-skeleton h-4 w-36 rounded-md" />
          </div>
          <div className="hidden gap-4 sm:flex">
            <div className="fm-skeleton h-8 w-16 rounded-lg" />
            <div className="fm-skeleton h-8 w-16 rounded-lg" />
            <div className="fm-skeleton h-8 w-20 rounded-lg" />
          </div>
          <div className="fm-skeleton h-9 w-9 rounded-lg sm:hidden" />
        </div>
      </header>

      <section className="border-b border-[#E5F1E9] bg-gradient-to-br from-[#EFFAF3] to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 lg:grid-cols-2 lg:px-10 lg:py-16">
          <div>
            <div className="fm-skeleton h-7 w-40 rounded-full" />
            <div className="mt-6 space-y-3">
              <div className="fm-skeleton h-10 w-full max-w-[440px] rounded-lg" />
              <div className="fm-skeleton h-10 w-4/5 max-w-[380px] rounded-lg" />
            </div>
            <div className="mt-5 space-y-2">
              <div className="fm-skeleton h-4 w-full max-w-[390px] rounded" />
              <div className="fm-skeleton h-4 w-4/5 max-w-[320px] rounded" />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="fm-skeleton h-8 w-32 rounded-full" />
              <div className="fm-skeleton h-8 w-32 rounded-full" />
              <div className="fm-skeleton h-8 w-32 rounded-full" />
            </div>
            <div className="mt-7 flex gap-3">
              <div className="fm-skeleton h-11 w-40 rounded-xl" />
              <div className="fm-skeleton h-11 w-28 rounded-xl" />
            </div>
          </div>
          <div className="fm-skeleton h-[260px] rounded-[24px] sm:h-[330px]" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-10">
        <div className="fm-skeleton mx-auto h-8 w-3/4 max-w-[440px] rounded-lg" />
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex gap-3 rounded-2xl border border-[#E5EFE9] bg-white p-4"
            >
              <div className="fm-skeleton h-11 w-11 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="fm-skeleton h-4 w-2/3 rounded" />
                <div className="fm-skeleton h-3 w-full rounded" />
                <div className="fm-skeleton h-3 w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-10 lg:px-10">
        <div className="fm-skeleton h-36 rounded-2xl sm:h-40" />
      </section>
    </div>
  );
}

function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2FAF2] px-5 py-10">
      <div className="w-full max-w-md rounded-xl border border-[#DCEAE0] bg-white px-6 py-9 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FCEEEE] text-[#D96868]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-10 w-10"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 8.5A15 15 0 0 1 22 8.5" />
            <path d="M5 12a10 10 0 0 1 14 0" />
            <path d="M8.5 15.5a5 5 0 0 1 7 0" />
            <path d="M12 20h.01" />
            <path d="m3 3 18 18" />
          </svg>
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-[#18251F]">
          No Internet Connection
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#78857E]">
          It looks like your device is offline. Please check your internet
          connection and try again.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#143D32] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1D5545]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 7v5h-5" />
            <path d="M4 17v-5h5" />
            <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12" />
            <path d="M4 12l2.8 5a7 7 0 0 0 11.6-2" />
          </svg>
          Retry
        </button>

        <p className="mt-5 text-xs text-[#9AA69F]">
          Finance Manager · Your money, your control.
        </p>
      </div>
    </div>
  );
}

function FeatureItem({
  icon,
  title,
  text,
}: {
  icon: IconName;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-[#E5EFE9] px-2 py-3.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#EFFAF3] text-[#25856A]">
        <Icon name={icon} size={20} />
      </div>
      <div>
        <h3 className="text-sm font-bold text-[#18251F]">{title}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-[#78857E]">
          {text}
        </p>
      </div>
    </div>
  );
}

function Landing() {
  const user = useAuthStore((state) => state.user);

  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(
    () => typeof navigator === "undefined" || navigator.onLine
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateOnline = () => setIsOnline(navigator.onLine);
    const updateOffline = () => setIsOnline(false);

    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOffline);

    const startupTimer = window.setTimeout(() => {
      setIsLoading(false);
    }, 650);

    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOffline);
      window.clearTimeout(startupTimer);
    };
  }, []);

  const handleRetry = () => {
    setIsLoading(true);
    setIsOnline(navigator.onLine);

    window.setTimeout(() => {
      setIsLoading(false);
    }, 650);
  };

  if (isLoading) return <LandingSkeleton />;
  if (!isOnline) return <OfflineScreen onRetry={handleRetry} />;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F7FAF7] text-[#18251F]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#DCEAE0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <a href="#features" className="text-sm text-[#52665D] hover:text-[#25856A]">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-[#52665D] hover:text-[#25856A]">
              How it works
            </a>
            <a href="#about" className="text-sm text-[#52665D] hover:text-[#25856A]">
              About
            </a>
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            {user ? (
              <Link
                to="/dashboard"
                className="rounded-md bg-[#143D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D5545]"
              >
                Open app
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-[#143D32] hover:text-[#25856A]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-[#143D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D5545]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center border border-[#DCEAE0] text-[#143D32] sm:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#DCEAE0] bg-white px-4 py-3 sm:hidden">
            <div className="flex flex-col gap-3">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-sm text-[#52665D]">
                Features
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="text-sm text-[#52665D]">
                How it works
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-sm text-[#52665D]">
                About
              </a>

              {user ? (
                <Link to="/dashboard" className="bg-[#143D32] px-4 py-2.5 text-center text-sm font-semibold text-white">
                  Open app
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="border border-[#25856A] px-4 py-2.5 text-center text-sm font-semibold text-[#143D32]">
                    Login
                  </Link>
                  <Link to="/register" className="bg-[#143D32] px-4 py-2.5 text-center text-sm font-semibold text-white">
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="border-b border-[#E5EFE9] bg-[#EFF8F1]">
        <div className="mx-auto grid max-w-6xl items-center gap-5 px-5 py-8 sm:px-6 sm:py-10 lg:grid-cols-2 lg:gap-10 lg:py-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#25856A]">
              Personal Finance Tracker
            </p>

            <h1 className="mt-3 text-[35px] font-extrabold leading-[1.1] tracking-tight text-[#143D32] sm:text-5xl">
              Your money.
              <br />
              Your control.
            </h1>

            <p className="mt-4 max-w-[430px] text-sm leading-relaxed text-[#52665D] sm:text-base">
              A simple and private way to track your income, expenses, budgets
              and financial goals — with complete manual control.
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#294B3E]">
                <Icon name="manual" size={18} />
                100% Manual Tracking
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#294B3E]">
                <Icon name="shield" size={18} />
                No Bank Connection
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#294B3E]">
                <Icon name="lock" size={18} />
                You Control Your Data
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {user ? (
                <Link
                  to="/dashboard"
                  className="bg-[#143D32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D5545]"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-[#143D32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1D5545]"
                  >
                    Get Started Free
                  </Link>
                  <Link
                    to="/login"
                    className="border border-[#25856A] bg-white px-5 py-3 text-sm font-semibold text-[#143D32] hover:bg-[#F7FCF8]"
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="mx-auto w-full max-w-[340px] sm:max-w-[410px] lg:max-w-[430px]">
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-20 mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10"
      >
        <div className="mb-3 flex items-center gap-3">
          <span className="h-0.5 w-7 bg-[#25856A]" />
          <h2 className="text-xl font-bold text-[#18251F]">
            Explore features
          </h2>
        </div>

        <div className="grid grid-cols-1 border-t border-[#DCEAE0] sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="border-b border-[#DCEAE0] sm:[&:nth-child(odd)]:border-r sm:[&:nth-child(even)]:border-r-0 lg:border-r lg:[&:nth-child(3n)]:border-r-0"
            >
              <FeatureItem {...feature} />
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-[#DCEAE0] bg-white py-8 sm:py-9"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-0.5 w-7 bg-[#25856A]" />
            <h2 className="text-xl font-bold text-[#18251F]">
              How it works
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {[
              {
                number: "01",
                icon: "wallet" as IconName,
                title: "Create your accounts",
                text: "Add your cash, savings or other accounts manually.",
              },
              {
                number: "02",
                icon: "transactions" as IconName,
                title: "Record transactions",
                text: "Add your income and expenses whenever they happen.",
              },
              {
                number: "03",
                icon: "reports" as IconName,
                title: "Track and plan better",
                text: "Use budgets, daily spend, reports and insights to stay in control.",
              },
            ].map((step) => (
              <div key={step.number} className="flex items-start gap-3">
                <span className="text-lg font-extrabold text-[#25856A]">
                  {step.number}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <Icon name={step.icon} size={17} />
                    <h3 className="text-sm font-bold text-[#18251F]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#78857E]">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Manual tracking reassurance */}
      <section id="about" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 border border-[#CDE8D8] bg-[#EAF8EF] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-start gap-3">
            <Icon name="shield" size={28} />
            <div>
              <h2 className="text-lg font-bold text-[#143D32]">
                Your finances stay in your hands
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#477565] sm:text-sm">
                No bank linking or automatic access to financial accounts.
                You enter and manage your own financial information.
              </p>
            </div>
          </div>

          <Link
            to={user ? "/dashboard" : "/register"}
            className="shrink-0 bg-[#143D32] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#1D5545]"
          >
            {user ? "Open Dashboard" : "Get Started Free"}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#DCEAE0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row sm:px-6">
          <div>
            <BrandLogo />
            <p className="mt-1 text-[11px] text-[#78857E]">
              Your money. Your control.
            </p>
          </div>

          <div className="flex gap-5 text-xs text-[#78857E]">
            <a href="#features" className="hover:text-[#25856A]">Features</a>
            <a href="#how-it-works" className="hover:text-[#25856A]">How it works</a>
            {user ? (
              <Link to="/dashboard" className="hover:text-[#25856A]">Open app</Link>
            ) : (
              <Link to="/login" className="hover:text-[#25856A]">Login</Link>
            )}
          </div>

          <p className="text-[11px] text-[#9AA69F]">
            Built for everyday personal finance.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
