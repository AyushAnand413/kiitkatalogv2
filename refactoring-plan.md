# KIIT Katalog V2 — Caching & RSC Refactoring Plan

> **Objective:** Eliminate the 100k+ edge requests/day caused by uncached client-side data fetching, while preserving 100% of existing UI functionality. Content changes only when an admin uploads new material, so the data can be cached indefinitely and invalidated on-demand.
>
> **Branch note:** You are currently on `optimizations`. All changes should be made here or in a dedicated feature branch.

---

## Root Cause Summary

| Issue | File(s) | Impact |
|---|---|---|
| `'use client'` + `useEffect` fetch on every render | `papers/page.tsx`, `papers/[paperId]/page.tsx`, `notes/page.tsx`, `dashboard/page.tsx` | Every navigation fires a fresh API → edge call |
| No cache on any API route | All `app/api/` routes | 100% cache-miss rate |
| Prefetch storm from `<Link>` inside lists | `components/subject/paper-card.tsx` | 60+ background requests per viewport scroll |
| N+1 fetch in `fetchSubjectQuestions` | `lib/api-client.ts` | 1 + N simultaneous API calls per practice/pyq load |
| Presigned URL generated on every client mount | `components/subject/paper-viewer.tsx` | One extra edge API hit per paper view |
| `getSubjectMeta()` in layout — no caching | `app/(user)/subject/[id]/layout.tsx` | Repeated 4-query DB hit on every layout render |

---

## Strategy: `use cache` + Tag-based Invalidation

Next.js 16 (already enabled in this project via `cacheComponents: true` in `next.config.ts`) gives us `'use cache'` as a first-class primitive. The platform's content is **admin-write, public-read** — a perfect fit for:

- `cacheLife('max')` on stable catalogue data (semesters, subjects, papers list, notes list).
- Tag-based invalidation via `cacheTag` + `revalidateTag` — cache is busted only when the admin uploads new material.
- RSC-first data fetching — eliminate all `useEffect` fetches on pages that don't need client state at the data layer.

> **Vercel/Serverless note (from Next.js 16 docs):** With the default in-memory handler, serverless instances are ephemeral — entries may not be reused between requests. However, the RSC payloads themselves are cached at CDN level by Vercel's Edge Network, giving us the real savings. For presigned URL generation, the existing `cacheLife('r2ReadURL')` in `lib/r2.ts` is already correct and should be kept.

---

## Phase 1 — Fix the Prefetch Storm (1 line, immediate win)

**File:** `components/subject/paper-card.tsx`

**Problem:** Both `<Link>` elements inside `PaperCard` are eagerly prefetched by Next.js as they scroll into view. A subject page with 30 papers fires 60+ background RSC-payload requests instantly, before the user has even clicked anything.

**Fix:** Add `prefetch={false}` to **both** `<Link>` elements in `PaperCard`. Client-side navigation speed is unchanged — the page loads on click, not on scroll-into-view.

```tsx
// BEFORE
<Link href={`/subject/${subjectId}`} ...>Browse questions</Link>
<Link href={`/subject/${subjectId}/papers/${paper.id}`} ...>View paper</Link>

// AFTER
<Link href={`/subject/${subjectId}`} prefetch={false} ...>Browse questions</Link>
<Link href={`/subject/${subjectId}/papers/${paper.id}`} prefetch={false} ...>View paper</Link>
```

**Audit all other `<Link>` components rendered inside `.map()` loops** — specifically `SubjectCard` (in `components/dashboard/subject-card.tsx`) and `NoteCard` (in `components/notes/note-card.tsx`). Add `prefetch={false}` to any link in a mapped list.

---

## Phase 2 — Create a Cached Data Layer (`lib/data/`)

Extract all database queries into a dedicated `lib/data/` folder. Every exported function uses `'use cache'` + `cacheTag()` so they can be surgically invalidated when the admin writes new data.

### 2.1 — `lib/data/semesters.ts` (new file)

```ts
import { cacheLife, cacheTag } from 'next/cache'
import dbConnect from '@/lib/mongodb'
import { Semester } from '@/models'

// All semesters — used by dashboard and nav
export async function getSemesters() {
  'use cache'
  cacheLife('max')
  cacheTag('semesters')

  await dbConnect()
  return Semester.find({ is_active: true }).sort({ semester_number: 1 }).lean()
}

// Subjects for a single semester — used by dashboard tab switch
export async function getSubjectsForSemester(semesterId: string) {
  'use cache'
  cacheLife('max')
  cacheTag('semesters', `semester:${semesterId}`, 'subjects')

  await dbConnect()
  // Move the full aggregation pipeline from
  // app/api/semesters/[semesterId]/subjects/route.ts here verbatim.
}
```

