# Frontend ↔ Backend Integration Guide

This document is the single reference for wiring the frontend mock layer to real API endpoints. Every file path, line number, and data shape is documented here. Work through the sections in order — auth must be done first as every other endpoint depends on it.

---

## Status Overview

| Area | Status | Notes |
|---|---|---|
| Paper upload (admin) | ✅ **Live** | Hits real endpoints — no changes needed |
| Auth (NextAuth) | 🔴 **Stubbed** | Must be done first |
| Admin route protection | 🟡 **Partial** | Cookie check works; role check commented out |
| GET semesters / subjects | 🔴 **Mocked** | Dashboard reads from `lib/mock/semesters.ts` |
| GET papers / questions | 🔴 **Mocked** | PYQ page reads from `lib/mock/questions.ts` |
| GET notes / materials | 🔴 **Mocked** | Notes page reads from `lib/mock/notes.ts` |
| POST chat (RAG) | 🔴 **Mocked** | `lib/hooks/use-chat.ts` has real impl commented out |
| POST upvote | 🔴 **Mocked** | Client-side state only, no API call |
| GET admin stats | 🔴 **Mocked** | Hardcoded in `lib/mock/admin.ts` |

---

## 1. Authentication (do this first)

Everything downstream depends on auth being wired. The frontend uses **Auth.js (NextAuth v5)** with Google OAuth restricted to `@kiit.ac.in` emails.

### 1.1 Create `lib/auth-options.ts`

This file does not exist yet. Create it:

```ts
// lib/auth-options.ts
import type { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { connectDB } from './mongodb'
import User from '@/models/user.model'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const email = user.email ?? ''
      const isKiit  = email.endsWith('@kiit.ac.in')
      const isAdmin = process.env.ADMIN_EMAILS?.split(',').includes(email)
      return isKiit || !!isAdmin
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) {
        await connectDB()
        const dbUser = await User.findOneAndUpdate(
          { email: user.email },
          { $set: { name: user.name, last_active_at: new Date() } },
          { upsert: true, new: true }
        )
        token.role = dbUser.role   // 'student' | 'contributor' | 'admin' | 'superadmin'
      }
      return token
    },
  },
}
```

### 1.2 Wire the NextAuth route

`app/api/auth/[...nextauth]/route.ts` already exists but currently errors because `next-auth` is not installed. Install it and update the file:

```bash
npm install next-auth
```

```ts
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth-options'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

### 1.3 Activate the admin layout role check

**File:** [`app/(admin)/layout.tsx`](app/(admin)/layout.tsx)

Uncomment these three lines:

```ts
// Before (lines are commented out):
// import { redirect }         from 'next/navigation'
// import { getServerSession } from 'next-auth'
// import { authOptions }      from '@/lib/auth-options'

// Inside the layout function, uncomment:
// const session = await getServerSession(authOptions)
// if (!session?.user || session.user.role !== 'admin') {
//   redirect('/signin?callbackUrl=/admin/dashboard')
// }
```

### 1.4 Pass the user session to `<Navbar />`

**File:** [`app/(user)/layout.tsx`](app/(user)/layout.tsx)

The Navbar accepts a `user` prop but never receives it. Update the layout:

```ts
// app/(user)/layout.tsx
import { getServerSession } from 'next-auth'
import { authOptions }      from '@/lib/auth-options'
import { Navbar }           from '@/components/layout/navbar'

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  const user = session?.user
    ? { name: session.user.name!, email: session.user.email!, image: session.user.image }
    : null

  return (
    <>
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
    </>
  )
}
```

This activates the authenticated avatar, sign-out button, and notification bell in the navbar. The guest "Sign in" button disappears automatically.

### 1.5 Required environment variables

Add to `.env.local`:

```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXTAUTH_SECRET=          # generate with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
ADMIN_EMAILS=admin@kiit.ac.in,swayammishra1504@gmail.com
```

---

## 2. Dashboard — Semester & Subject Browsing

### 2.1 GET /api/semesters (all semesters)

**File:** [`app/(user)/dashboard/page.tsx`](app/(user)/dashboard/page.tsx), lines 48–55

The dashboard calls three helper functions that all derive from `MOCK_SEMESTERS`. Replace the import and all three calls together.

**Current (mock):**
```ts
import {
  getUniqueSchools,
  getUniqueBranches,
  getSemestersForBranch,
} from '@/lib/mock/semesters'

