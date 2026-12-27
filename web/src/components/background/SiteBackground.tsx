'use client';

/**
 * The backdrop behind every page: deep navy, a faint graph-paper grid and two
 * soft light beams from the top corners. Pure CSS, fixed, no JS work.
 */
export default function SiteBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-paper">
      <div className="absolute inset-0 opacity-80 [background-image:linear-gradient(color-mix(in_srgb,var(--ink)_3.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--ink)_3.5%,transparent)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:radial-gradient(ellipse_at_50%_0%,#000_0%,#000_40%,transparent_85%)]" />
      <div className="site-beam absolute -left-[18%] -top-[30%] h-[110vh] w-[38vw] rotate-[28deg] bg-linear-to-b from-[#5b6fb3]/30 via-[#3b4a8a]/10 to-transparent blur-3xl" />
      <div className="site-beam absolute -right-[18%] -top-[30%] h-[110vh] w-[38vw] -rotate-[28deg] bg-linear-to-b from-[#5b6fb3]/30 via-[#3b4a8a]/10 to-transparent blur-3xl [animation-delay:-4s]" />
      <div className="absolute left-1/2 top-[-20%] h-[60vh] w-[60vw] -translate-x-1/2 rounded-full bg-brand/[0.06] blur-[120px]" />
    </div>
  );
}
