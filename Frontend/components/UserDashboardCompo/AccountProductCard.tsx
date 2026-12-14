// "use client";


// import { Products } from 'public/ProductList'
// import Link from "next/link";
// import { ArrowRight, Clock } from 'lucide-react';
// import toast, { Toaster } from "react-hot-toast";



// export default function AccountProductCard() {
//   const [featured, ...rest] = Products;
//   const sideItems = rest.slice(0, 2);
//   const gridItems = rest.slice(2);

//   const handleClick = (e: React.MouseEvent, comingSoon?: boolean) => {
//     if (comingSoon) {
//         e.preventDefault(); // stops navigation to the page
//         toast("Coming soon", {
//         icon: <Clock size={18} className="text-[#ff7a3d]" />,
//         id: "coming-soon",
//       });
//     }
//   };


//   return (
//     <div className="flex flex-col gap-4 py-4 sm:px-2">
//       <div className="flex items-center justify-between">
//         <h4 className="text-md sm:text-lg font-semibold italic font-serif text-[#fbf3ec]">
//           Services
//         </h4>
//         <Link
//           // href=""
//           href={"/User/Services"}
//           className="text-sm font-bold text-[#ff7a3d] hover:text-[#ffa06b] transition"
//         >
//           See all
//         </Link>
//       </div>

//       {/* Feature tile + stacked side tiles */}
//       {featured && (
//         <div className="grid grid-cols-2 gap-3 sm:gap-4">
//           <Link
//             href={featured.href}
//             onClick={(e) => handleClick(e, featured.comingSoon)}
//             className="row-span-2 flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#3a1c0d] to-[#241209] px-4 py-5 sm:px-5 sm:py-6 min-h-[190px] sm:min-h-[210px]"
//             >
//             <div>
//               <span className="inline-block text-[11px] font-bold text-[#f4b860] bg-[#f4b860]/15 px-2.5 py-1 rounded-full">
//                 Popular
//               </span>
//               <p className="mt-3 text-base sm:text-lg italic font-serif text-[#fbf3ec] leading-snug">
//                 {featured.Name}
//               </p>
//               {/* {featured.description && (
//                 <p className="mt-1.5 text-xs sm:text-sm text-[#8f7768] leading-relaxed">
//                   {featured.description}
//                 </p>
//               )} */}
//             </div>
//             <span className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#ff7a3d] text-[#1a0d05]">
//               <ArrowRight size={16} />
//             </span>
//           </Link>

//           <div className="flex flex-col gap-3 sm:gap-4">
//             {sideItems.map(({ Name, href, icon: Icon, comingSoon  }) => (
//               <Link
//                 href={href}
//                 key={Name}
//                 onClick={(e) => handleClick(e, comingSoon)}
//                 className="flex flex-1 flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#26140c] px-4 py-4 sm:px-5"
//               >
//                 <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff7a3d]/15 text-[#ff7a3d]">
//                   <Icon size={18} />
//                 </span>
//                 <p className="text-sm text-[#fbf3ec]">{Name}</p>
//               </Link>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Remaining tiles */}
//       {gridItems.length > 0 && (
//         <div className="grid grid-cols-3 gap-3 sm:gap-4">
//           {gridItems.map(({ Name, href, icon: Icon, comingSoon }) => (
//             <Link
//               href={href}
//               key={Name}
//               onClick={(e) => handleClick(e, comingSoon)}
//               className="flex flex-col items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#26140c] px-3 py-4 sm:px-4"
//             >
//               <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff7a3d]/15 text-[#ff7a3d]">
//                 <Icon size={18} />
//               </span>
//               <p className="text-sm text-[#fbf3ec]">{Name}</p>
//             </Link>
//           ))}
//         </div>
//       )}
//       <Toaster position="top-center" reverseOrder={false} />
//     </div>
//   );
// }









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
        <h4 className="font-serif text-[19px] text-sm md:text-md font-semibold italic text-[#fbf3ec]">Pay bills</h4>
        <Link href="/User/Services" className="text-[13px] font-semibold text-[#F67237] transition hover:text-[#ff9a5c]">
          See all
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {items.map(({ Name, href, icon: Icon, comingSoon }) => (
          <Link
            href={href}
            key={Name}
            onClick={(e) => handleClick(e, comingSoon)}
            className="relative flex h-[84px] flex-col items-center justify-center gap-2 rounded-[20px] border border-[#4F3427] bg-[#2A1811] text-center text-xs font-semibold text-[#fbf3ec] transition hover:border-[#F67237]"
          >
            {comingSoon && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F67237]" />}
            <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#3D2418] text-[#F67237]">
              <Icon size={20} />
            </span>
            <span className="max-w-full truncate px-1">{Name}</span>
          </Link>
        ))}
      </div>
      <Toaster position="top-center" reverseOrder={false} />
    </div>
  );
}