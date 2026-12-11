
import { useState } from "react";
import { useToastStore } from "../store/toastStore";
import { sendFeedback } from "../api/feedback";

function FeedbackModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const showToast = useToastStore((s) => s.show);

  const [type, setType] = useState<"feedback" | "bug" | "suggestion">(
    "feedback",
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (message.trim().length < 5) {
      setError("Please write at least 5 characters");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await sendFeedback({
        type,
        message: message.trim(),
        page: window.location.pathname,
      });

      showToast("Thanks for your feedback", "success");
      setMessage("");
      setType("feedback");
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send feedback");
    } finally {
      setLoading(false);
    }
  };

  const feedbackTypes = [
    {
      value: "feedback" as const,
      label: "Feedback",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
        </svg>
      ),
    },
    {
      value: "suggestion" as const,
      label: "Suggestion",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.1 14a7 7 0 1 0-6.2 0c.6.4 1.1 1.1 1.1 2h4c0-.9.5-1.6 1.1-2z" />
        </svg>
      ),
    },
    {
      value: "bug" as const,
      label: "Bug",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m8 2 1.9 2" />
          <path d="m14 2-1.9 2" />
          <path d="M9 7h6" />
          <path d="M12 22v-6" />
          <path d="M5 12h14" />
          <path d="M6 16H4" />
          <path d="M20 16h-2" />
          <path d="M6 8H4" />
          <path d="M20 8h-2" />
          <rect x="7" y="4" width="10" height="17" rx="5" />
        </svg>
      ),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E3EEE6] bg-white p-4 sm:p-5 shadow-2xl shadow-black/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E8] text-[#25856A]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
              </svg>
            </div>

            <div>
              <h2 className="text-base font-bold text-[#143D32]">
                Send feedback
              </h2>
              <p className="mt-0.5 text-xs text-[#78857E]">
                Help us improve Finance Manager
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F2FAF2] text-xl leading-none text-[#52645B] transition-colors hover:bg-[#E7F2EB]"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <p className="mb-4 text-sm leading-relaxed text-[#52645B]">
          Share a suggestion, report a bug, or leave general feedback.
        </p>

        <div className="mb-4 border-t border-[#E8F0EA]" />

        {/* Error */}
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#FFD6D6] bg-[#FFF0F0] p-3 text-sm text-[#D91520]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4" />
              <path d="M12 16h.01" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Feedback type */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#143D32]">
              Feedback type
            </label>

            <div className="grid grid-cols-3 gap-2">
              {feedbackTypes.map((item) => {
                const selected = type === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setType(item.value)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold transition-colors ${
                      selected
                        ? "border-[#25856A] bg-[#E5F5EC] text-[#25856A]"
                        : "border-[#E3EEE6] bg-[#FAFDFA] text-[#78857E] hover:bg-[#F2FAF2]"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor="feedback-message"
              className="mb-2 block text-sm font-semibold text-[#143D32]"
            >
              Message
            </label>

            <textarea
              id="feedback-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="What should we improve?"
              className="w-full resize-none rounded-xl border border-[#DCEAE0] bg-[#F2FAF2] px-3 py-3 text-sm text-[#18251F] placeholder:text-[#9AA69F] outline-none transition focus:border-[#25856A] focus:ring-2 focus:ring-[#25856A]/15"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25856A] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D7058] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <svg
                  className="h-4 w-4 animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className="opacity-90"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V1C5.925 1 1 5.925 1 12h3z"
                  />
                </svg>
                Sending...
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
                Submit feedback
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default FeedbackModal;
