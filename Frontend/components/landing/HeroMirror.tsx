"use client";

import Animate from "components/Animate";
import { useEffect } from "react";

export default function FancyHeading() {
  useEffect(() => {
    const lens = document.querySelector<HTMLElement>(".lens");
    const move = (e: MouseEvent) => {
      if (lens) {
        lens.style.top = `${e.clientY}px`;
        lens.style.left = `${e.clientX}px`;
      }
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div className="relative group">
      <Animate type="fade-right" delay={300}>
        <h1 className="animate-rise mt-5 font-display text-[2.4rem] leading-[1.08] font-bold [animation-delay:.15s] min-[380px]:text-[2.6rem] sm:text-[3.25rem] md:text-[80px] md:leading-none">
          One app every transaction,{" "}
          <span className="font-accent text-[1em] font-normal italic tracking-normal text-brand">you need.</span>
        </h1>
      </Animate>
      <div className="lens hidden group-hover:block group-active:block"></div>

      <style jsx>
        {`
          .lens {
            position: fixed;
            top: 0;
            left: 0;
            width: 70px;
            height: 70px;
            border-radius: 50%;
            pointer-events: none;
            mix-blend-mode: difference; /* inverts colors under lens */
            background: white; /* white makes text invert */
            z-index: 50;
            transform: translate(-50%, -50%);
          }
        `}
      </style>
    </div>
  );
}