// In DashboardContent():
const uniqueSchools  = useMemo(() => getUniqueSchools(), [])
const uniqueBranches = useMemo(() => getUniqueBranches(school), [school])
// Inside SubjectBrowser:
const semesters = useMemo(() => getSemestersForBranch(school, branch), [school, branch])
```

**How to replace:** Fetch `GET /api/semesters` once at the top of `DashboardContent`, then derive the same values client-side from the response.

```ts
// Fetch all semesters once
const [semesters, setSemesters] = useState<ISemesterDoc[]>([])
useEffect(() => {
  fetch('/api/semesters')
    .then((r) => r.json())
    .then((data: ISemesterDoc[]) => setSemesters(data.filter((s) => s.is_active)))
}, [])

// Derive navigation tree (same logic as helpers, just inline)
const uniqueSchools  = [...new Set(semesters.map((s) => s.school))]
const uniqueBranches = [...new Set(semesters.filter((s) => s.school === school).map((s) => s.branch))]
const semesterTabs   = semesters
  .filter((s) => s.school === school && s.branch === branch)
  .sort((a, b) => a.semester_number - b.semester_number)
```

**API response shape** — each item matches `ISemesterDoc` in [`lib/mock/semesters.ts`](lib/mock/semesters.ts) exactly:

```ts
{
  _id:             string   // MongoDB ObjectId — used as the key for subject fetch
  semester_number: number   // 1–10
  branch:          string   // 'CSE', 'IT', 'ECE' etc.
  school:          string   // 'SCSE', 'ENTC', 'MECH' etc.
  is_active:       boolean
  // UI helper fields — compute server-side or add to API response:
  label:           string   // 'S4' — derive from semester_number
  subjectCount:    number   // subject_ids[].length
  paperCount:      number   // aggregate from Paper collection
}
```

### 2.2 GET /api/semesters/:semesterId/subjects

**File:** [`app/(user)/dashboard/page.tsx`](app/(user)/dashboard/page.tsx), line 135

**Current (mock):**
```ts
import { getSubjectsForSemester } from '@/lib/mock/subjects'