### 2.2 — `lib/data/subjects.ts` (new file)

```ts
import { cacheLife, cacheTag } from 'next/cache'
import dbConnect from '@/lib/mongodb'
import { Subject, Semester, Paper, Question } from '@/models'

// Subject metadata used by the subject layout header
export async function getSubjectMeta(subjectId: string) {
  'use cache'
  cacheLife('max')
  cacheTag('subjects', `subject:${subjectId}`)

  await dbConnect()
  // Move getSubjectMeta() from app/(user)/subject/[id]/layout.tsx here.
  // Query logic is identical — Subject.findById, Semester.findOne, Paper.find, Question.find.
}
```

### 2.3 — `lib/data/papers.ts` (new file)

```ts
import { cacheLife, cacheTag } from 'next/cache'
import dbConnect from '@/lib/mongodb'
import { Paper } from '@/models'

// Papers list for the subject papers browser
export async function getPapersForSubject(subjectId: string) {
  'use cache'
  cacheLife('max')
  cacheTag('papers', `subject-papers:${subjectId}`)

  await dbConnect()
  return Paper.find({ subject_id: subjectId, is_active: true })
    .sort({ year: -1 })
    .lean()
}

// Single paper with questions — used by PaperViewerPage
export async function getPaperWithQuestions(paperId: string) {
  'use cache'
  cacheLife('max')
  cacheTag('papers', `paper:${paperId}`)

  await dbConnect()
  // Single query with populate — replaces the client-side fetchPaper() which
  // was already doing this in the API route (Paper.findOne + question_ids populated).
  return Paper.findOne({ _id: paperId, is_active: true })
    .populate('question_ids')
    .lean()
}

// All questions for a subject — replaces the N+1 fetchSubjectQuestions pattern
export async function getAllQuestionsForSubject(subjectId: string) {
  'use cache'
  cacheLife('max')
  cacheTag('papers', 'questions', `subject-papers:${subjectId}`)

  await dbConnect()
  const papers = await Paper.find({ subject_id: subjectId, is_active: true })
    .populate('question_ids')
    .lean()
  return papers.flatMap((p: any) => p.question_ids ?? [])
}
```

### 2.4 — `lib/data/notes.ts` (new file)

```ts
import { cacheLife, cacheTag } from 'next/cache'
import dbConnect from '@/lib/mongodb'
import { NotesSet, Note } from '@/models'

// Notes sets for the notes browser (with notes pre-populated)
export async function getNotesSetsForSubject(subjectId: string) {
  'use cache'
  cacheLife('max')
  cacheTag('notes', `subject-notes:${subjectId}`)

  await dbConnect()
  // Populate notes inline so the client doesn't need to fetch individual sets
  return NotesSet.find({ subject_id: subjectId })
    .populate('notes')
    .lean()
}

// Individual set notes (if granular invalidation is needed)
export async function getNotesForSet(setId: string) {
  'use cache'
  cacheLife('max')
  cacheTag('notes', `notes-set:${setId}`)

  await dbConnect()
  return Note.find({ notes_set_id: setId, status: 'approved', is_active: true })
    .sort({ upvote_count: -1 })
    .lean()
}
```

### 2.5 — `lib/data/transforms.ts` (new file)

Move the shape-mapping functions `toPaper()`, `toQuestion()`, `toNote()`, `toNotesSet()` from `lib/api-client.ts` into this shared module. Both the RSC data layer and the remaining client-side code (dashboard subject fetch) can import from here without circular dependencies.

```ts
// lib/data/transforms.ts
export function toPaper(raw: any): IPaperRecord { ... }
export function toQuestion(raw: any, paper: any): IQuestion { ... }
export function toNote(raw: any): INote { ... }
```

> **Why a separate `lib/data/` layer?** It cleanly separates the cache key/tag management from the page layer, and these functions are directly importable in Server Components without going through the client-only `api-client.ts`.

---

## Phase 3 — Refactor Pages to React Server Components

### 3.1 — `app/(user)/subject/[id]/papers/page.tsx`

