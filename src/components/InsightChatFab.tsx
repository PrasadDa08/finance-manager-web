import { useState } from "react";
import { askInsight } from "../api/insights";

const QUESTIONS = [
  { id: "summary", label: "How did I do this month?" },
  { id: "top_category", label: "Where did I spend the most?" },
  { id: "net", label: "How much did I save?" },
  { id: "overspend", label: "Did I spend more than I earned?" },
  { id: "biggest_day", label: "What was my highest spend day?" },
  { id: "vs_last", label: "Better or worse than last month?" },
  { id: "summary_last", label: "How did I do last month?" },
];

type Msg = { role: "user" | "bot"; text: string };

function InsightChatFab() {
  const [open, setOpen] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "bot",
      text: "Pick a question about this month (or last month).",
    },
  ]);

  const ask = async (id: string, label: string) => {
    if (loading) return;
    setShowQuestions(false);
    setMessages((prev) => [...prev, { role: "user", text: label }]);
    setLoading(true);

    try {
      const res = await askInsight(id);
      // adjust if your API shape is res.data.data.answer etc.
      const answer = res.data?.data?.answer ?? "No answer received.";

      setMessages((prev) => [...prev, { role: "bot", text: String(answer) }]);
    } catch (err: any) {
      const msg =
        err.response?.data?.message || "Something went wrong. Try again.";
      setMessages((prev) => [...prev, { role: "bot", text: msg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Panel */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-[min(100vw-2rem,22rem)] rounded-2xl border border-[#99F6E4] bg-white shadow-xl flex flex-col max-h-[80vh]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#CCFBF1] bg-[#F0FDFA] rounded-t-2xl">
            <div>
              <p className="text-sm font-semibold text-[#134E4A]">Money chat</p>
              <p className="text-xs text-[#5B7A76]">
                Quick answers from your data
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setShowQuestions(false);
              }}
              className="text-[#5B7A76] hover:text-[#134E4A] text-lg leading-none px-1"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[12rem]">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`text-sm px-3 py-2 rounded-xl max-w-[90%] ${
                  m.role === "user"
                    ? "ml-auto bg-[#7C3AED] text-white"
                    : "mr-auto bg-[#F0FDFA] text-[#134E4A] border border-[#CCFBF1]"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <p className="text-xs text-[#5B7A76]">Thinking…</p>}
          </div>

          <div className="p-3 border-t border-[#CCFBF1]">
            <button
              type="button"
              disabled={loading}
              onClick={() => setShowQuestions(true)}
              className="w-full py-2.5 rounded-xl bg-[#7C3AED] text-white text-sm font-medium hover:bg-[#6D28D9] disabled:opacity-50"
            >
              Ask a question
            </button>
          </div>

          {/* drop-up overlay inside panel */}
          {showQuestions && (
            <div className="absolute inset-0 z-10 flex flex-col">
              {/* dim area — tap to close drop-up */}
              <button
                type="button"
                className="flex-1 bg-black/20 rounded-t-2xl"
                aria-label="Close questions"
                onClick={() => setShowQuestions(false)}
              />
              <div className="bg-white border-t border-[#99F6E4] rounded-2xl p-3 shadow-lg max-h-[70%] overflow-y-auto">
                {/* drag hint */}
                <div className="flex justify-center mb-2 rounded-2xl">
                  <div className="w-10 h-1 rounded-full bg-[#CCFBF1]" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-[#134E4A]">
                    Choose a question
                  </p>
                  <button
                    type="button"
                    className="text-xs text-[#5B7A76]"
                    onClick={() => setShowQuestions(false)}
                  >
                    Close
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUESTIONS.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      disabled={loading}
                      onClick={() => ask(q.id, q.label)}
                      className="text-xs px-2.5 py-1.5 rounded-full border border-[#99F6E4] text-[#134E4A] bg-[#F0FDFA] hover:bg-[#CCFBF1] disabled:opacity-50"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FAB */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-20 right-4 z-40 h-12 w-12 rounded-full bg-[#7C3AED] text-white shadow-lg hover:bg-[#6D28D9] flex items-center justify-center"
        aria-label="Open money chat"
      >
        {open ? <span className="text-xl leading-none">×</span> : <ChatIcon />}
      </button>
    </>
  );
}

function ChatIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
    </svg>
  );
}

export default InsightChatFab;
