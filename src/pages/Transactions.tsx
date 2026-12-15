import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTransactions, deleteTransaction } from "../api/transactions";
import { getTransfers, deleteTransfer } from "../api/transfers";
import { getAccounts } from "../api/accounts";
import { useToastStore } from "../store/toastStore";
import ConfirmModal from "../components/ConfirmModal";

interface Transaction {
  id: number;
  type: "income" | "expense";
  amount: string | number;
  note?: string | null;
  transaction_date: string;
  account?: { id: number; name: string };
  category?: {
    id: number;
    name: string;
    type: string;
    color?: string | null;
  };
}

interface Transfer {
  id: number;
  amount: string | number;
  note?: string | null;
  transfer_date: string;
  from_account?: { id: number; name: string };
  to_account?: { id: number; name: string };
}

type Tab = "transactions" | "transfers";

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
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

function formatAmount(amount: string | number) {
  return Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getContrastText(bgColor?: string) {
  if (!bgColor) return "#FFFFFF";

  const hex = bgColor.replace("#", "");
  if (hex.length !== 6) return "#FFFFFF";

  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 160 ? "#143D32" : "#FFFFFF";
}

function getPageNumbers(current: number, last: number): (number | "...")[] {
  if (last <= 5) {
    return Array.from({ length: last }, (_, index) => index + 1);
  }

  if (current <= 2) {
    return [1, 2, 3, "...", last - 1, last];
  }

  if (current >= last - 2) {
    return [1, "...", last - 2, last - 1, last];
  }

  return [1, "...", current - 1, current, current + 1, "...", last];
}

function Transactions() {
  const [tab, setTab] = useState<Tab>("transactions");
  const [month, setMonth] = useState(currentMonth());
  const [page, setPage] = useState(1);

  const [meta, setMeta] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 12,
    total: 0,
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [accountsCount, setAccountsCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    type: Tab;
  } | null>(null);

  const [deleting, setDeleting] = useState(false);
  const showToast = useToastStore((state) => state.show);

  // Fetch account count once.
  useEffect(() => {
    let active = true;

    const loadAccounts = async () => {
      try {
        const response = await getAccounts();

        if (active) {
          setAccountsCount(response.data.data?.length || 0);
        }
      } catch {
        if (active) setAccountsCount(0);
      }
    };

    loadAccounts();

    return () => {
      active = false;
    };
  }, []);

  // Fetch the selected tab and page.
  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        setOpenMenuId(null);

        if (tab === "transactions") {
          const response = await getTransactions({
            month,
            page,
            per_page: 12,
          });

          if (!active) return;

          setTransactions(response.data.data || []);
          setMeta({
            current_page: response.data.meta?.current_page ?? page,
            last_page: response.data.meta?.last_page ?? 1,
            per_page: response.data.meta?.per_page ?? 12,
            total: response.data.meta?.total ?? 0,
          });
        } else {
          const response = await getTransfers({
            month,
            page,
            per_page: 12,
          });

          if (!active) return;

          setTransfers(response.data.data || []);
          setMeta({
            current_page: response.data.meta?.current_page ?? page,
            last_page: response.data.meta?.last_page ?? 1,
            per_page: response.data.meta?.per_page ?? 12,
            total: response.data.meta?.total ?? 0,
          });
        }
      } catch (err: any) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [tab, month, page]);

  // Close mobile action menus when clicking outside.
  useEffect(() => {
    if (openMenuId === null) return;

    const closeMenu = () => setOpenMenuId(null);

    document.addEventListener("click", closeMenu);

    return () => {
      document.removeEventListener("click", closeMenu);
    };
  }, [openMenuId]);

  const handleTabChange = (nextTab: Tab) => {
    setTab(nextTab);
    setPage(1);
    setOpenMenuId(null);
  };

  const handleMonthChange = (nextMonth: string) => {
    setMonth(nextMonth);
    setPage(1);
    setOpenMenuId(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      if (deleteTarget.type === "transactions") {
        await deleteTransaction(deleteTarget.id);
        showToast("Transaction deleted", "success");
      } else {
        await deleteTransfer(deleteTarget.id);
        showToast("Transfer deleted", "success");
      }

      setDeleteTarget(null);
      setOpenMenuId(null);

      const currentListLength =
        deleteTarget.type === "transactions"
          ? transactions.length
          : transfers.length;

      // Move back if the deleted item was the only item on this page.
      if (currentListLength === 1 && page > 1) {
        setPage((current) => Math.max(1, current - 1));
        return;
      }

      // Refresh the current page after deletion.
      if (deleteTarget.type === "transactions") {
        const response = await getTransactions({
          month,
          page,
          per_page: 12,
        });

        setTransactions(response.data.data || []);
        setMeta({
          current_page: response.data.meta?.current_page ?? page,
          last_page: response.data.meta?.last_page ?? 1,
          per_page: response.data.meta?.per_page ?? 12,
          total: response.data.meta?.total ?? 0,
        });
      } else {
        const response = await getTransfers({
          month,
          page,
          per_page: 12,
        });

        setTransfers(response.data.data || []);
        setMeta({
          current_page: response.data.meta?.current_page ?? page,
          last_page: response.data.meta?.last_page ?? 1,
          per_page: response.data.meta?.per_page ?? 12,
          total: response.data.meta?.total ?? 0,
        });
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to delete", "error");
    } finally {
      setDeleting(false);
    }
  };

  const listEmpty =
    tab === "transactions" ? transactions.length === 0 : transfers.length === 0;

  const firstRecord =
    meta.total === 0 ? 0 : (meta.current_page - 1) * meta.per_page + 1;

  const lastRecord = Math.min(meta.current_page * meta.per_page, meta.total);

  const pageNumbers = getPageNumbers(meta.current_page, meta.last_page);

  const addButtonClass =
    "inline-flex items-center justify-center gap-2 bg-[#143D32] hover:bg-[#1D5746] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full transition-colors shadow-sm";

  const renderCategoryIcon = (tx: Transaction) => {
    const bg =
      tx.category?.color || (tx.type === "income" ? "#143D32" : "#FDDDD9");

    return (
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
        style={{
          backgroundColor: bg,
          color: getContrastText(bg),
        }}
      >
        {(tx.category?.name || "T").charAt(0).toUpperCase()}
      </div>
    );
  };

  const renderAmount = (tx: Transaction) => (
    <span
      className={`font-bold whitespace-nowrap ${
        tx.type === "income" ? "text-[#25856A]" : "text-[#D96868]"
      }`}
    >
      {tx.type === "income" ? "+" : "-"}₹{formatAmount(tx.amount)}
    </span>
  );

  const renderMobileMenu = (id: number, editUrl: string) => (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label="More actions"
        onClick={(event) => {
          event.stopPropagation();
          setOpenMenuId(openMenuId === id ? null : id);
        }}
        className="w-8 h-8 rounded-full flex items-center justify-center text-[#143D32] hover:bg-[#EAF3EC]"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="12" cy="19" r="1.7" />
        </svg>
      </button>

      {openMenuId === id && (
        <div
          className="absolute right-0 bottom-9 z-[100] w-32 bg-white border border-[#E3EDE5] rounded-xl shadow-lg overflow-hidden"
          onClick={(event) => event.stopPropagation()}
        >
          <Link
            to={editUrl}
            onClick={() => setOpenMenuId(null)}
            className="block px-3 py-2.5 text-xs font-semibold text-[#143D32] hover:bg-[#F2FAF2]"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={() => {
              setOpenMenuId(null);
              setDeleteTarget({ id, type: tab });
            }}
            className="w-full text-left px-3 py-2.5 text-xs font-semibold text-[#D96868] hover:bg-rose-50"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-3 pb-36 sm:p-4 sm:pb-36 md:p-6 md:pb-36">
      {/* Page heading */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#143D32]">
            Activities
          </h1>

          <button
            type="button"
            onClick={() => setShowInfo(true)}
            aria-label="Information"
            className="w-5 h-5 shrink-0 rounded-full border border-[#B7DCC8] bg-white text-[#25856A] flex items-center justify-center text-[11px] font-bold"
          >
            i
          </button>
        </div>

        <Link
          to={
            tab === "transactions"
              ? "/transactions/create"
              : "/transfers/create"
          }
          className={addButtonClass}
        >
          <span className="text-base leading-none">+</span>
          {tab === "transactions" ? "Add Transaction" : "Add Transfer"}
        </Link>
      </div>

      <p className="text-xs sm:text-sm text-[#78857E] mb-4">
        Manage your income, expenses and transfers.
      </p>

      {/* Shared month selector */}
      <div className="bg-white border border-[#E1EDE4] rounded-xl p-3 mb-3 max-w-full sm:max-w-[280px]">
        <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#78857E] mb-1.5">
          Select month
        </label>

        <input
          type="month"
          value={month}
          onChange={(event) => handleMonthChange(event.target.value)}
          className="w-full bg-[#F2FAF2] border border-[#E1EDE4] rounded-lg px-3 py-2 text-sm font-semibold text-[#143D32] outline-none focus:border-[#25856A]"
        />
      </div>

      {/* Tabs */}

      {/* Full-width segmented tabs */}
      <div className="w-full grid grid-cols-2 gap-1 p-1 mb-4 rounded-xl bg-[#EAF3EC] border border-[#DDEBE0]">
        <button
          type="button"
          onClick={() => handleTabChange("transactions")}
          className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
            tab === "transactions"
              ? "bg-[#143D32] text-white shadow-sm"
              : "bg-transparent text-[#52675D] hover:bg-white/70"
          }`}
        >
          Transactions
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("transfers")}
          className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
            tab === "transfers"
              ? "bg-[#143D32] text-white shadow-sm"
              : "bg-transparent text-[#52675D] hover:bg-white/70"
          }`}
        >
          Transfers
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-[#C84D4D] rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#E1EDE4] rounded-2xl py-10 flex flex-col items-center justify-center">
          <div className="w-7 h-7 border-[3px] border-[#DDF3E8] border-t-[#25856A] rounded-full animate-spin" />
          <p className="mt-3 text-sm font-medium text-[#143D32]">
            Loading {tab}...
          </p>
        </div>
      ) : listEmpty ? (
        <div className="bg-white border border-[#E1EDE4] rounded-2xl p-5 sm:p-7">
          <p className="font-bold text-[#143D32] mb-1">
            {accountsCount === 0
              ? "No accounts yet"
              : tab === "transactions"
                ? "No transactions this month"
                : "No transfers this month"}
          </p>

          <p className="text-sm text-[#78857E] mb-4">
            {accountsCount === 0
              ? "Add an account first to start tracking your money."
              : tab === "transactions"
                ? "Your income and expenses for this month will appear here."
                : "Transfers between your accounts will appear here."}
          </p>

          <Link
            to={
              accountsCount === 0
                ? "/accounts/create"
                : tab === "transactions"
                  ? "/transactions/create"
                  : "/transfers/create"
            }
            className={addButtonClass}
          >
            <span className="text-base leading-none">+</span>
            {accountsCount === 0
              ? "Add Account"
              : tab === "transactions"
                ? "Add Transaction"
                : "Add Transfer"}
          </Link>
        </div>
      ) : tab === "transactions" ? (
        <>
          {/* Desktop transactions table */}
          <div className="hidden md:block bg-white border border-[#E3EDE5] rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(20,61,50,0.04)]">
            <div className="grid grid-cols-[minmax(0,1fr)_220px_170px_160px] items-center px-5 py-3 bg-[#EAF4EC] border-b border-[#EDF2ED] text-[11px] font-bold text-[#143D32]">
              <span>Transaction</span>
              <span>Account &amp; Date</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Actions</span>
            </div>

            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="grid grid-cols-[minmax(0,1fr)_220px_170px_160px] items-center px-5 py-3 border-b border-[#F0F3F0] last:border-b-0 hover:bg-[#FAFCFA] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {renderCategoryIcon(tx)}

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#18251F] truncate">
                      {tx.category?.name || "Category"}
                    </p>

                    <p className="text-xs text-[#78857E] mt-0.5 truncate">
                      {tx.note || "Transaction"}
                    </p>
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-[#52675D] truncate">
                    {tx.account?.name || "Account"}
                  </p>
                  <p className="text-[11px] text-[#9AA59E] mt-0.5">
                    {formatDate(tx.transaction_date)}
                  </p>
                </div>

                <div className="text-right text-sm">{renderAmount(tx)}</div>

                <div className="flex items-center justify-end gap-2">
                  <Link
                    to={`/transactions/${tx.id}/edit`}
                    className="px-3 py-1.5 rounded-full bg-[#EAF3EC] hover:bg-[#DDF3E8] text-[#143D32] text-xs font-semibold transition-colors"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        id: tx.id,
                        type: "transactions",
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-[#FFF0F0] hover:bg-[#FDE1E1] text-[#D64A4A] text-xs font-semibold transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile transactions cards */}
          <div className="md:hidden flex flex-col gap-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="bg-white border border-[#E6EEE7] rounded-xl px-3 py-3 flex items-center gap-2.5"
              >
                {renderCategoryIcon(tx)}

                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#18251F] truncate">
                    {tx.category?.name || "Category"}
                  </p>

                  <p className="text-[10px] text-[#78857E] mt-0.5 truncate">
                    {tx.account?.name || "Account"} ·{" "}
                    {formatDate(tx.transaction_date)}
                  </p>

                  {tx.note && (
                    <p className="text-[10px] text-[#9AA59E] mt-0.5 truncate">
                      {tx.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[11px]">{renderAmount(tx)}</span>

                  {renderMobileMenu(tx.id, `/transactions/${tx.id}/edit`)}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Desktop transfers list */}
          <div className="hidden md:block bg-white border border-[#E3EDE5] rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(20,61,50,0.04)]">
            <div className="grid grid-cols-[minmax(0,1fr)_180px_160px] items-center px-5 py-3 bg-[#EAF4EC] border-b border-[#EDF2ED] text-[11px] font-bold text-[#143D32]">
              <span>From / To</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Actions</span>
            </div>

            {transfers.map((tr) => (
              <div
                key={tr.id}
                className="grid grid-cols-[minmax(0,1fr)_180px_160px] items-center px-5 py-3 border-b border-[#F0F3F0] last:border-b-0 hover:bg-[#FAFCFA] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#18251F] truncate">
                    {tr.from_account?.name || "From"}{" "}
                    <span className="text-[#25856A] mx-1">→</span>
                    {tr.to_account?.name || "To"}
                  </p>

                  <p className="text-xs text-[#78857E] mt-1 truncate">
                    {formatDate(tr.transfer_date)}
                    {tr.note ? ` · ${tr.note}` : ""}
                  </p>
                </div>

                <div className="text-right text-sm font-bold text-[#143D32]">
                  ₹{formatAmount(tr.amount)}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Link
                    to={`/transfers/${tr.id}/edit`}
                    className="px-3 py-1.5 rounded-full bg-[#EAF3EC] hover:bg-[#DDF3E8] text-[#143D32] text-xs font-semibold transition-colors"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        id: tr.id,
                        type: "transfers",
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-[#FFF0F0] hover:bg-[#FDE1E1] text-[#D64A4A] text-xs font-semibold transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile transfers cards */}
          <div className="md:hidden flex flex-col gap-2">
            {transfers.map((tr) => (
              <div
                key={tr.id}
                className="bg-white border border-[#E6EEE7] rounded-xl px-3 py-3 flex items-center gap-2.5"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#18251F] truncate">
                    {tr.from_account?.name || "From"}{" "}
                    <span className="text-[#25856A]">→</span>{" "}
                    {tr.to_account?.name || "To"}
                  </p>

                  <p className="text-[10px] text-[#78857E] mt-1 truncate">
                    {formatDate(tr.transfer_date)}
                    {tr.note ? ` · ${tr.note}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[11px] font-bold text-[#143D32] whitespace-nowrap">
                    ₹{formatAmount(tr.amount)}
                  </span>

                  {renderMobileMenu(tr.id, `/transfers/${tr.id}/edit`)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Pagination and entry count - always visible after loading */}

      {/* Compact pagination */}
      {!loading && !error && (
        <div className="mt-3 mb-20 px-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            {/* Entry count */}
            <p className="text-[11px] text-[#78857E] whitespace-nowrap">
              Showing{" "}
              <span className="font-semibold text-[#143D32]">
                {firstRecord}–{lastRecord}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#143D32]">{meta.total}</span>{" "}
              entries
            </p>

            {/* Page controls */}
            {meta.last_page > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={meta.current_page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-[30px] h-[30px] rounded-lg border border-[#E1EDE4] bg-white flex items-center justify-center text-[#143D32] hover:bg-[#EAF3EC] disabled:opacity-35 disabled:cursor-not-allowed"
                >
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
                </button>

                {pageNumbers.map((item, index) =>
                  item === "..." ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="w-5 text-center text-xs text-[#78857E]"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      className={`w-[30px] h-[30px] rounded-lg text-xs font-semibold transition-colors ${
                        meta.current_page === item
                          ? "bg-[#143D32] text-white shadow-sm"
                          : "bg-white border border-[#E1EDE4] text-[#143D32] hover:bg-[#EAF3EC]"
                      }`}
                    >
                      {item}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={meta.current_page >= meta.last_page}
                  onClick={() =>
                    setPage((p) => Math.min(meta.last_page, p + 1))
                  }
                  className="w-[30px] h-[30px] rounded-lg border border-[#E1EDE4] bg-white flex items-center justify-center text-[#143D32] hover:bg-[#EAF3EC] disabled:opacity-35 disabled:cursor-not-allowed"
                >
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
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Information modal */}
      {showInfo && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/40"
          onClick={() => setShowInfo(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E1EDE4] p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="w-10 h-10 rounded-full bg-[#EAF3EC] text-[#25856A] flex items-center justify-center mb-3">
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
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
            </div>

            <h2 className="text-lg font-bold text-[#143D32] mb-2">
              {tab === "transactions"
                ? "What is a transaction?"
                : "What is a transfer?"}
            </h2>

            <p className="text-sm text-[#78857E] mb-5 leading-relaxed">
              {tab === "transactions"
                ? "A transaction is one money movement — income or expense. Example: paid ₹200 for food, or received salary."
                : "A transfer moves money between your own accounts. It is not income or expense."}
            </p>

            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="w-full bg-[#143D32] text-white text-sm font-semibold py-2.5 rounded-full hover:bg-[#1D5746]"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title={
          deleteTarget?.type === "transfers"
            ? "Delete transfer?"
            : "Delete transaction?"
        }
        message="This cannot be undone."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default Transactions;
