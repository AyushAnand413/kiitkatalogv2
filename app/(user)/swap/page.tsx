'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SwapLandingPage() {
  const router = useRouter();

  // If user already has an active request → redirect to matches
  useEffect(() => {
    const savedEmail = localStorage.getItem('swap_email');
    if (!savedEmail) return;

    // Verify the request is still active before redirecting
    fetch(`/api/swap/my-request?email=${encodeURIComponent(savedEmail)}`)
      .then(r => r.json())
      .then(data => {
        if (data.success && data.data) {
          router.replace('/swap/matches');
        }
      })
      .catch(() => {});
  }, [router]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-16">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold text-foreground mb-3">
            Section Swap
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Want to change your class section? Register your current and
            preferred sections — we'll find students who want to swap with you.
          </p>
        </div>

        {/* How it works */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8">
          <h2 className="text-base font-medium text-foreground mb-4">
            How it works
          </h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-medium flex items-center justify-center">1</span>
              <div>
                <p className="text-sm font-medium text-foreground">Register your swap request</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Enter your name, current section, and up to 4 preferred sections ranked by preference.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-medium flex items-center justify-center">2</span>
              <div>
                <p className="text-sm font-medium text-foreground">See your matches</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  We show you <span className="text-foreground font-medium">perfect matches</span> (mutual swap)
                  and <span className="text-foreground font-medium">imperfect matches</span> (one-sided interest).
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-medium flex items-center justify-center">3</span>
              <div>
                <p className="text-sm font-medium text-foreground">Reach out directly</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Contact your match via the email shown and coordinate the swap with your department.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Match type explainer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-xl p-5">
            <p className="text-sm font-medium text-green-800 dark:text-green-300 mb-1">✦ Perfect match</p>
            <p className="text-sm text-green-700 dark:text-green-400">
              Their current section is one of your preferred, and your current is one of theirs. Both benefit from swapping.
            </p>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl p-5">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-1">◎ Imperfect match</p>
            <p className="text-sm text-amber-700 dark:text-amber-400">
              Their current section is one of your preferred, but they don't want your section. May work via chain swap.
            </p>
          </div>
        </div>

        {/* CTA — only Register for new users */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/swap/register"
            className="flex-1 text-center px-6 py-3 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Register my swap request
          </Link>
        </div>

      </div>
    </div>
  );
}