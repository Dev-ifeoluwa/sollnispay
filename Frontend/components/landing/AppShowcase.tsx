import { Check, Plus, Snowflake } from "lucide-react";
import PhoneMock from "./PhoneMock";
import Reveal from "./Reveal";
import { FloatChip, SectionHead, wrap } from "./ui";

export default function AppShowcase() {
  return (
    <section className="pb-6 pt-8 lg:pt-12">
      <div className={wrap}>
        <Reveal>
          <SectionHead eyebrow="See it in action" title="Take a look" accent="inside the app" sub="Fast screens built for quick payments." />
        </Reveal>
        <div className="relative mx-auto h-[330px] w-full sm:h-[430px] lg:h-[560px]">
          <div className="absolute left-1/2 top-0 h-[560px] w-[620px] origin-top -translate-x-1/2 scale-[.58] sm:scale-75 lg:scale-100">
            <div className="absolute inset-x-0 top-[150px] select-none text-center font-display text-[250px] font-bold leading-none text-transparent [-webkit-text-stroke:2px_#4A3426]" aria-hidden="true">PAY</div>

            {/* CHANGED: each phone is wrapped in its own absolute div */}
            <div className="absolute left-10 top-20 -rotate-[9deg]">
              <PhoneMock kind="data" />
            </div>
            <div className="absolute left-[480px] top-20 rotate-[9deg]">
              <PhoneMock kind="card" />
            </div>
            <div className="absolute left-[200px] top-5 z-10 animate-float [animation-duration:7s]">
              <PhoneMock kind="dash" />
            </div>

            <FloatChip light icon={Check} text="Data delivered" className="-left-2.5 top-[400px]" duration={5} />
            <FloatChip light icon={Plus} text="+₦20,000 received" className="-right-2.5 top-[130px]" duration={6} delay={1} />
            <FloatChip light icon={Snowflake} text="Card frozen" className="bottom-5 right-[30px]" duration={7} delay={2} />
          </div>
        </div>
      </div>
    </section>
  );
}