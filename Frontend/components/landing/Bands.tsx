function Band({ text, reverse, className }: { text: string; reverse?: boolean; className: string }) {
  const group = (
    <div className="flex items-center gap-7">
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} className="flex items-center gap-7">
          <span className="whitespace-nowrap font-display text-[26px] font-bold lg:text-[44px]">{text}</span>
          <span className="h-3 w-3 flex-none rounded-full bg-current" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={`absolute -inset-x-16 overflow-hidden py-3 lg:py-[18px] ${className}`}>
      <div className={`flex w-max gap-7 ${reverse ? "animate-marquee-rev" : "animate-marquee"} [animation-duration:22s]`}>
        {group}
        {group}
      </div>
    </div>
  );
}

/** Two slanted, crossing bands that overlap the sections above and below */
export default function Bands() {
  return (
    <div className="relative z-20 -my-2.5 h-[120px] lg:-my-5 lg:h-[170px]" aria-hidden="true">
      <Band text="NO QUEUES · NO STRESS · NO DELAYS" className="top-2.5 -rotate-2 bg-brand text-dark lg:top-5" />
      <Band text="ONE WALLET · EVERY BILL · ALL IN MOTION" reverse className="top-9 rotate-2 bg-card2 text-brand lg:top-[60px]" />
    </div>
  );
}