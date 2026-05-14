KIITKATV2 (ai generated)
1. System Overview & Objectives
A highly scalable, zero-to-low cost academic resource platform designed to serve up to 5,000 peak concurrent users. The system provides access to Previous Year Questions (PYQs), community-curated study materials, granular topic-wise analytics, and a context-aware AI chatbot.
Core Design Principles:
Decoupled Storage: Heavy assets (PDFs/PPTs) bypass the application server entirely via direct-to-cloud uploads.
Asynchronous Processing: Long-running AI tasks (OCR, Markdown extraction, solution generation) are offloaded to background queues to maintain UI responsiveness.
Restricted AI Context: RAG implementations utilize strict metadata filtering to prevent cross-subject hallucinations and minimize token costs.
2. Technology Stack
Frontend & API Gateway: Next.js (App Router) deployed on Vercel.
Database: MongoDB Atlas (M0 Free Tier) utilizing Atlas Vector Search for the RAG pipeline.
Object Storage: Cloudflare R2 (Zero egress fees, S3-compatible API).
AI & Embeddings: Gemini 1.5 Flash API (High context window, high speed, cost-effective).
Authentication: NextAuth.js (Google OAuth with domain restriction and developer whitelist).
Background Jobs: Upstash QStash or a lightweight Redis queue.

3. Database Schema (MongoDB) (old)
Refeer to “Mongo Schema New” Tab

4. API Endpoints Reference
A. Authentication & User Profile
GET /api/auth/[...nextauth]: Handles Google OAuth. Enforces @kiit.ac.in domain check or bypasses via environment variable whitelist for admin roles.
GET /api/user/me: Retrieves current user session, role, and upvote history.

B. Admin: Curriculum Management (CRUD)
POST /api/admin/semesters: Create a new semester grouping.
POST /api/admin/subjects: Create a new canonical (canoncial matlab ek administrative name) subject. AI(CSE) AI(ECE) 
PUT /api/admin/semesters/:semesterId/subjects: Link an existing subject to a semester.
DELETE /api/admin/semesters/:semesterId/subjects/:subjectId: Unlink a subject (curriculum shift).
C. Admin: Ingestion & Upload Pipeline

Admin Logs on, selects the option to upload a paper. 
POST /api/admin/upload/generate-url: Generates a Cloudflare R2 Presigned POST URL for direct client-to-cloud PDF uploads. Matlab : Jo admin ka computer hai, seedha usse, ek secure URL ke through, cloudlfare me pdf upload hojaega, server pe extra load nahi aega 
POST /api/admin/papers: Creates the Paper metadata record after successful R2 upload. Once R2 upload is completed, the admin’s frontend will make a request to this endpoint to create a new entry in the papers collection with the necessary fields of subject, semester etc.
POST /api/admin/papers/:paperId/process: Dispatches the background worker to start the OCR/Gemini Flash extraction pipeline.
D. User: Browsing & Discovery
GET /api/semesters: Fetch all available semesters.
GET /api/semesters/:semesterId/subjects: Fetch subjects mapped to a specific semester.
GET /api/subjects/:subjectId/papers: Fetch PYQ metadata for a subject.
GET /api/subjects/:subjectId/materials: Fetch approved PPTs/notes, sorted by upvoteCount descending.
GET /api/papers/:paperId: Fetch full paper details, including embedded questions, analytics arrays, and the R2 PDF link.
E. User: Interactions & RAG Chatbot
POST /api/materials/:materialId/upvote: Toggles a user's upvote (utilizes MongoDB $inc for atomic updates).
POST /api/chat:
Payload: { messages: [...], subjectId: "..." }
Action: Executes a vector search on the Papers.questions embedding array, strictly filtered by the provided subjectId. Feeds the retrieved chunks into Gemini 1.5 Flash as context to stream a response back to the client.

5. Core System Flows
Flow 1: Zero-Bandwidth File Upload
Admin selects a 15MB PDF on the frontend.
Frontend requests generate-url. Next.js API returns a secure, time-limited Cloudflare R2 URL.
Frontend pushes the PDF directly to R2. Next.js server experiences zero payload load.
Frontend signals completion to Next.js API, which writes the database record.
Flow 2: The "Pick Apart" AI Pipeline
Background worker wakes up via message queue.
Worker fetches the PDF from R2.
Worker passes the PDF to Gemini 1.5 Flash API with a strict JSON schema prompt: "Extract all questions, marks, and topic classifications into this JSON structure."
Worker utilizes the Gemini Embedding model to generate vector embeddings for each extracted question.
Worker updates the MongoDB Paper document with the populated questions array and sets status to COMPLETED.

6. Scalability & Implementation Strategy
Caching Layer: All GET requests in the "Browsing & Discovery" section will utilize Next.js generateStaticParams or SWR (Stale-While-Revalidate) caching. The curriculum rarely changes mid-semester, so the database should rarely be hit for directory navigation.
Load Testing: To ensure the Next.js API and MongoDB connection pools hold up during exam season, the endpoints should be stress-tested. Running a custom multithreaded C++ utility locally to bombard the API with concurrent GET requests will perfectly simulate that 5,000-user peak and identify edge-case bottlenecks before deployment.
Phased Rollout:
Base directory and admin CRUD.
The "Pick Apart" data extraction pipeline.
The Subject-Isolated RAG Chatbot.
Study materials, upvotes, and crowdsourced contributions.

This document outlines the entire backend architecture. To begin executing Phase 1, would you like to start by defining the Next.js App Router folder structure (app/api/...), or should we draft the specific Mongoose/Prisma schema files for the database?

