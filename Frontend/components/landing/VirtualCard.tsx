import Reveal from "./Reveal";
import CardStack from "./CardStack";
import { CheckList, SectionHead, wrap, sectionPad } from "./ui";

export default function VirtualCard() {
  return (
    <section className={sectionPad}>
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}>
        <Reveal className="lg:order-2">
          <SectionHead eyebrow="Sollnis Card · Coming soon" title="A virtual card for" accent="online spending" sub="Create a USD virtual card inside the app and use it for subscriptions, shopping and more." />
          <CheckList items={["Freeze and unfreeze in one tap", "Fund it from your wallet", "Set it up in minutes"]} />
        </Reveal>

        <div className="lg:order-1">
          <CardStack />
        </div>
      </div>
    </section>
  );
}