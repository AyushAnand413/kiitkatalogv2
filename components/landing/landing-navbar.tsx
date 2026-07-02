"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export function LandingNavbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-3.5 border-b border-white/5 bg-black md:px-10">
      {/* Brand */}
      <Link href="/" className="flex items-center gap-2">
        <KLogo className="h-5 w-5" />
        <span className="text-[15px] font-semibold tracking-tight text-white">
          KIIT<span className="text-emerald-400">Katalog</span>
        </span>
      </Link>
      {/* Actions */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard"
          className="text-[13px] text-gray-300 transition-colors duration-75 hover:text-white"
        >
          Browse
        </Link>
        <Link
          href="/signin"
          className="flex items-center gap-1.5 rounded-md bg-emerald-400 px-4 py-1.5 text-[13px] font-semibold text-black transition-colors duration-75 hover:bg-emerald-300"
        >
          Sign in with KIIT
          <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
        </Link>
      </div>
    </nav>
  );
}

// ── KLogo — now backed by the PNG asset, still exported for Hero / LandingFooter ──
export function KLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/kiit-logo.png"
      alt="KIIT Katalog"
      width={56}
      height={56}
      className={className}
      priority
    />
  );
}