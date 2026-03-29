import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, X } from "lucide-react";
import { useReceiptStore } from "../../store/receiptStore";
import { formatCurrency } from "../../utils/dateUtils";
import { clsx } from "clsx";

const SYSTEM_PROMPT = (receipts) => `You are a smart financial assistant for Smart Receipt Vault. 
You help users analyze their purchase history, warranties, and spending patterns.

Here is the user's complete receipt data:
${JSON.stringify(receipts, null, 2)}

Answer questions concisely and helpfully. Format currency as ₹. 
When listing items, use short bullet points. Be friendly and insightful.
If asked for spending analysis, calculate from the data above.
Always respond in under 150 words unless a detailed breakdown is needed.`;

export default function AIChat({ onClose }) {
  const { receipts } = useReceiptStore();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hi! I'm your Receipt Vault AI. I can see **${receipts.length} receipts** worth **${formatCurrency(receipts.reduce((s, r) => s + (r.price || 0), 0))}** in your vault.\n\nAsk me anything — spending summaries, warranty checks, or category breakdowns!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT(receipts),
          messages: apiMessages,
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't process that.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "⚠️ Error connecting to AI. Check your API key in .env" }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "What's my total spending this year?",
    "Which warranties expire this month?",
    "What's my most expensive purchase?",
    "Summarize spending by category",
  ];

  return (
    <div className="flex flex-col h-full bg-vault-surface border-vault rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-vault-border bg-vault-card">
        <div className="w-8 h-8 rounded-xl bg-vault-accent/20 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-vault-accent" />
        </div>
        <div>
          <p className="font-display font-bold text-vault-text text-sm">Vault AI Assistant</p>
          <p className="text-xs text-vault-green flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-vault-green inline-block" /> Online
          </p>
        </div>
        {onClose && (
          <button onClick={onClose} className="ml-auto text-vault-muted hover:text-vault-text">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={clsx("flex gap-2.5", m.role === "user" ? "flex-row-reverse" : "")}>
            <div className={clsx("w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0",
              m.role === "user" ? "bg-vault-accent" : "bg-vault-card border-vault")}>
              {m.role === "user"
                ? <User className="w-3.5 h-3.5 text-white" />
                : <Bot className="w-3.5 h-3.5 text-vault-accent" />}
            </div>
            <div className={clsx("max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
              m.role === "user"
                ? "bg-vault-accent text-white rounded-tr-sm"
                : "bg-vault-card border-vault text-vault-text rounded-tl-sm")}>
              {m.content.split("\n").map((line, j) => (
                <p key={j} className={line.startsWith("•") || line.startsWith("-") ? "ml-2" : ""}>
                  {line.replace(/\*\*(.*?)\*\*/g, (_, t) => t)}
                </p>
              ))}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-full bg-vault-card border-vault flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-vault-accent" />
            </div>
            <div className="bg-vault-card border-vault rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="w-1.5 h-1.5 bg-vault-accent rounded-full animate-pulse2"
                    style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button key={s} onClick={() => setInput(s)}
              className="text-xs bg-vault-card border-vault text-vault-subtext hover:text-vault-accent hover:border-vault-accent/30 px-2.5 py-1 rounded-full transition-all">
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-vault-border flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about your receipts..."
          className="flex-1 bg-vault-card border-vault rounded-xl px-4 py-2.5 text-sm text-vault-text placeholder:text-vault-muted focus:outline-none focus:border-vault-accent"
        />
        <button onClick={send} disabled={!input.trim() || loading}
          className="w-10 h-10 rounded-xl bg-vault-accent hover:bg-vault-accentHover disabled:opacity-40 flex items-center justify-center transition-all">
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}