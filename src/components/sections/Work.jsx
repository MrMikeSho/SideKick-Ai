import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1];

const projects = [
  {
    title: "Interviews",
    category: "Work & loans",
    year: "01",
    gradient: "from-[#C3C2FB] to-[#E2D6F8]",
    span: "md:row-span-2",
  },
  {
    title: "Presentations",
    category: "Speaking",
    year: "02",
    gradient: "from-[#FACBE7] to-[#FDDBD1]",
    span: "",
  },
  {
    title: "Enquiries",
    category: "Professional",
    year: "03",
    gradient: "from-[#FDD9CF] to-[#D3ECE6]",
    span: "",
  },
  {
    title: "Saying hello",
    category: "Social",
    year: "04",
    gradient: "from-[#DDDDEB] to-[#ADE9DC]",
    span: "md:col-span-2",
  },
];

export default function Work() {
  return (
    <section id="work" className="relative py-20 md:py-36">
      <div className="relative mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-14 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white bg-[#EDE6FD]/80 px-4 py-2 text-xs font-bold tracking-wide text-[#111B5E] shadow-sm">
              <span className="text-[#9D7CF5]">✦</span> Scenarios
            </span>
            <h2 className="mt-5 font-heading text-4xl font-bold tracking-tight md:text-6xl">
              Where it helps
            </h2>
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
              className={`group relative cursor-pointer overflow-hidden rounded-3xl border border-white/70 shadow-[0_12px_30px_-12px_rgba(90,80,170,0.3)] ${p.span}`}
            >
              {/* Gradient face */}
              <div
                className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${p.gradient} min-h-[170px] gap-5 p-7 transition-transform duration-500 group-hover:scale-[1.03]`}
              >
                <Link to="/live" aria-label={`${p.title}: open the live screen`} className="absolute inset-0 z-10" />
                {/* Sheen on hover */}
                <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                <div className="flex items-start justify-between">
                  <span className="rounded-full bg-white/40 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                    {p.category}
                  </span>
                  <span className="text-sm font-medium">{p.year}</span>
                </div>

                <div className="flex items-end justify-between">
                  <h3 className="font-heading text-3xl font-bold md:text-4xl">
                    {p.title}
                  </h3>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/45 shadow-sm transition-all duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="h-5 w-5" />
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