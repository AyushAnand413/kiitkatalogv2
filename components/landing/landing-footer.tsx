import { KLogo } from "./landing-navbar";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/5 bg-black px-6 py-6 md:px-10">
      <div className="flex items-center gap-2">
        <KLogo className="h-4 w-4" />
        <span className="text-[12px] font-semibold text-white">
          KIIT<span className="text-emerald-400">Katalog</span>
        </span>
        <span className="ml-2 text-[11px] leading-tight text-gray-500">
          Built by KIIT Students,
          <br />
          for KIIT Students
        </span>
      </div>
    </footer>
  );
}
