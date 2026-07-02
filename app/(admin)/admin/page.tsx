export default function AdminHomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#040909]">
      {/* faint grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(52,211,153,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(52,211,153,0.08) 1px, transparent 1px)",
          backgroundSize: "110px 110px",
        }}
      />

      <div className="relative z-10 px-10 pt-16">
        <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-tight text-white md:text-5xl">
          UNDER
          <br />
          CONSTRUCTION
        </h1>
      </div>
    </div>
  );
}
