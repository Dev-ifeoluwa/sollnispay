"use client"

import { Sun } from "lucide-react";
import Reveal from "./Reveal";
import { Button, wrap } from "./ui";
import { useRouter } from "next/navigation";

export default function Solar() {
  const router = useRouter()
  
  const handleQuote = () => {
    router.push("https://solar.sollnistechnologies.com/")
  }

  return (
    <section className="pb-16 lg:pb-24">
      <div className={wrap}>
        <Reveal>
          <div className="relative overflow-hidden rounded-[36px] bg-brand p-8 text-dark lg:p-16">
            <div className="absolute -right-20 -top-20 h-[260px] w-[260px] animate-orbit rounded-full border-[3px] border-dashed border-dark/40 lg:h-[380px] lg:w-[380px]" />
            <Sun size={96} className="absolute right-5 top-5 animate-[orbit_20s_linear_infinite] lg:right-16 lg:top-14 lg:h-[120px] lg:w-[120px]" aria-hidden="true" />
            <div className="relative max-w-[560px]">
              <div className="mt-20 text-[13px] font-bold uppercase tracking-[0.12em] lg:mt-0">Sollnissolar</div>
              <h2 className="my-3 font-display text-[32px] font-bold leading-[1.1] lg:text-5xl">Clean power for your home and business</h2>
              <p className="mb-6 text-base leading-normal">Solar generators, professional installation and lithium battery packs, all from the team behind Sollnispay.</p>
              <Button 
                onClick={handleQuote}
                variant="dark">Request a quotation</Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}