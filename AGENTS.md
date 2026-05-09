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

<!-- END:nextjs-agent-rules -->
