import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTransactions, deleteTransaction } from "../api/transactions";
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

function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accountsCount, setAccountsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const showToast = useToastStore((s) => s.show);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const [txRes, accRes] = await Promise.all([
          getTransactions(),
          getAccounts(),
        ]);

        setTransactions(txRes.data.data || []);
        setAccountsCount(accRes.data.data?.length || 0);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load transactions");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    const close = () => setOpenMenuId(null);

    if (openMenuId !== null) {
      document.addEventListener("click", close);
      return () => document.removeEventListener("click", close);
    }
  }, [openMenuId]);

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleting(true);

      await deleteTransaction(deleteId);

      setTransactions((prev) => prev.filter((t) => t.id !== deleteId));

      showToast("Transaction deleted", "success");
      setDeleteId(null);
      setOpenMenuId(null);
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to delete", "error");
    } finally {
      setDeleting(false);
    }
  };

  const addButtonClass =
    "inline-flex items-center gap-1.5 bg-[#143D32] hover:bg-[#1D5746] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition-colors";

  const renderCategoryIcon = (tx: Transaction) => {
    const bg =
      tx.category?.color || (tx.type === "income" ? "#143D32" : "#FDDDD9");

    return (
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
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
        tx.type === "income" ? "text-[#143D32]" : "text-[#D96868]"
      }`}
    >
      {tx.type === "income" ? "+" : "-"}₹{Number(tx.amount).toFixed(2)}
    </span>
  );

  const renderActions = (tx: Transaction) => (
    <div className="flex items-center justify-end gap-1.5">
      <Link
        to={`/transactions/${tx.id}/edit`}
        className="inline-flex items-center gap-1 rounded-full bg-[#EAF3EC] hover:bg-[#DDF3E8] text-[#52675D] px-2.5 py-1 text-[10px] font-semibold transition-colors"
      >
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </svg>
        Edit
      </Link>

      <button
        type="button"
        onClick={() => setDeleteId(tx.id)}
        className="inline-flex items-center gap-1 rounded-full bg-[#FDE8E7] hover:bg-[#FBD8D6] text-[#C84D4D] px-2.5 py-1 text-[10px] font-semibold transition-colors"
      >
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m19 6-1 14H6L5 6" />
        </svg>
        Delete
      </button>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F2FAF2] p-3 sm:p-4 md:p-6">
      {/* Page heading */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-[#18251F]">
            Transactions
          </h1>

          <button
            type="button"
            onClick={() => setShowInfo(true)}
            className="w-5 h-5 rounded-full border border-[#B7DCC8] bg-white text-[#25856A] flex items-center justify-center text-[11px] font-bold"
            aria-label="Transaction information"
          >
            i
          </button>
        </div>

        <Link to="/transactions/create" className={addButtonClass}>
          <span className="text-base leading-none">+</span>
          Add
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-[#C84D4D] rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <p className="text-sm text-[#78857E] py-4">Loading transactions...</p>
      ) : transactions.length === 0 ? (
        /* Empty state */
        <div className="bg-white border border-[#E1EDE4] rounded-2xl p-5">
          <p className="font-semibold text-[#143D32] mb-1">
            {accountsCount === 0 ? "No accounts yet" : "No transactions yet"}
          </p>

          <p className="text-sm text-[#78857E] mb-4">
            {accountsCount === 0
              ? "Add an account first, then record income or expense."
              : "Add your first income or expense transaction."}
          </p>

          <Link
            to={
              accountsCount === 0 ? "/accounts/create" : "/transactions/create"
            }
            className={addButtonClass}
          >
            + {accountsCount === 0 ? "Add account" : "Add transaction"}
          </Link>
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="hidden md:block bg-white border border-[#E3EDE5] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(20,61,50,0.04)]">
            {/* Table header */}
            <div className="grid grid-cols-[minmax(0,1fr)_170px_150px] items-center px-5 py-3 bg-[#F8FBF8] border-b border-[#EDF2ED] text-[11px] font-semibold text-[#78857E]">
              <span>Transaction &amp; Account</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Actions</span>
            </div>

            {/* Table rows */}
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="grid grid-cols-[minmax(0,1fr)_170px_150px] items-center px-5 py-2.5 border-b border-[#F0F3F0] last:border-b-0 hover:bg-[#FAFCFA] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {renderCategoryIcon(tx)}

                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#18251F] truncate">
                      {tx.category?.name || "Category"}
                    </p>

                    <p className="text-[10px] text-[#78857E] mt-0.5 truncate">
                      {tx.account?.name || "Account"} ·{" "}
                      {formatDate(tx.transaction_date)}
                    </p>

                    {tx.note && (
                      <p className="text-[10px] text-[#9AA59E] truncate mt-0.5">
                        {tx.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right text-xs">{renderAmount(tx)}</div>

                <div>{renderActions(tx)}</div>
              </div>
            ))}
          </div>

          {/* MOBILE TRANSACTION CARDS */}
          <div className="md:hidden flex flex-col gap-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="relative bg-white border border-[#E6EEE7] rounded-xl px-2.5 py-2.5 flex items-center gap-2.5"
              >
                {renderCategoryIcon(tx)}

                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[#18251F] truncate">
                    {tx.category?.name || "Category"}
                  </p>

                  <p className="text-[9px] text-[#78857E] mt-0.5 truncate">
                    {tx.account?.name || "Account"} ·{" "}
                    {formatDate(tx.transaction_date)}
                  </p>

                  {tx.note && (
                    <p className="text-[9px] text-[#9AA59E] mt-0.5 truncate">
                      {tx.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[11px] sm:text-xs">
                    {renderAmount(tx)}
                  </span>

                  {/* Three-dot menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === tx.id ? null : tx.id);
                      }}
                      className="p-1.5 rounded-full text-[#143D32] hover:bg-[#EAF3EC]"
                      aria-label="More options"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <circle cx="12" cy="5" r="1.7" />
                        <circle cx="12" cy="12" r="1.7" />
                        <circle cx="12" cy="19" r="1.7" />
                      </svg>
                    </button>

                    {openMenuId === tx.id && (
                      <div
                        className="absolute right-0 top-8 z-[100] w-32 bg-white border border-[#E3EDE5] rounded-xl shadow-lg overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link
                          to={`/transactions/${tx.id}/edit`}
                          onClick={() => setOpenMenuId(null)}
                          className="flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-[#143D32] hover:bg-[#F2FAF2]"
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                          </svg>
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setDeleteId(tx.id);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-xs font-medium text-[#D96868] hover:bg-rose-50"
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="m19 6-1 14H6L5 6" />
                          </svg>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Information modal */}
      {showInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E1EDE4] p-5 shadow-xl">
            <h2 className="text-lg font-bold text-[#143D32] mb-2">
              What is a transaction?
            </h2>

            <p className="text-sm text-[#78857E] mb-5 leading-relaxed">
              A transaction is one money movement — income or expense. Example:
              paid ₹200 for food from your bank account, or received salary.
            </p>

            <button
              onClick={() => setShowInfo(false)}
              className="w-full bg-[#143D32] text-white text-sm font-semibold py-2.5 rounded-full hover:bg-[#1D5746]"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmModal
        open={deleteId !== null}
        title="Delete transaction?"
        message="This cannot be undone."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

export default Transactions;
