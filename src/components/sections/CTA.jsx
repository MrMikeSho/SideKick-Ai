import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

// TODO: host this image yourself and point this at your own path.
const SUCCESS_CHAR =
  "https://media.base44.com/images/public/user_6aabf0e436daa8ab10927ae2/7bc96b434_character-success.png";

const EASE = [0.22, 1, 0.36, 1];

export default function CTA() {
  return (
    <section
      id="contact"
      className="relative flex min-h-[90vh] items-center overflow-hidden bg-[#3D4D2E] py-28"
    >
      {/* Warm light gradient (echoes the hero image lighting) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(90,110,68,0.6) 0%, rgba(0,0,0,0) 45%, rgba(255,244,214,0.14) 100%)",
        }}
      />
      {/* Floor surface */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[24%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.28) 100%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl px-6">
        <div className="flex flex-col items-center gap-12 md:flex-row md:justify-between md:gap-8">
          {/* Character — grounded on the floor, mix-blend-screen to blend */}
          <div className="relative flex shrink-0 items-end justify-center">
            {/* Ground shadow */}
            <div className="absolute bottom-2 left-1/2 h-3 w-[55%] -translate-x-1/2 rounded-[50%] bg-black/40 blur-md" />
            <img
              src={SUCCESS_CHAR}
              alt="Character with a successful delivery"
              draggable={false}
              className="relative h-[300px] w-auto mix-blend-screen object-contain sm:h-[380px] md:h-[460px]"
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
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/70 backdrop-blur-sm">
              <span className="text-[#B3C89D]">✦</span> Let's talk
            </span>
            <h2 className="mt-6 font-heading text-5xl font-bold leading-[1.05] tracking-tight text-[#F4EFE2] text-balance md:text-7xl">
              Let's build something{" "}
              <span className="text-[#B3C89D]">together.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-md text-lg text-white/60 md:mx-0">
              Have a project in mind? We'd love to hear about it.
            </p>
            <motion.a
              href="mailto:hello@sage.studio"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="group mt-10 inline-flex items-center gap-2.5 rounded-full bg-[#EFE9DA] px-8 py-4 text-sm font-semibold text-[#2B2820] transition-all duration-300 hover:bg-white hover:shadow-[0_12px_50px_-10px_rgba(239,233,218,0.5)]"
            >
              Start a project
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
