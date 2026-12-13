"use client"

import PhoneMock from "./PhoneMock";
import { Button, wrap } from "./ui";
import { useRouter } from "next/navigation";

export default function FinalCta() {
   const router = useRouter()
  
    const handleAccount = () => {
      router.push("/Account/loginaccount")
    }
  

  return (
    <section className="pb-20 pt-10 lg:pt-20">
      <div className={`${wrap} relative`}>
        <div className="relative overflow-hidden rounded-[36px] bg-brand p-8 text-dark lg:p-16">
          <div className="absolute -right-[120px] -top-[120px] h-[420px] w-[420px] animate-orbit rounded-full border-2 border-dashed border-dark/35" />
          <div className="absolute -right-10 -top-10 h-[260px] w-[260px] animate-orbit-rev rounded-full border-2 border-dark/25" />
          <h2 className="relative font-display text-4xl font-bold leading-[1.05] lg:text-[60px]">Ready to move faster?</h2>
          <p className="relative mb-6 mt-3.5 max-w-[460px] text-base">Join Sollnispay and put every payment in one wallet.</p>
          <div className="relative flex flex-col gap-3 sm:flex-row sm:gap-3.5">
            <Button 
            onClick={handleAccount}
            variant="dark">Create free account</Button>
            {/* <button className="h-14 rounded-full border-[1.5px] border-dark px-7 text-base font-bold transition-transform hover:scale-105">Add to home screen</button> */}
          </div>
        </div>
        <div className="absolute -top-[90px] right-[150px] z-10 hidden rotate-[9deg] animate-float lg:block">
          <PhoneMock kind="data" />
        </div>
      </div>
    </section>
  );
}