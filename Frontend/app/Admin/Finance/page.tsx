"use client";
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { adminFetch } from "../adminApi";
import { formatDateTime, naira } from "../adminFormat";
import PageHeader from "components/AdminComponent/PageHeader";

// Response of GET /admin/finance (the backend must send this shape)
type Month = {
    month: string; // "2026-12", Lagos time
    revenue: number;
    cost: number;
    paystackFees: number;
    depositFees: number;
    success: number;
    failed: number;
    pending: number;
    reversed: number;
    missingCost: number; // successful sales with no saved provider cost
};
type Funding = {
    id: number;
    createdAt: string;
    provider: string;
    amountSent: number;
    fee: number;
    source: "AUTO" | "MANUAL";
};
type Finance = {
    apiBalance: { value: number; at: string | null } | null;
    customerBalances: number;
    months: Month[];
    fundings: Funding[];
};

const card = "rounded-2xl border border-white/[0.08] bg-[#1e100a]";
const input =
    "w-full rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm text-[#fbf3ec] outline-none focus:border-[#ff7a3d] [color-scheme:dark]";
const net = (m: Month) => m.revenue - m.cost - m.paystackFees - m.depositFees;
const tone = (v: number) => (v < 0 ? "text-red-400" : "text-emerald-300");
const sum = <T,>(rows: T[], f: (r: T) => number) => rows.reduce((t, r) => t + f(r), 0);

function Stat({ label, value, className = "text-[#fbf3ec]" }: { label: string; value: string; className?: string }) {
    return (
        <div className={`${card} p-5`}>
            <p className="text-sm text-[#b89a88]">{label}</p>
            <p className={`mt-1 font-serif text-2xl font-semibold tabular-nums ${className}`}>{value}</p>
        </div>
    );
}

function Pie({ m }: { m: Month }) {
    const profit = net(m);
    const parts: [string, number, string][] =
        profit < 0
            ? [["Revenue", m.revenue, "#f4b860"], ["Loss", -profit, "#f87171"]]
            : [["Data and airtime cost", m.cost, "#ff7a3d"], ["Fees", m.paystackFees + m.depositFees, "#a98bff"], ["Net profit", profit, "#34d399"]];
    const total = sum(parts, (p) => p[1]);
    let at = 0;
    const stops = parts.map(([, v, c]) => {
        const from = at;
        at += total ? (v / total) * 100 : 0;
        return `${c} ${from}% ${at}%`;
    });
    return (
        <div className={`${card} p-5`}>
            <h3 className="text-sm font-semibold text-[#fbf3ec]">{m.month}</h3>
            <p className="text-xs text-[#8f7768]">Revenue {naira(m.revenue)}</p>
            <div aria-hidden className="mx-auto my-4 h-40 w-40 rounded-full bg-white/[0.06]" style={total ? { backgroundImage: `conic-gradient(${stops.join(",")})` } : undefined} />
            {parts.map(([label, v, c]) => (
                <p key={label} className="flex justify-between text-sm text-[#d8c3b6]">
                    <span><span style={{ color: c }}>● </span>{label}</span>
                    <span className="tabular-nums">{naira(v)}</span>
                </p>
            ))}
        </div>
    );
}

