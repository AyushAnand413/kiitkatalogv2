# Triage Plan: Investigating High Edge Request Volume

## Issue Summary
The application is experiencing disproportionately high Vercel edge request volumes (over 100k requests/day) for a relatively small user base (<1k users). The traffic is highly concentrated on the `/subject/[id]/papers` and `/subject/[id]/papers/[paper_id]` paths.

## Identified Inefficiencies & Root Causes

### 1. Aggressive Next.js `<Link>` Prefetching (The Multiplier Effect)
- **Where:** `PaperCard` component (`components/subject/paper-card.tsx`).
- **Why it happens:** Next.js automatically prefetches the server payload for all `<Link>` components that enter the viewport. Each `PaperCard` renders multiple links. If a subject has 30 papers, just scrolling down the list fires 60+ edge requests instantly as Next.js prefetches the RSC payloads for those dynamic routes.
- **Fix:** Add `prefetch={false}` to the `<Link>` components inside mapped list items like `PaperCard`. This stops the avalanche of background requests while preserving fast client-side navigation.

### 2. Client-Side Data Fetching (Violating RSC Architecture Mandate)
- **Where:** `app/(user)/subject/[id]/papers/page.tsx` and `app/(user)/subject/[id]/papers/[paperId]/page.tsx`.
- **Why it happens:** Both of these heavily visited pages are marked with `'use client'` and use a `useEffect` hook to fetch data via `fetchPapers()` and `fetchPaper()` (from `lib/api-client.ts`). By bypassing Next.js Server Components, the client is forced to make separate network requests (API calls) *after* the initial page load. Since the API routes lack caching, every tab switch or navigation triggers another fresh edge request.
- **Fix:** Refactor these pages into **React Server Components (RSC)**. Fetch data directly from MongoDB (`await dbConnect()`, `Paper.find()`) inside the server component. This eliminates the need for a separate client-to-server API request and strictly aligns with Rule #2 in `AGENTS.md`.

### 3. Absence of Response Caching
- **Where:** `app/api/subjects/[subjectId]/papers/route.ts` and `app/api/papers/[paperId]/route.ts`.
- **Why it happens:** These routes do not set any `Cache-Control` headers and do not use Next.js route segment configs like `export const revalidate = ...`. They are fully dynamic. Every fetch results in a fresh database query and a full Edge/Serverless invocation.
- **Fix:** Implement caching strategies (e.g., Incremental Static Regeneration using `revalidate`) for the server components or API routes, so that repeated requests for the same data hit the CDN rather than the compute function.

### 4. Inefficient N+1 Data Fetching Pattern in Client Utilities
- **Where:** `fetchSubjectQuestions` in `lib/api-client.ts`.
- **Why it happens:** The function first fetches all papers for a subject, and then uses `Promise.all` to fetch details for *each* individual paper (`/api/papers/[id]`). For a subject with 20 papers, this single function call triggers **21 simultaneous API requests**.
- **Fix:** Replace this with a single API endpoint (or direct Mongoose query) that uses an aggregation or `$in` operator to fetch all questions for a subject in one go.

### 5. Dynamic Presigned URL Generation on Mount
- **Where:** `PaperViewer` component (`components/subject/paper-viewer.tsx`).
- **Why it happens:** On every mount, it calls `GET /api/r2-read-url?r2StorageKey=...` to generate a presigned URL for reading the PDF.
- **Fix:** According to Rule #3, files should be served directly from the Cloudflare R2 public URL or custom domain. The presigned URL generation for *reading* might be completely unnecessary. The public URL can be constructed statically (e.g., `https://cdn.example.com/${r2StorageKey}`). If it must be private, cache the URL generation server-side.

---

## Action Plan (Next Steps)
1. **Refactor** `PapersPage` and `PaperViewerPage` from Client Components to React Server Components.
2. **Apply** `prefetch={false}` to high-volume mapping `<Link>` tags across the application.
3. **Move** MongoDB data fetching out of client-side `useEffect` wrappers directly into the Server Components.
4. **Eliminate** the `fetchSubjectQuestions` N+1 loop and replace with a unified database query.
5. **Verify** and update R2 read URLs to be statically constructed (if public) to prevent unnecessary API hits.
