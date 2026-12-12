import Reveal from "./Reveal";
import { SectionHead, wrap, sectionPad } from "./ui";

const plans = [
  ["MTN 1GB", "₦640"],
  ["MTN 2GB", "₦1,260"],
  ["MTN 5GB", "₦3,150"],
  ["MTN 10GB", "₦6,300"],
];

export default function Pricing() {
  return (
    <section id="pricing" className={`${sectionPad} bg-card`}>
      <div className={wrap}>
        <Reveal>
          <SectionHead eyebrow="Pricing" title="Clear prices," accent="no surprises" sub="You see the full price before you pay. Sample prices shown; live prices appear in the app." />
        </Reveal>
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-6">
          {plans.map(([name, price], i) => (
            <Reveal key={name} delay={i * 90}>
              <div className="glow-card transition-transform duration-500 hover:-translate-y-2.5 hover:-rotate-1">
                <div className="relative h-full rounded-3xl bg-card2 p-5 lg:p-[22px]">
                  <div className="text-[13px] text-muted">{name}</div>
                  <div className="my-1.5 font-display text-[28px] font-bold lg:text-4xl">{price}</div>
                  <div className="text-[13px] text-brand">30 days</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}