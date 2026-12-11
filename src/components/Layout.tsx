import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { logout as logoutRequest } from "../api/auth";
import Toast from "./Toast";
import FeedbackModal from "./FeedbackModal";
import { clearToken } from "../utils/authStorage";
import { useEffect, useState } from "react";
import { getRecurringDue } from "../api/recurring";
import DueRecurringModal from "./DueRecurringModal";
import InsightChatFab from "./InsightChatFab";

function Layout() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [dueItems, setDueItems] = useState<any[]>([]);
  const [dueOpen, setDueOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (sessionStorage.getItem("fm_due_prompt_shown")) return;

    const load = async () => {
      try {
        const res = await getRecurringDue();
        const list = res.data.data || [];

        if (list.length > 0) {
          setDueItems(list);
          setDueOpen(true);
          sessionStorage.setItem("fm_due_prompt_shown", "1");
        }
      } catch {
        // silent
      }
    };

    load();
  }, [user]);

  // Close the rail when the route changes.
  useEffect(() => {
    setMoreOpen(false);
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
      console.log(error);
    } finally {
      clearToken();
      logout();
      navigate("/login");
    }
  };

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
      isActive
        ? "bg-[#DDF3E8] text-[#143D32]"
        : "text-[#78857E] hover:bg-[#F1F6F2] hover:text-[#143D32]"
    }`;

  const railLinks = [
    { to: "/accounts", label: "Accounts", icon: <AccountsIcon /> },
    { to: "/insights", label: "Insights", icon: <InsightsIcon /> },
    { to: "/categories", label: "Categories", icon: <CategoriesIcon /> },
    { to: "/budgets", label: "Budgets", icon: <BudgetsIcon /> },
    { to: "/recurrings", label: "Monthly", icon: <RecurringIcon /> },
    { to: "/reports", label: "Reports", icon: <ReportsIcon /> },
    { to: "/profile", label: "Profile", icon: <ProfileIcon /> },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9F6] text-[#18251F]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white border-r border-[#E7EEE8] z-30">
        <div className="p-5 border-b border-[#E7EEE8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#143D32] text-white flex items-center justify-center font-bold">
              FM
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-bold text-[#18251F]">Finance Manager</p>
              <p className="text-xs text-[#78857E]">Your money, clearly</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="mt-4 w-full text-xs font-semibold text-[#25856A] border border-[#D5EADF] bg-[#F3FAF5] px-3 py-2 rounded-lg hover:bg-[#DDF3E8] transition"
          >
            Send feedback
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavLink to="/dashboard" className={desktopLinkClass}>
            <DashboardIcon /> Dashboard
          </NavLink>

          <NavLink to="/daily-spend" className={desktopLinkClass}>
            <DailySpendIcon /> Daily Spending
          </NavLink>

          <NavLink to="/transactions" className={desktopLinkClass}>
            <TransactionsIcon /> Transactions
          </NavLink>

          <NavLink to="/accounts" className={desktopLinkClass}>
            <AccountsIcon /> Accounts
          </NavLink>

          <NavLink to="/categories" className={desktopLinkClass}>
            <CategoriesIcon /> Categories
          </NavLink>

          <NavLink to="/budgets" className={desktopLinkClass}>
            <BudgetsIcon /> Budgets
          </NavLink>

          <NavLink to="/recurrings" className={desktopLinkClass}>
            <RecurringIcon /> Monthly Payments
          </NavLink>

          <NavLink to="/reports" className={desktopLinkClass}>
            <ReportsIcon /> Reports
          </NavLink>

          <NavLink to="/insights" className={desktopLinkClass}>
            <InsightsIcon /> Insights
          </NavLink>

          <NavLink to="/profile" className={desktopLinkClass}>
            <ProfileIcon /> Profile
          </NavLink>
        </nav>

        <div className="p-4 border-t border-[#E7EEE8]">
          <p className="text-sm text-[#18251F] font-semibold mb-2">
            {user?.name || "User"}
          </p>

          <button
            onClick={handleLogout}
            className="text-sm text-[#D96868] hover:underline"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="md:pl-64">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E7EEE8] px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#143D32] text-white flex items-center justify-center text-sm font-bold">
            FM
          </div>

          <div className="flex-1">
            <p className="font-bold text-sm text-[#18251F]">Finance Manager</p>
            <p className="text-[11px] text-[#78857E]">Your money, clearly</p>
          </div>

          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="text-xs font-semibold text-[#25856A] bg-[#F1F8F3] border border-[#D5EADF] px-3 py-2 rounded-lg"
          >
            Feedback
          </button>
        </header>

        <main className="pb-24 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E7EEE8] shadow-[0_-5px_20px_rgba(20,61,50,0.05)]">
        <div className="grid grid-cols-5 h-[72px] items-center px-2">
          {/* Left: Home */}
          <BottomLink to="/dashboard" label="Home" icon={<DashboardIcon />} />

          {/* Left: Daily */}
          <BottomLink
            to="/daily-spend"
            label="Daily"
            icon={<DailySpendIcon />}
          />

          {/* Center: Add */}
          <Link
            to="/transactions/create"
            aria-label="Add transaction"
            className="flex items-center justify-center h-full"
          >
            <div className="w-[54px] h-[54px] -mt-7 rounded-full bg-[#25856A] text-white flex items-center justify-center shadow-[0_5px_14px_rgba(37,133,106,0.3)] border-[5px] border-[#F7F9F6]">
              <PlusIcon />
            </div>
          </Link>

          {/* Right: Activity */}
          <BottomLink
            to="/transactions"
            label="Transactions"
            icon={<TransactionsIcon />}
          />

          {/* Right: More */}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="Open more navigation"
            aria-expanded={moreOpen}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] transition ${
              moreOpen ? "text-[#25856A]" : "text-[#78857E]"
            }`}
          >
            <MoreIcon />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Right Side More Rail */}
      {moreOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMoreOpen(false)}
            className="md:hidden fixed inset-0 z-50 bg-[#10251D]/35"
          />

          <aside className="md:hidden fixed right-0 top-0 bottom-0 z-[60] w-[76px] bg-[#143D32] text-white shadow-2xl flex flex-col items-center">
            <button
              type="button"
              onClick={() => setMoreOpen(false)}
              aria-label="Close menu"
              className="w-full h-[72px] flex items-center justify-center border-b border-white/10 text-white/80 hover:text-white"
            >
              <CloseIcon />
            </button>

            <nav className="flex-1 w-full flex flex-col items-center gap-2 py-5 overflow-y-auto">
              {railLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    `w-[58px] min-h-[58px] rounded-xl flex flex-col items-center justify-center gap-1 transition ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  {item.icon}
                  <span className="text-[10px] font-bold leading-none text-white">{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="w-full h-[64px] flex flex-col items-center justify-center gap-1 border-t border-white/10 text-[#F4B5B5]"
            >
              <LogoutIcon />
              <span className="text-[10px] font-bold">Logout</span>
            </button>
          </aside>
        </>
      )}

      {/* Existing App Components */}
      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />

      <Toast />

      <DueRecurringModal
        open={dueOpen}
        items={dueItems}
        onClose={() => setDueOpen(false)}
        onUpdated={(id) => {
          setDueItems((prev) => {
            const next = prev.filter((t) => t.id !== id);
            if (next.length === 0) setDueOpen(false);
            return next;
          });
        }}
      />

      <InsightChatFab />
    </div>
  );
}

function BottomLink({
  to,
  label,
  icon,
}: {
  to: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex flex-col items-center justify-center gap-1 text-[11px] transition ${
          isActive ? "text-[#25856A]" : "text-[#78857E]"
        }`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}

