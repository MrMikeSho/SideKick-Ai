import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const HERO_CHAR = "/images/mike-lavender.webp";

const EASE = [0.22, 1, 0.36, 1];

const rise = (delay) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE, delay },
});

export default function Hero() {
  return (
    <section className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-end overflow-hidden px-6 pt-16">
      <motion.div {...rise(0)} className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D9D3EE] bg-white/60 px-5 py-2 text-sm font-medium">
        <span className="animate-pulse-dot h-2 w-2 rounded-full bg-[#A9C4F5]" />
        In early development
      </motion.div>

      <motion.h1 {...rise(0.1)} className="mt-6 font-heading text-[3.1rem] font-bold leading-[1.1] tracking-tight">
        Never stuck<br />
        <span className="bg-gradient-to-r from-[#5B45E0] via-[#E58BD0] to-[#6FCDBE] bg-clip-text text-transparent">for words.</span>
      </motion.h1>

      <motion.p {...rise(0.25)} className="mt-5 text-lg leading-relaxed text-[#2A3468]">
        SideKick helps you practise for the moments that matter, from job interviews to saying hello.
      </motion.p>

      {/* The character stands beside the buttons, below the text, so he never covers it. */}
      <div className="relative mt-4 h-[380px]">
        <img src={HERO_CHAR} alt="Cartoon of Mike wearing headphones"
          className="pointer-events-none absolute -right-[84px] bottom-0 h-full w-auto max-w-none" />
        <motion.div {...rise(0.4)} className="relative flex w-fit flex-col gap-4 pt-10">
          <Link to="/live" className="inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#9D8CFA,#F59ACB_40%,#FFB39C_65%,#6FD6C8)] px-8 py-4 font-bold text-white shadow-[0_10px_24px_rgba(150,120,220,0.35)] [text-shadow:0_1px_3px_rgba(60,40,120,0.35)] active:scale-95">
            Start SideKick <ArrowUpRight className="h-4 w-4" />
          </Link>
          <a href="#process" className="inline-flex w-fit items-center rounded-full border border-[#D9D3EE] bg-white/80 px-8 py-4 font-bold shadow-sm">
            How it works
          </a>
        </motion.div>
      </div>
    </section>
  );
}
