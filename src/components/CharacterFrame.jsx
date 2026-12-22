/**
 * A grounded "gallery portrait" frame for character assets.
 * Deep sage interior (dark enough for mix-blend-mode: screen to remove the
 * black PNG background), a warm cream border like a picture frame, a floor
 * line and soft shadow so the character stands on a solid surface — never
 * floating. Warm light gradient echoes the hero image's lighting.
 */
export default function CharacterFrame({
  src,
  alt = "",
  className = "",
  label,
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.75rem] border-[5px] border-[#E5DDC9] bg-[#3D4D2E] shadow-[0_24px_60px_-18px_rgba(60,50,30,0.35)] ${className}`}
    >
      {/* Warm light from top-right (echoes hero image lighting) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(90,110,68,0.55) 0%, rgba(0,0,0,0) 42%, rgba(255,244,214,0.16) 100%)",
        }}
      />
      {/* Floor surface — darker band at the bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[20%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.32) 100%)",
        }}
      />
      {/* Ground shadow under the character */}
      <div className="absolute bottom-[15%] left-1/2 h-3 w-[52%] -translate-x-1/2 rounded-[50%] bg-black/40 blur-md" />
      {/* Character — grounded, feet on the floor */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="absolute bottom-0 left-1/2 h-full w-auto max-w-[92%] -translate-x-1/2 mix-blend-screen object-contain"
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