// Inside SubjectBrowser, when activeSem changes:
const subjects = activeSem ? getSubjectsForSemester(activeSem) : []
```

**Replace with:**
```ts
const [subjects, setSubjects] = useState<ISubjectCard[]>([])
useEffect(() => {
  if (!activeSemId) return
  fetch(`/api/semesters/${activeSemId}/subjects`)
    .then((r) => r.json())
    .then(setSubjects)
}, [activeSemId])
```

**`activeSemId` is the MongoDB `_id`** of the selected semester — already stored in state as a string. Pass it directly to the URL.

**API response shape** — each item maps to `ISubjectCard` in [`lib/mock/subjects.ts`](lib/mock/subjects.ts):

```ts
{
  id:         string      // Subject _id (MongoDB ObjectId)
  code:       string      // from KIIT subject code field (subject_code_on_paper or admin_name)
  name:       string      // display_name from Subject document
  papers:     number      // count of Paper documents for this subject
  years:      string      // e.g. '2019–2024' — derived on the server
  examTypes:  ExamType[]  // unique exam_type values across papers: 'midsem' | 'endsem' etc.
  trending?:  boolean     // optional — based on recent upvote activity
}
```

> **Important:** The frontend uses `subject.id` as the URL param for `/subject/[id]`. This must be the MongoDB `_id` string of the Subject document — not the KIIT subject code.

### 2.3 StatsBar

**File:** [`components/dashboard/stats-bar.tsx`](components/dashboard/stats-bar.tsx), lines 5–10

`PLATFORM_STATS` is hardcoded. Replace with a single fetch:

```ts
// Replace PLATFORM_STATS with:
const [stats, setStats] = useState([
  { label: 'Total papers',   value: '...' },
  { label: 'Subjects',       value: '...' },
  { label: 'AI solutions',   value: '...' },
  { label: 'Contributors',   value: '...' },
])
useEffect(() => {
  fetch('/api/stats').then((r) => r.json()).then(setStats)
}, [])
```

Add `'use client'` to the file if it doesn't already have it.

---

## 3. Subject Page — PYQs, Papers, Analytics, Practice

All four tabs read from the same data source: questions extracted from papers for a given subject. They all need `GET /api/subjects/:subjectId/papers` to be wired.

### 3.1 GET /api/subjects/:subjectId/papers (questions + papers)

This endpoint needs to return two things the frontend uses separately:
1. **Flat question list** (for PYQ tab, practice, analytics)
2. **Papers list** (for Papers tab — PDFs, parse status)

You can return them in one response or split into two endpoints.

**Recommended response envelope:**
```json
{
  "questions": [...],
  "papers": [...]
}
```

#### PYQ tab (questions)

**File:** [`app/(user)/subject/[id]/page.tsx`](app/(user)/subject/[id]/page.tsx), line 118

**Current:**
```ts
const allQuestions = MOCK_QUESTIONS[id] ?? []
```

**Replace with:**
```ts
const [allQuestions, setAllQuestions] = useState<IQuestion[]>([])
useEffect(() => {
  fetch(`/api/subjects/${id}/papers`)
    .then((r) => r.json())
    .then((data) => setAllQuestions(data.questions))
}, [id])
```

**API question shape** — maps to `IQuestion` in [`lib/mock/questions.ts`](lib/mock/questions.ts):

```ts
{
  id:          string      // Question _id
  number:      number      // question_number from DB
  body:        string      // body_md (Markdown)
  topics:      string[]    // topics[] from DB
  marks:       number
  year:        number      // denormalized from parent Paper.year
  examType:    ExamType    // denormalized from parent Paper.exam_type
  upvotes:     number      // upvote_count (not in DB schema — add or compute)
  hasSolution: boolean     // solution_id !== null
}
```

> **Note on `year` and `examType`:** These are on the `Paper` document, not `Question`. The API must denormalize them into each question object before returning — the frontend expects them flat.

> **Note on `upvotes`:** The DB schema does not have an upvote count on Question. Either add a `upvote_count` field to the Question schema, or skip displaying it until the upvote endpoint is wired.

#### Papers tab (paper list)

**File:** [`app/(user)/subject/[id]/papers/page.tsx`](app/(user)/subject/[id]/papers/page.tsx), line 26

**Current:**
```ts
const allPapers = getMockPapers(id)
```

**Replace with:**
```ts
const [allPapers, setAllPapers] = useState<IPaperRecord[]>([])
useEffect(() => {
  fetch(`/api/subjects/${id}/papers`)
    .then((r) => r.json())
    .then((data) => setAllPapers(data.papers))
}, [id])
```

**API paper shape** — maps to `IPaperRecord` in [`lib/mock/papers.ts`](lib/mock/papers.ts):

```ts
{
  id:            string       // Paper _id
  subjectId:     string       // subject_id
  year:          number       // Paper.year
  examType:      ExamType     // Paper.exam_type
  fileName:      string       // derived from r2_file_url or subject_name_on_paper
  fileUrl:       string       // r2_file_url
  fileSizeMb:    number       // optional — store at upload time
  questionCount: number       // Paper.question_count
  parseStatus:   ParseStatus  // Paper.parse_status: 'pending'|'processing'|'done'|'failed'
  uploadedAt:    string       // formatted createdAt
}
```

#### Analytics tab

**File:** [`app/(user)/subject/[id]/analytics/page.tsx`](app/(user)/subject/[id]/analytics/page.tsx), line 38

**Current:**
```ts
const questions = MOCK_QUESTIONS[id] ?? []
const stats     = computeAnalytics(questions)
```

`computeAnalytics()` in [`lib/mock/analytics.ts`](lib/mock/analytics.ts) is a pure function — it takes `IQuestion[]` and derives all stats. No changes needed to the analytics logic. Just replace the data source:

```ts
// In AnalyticsPage (convert to client component or fetch server-side):
const questions = await fetch(`/api/subjects/${id}/papers`)
  .then((r) => r.json())
  .then((data) => data.questions)
