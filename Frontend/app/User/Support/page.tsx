"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bot, Headset, Send } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

type Msg = { id: number; from: "bot" | "user"; text: string };

// DEMO ONLY: the bot picks a canned reply by keyword. Nothing is sent to a server.
// Replace botReply() with a call to your backend / AI when the real chat is built.
const RULES: { test: RegExp; reply: string }[] = [
    {
        test: /\b(agent|human|person|representative|someone)\b/,
        reply: "Live agent chat is coming soon. For now, tell me what's wrong and I'll do my best to help.",
    },
    {
        test: /debit|deduct|refund|money (is )?(gone|missing)|charged/,
        reply: "I'm sorry about that. Open Transactions and check the status of the order. If it failed, the money goes back to your wallet automatically. If it shows successful but you didn't receive it, or you weren't refunded, keep the transaction reference handy for an agent.",
    },
    {
        test: /pend|stuck|processing|not (yet )?(received|delivered)|didn'?t (get|receive)|delay/,
        reply: "Most orders confirm within a few minutes, so please don't buy again. Pending orders are re-checked automatically, and a failed order is refunded to your wallet. If it's still pending after 30 minutes, keep the transaction reference handy for an agent.",
    },
    {
        test: /\bpin\b/,
        reply: "On the screen where you enter your PIN to pay, tap Forgot PIN and follow the steps to set a new one.",
    },
    {
        test: /fund|deposit|top ?up|add money|wallet/,
        reply: "Tap Fund wallet on your dashboard and follow the steps. Your balance updates as soon as the payment is confirmed.",
    },
    {
        test: /card|visa|mastercard|dollar|usd/,
        reply: "You can create a virtual card from the card banner on your dashboard. The one-time fee shown there is $6.",
    },
    {
        test: /data|airtime|bundle|mtn|glo|airtel|9mobile/,
        reply: "To buy data, open Mobile Data, choose your network, enter the phone number and pick a plan. You'll confirm with your PIN.",
    },
    {
        test: /\b(thanks|thank you|thx)\b/,
        reply: "You're welcome! Is there anything else I can help with?",
    },
    {
        test: /\b(hi|hello|hey|good (morning|afternoon|evening))\b/,
        reply: "Hi! I'm the Sollnis assistant. What can I help you with today?",
    },
];

const FALLBACK =
    "I'm not sure about that one yet. Try one of the quick questions below, or tap Chat with an agent (coming soon).";

const botReply = (text: string) => {
    const t = text.toLowerCase();
    return RULES.find((r) => r.test.test(t))?.reply ?? FALLBACK;
};

const QUICK = [
    "My data is pending",
    "I was debited, no value",
    "I forgot my PIN",
    "How do I fund my wallet?",
    "Virtual card",
];

const GREETING: Msg = {
    id: 1,
    from: "bot",
    text: "Hi! I'm the Sollnis assistant. Ask me about payments, your wallet, your PIN or your card.",
};

function Typing() {
    return (
        <div className="flex items-end gap-2">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#F67237]/15 text-[#F67237]">
                <Bot size={15} />
            </span>
            <div
                className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-[#4F3427] bg-[#2A1811] px-4 py-3"
                role="status"
                aria-label="Assistant is typing"
            >
                {[0, 1, 2].map((i) => (
                    <span
                        key={i}
                        className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C9A892] motion-reduce:animate-none"
                        style={{ animationDelay: `${i * 180}ms` }}
                    />
                ))}
            </div>
        </div>
    );
}

