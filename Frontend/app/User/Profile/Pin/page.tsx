"use client";

import ForgotPinSheet from "components/ForgotPinSheet";
import PinInput from "components/PinInput";
import Preloader from "components/preloader";
import { isWeakPin } from "lib/pin";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

// Where users without a PIN go to create one. Change this if your Set PIN page lives elsewhere.
const SET_PIN_ROUTE = "/Account/CreatePin";

// Same pattern as your other pages: token from localStorage, sent as a Bearer header.
function apiFetch(path: string, init: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
}

const errorMessage = (data: any, fallback: string) =>
  (Array.isArray(data?.message) ? data.message[0] : data?.message) || fallback;

export default function ChangePinPage() {
  const router = useRouter();

  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  // find out whether this user has a PIN yet
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.push("/Account/Signin");
      return;
    }

    let cancelled = false;
    setLoadError(false);

    apiFetch("/profile")
      .then(async (res) => {
        if (res.status === 401) {
          router.push("/Account/Signin");
          return;
        }
        if (!res.ok) throw new Error("load failed");
        const data = await res.json();
        if (!cancelled) setHasPin(!!data?.hasPin);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [router, reloadKey]);

  const complete = currentPin.length === 4 && newPin.length === 4 && confirmPin.length === 4;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!complete) {
      toast.error("Enter all three PINs.");
      return;
    }
    if (isWeakPin(newPin)) {
      toast.error("That PIN is too easy to guess. Avoid 1111, 1234 or 1212.");
      return;
    }
    if (newPin === currentPin) {
      toast.error("Your new PIN must be different from your current PIN.");
      return;
    }
    if (newPin !== confirmPin) {
      toast.error("The new PINs do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/pin/change", {
        method: "POST",
        body: JSON.stringify({ currentPin, newPin }),
      });
      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        toast.error("Your session expired. Log in again.");
        router.push("/Account/Signin");
        return;
      }

      if (!res.ok) {
        // wrong current PIN, PIN locked after too many tries, weak PIN...
        toast.error(errorMessage(data, "Could not change your PIN. Please try again."));
        setCurrentPin("");
        return;
      }

      toast.success("PIN changed.");
      router.push("/User/Profile");
    } catch {
      toast.error("Something went wrong. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  if (hasPin === null && !loadError) return <Preloader />;

  return (
    <>
      <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#1a0f0a_0%,#0e0704_40%,#0a0503_100%)]">
        <div className="pointer-events-none absolute -top-16 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#ff7a3d]/25 blur-2xl" />

        <div className="relative z-10 mx-auto w-full max-w-2xl px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:max-w-3xl">
          {/* Top bar */}
          <div className="mb-6 flex items-center gap-3">
            <button
              onClick={() => router.push("/User/Profile")}
              aria-label="Back to profile"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.06] text-[#d8c3b6] transition hover:text-white sm:h-10 sm:w-10"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="font-serif text-lg font-semibold italic text-[#fbf3ec] sm:text-xl">
              Transaction PIN
            </h1>
          </div>

          {loadError ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#26140c] px-4 py-10">
              <p className="text-center text-xs text-[#e8563a]">
                Could not load your PIN status. Check your connection and try again.
              </p>
              <button
                onClick={() => setReloadKey((k) => k + 1)}
                className="rounded-full border border-white/[0.1] px-4 py-2 text-xs font-bold text-[#fbf3ec]"
              >
                Try again
              </button>
            </div>
          ) : hasPin === false ? (
            <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#26140c] px-5 py-6">
              <div>
                <p className="text-sm font-semibold text-[#fbf3ec]">You haven&apos;t set a PIN yet</p>
                <p className="mt-1 text-xs leading-relaxed text-[#8f7768]">
                  Your 4-digit PIN confirms every payment and transfer. Set one to start spending
                  from your wallet.
                </p>
              </div>
              <button
                onClick={() => router.push(SET_PIN_ROUTE)}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] py-3.5 text-sm font-bold text-[#1a0d05] shadow-lg shadow-orange-900/40"
              >
                Set PIN
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-6 rounded-2xl border border-white/[0.08] bg-[#26140c] px-4 py-5 sm:px-5"
            >
              <p className="text-xs leading-relaxed text-[#8f7768]">
                Your PIN confirms every payment and transfer. Enter your current PIN, then choose
                a new one.
              </p>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#d8c3b6]">Current PIN</span>
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    disabled={submitting}
                    className="text-xs font-semibold text-[#ff7a3d] disabled:opacity-50"
                  >
                    Forgot PIN
                  </button>
                </div>
                <PinInput
                  label="Current PIN"
                  value={currentPin}
                  onChange={setCurrentPin}
                  disabled={submitting}
                  autoFocus
                />
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold text-[#d8c3b6]">New PIN</span>
                <PinInput
                  label="New PIN"
                  value={newPin}
                  onChange={setNewPin}
                  disabled={submitting}
                />
                <p className="mt-2 text-[11.5px] text-[#8f7768]">
                  Avoid repeated digits (1111), sequences (1234) and patterns (1212).
                </p>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold text-[#d8c3b6]">
                  Confirm new PIN
                </span>
                <PinInput
                  label="Confirm new PIN"
                  value={confirmPin}
                  onChange={setConfirmPin}
                  disabled={submitting}
                />
              </div>

              <button
                type="submit"
                disabled={!complete || submitting}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] py-3.5 text-sm font-bold text-[#1a0d05] shadow-lg shadow-orange-900/40 transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Changing PIN…" : "Change PIN"}
              </button>
            </form>
          )}
        </div>
      </div>

      <ForgotPinSheet
        open={showForgot}
        onClose={() => setShowForgot(false)}
        onDone={() => {
          setShowForgot(false);
          router.push("/User/Profile");
        }}
      />

      <Toaster position="top-center" reverseOrder={false} />
    </>
  );
}