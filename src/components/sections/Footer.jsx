const links = [
  { label: "Work", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "Contact", href: "#contact" },
  { label: "Instagram", href: "#" },
  { label: "Dribbble", href: "#" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#2B2820]/10 bg-[#E5DDC9] py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#89A86B]">
              <span className="text-lg text-white">✦</span>
            </div>
            <span className="font-heading text-lg font-bold text-[#2B2820]">
              Sage Studio
            </span>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-[#6B6555]">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="transition-colors duration-200 hover:text-[#6B8A52]"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Copyright */}
          <p className="text-sm text-[#6B6555]/70">© 2026 Sage Studio</p>
        </div>
      </div>
    </footer>
  );
}
