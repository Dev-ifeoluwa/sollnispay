// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import { ArrowLeft } from "lucide-react";
// import Preloader from "components/preloader";
// import TransactionRow from "components/UserDashboardCompo/TransactionRow";

// type Range = "7d" | "30d" | "all";
// type Kind = "all" | "in" | "out";

// const PAGE_SIZE = 20;

// export default function TransactionPage() {
//     const router = useRouter();
//     const [transactions, setTransactions] = useState<any[] | null>(null);
//     const [range, setRange] = useState<Range>("30d");
//     const [kind, setKind] = useState<Kind>("all");
//     const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

//     const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

//     useEffect(() => {
//         const token = localStorage.getItem("token");
//         if (!token) {
//             router.push("/Account/Signin");
//             return;
//         }

//         const load = async () => {
//             const res = await fetch(`${API_URL}/auth/me`, {
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                     "content-type": "application/json",
//                 },
//             });
//             if (res.ok) {
//                 const data = await res.json();
//                 setTransactions(data.dashboard?.transactions ?? []);
//             } else if (res.status === 401) {
//                 router.push("/Account/Signin");
//             } else {
//                 console.error("Failed to fetch transactions.");
//                 setTransactions([]);
//             }
//         };
//         load();
//     }, []);

//     // reset pagination whenever a filter changes
//     useEffect(() => {
//         setVisibleCount(PAGE_SIZE);
//     }, [range, kind]);

//     const filtered = useMemo(() => {
//         const cutoff =
//             range === "all" ? 0 : Date.now() - (range === "7d" ? 7 : 30) * 24 * 60 * 60 * 1000;

//         return (transactions ?? [])
//             .filter((tx) => new Date(tx.createdAt).getTime() >= cutoff)
//             .filter((tx) => {
//                 if (kind === "all") return true;
//                 const isCredit = tx.type === "WALLET_FUNDING";
//                 return kind === "in" ? isCredit : !isCredit;
//             })
//             .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
//     }, [transactions, range, kind]);

//     const shown = filtered.slice(0, visibleCount);

//     const pill = (active: boolean) =>
//         `text-xs font-semibold px-3 py-1.5 rounded-full transition ${
//             active ? "bg-[#ff7a3d] text-[#1a0d05]" : "text-[#8f7768]"
//         }`;

//     if (transactions === null) return <Preloader />;

//     return (
//         <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#1a0f0a_0%,#0e0704_40%,#0a0503_100%)]">
//             <div className="pointer-events-none absolute -top-16 left-1/4 w-72 h-72 rounded-full bg-[#ff7a3d]/25 blur-[80px]" />

//             <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
//                 {/* Header */}
//                 <div className="flex items-center gap-3 mb-6">
//                     <button
//                             onClick={() => router.back()}
//                             className="flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.06] border border-white/[0.08] text-[#d8c3b6] hover:text-white transition"
//                         >
//                             <ArrowLeft size={16} />
//                         </button>
//                         <h1 className="text-lg sm:text-xl font-semibold italic font-serif text-[#fbf3ec]">Transaction</h1>
//                 </div>

//                 {/* Filters */}
//                 <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
//                     <div className="flex items-center text-sm gap-0.2 bg-white/[0.06] border border-white/[0.08] rounded-full p-0.2">
//                         <button onClick={() => setKind("all")} className={pill(kind === "all")}><p className="text-[10px]">All</p></button>
//                         <button onClick={() => setKind("in")} className={pill(kind === "in")}><p className="text-[10px]">In</p></button>
//                         <button onClick={() => setKind("out")} className={pill(kind === "out")}><p className="text-[10px]">Out</p></button>
//                     </div>
//                     <div className="flex items-center gap-0.2 bg-white/[0.06] text-sm border border-white/[0.08] rounded-full p-0.2">
//                         <button onClick={() => setRange("7d")} className={pill(range === "7d")}><p className="text-[10px]">7 days</p></button>
//                         <button onClick={() => setRange("30d")} className={pill(range === "30d")}><p className="text-[10px]">30 days</p></button>
//                         <button onClick={() => setRange("all")} className={pill(range === "all")}><p className="text-[10px]">All time</p></button>
//                     </div>
//                 </div>

