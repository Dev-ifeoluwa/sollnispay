"use client";
import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "../adminApi";
import { formatDateTime, naira } from "../adminFormat";
import PageHeader from "components/AdminComponent/PageHeader";

type Customer = {
    id: number; firstName: string; lastName: string; email: string; phoneNumber: string;
    address: string | null; city: string | null; state: string | null; dateOfBirth: string | null;
    balance: number; totalFunded: number; kycLevel: number; createdAt: string; deactivatedAt: string | null;
    paystackAccountNumber: string | null; paystackBankName: string | null;
};
type Data = { totalFunding: number; months: { month: string; registered: number; funding: number }[]; items: Customer[] };

const card = "rounded-2xl border border-white/[0.08] bg-[#1e100a] p-5";
const btn = "rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold disabled:opacity-50";

export default function AdminCustomers() {
    const [data, setData] = useState<Data | null>(null);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [confirm, setConfirm] = useState<number | null>(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            const res = await adminFetch("/admin/customers");
            if (!res.ok) throw new Error();
            setData(await res.json());
        } catch {
            setError("Couldn't load customers. Check that the backend is running.");
        }
    }, []);
    useEffect(() => { load(); }, [load]);

    const act = async (path: string, method: string) => {
        setBusy(true);
        setError("");
        try {
            const res = await adminFetch(path, { method });
            if (!res.ok) setError((await res.json().catch(() => null))?.message ?? "That didn't work. Try again.");
            else await load();
        } catch {
            setError("Can't reach the server.");
        } finally {
            setBusy(false);
            setConfirm(null);
        }
    };

    const q = search.trim().toLowerCase();
    const items = (data?.items ?? []).filter((c) => `${c.firstName} ${c.lastName} ${c.email} ${c.phoneNumber}`.toLowerCase().includes(q));
    const verified = data?.items.filter((c) => c.kycLevel > 0).length ?? 0;

    return (
        <div className="space-y-4 text-[#d8c3b6]">
            <PageHeader title="Customers" subtitle="Accounts, KYC and wallet funding." />
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
            {!data && !error && <p className="text-sm">Loading...</p>}
            {data && (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {([["Total customers", data.items.length], ["KYC completed", verified], ["KYC not completed", data.items.length - verified], ["Total funding", naira(data.totalFunding)]] as const).map(([label, value]) => (
                            <div key={label} className={card}>
                                <p className="text-sm text-[#b89a88]">{label}</p>
                                <p className="mt-1 font-serif text-2xl text-[#fbf3ec]">{value}</p>
                            </div>
                        ))}
                    </div>

                    <section className={card}>
                        <h2 className="mb-2 font-semibold text-[#fbf3ec]">Month by month</h2>
                        <table className="w-full text-right text-sm">
                            <thead className="text-[#8f7768]"><tr><th className="py-1 text-left">Month</th><th>Registered</th><th>Funding</th></tr></thead>
                            <tbody>
                                {data.months.map((m) => (
                                    <tr key={m.month} className="border-t border-white/[0.06]"><td className="py-2 text-left">{m.month}</td><td>{m.registered}</td><td>{naira(m.funding)}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </section>

                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email or phone" className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm outline-none focus:border-[#ff7a3d]" />

                    {items.length === 0 && <p className="text-sm text-[#8f7768]">No customers found.</p>}
                    <div className="grid gap-4 lg:grid-cols-2">
                        {items.map((c) => (
                            <article key={c.id} className={card}>
                                <div className="flex justify-between gap-3">
                                    <h3 className="font-serif text-lg text-[#fbf3ec]">{c.firstName} {c.lastName}</h3>
                                    <span className={`text-xs ${c.deactivatedAt ? "text-red-400" : "text-emerald-300"}`}>{c.deactivatedAt ? "Deactivated" : "Active"}</span>
                                </div>
                                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                                    {[
                                        ["Email", c.email],
                                        ["Phone", c.phoneNumber],
                                        ["Address", [c.address, c.city, c.state].filter(Boolean).join(", ")],
                                        ["Date of birth", c.dateOfBirth?.slice(0, 10)],
                                        ["Account", [c.paystackAccountNumber, c.paystackBankName].filter(Boolean).join(", ")],
                                        ["KYC", c.kycLevel > 0 ? `Level ${c.kycLevel}` : "Not completed (level 0)"],
                                        ["Wallet balance", naira(c.balance)],
                                        ["Total funded", naira(c.totalFunded)],
                                        ["Joined", formatDateTime(c.createdAt)],
                                    ].map(([label, value]) => (
                                        <div key={label} className="contents">
                                            <dt className="text-[#8f7768]">{label}</dt>
                                            <dd className="break-words text-right">{value || "Not given"}</dd>
                                        </div>
                                    ))}
                                </dl>
                                <div className="mt-4 flex gap-3">
                                    <button disabled={busy} className={btn} onClick={() => act(`/admin/customers/${c.id}/${c.deactivatedAt ? "reactivate" : "deactivate"}`, "POST")}>
                                        {c.deactivatedAt ? "Reactivate" : "Deactivate"}
                                    </button>
                                    <button disabled={busy} className={`${btn} text-red-400`} onClick={() => confirm === c.id ? act(`/admin/customers/${c.id}`, "DELETE") : setConfirm(c.id)}>
                                        {confirm === c.id ? "Tap again to delete for good" : "Delete"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}