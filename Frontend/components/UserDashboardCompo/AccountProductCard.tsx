"use client";

import { Products } from "public/ProductList";
import Link from "next/link";
import { Clock } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

// limit = how many tiles to show (the dashboard passes 4). Leave it out to show all of them.
export default function AccountProductCard({ limit }: { limit?: number }) {
  const items = typeof limit === "number" ? Products.slice(0, limit) : Products;

  const handleClick = (e: React.MouseEvent, comingSoon?: boolean) => {
    if (comingSoon) {
      e.preventDefault(); // stops navigation to the page
      toast("Coming soon", {
        icon: <Clock size={18} className="text-[#F67237]" />,
        id: "coming-soon",
      });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h4 className="font-serif text-[15px] font-semibold italic text-[#fbf3ec] sm:text-[19px]">Pay bills</h4>
        <Link href="/User/Services" className="whitespace-nowrap text-xs font-semibold text-[#F67237] sm:text-[13px]">
          See all
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {items.map(({ Name, href, icon: Icon, comingSoon }) => (
          <Link
            href={href}
            key={Name}
            onClick={(e) => handleClick(e, comingSoon)}
            className="relative flex h-[84px] flex-col items-center justify-center gap-2 rounded-[20px]  bg-[#2A1811] text-center text-xs font-semibold text-[#fbf3ec] transition hover:border-[#F67237]"
          >
            {comingSoon && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F67237]" />}
            <span className="flex h-9 w-9 items-center justify-center rounded-[13px] bg-[#3D2418] text-[#F67237]">
              <Icon size={14} />
            </span>
            <span className="max-w-full truncate px-1">{Name}</span>
          </Link>
        ))}
      </div>
      <Toaster position="top-center" reverseOrder={false} />
    </div>
  );
}