"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toPng } from "html-to-image";
import { ArrowLeft, CheckCircle2, Clock, Share2, Printer, XCircle } from "lucide-react";
import Preloader from "components/preloader";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Tx = {
  id: number;
  type?: string;
  amount: number;
  description?: string;
  status?: string; // SUCCESS | PENDING | FAILED | REVERSED
  providerRef?: string | null; // the real reference stored in the database
  createdAt: string;
};

const naira = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(Math.abs(n));

// Same rule your Recent activity list uses to decide + or -
const isCredit = (tx: Tx) => /FUNDING|CREDIT|REFUND/i.test(tx.type ?? "");

// Transaction ID = the providerRef from the database
const getTxnId = (tx: Tx) => tx.providerRef || String(tx.id);

// Tiled, rotated "SOLLNISPAY" watermark (shows in the shared image and in the PDF)
const watermarkSvg = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='130'>
     <text x='100' y='65' text-anchor='middle' transform='rotate(-25 100 65)'
       font-family='Arial, sans-serif' font-size='16' font-weight='700'
       letter-spacing='3' fill='white' fill-opacity='0.06'>SOLLNISPAY</text>
   </svg>`
);

function StatusBadge({ status = "" }: { status?: string }) {
  const s = status.toUpperCase();
  if (s === "SUCCESS" || s === "SUCCESSFUL" || s === "COMPLETED")
    return (
      <span className="inline-flex items-center gap-1.5 text-green-400 text-sm font-medium">
        <CheckCircle2 size={16} /> Successful
      </span>
    );
  if (s === "FAILED" || s === "REVERSED")
    return (
      <span className="inline-flex items-center gap-1.5 text-red-400 text-sm font-medium">
        <XCircle size={16} /> {s === "FAILED" ? "Failed" : "Reversed"}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-[#ffb36b] text-sm font-medium">
      <Clock size={16} /> Pending
    </span>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-white/5 last:border-0">
      <span className="text-sm text-[#8f7768]">{label}</span>
      <span className="text-sm text-[#fbf3ec] text-right break-all">{value}</span>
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

  // Turn the receipt card into a PNG file
  const makeImageFile = async () => {
    if (!receiptRef.current || !tx) return null;
    const dataUrl = await toPng(receiptRef.current, {
      pixelRatio: 3, // sharp on WhatsApp
      cacheBust: true,
      backgroundColor: "#26140c",
    });
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], `sollnispay-receipt-${getTxnId(tx)}.png`, { type: "image/png" });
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

  return (
    <>
      {loading && <Preloader />}

      <main className="min-h-screen bg-[#0d0806] text-[#fbf3ec] px-4 py-6 print:bg-[#0d0806] [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
        <div className="w-full mx-auto">
          <button
            onClick={() => router.back()}
            className="print:hidden flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.06] border border-white/[0.08] text-[#d8c3b6] hover:text-white transition"
          >
            <ArrowLeft size={16} />
          </button>

          {!loading && error && <p className="text-center text-[#e8563a] mt-20">{error}</p>}

          {tx && (
            <>
              {/* Receipt card: this exact element becomes the shared image */}
              <div
                ref={receiptRef}
                className="relative overflow-hidden rounded-2xl mt-10 bg-[#26140c] border border-white/10 p-6 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
              >
                {/* Watermark layer */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundImage: `url("data:image/svg+xml,${watermarkSvg}")` }}
                />

                {/* Content sits above the watermark */}
                <div className="relative z-10">
                  <div className="text-center">
                    <p className="text-xs uppercase tracking-widest text-[#8f7768]">Sollnispay</p>
                    <h1 className="mt-1 text-lg font-semibold">Transaction receipt</h1>
                    <p
                      className={`mt-5 text-3xl font-semibold ${
                        isCredit(tx) ? "text-[#ffb36b]" : "text-white"
                      }`}
                    >
                      {isCredit(tx) ? "+" : "-"}
                      {naira(tx.amount)}
                    </p>
                    <div className="mt-2">
                      <StatusBadge status={tx.status} />
                    </div>
                  </div>

                  <div className="mt-6">
                    <Row label="Description" value={tx.description} />
                    <Row label="Type" value={tx.type?.replace(/_/g, " ")} />
                    <Row
                      label="Date"
                      value={new Date(tx.createdAt).toLocaleString("en-NG", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    />
                    <Row label="Transaction ID" value={getTxnId(tx)} />
                  </div>

                  <p className="mt-6 text-center text-[11px] text-[#8f7768]">
                    Keep this receipt as proof of payment. Questions? Contact Sollnispay support.
                  </p>
                </div>
              </div>

              <div className="print:hidden mt-5 grid grid-cols-2 gap-3">
                <button
                  onClick={share}
                  disabled={sharing}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#e8563a] py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Share2 size={16} /> {sharing ? "Preparing…" : "Share"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm text-[#d8c3b6]"
                >
                  <Printer size={16} /> Save as PDF
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}