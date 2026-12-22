import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";

// TODO: host this image yourself and point this at your own path.
const HERO_BG =
  "https://media.base44.com/images/public/6aabf15442a49bb02bf8d358/c8acb9bf9_cad550b9-73da-416d-a4eb-b30f9291390b.png";

const EASE = [0.22, 1, 0.36, 1];

export default function Hero() {
  return (
    <section className="relative flex min-h-screen w-full items-center overflow-hidden">
      {/* Full-bleed hero image — sage wall with grounded character */}
      <div className="absolute inset-0">
        <img
          src={HERO_BG}
          alt="Sage Studio hero character leaning against a sage-green wall"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Cream gradient overlay for text legibility on the left */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(95deg, rgba(239,233,218,0.97) 0%, rgba(239,233,218,0.88) 34%, rgba(239,233,218,0.35) 58%, rgba(239,233,218,0) 78%), linear-gradient(180deg, rgba(239,233,218,0.35) 0%, rgba(239,233,218,0) 30%, rgba(239,233,218,0) 70%, rgba(239,233,218,0.45) 100%)",
        }}
      />

      {/* Content */}
      <div className="relative mx-auto w-full max-w-7xl px-6 py-28 md:py-0">
        <div className="max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-[#89A86B]/30 bg-[#89A86B]/10 px-4 py-1.5 text-xs font-medium tracking-wide text-[#5A7A42] backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-dot absolute inline-flex h-full w-full rounded-full bg-[#89A86B]" />
            </span>
            Available for new projects
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            className="mt-6 font-heading text-5xl font-bold leading-[1.05] tracking-tight text-[#2B2820] text-balance sm:text-6xl md:text-7xl lg:text-[5.2rem]"
          >
            We make the web feel{" "}
            <span className="text-[#6B8A52]">alive.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}
            className="mt-6 max-w-md text-lg text-[#6B6555]"
          >
            A creative studio crafting brands, products, and interfaces with
            soul.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
            className="mt-10 flex flex-col items-start gap-4 sm:flex-row"
          >
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-[#89A86B] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#6B8A52] hover:shadow-[0_10px_40px_-8px_rgba(137,168,107,0.6)]"
            >
              View our work
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-[#2B2820]/15 bg-white/40 px-7 py-3.5 text-sm font-semibold text-[#2B2820] backdrop-blur-sm transition-all duration-300 hover:border-[#2B2820]/30 hover:bg-white/70"
            >
              Start a project
            </a>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
      >
        <span className="text-xs tracking-widest text-[#6B6555] uppercase">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4 text-[#89A86B]" />
        </motion.div>
      </motion.div>
    </section>
  );
}