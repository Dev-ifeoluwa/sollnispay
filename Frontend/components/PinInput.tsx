"use client";

import { useEffect, useRef } from "react";

const LENGTH = 4;

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** read out by screen readers, e.g. "Current PIN" */
  label: string;
  disabled?: boolean;
  autoFocus?: boolean;
};

/**
 * Four boxes that behave like one 4-digit field. The parent only keeps a string
 * (for example "12"), so one page can hold several of these without any
 * per-box state.
 */
export default function PinInput({ value, onChange, label, disabled, autoFocus }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  const focusBox = (i: number) =>
    refs.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();

  const handleChange = (raw: string, i: number) => {
    // take the last character typed, so typing over a filled box replaces it
    const digit = raw.replace(/\D/g, "").slice(-1);
    if (!digit) {
      onChange(value.slice(0, i) + value.slice(i + 1));
      return;
    }
    onChange((value.slice(0, i) + digit + value.slice(i + 1)).slice(0, LENGTH));
    if (i < LENGTH - 1) focusBox(i + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, i: number) => {
    // Backspace in an empty box: delete the previous digit and move back
    if (e.key === "Backspace" && !value[i] && i > 0) {
      e.preventDefault();
      onChange(value.slice(0, i - 1) + value.slice(i));
      focusBox(i - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (!digits) return;
    e.preventDefault();
    onChange(digits);
    focusBox(digits.length >= LENGTH ? LENGTH - 1 : digits.length);
  };

  return (
    <div className="flex justify-start gap-3" role="group" aria-label={label}>
      {Array.from({ length: LENGTH }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={value[i] ?? ""}
          disabled={disabled}
          aria-label={`${label}, digit ${i + 1}`}
          onChange={(e) => handleChange(e.target.value, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className="h-12 w-12 rounded-xl border border-white/[0.1] bg-white/[0.06] text-center text-lg font-semibold text-[#fbf3ec] outline-none transition focus:border-[#ff7a3d] disabled:opacity-50"
        />
      ))}
    </div>
  );
}