//                 {/* List */}
//                 {filtered.length === 0 ? (
//                     <p className="text-[#8f7768] text-sm my-5 text-center py-10">
//                         No transactions found for this filter.
//                     </p>
//                 ) : (
//                     <>
//                         <div className="rounded-2xl border border-white/[0.08] bg-[#1e100a] divide-y divide-white/[0.06] overflow-hidden">
//                             {shown.map((tx) => (
//                                 <TransactionRow key={tx.id} tx={tx} />
//                             ))}
//                         </div>

//                         <p className="mt-3 text-center text-xs text-[#8f7768]">
//                             Showing {shown.length} of {filtered.length}
//                         </p>

//                         {visibleCount < filtered.length && (
//                             <div className="mt-4 flex mb-10 justify-center">
//                                 <button
//                                     onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
//                                     className="rounded-xl px-6 py-3 font-bold text-sm text-[#fbf3ec] bg-white/[0.06] border border-white/15 backdrop-blur"
//                                 >
//                                     Load more
//                                 </button>
//                             </div>
//                         )}
//                     </>
//                 )}
//             </div>
//         </div>
//     );
// }






"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import Preloader from "components/preloader";
import TransactionRow from "components/UserDashboardCompo/TransactionRow";

type Preset = "7d" | "30d" | "all" | "custom";
type Kind = "all" | "in" | "out";
type DateRange = { from: Date | null; to: Date | null };

