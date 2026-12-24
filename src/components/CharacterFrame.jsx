// A soft pastel frame for character pictures.
export default function CharacterFrame({
  src,
  alt = "",
  className = "",
  label,
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.75rem] border border-white bg-gradient-to-br from-[#BFC3E0] via-[#D2BBE4] to-[#E6C3CF] shadow-[0_24px_60px_-18px_rgba(90,80,170,0.35)] ${className}`}
    >
      {/* Character — grounded, feet on the floor */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="absolute bottom-0 left-1/2 h-full w-auto max-w-[92%] -translate-x-1/2 object-contain"
      />
      {/* Optional label badge */}
      {label && (
        <span className="absolute left-4 top-4 z-10 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur-sm">
          {label}
        </span>
      )}
    </div>
  );
}