/* Icons */

function Icon({
  children,
  size = 20,
}: {
  children: React.ReactNode;
  size?: number;
}) {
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
    >
      {children}
    </svg>
  );
}

function DashboardIcon() {
  return (
    <Icon>
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
    </Icon>
  );
}

function AccountsIcon() {
  return (
    <Icon>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 10h19M16 15h2" />
    </Icon>
  );
}

function CategoriesIcon() {
  return (
    <Icon>
      <path d="M4 6h16M4 12h16M4 18h10" />
    </Icon>
  );
}

function TransactionsIcon() {
  return (
    <Icon>
      <path d="M7 7h13M16 3l4 4-4 4" />
      <path d="M17 17H4m4-4-4 4 4 4" />
    </Icon>
  );
}

function PlusIcon() {
  return (
    <Icon size={24}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

function DailySpendIcon() {
  return (
    <Icon>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </Icon>
  );
}

function BudgetsIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </Icon>
  );
}

function RecurringIcon() {
  return (
    <Icon>
      <path d="M17 2l4 4-4 4" />
      <path d="M3 11V9a3 3 0 0 1 3-3h15" />
      <path d="M7 22l-4-4 4-4" />
      <path d="M21 13v2a3 3 0 0 1-3 3H3" />
    </Icon>
  );
}

function ReportsIcon() {
  return (
    <Icon>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </Icon>
  );
}

function ProfileIcon() {
  return (
    <Icon>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </Icon>
  );
}

function InsightsIcon() {
  return (
    <Icon>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10c.5.7 1 1.5 1 2.5V17h6v-1.5c0-1 .5-1.8 1-2.5a6 6 0 0 0-4-10z" />
    </Icon>
  );
}

function MoreIcon() {
  return (
    <Icon>
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="19" r="1" />
    </Icon>
  );
}

function CloseIcon() {
  return (
    <Icon size={22}>
      <path d="m18 6-12 12M6 6l12 12" />
    </Icon>
  );
}

function LogoutIcon() {
  return (
    <Icon size={19}>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </Icon>
  );
}

export default Layout;
