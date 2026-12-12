import { Plus } from "lucide-react";
import Reveal from "./Reveal";
import { CheckList, SectionHead, SpinBadge, wrap, sectionPad } from "./ui";

const old = ["Queue at a shop or juggle many apps", "Wait and hope the airtime arrives", "Unclear prices and surprise charges", "No record of what you paid"];
const now = ["One wallet for every bill", "Delivered in seconds", "See the price before you pay", "A receipt for every transaction"];

export default function Compare() {
  return (
    <section className={sectionPad}>
      <div className={wrap}>
        <Reveal>
          <SectionHead eyebrow="Why Sollnis" title="Skip the queue," accent="skip the stress" sub="See how paying for everyday things gets simpler." />
        </Reveal>
        <div className="relative lg:h-[440px]">
          <div className="-rotate-3 rounded-[28px] border border-line bg-card p-6 text-muted lg:absolute lg:left-[30px] lg:top-10 lg:w-[470px] lg:p-8">
            <div className="mb-4 text-[13px] font-bold tracking-widest">THE OLD WAY</div>
            <ul className="flex flex-col gap-4">
              {old.map((t) => (
                <li key={t} className="flex items-center gap-3 text-base lg:text-[17px]">
                  <Plus size={24} className="flex-none rotate-45" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative z-10 -mt-6 rotate-2 rounded-[28px] bg-brand p-6 text-dark shadow-[0_30px_60px_rgba(0,0,0,.45)] lg:absolute lg:left-[440px] lg:top-0 lg:mt-0 lg:w-[520px] lg:p-8">
            <div className="mb-4 text-[13px] font-bold tracking-widest">SOLLNIS PAY</div>
            <CheckList items={now} tone="dark" />
          </div>
          <SpinBadge text="THE BEST WAY · NO QUEUES · " size={110} bg="#FBF3EA" className="absolute -top-14 right-2 z-20 lg:left-[930px] lg:right-auto lg:-top-10" />
        </div>
      </div>
    </section>
  );
}