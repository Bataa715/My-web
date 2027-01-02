'use client';

/**
 * The backdrop behind every page ("Signal"): near-black graphite, a fine film
 * grain, the faint vertical rules of a 12-column editorial grid and one low
 * accent glow on the horizon. Pure CSS, fixed, no JS work per frame.
 */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default function SiteBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-paper">
      {/* horizon glow */}
      <div className="absolute left-1/2 top-[-35vh] h-[70vh] w-[90vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--brand)_16%,transparent),transparent)] blur-2xl" />
      <div className="absolute bottom-[-40vh] right-[-20vw] h-[70vh] w-[60vw] rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--ink)_5%,transparent),transparent)] blur-2xl" />
      {/* editorial columns */}
      <div className="absolute inset-y-0 left-1/2 hidden w-full max-w-[1400px] -translate-x-1/2 grid-cols-12 px-8 md:grid [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="border-l border-ink/[0.035] last:border-r" />
        ))}
      </div>
      {/* grain */}
      <div className="absolute inset-0 opacity-[0.06] mix-blend-overlay" style={{ backgroundImage: GRAIN, backgroundSize: '160px 160px' }} />
      {/* vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_55%,rgba(0,0,0,0.55))]" />
    </div>
  );
}
