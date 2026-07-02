import { LandingNavbar } from "@/components/landing/landing-navbar";
import { Hero } from "@/components/landing/hero";
import { PillarsWheel } from "@/components/landing/pillars-wheel";
import { ComingSoon } from "@/components/landing/coming-soon";
import { LandingFooter } from "@/components/landing/landing-footer";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-black">
      <LandingNavbar />
      <Hero />
      <PillarsWheel />
      <ComingSoon />
      <LandingFooter />
    </main>
  );
}