const stats = computeAnalytics(questions)
```

#### Practice tab

**File:** [`app/(user)/subject/[id]/practice/page.tsx`](app/(user)/subject/[id]/practice/page.tsx), line 12

**Current:**
```ts
const allQuestions = MOCK_QUESTIONS[id] ?? []
```

Same swap as the PYQ tab. Practice mode only needs `IQuestion[]` — no other changes.

### 3.2 GET /api/papers/:paperId (individual paper)

**File:** [`app/(user)/subject/[id]/papers/[paperId]/page.tsx`](app/(user)/subject/[id]/papers/[paperId]/page.tsx)

This page (the individual paper viewer) should fetch:
```ts
const paper = await fetch(`/api/papers/${paperId}`).then((r) => r.json())
```

Returns the full `Paper` document including `r2_file_url` (PDF download link), `question_count`, `parse_status`, and `has_solution_pdf`.

### 3.3 Subject layout — solutions count

**File:** [`app/(user)/subject/[id]/layout.tsx`](app/(user)/subject/[id]/layout.tsx), line 66

**Current:**
```ts
{ icon: Sparkles, value: Object.keys(MOCK_SOLUTIONS).length, label: 'solutions' }
```

This currently counts keys in the mock solutions object. Replace with a `totalSolutions` field from the subject metadata API:

```ts
// Add totalSolutions to ISubjectMeta or return it from a GET /api/subjects/:id endpoint
{ icon: Sparkles, value: meta.totalSolutions, label: 'solutions' }
```

---

## 4. Notes — Community Materials

### 4.1 GET /api/subjects/:subjectId/materials

**File:** [`app/(user)/subject/[id]/notes/page.tsx`](app/(user)/subject/[id]/notes/page.tsx), line 28

**Current:**
```ts
const allNotes = getMockNotes(id)
```

**Replace with:**
```ts
const [allNotes, setAllNotes] = useState<INote[]>([])
useEffect(() => {
  fetch(`/api/subjects/${id}/materials`)
    .then((r) => r.json())
    .then(setAllNotes)
}, [id])
```

**API response shape** — maps to `INote` in [`lib/mock/notes.ts`](lib/mock/notes.ts). Note that DB field names differ from the frontend interface:

| Frontend (`INote`) | DB (`Note`) |
|---|---|
| `id` | `_id` |
| `title` | `title` |
| `fileType` (`PDF \| PPT \| HANDWRITTEN`) | `note_type` (`ppt \| pdf \| handwritten \| typed`) |
| `fileUrl` | `file_url` or `drive_view_url` |
| `upvotes` | `upvote_count` |
| `uploader` | `uploaded_by` (ObjectId → populate name) |

> **Sort order:** The API must return materials sorted by `upvote_count` descending. The frontend does not re-sort after fetch.

### 4.2 POST /api/materials/:materialId/upvote

**File:** [`app/(user)/subject/[id]/notes/page.tsx`](app/(user)/subject/[id]/notes/page.tsx) — upvote is handled client-side in `NoteCard`.

**Current:** Upvotes are optimistic local state — they reset on refresh.

**Wire up:**
```ts
// In NoteCard's handleUpvote:
const handleUpvote = async (noteId: string) => {
  // Optimistic update first (already done)
  setUpvoted((prev) => !prev)
  setCount((prev) => upvoted ? prev - 1 : prev + 1)

  // Then persist:
  await fetch(`/api/materials/${noteId}/upvote`, { method: 'POST' })
}
```

The DB uses `$inc: { upvote_count: 1 }` on Note and toggles the note's `_id` in `User.upvoted_note_ids[]`. The API should return `{ upvote_count: number }` to confirm the new count.

---

## 5. AI Chat (RAG)

### 5.1 POST /api/chat

**File:** [`lib/hooks/use-chat.ts`](lib/hooks/use-chat.ts), lines 52–75 and 105–116

The real streaming implementation is already written and commented out. This is the easiest swap in the codebase.

**Step 1:** Delete the mock import at the top:
```ts
// DELETE this line:
import { getMockResponse } from '@/lib/mock/chat'   // [MOCK]
```

**Step 2:** In the `send` function, replace the mock block (lines 105–116) with the uncommented `_sendStream` call:

**Current (mock block to delete):**
```ts
// Phase 2 — streaming [MOCK] replace body with _sendStream() call
const { content, sources } = getMockResponse(text, subjectId)
setIsStreaming(true)
setStreamContent('')

