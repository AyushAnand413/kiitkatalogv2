"use client";

import Link from "next/link";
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
        {/* Plain text link — matches Figma */}
        <Link
          href="/dashboard"
          className="text-[13px] text-gray-300 transition-colors duration-75 hover:text-white"
        >
          Browse
        </Link>

        {/* Green CTA button */}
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

// ── KLogo — stylised angular K with green gradient ────────────────────────────
// Exported so Hero and LandingFooter can reuse it.

export function KLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 2H14L6 12L14 22H4V2Z" fill="url(#klogo-g)" />
      <defs>
        <linearGradient
          id="klogo-g"
          x1="4" y1="2" x2="14" y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#86efac" />
          <stop offset="1" stopColor="#10b981" />
        </linearGradient>
      </defs>
    </svg>
  );
}