**Current:** `'use client'` + `useEffect` + `fetchPapers()` (API call after mount)
**Target:** RSC that calls `getPapersForSubject()` directly. The filter/group-by-year UI is extracted into a thin Client Component.

```tsx
// app/(user)/subject/[id]/papers/page.tsx  ← NEW, Server Component
import { getPapersForSubject } from '@/lib/data/papers'
import { toPaper } from '@/lib/data/transforms'
import { PapersClient } from './papers-client'

export default async function PapersPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const rawPapers = await getPapersForSubject(id)
  const papers = rawPapers.map(toPaper)

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">
      <PapersClient papers={papers} subjectId={id} />
    </div>
  )
}
```

```tsx
// app/(user)/subject/[id]/papers/papers-client.tsx  ← NEW, 'use client'
// Contains ALL existing filter chip UI + group-by-year rendering from the old page.
// Props: papers: IPaperRecord[], subjectId: string
// No data fetching. No useEffect. Pure presentation + useState for activeFilter.
'use client'
import { useState } from 'react'
// ... paste existing JSX from papers/page.tsx minus the fetch logic
```

### 3.2 — `app/(user)/subject/[id]/papers/[paperId]/page.tsx`

**Current:** `'use client'` + `useEffect` + `fetchPaper()` + client-side presigned URL fetch
**Target:** RSC fetches paper, questions, and presigned URL. Passes everything as props to `PaperViewer`.

```tsx
// app/(user)/subject/[id]/papers/[paperId]/page.tsx  ← NEW, Server Component
import { getPaperWithQuestions } from '@/lib/data/papers'
import { toPaper, toQuestion } from '@/lib/data/transforms'
import { generateR2ReadUrl } from '@/lib/r2'  // already has 'use cache'
import { PaperViewer } from '@/components/subject/paper-viewer'
import { notFound } from 'next/navigation'

export default async function PaperViewerPage({
  params,
}: {
  params: Promise<{ id: string; paperId: string }>
}) {
  const { id, paperId } = await params
  const raw = await getPaperWithQuestions(paperId)
  if (!raw) notFound()

  const paper = toPaper(raw)
  const questions = (raw.question_ids ?? []).map((q: any) => toQuestion(q, raw))
  // generateR2ReadUrl already has 'use cache' + cacheLife('r2ReadURL'):
  const pdfUrl = raw.r2StorageKey ? await generateR2ReadUrl(raw.r2StorageKey) : '#'

  return (
    <PaperViewer
      paper={paper}
      subjectId={id}
      questions={questions}
      solutions={{}}
      initialPdfUrl={pdfUrl}
    />
  )
}
```

**Changes to `components/subject/paper-viewer.tsx`:**

1. Remove the `useEffect` + `fetchPresignedUrl()` block (lines 68–86).
2. Remove `useState` for `pdfUrl`.
3. Add `initialPdfUrl: string` to `PaperViewerProps`.
4. Initialize `pdfUrl` state from `initialPdfUrl` prop: `useState(initialPdfUrl)`.

The component remains `'use client'` — it still needs `useState` for zoom, panel toggles, and PDF.js document state.

### 3.3 — `app/(user)/subject/[id]/notes/page.tsx`

**Current:** `'use client'` + two `useEffect` calls (one for note-sets list, one for notes within a set)
**Target:** RSC pre-fetches all note-sets (with notes populated). Client Component handles UI state.

```tsx
// app/(user)/subject/[id]/notes/page.tsx  ← NEW, Server Component
import { getNotesSetsForSubject } from '@/lib/data/notes'
import { NotesClient } from './notes-client'

export default async function NotesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const notesSets = await getNotesSetsForSubject(id)
  return <NotesClient notesSets={notesSets} subjectId={id} />
}
```

```tsx
// app/(user)/subject/[id]/notes/notes-client.tsx  ← NEW, 'use client'
// Handles: selectedSet state, filter chips (PDF/PPT/HANDWRITTEN), sort order.
// All notes are already in the notesSets payload — no fetch needed.
// The second useEffect (fetching notes for selected set) is eliminated entirely.
'use client'
// ... paste the existing JSX from notes/page.tsx minus both useEffect calls
```

### 3.4 — `app/(user)/subject/[id]/layout.tsx`

Move `getSubjectMeta()` to the cached data layer. No JSX changes.

