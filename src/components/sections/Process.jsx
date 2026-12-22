import { motion } from "framer-motion";
import CharacterFrame from "@/components/CharacterFrame";

// TODO: host this image yourself and point this at your own path.
const INSPECT_CHAR =
  "https://media.base44.com/images/public/user_6aabf0e436daa8ab10927ae2/2a3c843a3_character-inspect.png";

const EASE = [0.22, 1, 0.36, 1];

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "We dig into your brand, audience, and goals to find what makes you unique.",
  },
  {
    number: "02",
    title: "Design",
    description:
      "From concept to pixel-perfect detail — every choice made with intention.",
  },
  {
    number: "03",
    title: "Deliver",
    description:
      "Polished, tested, production-ready work shipped on time, every time.",
  },
];

export default function Process() {
  return (
    <section id="process" className="relative overflow-hidden bg-[#F4EFE2] py-28 md:py-36">
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-12">
          {/* Sticky character panel */}
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-screen flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#89A86B]/30 bg-[#89A86B]/10 px-4 py-1.5 text-xs font-medium tracking-wide text-[#5A7A42]">
                <span className="text-[#89A86B]">✦</span> How we work
              </span>
              <h2 className="mt-5 font-heading text-4xl font-bold tracking-tight text-[#2B2820] md:text-5xl">
                Our process
              </h2>
              <p className="mt-4 max-w-sm text-[#6B6555]">
                A clear, collaborative approach from first spark to final ship.
              </p>
              <div className="mt-8">
                <CharacterFrame
                  src={INSPECT_CHAR}
                  alt="Character inspecting the work"
                  className="h-[400px] w-[340px]"
                />
              </div>
            </div>
          </div>

          {/* Mobile header */}
          <div className="lg:hidden">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#89A86B]/30 bg-[#89A86B]/10 px-4 py-1.5 text-xs font-medium tracking-wide text-[#5A7A42]">
              <span className="text-[#89A86B]">✦</span> How we work
            </span>
            <h2 className="mt-5 font-heading text-4xl font-bold tracking-tight text-[#2B2820]">
              Our process
            </h2>
            <div className="mt-8">
              <CharacterFrame
                src={INSPECT_CHAR}
                alt="Character inspecting the work"
                className="h-[340px] w-full max-w-sm"
              />
            </div>
          </div>

          {/* Steps */}
          <div className="flex flex-col gap-6 lg:pt-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: EASE }}
                className="group relative rounded-3xl border border-[#2B2820]/8 bg-white/50 p-8 shadow-[0_8px_30px_-16px_rgba(60,50,30,0.18)] transition-colors duration-300 hover:border-[#89A86B]/40 hover:bg-white/80"
              >
                <div className="flex items-start gap-6">
                  <span className="font-heading text-5xl font-bold text-[#89A86B] transition-colors group-hover:text-[#6B8A52] md:text-6xl">
                    {step.number}
                  </span>
                  <div className="pt-2">
                    <h3 className="font-heading text-2xl font-bold text-[#2B2820] md:text-3xl">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[#6B6555]">{step.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}