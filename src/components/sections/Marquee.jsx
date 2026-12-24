const ITEMS = [
  "Interviews",
  "Loan applications",
  "Presentations",
  "Enquiries",
  "Meeting people",
  "Confidence",
];

export default function Marquee() {
  const loop = [...ITEMS, ...ITEMS];
  return (
    <div className="relative overflow-hidden bg-[#112060] py-5">
      <div className="flex w-max animate-marquee items-center">
        {loop.map((item, i) => (
          <span
            key={i}
            className="mx-6 flex items-center gap-6 text-xl font-medium text-white md:text-2xl"
          >
            {item}
            <span className="text-lg text-white">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
