import Image from "next/image";
import { Logo, wrap } from "./ui";
import Link from "next/link";

const cols = [
  ["Services", ["Mobile data", "Airtime", "Cable TV", "Electricity", "Sollnissolar"]],
  ["Company", ["About Sollnis Technologies", "Pricing", "Security", "FAQ"]],
  ["Contact", ["Omisanjana street sije road, Ado Ekiti, Ekiti State, Nigeria", "09136745664", "info.sollnistechnologies@gmail.com"]],
] as const;

export default function Footer() {
  return (
    <footer className="border-t border-line pb-8 pt-11">
      <div className={wrap}>
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:gap-10">
          <div>
            {/* <Logo /> */}
            <Link href="/Personal" className="flex items-center gap-2 text-xl font-bold text-[#fbf3ec]">
              <span className="rounded-full bg-[#0a0503] p-1 ring-1 ring-[#ff7a3d]/40">
                <Image src="/favicon.ico" alt="" height={22} width={22} />
              </span>
              <span>
                Sollnispay<span className="text-2xl text-[#ff7a3d]">.</span>
              </span>
            </Link>
            <p className="mt-3.5 max-w-[280px] text-sm leading-normal text-muted">Pay for data, airtime, TV and electricity from one wallet.</p>
          </div>
          {cols.map(([title, items]) => (
            <div key={title}>
              <div className="mb-3.5 text-sm font-bold">{title}</div>
              <ul className="flex flex-col gap-2.5 break-words text-sm text-muted">
                {items.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 text-[13px] text-muted">© 2026 Sollnis Technologies Ltd. All rights reserved.</div>
      </div>
    </footer>
  );
}