```tsx
// layout.tsx — ONLY change is this import:
import { getSubjectMeta } from '@/lib/data/subjects'  // ← was defined inline in this file

// Remove the inline getSubjectMeta() function (lines 16–65).
// SubjectHeader now calls the imported cached version.
```

### 3.5 — `app/(user)/dashboard/page.tsx`

The dashboard's `'use client'` architecture is **intentional** — it depends on `useSearchParams`, `useRouter`, and `localStorage` for the school → branch → semester navigation UX. This cannot be fully moved to RSC.

However, the `fetchSemesters()` call in `useEffect` fires a fresh API call on every dashboard load. Use a hybrid RSC wrapper to pre-load semesters:

```tsx
// app/(user)/dashboard/page.tsx  ← Convert to RSC wrapper
import { getSemesters } from '@/lib/data/semesters'
import { Suspense } from 'react'
import { DashboardContent } from './dashboard-content'

export default async function DashboardPage() {
  const semesters = await getSemesters()  // cached, no API call
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <DashboardContent initialSemesters={semesters} />
    </Suspense>
  )
}
```

```tsx
// app/(user)/dashboard/dashboard-content.tsx  ← RENAMED from the inner DashboardContent
'use client'
// Remove the useEffect+fetchSemesters() block entirely.
// Accept initialSemesters as a prop and initialize useState with it:
//   const [semesters, setSemesters] = useState<ISemesterDoc[]>(initialSemesters)
// Everything else (school/branch/semester UX, localStorage cache, fetchSubjectsForSemester) stays identical.
```

> **Note on subject tab fetching:** `fetchSubjectsForSemester()` is called client-side on tab-switch and remains so. It still hits `/api/semesters/:id/subjects`. As a follow-up, this endpoint can also add `Cache-Control` headers (Phase 7), but a full RSC conversion of the semester tab selector is out of scope for this plan.

---

## Phase 4 — Fix the N+1 Pattern in `fetchSubjectQuestions`

**File:** `lib/api-client.ts` (lines 175–186)

**Current:** 1 request for papers list + N requests for each paper's questions = **1 + N API calls**.

```ts
// BEFORE (N+1 pattern)
const papers = await getData('/api/subjects/....')
const detailed = await Promise.all(papers.map(paper => getData(`/api/papers/${asId(paper._id)}`)))
return detailed.flatMap(paper => (paper.question_ids ?? []).map(...))
```

**Fix:** Replace with `getAllQuestionsForSubject()` from `lib/data/papers.ts` — a single Mongoose query with `.populate()`. This is **1 DB query instead of 1 + N**.

Once `practice/page.tsx` and `pyqs/page.tsx` are converted to RSC, they will call `getAllQuestionsForSubject()` directly. The `fetchSubjectQuestions` export in `api-client.ts` can then be deleted.

---

## Phase 5 — Tag-Based Cache Invalidation at Write Points

Every time an admin action **writes new data**, the relevant `cacheTag` values must be busted via `revalidateTag`. This is what makes the caching safe.

### 5.1 — `app/api/admin/papers/route.ts` (POST handler)

```ts
import { revalidateTag } from 'next/cache'

await paper.save()

// Invalidate all caches that depend on this subject's papers
revalidateTag(`subject-papers:${subjectId}`)
revalidateTag(`subject:${subjectId}`)    // paper count in subject meta changed
revalidateTag('papers')
revalidateTag('subjects')
```

### 5.2 — `app/api/admin/papers/[paperId]/route.ts` (PATCH/DELETE)

```ts
import { revalidateTag } from 'next/cache'

// After any update (parse status change, activation toggle, etc.)
revalidateTag(`paper:${paperId}`)
revalidateTag(`subject-papers:${subjectId}`)
revalidateTag('papers')
```

### 5.3 — `app/api/admin/notes/route.ts` and `notes-sets/route.ts` (POST/PATCH)

```ts
import { revalidateTag } from 'next/cache'

revalidateTag(`subject-notes:${subjectId}`)
revalidateTag(`notes-set:${setId}`)   // where applicable
revalidateTag('notes')
```

### 5.4 — `app/api/admin/semesters/route.ts` and `subjects/route.ts` (POST/PATCH)

```ts
import { revalidateTag } from 'next/cache'

revalidateTag('semesters')
revalidateTag(`semester:${semesterId}`)   // where applicable
revalidateTag('subjects')
```

