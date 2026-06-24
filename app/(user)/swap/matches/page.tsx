'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SwapMatch, SwapRequest } from '@/lib/types/swap';

// ============================================================
// MATCH CARD
// ============================================================
function MatchCard({ match }: { match: SwapMatch }) {
  const { matchType, request } = match;
  const isPerfect = matchType === 'perfect';

  return (
    <div
      className={`rounded-xl border p-5 ${
        isPerfect
          ? 'border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20'
          : 'border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <p className="text-sm font-medium text-foreground">{request.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{request.email}</p>
          {request.phone && (
            <p className="text-xs text-muted-foreground">{request.phone}</p>
          )}
        </div>
        <span
          className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${
            isPerfect
              ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
              : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
          }`}
        >
          {isPerfect ? '✦ Perfect match' : '◎ Imperfect match'}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <span className="px-2.5 py-1 rounded-md bg-background border border-border text-foreground font-medium">
          {request.currentSection}
        </span>
        <span className="text-muted-foreground">→</span>
        <span className="px-2.5 py-1 rounded-md bg-background border border-border text-foreground font-medium">
          {request.preferredSection}
        </span>
      </div>

      <div className="mt-4">
        <a
          href={`mailto:${request.email}?subject=Section Swap Request&body=Hi ${request.name},%0A%0AI found your section swap request on KIITKatalog. Would you be open to coordinating a swap?%0A%0AThanks!`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Send email →
        </a>
      </div>
    </div>
  );
}

// ============================================================
// MY REQUEST SUMMARY
// ============================================================
function MyRequestBadge({ request }: { request: SwapRequest }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between gap-4 mb-8">
      <div>
        <p className="text-xs text-muted-foreground mb-1">Your active request</p>
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <span>{request.currentSection}</span>
          <span className="text-muted-foreground">→</span>
          <span>{request.preferredSection}</span>
        </div>
      </div>
      <Link
        href="/swap/register"
        className="text-xs text-muted-foreground hover:text-foreground border border-border rounded-lg px-3 py-1.5 transition-colors"
      >
        Edit
      </Link>
    </div>
  );
}

// ============================================================
// EMAIL INPUT STATE — shown if no email in localStorage
// ============================================================
function EmailPrompt({ onSubmit }: { onSubmit: (email: string) => void }) {
  const [email, setEmail] = useState('');

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-foreground font-medium mb-2">Enter your email to see matches</p>
        <p className="text-sm text-muted-foreground mb-6">
          Use the same email you registered your swap request with.
        </p>
        <div className="flex gap-2 max-w-sm mx-auto">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="yourname@kiit.ac.in"
            className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <button
            onClick={() => email && onSubmit(email)}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            View
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          No request yet?{' '}
          <Link href="/swap/register" className="text-primary hover:underline">
            Register first
          </Link>
        </p>
      </div>
    </div>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function SwapMatchesPage() {
  const [email, setEmail] = useState<string | null>(null);
  const [data, setData] = useState<{
    myRequest: SwapRequest;
    perfect: SwapMatch[];
    imperfect: SwapMatch[];
    totalMatches: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Try to get email from localStorage (saved after registration)
  useEffect(() => {
    const saved = localStorage.getItem('swap_email');
    if (saved) {
      setEmail(saved);
      fetchMatches(saved);
    }
  }, []);

  async function fetchMatches(emailToUse: string) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/swap/matches?email=${encodeURIComponent(emailToUse)}`);
      const json = await res.json();

      if (!json.success) {
        setError(json.message || 'Failed to load matches.');
        return;
      }
      setData(json.data);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleEmailSubmit(submittedEmail: string) {
    localStorage.setItem('swap_email', submittedEmail);
    setEmail(submittedEmail);
    fetchMatches(submittedEmail);
  }

  // No email yet — show prompt
  if (!email) return <EmailPrompt onSubmit={handleEmailSubmit} />;

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Finding your matches...</p>
      </div>
    );
  }

  // No active request
  if (error?.toLowerCase().includes('no active swap request')) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <p className="text-foreground font-medium mb-2">No swap request found</p>
          <p className="text-sm text-muted-foreground mb-6">
            Register a swap request first, then come back to see your matches.
          </p>
          <Link
            href="/swap/register"
            className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Register now
          </Link>
        </div>
      </div>
    );
  }

  // Other error
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <p className="text-sm text-red-500 mb-4">{error}</p>
          <button onClick={() => fetchMatches(email)} className="text-sm text-primary hover:underline">
            Try again
          </button>
        </div>
      </div>
    );
  }

  const perfect = data?.perfect || [];
  const imperfect = data?.imperfect || [];
  const total = data?.totalMatches || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12">

        <Link
          href="/swap"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 inline-flex items-center gap-1"
        >
          ← Back to Section Swap
        </Link>

        <div className="mt-4 mb-6">
          <h1 className="text-2xl font-semibold text-foreground mb-1">Your matches</h1>
          <p className="text-sm text-muted-foreground">
            {total === 0
              ? 'No matches found yet. Check back later as more students register.'
              : `${total} student${total > 1 ? 's' : ''} found — ${perfect.length} perfect, ${imperfect.length} imperfect.`}
          </p>
        </div>

        {data?.myRequest && <MyRequestBadge request={data.myRequest} />}

        {perfect.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-medium text-foreground mb-3">
              Perfect matches ({perfect.length})
            </h2>
            <div className="space-y-3">
              {perfect.map((m, i) => <MatchCard key={i} match={m} />)}
            </div>
          </section>
        )}

        {imperfect.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-medium text-foreground mb-3">
              Imperfect matches ({imperfect.length})
            </h2>
            <p className="text-xs text-muted-foreground mb-3">
              These students are in your preferred section but want a different section. A chain swap may still be possible.
            </p>
            <div className="space-y-3">
              {imperfect.map((m, i) => <MatchCard key={i} match={m} />)}
            </div>
          </section>
        )}

        {total === 0 && (
          <div className="text-center py-12 border border-dashed border-border rounded-xl">
            <p className="text-sm text-muted-foreground mb-4">
              No one has registered a swap request for your preferred section yet.
            </p>
            <button onClick={() => fetchMatches(email)} className="text-sm text-primary hover:underline">
              Refresh
            </button>
          </div>
        )}

        {total > 0 && (
          <button
            onClick={() => fetchMatches(email)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            ↻ Refresh matches
          </button>
        )}

      </div>
    </div>
  );
}