import { Wifi, Smartphone, Tv, Zap, Gift, ArrowLeftRight, CreditCard, Sun } from "lucide-react";
import Reveal from "./Reveal";
import { SectionHead, wrap, sectionPad } from "./ui";

const services = [
  { icon: Wifi, title: "Mobile data", text: "All major networks, delivered fast." },
  { icon: Smartphone, title: "Airtime", text: "Top up any line in seconds." },
  { icon: Tv, title: "Cable TV", text: "Renew your TV subscription." },
  { icon: Zap, title: "Electricity", text: "Pay prepaid and postpaid meters." },
  { icon: Gift, title: "Gift cards", text: "Buy and sell at clear rates.", soon: true },
  { icon: ArrowLeftRight, title: "Currency swap", text: "Hold and convert between wallets.", soon: true },
  { icon: CreditCard, title: "Virtual card", text: "A USD card for online spending.", soon: true },
  { icon: Sun, title: "Sollnis Solar", text: "Generators, installs and batteries." },
];

export default function Services() {
  return (
    <section id="services" className={sectionPad}>
      <div className={wrap}>
        <Reveal>
          <SectionHead eyebrow="Services" title="Every bill," accent="one wallet" sub="Pay for the things you use every day without switching apps." />
        </Reveal>
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-6">
          {services.map(({ icon: Icon, title, text, soon }, i) => (
            <Reveal key={title} delay={(i % 4) * 80}>
              <div className="group h-full rounded-3xl border border-line bg-card p-[18px] transition-all duration-300 hover:-translate-y-2 hover:border-brand lg:p-6">
                <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-card2 text-brand transition-all duration-700 group-hover:bg-brand group-hover:text-dark group-hover:[transform:rotateY(360deg)]">
                  <Icon size={26} />
                </span>
                <h3 className="mb-1.5 mt-4 font-display text-[17px] font-bold lg:text-xl">
                  {title}
                  {soon && <span className="ml-2 rounded-[10px] bg-brand px-2 py-[3px] align-middle font-sans text-[11px] font-bold text-dark">Soon</span>}
                </h3>
                <p className="text-[13px] leading-normal text-muted lg:text-sm">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}