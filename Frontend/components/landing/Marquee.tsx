const items = ["Mobile data", "Airtime", "TV subscription", "Electricity", "Gift cards", "Currency swap", "Virtual card"];

export default function Marquee() {
  const group = (
    <div className="flex items-center gap-8 lg:gap-11">
      {items.map((s, i) => (
        <span key={s} className="flex items-center gap-8 lg:gap-11">
          <span className={`font-display text-[5px] font-bold lg:text-lg ${i % 2 ? "text-brand" : "text-cream"}`}>{s}</span>
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="mt-10 overflow-hidden border-y border-line py-5 lg:mt-28 lg:py-[22px]" aria-hidden="true">
      <div className="flex w-max animate-marquee gap-8 lg:gap-11">
        {group}
        {group}
      </div>
    </div>
  );
}