### Complete Tag Taxonomy

| Cache Tag | Scope | Invalidated By |
|---|---|---|
| `semesters` | All semester data | Admin semester creates/updates |
| `semester:{id}` | One semester's subjects | Admin adds/removes subject |
| `subjects` | All subject metadata | Any subject or paper change |
| `subject:{id}` | One subject's header data | Paper upload, subject edit |
| `papers` | All paper data | Any paper upload/update |
| `subject-papers:{id}` | Papers for one subject | Paper upload for that subject |
| `paper:{id}` | Single paper + questions | Parse pipeline completion |
| `notes` | All notes data | Note approval/rejection |
| `subject-notes:{id}` | Notes for one subject | Note upload/approval |
| `notes-set:{id}` | One notes set | Notes set modification |

---

## Phase 6 — Eliminate the `/api/r2-read-url` Client Call

This is handled as part of Phase 3.2. Summary:

**Current flow (per paper view):**
1. `PaperViewerPage` (client) mounts → `useEffect` fires → `GET /api/r2-read-url?r2StorageKey=...` → presigned URL returned → PDF loads.

**New flow:**
1. `PaperViewerPage` (server) calls `generateR2ReadUrl(key)` directly at render time.
2. `generateR2ReadUrl` already has `'use cache'` + `cacheLife('r2ReadURL')` — the URL is cached for the configured TTL.
3. `PaperViewer` client component receives `initialPdfUrl` as a prop — PDF begins loading immediately, with **zero extra API calls**.

The `GET /api/r2-read-url` route can remain for future use but is no longer in the hot path.

---

## Phase 7 — `Cache-Control` Headers on Public API Routes (Belt-and-Suspenders)

Even after RSC conversion, these routes will still be hit by the admin dashboard and any future API consumers. CDN caching at the HTTP layer provides a second line of defence.

```ts
// Add to all public GET route responses in:
// - app/api/subjects/[subjectId]/papers/route.ts
// - app/api/subjects/[subjectId]/materials/route.ts
// - app/api/papers/[paperId]/route.ts
// - app/api/semesters/route.ts
// - app/api/semesters/[semesterId]/subjects/route.ts

return NextResponse.json({ success: true, data }, {
  headers: {
    'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
  },
})
```

> **Do not** add caching headers to any admin `POST/PATCH/DELETE` route responses.

---

## File-by-File Change Summary

```
MODIFIED
  components/subject/paper-card.tsx
    → Add prefetch={false} to both <Link> elements

  components/dashboard/subject-card.tsx
    → Add prefetch={false} to the subject <Link>

  components/notes/note-card.tsx
    → Add prefetch={false} to any file-link <Link>

  components/subject/paper-viewer.tsx
    → Remove useEffect/fetch for pdfUrl
    → Add initialPdfUrl: string to PaperViewerProps
    → Replace useState('#') with useState(initialPdfUrl)

  app/(user)/subject/[id]/layout.tsx
    → Remove inline getSubjectMeta() function
    → Import getSubjectMeta from @/lib/data/subjects

  app/(user)/subject/[id]/papers/page.tsx
    → Convert from 'use client' RSC; remove all useState/useEffect
    → Fetch via getPapersForSubject(); render <PapersClient>

  app/(user)/subject/[id]/papers/[paperId]/page.tsx
    → Convert from 'use client' to RSC; remove all useState/useEffect
    → Fetch via getPaperWithQuestions() and generateR2ReadUrl()

  app/(user)/subject/[id]/notes/page.tsx
    → Convert from 'use client' to RSC; remove both useEffect calls
    → Fetch via getNotesSetsForSubject(); render <NotesClient>

  app/(user)/dashboard/page.tsx
    → Convert outer shell to RSC; pre-fetch semesters via getSemesters()
    → Move DashboardContent to dashboard-content.tsx

  app/api/admin/papers/route.ts
    → Add revalidateTag calls after paper.save()

  app/api/admin/papers/[paperId]/route.ts
    → Add revalidateTag calls after paper update/delete

  app/api/admin/notes/route.ts
    → Add revalidateTag calls after note approve/reject

  app/api/admin/notes-sets/route.ts
    → Add revalidateTag calls after notes-set write

  app/api/admin/semesters/route.ts
    → Add revalidateTag calls after semester write

  app/api/subjects/[subjectId]/papers/route.ts
    → Add Cache-Control header

  app/api/subjects/[subjectId]/materials/route.ts
    → Add Cache-Control header

  app/api/papers/[paperId]/route.ts
    → Add Cache-Control header

  app/api/semesters/route.ts
    → Add Cache-Control header

  lib/api-client.ts
    → Remove fetchSubjectQuestions (replaced by lib/data/papers.ts)
    → Remove toPaper, toQuestion, toNote, toNotesSet (moved to lib/data/transforms.ts)

ADDED
  lib/data/semesters.ts      → getSemesters(), getSubjectsForSemester()
  lib/data/subjects.ts       → getSubjectMeta()
  lib/data/papers.ts         → getPapersForSubject(), getPaperWithQuestions(), getAllQuestionsForSubject()
  lib/data/notes.ts          → getNotesSetsForSubject(), getNotesForSet()
  lib/data/transforms.ts     → toPaper(), toQuestion(), toNote(), toNotesSet() (moved from api-client.ts)

  app/(user)/subject/[id]/papers/papers-client.tsx   → 'use client' filter UI
  app/(user)/subject/[id]/notes/notes-client.tsx      → 'use client' set-selector + filter UI
  app/(user)/dashboard/dashboard-content.tsx          → 'use client' DashboardContent (extracted)
```