const PAGE_SIZE = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (d: Date) => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
};
const endOfDay = (d: Date) => {
    const x = new Date(d);
    x.setHours(23, 59, 59, 999);
    return x;
};
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const shortDate = (d: Date) => d.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
const money = (n: number) =>
    Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const groupLabel = (d: Date) => {
    const today = startOfDay(new Date());
    const yesterday = new Date(today.getTime() - DAY_MS);
    if (sameDay(d, today)) return "Today";
    if (sameDay(d, yesterday)) return "Yesterday";
    return d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

/* ───────────────────────── Calendar ───────────────────────── */

function CalendarSheet({
    initial,
    onClose,
    onApply,
}: {
    initial: DateRange;
    onClose: () => void;
    onApply: (r: DateRange) => void;
}) {
    const today = startOfDay(new Date());
    const [view, setView] = useState(() => {
        const base = initial.from ?? today;
        return new Date(base.getFullYear(), base.getMonth(), 1);
    });
    const [from, setFrom] = useState<Date | null>(initial.from);
    const [to, setTo] = useState<Date | null>(initial.to);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const pick = (d: Date) => {
        // first tap sets the start, second tap sets the end, a third tap starts again
        if (!from || (from && to)) {
            setFrom(d);
            setTo(null);
        } else if (d < from) {
            setTo(from);
            setFrom(d);
        } else {
            setTo(d);
        }
    };

    const shortcut = (a: Date, b: Date) => {
        setFrom(startOfDay(a));
        setTo(startOfDay(b));
        setView(new Date(a.getFullYear(), a.getMonth(), 1));
    };

    const year = view.getFullYear();
    const month = view.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7; // week starts on Monday
    const cells: (Date | null)[] = [
        ...Array.from({ length: offset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
    ];
    const atCurrentMonth = year === today.getFullYear() && month === today.getMonth();

    const hi = to ?? from; // end of the highlighted range (single day while only one is picked)

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="Choose dates">
            <button aria-label="Close calendar" onClick={onClose} className="absolute inset-0 bg-black/60" />

            <div className="relative w-full rounded-t-3xl border border-[#4F3427] bg-[#2A1811] p-5 sm:max-w-sm sm:rounded-3xl">
                <div className="flex items-center justify-between">
                    <h2 className="font-serif text-lg font-semibold italic text-[#fbf3ec]">Choose dates</h2>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#4F3427] text-[#C9A892] hover:text-white"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* shortcuts */}
                <div className="mt-4 flex flex-wrap gap-2">
                    {[
                        { label: "Today", run: () => shortcut(today, today) },
                        { label: "Yesterday", run: () => shortcut(new Date(today.getTime() - DAY_MS), new Date(today.getTime() - DAY_MS)) },
                        { label: "Last 7 days", run: () => shortcut(new Date(today.getTime() - 6 * DAY_MS), today) },
                        { label: "This month", run: () => shortcut(new Date(today.getFullYear(), today.getMonth(), 1), today) },
                    ].map((s) => (
                        <button
                            key={s.label}
                            onClick={s.run}
                            className="rounded-full border border-[#4F3427] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-[#C9A892] transition hover:border-[#F67237] hover:text-[#fbf3ec]"
                        >
                            {s.label}
                        </button>
                    ))}
                </div>

                {/* month switcher */}
                <div className="mt-5 flex items-center justify-between">
                    <button
                        onClick={() => setView(new Date(year, month - 1, 1))}
                        aria-label="Previous month"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#4F3427] text-[#fbf3ec] hover:border-[#F67237]"
                    >
                        <ChevronLeft size={18} />
                    </button>
                    <p className="text-sm font-semibold text-[#fbf3ec]">
                        {view.toLocaleDateString("en-NG", { month: "long", year: "numeric" })}
                    </p>
                    <button
                        onClick={() => setView(new Date(year, month + 1, 1))}
                        disabled={atCurrentMonth}
                        aria-label="Next month"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#4F3427] text-[#fbf3ec] hover:border-[#F67237] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                        <ChevronRight size={18} />
                    </button>
                </div>

                {/* weekdays */}
                <div className="mt-3 grid grid-cols-7 text-center text-[11px] text-[#C9A892]">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                        <span key={i} className="py-1">{d}</span>
                    ))}
                </div>

                {/* days */}
                <div className="grid grid-cols-7">
                    {cells.map((d, i) => {
                        if (!d) return <span key={i} />;
                        const future = d > today;
                        const isStart = !!from && sameDay(d, from);
                        const isEnd = !!hi && sameDay(d, hi);
                        const inRange = !!from && !!hi && d >= from && d <= hi;
                        const isToday = sameDay(d, today);
                        return (
                            <div
                                key={i}
                                className={`flex items-center justify-center py-0.5 ${inRange ? "bg-[#F67237]/20" : ""} ${
                                    isStart ? "rounded-l-full" : ""
                                } ${isEnd ? "rounded-r-full" : ""}`}
                            >
                                <button
                                    onClick={() => pick(d)}
                                    disabled={future}
                                    aria-label={d.toDateString()}
                                    aria-pressed={isStart || isEnd}
                                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition ${
                                        isStart || isEnd
                                            ? "bg-[#F67237] font-bold text-[#130A07]"
                                            : future
                                              ? "cursor-not-allowed text-[#C9A892]/30"
                                              : "text-[#fbf3ec] hover:bg-white/10"
                                    } ${isToday && !(isStart || isEnd) ? "ring-1 ring-[#F67237]" : ""}`}
                                >
                                    {d.getDate()}
                                </button>
                            </div>
                        );
                    })}
                </div>

                <p className="mt-3 min-h-[20px] text-center text-xs text-[#C9A892]">
                    {from
                        ? to && !sameDay(from, to)
                            ? `${shortDate(from)} – ${shortDate(to)}`
                            : shortDate(from)
                        : "Tap a day, then tap a second day for a range"}
                </p>

                <div className="mt-4 flex gap-3">
                    <button
                        onClick={() => {
                            setFrom(null);
                            setTo(null);
                        }}
                        className="h-12 flex-1 rounded-2xl border border-[#4F3427] text-sm font-bold text-[#fbf3ec]"
                    >
                        Clear
                    </button>
                    <button
                        onClick={() => from && onApply({ from, to: to ?? from })}
                        disabled={!from}
                        className="h-12 flex-1 rounded-2xl bg-gradient-to-b from-[#F67237] to-[#DA5B24] text-sm font-bold text-[#130A07] disabled:opacity-40"
                    >
                        Apply
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ───────────────────────── Page ───────────────────────── */

export default function TransactionPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState<any[] | null>(null);
    const [preset, setPreset] = useState<Preset>("30d");
    const [custom, setCustom] = useState<DateRange>({ from: null, to: null });
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [kind, setKind] = useState<Kind>("all");
    const [query, setQuery] = useState("");
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/Account/Signin");
            return;
        }

        const load = async () => {
            const res = await fetch(`${API_URL}/auth/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "content-type": "application/json",
                },
            });
            if (res.ok) {
                const data = await res.json();
                setTransactions(data.dashboard?.transactions ?? []);
            } else if (res.status === 401) {
                router.push("/Account/Signin");
            } else {
                console.error("Failed to fetch transactions.");
                setTransactions([]);
            }
        };
        load();
    }, []);

    // back to the first page whenever a filter changes
    useEffect(() => {
        setVisibleCount(PAGE_SIZE);
    }, [preset, custom, kind, query]);

    const filtered = useMemo(() => {
        let start = 0;
        let end = Infinity;
        if (preset === "7d") start = Date.now() - 7 * DAY_MS;
        if (preset === "30d") start = Date.now() - 30 * DAY_MS;
        if (preset === "custom" && custom.from) {
            start = startOfDay(custom.from).getTime();
            end = endOfDay(custom.to ?? custom.from).getTime();
        }
        const q = query.trim().toLowerCase();

        return (transactions ?? [])
            .filter((tx) => {
                const t = new Date(tx.createdAt).getTime();
                return t >= start && t <= end;
            })
            .filter((tx) => {
                if (kind === "all") return true;
                const isCredit = tx.type === "WALLET_FUNDING";
                return kind === "in" ? isCredit : !isCredit;
            })
            .filter(
                (tx) =>
                    !q ||
                    String(tx.itemsPurchased ?? "").toLowerCase().includes(q) ||
                    String(tx.description ?? "").toLowerCase().includes(q)
            )
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [transactions, preset, custom, kind, query]);

    // money in / out for whatever is currently filtered
    const totals = useMemo(() => {
        let inn = 0;
        let out = 0;
        for (const tx of filtered) {
            if (tx.type === "WALLET_FUNDING") inn += Number(tx.amount || 0);
            else out += Number(tx.amount || 0);
        }
        return { inn, out };
    }, [filtered]);

    const shown = filtered.slice(0, visibleCount);

    // group the visible rows by day (list is already newest first)
    const groups = useMemo(() => {
        const out: { key: string; label: string; items: any[] }[] = [];
        for (const tx of shown) {
            const d = new Date(tx.createdAt);
            const key = d.toDateString();
            const last = out[out.length - 1];
            if (last && last.key === key) last.items.push(tx);
            else out.push({ key, label: groupLabel(d), items: [tx] });
        }
        return out;
    }, [shown]);

    const customLabel =
        custom.from && custom.to
            ? sameDay(custom.from, custom.to)
                ? shortDate(custom.from)
                : `${shortDate(custom.from)} – ${shortDate(custom.to)}`
            : "Pick dates";

    const chip = (active: boolean) =>
        `flex-none whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition ${
            active
                ? "border-[#F67237] bg-[#F67237] text-[#130A07]"
                : "border-[#4F3427] bg-[#2A1811] text-[#C9A892] hover:text-[#fbf3ec]"
        }`;

    if (transactions === null) return <Preloader />;

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#130A07] pb-16 text-[#fbf3ec]">
            <div className="pointer-events-none absolute -left-16 -top-36 h-[420px] w-[130%] rounded-full bg-[#4A2412] opacity-[.55] blur-[90px]" />

            <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pt-6">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        aria-label="Go back"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#4F3427] bg-[#2A1811] text-[#fbf3ec] transition hover:border-[#F67237]"
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <h1 className="font-serif text-xl font-semibold italic">Transactions</h1>
                </div>

                {/* Search */}
                <label className="relative mt-5 block">
                    <span className="sr-only">Search transactions</span>
                    <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#C9A892]" />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search transactions"
                        className="h-12 w-full rounded-2xl border border-[#4F3427] bg-[#2A1811] pl-11 pr-4 text-sm text-[#fbf3ec] outline-none placeholder:text-[#C9A892] focus:border-[#F67237]"
                    />
                </label>

                {/* Date filters */}
                <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <button onClick={() => setPreset("7d")} className={chip(preset === "7d")}>7 days</button>
                    <button onClick={() => setPreset("30d")} className={chip(preset === "30d")}>30 days</button>
                    <button onClick={() => setPreset("all")} className={chip(preset === "all")}>All time</button>
                    <button
                        onClick={() => setCalendarOpen(true)}
                        aria-haspopup="dialog"
                        className={`${chip(preset === "custom")} flex items-center gap-1.5`}
                    >
                        <CalendarDays size={14} />
                        {preset === "custom" ? customLabel : "Pick dates"}
                    </button>
                </div>

                {/* In / out */}
                <div className="mt-3 flex rounded-2xl border border-[#4F3427] bg-[#2A1811] p-1">
                    {([
                        ["all", "All"],
                        ["in", "Money in"],
                        ["out", "Money out"],
                    ] as const).map(([k, label]) => (
                        <button
                            key={k}
                            onClick={() => setKind(k)}
                            aria-pressed={kind === k}
                            className={`h-9 flex-1 rounded-xl text-xs font-semibold transition ${
                                kind === k ? "bg-[#130A07] text-[#fbf3ec]" : "text-[#C9A892]"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* Summary */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-3xl border border-[#4F3427] bg-[#2A1811] p-4">
                        <div className="flex items-center gap-1.5 text-xs text-[#C9A892]">
                            <ArrowDownLeft size={14} className="text-[#7FD18B]" /> Money in
                        </div>
                        <p className="mt-1.5 truncate font-serif text-lg font-bold text-[#7FD18B]">₦{money(totals.inn)}</p>
                    </div>
                    <div className="rounded-3xl border border-[#4F3427] bg-[#2A1811] p-4">
                        <div className="flex items-center gap-1.5 text-xs text-[#C9A892]">
                            <ArrowUpRight size={14} className="text-[#F67237]" /> Money out
                        </div>
                        <p className="mt-1.5 truncate font-serif text-lg font-bold">₦{money(totals.out)}</p>
                    </div>
                </div>

                {/* List */}
                {filtered.length === 0 ? (
                    <p className="my-5 py-10 text-center text-sm text-[#C9A892]">No transactions found for this filter.</p>
                ) : (
                    <>
                        <div className="mt-6 flex flex-col gap-5">
                            {groups.map((g) => (
                                <section key={g.key}>
                                    <h2 className="mb-2 text-[13px] text-[#C9A892]">{g.label}</h2>
                                    <div className="divide-y divide-white/[0.06] overflow-hidden rounded-3xl border border-[#4F3427] bg-[#2A1811] px-4">
                                        {g.items.map((tx) => (
                                            <TransactionRow key={tx.id} tx={tx} compact />
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>

                        <p className="mt-4 text-center text-xs text-[#C9A892]">
                            Showing {shown.length} of {filtered.length}
                        </p>

                        {visibleCount < filtered.length && (
                            <div className="mt-4 flex justify-center">
                                <button
                                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                                    className="rounded-2xl border border-[#4F3427] bg-[#2A1811] px-6 py-3 text-sm font-bold text-[#fbf3ec] transition hover:border-[#F67237]"
                                >
                                    Load more
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {calendarOpen && (
                <CalendarSheet
                    initial={custom}
                    onClose={() => setCalendarOpen(false)}
                    onApply={(r) => {
                        setCustom(r);
                        setPreset("custom");
                        setCalendarOpen(false);
                    }}
                />
            )}
        </div>
    );
}