export default function AdminFinance() {
    const [data, setData] = useState<Finance | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [amount, setAmount] = useState("");
    const [fee, setFee] = useState("0");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await adminFetch("/admin/finance");
            if (!res.ok) throw new Error();
            setData(await res.json());
        } catch {
            setError("Couldn't load finance records. Check that the backend has the /admin/finance route.");
        } finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => { load(); }, [load]);

    const record = async () => {
        if (Number(amount) <= 0 || Number(fee) < 0) return setError("Enter the amount you sent.");
        setSaving(true);
        setError("");
        try {
            const res = await adminFetch("/admin/finance/fundings", {
                method: "POST",
                body: JSON.stringify({ provider: "YANGAPLUG", amountSent: Number(amount), fee: Number(fee) }),
            });
            if (!res.ok) throw new Error();
            setAmount("");
            await load();
        } catch {
            setError("Couldn't save the funding. Refresh and check the history before trying again.");
        } finally {
            setSaving(false);
        }
    };

    const months = [...(data?.months ?? [])].sort((a, b) => a.month.localeCompare(b.month));
    const total = sum(months, net);
    const float = data?.apiBalance ? data.apiBalance.value - data.customerBalances : null;
    const missing = sum(months, (m) => m.missingCost);
    let running = 0;

    return (
        <div className="space-y-4">
            <PageHeader
                title="Finance"
                subtitle="Profit, float and provider funding."
                actions={
                    <button onClick={load} disabled={loading} className="flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-sm text-[#d8c3b6] disabled:opacity-60">
                        <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
                    </button>
                }
            />
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
            {!data && loading && <p className="text-sm text-[#8f7768]">Loading...</p>}
            {data && (
                <>
                    {missing > 0 && (
                        <p className="text-sm text-amber-300">{missing} sales have no saved provider cost, so profit looks higher than it is.</p>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Stat label={total < 0 ? "Net loss" : "Net profit"} value={naira(total)} className={tone(total)} />
                        <Stat label="Revenue" value={naira(sum(months, (m) => m.revenue))} />
                        <Stat label="API balance" value={data.apiBalance ? naira(data.apiBalance.value) : "Unavailable"} />
                        <Stat label="Owed to customers" value={naira(data.customerBalances)} />
                        <Stat label="Float after customers" value={float === null ? "Unavailable" : naira(float)} className={float === null ? "text-[#fbf3ec]" : tone(float)} />
                        <Stat label="API funding sent" value={naira(sum(data.fundings, (f) => f.amountSent))} />
                    </div>

                    <section className={`${card} overflow-x-auto p-5`}>
                        <h2 className="mb-3 text-base font-semibold text-[#fbf3ec]">Monthly records</h2>
                        <table className="w-full whitespace-nowrap text-right text-sm text-[#d8c3b6]">
                            <thead className="text-[#8f7768]">
                                <tr>
                                    {["Month", "Revenue", "Cost", "Fees", "Net", "Running total", "Success", "Failed", "Pending", "Reversed"].map((h) => (
                                        <th key={h} className="px-2 py-2 font-medium first:text-left">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {months.map((m) => {
                                    running += net(m);
                                    return (
                                        <tr key={m.month} className="border-t border-white/[0.06] [&>td]:px-2 [&>td]:py-2">
                                            <td className="text-left">{m.month}</td>
                                            <td>{naira(m.revenue)}</td>
                                            <td>{naira(m.cost)}</td>
                                            <td>{naira(m.paystackFees + m.depositFees)}</td>
                                            <td className={tone(net(m))}>{naira(net(m))}</td>
                                            <td className={tone(running)}>{naira(running)}</td>
                                            <td>{m.success}</td>
                                            <td>{m.failed}</td>
                                            <td>{m.pending}</td>
                                            <td>{m.reversed}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </section>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {months.map((m) => <Pie key={m.month} m={m} />)}
                    </div>

                    <section className={`${card} p-5`}>
                        <h2 className="text-base font-semibold text-[#fbf3ec]">API funding history</h2>
                        <p className="mb-3 text-xs text-[#8f7768]">Record by hand only if a deposit was not picked up automatically.</p>
                        <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
                            <label className="text-xs text-[#8f7768]">Amount sent (₦)
                                <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className={input} />
                            </label>
                            <label className="text-xs text-[#8f7768]">Deposit fee (₦)
                                <input type="number" min="0" value={fee} onChange={(e) => setFee(e.target.value)} className={input} />
                            </label>
                            <button onClick={record} disabled={saving} className="rounded-xl bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] py-2.5 text-sm font-bold text-[#1a0d05] disabled:opacity-60">
                                {saving ? "Saving..." : "Record funding"}
                            </button>
                        </div>
                        {data.fundings.length === 0 && <p className="mt-4 text-sm text-[#8f7768]">No funding recorded yet.</p>}
                        {data.fundings.map((f) => (
                            <div key={f.id} className="mt-3 flex justify-between gap-3 border-t border-white/[0.06] pt-3 text-sm text-[#d8c3b6]">
                                <span>{formatDateTime(f.createdAt)}, {f.provider} ({f.source === "AUTO" ? "automatic" : "manual"})</span>
                                <span className="tabular-nums">{naira(f.amountSent)}, fee {naira(f.fee)}</span>
                            </div>
                        ))}
                    </section>
                </>
            )}
        </div>
    );
}