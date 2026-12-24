import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const SUCCESS_CHAR = "/images/mike-lavender.webp";

const EASE = [0.22, 1, 0.36, 1];

export default function CTA() {
  return (
    <section
      id="contact"
      className="relative flex items-center py-20"
    >
      <div className="relative mx-auto w-full max-w-7xl px-6">
        <div className="flex flex-col items-center gap-12 md:flex-row md:justify-between md:gap-8">
          {/* Character — grounded on the floor, transparent background */}
          <div className="relative flex shrink-0 items-end justify-center">
            {/* Ground shadow */}
            <div className="absolute bottom-2 left-1/2 h-3 w-[55%] -translate-x-1/2 rounded-[50%] bg-[#6A5FB0]/25 blur-md" />
            <img
              src={SUCCESS_CHAR}
              alt="Cartoon of Mike with arms crossed"
              draggable={false}
              className="relative h-[300px] w-auto object-contain sm:h-[380px] md:h-[460px]"
            />
          </div>

          {/* CTA text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="max-w-xl text-center md:text-left"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white bg-[#EDE6FD]/80 px-4 py-2 text-xs font-bold tracking-wide shadow-sm">
              <span className="text-[#7C7CE8]">✦</span> Try it
            </span>
            <h2 className="mt-6 font-heading text-5xl font-bold leading-[1.1] tracking-tight text-balance md:text-7xl">
              Your SideKick{" "}
              <span className="bg-gradient-to-r from-[#B794F6] to-[#9D8CFA] bg-clip-text text-transparent">is ready.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-md text-lg text-[#3A4478] md:mx-0">
              Listen live, or practise before the big moment.
            </p>
            <motion.a
              href="#work"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="group mt-10 inline-flex items-center gap-2.5 rounded-full border border-white bg-white/80 px-10 py-4 text-sm font-bold shadow-[0_12px_30px_-10px_rgba(90,80,170,0.3)]"
            >
              See the scenarios
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
