// import Footer from "components/PersonalComponent/Footer";
// import Navbar from "components/PersonalComponent/Navbar";
// import About from "components/PersonalComponent/About";
// import Benefit from "components/PersonalComponent/Benefit";
// import Hero from "components/PersonalComponent/Hero";
// import Payment from "components/PersonalComponent/Payment";
// import PersonalAccount from "components/PersonalComponent/PersonalAccount";
// import CTA from "components/PersonalComponent/Cta";

import AppShowcase from "components/landing/AppShowcase";
import Bands from "components/landing/Bands";
import CeoNote from "components/landing/CeoNote";
import Compare from "components/landing/Compare";
import FinalCta from "components/landing/FinalCta";
import Footer from "components/landing/Footer";
import FundWallet from "components/landing/FundWallet";
import Hero from "components/landing/Hero";
import Marquee from "components/landing/Marquee";
// import Navbar from "components/landing/Navbar";
import Pricing from "components/landing/Pricing";
import Security from "components/landing/Security";
import Services from "components/landing/Services";
import Solar from "components/landing/Solar";
// import Solar from "components/landing/Solar";
// import Security from "components/landing/Solar";
import Steps from "components/landing/Steps";
import VirtualCard from "components/landing/VirtualCard";
import Navbar from "components/PersonalComponent/Navbar";

// export default function PersonalPage() {
//   return (
//     <>
//       <Navbar />
//       <Hero />
//       <About />
//       <Benefit />
//       <PersonalAccount />
      
//        <CTA />
//       <Footer />
//     </>
//   );
// }






export default function PersonalPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-dark font-sans text-cream">
      <div className="mb-20">
        <Navbar />
      </div>
      <div className="mt-20">
        <Hero />
      </div>
      <Marquee />
      <Services />
      <AppShowcase />
      {/* <Bands /> */}
      <Steps />
      <Compare />
      <FundWallet />
      <VirtualCard />
      <Pricing />
      <Security />
      <Solar />
      <CeoNote />
      {/* <Faq /> */}
      <FinalCta />
      <Footer />
    </main>
  );
}