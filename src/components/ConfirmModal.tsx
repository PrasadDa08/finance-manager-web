
function ConfirmModal({
  open,
  title,
  message,
  confirmText = "Delete",
  cancelText = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-[#E3EEE6] bg-white p-5 shadow-2xl shadow-black/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon and title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F0]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F5222D"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="m19 6-1 14H6L5 6" />
              <path d="M10 11v5" />
              <path d="M14 11v5" />
            </svg>
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#143D32]">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-[#78857E]">
              Please confirm this action
            </p>
          </div>
        </div>

        {/* Message */}
        <p className="mb-5 text-sm leading-relaxed text-[#52645B]">
          {message}
        </p>

        <div className="mb-4 border-t border-[#E8F0EA]" />

        {/* Actions */}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] px-4 py-2.5 text-sm font-semibold text-[#143D32] transition-colors hover:bg-[#E7F2EB] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 rounded-xl bg-[#F5222D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D91520] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Please wait..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
