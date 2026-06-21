# Incident Report: Next.js 16 Blocking Route Errors

## Overview

While attempting to comment out unused UI elements inside `app/(user)/subject/[id]/layout.tsx`, the development server began throwing severe rendering errors:
1. `Error: Route "/subject/[id]/papers": Uncached data or 'connection()' was accessed outside of '<Suspense>'`
2. `Error: Route "/subject/[id]/papers": Runtime data such as 'cookies()', 'headers()', 'params', or 'searchParams' was accessed outside of '<Suspense>'`

These errors broke the page rendering, preventing any data from streaming to the client.

## Critical Evaluation: What Went Wrong?

The core issue stems from Next.js 16's strict enforcement of streaming and Partial Prerendering (PPR) constraints, alongside breaking API changes.

### 1. The `connection()` / Uncached Data Error
Next.js 16 intercepts raw I/O operations (like our Mongoose database connection and `Subject.findById()` query) to intelligently determine if a route should be static or dynamic. 
When `getSubjectMeta(id)` was awaited directly inside the top-level `SubjectLayout` component, Next.js detected a database query happening outside of a `<Suspense>` boundary. Because a Layout wraps the entire page hierarchy, pausing the Layout to fetch data **blocks the entire child page from streaming** to the browser. 
*(Note: Removing the `export const dynamic = 'force-dynamic'` config earlier in the day likely caused Next.js to apply these stricter streaming checks to the route).*

### 2. The `params` Error
Next.js 16 introduced a breaking change where `params` is strictly a `Promise`. Just like database queries, `params` relies on dynamic segments. When we awaited `params` directly at the top level of `SubjectLayout` (e.g., `const { id } = await params`), we once again blocked the Layout from instantly streaming its HTML shell to the client.

## Steps Taken to Resolve

To fix these issues without losing any functionality (like the breadcrumb navigation that depends on `meta.name`), we refactored the layout to embrace React streaming:

1. **Extracted Data Fetching:** We moved `getSubjectMeta()` and the top header UI into a new isolated `SubjectHeader` Server Component.
2. **Passed Promises Down:** We changed `SubjectLayout` to a standard synchronous function. Instead of awaiting `params` at the top level, we passed the raw `params` Promise directly into `SubjectHeader`.
3. **Used Suspense:** We wrapped `<SubjectHeader params={params} />` in a `<Suspense>` boundary and provided a skeleton fallback (`<SubjectHeaderSkeleton />`).
4. **Internalized Awaits:** `SubjectHeader` now handles `const { id } = await params` and `const meta = await getSubjectMeta(id)` internally. 

**Result:** The layout shell now streams to the client immediately. The header will show a loading skeleton while Mongoose connects and fetches the subject metadata, and the child pages (like the Papers viewer) can stream in completely independently.

## Future Guidelines for Uncommenting Code

When you are ready to re-enable the commented-out metrics (`totalPapers`, `totalQuestions`, etc.) or the `SubjectTabs`:

1. **Uncommenting Header Metrics:**
   You can safely uncomment the metrics UI block inside the new `SubjectHeader` component. Because it is already wrapped in `<Suspense>`, it has full access to the `meta` object and will not trigger any blocking-route errors.

2. **Uncommenting `SubjectTabs`:**
   Because `SubjectTabs` is a Client Component and requires the `id` from the URL, **you cannot pass `await params` down to it directly from the Layout**. When uncommenting the Tab bar, you have two options:
   
   **Option A (Server Wrapper):**
   Create a small Server Component wrapper to await the params:
   ```tsx
   async function SubjectTabsWrapper({ params }: { params: Promise<{ id: string }> }) {
     const { id } = await params;
     return <SubjectTabs id={id} />
   }
   // In layout: <Suspense fallback={<div className="h-12"/>}><SubjectTabsWrapper params={params} /></Suspense>
   ```

   **Option B (React `use`):**
   Modify the `SubjectTabs` component to accept the `params` Promise as a prop, and unwrap it inside the Client Component using React's new `use()` hook:
   ```tsx
   import { use } from 'react';
   // Inside SubjectTabs:
   const { id } = use(params);
   ```

## Key Takeaway
In Next.js 16, **never `await` dynamic data (like `params`, `cookies()`, or database connections) directly at the root level of a `layout.tsx` file.** Always push dynamic `await` calls down into child components and wrap them in `<Suspense>` boundaries.
