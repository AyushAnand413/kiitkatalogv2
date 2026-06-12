<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# Developer Agent Guidelines: KIIT Katalog V2

## 1. Architectural Mandates
*   **Framework**: strictly use Next.js App Router (`app/` directory). Do not use the `pages/` directory.
*   **Components**: Default to React Server Components (RSC). Only use `"use client"` when interactivity, hooks (`useState`, `useEffect`), or browser APIs are strictly required.
*   **Styling**: Use Tailwind CSS for all styling. Use standard utility classes. If integrating a component library, use `shadcn/ui`.

## 2. Database & State Management
*   **Database Engine**: MongoDB via Mongoose.
*   **Serverless Connections**: Always use the cached connection utility in `lib/mongodb.ts`. Never establish a new Mongoose connection directly inside an API route without checking the cache first.
*   **Model Instantiation**: Mongoose models must be exported defensively to survive Next.js Fast Refresh: `export default mongoose.models.Paper || mongoose.model('Paper', paperSchema);`.
*   **Data Fetching**: Prefer fetching data directly in Server Components using Mongoose over hitting our own `/api` routes from the client.

## 3. Storage & File Handling Rules (CRITICAL)
*   **Zero-Egress Rule**: The Next.js server MUST NEVER process, buffer, or serve file uploads (PDFs/PPTs) directly.
*   **Upload Flow**: Always generate a Presigned URL using the AWS SDK (`S3Client`) pointed at Cloudflare R2, and upload directly from the browser to R2. 
*   **Serving Files**: Serve files directly from the Cloudflare R2 public URL or custom domain. 

## 4. AI & RAG Pipeline Rules
*   **Asynchronous Processing**: Heavy AI tasks (OCR extraction, generating markdown, batch embeddings) must NEVER block an API response. They must be offloaded to a background queue or handled asynchronously.
*   **Vector Search Restrictions**: When querying the MongoDB Vector Database for the chatbot, you MUST apply metadata filtering (e.g., matching the `subjectId`). Never allow the AI to search the entire database unconstrained.

## 5. Security & Authentication
*   **Auth System**: Use Auth.js (NextAuth v5).
*   **Admin Protection**: All routes under `app/api/admin/*` and `app/(admin)/*` must verify the user's session and check that `user.role === 'ADMIN'` before proceeding.
*   **Role Logic**: Role assignment (Admin vs Student) must happen strictly during the NextAuth `signIn` callback via email validation or environment variable whitelist.

## 6. Version Control
* Never make changes whilst on the main branch. First remind the user that they should be making changes in a feature branch. If they insist, only then go ahead and make changes to the code on main branch

## 7. UI/UX & Theming Directives (The "Crisp & Snappy" Standard)

**Design Philosophy:** The UI must feel instantly responsive, data-dense, and highly professional. We are building an academic tool, not a consumer social app. Prioritize legibility and speed over decorative flair.

**CRITICAL ANTI-PATTERNS (DO NOT USE):**
*   **NO "AI Slop":** Absolutely no purple/blue/pink gradients, animated mesh backgrounds, or glowing borders.
*   **NO Heavy Glassmorphism:** Avoid excessive `backdrop-blur` and highly translucent panels.
*   **NO Floaty Animations:** Do not use slow transitions (e.g., `duration-500` or `duration-700`).
*   **NO Pill Shapes:** Avoid `rounded-full` on large elements (cards, standard buttons). Stick to tighter radii.

**1. The GFG Color System (Tailwind)**
The platform uses high-contrast monochrome paired with the GeeksForGeeks brand green. 
Configure the Tailwind/shadcn CSS variables as follows:
*   **Primary Green:** `#2f8d46` (GFG Green). Use this for primary actions (Submit, Upvote active, primary links).
*   **Primary Hover:** `#236b34` (Darker GFG Green).
*   **Surface Green:** `#eaf4ed` (Very light green). Use for active states, selected table rows, or subtle badge backgrounds.
*   **Backgrounds:** Use pure white (`bg-white`) for light mode or stark dark gray/black (`bg-zinc-950`) for dark mode. Do NOT use colored or tinted background grays (e.g., avoid `slate` or `blue-gray`).
*   **Text/Borders:** Rely heavily on high-contrast neutral scales (`zinc` or `neutral`). 

**2. Component Geometry & Borders**
*   **Corners:** Use `rounded-md` or `rounded-sm` for almost everything (buttons, inputs, cards) to create a sharp, structured feel.
*   **Dividers & Outlines:** Prefer 1px solid borders (`border border-zinc-200` or `border-zinc-800`) to separate content areas rather than heavy drop shadows.
*   **Shadows:** If shadows are used, use `shadow-sm` for buttons and `shadow-md` for dropdowns/modals. They should have very low opacity and zero spread (crisp shadows, not fuzzy ones).

