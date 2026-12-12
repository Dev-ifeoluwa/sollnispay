import Reveal from "./Reveal";
import { wrap, sectionPad } from "./ui";

const steps = [
  ["01", "Create your account", "Sign up in minutes and set your transaction PIN."],
  ["02", "Fund your wallet", "Transfer to your own dedicated account number."],
  ["03", "Pay anything", "Data, bills, cards and gift cards in a few taps."],
];

export default function Steps() {
  return (
    <section id="how" className={`${sectionPad} pt-24 lg:pt-32`}>
      <div className={wrap}>
        <Reveal>
          <h2 className="mb-8 font-display text-[32px] font-bold leading-[1.1] lg:mb-12 lg:text-5xl">Up and running in three steps</h2>
        </Reveal>
        <div className="relative flex flex-col gap-7 border-l-2 border-dashed border-brand pl-5 lg:flex-row lg:gap-16 lg:border-l-0 lg:pl-0">
          <svg className="absolute left-0 top-9 hidden w-full lg:block" height="4" aria-hidden="true">
            <line x1="40" y1="2" x2="95%" y2="2" stroke="#F58A1F" strokeWidth="2" strokeDasharray="8 10" className="animate-flow" />
          </svg>
          {steps.map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 120} className="relative flex-1">
              <div className="font-display text-5xl font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_#F58A1F] lg:text-7xl">{n}</div>
              <h3 className="mb-1.5 mt-3 font-display text-[22px] font-bold">{t}</h3>
              <p className="text-[15px] leading-normal text-muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}