export default function SupportChat() {
    const router = useRouter();
    const [messages, setMessages] = useState<Msg[]>([GREETING]);
    const [draft, setDraft] = useState("");
    const [typing, setTyping] = useState(false);
    const nextId = useRef(2);
    const endRef = useRef<HTMLDivElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // keep the newest message in view
    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
    }, [messages, typing]);

    useEffect(() => () => {
        if (timer.current) clearTimeout(timer.current);
    }, []);

    const send = (raw: string) => {
        const text = raw.trim();
        if (!text || typing) return;

        setMessages((m) => [...m, { id: nextId.current++, from: "user", text }]);
        setDraft("");
        setTyping(true);

        timer.current = setTimeout(() => {
            setMessages((m) => [...m, { id: nextId.current++, from: "bot", text: botReply(text) }]);
            setTyping(false);
        }, 900);
    };

    return (
        <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-[#130A07] text-[#fbf3ec]">
            <div className="pointer-events-none absolute -left-16 -top-36 h-[420px] w-[130%] rounded-full bg-[#4A2412] opacity-[.55] blur-[90px]" />
            <div className="pointer-events-none absolute -right-20 top-32 h-[220px] w-[220px] rounded-full bg-[#F67237] opacity-20 blur-[80px]" />

            {/* header */}
            <header className="relative z-10 border-b border-white/[0.08] bg-[#130A07]/80 backdrop-blur">
                <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3 sm:px-6">
                    <button
                        onClick={() => router.push("/UserDashboard")}
                        aria-label="Back to dashboard"
                        className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.06] text-[#d8c3b6] transition hover:text-white"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <span className="relative flex h-10 w-10 flex-none items-center justify-center rounded-full bg-gradient-to-b from-[#F67237] to-[#DA5B24] text-[#130A07]">
                        <Bot size={20} />
                        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#130A07] bg-emerald-400" aria-hidden />
                    </span>
                    <div className="min-w-0">
                        <h1 className="truncate font-serif text-base font-semibold italic">Customer care</h1>
                        <p className="text-xs text-[#C9A892]">Automated assistant (demo)</p>
                    </div>
                </div>
            </header>

            {/* messages */}
            <div className="relative z-10 flex-1 overflow-y-auto">
                <div
                    role="log"
                    aria-live="polite"
                    aria-label="Chat messages"
                    className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-5 sm:px-6"
                >
                    {messages.map((m) =>
                        m.from === "user" ? (
                            <div key={m.id} className="flex justify-end">
                                <p className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] px-4 py-2.5 text-sm font-medium text-[#1a0d05]">
                                    {m.text}
                                </p>
                            </div>
                        ) : (
                            <div key={m.id} className="flex items-end gap-2">
                                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#F67237]/15 text-[#F67237]">
                                    <Bot size={15} />
                                </span>
                                <p className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-[#4F3427] bg-[#2A1811] px-4 py-2.5 text-sm leading-relaxed text-[#fbf3ec]">
                                    {m.text}
                                </p>
                            </div>
                        )
                    )}
                    {typing && <Typing />}
                    <div ref={endRef} />
                </div>
            </div>

            {/* composer */}
            <footer className="relative z-10 border-t border-white/[0.08] bg-[#130A07]/90 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
                <div className="mx-auto w-full max-w-2xl px-4 pt-3 sm:px-6">
                    {/* quick questions */}
                    <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
                        {QUICK.map((q) => (
                            <button
                                key={q}
                                onClick={() => send(q)}
                                disabled={typing}
                                className="whitespace-nowrap rounded-full border border-[#4F3427] bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-[#d8c3b6] transition hover:border-[#F67237] disabled:opacity-50"
                            >
                                {q}
                            </button>
                        ))}
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            send(draft);
                        }}
                        className="flex items-center gap-2"
                    >
                        <label htmlFor="chat-input" className="sr-only">
                            Type your message
                        </label>
                        <input
                            id="chat-input"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            maxLength={300}
                            autoComplete="off"
                            placeholder="Type your message"
                            className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-[#fbf3ec] outline-none placeholder:text-[#8f7768] focus:border-[#F67237] focus:ring-2 focus:ring-[#F67237]/30"
                        />
                        <button
                            type="submit"
                            disabled={!draft.trim() || typing}
                            aria-label="Send message"
                            className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] text-[#1a0d05] shadow-lg shadow-orange-900/40 disabled:opacity-40"
                        >
                            <Send size={17} />
                        </button>
                    </form>

                    {/* human agent: not available yet */}
                    <button
                        type="button"
                        onClick={() => toast("Chatting with an agent is coming soon.")}
                        className="mx-auto mt-3 mb-15 flex items-center gap-1.5 text-xs font-semibold text-[#F67237] hover:text-[#ff9a5c]"
                    >
                        <Headset size={14} />
                        Chat with an agent
                    </button>
                </div>
            </footer>

            <Toaster position="top-center" reverseOrder={true} />
        </div>
    );
}