**3. Typography**
*   **Font:** Use standard, highly legible sans-serif fonts (e.g., `Inter`, `Geist`, or system fonts).
*   **Headings:** Make headings crisp using `tracking-tight` and `font-semibold` or `font-bold`.
*   **Data Density:** For the PYQ Browser and tables, use `text-sm` as the baseline. Academic data requires density. Do not use overly large padding (`p-6` or `p-8`) where `p-4` or `p-3` will suffice.

**4. Interactions & Animations (Snappy Feel)**
*   **Transitions:** All hover/focus states must be instantaneous. Use `transition-colors duration-75` or `duration-100`.
*   **Click Targets:** Ensure interactive elements (table rows, buttons) have obvious hover states (e.g., `hover:bg-zinc-100` in light mode or `hover:bg-zinc-900` in dark mode).
*   **Focus Rings:** Always implement clear accessibility focus states using `focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2`.

**5. Implementing shadcn/ui**
*   shadcn/ui is **already initialised** in this project (`components.json` exists). Do not re-run `shadcn init`.
*   This version of shadcn uses **`@base-ui/react`** as its primitive layer (not Radix UI). The `asChild` prop does **not** exist on `<Button>`. To render a button as a link, use `buttonVariants` with `<Link>` directly:
    ```tsx
    import { buttonVariants } from "@/components/ui/button"
    <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>Browse</Link>
    ```
*   Already installed UI primitives: `Button`, `Badge`, `Input`, `Separator`. Install others with `npx shadcn@latest add <component>`.

<!-- END:nextjs-agent-rules -->

---

## 8. Design System — Read DESIGN.md First

**`DESIGN.md` is the single source of truth for every UI decision.** Before writing any new component or page, read the relevant section of `DESIGN.md`. It documents color tokens, typography scale, spacing, component specs, and named patterns for every surface in the platform.

**Key rules extracted from DESIGN.md:**

*   **Single chromatic accent:** GFG green (`#2f8d46`, `oklch(0.539 0.137 142.5)`) is the *only* colour used for primary actions, active indicators, upvote states, and CTAs. Everything else is zinc. Never introduce a second accent colour.
*   **Shape signature:** `rounded-md` (6px, `--radius: 0.375rem`) on all interactive elements — buttons, inputs, tabs, chips. `rounded-lg` (8px) for cards, modals, panels. No `rounded-full` on anything except avatars and progress bars.
*   **Polarity-flip bands:** Use alternating surface bands to create depth — white → zinc-950 dark → `#eaf4ed` green-tinted. This is the platform's structural rhythm; don't break it with random coloured sections.
*   **Left-strip active indicator:** Active sidebar rows, selected table rows, and solution panels use `border-l-2 border-l-primary` as the accent. Never use a coloured icon or background alone.
*   **CSS variable names** (set in `app/globals.css`):
    *   `--primary` → `#2f8d46` (GFG green)
    *   `--primary-hover` → `#236b34`
    *   `--primary-muted` → `#eaf4ed`
    *   `--radius` → `0.375rem` (all shadcn radius scale derives from this)
    *   `--ring` → GFG green (focus rings are always green)
*   **Platform-specific component names** are documented in DESIGN.md under "Platform-Specific Components" — `subject-card`, `semester-tab`, `pyq-row`, `solution-panel`, `search-hero`, `contribution-card`, `chat-message-user/ai`, `upvote-control`, `admin-stat-card`, `file-upload-zone`. Match these specs exactly when building those components.

---

## 9. Frontend File Structure & Modular Conventions

All frontend code established in the `make-it-pretty` branch follows these rules. New code must match.

### Directory layout

```
app/
  page.tsx                              ← Landing page (no Navbar — standalone layout)
  signin/page.tsx                       ← Sign-in (no Navbar — standalone layout)
  (user)/
    layout.tsx                          ← User layout: renders <Navbar />
    dashboard/page.tsx                  ← Semester browser
    subject/[id]/
      layout.tsx                        ← Subject header + <SubjectTabs /> (Server Component)
      page.tsx                          ← PYQs tab
      notes/page.tsx                    ← Notes tab
      chat/page.tsx                     ← AI Chat tab
      practice/page.tsx                 ← Practice mode tab
  (admin)/
    layout.tsx                          ← Admin layout: renders <AdminSidebar />
    admin/dashboard/page.tsx            ← Admin overview

components/
  layout/
    navbar.tsx                          ← Sticky top nav (user-facing pages)
    admin-sidebar.tsx                   ← Fixed left sidebar (admin pages)
  shared/
    exam-badge.tsx                      ← ExamBadge — used across multiple pages
  subject/
    subject-tabs.tsx                    ← Tab bar (PYQs / Notes / Chat / Practice)
    solution-panel.tsx                  ← Slide-in solution viewer
  dashboard/
    subject-card.tsx                    ← Subject grid card
    semester-tabs.tsx                   ← S1–S8 chip selector
    stats-bar.tsx                       ← Platform stats strip
  notes/
    note-card.tsx                       ← Community note grid card
  chat/
    chat-message.tsx                    ← User and AI message bubbles
  ui/                                   ← shadcn primitives (do not edit)

lib/
  mock/
    semesters.ts                        ← ISemesterMeta, MOCK_SEMESTERS
    subjects.ts                         ← ISubjectCard, ISubjectMeta, MOCK_SUBJECTS_BY_SEMESTER, MOCK_SUBJECT_META
    questions.ts                        ← IQuestion, ISolution, MOCK_QUESTIONS, MOCK_SOLUTIONS
    notes.ts                            ← INote, MOCK_NOTES, getMockNotes
    chat.ts                             ← IChatMessage, ISuggestedQuestion, getMockResponse
    practice.ts                         ← IPracticeSession, buildSession, sessionScore
  mongodb.ts, gemini.ts, r2.ts, queue.ts  ← Backend utilities
```

