import ScrollProgress from "@/components/ScrollProgress";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Work from "@/components/sections/Work";
import Process from "@/components/sections/Process";
import CTA from "@/components/sections/CTA";
import Footer from "@/components/sections/Footer";

// Sage Studio — a warm, creamy, character-driven creative studio landing page
export default function Home() {
  return (
    <main className="relative bg-[#EFE9DA]">
      <ScrollProgress />
      <Hero />
      <Marquee />
      <Work />
      <Process />
      <CTA />
      <Footer />
    </main>
  );
}
