'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SwapMatch, SwapRequest } from '@/lib/types/swap';

// ── Cycle types (local — mirrors models/SwapCycle.ts) ─────────────────────────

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

/** One resolved pairwise swap in the execution sequence */
interface ISwapAction {
  actionIndex: number;
  personA: ISwapParty;
  personB: ISwapParty;
}

interface ISwapParty {
  name: string;
  email: string;
  phone: string;
  currentSection: string;
  landingSection: string;
  reachesGoal: boolean;
}

// ── Page data shape ───────────────────────────────────────────────────────────

interface MatchData {
  myRequest: SwapRequest;
  perfect: SwapMatch[];
  imperfect: SwapMatch[];
  totalMatches: number;
}

// ============================================================
// ALGORITHM — decompose N-cycle into N-1 pairwise swaps
//
// Anchor = steps[0]. Sweep i from N-1 down to 1, swapping
// the anchor with steps[i] each iteration. After each swap
// steps[i] reaches their final goal; on the last swap (i=1)
// both anchor and steps[1] reach their goals.
// ============================================================

function computeSwapSequence(cycle: ISwapCycle): ISwapAction[] {
  const { steps } = cycle;
  const n = steps.length;
  if (n < 2) return [];

  const currentSections = steps.map((s) => s.fromSection);
  const desiredSections = steps.map((s) => s.toSection);
  const actions: ISwapAction[] = [];

  for (let i = n - 1; i >= 1; i--) {
    const aBefore = currentSections[0];
    const bBefore = currentSections[i];

    actions.push({
      actionIndex: actions.length + 1,
      personA: {
        name: steps[0].name,
        email: steps[0].email,
        phone: steps[0].phone,
        currentSection: aBefore,
        landingSection: bBefore,
        reachesGoal: bBefore === desiredSections[0],
      },
      personB: {
        name: steps[i].name,
        email: steps[i].email,
        phone: steps[i].phone,
        currentSection: bBefore,
        landingSection: aBefore,
        reachesGoal: aBefore === desiredSections[i],
      },
    });

    currentSections[0] = bBefore;
    currentSections[i] = aBefore;
  }

  return actions;
}

// ============================================================
// PERSON BLOCK — one side of a swap action card
// ============================================================

