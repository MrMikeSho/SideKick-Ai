// Soft watercolour background that runs the length of the home page.
const SPOTS = [
  ["#D9CCFB", "70% 2%"], ["#C9D2FB", "55% 8%"], ["#F1C9F3", "100% 12%"], ["#D9CCFB", "0% 22%"],
  ["#FBDCD6", "0% 38%"], ["#C6F0E4", "100% 42%"], ["#E2D4FB", "30% 55%"], ["#E9D0F6", "0% 68%"],
  ["#CDF1E7", "100% 72%"], ["#FBDCD6", "15% 82%"], ["#DCD0FA", "80% 92%"],
];

export default function Pastel() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[#F8F6FD]"
      style={{ backgroundImage: SPOTS.map(([c, at]) => `radial-gradient(420px 340px at ${at}, ${c}, transparent 70%)`).join(",") }} />
  );
}
