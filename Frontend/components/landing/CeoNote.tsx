import Image from "next/image";
import Reveal from "./Reveal";
import { SectionHead, wrap, sectionPad } from "./ui";

export default function CeoNote() {
  return (
    <section className={sectionPad}>
      <div className={wrap}>
        <Reveal>
          <SectionHead eyebrow="From the CEO" title="A word from" accent="our CEO" />
        </Reveal>
        <Reveal>
          <div className="relative lg:h-[400px]">
            {/* Photo card: the outer box tilts, the inner box clips the photo, the sticker sits outside the clip */}
            <div className="relative z-10 -mb-12 ml-2 h-[170px] w-[150px] -rotate-[4deg] rounded-[32px] bg-brand shadow-[0_30px_60px_rgba(0,0,0,.45)] lg:absolute lg:left-0 lg:top-[50px] lg:m-0 lg:h-[300px] lg:w-[250px]">
              <div className="relative h-full w-full overflow-hidden rounded-[32px]">
                <Image
                  src="/Ceoimage.png"
                  alt="Ifeoluwa Lawrence, Founder and CEO of Sollnis Technologies"
                  fill
                  sizes="(min-width: 1024px) 250px, 150px"
                  className="object-cover object-top"
                  priority={false}
                />
              </div>
              <span className="absolute -right-3.5 bottom-[18px] rotate-6 rounded-[14px] bg-cream px-3.5 py-1.5 font-sans text-[13px] font-bold text-dark">CEO</span>
            </div>

            <div className="relative rounded-[32px] border border-line bg-card px-6 pb-7 pt-16 lg:absolute lg:left-40 lg:top-[30px] lg:w-[960px] lg:pb-12 lg:pl-[150px] lg:pr-14 lg:pt-14">
              <span className="absolute left-6 top-0 font-display text-[110px] leading-none text-brand lg:-top-10 lg:left-[110px] lg:text-[190px]" aria-hidden="true">&ldquo;</span>
              <p className="mb-7 font-display text-lg font-semibold leading-[1.45] lg:text-[28px]">
                We built Sollnispay so that paying for everyday things feels effortless: one wallet, clear prices and a receipt for every transaction. We are just getting started, and we are building it for you.
              </p>
              <div>
                <div className="text-base font-bold">Ifeoluwa Fowobaje</div>
                <div className="text-sm text-muted">Founder &amp; CEO, Sollnis Technologies</div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}