'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ISwapStep {
  name: string;
  email: string;
  phone: string;
  fromSection: string;
  toSection: string;
}

interface ISwapCycle {
  _id: string;
  branch: string;
  semester: string;
  length: number;
  steps: ISwapStep[];
  participantEmails: string[];
}

// ============================================================
// STEP CARD — one participant in the chain
// ============================================================
function StepCard({
  step,
  index,
  isCurrentUser,
  isLast,
}: {
  step: ISwapStep;
  index: number;
  isCurrentUser: boolean;
  isLast: boolean;
}) {
  return (
    <div className="relative flex flex-col sm:flex-row sm:items-stretch gap-0">
      {/* Card */}
      <div
        className={`flex-1 rounded-md border p-4 transition-colors duration-75 ${
          isCurrentUser
            ? 'border-l-2 border-l-primary border-zinc-200 dark:border-zinc-700 bg-[#eaf4ed] dark:bg-green-950/20'
            : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
        }`}
      >
        {/* Step number + name row */}
        <div className="flex items-center gap-2.5 mb-3">
          <span
            className={`flex-shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-semibold ${
              isCurrentUser
                ? 'bg-primary text-white'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {index + 1}
          </span>
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 truncate">
              {step.name}
            </span>
            {isCurrentUser && (
              <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-sm bg-primary text-white">
                You
              </span>
            )}
          </div>
        </div>

        {/* Section swap arrow */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 tracking-wide">
            {step.fromSection}
          </span>
          <span className="text-zinc-400 dark:text-zinc-500 text-sm font-medium">→</span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#eaf4ed] dark:bg-green-950/40 border border-green-200 dark:border-green-900 text-xs font-semibold text-primary dark:text-green-400 tracking-wide">
            {step.toSection}
          </span>
        </div>

        {/* Contact info */}
        <div className="space-y-0.5">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
            {step.email}
          </p>
          {step.phone ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{step.phone}</p>
          ) : null}
        </div>

        {/* Contact actions — only shown for non-self steps */}
        {!isCurrentUser && (
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <a
              href={`mailto:${step.email}?subject=Section Swap Coordination — ${step.fromSection}&body=Hi ${step.name},%0A%0AI'm part of the same swap cycle as you on KIITKatalog. I'm in ${step.fromSection} and we need to coordinate our section swap. Could you reach out at your earliest convenience?%0A%0AThanks!`}
              className="text-xs font-medium text-primary hover:text-primary/80 transition-colors duration-75 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
            >
              Email →
            </a>
            {step.phone && (
              <a
                href={`tel:${step.phone}`}
                className="text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors duration-75"
              >
                Call
              </a>
            )}
          </div>
        )}
      </div>

      {/* Connector line + arrow — points to next card (hidden on last) */}
      {!isLast && (
        <div className="flex sm:flex-col items-center justify-center py-1 sm:py-0 sm:px-2 my-0 sm:my-2">
          {/* Vertical connector on desktop, horizontal on mobile */}
          <div className="hidden sm:flex flex-col items-center gap-0.5 text-zinc-300 dark:text-zinc-600">
            <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-700" />
            <span className="text-xs leading-none">↓</span>
            <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-700" />
          </div>
          <div className="flex sm:hidden items-center gap-0.5 text-zinc-300 dark:text-zinc-600">
            <div className="h-px w-4 bg-zinc-200 dark:bg-zinc-700" />
            <span className="text-xs leading-none">→</span>
            <div className="h-px w-4 bg-zinc-200 dark:bg-zinc-700" />
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// CYCLE CHAIN VIEWER
// ============================================================
function SwapChainViewer({
  cycle,
  currentUserEmail,
}: {
  cycle: ISwapCycle;
  currentUserEmail: string;
}) {
  const normalizedEmail = currentUserEmail.toLowerCase().trim();
  const userStep = cycle.steps.find(
    (s) => s.email.toLowerCase().trim() === normalizedEmail
  );

  return (
    <div>
      {/* Cycle meta */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            Branch
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {cycle.branch}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            Semester
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {cycle.semester}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            Participants
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
            {cycle.length}
          </span>
        </div>
      </div>

      {/* Your action summary */}
      {userStep && (
        <div className="mb-6 rounded-md border border-l-2 border-l-primary border-zinc-200 dark:border-zinc-700 bg-[#eaf4ed] dark:bg-green-950/20 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">
            Your action
          </p>
          <p className="text-sm text-zinc-800 dark:text-zinc-200">
            Move from{' '}
            <span className="font-semibold">{userStep.fromSection}</span> to{' '}
            <span className="font-semibold text-primary">{userStep.toSection}</span>
          </p>
        </div>
      )}

      {/* How-to instructions */}
      <div className="mb-6 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400 mb-2">
          How to execute this swap
        </p>
        <ol className="space-y-1 list-decimal list-inside">
          <li className="text-xs text-zinc-600 dark:text-zinc-400">
            Everyone in the chain must contact the person <span className="font-medium text-zinc-800 dark:text-zinc-200">below them</span> to confirm.
          </li>
          <li className="text-xs text-zinc-600 dark:text-zinc-400">
            All {cycle.length} participants must coordinate simultaneously at the registrar.
          </li>
          <li className="text-xs text-zinc-600 dark:text-zinc-400">
            Submit section change forms together — chain swaps must happen in one go.
          </li>
        </ol>
      </div>

      {/* Chain — vertical on desktop, scrollable horizontal on mobile */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500 mb-4">
          Swap chain — {cycle.length} steps
        </p>

        {/* Desktop: vertical stack */}
        <div className="hidden sm:flex flex-col">
          {cycle.steps.map((step, i) => (
            <StepCard
              key={step.email}
              step={step}
              index={i}
              isCurrentUser={step.email.toLowerCase().trim() === normalizedEmail}
              isLast={i === cycle.steps.length - 1}
            />
          ))}
          {/* Cycle close indicator */}
          <div className="flex flex-col items-center my-1 text-zinc-300 dark:text-zinc-600">
            <div className="w-px h-3 bg-zinc-200 dark:bg-zinc-700" />
            <span className="text-xs leading-none">↩</span>
          </div>
          <p className="text-xs text-center text-zinc-400 dark:text-zinc-500 mt-1">
            Cycle closes — Step 1 moves into Step {cycle.length}'s vacated section
          </p>
        </div>

        {/* Mobile: numbered list style for clarity */}
        <div className="flex flex-col gap-2 sm:hidden">
          {cycle.steps.map((step, i) => (
            <div key={step.email} className="flex gap-3">
              {/* Step indicator column */}
              <div className="flex flex-col items-center">
                <span
                  className={`flex-shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-semibold ${
                    step.email.toLowerCase().trim() === normalizedEmail
                      ? 'bg-primary text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {i + 1}
                </span>
                {i < cycle.steps.length - 1 && (
                  <div className="w-px flex-1 min-h-4 bg-zinc-200 dark:bg-zinc-700 mt-1" />
                )}
              </div>

              {/* Card content */}
              <div
                className={`flex-1 pb-3 ${
                  i < cycle.steps.length - 1 ? 'border-b border-zinc-100 dark:border-zinc-800' : ''
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                    {step.name}
                  </span>
                  {step.email.toLowerCase().trim() === normalizedEmail && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-sm bg-primary text-white">
                      You
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    {step.fromSection}
                  </span>
                  <span className="text-zinc-400 text-xs">→</span>
                  <span className="px-2 py-0.5 rounded-sm bg-[#eaf4ed] dark:bg-green-950/40 border border-green-200 dark:border-green-900 text-xs font-semibold text-primary dark:text-green-400">
                    {step.toSection}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{step.email}</p>
                {step.phone && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{step.phone}</p>
                )}
                {step.email.toLowerCase().trim() !== normalizedEmail && (
                  <a
                    href={`mailto:${step.email}?subject=Section Swap Coordination — ${step.fromSection}&body=Hi ${step.name},%0A%0AI'm part of the same swap cycle as you on KIITKatalog. Can we coordinate our section swap?%0A%0AThanks!`}
                    className="inline-block mt-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    Email →
                  </a>
                )}
              </div>
            </div>
          ))}
          <p className="text-xs text-center text-zinc-400 dark:text-zinc-500 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            ↩ Cycle closes — Step 1 moves into Step {cycle.length}'s section
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EMPTY / NO CYCLE STATE
// ============================================================
function NoCycleState() {
  return (
    <div className="text-center py-14 border border-dashed border-zinc-200 dark:border-zinc-700 rounded-lg">
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
        No swap cycle found yet
      </p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto mb-5">
        The matching algorithm runs periodically. Check back soon — you'll appear
        here once you're part of a valid cycle.
      </p>
      <Link
        href="/swap/register"
        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
      >
        View or edit your request →
      </Link>
    </div>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function SwapMatchesPage() {
  const [cycle, setCycle] = useState<ISwapCycle | null>(null);
  const [currentUserEmail, setCurrentUserEmail] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCycle();
  }, []);

  async function fetchCycle() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/swap/mycycle');
      const json = await res.json();

      if (res.status === 401) {
        setError('Not authenticated. Please sign in.');
        return;
      }

      if (!json.success) {
        setError(json.message || 'Failed to load your swap cycle.');
        return;
      }

      // Extract the current user's email from the first step that matches
      // The API uses session-based auth so we can infer from participantEmails
      // We'll get it from the session separately via a /api/auth/session call
      setCycle(json.data);

      // Fetch session to know which step belongs to the current user
      const sessionRes = await fetch('/api/auth/session');
      const sessionData = await sessionRes.json();
      if (sessionData?.user?.email) {
        setCurrentUserEmail(sessionData.user.email.toLowerCase().trim());
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading your swap cycle…</p>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <p className="text-sm text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchCycle}
            className="text-sm text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // ── Main render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-10 sm:py-14">

        {/* Back nav */}
        <Link
          href="/swap"
          className="inline-flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-75 mb-7"
        >
          ← Section Swap
        </Link>

        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-1">
            Your swap cycle
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {cycle
              ? `You are part of a ${cycle.length}-person swap chain. Follow the steps below to coordinate.`
              : 'You are not currently assigned to a swap cycle.'}
          </p>
        </div>

        {/* Content */}
        {cycle ? (
          <SwapChainViewer cycle={cycle} currentUserEmail={currentUserEmail} />
        ) : (
          <NoCycleState />
        )}

        {/* Refresh */}
        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={fetchCycle}
            className="text-xs text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors duration-75"
          >
            ↻ Refresh
          </button>
          <Link
            href="/swap/register"
            className="text-xs text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors duration-75"
          >
            Edit my request →
          </Link>
        </div>

      </div>
    </div>
  );
}