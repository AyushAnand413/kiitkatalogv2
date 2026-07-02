// ── Types ─────────────────────────────────────────────────────────────────────

type Pillar = {
  label: string;
  /** Tailwind absolute-position classes for the floating badge */
  pos: string;
  /** SVG spoke endpoint inside a 0 0 200 200 viewBox (center = 100,100) */
  lineEnd: { x: number; y: number };
};

// ── Data ──────────────────────────────────────────────────────────────────────
// Badge positions are relative to the 520×520 outer container.
// Negative offsets push badges outside the ring boundary.

const PILLARS: Pillar[] = [
  {
    label: "Personalised Revision Sets",
    // Top-centre — sits above the topmost ring
    pos: "top-[14px] left-1/2 -translate-x-1/2",
    lineEnd: { x: 100, y: 12 },
  },
  {
    label: "Semester - wise Prep Tracking",
    // Upper-right
    pos: "top-[110px] -right-4",
    lineEnd: { x: 188, y: 40 },
  },
  {
    label: "Topic Frequency Analytics",
    // Lower-right
    pos: "bottom-[100px] -right-4",
    lineEnd: { x: 188, y: 162 },
  },
  {
    label: "Leaderboards & Streaks",
    // Lower-left
    pos: "bottom-[100px] -left-4",
    lineEnd: { x: 12, y: 162 },
  },
  {
    label: "Section Swapping",
    // Upper-left
    pos: "top-[110px] -left-4",
    lineEnd: { x: 12, y: 40 },
  },
];

// ── Component ─────────────────────────────────────────────────────────────────

export function PillarsWheel() {
  return (
    <section className="relative flex justify-center overflow-hidden bg-black px-6 pb-28 pt-6">

      {/* ── Full-section ambient glow — floods the entire dark canvas ── */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 75% at 50% 50%, rgba(16,100,50,0.55) 0%, rgba(16,70,35,0.30) 35%, rgba(16,50,25,0.12) 60%, transparent 80%)",
        }}
      />

      {/* ── Wheel container — large enough for badges to clear the rings ── */}
      <div className="relative h-[460px] w-[460px]">

        {/* Per-wheel glow — tighter, more saturated green halo on the wheel itself */}
        <div
          className="pointer-events-none absolute -inset-16 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(52,211,153,0.55) 0%, rgba(20,130,70,0.28) 38%, transparent 65%)",
          }}
        />

        {/* ── 4 concentric dashed rings ── */}
        <div className="absolute inset-0    rounded-full border border-dashed border-emerald-400/35" />
        <div className="absolute inset-[18px] rounded-full border border-dashed border-emerald-400/28" />
        <div className="absolute inset-[36px] rounded-full border border-dashed border-emerald-400/22" />
        <div className="absolute inset-[54px] rounded-full border border-dashed border-emerald-400/18" />

        {/* ── Solid core circle ── */}
        <div className="absolute inset-[72px] flex items-center justify-center rounded-full border border-emerald-900 bg-black">

          {/* SVG spoke lines — drawn from centre to each pillar's lineEnd */}
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {PILLARS.map((p) => (
              <line
                key={p.label}
                x1={100}
                y1={100}
                x2={p.lineEnd.x}
                y2={p.lineEnd.y}
                stroke="rgba(52,211,153,0.55)"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            ))}
          </svg>

          {/* Centre text */}
          <span className="relative z-10 select-none text-center text-[12px] font-semibold leading-[1.6] text-white">
            5<br />
            Pillars<br />
            of<br />
            KIIT{" "}
            <span className="text-emerald-400">Katalog</span>
          </span>
        </div>

        {/* ── Floating pillar label badges ── */}
        {PILLARS.map((p) => (
          <div
            key={p.label}
            className={`absolute whitespace-nowrap rounded-md border border-white/10 bg-[#0b0f0b] px-3 py-1.5 text-[11px] font-medium text-gray-100 shadow-lg ${p.pos}`}
          >
            {p.label}
          </div>
        ))}

      </div>
    </section>
  );
}
