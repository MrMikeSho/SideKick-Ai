import Pastel from "@/components/Pastel";
import ScrollProgress from "@/components/ScrollProgress";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Work from "@/components/sections/Work";
import Process from "@/components/sections/Process";
import CTA from "@/components/sections/CTA";
import Footer from "@/components/sections/Footer";

// SideKick landing page
export default function Home() {
  return (
    <main className="relative isolate overflow-x-clip text-[#111B5E]">
      <Pastel />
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
