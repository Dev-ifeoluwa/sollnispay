// "use client";

// import { useEffect, useRef, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { toPng } from "html-to-image";
// import { ArrowLeft, CheckCircle2, Clock, Share2, Printer, XCircle } from "lucide-react";
// import Preloader from "components/preloader";

// const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// type Tx = {
//   id: number;
//   type?: string;
//   amount: number;
//   description?: string;
//   status?: string; // SUCCESS | PENDING | FAILED | REVERSED
//   providerRef?: string | null; // the real reference stored in the database
//   createdAt: string;
// };

// const naira = (n: number) =>
//   new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(Math.abs(n));

// // Same rule your Recent activity list uses to decide + or -
// const isCredit = (tx: Tx) => /FUNDING|CREDIT|REFUND/i.test(tx.type ?? "");

// // Transaction ID = the providerRef from the database
// const getTxnId = (tx: Tx) => tx.providerRef || String(tx.id);

// // Tiled, rotated "SOLLNISPAY" watermark (shows in the shared image and in the PDF)
// const watermarkSvg = encodeURIComponent(
//   `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='130'>
//      <text x='100' y='65' text-anchor='middle' transform='rotate(-25 100 65)'
//        font-family='Arial, sans-serif' font-size='16' font-weight='700'
//        letter-spacing='3' fill='white' fill-opacity='0.06'>SOLLNISPAY</text>
//    </svg>`
// );

// function StatusBadge({ status = "" }: { status?: string }) {
//   const s = status.toUpperCase();
//   if (s === "SUCCESS" || s === "SUCCESSFUL" || s === "COMPLETED")
//     return (
//       <span className="inline-flex items-center gap-1.5 text-green-400 text-sm font-medium">
//         <CheckCircle2 size={16} /> Successful
//       </span>
//     );
//   if (s === "FAILED" || s === "REVERSED")
//     return (
//       <span className="inline-flex items-center gap-1.5 text-red-400 text-sm font-medium">
//         <XCircle size={16} /> {s === "FAILED" ? "Failed" : "Reversed"}
//       </span>
//     );
//   return (
//     <span className="inline-flex items-center gap-1.5 text-[#ffb36b] text-sm font-medium">
//       <Clock size={16} /> Pending
//     </span>
//   );
// }

// function Row({ label, value }: { label: string; value?: string }) {
//   if (!value) return null;
//   return (
//     <div className="flex items-start justify-between gap-4 py-3 border-b border-white/5 last:border-0">
//       <span className="text-sm text-[#8f7768]">{label}</span>
//       <span className="text-sm text-[#fbf3ec] text-right break-all">{value}</span>
//     </div>
//   );
// }

// export default function ReceiptPage() {
//   const { id } = useParams<{ id: string }>();
//   const router = useRouter();
//   const receiptRef = useRef<HTMLDivElement>(null);

//   const [tx, setTx] = useState<Tx | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [sharing, setSharing] = useState(false);

//   useEffect(() => {
//     const load = async () => {
//       try {
//         const res = await fetch(`${API_URL}/transactions/${id}`, {
//           headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
//         });
//         if (res.status === 401) {
//           router.replace("/Account/Signin");
//           return;
//         }
//         if (!res.ok) {
//           setError(res.status === 404 ? "Receipt not found." : "Could not load this receipt.");
//           return;
//         }
//         setTx(await res.json());
//       } catch {
//         setError("Something went wrong. Please try again.");
//       } finally {
//         setLoading(false);
//       }
//     };
//     load();
//   }, [id, router]);

//   // Turn the receipt card into a PNG file
//   const makeImageFile = async () => {
//     if (!receiptRef.current || !tx) return null;
//     const dataUrl = await toPng(receiptRef.current, {
//       pixelRatio: 3, // sharp on WhatsApp
//       cacheBust: true,
//       backgroundColor: "#26140c",
//     });
//     const blob = await (await fetch(dataUrl)).blob();
//     return new File([blob], `sollnispay-receipt-${getTxnId(tx)}.png`, { type: "image/png" });
//   };