---

## Expected Outcome

| Metric | Before | After |
|---|---|---|
| Edge requests per paper-list page view | 1 API call + 60+ prefetches | 0 (HTML served from CDN cache) |
| Edge requests per paper viewer open | 2 API calls (paper + presigned URL) | 0 on cache hit |
| DB queries per subject layout render | 4 (fresh, every time) | 0 on cache hit; 4 only on cold start |
| DB round-trips for `fetchSubjectQuestions` | 1 + N (21 for 20 papers) | 1 aggregated query |
| Cache invalidation strategy | None (always fresh DB hit) | Per-subject, per-paper tag invalidation |
| Admin upload impact | No cache to bust | `revalidateTag` fires; next request re-warms the cache |

---

## Implementation Order (Prioritised by Traffic Impact)

1. **Phase 1** — `prefetch={false}` on all list `<Link>` elements. *(10 min, no risk, immediate reduction)*
2. **Phase 2** — Create `lib/data/` cached query functions. *(2 h, foundational for all following phases)*
3. **Phase 3.1** — Refactor `papers/page.tsx` to RSC + `PapersClient`. *(2 h, highest-traffic route)*
4. **Phase 3.2 + Phase 6** — Refactor `papers/[paperId]/page.tsx` to RSC; remove client presigned URL fetch. *(2 h)*
5. **Phase 5** — Add `revalidateTag` to all admin write endpoints. *(1 h — do this before going live with caching)*
6. **Phase 3.4** — Move `getSubjectMeta` in `layout.tsx` to cached data layer. *(30 min)*
7. **Phase 3.3** — Refactor `notes/page.tsx` to RSC + `NotesClient`. *(1.5 h)*
8. **Phase 3.5** — Dashboard hybrid RSC/client split. *(2 h, most complex due to localStorage UX)*
9. **Phase 4** — Delete `fetchSubjectQuestions` N+1 pattern, wire to `getAllQuestionsForSubject`. *(30 min)*
10. **Phase 7** — Add `Cache-Control` headers to public API routes. *(30 min)*

---

## Constraints & Non-Goals

- **No functionality changes.** Every existing UI behaviour is preserved exactly. The refactoring is purely about _where_ data is fetched and _whether_ it is cached.
- **Admin pages are excluded.** Admin routes are low-traffic and must always have fresh data. Do not add `'use cache'` to any admin component or admin API response.
- **`localStorage` navigation cache is preserved.** The school → branch → semester UX memory in `lib/navigation-cache.ts` is intentional and is not touched.
- **Static export is not the target.** `use cache` does not support `output: 'export'` (as noted in the Next.js 16 docs), but this project is deployed via Vercel which uses the Node.js adapter — fully compatible.
- **`use cache: remote` is not needed.** Since Vercel's Edge Network caches the RSC payloads at CDN level and admin writes are infrequent, in-memory + CDN caching is sufficient without Redis or KV overhead.
- **`lib/api-client.ts` is not deleted.** It may still be used by client components that make on-demand fetches (e.g., upvote actions). Only the functions replaced by the `lib/data/` layer are removed.
