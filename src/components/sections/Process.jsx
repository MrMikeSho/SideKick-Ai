import { motion } from "framer-motion";
import CharacterFrame from "@/components/CharacterFrame";

const INSPECT_CHAR = "/images/mike-thinking.webp";

const EASE = [0.22, 1, 0.36, 1];

const steps = [
  {
    number: "01",
    title: "Practise",
    description:
      "Answer interview questions aloud and play them back.",
  },
  {
    number: "02",
    title: "Improve",
    description:
      "Get clear feedback on what you said and how to say it better.",
  },
  {
    number: "03",
    title: "Live hints",
    description:
      "Short replies in your earbud while you talk.",
  },
];

export default function Process() {
  return (
    <section id="process" className="relative py-16 md:py-36">
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-12">
          {/* Sticky character panel */}
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-screen flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white bg-[#EDE6FD]/80 px-4 py-2 text-xs font-bold tracking-wide text-[#111B5E] shadow-sm">
                <span className="text-[#9D7CF5]">✦</span> How it works
              </span>
              <h2 className="mt-5 font-heading text-4xl font-bold tracking-tight md:text-5xl">
                Three steps
              </h2>
              <p className="mt-4 max-w-sm text-[#4A5285]">
                From practice to the real moment.
              </p>
              <div className="mt-8">
                <CharacterFrame
                  src={INSPECT_CHAR}
                  alt="Cartoon of Mike thinking"
                  className="h-[400px] w-[340px]"
                />
              </div>
            </div>
          </div>

          {/* Mobile header */}
          <div className="lg:hidden">
            <span className="inline-flex items-center gap-2 rounded-full border border-white bg-[#EDE6FD]/80 px-4 py-2 text-xs font-bold tracking-wide text-[#111B5E] shadow-sm">
              <span className="text-[#9D7CF5]">✦</span> How it works
            </span>
            <h2 className="mt-5 font-heading text-4xl font-bold tracking-tight">
              Three steps
            </h2>
            <div className="mt-8">
              <CharacterFrame
                src={INSPECT_CHAR}
                alt="Cartoon of Mike thinking"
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
                className="group relative rounded-3xl border border-white bg-white/55 p-8 shadow-[0_12px_30px_-16px_rgba(90,80,170,0.35)]"
              >
                <div className="flex items-start gap-6">
                  <span className="font-heading text-5xl font-bold text-[#8F92EC] md:text-6xl">
                    {step.number}
                  </span>
                  <div className="pt-2">
                    <h3 className="font-heading text-2xl font-bold md:text-3xl">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[#4A5285]">{step.description}</p>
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