//   const download = (file: File) => {
//     const url = URL.createObjectURL(file);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = file.name;
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   const share = async () => {
//     if (!tx || sharing) return;
//     setSharing(true);
//     try {
//       const file = await makeImageFile();
//       if (!file) return;

//       if (navigator.canShare?.({ files: [file] })) {
//         await navigator.share({
//           files: [file],
//           title: "Sollnispay receipt",
//           text: `Sollnispay receipt - ${naira(tx.amount)}`,
//         });
//       } else {
//         // desktop / browsers without file sharing: download the image instead
//         download(file);
//       }
//     } catch (e: any) {
//       if (e?.name !== "AbortError") alert("Could not share receipt. Please try again.");
//     } finally {
//       setSharing(false);
//     }
//   };

//   return (
//     <>
//       {/* {loading && <Preloader />} */}

//       <main className="min-h-screen bg-[#0d0806] text-[#fbf3ec] px-4 py-6 print:bg-[#0d0806] [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
//         <div className="w-full mx-auto">
//           <button
//             onClick={() => router.back()}
//             className="print:hidden flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/[0.06] border border-white/[0.08] text-[#d8c3b6] hover:text-white transition"
//           >
//             <ArrowLeft size={16} />
//           </button>

//           {!loading && error && <p className="text-center text-[#e8563a] mt-20">{error}</p>}

//           {tx && (
//             <>
//               {/* Receipt card: this exact element becomes the shared image */}
//               <div
//                 ref={receiptRef}
//                 className="relative overflow-hidden rounded-2xl mt-10 bg-[#26140c] border border-white/10 p-6 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
//               >
//                 {/* Watermark layer */}
//                 <div
//                   aria-hidden
//                   className="pointer-events-none absolute inset-0"
//                   style={{ backgroundImage: `url("data:image/svg+xml,${watermarkSvg}")` }}
//                 />

//                 {/* Content sits above the watermark */}
//                 <div className="relative z-10">
//                   <div className="text-center">
//                     <p className="text-xs uppercase tracking-widest text-[#8f7768]">Sollnispay</p>
//                     <h1 className="mt-1 text-lg font-semibold">Transaction receipt</h1>
//                     <p
//                       className={`mt-5 text-3xl font-semibold ${
//                         isCredit(tx) ? "text-[#ffb36b]" : "text-white"
//                       }`}
//                     >
//                       {isCredit(tx) ? "+" : "-"}
//                       {naira(tx.amount)}
//                     </p>
//                     <div className="mt-2">
//                       <StatusBadge status={tx.status} />
//                     </div>
//                   </div>

//                   <div className="mt-6">
//                     <Row label="Description" value={tx.description} />
//                     <Row label="Type" value={tx.type?.replace(/_/g, " ")} />
//                     <Row
//                       label="Date"
//                       value={new Date(tx.createdAt).toLocaleString("en-NG", {
//                         dateStyle: "medium",
//                         timeStyle: "short",
//                       })}
//                     />
//                     <Row label="Transaction ID" value={getTxnId(tx)} />
//                   </div>

//                   <p className="mt-6 text-center text-[11px] text-[#8f7768]">
//                     Keep this receipt as proof of payment. Questions? Contact Sollnispay support.
//                   </p>
//                 </div>
//               </div>

//               <div className="print:hidden mt-5 grid grid-cols-2 gap-3">
//                 <button
//                   onClick={share}
//                   disabled={sharing}
//                   className="flex items-center justify-center gap-2 rounded-xl bg-[#e8563a] py-3 text-sm font-semibold text-white disabled:opacity-60"
//                 >
//                   <Share2 size={16} /> {sharing ? "Preparing…" : "Share"}
//                 </button>
//                 <button
//                   onClick={() => window.print()}
//                   className="flex items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm text-[#d8c3b6]"
//                 >
//                   <Printer size={16} /> Save as PDF
//                 </button>
//               </div>
//             </>
//           )}
//         </div>
//       </main>
//     </>
//   );
// }







"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toPng } from "html-to-image";
import { ArrowLeft, CheckCircle2, Clock, Share2, Printer, XCircle } from "lucide-react";
import Preloader from "components/preloader";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const BRAND = "#e6c7c1";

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

// Same rule your Recent activity list uses to decide credit or debit
const isCredit = (tx: Tx) => /FUNDING|CREDIT|REFUND/i.test(tx.type ?? "");

// Transaction ID = the providerRef from the database
const getTxnId = (tx: Tx) => tx.providerRef || String(tx.id);

const formatDate = (d: string | Date) =>
  new Date(d).toLocaleString("en-NG", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

// Tiled "Sollnispay" watermark (shows in the shared image and in the PDF)
const watermarkSvg = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='170' height='110'>
     <g transform='rotate(-25 85 55)'>
       <text x='56' y='58' font-family='Arial, sans-serif' font-size='15'
         font-weight='700' fill='${BRAND}' fill-opacity='0.10'>Sollnispay</text>
     </g>
   </svg>`
);

function Status({ status = "" }: { status?: string }) {
  const s = status.toUpperCase();
  if (s === "SUCCESS" || s === "SUCCESSFUL" || s === "COMPLETED")
    return (
      <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-green-600">
        <CheckCircle2 size={18} /> Successful
      </span>
    );
  if (s === "FAILED" || s === "REVERSED")
    return (
      <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-red-600">
        <XCircle size={18} /> {s === "FAILED" ? "Failed" : "Reversed"}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-amber-600">
      <Clock size={18} /> Pending
    </span>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-6 py-3">
      <span className="shrink-0 text-[13px] text-gray-300">{label}</span>
      <span className="break-all text-right text-[13px] font-semibold text-gray-900">{value}</span>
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

  // Turn the receipt into a PNG file
  const makeImageFile = async () => {
    if (!receiptRef.current || !tx) return null;
    const dataUrl = await toPng(receiptRef.current, {
      pixelRatio: 3, // sharp on WhatsApp
      cacheBust: true,
      backgroundColor: "#ffffff",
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

  return (
    <>
      {/* A4 page setup + clean white page when printing */}
      <style>{`
        @media print {
          @page { size: A4; margin: 16mm; }
          html, body { background: #ffffff !important; }
        }
      `}</style>

      {/* {loading && <Preloader />} */}

      <main className="min-h-screen bg-[#0d0806] text-[#fbf3ec] px-4 py-6 print:bg-white print:p-0 print:min-h-0 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
        <div className="mx-auto w-full max-w-[440px]">
          <button
            onClick={() => router.back()}
            className="print:hidden flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.06] text-[#d8c3b6] transition hover:text-white sm:h-10 sm:w-10"
          >
            <ArrowLeft size={16} />
          </button>

          {!loading && error && <p className="mt-20 text-center text-[#e8563a]">{error}</p>}

          {tx && (
            <>
              {/* Outer wrapper gives rounded corners on screen; the inner ref is what gets exported */}
              <div className="mt-8 overflow-hidden rounded-2xl shadow-2xl print:mt-0 print:rounded-none print:shadow-none print:border print:border-gray-200">
                <div
                  ref={receiptRef}
                  className="relative bg-[linear-gradient(180deg,#1a0f0a_0%,#0e0704_40%,#0a0503_100%)] text-gray-400 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
                >
                  {/* Watermark layer */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundImage: `url("data:image/svg+xml,${watermarkSvg}")` }}
                  />

                  <div className="relative z-10 px-5 pb-6 pt-5">
                    {/* Header: logo left, title right */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {/* <div
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-base font-bold text-white"
                          style={{ backgroundColor: BRAND }}
                        >
                          S
                        </div> */}
                        <span
                          className="text-[19px] font-extrabold tracking-tight"
                          style={{ color: BRAND }}
                        >
                          Sollnispay
                        </span>
                      </div>
                      <span className="text-[15px] font-semibold text-gray-300">
                        Transaction Receipt
                      </span>
                    </div>

                    {/* Amount, status, date */}
                    <div className="mt-9 text-center">
                      <p className="text-[34px] font-extrabold leading-none text-gray-300">
                        {naira(tx.amount)}
                      </p>
                      <div className="mt-3">
                        <Status status={tx.status} />
                      </div>
                      <p className="mt-2 text-[13px] text-gray-300">{formatDate(tx.createdAt)}</p>
                    </div>

                    {/* Details */}
                    <div className="mt-8 divide-y divide-gray-100 rounded-xl border border-gray-100 bg-gray-800 px-4">
                      <Row label="Description" value={tx.description} />
                      <Row label="Transaction Type" value={tx.type?.replace(/_/g, " ")} />
                      <Row label="Entry" value={isCredit(tx) ? "Credit" : "Debit"} />
                      <Row label="Transaction No." value={getTxnId(tx)} />
                      <Row label="Transaction Date" value={formatDate(tx.createdAt)} />
                    </div>

                    {/* Promo footer, in the OPay style */}
                    <div
                      className="mt-6 rounded-xl px-4 py-3.5"
                      style={{ backgroundColor: "#2b2222" }}
                    >
                      <p className="text-[13px] font-bold" style={{ color: BRAND }}>
                        Enjoy a better life with Sollnispay.
                      </p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-gray-500">
                        Buy data and airtime, pay your bills, fund your wallet and send money
                        in seconds.
                      </p>
                    </div>

                    <p className="mt-4 text-center text-[10.5px] leading-relaxed text-gray-400">
                      This receipt is system-generated and serves as proof of payment.
                      For help, contact Sollnispay support and quote the Transaction No.
                    </p>
                  </div>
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
                  onClick={savePdf}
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