function PersonBlock({
  person,
  isCurrentUser,
}: {
  person: ISwapParty;
  isCurrentUser: boolean;
}) {
  return (
    <div
      className={`rounded-md border p-3 flex flex-col gap-2 ${
        isCurrentUser
          ? 'border-l-2 border-l-primary border-zinc-200 dark:border-zinc-700 bg-[#eaf4ed] dark:bg-green-950/20'
          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
      }`}
    >
      {/* Name */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 leading-tight">
          {person.name}
        </span>
        {isCurrentUser && (
          <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-sm bg-primary text-white">
            You
          </span>
        )}
      </div>

      {/* Currently in */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
          Currently in
        </span>
        <span className="px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 tracking-wide">
          {person.currentSection}
        </span>
      </div>

      {/* Will move to */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
          Will move to
        </span>
        <span
          className={`px-2 py-0.5 rounded-sm border text-xs font-semibold tracking-wide ${
            person.reachesGoal
              ? 'bg-[#eaf4ed] dark:bg-green-950/40 border-green-200 dark:border-green-900 text-primary dark:text-green-400'
              : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
          }`}
        >
          {person.landingSection}
          {person.reachesGoal && ' ✓'}
        </span>
      </div>

      {/* Contact — only for non-self */}
      {!isCurrentUser && (
        <div className="flex flex-col gap-1 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400 select-all">
            {person.email}
          </span>
          {person.phone && (
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-500 select-all">
              {person.phone}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// SWAP ACTION CARD
// ============================================================

function SwapActionCard({
  action,
  totalActions,
  currentUserEmail,
}: {
  action: ISwapAction;
  totalActions: number;
  currentUserEmail: string;
}) {
  const userEmail = currentUserEmail.toLowerCase().trim();
  const isAMe = action.personA.email.toLowerCase() === userEmail;
  const isBMe = action.personB.email.toLowerCase() === userEmail;
  const isUserInvolved = isAMe || isBMe;

  return (
    <div
      className={`rounded-lg border overflow-hidden ${
        isUserInvolved
          ? 'border-primary/30 dark:border-primary/20'
          : 'border-zinc-200 dark:border-zinc-800'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-4 py-2.5 border-b ${
          isUserInvolved
            ? 'border-primary/20 dark:border-primary/10 bg-[#eaf4ed]/60 dark:bg-green-950/20'
            : 'border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900'
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center justify-center w-5 h-5 rounded-sm text-[11px] font-bold ${
              isUserInvolved
                ? 'bg-primary text-white'
                : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {action.actionIndex}
          </span>
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Swap {action.actionIndex} of {totalActions}
          </span>
        </div>
        {isUserInvolved && (
          <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
            You are in this swap
          </span>
        )}
      </div>

      {/* Two-person layout */}
      <div className="p-3">
        {/* Desktop: side by side */}
        <div className="hidden sm:grid grid-cols-[1fr_32px_1fr] gap-2 items-center">
          <PersonBlock person={action.personA} isCurrentUser={isAMe} />
          <div className="flex items-center justify-center text-lg text-zinc-400 dark:text-zinc-500 select-none">
            ⇄
          </div>
          <PersonBlock person={action.personB} isCurrentUser={isBMe} />
        </div>

        {/* Mobile: stacked */}
        <div className="flex flex-col gap-2 sm:hidden">
          <PersonBlock person={action.personA} isCurrentUser={isAMe} />
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-zinc-100 dark:bg-zinc-800" />
            <span className="text-xs text-zinc-400 dark:text-zinc-500 select-none">⇄ swap</span>
            <div className="flex-1 h-px bg-zinc-100 dark:bg-zinc-800" />
          </div>
          <PersonBlock person={action.personB} isCurrentUser={isBMe} />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SWAP CYCLE SECTION — renders when cycle data is present
// ============================================================

function SwapCycleSection({
  cycle,
  currentUserEmail,
}: {
  cycle: ISwapCycle;
  currentUserEmail: string;
}) {
  const [expanded, setExpanded] = useState(true);

  const userEmail = currentUserEmail.toLowerCase().trim();
  const userStep = cycle.steps.find((s) => s.email.toLowerCase() === userEmail);
  const swapActions = computeSwapSequence(cycle);
  const totalActions = swapActions.length;

  const mySwapNumbers = swapActions
    .filter(
      (a) =>
        a.personA.email.toLowerCase() === userEmail ||
        a.personB.email.toLowerCase() === userEmail
    )
    .map((a) => `#${a.actionIndex}`)
    .join(' and ');

  return (
    <section className="mb-10">
      {/* Section title — clickable header to collapse/expand */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between gap-3 mb-5 group text-left"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            Your swap cycle
          </h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { label: cycle.branch },
              { label: cycle.semester },
            ].map(({ label }) => (
              <span
                key={label}
                className="px-2 py-0.5 rounded-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-600 dark:text-zinc-400"
              >
                {label}
              </span>
            ))}
            <span className="px-2 py-0.5 rounded-sm bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
              {cycle.length} people
            </span>
            {/* Experimental warning badge */}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-[10px] font-semibold uppercase tracking-wide text-red-600 dark:text-red-400">
              ⚠ Experimental
            </span>
          </div>
        </div>
        <span
          className="text-zinc-400 dark:text-zinc-500 text-xs font-medium select-none flex-shrink-0 transition-transform duration-100"
          style={{ transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}
        >
          ▾
        </span>
      </button>

      {/* Collapsible body */}
      {expanded && (
        <>

        {/* Important note */}
          <div className="mb-4 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400 mb-1.5">
              Important
            </p>
            <ul className="space-y-1">
              {[
                <> The Swap Cycle Represents a set of people who, if perform the swaps in the order <span className="font-medium text-zinc-800 dark:text-zinc-200">exactly as specified below</span> then they will all get <span className="font-medium text-zinc-800 dark:text-zinc-200">one of their preferred sections.</span> </>,
                <>Complete swaps <span className="font-medium text-zinc-800 dark:text-zinc-200">in numbered order</span> — each depends on the previous.</>,
                <>You may temporarily sit in an intermediate section between your swaps. This is expected.</>,
              ].map((item, i) => (
                <li key={i} className="text-xs text-zinc-600 dark:text-zinc-400 flex gap-2">
                  <span className="text-zinc-300 dark:text-zinc-600 flex-shrink-0 mt-px">—</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Your goal */}
          {userStep && (
            <div className="mb-4 rounded-md border border-l-2 border-l-primary border-zinc-200 dark:border-zinc-700 bg-[#eaf4ed] dark:bg-green-950/20 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-primary mb-1">
                Your goal
              </p>
              <p className="text-sm text-zinc-800 dark:text-zinc-200">
                You end up in{' '}
                <span className="font-bold text-primary">{userStep.toSection}</span>
                {' '}(from{' '}
                <span className="font-semibold">{userStep.fromSection}</span>
                ). You participate in swap{mySwapNumbers ? ` ${mySwapNumbers}` : ''}.
              </p>
            </div>
          )}

          

          {/* Swap sequence */}
          <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500 mb-3">
            Swap sequence — {totalActions} step{totalActions !== 1 ? 's' : ''}
          </p>
          <div className="flex flex-col gap-2.5">
            {swapActions.map((action) => (
              <SwapActionCard
                key={action.actionIndex}
                action={action}
                totalActions={totalActions}
                currentUserEmail={currentUserEmail}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

// ============================================================
// NO CYCLE BANNER — inline, not full-page
// ============================================================

function NoCycleBanner() {
  return (
    <div className="mb-10 rounded-lg border border-dashed border-zinc-200 dark:border-zinc-700 px-5 py-5">
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
        Not assigned to a swap cycle yet
      </p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-prose">
        The matching algorithm runs periodically. Once enough compatible students
        have registered, a cycle will be assembled and shown here. Your individual
        matches are listed below in the meantime.
      </p>
    </div>
  );
}

// ============================================================
// MATCH CARD — perfect / imperfect individual match
// ============================================================

function MatchCard({ match }: { match: SwapMatch }) {
  const { matchType, matchedOnSection, matchedOnRank, request } = match;
  const isPerfect = matchType === 'perfect';

  return (
    <div
      className={`rounded-md border p-4 ${
        isPerfect
          ? 'border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20'
          : 'border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {request.name}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{request.email}</p>
          {request.phone && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{request.phone}</p>
          )}
        </div>
        <span
          className={`flex-shrink-0 text-[11px] font-semibold px-2 py-1 rounded-sm ${
            isPerfect
              ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
              : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
          }`}
        >
          {isPerfect ? '✦ Perfect' : '◎ Imperfect'}
        </span>
      </div>

      {/* Section swap direction */}
      <div className="flex items-center gap-2 text-sm mb-2 flex-wrap">
        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {request.currentSection}
        </span>
        <span className="text-zinc-400 dark:text-zinc-500 text-xs">→</span>
        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {request.preferredSections.join(', ')}
        </span>
      </div>

      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
        Matches your preference #{matchedOnRank} —{' '}
        <span className="font-medium text-zinc-800 dark:text-zinc-200">{matchedOnSection}</span>
      </p>

      <a
        href={`mailto:${request.email}?subject=Section Swap Request — ${request.currentSection}&body=Hi ${request.name},%0A%0AI found your section swap request on KIITKatalog. I'm currently in ${matchedOnSection} and would like to explore a swap.%0A%0AThanks!`}
        className="text-xs font-medium text-primary hover:underline transition-colors duration-75"
      >
        Send email →
      </a>
    </div>
  );
}

// ============================================================
// MY REQUEST BADGE
// ============================================================

function MyRequestBadge({ request }: { request: SwapRequest }) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md p-3.5 flex items-center justify-between gap-4 mb-7">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500 mb-1">
          Your active request
        </p>
        <div className="flex items-center gap-1.5 text-sm flex-wrap">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            {request.currentSection}
          </span>
          <span className="text-zinc-400 dark:text-zinc-500 text-xs">→</span>
          {request.preferredSections.map((s, i) => (
            <span key={s} className="inline-flex items-center gap-0.5">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500">#{i + 1}</span>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">{s}</span>
            </span>
          ))}
        </div>
      </div>
      <Link
        href="/swap/register"
        className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 border border-zinc-200 dark:border-zinc-700 rounded-md px-3 py-1.5 transition-colors duration-75 flex-shrink-0"
      >
        Edit
      </Link>
    </div>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function SwapMatchesPage() {
  const [cycleData, setCycleData] = useState<ISwapCycle | null | undefined>(undefined); // undefined = loading
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [matchError, setMatchError] = useState('');
  const [cycleError, setCycleError] = useState('');

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    setMatchError('');
    setCycleError('');

    try {
      // 1. Get session email — needed for the matches endpoint
      const sessionRes = await fetch('/api/auth/session');
      const sessionData = await sessionRes.json();
      const email: string = sessionData?.user?.email?.toLowerCase().trim() ?? '';
      setCurrentUserEmail(email);

      if (!email) {
        setMatchError('Could not determine your email from session.');
        setLoading(false);
        return;
      }

      // 2. Fetch both in parallel
      const [cycleRes, matchRes] = await Promise.all([
        fetch('/api/swap/mycycle'),
        fetch(`/api/swap/matches?email=${encodeURIComponent(email)}`),
      ]);

      // Cycle
      const cycleJson = await cycleRes.json();
      if (!cycleRes.ok || !cycleJson.success) {
        setCycleError(cycleJson.message || 'Failed to load swap cycle.');
        setCycleData(null);
      } else {
        setCycleData(cycleJson.data ?? null); // null = no cycle, not an error
      }

      // Matches
      const matchJson = await matchRes.json();
      if (!matchRes.ok || !matchJson.success) {
        setMatchError(matchJson.message || 'Failed to load matches.');
      } else {
        setMatchData(matchJson.data);
      }
    } catch {
      setMatchError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // ── Loading ──────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading your matches…</p>
      </div>
    );
  }

  // ── No request at all ────────────────────────────────────────────────────────

  if (matchError?.toLowerCase().includes('no active swap request')) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 mb-2">
            No swap request found
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
            Register a swap request first to see your matches and cycle.
          </p>
          <Link
            href="/swap/register"
            className="px-5 py-2.5 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors duration-75"
          >
            Register now
          </Link>
        </div>
      </div>
    );
  }

  // ── Main render ──────────────────────────────────────────────────────────────

  const perfect = matchData?.perfect ?? [];
  const imperfect = matchData?.imperfect ?? [];
  const total = matchData?.totalMatches ?? 0;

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
            Your matches
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {total === 0
              ? 'No matches found yet. Check back as more students register.'
              : `${total} student${total > 1 ? 's' : ''} matched — ${perfect.length} perfect, ${imperfect.length} imperfect.`}
          </p>
        </div>

        {/* Active request badge */}
        {matchData?.myRequest && <MyRequestBadge request={matchData.myRequest} />}

        {/* ── CYCLE SECTION ─────────────────────────────────────────────── */}
        {cycleError ? (
          <div className="mb-8 rounded-md border border-zinc-200 dark:border-zinc-800 px-4 py-3">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Could not load swap cycle: {cycleError}
            </p>
          </div>
        ) : cycleData ? (
          <SwapCycleSection cycle={cycleData} currentUserEmail={currentUserEmail} />
        ) : (
          <NoCycleBanner />
        )}

        {/* ── MATCHES SECTION ───────────────────────────────────────────── */}
        {perfect.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
              Perfect matches ({perfect.length})
            </h2>
            <div className="space-y-2.5">
              {perfect.map((m, i) => <MatchCard key={i} match={m} />)}
            </div>
          </section>
        )}

        {imperfect.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              Imperfect matches ({imperfect.length})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              These students are in one of your preferred sections but want a different one.
            </p>
            <div className="space-y-2.5">
              {imperfect.map((m, i) => <MatchCard key={i} match={m} />)}
            </div>
          </section>
        )}

        {total === 0 && (
          <div className="text-center py-12 border border-dashed border-zinc-200 dark:border-zinc-700 rounded-lg">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
              No individual matches yet for any of your preferred sections.
            </p>
            <button
              onClick={loadAll}
              className="text-xs font-medium text-primary hover:underline"
            >
              Refresh
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={loadAll}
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