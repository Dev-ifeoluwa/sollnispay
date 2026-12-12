import Reveal from "./Reveal";
import { CheckList, SectionHead, wrap, sectionPad } from "./ui";

export default function VirtualCard() {
  return (
    <section className={sectionPad}>
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}>
        <Reveal className="lg:order-2">
          <SectionHead eyebrow="Sollnis Card · Coming soon" title="A virtual card for" accent="online spending" sub="Create a USD virtual card inside the app and use it for subscriptions, shopping and more." />
          <CheckList items={["Freeze and unfreeze in one tap", "Fund it from your wallet", "Set it up in minutes"]} />
        </Reveal>
        <Reveal delay={150} className="lg:order-1">
          <div className="relative mx-auto h-[290px] w-full max-w-[380px] [perspective:1000px]">
            <div className="absolute left-11 top-5 h-[200px] w-[320px] rotate-[7deg] rounded-[26px] bg-brand" />
            <div className="absolute left-0 top-[50px] flex h-[200px] w-[320px] animate-tilt flex-col justify-between overflow-hidden rounded-[26px] border border-line bg-card2 p-[22px]">
              <div className="flex justify-between">
                <span className="h-7 w-10 rounded-[7px] bg-brand" />
                <span className="font-display font-bold text-brand">USD</span>
              </div>
              <div className="font-display text-xl font-bold tracking-[2px]">•••• •••• •••• 4821</div>
              <div className="flex justify-between text-xs"><span>YOUR NAME</span><span>09/29</span></div>
              <div className="pointer-events-none absolute inset-y-0 left-0 w-[50px] animate-sheen bg-white/[0.07]" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}