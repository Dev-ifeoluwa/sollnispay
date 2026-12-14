"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, CreditCard, Home, List, User } from "lucide-react";

// Change the Home link to wherever your dashboard page lives
const HOME_HREF = "/User/Dashboard";

const items = [
  { label: "Home", href: HOME_HREF, icon: Home },
  { label: "Activity", href: "/User/Transactions", icon: List },
  null, // centre button
  { label: "Cards", href: "/User/Card", icon: CreditCard },
  { label: "Profile", href: "/User/Profile", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#4F3427] bg-[#2A1811] justify-center shadow-gray-500 shadow-sm mx-auto w-full md:max-w-2xl md:px-0">
      <div className="mx-auto flex h-20 max-w-[480px] items-start px-2 pt-3">
        {items.map((it) =>
          it === null ? (
            <Link
              key="pay"
              href="/User/Services"
              aria-label="Pay and swap"
              className="-mt-8 flex h-[60px] w-[60px] flex-none items-center justify-center rounded-full border-4 border-[#130A07] bg-gradient-to-b from-[#F67237] to-[#DA5B24] text-[#130A07] shadow-[0_10px_30px_rgba(246,114,55,.45)]"
            >
              <ArrowLeftRight size={26} />
            </Link>
          ) : (
            <Link
              key={it.label}
              href={it.href}
              className={`flex flex-1 flex-col items-center gap-1 text-[11px] ${
                pathname === it.href ? "font-semibold text-[#F67237]" : "text-[#C9A892]"
              }`}
            >
              <it.icon size={22} />
              {it.label}
            </Link>
          )
        )}
      </div>
    </nav>
  );
}