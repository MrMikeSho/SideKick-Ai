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
    <div className="relative overflow-hidden bg-[#89A86B] py-5">
      <div className="flex w-max animate-marquee items-center">
        {loop.map((item, i) => (
          <span
            key={i}
            className="mx-6 flex items-center gap-6 text-xl font-medium text-white/85 md:text-2xl"
          >
            {item}
            <span className="text-lg text-[#EFE9DA]">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
