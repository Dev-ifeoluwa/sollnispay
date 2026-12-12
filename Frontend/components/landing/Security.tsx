import { ShieldCheck } from "lucide-react";
import Reveal from "./Reveal";
import { CheckList, SectionHead, wrap, sectionPad } from "./ui";

export default function Security() {
  return (
    <section id="security" className={sectionPad}>
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}>
        <Reveal>
          <SectionHead eyebrow="Security" title="Your money stays" accent="protected" sub="Every purchase is confirmed with your own transaction PIN." />
          <CheckList items={["Transaction PIN on every payment", "Account lock after repeated wrong PIN attempts", "Email one-time codes to reset password or PIN", "Biometric login and two-factor authentication coming soon"]} />
        </Reveal>
        <Reveal delay={150} className="flex justify-center">
          <div className="relative flex h-[300px] w-[300px] items-center justify-center lg:h-[380px] lg:w-[380px]" aria-hidden="true">
            <div className="absolute inset-0 animate-orbit rounded-full border-2 border-dashed border-line" />
            <div className="absolute inset-9 animate-orbit-rev rounded-full border-2 border-dashed border-brand lg:inset-[50px]" />
            <div className="absolute inset-20 animate-pulse-soft rounded-full bg-brand opacity-25 lg:inset-[110px]" />
            <span className="relative flex h-24 w-24 animate-float items-center justify-center rounded-[30px] bg-brand text-dark">
              <ShieldCheck size={48} />
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}