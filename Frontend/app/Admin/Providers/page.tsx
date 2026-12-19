"use client";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, X } from "lucide-react";
import { adminFetch } from "../adminApi";
import { formatDateTime, naira } from "../adminFormat";
import PageHeader from "components/AdminComponent/PageHeader";

type ProviderId = "YANGAPLUG" | "SABUSS";

type ProviderInfo = {
    id: ProviderId;
    label: string;
    configured: boolean;
    activePlans: number;
    lastSyncedAt: string | null;
    balance: { value: number; live: boolean; at: string | null } | null;
};

type Overview = {
    active: ProviderId;
    changedAt: string | null;
    providers: ProviderInfo[];
};

const card = "rounded-2xl border border-white/[0.08] bg-[#1e100a]";

async function readError(res: Response, fallback: string) {
    const data = await res.json().catch(() => null);
    const msg = Array.isArray(data?.message) ? data.message[0] : data?.message;
    return typeof msg === "string" && msg ? msg : fallback;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
            <span className="text-[#8f7768]">{label}</span>
            <span className="text-right text-[#fbf3ec]">{children}</span>
        </div>
    );
}

export default function AdminProviders() {
    const [data, setData] = useState<Overview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [busy, setBusy] = useState<string | null>(null); // "switch" or "sync:<id>"
    const [confirm, setConfirm] = useState<ProviderInfo | null>(null);
    const [reason, setReason] = useState("");
    const [modalError, setModalError] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await adminFetch("/admin/providers/data");
            if (!res.ok) throw new Error(await readError(res, "bad response"));
            setData(await res.json());
        } catch (err: any) {
            setError(err?.message && err.message !== "bad response"
                ? err.message
                : "Couldn't load providers. Check that the backend is running, then try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const closeModal = () => {
        if (busy === "switch") return;
        setConfirm(null);
        setReason("");
        setModalError("");
    };

    const doSwitch = async () => {
        if (!confirm) return;
        setBusy("switch");
        setModalError("");
        try {
            const res = await adminFetch("/admin/providers/data", {
                method: "PUT",
                body: JSON.stringify({ provider: confirm.id, reason: reason.trim() || undefined }),
            });
            if (!res.ok) {
                setModalError(await readError(res, "Couldn't switch provider. Try again."));
                return;
            }
            setData(await res.json());
            setNotice(`New data orders now go through ${confirm.label}.`);
            setConfirm(null);
            setReason("");
        } catch {
            setModalError("Can't reach the server. Try again.");
        } finally {
            setBusy(null);
        }
    };

    const doSync = async (p: ProviderInfo) => {
        setBusy(`sync:${p.id}`);
        setNotice("");
        setError("");
        try {
            const res = await adminFetch("/admin/providers/data/sync", {
                method: "POST",
                body: JSON.stringify({ provider: p.id }),
            });
            if (!res.ok) {
                setError(await readError(res, `Couldn't sync ${p.label} plans.`));
                return;
            }
            const r = await res.json();
            setNotice(`${p.label} plans refreshed: ${r.synced} updated, ${r.skipped} skipped.`);
            await load();
        } catch {
            setError("Can't reach the server. Try again.");
        } finally {
            setBusy(null);
        }
    };

    const refresh = (
        <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-sm font-medium text-[#d8c3b6] hover:text-white disabled:opacity-60"
        >
            <RefreshCw size={15} className={loading ? "animate-spin motion-reduce:animate-none" : ""} />
            Refresh
        </button>
    );

    const active = data?.providers.find((p) => p.id === data.active);

    return (
        <div>
            <PageHeader
                title="Providers"
                subtitle="Choose who fulfils new data purchases."
                actions={refresh}
            />

            {!data && loading && (
                <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Loading providers">
                    <div className={`${card} h-72 animate-pulse`} />
                    <div className={`${card} h-72 animate-pulse`} />
                </div>
            )}

            {!data && !loading && error && (
                <div className={`${card} p-8 text-center`}>
                    <p className="text-sm text-[#d8c3b6]">{error}</p>
                    <button onClick={load} className="mt-3 text-sm font-semibold text-[#ff7a3d]">
                        Try again
                    </button>
                </div>
            )}

            {data && (
                <div className="space-y-4">
                    {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
                    {notice && (
                        <p role="status" className="flex items-center gap-2 text-sm text-emerald-300">
                            <CheckCircle2 size={16} />
                            {notice}
                        </p>
                    )}

                    <p className="max-w-2xl text-sm text-[#8f7768]">
                        Data purchases are going through{" "}
                        <span className="font-semibold text-[#fbf3ec]">{active?.label}</span>
                        {data.changedAt ? `, since ${formatDateTime(data.changedAt)}` : ""}. Switching only affects new
                        orders. An order already placed is always checked with the provider that took it.
                    </p>

                    <div className="grid gap-4 md:grid-cols-2">
                        {data.providers.map((p) => {
                            const isActive = p.id === data.active;
                            const noPlans = p.activePlans === 0;
                            return (
                                <section
                                    key={p.id}
                                    className={`${card} p-5 sm:p-6 ${isActive ? "border-[#ff7a3d]/50" : ""}`}
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <h2 className="font-serif text-xl font-semibold text-[#fbf3ec]">{p.label}</h2>
                                        {isActive ? (
                                            <span className="rounded-full bg-[#ff7a3d]/15 px-2.5 py-1 text-xs font-semibold text-[#ff7a3d]">
                                                Active
                                            </span>
                                        ) : (
                                            <span className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-[#8f7768]">
                                                Standby
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-3 divide-y divide-white/[0.06]">
                                        <Row label="Plans available">
                                            <span className={noPlans ? "text-amber-300" : ""}>{p.activePlans.toLocaleString()}</span>
                                        </Row>
                                        <Row label="Plans last refreshed">
                                            {p.lastSyncedAt ? formatDateTime(p.lastSyncedAt) : "Never"}
                                        </Row>
                                        <Row label="Provider wallet">
                                            {p.balance ? (
                                                <>
                                                    <span className="tabular-nums">{naira(p.balance.value)}</span>
                                                    <span className="block text-xs text-[#8f7768]">
                                                        {p.balance.live
                                                            ? "Live balance"
                                                            : `After its last order${p.balance.at ? `, ${formatDateTime(p.balance.at)}` : ""}`}
                                                    </span>
                                                </>
                                            ) : p.id === "YANGAPLUG" ? (
                                                <span className="text-[#8f7768]">Shown after its first order</span>
                                            ) : (
                                                <span className="text-[#8f7768]">Unavailable</span>
                                            )}
                                        </Row>
                                    </div>

                                    {!p.configured && (
                                        <p className="mt-3 flex items-start gap-2 text-sm text-amber-300">
                                            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                                            API keys are not set on the server, so this provider can&apos;t be used yet.
                                        </p>
                                    )}

                                    <div className="mt-5 flex flex-wrap gap-3">
                                        <button
                                            onClick={() => {
                                                setNotice("");
                                                setConfirm(p);
                                            }}
                                            disabled={isActive || !p.configured || busy !== null}
                                            className="rounded-xl bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] px-4 py-2.5 text-sm font-bold text-[#1a0d05] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            {isActive ? "Currently active" : `Use ${p.label}`}
                                        </button>
                                        <button
                                            onClick={() => doSync(p)}
                                            disabled={!p.configured || busy !== null}
                                            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-[#d8c3b6] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            {busy === `sync:${p.id}` ? "Refreshing..." : "Refresh plans"}
                                        </button>
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* confirm switch */}
            {confirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" role="dialog" aria-modal="true" aria-labelledby="switch-title">
                    <div className={`${card} w-full max-w-md p-6`}>
                        <div className="flex items-start justify-between gap-3">
                            <h2 id="switch-title" className="font-serif text-lg font-semibold text-[#fbf3ec]">
                                Use {confirm.label} for data?
                            </h2>
                            <button
                                onClick={closeModal}
                                aria-label="Close"
                                disabled={busy === "switch"}
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] text-[#d8c3b6]"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <p className="mt-3 text-sm text-[#d8c3b6]">
                            From now on, customers see {confirm.label}&apos;s plans and new data orders are bought from{" "}
                            {confirm.label}. Orders that are still pending keep being checked with the provider that
                            took them, and a failed order is never retried on the other provider.
                        </p>

                        <label htmlFor="reason" className="mt-4 block text-xs text-[#8f7768]">
                            Reason (optional, saved in the audit log)
                        </label>
                        <input
                            id="reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            maxLength={200}
                            placeholder="e.g. Yangaplug wallet is low"
                            className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-[#fbf3ec] outline-none placeholder:text-[#8f7768] focus:border-[#ff7a3d]"
                        />

                        {modalError && <p role="alert" className="mt-3 text-sm text-red-400">{modalError}</p>}

                        <div className="mt-5 flex gap-3">
                            <button
                                onClick={closeModal}
                                disabled={busy === "switch"}
                                className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm font-semibold text-[#fbf3ec] disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={doSwitch}
                                disabled={busy === "switch"}
                                className="flex-1 rounded-xl bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] py-2.5 text-sm font-bold text-[#1a0d05] disabled:opacity-60"
                            >
                                {busy === "switch" ? "Switching..." : `Use ${confirm.label}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}