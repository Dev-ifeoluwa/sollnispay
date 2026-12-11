"use client";

import Preloader from "components/preloader";
import { ArrowLeft, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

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

const STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo",
  "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa",
  "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba",
  "Yobe", "Zamfara",
];

type ProfileData = {
  email: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  address: string | null;
  city: string | null;
  state: string | null;
  dateOfBirth: string | null;
};

type FormState = {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  dateOfBirth: string; // YYYY-MM-DD
};

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  state: "",
  dateOfBirth: "",
};

const toForm = (p: ProfileData): FormState => ({
  firstName: p.firstName ?? "",
  lastName: p.lastName ?? "",
  address: p.address ?? "",
  city: p.city ?? "",
  state: p.state ?? "",
  dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : "",
});

const inputClass =
  "w-full rounded-xl bg-white/[0.06] border border-white/[0.1] px-3.5 py-3 text-sm text-[#fbf3ec] placeholder:text-[#8f7768] outline-none transition focus:border-[#ff7a3d]";

export default function PersonalInformationPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saved, setSaved] = useState<FormState>(EMPTY); // last values the server has
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // youngest allowed date of birth (the server enforces 18+ as well)
  const maxDob = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().slice(0, 10);
  }, []);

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
        const data: ProfileData = await res.json();
        if (cancelled) return;
        setProfile(data);
        setForm(toForm(data));
        setSaved(toForm(data));
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [router, reloadKey]);

  const dirty = (Object.keys(form) as (keyof FormState)[]).some((k) => form[k] !== saved[k]);

  const setField =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || !dirty) return;

    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error("First name and last name are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch("/profile", {
        method: "PATCH",
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          // empty means "clear it", which the server expects as null
          address: form.address.trim() || null,
          city: form.city.trim() || null,
          state: form.state || null,
          dateOfBirth: form.dateOfBirth || null,
        }),
      });
      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        toast.error("Your session expired. Log in again.");
        router.push("/Account/Signin");
        return;
      }

      if (!res.ok) {
        toast.error(errorMessage(data, "Could not save your changes. Please try again."));
        return;
      }

      setProfile(data);
      setForm(toForm(data));
      setSaved(toForm(data));
      toast.success("Changes saved.");
    } catch {
      toast.error("Something went wrong. Please try again later.");
    } finally {
      setSaving(false);
    }
  };

  if (!profile && !loadError) return <Preloader />;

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
              Personal information
            </h1>
          </div>

          {!profile ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#26140c] px-4 py-10">
              <p className="text-center text-xs text-[#e8563a]">
                Could not load your details. Check your connection and try again.
              </p>
              <button
                onClick={() => setReloadKey((k) => k + 1)}
                className="rounded-full border border-white/[0.1] px-4 py-2 text-xs font-bold text-[#fbf3ec]"
              >
                Try again
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {/* Locked details */}
              <div>
                <p className="mb-2.5 px-1 text-xs font-bold text-[#8f7768]">Account details</p>
                <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#26140c]">
                  <LockedRow label="Email" value={profile.email} />
                  <LockedRow label="Phone number" value={profile.phoneNumber} />
                </div>
                <p className="mt-2 px-1 text-[11.5px] text-[#8f7768]">
                  Email and phone number can&apos;t be changed here.
                </p>
              </div>

              {/* Name + date of birth */}
              <div>
                <p className="mb-2.5 px-1 text-xs font-bold text-[#8f7768]">Your details</p>
                <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#26140c] px-4 py-5 sm:px-5">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="First name" htmlFor="firstName">
                      <input
                        id="firstName"
                        type="text"
                        value={form.firstName}
                        onChange={setField("firstName")}
                        autoComplete="given-name"
                        maxLength={50}
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Last name" htmlFor="lastName">
                      <input
                        id="lastName"
                        type="text"
                        value={form.lastName}
                        onChange={setField("lastName")}
                        autoComplete="family-name"
                        maxLength={50}
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <Field label="Date of birth" htmlFor="dateOfBirth">
                    <input
                      id="dateOfBirth"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={setField("dateOfBirth")}
                      max={maxDob}
                      autoComplete="bday"
                      className={`${inputClass} [color-scheme:dark]`}
                    />
                  </Field>
                </div>
              </div>

              {/* Address */}
              <div>
                <p className="mb-2.5 px-1 text-xs font-bold text-[#8f7768]">Address</p>
                <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#26140c] px-4 py-5 sm:px-5">
                  <Field label="Street address" htmlFor="address">
                    <input
                      id="address"
                      type="text"
                      value={form.address}
                      onChange={setField("address")}
                      placeholder="House number and street"
                      autoComplete="street-address"
                      maxLength={200}
                      className={inputClass}
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="City" htmlFor="city">
                      <input
                        id="city"
                        type="text"
                        value={form.city}
                        onChange={setField("city")}
                        autoComplete="address-level2"
                        maxLength={80}
                        className={inputClass}
                      />
                    </Field>
                    <Field label="State" htmlFor="state">
                      <select
                        id="state"
                        value={form.state}
                        onChange={setField("state")}
                        className={`${inputClass} cursor-pointer`}
                      >
                        <option className="text-black" value="">
                          Select state
                        </option>
                        {STATES.map((s) => (
                          <option key={s} className="text-black" value={s}>
                            {s === "FCT" ? "FCT (Abuja)" : s}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={!dirty || saving}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-br from-[#ff7a3d] to-[#c1440e] py-3.5 text-sm font-bold text-[#1a0d05] shadow-lg shadow-orange-900/40 transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </form>
          )}
        </div>
      </div>
      <Toaster position="top-center" reverseOrder={false} />
    </>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-[#d8c3b6]">
        {label}
      </label>
      {children}
    </div>
  );
}

function LockedRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
      <div className="min-w-0">
        <p className="text-[11.5px] text-[#8f7768]">{label}</p>
        <p className="truncate text-sm font-semibold text-[#fbf3ec]">{value}</p>
      </div>
      <Lock size={14} className="flex-shrink-0 text-[#8f7768]" />
    </div>
  );
}