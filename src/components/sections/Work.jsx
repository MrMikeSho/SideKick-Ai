import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import CharacterFrame from "@/components/CharacterFrame";

// TODO: host this image yourself and point this at your own path.
const POINTING_CHAR =
  "https://media.base44.com/images/public/user_6aabf0e436daa8ab10927ae2/c8c91daf6_character-pointing.png";

const EASE = [0.22, 1, 0.36, 1];

const projects = [
  {
    title: "Lumen",
    category: "Branding",
    year: "'26",
    gradient: "from-[#B3C89D] via-[#89A86B] to-[#6B8A52]",
    span: "md:row-span-2",
  },
  {
    title: "Pulse",
    category: "Product",
    year: "'26",
    gradient: "from-[#E8C9A0] via-[#D4A874] to-[#A87648]",
    span: "",
  },
  {
    title: "Atlas",
    category: "WebGL",
    year: "'25",
    gradient: "from-[#F0E0BE] via-[#DCC394] to-[#B89E6E]",
    span: "",
  },
  {
    title: "Verdant",
    category: "UI / UX",
    year: "'25",
    gradient: "from-[#9BB87F] via-[#7FA663] to-[#5A7A42]",
    span: "md:col-span-2",
  },
];

export default function Work() {
  return (
    <section id="work" className="relative overflow-hidden bg-[#EFE9DA] py-28 md:py-36">
      <div className="relative mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-14 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#89A86B]/30 bg-[#89A86B]/10 px-4 py-1.5 text-xs font-medium tracking-wide text-[#5A7A42]">
              <span className="text-[#89A86B]">✦</span> Selected Work
            </span>
            <h2 className="mt-5 font-heading text-4xl font-bold tracking-tight text-[#2B2820] md:text-6xl">
              Recent projects
            </h2>
          </div>
          {/* Pointing character — grounded in a gallery frame */}
          <div className="relative hidden md:block">
            <CharacterFrame
              src={POINTING_CHAR}
              alt="Character pointing at the work"
              className="h-[220px] w-[200px]"
            />
          </div>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:auto-rows-[230px]">
          {projects.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
              className={`group relative cursor-pointer overflow-hidden rounded-3xl border border-[#2B2820]/8 shadow-[0_8px_30px_-12px_rgba(60,50,30,0.2)] ${p.span}`}
            >
              {/* Gradient face */}
              <div
                className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${p.gradient} p-7 transition-transform duration-500 group-hover:scale-[1.03]`}
              >
                {/* Sheen on hover */}
                <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                <div className="flex items-start justify-between">
                  <span className="rounded-full bg-[#2B2820]/15 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-sm">
                    {p.category}
                  </span>
                  <span className="text-sm text-white/70">{p.year}</span>
                </div>

                <div className="flex items-end justify-between">
                  <h3 className="font-heading text-3xl font-bold text-white drop-shadow-sm md:text-4xl">
                    {p.title}
                  </h3>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/25 backdrop-blur-sm transition-all duration-300 group-hover:rotate-45 group-hover:bg-white/40">
                    <ArrowUpRight className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}