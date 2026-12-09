export function CosmicBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#0B1020]"
    >
      {/* Subtle coordinate lattice fading radially */}
      <div
        className="cosmos-grid absolute inset-0 opacity-45"
        style={{
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 15%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 15%, #000 35%, transparent 100%)",
        }}
      />

      {/* Restrained aurora wash — turquoise upper-left, lavender upper-right */}
      <div
        className="absolute -top-48 left-1/2 h-[420px] w-[820px] -translate-x-2/3 rounded-full blur-3xl opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(85, 214, 190, 0.35) 0%, rgba(17, 26, 46, 0) 70%)",
        }}
      />
      <div
        className="absolute -top-40 left-1/2 h-[380px] w-[720px] -translate-x-1/4 rounded-full blur-3xl opacity-15"
        style={{
          background:
            "radial-gradient(circle, rgba(167, 139, 250, 0.35) 0%, rgba(17, 26, 46, 0) 70%)",
        }}
      />
    </div>
  );
}
