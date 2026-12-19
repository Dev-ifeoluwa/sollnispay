"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BellOff, CheckCheck, CreditCard, RotateCcw, ShieldCheck, Smartphone, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Kind = "TRANSACTION" | "ACCOUNT" | "OFFER";
type Filter = "All" | "Transactions" | "Account" | "Offers";

const FILTERS: Filter[] = ["All", "Transactions", "Account", "Offers"];
const KIND_OF: Record<Exclude<Filter, "All">, Kind> = {
    Transactions: "TRANSACTION",
    Account: "ACCOUNT",
    Offers: "OFFER",
};

type Notice = {
    id: number;
    kind: Kind;
    icon: LucideIcon;
    title: string;
    body: string;
    minutesAgo: number;
    read: boolean;
};

// DEMO DATA. Replace with a GET /notifications call when the backend has one.
const DEMO: Notice[] = [
    {
        id: 1,
        kind: "TRANSACTION",
        icon: Smartphone,
        title: "Data purchase successful",
        body: "Your 1GB MTN data plan was sent to 0803•••4521.",
        minutesAgo: 12,
        read: false,
    },
    {
        id: 2,
        kind: "TRANSACTION",
        icon: Wallet,
        title: "Wallet funded",
        body: "₦5,000.00 has been added to your wallet.",
        minutesAgo: 95,
        read: false,
    },
    {
        id: 3,
        kind: "TRANSACTION",
        icon: RotateCcw,
        title: "Order refunded",
        body: "Your ₦1,200.00 data order did not go through, so the money is back in your wallet.",
        minutesAgo: 340,
        read: true,
    },
    {
        id: 4,
        kind: "ACCOUNT",
        icon: ShieldCheck,
        title: "New sign-in to your account",
        body: "If this wasn't you, change your password and PIN straight away.",
        minutesAgo: 1500,
        read: false,
    },
    {
        id: 5,
        kind: "OFFER",
        icon: CreditCard,
        title: "Your virtual card is waiting",
        body: "Create a card in minutes and pay online.",
        minutesAgo: 2900,
        read: true,
    },
    {
        id: 6,
        kind: "ACCOUNT",
        icon: ShieldCheck,
        title: "Welcome to Sollnis Pay",
        body: "Your account is ready. Fund your wallet to start paying bills.",
        minutesAgo: 4400,
        read: true,
    },
];

const TINT: Record<Kind, string> = {
    TRANSACTION: "bg-[#F67237]/15 text-[#F67237]",
    ACCOUNT: "bg-[#F4B860]/15 text-[#F4B860]",
    OFFER: "bg-white/10 text-[#d8c3b6]",
};

function ago(min: number) {
    if (min < 1) return "Just now";
    if (min < 60) return `${min} min ago`;
    const h = Math.floor(min / 60);
    if (h < 24) return `${h} hr${h === 1 ? "" : "s"} ago`;
    const d = Math.floor(h / 24);
    return d === 1 ? "Yesterday" : `${d} days ago`;
}

function NoticeRow({ n, onOpen }: { n: Notice; onOpen: (id: number) => void }) {
    const Icon = n.icon;
    return (
        <li>
            <button
                onClick={() => onOpen(n.id)}
                className="flex w-full items-start gap-3 px-1 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F67237] rounded-xl"
            >
                <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-full ${TINT[n.kind]}`}>
                    <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                        <span className={`text-sm ${n.read ? "font-medium text-[#d8c3b6]" : "font-semibold text-[#fbf3ec]"}`}>
                            {n.title}
                        </span>
                        {!n.read && (
                            <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-[#F67237]">
                                <span className="sr-only">Unread</span>
                            </span>
                        )}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-[#C9A892]">{n.body}</span>
                    <span className="mt-1 block text-[11px] text-[#8f7768]">{ago(n.minutesAgo)}</span>
                </span>
            </button>
        </li>
    );
}

function Group({ title, items, onOpen }: { title: string; items: Notice[]; onOpen: (id: number) => void }) {
    if (items.length === 0) return null;
    return (
        <section className="rounded-3xl border border-[#4F3427] bg-[#2A1811] px-4 pb-1 pt-4">
            <h2 className="font-serif text-[15px] font-semibold italic text-[#fbf3ec]">{title}</h2>
            <ul className="mt-1 divide-y divide-white/[0.06]">
                {items.map((n) => (
                    <NoticeRow key={n.id} n={n} onOpen={onOpen} />
                ))}
            </ul>
        </section>
    );
}

export default function NotificationsPage() {
    const router = useRouter();
    const [items, setItems] = useState<Notice[]>(DEMO);
    const [filter, setFilter] = useState<Filter>("All");

    const unread = items.filter((n) => !n.read).length;

    const shown = useMemo(
        () => items.filter((n) => filter === "All" || n.kind === KIND_OF[filter]),
        [items, filter]
    );
    const today = shown.filter((n) => n.minutesAgo < 1440);
    const earlier = shown.filter((n) => n.minutesAgo >= 1440);

    const open = (id: number) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    const markAll = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#130A07] pb-24 text-[#fbf3ec]">
            <div className="pointer-events-none absolute -left-16 -top-36 h-[420px] w-[130%] rounded-full bg-[#4A2412] opacity-[.55] blur-[90px]" />
            <div className="pointer-events-none absolute -right-20 top-32 h-[220px] w-[220px] rounded-full bg-[#F67237] opacity-20 blur-[80px]" />

            <div className="relative z-10 mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
                {/* top bar */}
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.push("/UserDashboard")}
                            aria-label="Back to dashboard"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.06] text-[#d8c3b6] transition hover:text-white"
                        >
                            <ArrowLeft size={16} />
                        </button>
                        <h1 className="font-serif text-lg font-semibold italic text-[#fbf3ec] sm:text-xl">
                            Notifications
                            {unread > 0 && (
                                <span className="ml-2 rounded-full bg-[#F67237] px-2 py-0.5 align-middle font-sans text-[11px] font-bold not-italic text-[#130A07]">
                                    {unread}
                                </span>
                            )}
                        </h1>
                    </div>

                    <button
                        onClick={markAll}
                        disabled={unread === 0}
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#F67237] disabled:text-[#8f7768]"
                    >
                        <CheckCheck size={15} />
                        Mark all read
                    </button>
                </div>

                {/* filters */}
                <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label="Filter notifications">
                    {FILTERS.map((f) => (
                        <button
                            key={f}
                            role="tab"
                            aria-selected={filter === f}
                            onClick={() => setFilter(f)}
                            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                                filter === f ? "bg-[#F67237] text-[#130A07]" : "bg-white/[0.06] text-[#8f7768]"
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {/* list */}
                <div className="mt-4 space-y-4">
                    <Group title="Today" items={today} onOpen={open} />
                    <Group title="Earlier" items={earlier} onOpen={open} />

                    {shown.length === 0 && (
                        <div className="flex flex-col items-center rounded-3xl border border-[#4F3427] bg-[#2A1811] px-6 py-14 text-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-[#C9A892]">
                                <BellOff size={22} />
                            </span>
                            <p className="mt-4 font-serif text-base font-semibold italic text-[#fbf3ec]">Nothing here yet</p>
                            <p className="mt-1 text-sm text-[#C9A892]">
                                {filter === "All" ? "New alerts will show up here." : `No ${filter.toLowerCase()} alerts right now.`}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}