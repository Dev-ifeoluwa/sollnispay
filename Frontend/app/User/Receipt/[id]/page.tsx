"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toPng } from "html-to-image";
import {
  ArrowLeft,
  Check,
  Clock,
  // ArrowLeft,
  // Check,
  // Clock,
  Download,
  Receipt,
  Send,
  Share2,
  Smartphone,
  Tv,
  Wallet,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import Preloader from "components/preloader";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const DARK = "#2a1509";

type Tx = {
  id: number;
  type?: string;
  amount: number;
  description?: string;
  status?: string; // SUCCESS | PENDING | FAILED | REVERSED
  providerRef?: string | null; // the real reference stored in the database
  createdAt: string;
  // Optional: send these from the backend to show the "for 0913..." line
  phone?: string | null;
  recipient?: string | null;
};

const naira = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(Math.abs(n));

// Same rule your Recent activity list uses to decide credit or debit
const isCredit = (tx: Tx) => /FUNDING|CREDIT|REFUND/i.test(tx.type ?? "");

// Transaction No. = the providerRef from the database
const getTxnId = (tx: Tx) => tx.providerRef || String(tx.id);

// 07 Dec 2026, 22:22:32
const formatDate = (d: string | Date) =>
  new Date(d).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

// "MTN Data 1.5GB - 1 day - N588"  ->  "MTN Data 1.5GB · 1 day"
const getTitle = (tx: Tx) => {
  const raw = tx.description?.trim();
  if (!raw) return (tx.type ?? "Transaction").replace(/_/g, " ");
  const parts = raw.split(/\s+[-–—]\s+/);
  if (parts.length > 1 && /^[₦N]\s?[\d,]+(\.\d+)?$/i.test(parts[parts.length - 1].trim())) {
    parts.pop();
  }
  return parts.join(" · ");
};

const iconFor = (type = "") => {
  const t = type.toUpperCase();
  if (/DATA/.test(t)) return Wifi;
  if (/AIRTIME/.test(t)) return Smartphone;
  if (/ELECTRIC|POWER|METER/.test(t)) return Zap;
  if (/CABLE|TV/.test(t)) return Tv;
  if (/FUNDING|CREDIT|REFUND/.test(t)) return Wallet;
  if (/TRANSFER|WITHDRAW/.test(t)) return Send;
  return Receipt;
};

function StatusPill({ status = "" }: { status?: string }) {
  const s = status.toUpperCase();
  let label = "Pending";
  let color = "#b45309";
  let Icon = Clock;

  if (s === "SUCCESS" || s === "SUCCESSFUL" || s === "COMPLETED") {
    label = "Successful";
    color = "#1f7a3a";
    Icon = Check;
  } else if (s === "FAILED" || s === "REVERSED") {
    label = s === "FAILED" ? "Failed" : "Reversed";
    color = "#b42318";
    Icon = X;
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#fff4e8] px-3.5 py-1.5 text-[15px] font-bold" style={{ color }}>
      <span
        className="flex h-[22px] w-[22px] items-center justify-center rounded-full text-white"
        style={{ backgroundColor: color }}
      >
        <Icon size={14} strokeWidth={3} />
      </span>
      {label}
    </span>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-[#efdcc6] py-3 last:border-0">
      <span className="shrink-0 text-[15px] text-[#8c6d5a]">{label}</span>
      <span className="break-all text-right text-[15px] font-semibold leading-snug text-[#2b1409]">
        {children}
      </span>
    </div>
  );
}

export default function ReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const receiptRef = useRef<HTMLDivElement>(null);

  const [tx, setTx] = useState<Tx | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/transactions/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (res.status === 401) {
          router.replace("/Account/Signin");
          return;
        }
        if (!res.ok) {
          setError(res.status === 404 ? "Receipt not found." : "Could not load this receipt.");
          return;
        }
        setTx(await res.json());
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, router]);

  // Turn the receipt into a PNG file (anything marked data-no-export is left out)
  const makeImageFile = async () => {
    if (!receiptRef.current || !tx) return null;
    const dataUrl = await toPng(receiptRef.current, {
      pixelRatio: 3, // sharp on WhatsApp
      cacheBust: true,
      backgroundColor: DARK,
      filter: (node) => !(node instanceof HTMLElement && node.dataset.noExport !== undefined),
    });
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], `Sollnispay-Receipt-${getTxnId(tx)}.png`, { type: "image/png" });
  };

  const download = (file: File) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const share = async () => {
    if (!tx || sharing) return;
    setSharing(true);
    try {
      const file = await makeImageFile();
      if (!file) return;

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Sollnispay receipt",
          text: `Sollnispay receipt - ${naira(tx.amount)}`,
        });
      } else {
        // desktop / browsers without file sharing: download the image instead
        download(file);
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") alert("Could not share receipt. Please try again.");
    } finally {
      setSharing(false);
    }
  };

  // Save as PDF: sets a clean file name (browsers use the page title) then prints
  const savePdf = () => {
    if (!tx) return;
    const previous = document.title;
    document.title = `Sollnispay-Receipt-${getTxnId(tx)}`;
    window.print();
    setTimeout(() => {
      document.title = previous;
    }, 500);
  };

  const credit = tx ? isCredit(tx) : false;
  const Icon = iconFor(tx?.type);
  const target = tx?.phone || tx?.recipient;

  return (
    <>
      {/* Full-bleed A4 print so the dark/orange design is kept */}
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          html, body { background: ${DARK} !important; }
        }
      `}</style>

      {loading && <Preloader />}

      <main
        className="min-h-screen text-[#fbf3ec] print:min-h-0 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
        style={{ backgroundColor: DARK }}
      >
        <div className="mx-auto w-full">
          {!loading && error && <p className="px-4 pt-20 text-center text-[#ff9b7a]">{error}</p>}

          {tx && (
            <>
              {/* ===== Exported area (image + PDF) ===== */}
              <div ref={receiptRef} className="relative pb-8" style={{ backgroundColor: DARK }}>
                {/* Orange hero */}
                <div className="relative overflow-hidden bg-gradient-to-b from-[#ff7a30] to-[#e5481b] px-[22px] pb-[194px] pt-[50px]">
                  {/* decorative shapes */}
                  <div
                    aria-hidden
                    className="absolute left-[80px] top-[-75px] h-[380px] w-[380px] rounded-full border-[36px] border-white/[0.10] bg-white/[0.04]"
                  />
                  <div
                    aria-hidden
                    className="absolute left-[-150px] top-[190px] h-[280px] w-[280px] rounded-full bg-[#c4441a]/70"
                  />

                  {/* back button: visible on screen, left out of the image/PDF */}
                  {/* <button
                    data-no-export="true"
                    onClick={() => router.back()}
                    className="print:hidden absolute left-3 top-3 mb-15 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/20 text-white"
                    aria-label="Back"
                  >
                    <ArrowLeft size={16} />
                  </button> */}

                  {/* header row */}
                  <div className="relative z-10 flex h-9 items-center justify-between">
                    <span className="text-[24px] font-bold tracking-tight text-white">
                      Sollnispay
                    </span>
                    <span className="rounded-full bg-[#b9501f]/90 px-3.5 py-1.5 text-[13px] font-semibold text-white">
                      Transaction Receipt
                    </span>
                  </div>

                  {/* amount */}
                  <div className="relative z-10 mt-7 text-center">
                    <p className="text-[14px] text-white/80">{credit ? "You received" : "You paid"}</p>
                    <p className="mt-0.5 text-[45px] font-extrabold leading-none tracking-tight text-white">
                      {naira(tx.amount)}
                    </p>
                    <div className="mt-[15px]">
                      <StatusPill status={tx.status} />
                    </div>
                  </div>
                </div>

                {/* Ticket card, overlapping the hero */}
                <div className="relative z-10 mx-[18px] -mt-[140px] rounded-[20px] bg-[#fdf6ec] shadow-xl">
                  {/* notches + dashed line */}
                  <div
                    aria-hidden
                    className="absolute -left-3 top-[74px] h-6 w-6 rounded-full"
                    style={{ backgroundColor: DARK }}
                  />
                  <div
                    aria-hidden
                    className="absolute -right-3 top-[74px] h-6 w-6 rounded-full"
                    style={{ backgroundColor: DARK }}
                  />
                  <div
                    aria-hidden
                    className="absolute left-6 right-6 top-[86px] border-t-2 border-dashed border-[#e6cfb5]"
                  />

                  {/* title block */}
                  <div className="flex items-center gap-3.5 px-[22px] pb-[18px] pt-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3a1d0e] text-[#ff7a30]">
                      <Icon size={22} strokeWidth={2.4} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[17px] font-bold leading-tight text-[#2b1409]">
                        {getTitle(tx)}
                      </p>
                      {target && (
                        <p className="mt-0.5 text-[14px] text-[#8c6d5a]">for {target}</p>
                      )}
                    </div>
                  </div>

                  {/* details */}
                  <div className="px-[22px] pb-3 pt-1">
                    {tx.description && <Row label="Description">{tx.description}</Row>}
                    {tx.type && (
                      <Row label="Type">
                        <span className="inline-block rounded-full bg-[#f6dfcb] px-3 py-1 text-[13px] font-bold uppercase text-[#a5481d]">
                          {tx.type.replace(/_/g, " ")}
                        </span>
                      </Row>
                    )}
                    <Row label="Entry">
                      <span
                        className="inline-block rounded-full px-3 py-1 text-[13px] font-bold"
                        style={
                          credit
                            ? { backgroundColor: "#def0d9", color: "#2e7d32" }
                            : { backgroundColor: "#fbe0d1", color: "#d9531f" }
                        }
                      >
                        {credit ? "Credit" : "Debit"}
                      </span>
                    </Row>
                    <Row label="Transaction No.">{getTxnId(tx)}</Row>
                    <Row label="Date">{formatDate(tx.createdAt)}</Row>
                  </div>
                </div>

                <p className="mx-auto mt-9 max-w-[360px] px-6 text-center text-[13px] leading-relaxed text-[#b08f78]">
                  This receipt is system-generated and serves as proof of payment. For help,
                  contact Sollnispay support and quote the Transaction No.
                </p>
              </div>

              {/* ===== Action buttons (not in the image/PDF) ===== */}
              <div className="print:hidden grid grid-cols-2 mb-10 gap-3 px-[18px] pb-8">
                <button
                  onClick={share}
                  // disabled={sharing}
                  className="flex h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-[#ff6b2c] text-[16px] font-bold text-white disabled:opacity-60"
                >
                  <Share2 size={19} /> {sharing ? "Preparing…" : "Share"}
                </button>
                <button
                  onClick={savePdf}
                  className="flex h-[54px] items-center justify-center gap-2.5 rounded-2xl border border-[#6b4228] bg-[#4a2a17] text-[16px] font-bold text-[#fbe9dc]"
                >
                  <Download size={19} /> Save as PDF
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}