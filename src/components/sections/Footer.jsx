const links = [
  { label: "Scenarios", href: "#work" },
  { label: "How it works", href: "#process" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white bg-white/60 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#B7A5FA] to-[#F5BEE0]">
              <span className="text-lg text-white">✦</span>
            </div>
            <span className="font-heading text-lg font-bold">
              SideKick
            </span>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-[#2A3468]">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="transition-colors duration-200 hover:text-[#7C5CF0]"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Copyright */}
          <p className="text-sm text-[#6B7199]">© 2026 SideKick</p>
        </div>
      </div>
    </footer>
  );
}
