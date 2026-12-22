'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const CREATION_FEE_USD = 6;
const VERIFY_ROUTE = '/User/Card'; // change if your verify page lives somewhere else
// const VERIFY_ROUTE = '/User/Card/Verify'; // change if your verify page lives somewhere else

const NEEDS = [
  'Your BVN',
  'A valid ID: NIN, passport, voter\u2019s card or driver\u2019s license',
  'A clear selfie',
];

// A simple full-screen loader that lives in this file, so the page does not depend on any other component.
// function PageLoader() {
//   return (
//     <div
//       className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1a0f0a]"
//       role="status"
//       aria-label="Loading"
//     >
//       <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500/25 border-t-orange-500" />
//     </div>
//   );
// }

function CheckIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

// ===== THE SOLLNIS CARD =====
function SollnisCard() {
  return (
    <div
      className="relative mx-auto aspect-[1.586/1] w-full max-w-md overflow-hidden rounded-3xl text-[#FFF3E6] ring-1 ring-[#FFC48A]/30"
      style={{ background: 'linear-gradient(135deg, #2B160C 0%, #6B3416 45%, #E8650A 100%)' }}
    >
      {/* sun rings */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 440 277"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {[60, 100, 140, 180].map((r, i) => (
          <circle
            key={r}
            cx="420"
            cy="60"
            r={r}
            fill="none"
            stroke="#FFC48A"
            strokeOpacity={0.18 - i * 0.03}
            strokeWidth="1.5"
          />
        ))}
        <circle cx="350" cy="280" r="150" fill="#F58220" fillOpacity="0.22" />
        <circle cx="380" cy="310" r="110" fill="#FFB066" fillOpacity="0.16" />
      </svg>

      <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
        {/* top row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src="/favicon.ico" alt="Sollnispay logo" height={23} width={23} />
            <span className="text-base font-medium tracking-wide">Sollnispay</span>
          </div>
          <span className="rounded-full bg-[#FFF3E6]/20 px-3 py-1 text-xs text-[#FFE2C2]">Virtual</span>
        </div>

        {/* chip + contactless */}
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 50 38" className="h-9 w-12" aria-hidden="true">
            <rect width="50" height="38" rx="7" fill="#F2B866" />
            <path d="M0 13H50M0 25H50M25 0V38" stroke="#B97A2E" strokeWidth="1" fill="none" />
            <rect x="15" y="13" width="20" height="12" rx="3" fill="#F2B866" stroke="#B97A2E" strokeWidth="1" />
          </svg>
          <svg
            viewBox="0 0 30 44"
            className="h-9 w-6"
            fill="none"
            stroke="#FFE2C2"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2 14q8 10 0 20" />
            <path d="M11 8q13 16 0 32" />
            <path d="M20 2q18 22 0 44" />
          </svg>
        </div>

        {/* number */}
        <p className="font-mono text-[clamp(1rem,5.2vw,1.4rem)] font-medium tracking-[0.12em]">
          •••• •••• •••• ••••
        </p>

        {/* bottom row */}
        <div className="flex items-end justify-between">
          <div className="flex gap-8">
            <div>
              <p className="text-[11px] text-[#F6C9A0]">Card holder</p>
              <p className="text-sm font-medium sm:text-[15px]">*****</p>
            </div>
            <div>
              <p className="text-[11px] text-[#F6C9A0]">Expires</p>
              <p className="text-sm font-medium sm:text-[15px]">••/••</p>
            </div>
          </div>
          <div className="flex" aria-hidden="true">
            <span className="h-7 w-7 rounded-full bg-[#2B160C]/60" />
            <span className="-ml-2.5 h-7 w-7 rounded-full bg-[#FFD9A8]/90" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== page =====
export default function VirtualCardLandingPage() {
  const router = useRouter();
  // const [ready, setReady] = useState(false);

  // No token means the user is logged out, so send them to sign in.
  // Otherwise the page is ready and the loader goes away.
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/Account/Signin');
      return;
    }
    // setReady(true);
  }, [router]);

  return (
    <>
       {/* {!ready && (
          <div>
              <Preloader />
          </div>
        )}
       */}

      <main className="flex min-h-dvh flex-col bg-[#1a0f0a] px-4 pt-6 text-white">
        <div className="mx-auto w-full flex-1 space-y-6 pb-6">
          <header className="mb-10 flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#3a2a20] bg-[#261a13] text-[#f3e9df] transition hover:bg-[#32231a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a45b]"
              aria-label="Go back"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <h1 className="font-serif text-lg font-semibold italic text-[#fbf3ec] sm:text-xl">Virtual card</h1>
          </header>

          <SollnisCard />

          <div className="mx-auto w-full max-w-xl space-y-8">
            {/* fee */}
            <section className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4">
              <div>
                <p className="text-sm font-semibold">One-time card creation fee</p>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Charged once when your card is created. Funding your card is separate, and you will see the cost
                  before you confirm.
                </p>
              </div>
              <p className="shrink-0 text-3xl font-bold text-orange-400">${CREATION_FEE_USD}</p>
            </section>

            {/* what you need */}
            <section className="space-y-3 rounded-2xl border border-white/10 bg-[#241510] p-4">
              <h2 className="font-semibold">What you will need</h2>
              <ul className="space-y-2">
                {NEEDS.map((n) => (
                  <li key={n} className="flex items-start gap-2 text-sm text-white/75">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                    {n}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* call to action: sticks to the bottom of the page */}
        <div className="sticky bottom-0 z-40 -mx-4 mb-3 bg-[#1a0f0a] px-4 pb-5 pt-4">
          <div className="mx-auto w-full max-w-xl">
            <button
              onClick={() => router.push(VERIFY_ROUTE)}
              className="w-full rounded-xl bg-orange-500 mb-10 py-3.5 font-semibold text-black transition active:scale-[0.98]"
            >
              Get your card
            </button>
          </div>
        </div>
      </main>
    </>
  );
}