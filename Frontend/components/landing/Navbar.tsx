import { Logo, Button, wrap } from "./ui";

const links = [
  ["Services", "#services"],
  ["How it works", "#how"],
  ["Pricing", "#pricing"],
  ["Security", "#security"],
  ["FAQ", "#faq"],
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/60 bg-dark/80 backdrop-blur">
      <div className={`${wrap} flex h-[72px] items-center justify-between lg:h-[88px]`}>
        <Logo />
        <nav className="hidden gap-9 text-[15px] text-muted lg:flex" aria-label="Main">
          {links.map(([t, h]) => (
            <a key={t} href={h} className="transition-colors hover:text-cream">{t}</a>
          ))}
        </nav>
        <Button className="!h-11 !px-5 text-sm lg:!h-12 lg:!px-6">Get started</Button>
      </div>
    </header>
  );
}