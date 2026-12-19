"use client";
import AccountProductCard from "components/UserDashboardCompo/AccountProductCard";
import BottomNav from "components/UserDashboardCompo/BottomNav";
import { useEffect, useRef, useState } from "react";
import { Bell, EyeIcon, EyeOffIcon, Headset, Plus, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Preloader from "components/preloader";
import TransactionRow from "components/UserDashboardCompo/TransactionRow";

// Add a new currency here (e.g. GBP) and it becomes another swipeable wallet
const CURRENCIES: Record<string, { symbol: string; label: string }> = {
    NGN: { symbol: "₦", label: "NGN" },
    USD: { symbol: "$", label: "USD" },
    EUR: { symbol: "€", label: "EUR" },
    USDC: { symbol: "$", label: "USDC" },
};

type Wallet = { currency: string; balance: number };

// How long each wallet stays on screen before the card moves to the next one
const AUTOPLAY_MS = 9000;

export default function UserDashboard() {
    const router = useRouter();
    const [dashboard, setDashboard] = useState<any>(null);
    const [showBalance, setShowBalance] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [dragging, setDragging] = useState(false);
    const viewportRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const startRef = useRef<{ x: number; y: number; id: number } | null>(null);
    const capturedRef = useRef(false);
    const [touching, setTouching] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [tabHidden, setTabHidden] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);
    const range: "7d" | "30d" = "7d";
    const toggleBalance = () => setShowBalance((v) => !v);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    const setDrag = (px: number) => {
        trackRef.current?.style.setProperty("--drag", `${px}px`);
    };

    const loadDashboard = async (token: string) => {
        const res = await fetch(`${API_URL}/auth/me`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "content-type": "application/json",
            },
        });
        if (res.ok) {
            const data = await res.json();
            setDashboard(data.dashboard);
        } else if (res.status === 401) {
            console.error("Unauthorized, redirecting to signin.");
            router.push("/Account/Signin");
        } else {
            console.error("Failed to fetch dashboard data.");
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            console.error("No token found, redirecting to signin.");
            router.push("/Account/Signin");
            return;
        }

        loadDashboard(token);
    }, []);

    const handleFundWallet = () => router.push("/User/Deposit");
    const handleSendMoney = () => router.push("/User/SendMoney");

    // ── wallets ──
    const wallets: Wallet[] = dashboard?.wallets?.length
        ? dashboard.wallets
        : [
            { currency: "NGN", balance: dashboard?.balance ?? 0 },
            { currency: "USD", balance: 0 },
            { currency: "EUR", balance: 0 },
            { currency: "USDC", balance: 0 },
        ];
    const lastIndex = wallets.length - 1;
    const safeIndex = Math.min(activeIndex, lastIndex);
    const activeWallet = wallets[safeIndex];

    // ── swipe handling ──
    const goTo = (i: number) => setActiveIndex(Math.max(0, Math.min(i, lastIndex)));

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        setTouching(true);
        startRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        capturedRef.current = false;
    };

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const s = startRef.current;
        if (!s || s.id !== e.pointerId) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;

        if (!capturedRef.current) {
            if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
            capturedRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
        }

        const atEdge = (safeIndex === 0 && dx > 0) || (safeIndex === lastIndex && dx < 0);
        setDrag(atEdge ? dx / 3 : dx);
    };

    const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        setTouching(false);
        const s = startRef.current;
        if (!s || s.id !== e.pointerId) return;
        startRef.current = null;
        if (capturedRef.current) {
            const width = viewportRef.current?.clientWidth ?? 300;
            const dx = e.clientX - s.x;
            if (Math.abs(dx) > Math.min(60, width * 0.2)) {
                goTo(safeIndex + (dx < 0 ? 1 : -1));
            }
            capturedRef.current = false;
        }
        setDragging(false);
        setDrag(0);
    };

    const onPointerCancel = () => {
        setTouching(false);
        startRef.current = null;
        capturedRef.current = false;
        setDragging(false);
        setDrag(0);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "ArrowRight") goTo(safeIndex + 1);
        if (e.key === "ArrowLeft") goTo(safeIndex - 1);
    };

    // ── recent activity: only ONE transaction on the dashboard ──
    const rangeDays = range === "7d" ? 7 : 30;
    const cutoff = Date.now() - rangeDays * 24 * 60 * 60 * 1000;
    const filtered: any[] = (dashboard?.transactions ?? [])
        .filter((tx: any) => new Date(tx.createdAt).getTime() >= cutoff)
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const visibleTransactions = filtered.slice(0, 1);

    // ── "This week" spending: money out per day, last 7 days ──
    const week = Array.from({ length: 7 }).map((_, i) => {
        const day = new Date();
        day.setHours(0, 0, 0, 0);
        day.setDate(day.getDate() - (6 - i));
        const next = new Date(day);
        next.setDate(day.getDate() + 1);
        const spent = (dashboard?.transactions ?? [])
            .filter((tx: any) => tx.type !== "WALLET_FUNDING")
            .filter((tx: any) => {
                const t = new Date(tx.createdAt).getTime();
                return t >= day.getTime() && t < next.getTime();
            })
            .reduce((sum: number, tx: any) => sum + Number(tx.amount || 0), 0);
        return { label: day.toLocaleDateString("en", { weekday: "narrow" }), spent, today: i === 6 };
    });
    const weekTotal = week.reduce((s, d) => s + d.spent, 0);
    const weekMax = Math.max(...week.map((d) => d.spent), 1);

    // ── autoplay ──
    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        setReduceMotion(mq.matches);
        const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
        mq.addEventListener("change", onChange);

        const onVisibility = () => setTabHidden(document.hidden);
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
            mq.removeEventListener("change", onChange);
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, []);

    useEffect(() => {
        const paused = touching || hovered || focused || tabHidden || reduceMotion;
        if (!dashboard || wallets.length < 2 || paused) return;
        const id = setTimeout(() => {
            setActiveIndex((i) => (Math.min(i, lastIndex) + 1) % wallets.length);
        }, AUTOPLAY_MS);
        return () => clearTimeout(id);
    }, [dashboard, safeIndex, wallets.length, touching, hovered, focused, tabHidden, reduceMotion]);

    const handleNotification = () => {
        router.push("/User/Notification")
    }

    const handleSupport = () => {
        router.push("/User/Support")
    }

    if (!dashboard) {
        return (
            <div>
                <Preloader />
            </div>
        );
    }

    const money = (n: number) =>
        Number(n).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#130A07] pb-32 text-[#fbf3ec]">
            {/* page glow */}
            <div className="pointer-events-none absolute -left-16 -top-36 h-[420px] w-[130%] rounded-full bg-[#4A2412] opacity-[.55] blur-[90px]" />
            <div className="pointer-events-none absolute -right-20 top-32 h-[220px] w-[220px] rounded-full bg-[#F67237] opacity-20 blur-[80px]" />

            <div className="z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">

                {/* Header */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/User/Profile"
                        className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-gradient-to-b from-[#F67237] to-[#DA5B24] text-sm font-bold text-[#130A07]"
                    >
                        {`${dashboard.firstName?.[0] ?? "U"}${dashboard.lastName?.[0] ?? ""}`}
                    </Link>

                    <div className="min-w-0 flex-1">
                        <p className="text-xs text-[#C9A892]">Welcome</p>
                        {/* CHANGED: smaller name (text-xl -> text-base), cut off with "..." if it is very long */}
                        <p className="truncate font-serif text-base font-semibold italic text-white sm:text-lg">
                            {dashboard.firstName}
                        </p>
                    </div>

                    {/* NEW: support (headset) button, next to the bell. Change the href to your support page */}
                    <button
                        // href="/Contact"
                        onClick={handleSupport}
                        aria-label="Customer support"
                        className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-[#4F3427] bg-[#2A1811] text-[#fbf3ec] transition hover:border-[#F67237]"
                    >
                        <Headset size={18} />
                    </button>

                    {/* TODO: link to your notifications page when it exists. The dot shows only if the API sends unreadNotifications */}
                    <button
                        onClick={handleNotification}
                        aria-label="Notifications"
                        className="relative flex h-9 w-9 flex-none items-center justify-center rounded-full border border-[#4F3427] bg-[#2A1811]"
                    >
                        <Bell size={18} />
                        {dashboard.unreadNotifications > 0 && (
                            <span className="absolute right-3 top-[11px] h-2 w-2 rounded-full bg-[#F67237]" />
                        )}
                    </button>
                </div>

                {/* Balance card */}
                {/* border border-[#4F3427] */}
                {/* border border-[#4F3427] */}
                <div className="relative mt-5 overflow-hidden rounded-[26px]  bg-[linear-gradient(135deg,#5A301D_0%,#321C14_55%,#271911_100%)] p-[18px]">
                    {/* dotted pattern */}
                    <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle,rgba(255,255,255,.09)_1px,transparent_1.2px)] [background-size:14px_14px]" />
                    {/* rings */}
                    {[210, 150, 90].map((s) => (
                        <span
                            key={s}
                            className="pointer-events-none absolute rounded-full border border-[#F67237]/20"
                            style={{ width: s, height: s, right: 70 - s / 2, top: 84 - s / 2 }}
                        />
                    ))}

                    <div className="pointer-events-none absolute -bottom-24 -left-12 w-64 h-64 rounded-full bg-[#ff7a3d]/25 blur-3xl" />
                    <div className="pointer-events-none absolute -top-20 right-10 w-52 h-52 rounded-full bg-[#f4b860]/15 blur-3xl" />

                    <span className="pointer-events-none absolute h-7 w-7 rounded-full bg-[#7F4527]" style={{ right: 56, top: 70 }} />

                    <div className="relative">
                        {/* swipe area */}
                        <div
                            ref={viewportRef}
                            onPointerDown={onPointerDown}
                            onPointerMove={onPointerMove}
                            onPointerUp={onPointerUp}
                            onPointerCancel={onPointerCancel}
                            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
                            onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
                            onFocus={(e) => {
                                if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true);
                            }}
                            onBlur={() => setFocused(false)}
                            onKeyDown={onKeyDown}
                            tabIndex={0}
                            role="region"
                            aria-roledescription="carousel"
                            aria-label="Wallets. Swipe to switch currency"
                            style={{ touchAction: "pan-y" }}
                            className="select-none overflow-hidden focus:outline-none"
                        >
                            <div
                                ref={trackRef}
                                className={`flex will-change-transform ${dragging ? "" : "transition-transform duration-300 ease-out motion-reduce:transition-none"
                                    }`}
                                style={{
                                    transform: `translate3d(calc(${-safeIndex * 100}% + var(--drag, 0px)), 0, 0)`,
                                }}
                            >
                                {wallets.map((w, i) => {
                                    const meta = CURRENCIES[w.currency] ?? { symbol: w.currency, label: w.currency };
                                    const naira = w.currency === "NGN";
                                    const tab = i === safeIndex ? 0 : -1;
                                    return (
                                        <div
                                            key={w.currency}
                                            role="group"
                                            aria-roledescription="slide"
                                            aria-label={`${meta.label} wallet`}
                                            aria-hidden={i !== safeIndex}
                                            className="w-full shrink-0"
                                        >
                                            <span className="inline-flex h-7 items-center rounded-full  bg-white/10 px-3 text-xs font-semibold">
                                                {meta.symbol} {meta.label}
                                            </span>

                                            <p className="mt-4 text-xs text-[#C9A892]">Available balance</p>

                                            <div className="mt-1.5 flex items-center gap-2">
                                                <span className="font-serif text-lg text-[#F4B860]">{meta.symbol}</span>
                                                <span
                                                    className={`font-serif text-[34px] font-bold leading-none sm:text-[38px] ${!showBalance ? "blur-[8px]" : ""
                                                        }`}
                                                >
                                                    {money(w.balance)}
                                                </span>
                                                <button
                                                    onClick={toggleBalance}
                                                    tabIndex={tab}
                                                    aria-label={showBalance ? "Hide balance" : "Show balance"}
                                                    className="ml-1 flex h-8 w-8 flex-none items-center justify-center rounded-full border border-[#4F3427] bg-white/10 text-[#C9A892] transition hover:text-white"
                                                >
                                                    {showBalance ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
                                                </button>
                                            </div>

                                            <div className="mt-[22px]">
                                                {naira ? (
                                                    <div className="flex gap-2.5">
                                                        <button
                                                            onClick={handleFundWallet}
                                                            tabIndex={tab}
                                                            className="flex-1 cursor-pointer sm:flex-none sm:px-7 flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-bold text-sm text-[#1a0d05] bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] shadow-lg shadow-orange-900/40"
                                                        >
                                                            <Plus size={16} />
                                                            Fund wallet
                                                        </button>
                                                        <button
                                                            onClick={handleSendMoney}
                                                            tabIndex={tab}
                                                            className="flex-1 cursor-pointer sm:flex-none sm:px-7 flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-bold text-sm text-[#fbf3ec] bg-white/[0.06] border border-white/15"
                                                        >
                                                            <Send size={15} />
                                                            Send
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="rounded-xl px-4 py-3 text-sm text-[#d8c3b6] bg-white/[0.06] border border-white/15">
                                                        {meta.label} wallet funding is coming soon
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* position dots */}
                        {wallets.length > 1 && (
                            <div className="mt-3.5 flex justify-center gap-1.5">
                                {wallets.map((w, i) => {
                                    const label = CURRENCIES[w.currency]?.label ?? w.currency;
                                    const active = i === safeIndex;
                                    return (
                                        <button
                                            key={w.currency}
                                            onClick={() => goTo(i)}
                                            aria-label={`Show ${label} wallet`}
                                            aria-current={active}
                                            className={`relative h-1.5 rounded-full transition-all before:absolute before:-inset-2 before:content-[''] ${active ? "w-[22px] bg-[#F67237]" : "w-1.5 bg-white/20 hover:bg-white/40"
                                                }`}
                                        />
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent transactions (one row), ABOVE pay bills */}
                <div className="mt-4 rounded-3xl border border-[#4F3427] bg-[#2A1811] px-4 pb-1 pt-4">
                    <div className="flex items-center justify-between">
                        <h4 className="font-serif text-[15px] font-semibold italic text-[#fbf3ec] sm:text-[19px]">
                            Recent transactions
                        </h4>
                        <Link href="/User/Transactions" className="whitespace-nowrap text-xs font-semibold text-[#F67237] sm:text-[13px]">
                            View all
                        </Link>
                    </div>
                    {visibleTransactions.length === 0 ? (
                        <p className="py-6 text-center text-sm text-[#C9A892]">No transactions in the last {rangeDays} days.</p>
                    ) : (
                        <div className="mt-1">
                            {visibleTransactions.map((tx: any) => (
                                <TransactionRow key={tx.id} tx={tx} compact />
                            ))}
                        </div>
                    )}
                </div>

                {/* Pay bills */}
                <div className="mt-6">
                    <AccountProductCard limit={4} />
                </div>

                {/* This week */}
                <div className="mt-6 rounded-3xl border border-[#4F3427] bg-[#2A1811] p-4">
                    <div className="flex items-center justify-between">
                        <h4 className="font-serif text-[15px] font-semibold italic text-[#fbf3ec] sm:text-[19px]">This week</h4>
                        <span className="whitespace-nowrap text-xs font-semibold text-[#F67237] sm:text-[13px]">₦{money(weekTotal)}</span>
                    </div>
                    <div className="mt-3 flex h-[84px] gap-2">
                        {week.map((d, i) => (
                            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1.5">
                                <div
                                    className={`w-full rounded-lg ${d.today ? "bg-[#F67237]" : "bg-[#3D2418]"}`}
                                    style={{ height: Math.max(6, (d.spent / weekMax) * 58) }}
                                />
                                <span className="text-[11px] text-[#C9A892]">{d.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Virtual card banner */}
                <Link
                    href="/User/Card"
                    className="relative mt-4 flex items-center gap-3.5 overflow-hidden rounded-3xl bg-gradient-to-b from-[#F67237] to-[#DA5B24] p-[18px] text-[#130A07]"
                >
                    <span className="pointer-events-none absolute -right-10 -top-10 h-[140px] w-[140px] animate-orbit rounded-full border-2 border-dashed border-[#130A07]/35" />
                    <div className="relative flex-1">
                        <p className="font-serif text-[19px] font-semibold italic">Get your virtual card</p>
                        <p className="mt-0.5 text-xs">Pay online in minutes · $6 one-time fee</p>
                    </div>
                    <span className="relative rounded-full bg-[#130A07] px-4 py-2.5 text-[13px] font-bold text-[#fbf3ec]">Create</span>
                </Link>
            </div>

            {/* <BottomNav /> */}
        </div>
    );
}