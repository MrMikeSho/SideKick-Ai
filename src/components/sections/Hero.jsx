import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";

const HERO_CHAR = "/images/mike-arms-crossed.webp";

const EASE = [0.22, 1, 0.36, 1];

export default function Hero() {
  return (
    <section className="relative flex min-h-screen w-full items-center overflow-hidden">
      {/* Sage wall with the character standing on the right */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#C3D3A8] to-[#89A86B]">
        <img
          src={HERO_CHAR}
          alt="Cartoon of Mike wearing headphones"
          className="absolute bottom-0 -right-24 h-[70%] w-auto max-w-none sm:right-0 md:right-[8%] md:h-[92%]"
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
            In early development
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            className="mt-6 font-heading text-5xl font-bold leading-[1.05] tracking-tight text-[#2B2820] text-balance sm:text-6xl md:text-7xl lg:text-[5.2rem]"
          >
            Never stuck for{" "}
            <span className="text-[#6B8A52]">words.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}
            className="mt-6 max-w-md text-lg text-[#6B6555]"
          >
            SideKick helps you practise for the moments that matter, from
            job interviews to saying hello.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
            className="mt-10 flex flex-col items-start gap-4 sm:flex-row"
          >
            <Link
              to="/practice"
              className="group inline-flex items-center gap-2 rounded-full bg-[#89A86B] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#6B8A52] hover:shadow-[0_10px_40px_-8px_rgba(137,168,107,0.6)]"
            >
              Start practising
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <a
              href="#process"
              className="inline-flex items-center gap-2 rounded-full border border-[#2B2820]/15 bg-white/40 px-7 py-3.5 text-sm font-semibold text-[#2B2820] backdrop-blur-sm transition-all duration-300 hover:border-[#2B2820]/30 hover:bg-white/70"
            >
              How it works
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