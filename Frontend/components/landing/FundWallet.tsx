import { Check } from "lucide-react";
import Reveal from "./Reveal";
import { Button, CheckList, SectionHead, wrap, sectionPad } from "./ui";

export default function FundWallet() {
  return (
    <section className={`${sectionPad} bg-card`}>
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}>
        <Reveal>
          <SectionHead eyebrow="Fund your wallet" title="Your own" accent="account number" sub="Every user gets a dedicated account number. Send money from any bank app and your wallet is credited automatically." />
          <CheckList items={["Instant crediting by bank transfer", "Card payment option on the funding page", "No middlemen, no waiting for approval"]} />
        </Reveal>
        <Reveal delay={150} className="mx-auto w-full max-w-[440px]">
          <div className="rounded-[28px] border border-line bg-dark p-6">
            <div className="text-[13px] text-muted">Fund wallet · Bank transfer</div>
            <div className="my-2.5 font-display text-[28px] font-bold tracking-wide lg:text-3xl">0123 456 789</div>
            <div className="text-[13px] text-muted">Sollnis Pay · Your name</div>
            <div className="mt-5 flex gap-2.5">
              <Button className="!h-[46px] flex-1 !px-0 text-sm">Copy number</Button>
              <Button variant="outline" className="!h-[46px] flex-1 !px-0 text-sm">Pay by card</Button>
            </div>
          </div>
          <div className="animate-toast mt-3.5 flex items-center gap-3 rounded-[18px] bg-cream px-4 py-3.5 text-dark">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand"><Check size={18} /></span>
            <span className="text-sm font-semibold">₦20,000 received</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}