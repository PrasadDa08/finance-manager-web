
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
      const answer = res.data?.data?.answer ?? "No answer received.";

      setMessages((prev) => [
        ...prev,
        { role: "bot", text: String(answer) },
      ]);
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
      {/* Chat Panel */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-[min(100vw-2rem,22rem)] rounded-2xl border border-[#D5EADF] bg-white shadow-[0_12px_40px_rgba(20,61,50,0.16)] flex flex-col max-h-[80vh]">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#D5EADF] bg-[#143D32] rounded-t-2xl">
            <div>
              <p className="text-sm font-bold text-white">
                Money Chat
              </p>
              <p className="text-xs text-[#DDF3E8]">
                Quick answers from your data
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setShowQuestions(false);
              }}
              className="text-white/80 hover:text-white text-xl leading-none px-1"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[12rem] bg-[#F7F9F6]">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`text-sm px-3 py-2.5 rounded-2xl max-w-[90%] whitespace-pre-wrap ${
                  m.role === "user"
                    ? "ml-auto bg-[#25856A] text-white rounded-br-md"
                    : "mr-auto bg-white text-[#18251F] border border-[#E3ECE5] rounded-bl-md shadow-sm"
                }`}
              >
                {m.text}
              </div>
            ))}

            {loading && (
              <div className="mr-auto bg-white border border-[#E3ECE5] rounded-xl px-3 py-2 text-xs font-medium text-[#78857E]">
                Thinking...
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-[#E3ECE5] bg-white rounded-b-2xl">
            <button
              type="button"
              disabled={loading}
              onClick={() => setShowQuestions(true)}
              className="w-full py-3 rounded-xl bg-[#143D32] text-white text-sm font-semibold hover:bg-[#1C5948] transition disabled:opacity-50"
            >
              Ask a question
            </button>
          </div>

          {/* Questions Overlay */}
          {showQuestions && (
            <div className="absolute inset-0 z-10 flex flex-col rounded-2xl overflow-hidden">

              {/* Dim Background */}
              <button
                type="button"
                className="flex-1 bg-[#143D32]/35"
                aria-label="Close questions"
                onClick={() => setShowQuestions(false)}
              />

              {/* Question Sheet */}
              <div className="bg-white border-t border-[#D5EADF] rounded-t-2xl p-4 shadow-lg max-h-[70%] overflow-y-auto">

                <div className="flex justify-center mb-3">
                  <div className="w-10 h-1 rounded-full bg-[#D5EADF]" />
                </div>

                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-bold text-[#143D32]">
                    Choose a question
                  </p>

                  <button
                    type="button"
                    className="text-xs font-semibold text-[#78857E] hover:text-[#143D32]"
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
                      className="text-xs font-medium px-3 py-2 rounded-full border border-[#D5EADF] text-[#143D32] bg-[#F1F8F3] hover:bg-[#DDF3E8] hover:border-[#25856A] transition disabled:opacity-50"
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

      {/* Floating Chat Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-20 right-4 z-40 h-12 w-12 rounded-full bg-[#143D32] text-white shadow-[0_5px_16px_rgba(20,61,50,0.28)] hover:bg-[#25856A] transition flex items-center justify-center"
        aria-label="Open money chat"
      >
        {open ? (
          <span className="text-2xl leading-none">×</span>
        ) : (
          <ChatIcon />
        )}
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
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
    </svg>
  );
}

export default InsightChatFab;