await new Promise<void>((resolve) => {
  simulateStream(
    content,
    (partial) => { if (!abortRef.current) setStreamContent(partial) },
    () => resolve(),
  )
})
```

**Replace with:**
```ts
// Phase 2 — real streaming from POST /api/chat
setIsStreaming(true)
setStreamContent('')
await _sendStream(
  text,
  subjectId,
  (partial) => { if (!abortRef.current) setStreamContent(partial) },
  (fullContent, sources) => {
    // handled in Phase 3 below
  },
)
```

**Step 3:** Uncomment `_sendStream` (lines 52–75) and delete `simulateStream`.

**API request shape:**
```json
{
  "messages": [
    { "role": "user", "content": "What topics appear most in midsem?" }
  ],
  "subjectId": "<MongoDB Subject _id>"
}
```

> **Critical:** The `subjectId` is already passed from `ChatPage` into `useChat({ subjectId: id })` and forwarded to the API. The backend **must** apply this as a metadata filter on the vector search — never query the entire embeddings collection unconstrained.

**API response:** Streamed plain text (or NDJSON). The `_sendStream` function reads it with `ReadableStream` and calls `onChunk` on each token.

**Cited sources shape** — maps to `ICitedSource` in [`lib/mock/chat.ts`](lib/mock/chat.ts):
```ts
{
  questionId: string    // Question _id
  body:       string    // question text (truncated)
  year:       number    // Paper.year (denormalized)
  examType:   ExamType  // Paper.exam_type (denormalized)
}
```

---

## 6. Admin Panel

### 6.1 Admin dashboard stats

**File:** [`lib/mock/admin.ts`](lib/mock/admin.ts), `MOCK_ADMIN_STATS`

Replace with `GET /api/admin/stats`:

```ts
// In AdminDashboardPage:
const [stats, setStats] = useState(MOCK_ADMIN_STATS)
useEffect(() => {
  fetch('/api/admin/stats').then((r) => r.json()).then(setStats)
}, [])
```

**API response shape:**
```ts
[
  { label: 'Total papers',   value: '1,289', delta: '+24 this week',  positive: true  },
  { label: 'Subjects',       value: '58',    delta: '+2 this month',  positive: true  },
  { label: 'Pending review', value: '7',     delta: '3 urgent',       positive: false },
  { label: 'Contributors',   value: '143',   delta: '+11 this month', positive: true  },
]
```

### 6.2 Contribution queue

**File:** [`lib/mock/admin.ts`](lib/mock/admin.ts), `MOCK_CONTRIBUTIONS`

Replace with `GET /api/admin/contributions`:

```ts
const [contributions, setContributions] = useState(MOCK_CONTRIBUTIONS)
useEffect(() => {
  fetch('/api/admin/contributions').then((r) => r.json()).then(setContributions)
}, [])
```

**Approve / Reject** actions currently mutate local state. Wire to:
```ts
// Approve:
await fetch(`/api/admin/contributions/${id}/approve`, { method: 'POST' })
// Reject:
await fetch(`/api/admin/contributions/${id}/reject`, {
  method: 'POST',
  body: JSON.stringify({ rejection_reason: reason }),
})
```

When approved, the backend creates the Paper or Note document and sets `resolved_document_id` on the Contribution. The frontend does not need to do anything extra.

**API response shape** matches `IContribution` in `lib/mock/admin.ts` exactly (field names are already aligned with the DB schema).

### 6.3 Pipeline activity

**File:** [`lib/mock/admin.ts`](lib/mock/admin.ts), `MOCK_PIPELINE`

Replace with `GET /api/admin/pipeline`:

```ts
const [pipeline, setPipeline] = useState(MOCK_PIPELINE)
useEffect(() => {
  fetch('/api/admin/pipeline').then((r) => r.json()).then(setPipeline)
}, [])
```

### 6.4 Re-trigger processing (failed papers)

The pipeline table shows FAILED papers but currently has no action button. Add a "Retry" button per row:

```ts
// In the pipeline table row for FAILED status:
<button onClick={() => fetch(`/api/admin/papers/${item.paperId}/process`, { method: 'POST' })}>
  Retry
