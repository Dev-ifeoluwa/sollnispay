"use client"

import { CreditCard, Check, Plus } from "lucide-react";
import PhoneMock from "./PhoneMock";
import { Button, FloatChip, SpinBadge, wrap } from "./ui";
import FancyHeading from "components/landing/HeroMirror";
import { useRouter } from "next/navigation";

export default function Hero() {
  const router = useRouter()

  const handleAccount = () => {
    router.push("/Account/loginaccount")
  }

  return (
    <section className="relative z-10">
      <div className="pointer-events-none absolute -left-40 top-32 h-[420px] w-[420px] animate-pulse-soft rounded-full bg-brand blur-[110px]" />
      <div className="pointer-events-none absolute right-0 top-40 h-[380px] w-[380px] animate-pulse-soft rounded-full bg-brand blur-[110px] [animation-duration:9s]" />

      <div className={`${wrap} relative grid items-center gap-10 py-8 lg:min-h-[680px] lg:grid-cols-[1.1fr_1fr] lg:py-16`}>
        <div>
          <div className="animate-rise inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs text-muted lg:text-[13px]">
            <span className="h-2 w-2 animate-pulse-soft rounded-full bg-brand" />
            Pay, swap and spend in one wallet
          </div>
          <FancyHeading />
          {/* <h1 className="animate-rise mt-5 font-display text-[48px] md:text-[80px] font-bold leading-none [animation-delay:.15s]">
            One app every transaction, <span className="font-accent text-[1em] font-normal italic tracking-normal text-brand">you need.</span>
          </h1> */}

          <p className="animate-rise mb-8 mt-5 w-full max-w-[500px] text-base leading-relaxed text-muted [animation-delay:.3s] lg:mt-6 lg:text-[19px]">
            Fund your wallet, buy data and airtime, pay bills, swap currencies and spend with a virtual card, all from Sollnispay.
          </p>
          <div className="animate-rise flex w-full flex-col gap-3 [animation-delay:.45s] sm:flex-row sm:gap-4">
            <Button
              onClick={handleAccount}
              className="w-full cursor-pointer animate-glowbtn whitespace-nowrap !px-0 sm:w-[190px]">
              Get started
            </Button>
            <Button 
              onClick={handleAccount}
              variant="outline" className="w-full whitespace-nowrap !px-0 sm:w-[220px]">
              See how it works
            </Button>
          </div>
        </div>
        <HeroVisual />
      </div>

      {/* <SpinBadge text="PAY · SWAP · SPEND · BILLS · " className="absolute -bottom-12 left-5 z-10 lg:-bottom-16 lg:left-24" size={130} /> */}
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto h-[350px] w-[300px] lg:h-[560px] lg:w-[560px]">
      <div className="absolute left-0 top-0 h-[560px] w-[560px] origin-top-left scale-[.625] lg:scale-100">
        <div className="absolute inset-10 animate-orbit rounded-full border border-dashed border-line">
          <span className="absolute -top-[7px] left-[233px] h-3.5 w-3.5 rounded-full bg-brand shadow-[0_0_20px_#F58A1F]" />
        </div>
        <div className="absolute inset-[90px] animate-orbit-rev rounded-full border border-dashed border-line">
          <span className="absolute -bottom-[7px] left-[183px] h-3.5 w-3.5 rounded-full bg-cream" />
        </div>

        <div className="absolute inset-0 [perspective:1100px]">
          <div className="animate-spin3d absolute left-[130px] top-[170px] h-[300px] w-[300px] [transform-style:preserve-3d]">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="absolute inset-0 rounded-[48px] border-2 bg-brand/[0.07]"
                style={{ borderColor: `rgba(245,138,31,${0.95 - 0.16 * i})`, transform: `translateZ(${i * 34}px)` }}
              />
            ))}
          </div>
        </div>

        <div className="absolute left-[170px] top-[70px] animate-float [perspective:1000px]">
          <PhoneMock kind="dash" className="animate-tilt" />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[50px] animate-sheen bg-white/10" />
        </div>

        <FloatChip icon={Plus} text="+₦20,000 received" className="left-2.5 top-[130px]" duration={5} />
        <FloatChip icon={Check} text="Data delivered" className="right-10 top-[270px]" duration={6} delay={0.8} />
        <FloatChip icon={CreditCard} text="Virtual card •• 4821" className="bottom-[50px] left-10" duration={7} delay={1.6} />
      </div>
    </div>
  );
}