import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getAccounts, deleteAccount } from "../api/accounts";
import { useToastStore } from "../store/toastStore";
import ConfirmModal from "../components/ConfirmModal";

interface Account {
  id: number;
  name: string;
  type: string;
  opening_balance: number;
  current_balance: number;
  currency: string;
  is_active: boolean;
}

type IconName = "edit" | "delete" | "more" | "info" | "close";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true as const,
  };

  switch (name) {
    case "edit":
      return (
        <svg {...common}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </svg>
      );

    case "delete":
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m19 6-1 14H6L5 6" />
          <path d="M10 11v5M14 11v5" />
        </svg>
      );

    case "more":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      );

    case "info":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );

    case "close":
      return (
        <svg {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      );

    default:
      return null;
  }
}

function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const showToast = useToastStore((s) => s.show);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getAccounts();
        setAccounts(response.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load accounts");
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      setDeleting(true);

      await deleteAccount(deleteId);

      setAccounts((prev) => prev.filter((account) => account.id !== deleteId));

      showToast("Account deleted", "success");
      setDeleteId(null);
      setOpenMenuId(null);
    } catch (err: any) {
      showToast(
        err.response?.data?.message || "Failed to delete account",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const activeAccounts = accounts.filter((account) => account.is_active).length;

  const formatBalance = (
    account: Account,
    balance: "opening_balance" | "current_balance",
  ) => {
    return `₹${Number(account[balance]).toFixed(2)}`;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-4 md:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#143D32]">
              Accounts
            </h1>
            <p className="mt-0.5 text-xs text-[#78857E] md:text-sm">
              Manage your money sources
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowInfo(true)}
            title="What is an account?"
            aria-label="What is an account?"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#B8DCC5] bg-white text-[#25856A] transition hover:bg-[#EAF4EC]"
          >
            <Icon name="info" size={14} />
          </button>
        </div>

        <Link
          to="/accounts/create"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#143D32] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#205443] active:scale-[0.98]"
        >
          <span className="text-lg leading-none">+</span>
          <span className="hidden sm:inline">Add Account</span>
          <span className="sm:hidden">Add</span>
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          <Icon name="info" size={16} />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      {!loading && (
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[#DCE9DF] bg-white p-3.5 shadow-sm md:p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#78857E] md:text-xs">
              Total Accounts
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#143D32] md:text-3xl">
              {accounts.length.toString().padStart(2, "0")}
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE9DF] bg-white p-3.5 shadow-sm md:p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#78857E] md:text-xs">
              Active Accounts
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#25856A] md:text-3xl">
              {activeAccounts.toString().padStart(2, "0")}
            </p>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-[#DCE9DF] bg-white">
          <div className="text-center">
            <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#DCE9DF] border-t-[#25856A]" />
            <p className="text-sm font-medium text-[#78857E]">
              Loading accounts...
            </p>
          </div>
        </div>
      ) : accounts.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-[#DCE9DF] bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E2F3E9] text-[#25856A]">
            <Icon name="info" size={23} />
          </div>

          <h2 className="text-lg font-bold text-[#18251F]">No accounts yet</h2>

          <p className="mx-auto mt-1 max-w-sm text-sm text-[#78857E]">
            Add your first account to start tracking income and expenses.
          </p>

          <Link
            to="/accounts/create"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#143D32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#205443]"
          >
            + Add Account
          </Link>
        </div>
      ) : (
        /* Accounts List */
        <div className="overflow-visible rounded-2xl border border-[#DCE9DF] bg-white shadow-sm">
          {/* Desktop Table Header */}
          <div className="hidden grid-cols-[minmax(0,1fr)_160px_140px] items-center gap-4 border-b border-[#E7EEE8] bg-[#F8FBF8] px-5 py-3 md:grid">
            <p className="text-xs font-bold uppercase tracking-wider text-[#78857E]">
              Account
            </p>
            <p className="text-xs font-bold uppercase tracking-wider text-[#78857E]">
              Balance / Status
            </p>
            <p className="text-right text-xs font-bold uppercase tracking-wider text-[#78857E]">
              Actions
            </p>
          </div>

          <div className="divide-y divide-[#E7EEE8]">
            {accounts.map((account) => (
              <div
                key={account.id}
                className={`relative flex items-center justify-between gap-3 p-3.5 transition md:grid md:grid-cols-[minmax(0,1fr)_160px_140px] md:gap-4 md:px-5 md:py-4 ${
                  account.is_active ? "bg-white" : "bg-[#FFF5F4]"
                }`}
              >
                {/* Account Details */}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-[#18251F] md:text-base">
                    {account.name}
                  </h3>

                  <p className="mt-1 text-xs capitalize text-[#78857E]">
                    {account.type.replace(/_/g, " ")}
                  </p>

                  {/* Mobile Balance and Status */}
                  <div className="mt-2 flex items-center gap-2 md:hidden">
                    {/* <p className="text-base font-bold tabular-nums text-[#143D32]">
                      {formatBalance(account, "opening_balance")}
                    </p> */}
                    <p className="text-base font-bold tabular-nums text-[#143D32]">
                      {formatBalance(account, "current_balance")}
                    </p>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        account.is_active
                          ? "bg-[#E2F3E9] text-[#25856A]"
                          : "bg-[#FFE5E2] text-[#C64F4F]"
                      }`}
                    >
                      {account.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                {/* Desktop Balance and Status */}
                <div className="hidden min-w-0 flex-col gap-1 md:flex">
                  {/* <p className="truncate text-sm font-bold tabular-nums text-[#143D32]">
                    {formatBalance(account, "opening_balance")}
                  </p> */}

                  <p className="truncate text-sm font-bold tabular-nums text-[#143D32]">
                    {formatBalance(account, "current_balance")}
                  </p>

                  <span
                    className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      account.is_active
                        ? "bg-[#E2F3E9] text-[#25856A]"
                        : "bg-[#FFE5E2] text-[#C64F4F]"
                    }`}
                  >
                    {account.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Desktop Actions */}
                <div className="hidden items-center justify-end gap-2 md:flex">
                  <Link
                    to={`/accounts/${account.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E2F3E9] px-3 py-2 text-xs font-semibold text-[#143D32] transition hover:bg-[#D2EBDD]"
                  >
                    <Icon name="edit" size={14} />
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteId(account.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF0EF] px-3 py-2 text-xs font-semibold text-[#C64F4F] transition hover:bg-[#FFE2DF]"
                  >
                    <Icon name="delete" size={14} />
                    Delete
                  </button>
                </div>

                {/* Mobile Three-dot Menu */}
                <div
                  className="relative md:hidden"
                  ref={openMenuId === account.id ? menuRef : null}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenuId((current) =>
                        current === account.id ? null : account.id,
                      )
                    }
                    aria-label={`Actions for ${account.name}`}
                    aria-expanded={openMenuId === account.id}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[#143D32] transition hover:bg-[#EAF4EC] active:bg-[#DCEDE0]"
                  >
                    <Icon name="more" size={21} />
                  </button>

                  {openMenuId === account.id && (
                    <div className="absolute right-0 top-11 z-50 w-40 overflow-hidden rounded-xl border border-[#DCE9DF] bg-white p-1.5 shadow-xl">
                      <Link
                        to={`/accounts/${account.id}/edit`}
                        onClick={() => setOpenMenuId(null)}
                        className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#143D32] transition hover:bg-[#EAF4EC]"
                      >
                        <Icon name="edit" size={16} />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setDeleteId(account.id);
                        }}
                        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-[#C64F4F] transition hover:bg-[#FFF0EF]"
                      >
                        <Icon name="delete" size={16} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Modal */}
      {showInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#DCE9DF] bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#143D32]">
                What is an account?
              </h2>

              <button
                type="button"
                onClick={() => setShowInfo(false)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#78857E] transition hover:bg-[#F2FAF2] hover:text-[#143D32]"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <p className="mb-3 text-sm leading-relaxed text-[#596A60]">
              An account is where your money is kept — bank, cash, UPI wallet,
              or credit card. Add accounts first so you can record income and
              expenses against them.
            </p>

            <p className="mb-5 text-sm text-[#596A60]">
              Examples: HDFC Bank, Cash, Paytm Wallet
            </p>

            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="w-full rounded-xl bg-[#143D32] py-2.5 text-sm font-semibold text-white transition hover:bg-[#205443]"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        open={deleteId !== null}
        title="Delete account?"
        message="This cannot be undone."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

export default Accounts;