</button>
```

---

## 7. Data Shape Reference

### ExamType values

The frontend and DB use the same enum. Never use the old values.

| DB value | Display label | Used in |
|---|---|---|
| `midsem` | MID | ExamBadge, filter chips, paper upload |
| `endsem` | END | ExamBadge, filter chips, paper upload |
| `supplementary` | SUPPLE | ExamBadge, filter chips, paper upload |
| `quiz` | QUIZ | ExamBadge, filter chips, paper upload |

### Subject ID in URLs

All `/subject/[id]/*` routes use the **MongoDB `_id`** of the Subject document as the URL param. Never use KIIT subject codes (`CS21001` etc.) as URL keys — they change and are not stable.

When `GET /api/semesters/:semesterId/subjects` returns subject cards, the `id` field must be the MongoDB `_id` string.

### Denormalized fields

The DB schema intentionally denormalizes `subject_id` onto the `Question` document (DB Rule 3). The API does not need to join through `Paper` to find all questions for a subject — query `Question.subject_id` directly.

Similarly, `year` and `exam_type` live on `Paper`, not `Question`. The API must join these into the question response before sending to the frontend.

### Contribution field names

`IContribution` in `lib/mock/admin.ts` uses the exact DB field names. No mapping needed.

---

## 8. Key Rules for the Backend Team

1. **Never use KIIT subject codes as API identifiers.** Always use MongoDB `_id`. The frontend routes are keyed on `_id`.
2. **`exam_type` values must be lowercase DB values** (`midsem`, `endsem`, `supplementary`, `quiz`). The frontend will break silently if uppercase values (`MID`, `END`, `SUPPLE`) come back from the API.
3. **Sort `GET /api/subjects/:id/materials` by `upvote_count` DESC server-side.** The frontend renders the list in the order received.
4. **`POST /api/chat` must include `subjectId` in the vector search filter.** Never search the full embeddings collection — this is a hard architectural requirement from HDL.md.
5. **Upvote endpoint uses atomic `$inc`.** The frontend does optimistic UI, then fires the API call. The API response should return `{ upvote_count: number }` so the frontend can correct any race conditions.
6. **`parse_status` values must match `ParseStatus` type:** `pending | processing | done | failed`. The pipeline table and paper cards use these to show correct UI states.
7. **Admin endpoints under `/api/admin/*` must verify session and `user.role === 'admin'`** before proceeding — even after the frontend layout check is active. Defense in depth.
