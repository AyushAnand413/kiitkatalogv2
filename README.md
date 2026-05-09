# KIIT Katalog V2

A scalable academic resource platform built to manage and share study materials, past papers, and subjects. This project integrates an AI-first approach for document processing and conversational search.

## Tech Stack

- **Framework**: Next.js (App Router) with TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB (via Mongoose) with vector search capabilities
- **Storage**: Cloudflare R2 (Object Storage via AWS SDK v3)
- **Authentication**: Auth.js / NextAuth v5 (Google Provider)
- **AI Integration**: Google Gen AI SDK (Gemini 1.5 Flash)

## Project Structure

- `app/`: Next.js App Router folders, organized by Route Groups like `(user)` and `(admin)`, alongside robust API endpoints.
- `models/`: Mongoose schemas (User, Subject, Semester, Paper, StudyMaterial) implementing defensive compilation for Next.js Fast Refresh.
- `lib/`: Core utilities including a cached serverless MongoDB connection, Cloudflare R2 S3 Client, and Gemini AI setup.

## Getting Started

1. Copy `.env.example` to `.env.local` (create it if missing) and provide the required environment variables:
   - `MONGODB_URI`
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_GENERATIVE_AI_API_KEY`

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

