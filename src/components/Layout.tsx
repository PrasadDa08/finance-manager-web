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
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const navigate = useNavigate();
  const [dueItems, setDueItems] = useState<any[]>([]);
  const [dueOpen, setDueOpen] = useState(false);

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

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition ${
      isActive
        ? "bg-[#F5F3FF] text-[#7C3AED]"
        : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]"
    }`;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white border-r border-[#E9D5FF]">
        <div className="p-5 border-b border-[#E9D5FF]">
          <div className="flex items-center gap-3">
            {/* Logo placeholder */}
            <div className="w-10 h-10 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center font-bold">
              FM
            </div>
            <div>
              <p className="font-bold text-[#1E293B]">Finance Manager</p>
              <p className="text-xs text-[#64748B]">Your money, clearly</p>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="text-xs font-medium text-[#0D9488] border border-[#99F6E4] bg-[#F0FDFA] px-2.5 py-1 rounded-lg hover:bg-white"
            >
              Feedback
            </button>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavLink to="/dashboard" className={linkClass}>
            <DashboardIcon />
            Dashboard
          </NavLink>
          <NavLink to="/accounts" className={linkClass}>
            <AccountsIcon />
            Accounts
          </NavLink>
          <NavLink to="/categories" className={linkClass}>
            <CategoriesIcon />
            Categories
          </NavLink>
          <NavLink to="/transactions" className={linkClass}>
            <TransactionsIcon />
            Transactions
          </NavLink>

          <NavLink to="/budgets" className={linkClass}>
            <BudgetsIcon />
            Budgets
          </NavLink>

          <NavLink to="/daily-spend" className={linkClass}>
            <DailySpendIcon />
            Daily Spend
          </NavLink>

          <NavLink to="/recurrings" className={linkClass}>
            <RecurringIcon />
            Recurring Txns
          </NavLink>

          <NavLink to="/reports" className={linkClass}>
            <ReportsIcon />
            Reports
          </NavLink>

          <NavLink to="/insights" className={linkClass}>
            <InsightsIcon />
            Insights
          </NavLink>

          <NavLink to="/profile" className={linkClass}>
            <ProfileIcon />
            Profile
          </NavLink>
        </nav>

        <div className="p-4 border-t border-[#E9D5FF]">
          <p className="text-sm text-[#1E293B] font-medium mb-2">
            {user?.name || "User"}
          </p>
          <button
            onClick={handleLogout}
            className="text-sm text-[#F43F5E] hover:underline"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="md:pl-64">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-40 bg-white border-b border-[#E9D5FF] px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center text-sm font-bold">
            FM
          </div>
          <p className="font-bold text-[#1E293B]">Finance Manager</p>
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="text-xs font-medium text-[#0D9488] border border-[#99F6E4] bg-[#F0FDFA] px-2.5 py-1 rounded-lg hover:bg-white"
          >
            Feedback
          </button>
        </header>

        <main className="pb-12 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E9D5FF]">
        <div className="grid grid-cols-5 h-16">
          <BottomLink to="/dashboard" label="Home" icon={<DashboardIcon />} />
          <BottomLink to="/accounts" label="Accounts" icon={<AccountsIcon />} />

          <Link
            to="/transactions/create"
            className="flex flex-col items-center justify-center -mt-4"
          >
            <div className="w-12 h-12 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shadow-lg">
              <PlusIcon />
            </div>
          </Link>

          <BottomLink
            to="/transactions"
            label="Txns"
            icon={<TransactionsIcon />}
          />
          <BottomLink to="/more" label="More" icon={<CategoriesIcon />} />
        </div>
      </nav>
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

      <InsightChatFab/>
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
        `flex flex-col items-center justify-center gap-1 text-[11px] ${
          isActive ? "text-[#7C3AED]" : "text-[#64748B]"
        }`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}

function DashboardIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M3 13h8V3H3v10zm10 8h8V11h-8v10zM3 21h8v-6H3v6zm10-18v6h8V3h-8z" />
    </svg>
  );
}

function AccountsIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}

function CategoriesIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M4 6h16M4 12h16M4 18h10" />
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
    >
      <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function BudgetsIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 1v22" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function DailySpendIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function RecurringIcon() {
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
      <path d="M17 1v6h6" />
      <path d="M3 11a9 9 0 0 1 15.5-6.3L23 7" />
      <path d="M7 23v-6H1" />
      <path d="M21 13a9 9 0 0 1-15.5 6.3L1 17" />
    </svg>
  );
}

function ReportsIcon() {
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
      <path d="M4 20V10" />
      <path d="M12 20V4" />
      <path d="M20 20v-6" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function InsightsIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10c.5.7 1 1.5 1 2.5V17h6v-1.5c0-1 .5-1.8 1-2.5a6 6 0 0 0-4-10z" />
    </svg>
  );
}

export default Layout;