### Modularity rules

1.  **Pages are thin orchestrators.** A page file imports components and data — it does not define sub-components inline unless they are tightly coupled to local state and used nowhere else.
2.  **Shared components go in `components/shared/`.** If a component is used by more than one page (e.g., `ExamBadge`), extract it to `components/shared/`. Never copy-paste component code between files.
3.  **Feature components go in `components/{feature}/`.** Components specific to one feature area (e.g., `SolutionPanel` for the subject page) live in `components/subject/`, `components/notes/`, etc.
4.  **Mock data belongs in `lib/mock/`.** Never hardcode arrays of data inside a page or component file. All placeholder data that will eventually come from the API lives in `lib/mock/{entity}.ts` with exported interfaces and typed records.
5.  **Route navigation rules:**
    *   Never create a `<Link href="...">` that doesn't correspond to an existing `page.tsx` file.
    *   For planned-but-unbuilt pages in navigation components (sidebar, tab bar), render them as non-clickable `<span>` elements with a "Soon" badge — do not link to missing routes.
    *   Subject sub-features (Notes, Chat, Practice) are only accessible via the subject tab bar. They do not have top-level routes.

### Subject sub-page pattern

All subject feature pages (`/subject/[id]/*`) share a common layout via `app/(user)/subject/[id]/layout.tsx`. When adding a new subject tab:

1.  Add the tab to `buildTabs()` in `components/subject/subject-tabs.tsx` (set `soon: false` when the page is built).
2.  Create `app/(user)/subject/[id]/{tab-name}/page.tsx`.
3.  The layout (header + sticky tab bar) is provided automatically — the page file only contains content below the tabs.

---

## 10. TypeScript Conventions

Match the codebase's established patterns exactly. Mixing styles creates inconsistency that makes the codebase harder to read.

### Interface naming

*   **Data-shape interfaces** (things that map to a DB document or API response): prefix with `I` — e.g., `IQuestion`, `ISolution`, `INote`, `ISemesterMeta`.
*   **Component prop interfaces**: no prefix — e.g., `SubjectCardProps`, `ChatMessageProps`.
*   **Inline-only prop types**: use `type`, not `interface` — e.g., `type Screen = 'setup' | 'question' | 'results'`.

### Enums → union types

Never use `enum`. Always use string union types:
```ts
// ✅ correct
type ExamType = 'MID' | 'END' | 'SUPPLE'
type ParseStatus = 'pending' | 'processing' | 'done' | 'failed'

// ❌ wrong
enum ExamType { MID = 'MID', ... }
```

### Error handling

Use `catch (error: any)` consistently — this matches the existing codebase and avoids unnecessary type narrowing on errors that are logged or returned as messages.

### Section dividers

Use the project's established comment style for logical sections within a file:
```ts
// ── Section name ──────────────────────────────────────────────────────────────
```
For major sections in model/lib files the seniors use:
```ts
// ============================================================
// SECTION NAME
// ============================================================
```
Use the lighter `// ──` style for component files and the heavier `// ===` style for model/lib files.

---

## 11. Next.js 16 Breaking Changes

This project runs **Next.js 16** which introduced breaking changes from v14/v15. These apply to every page, layout, and route handler.

### `params` is now a Promise

In all file conventions (`page.tsx`, `layout.tsx`, `route.ts`), the `params` prop is now `Promise<{...}>`, not a plain object.

**Server Components and Route Handlers — use `await`:**
```tsx
// layout.tsx or page.tsx (Server Component)
export default async function SubjectLayout({
  params,
  children,
}: {
  params: Promise<{ id: string }>
  children: React.ReactNode
}) {
  const { id } = await params
  // ...
}

// route.ts
export async function GET(
  request: Request,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  const { subjectId } = await params
  // ...
}
```

**Client Components — use `React.use()`:**
```tsx
'use client'
import { use } from 'react'

export default function SubjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  // ...
}
```

**Never** write `{ params }: { params: { id: string } }` (the old sync pattern) — it will cause a TypeScript error in this project.

### `searchParams` follows the same rule

`searchParams` in page files is also `Promise<{ [key: string]: string | string[] | undefined }>` and must be `await`-ed or passed to `React.use()`.
