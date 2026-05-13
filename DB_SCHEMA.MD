# KIITKatalog V2 — Database Schema Documentation

## Overview

This document defines the MongoDB schema architecture for KIITKatalog V2.

The platform is designed around:
- Previous Year Questions (PYQs)
- AI-generated solutions
- Topic-wise analytics
- Practice mode
- Notes/PPT browsing
- Contribution workflows
- Admin moderation
- Future semantic search and AI integrations

The schema is designed for:
- scalability
- curriculum changes
- analytics-heavy querying
- AI pipeline integration
- denormalized fast reads

---

# Collections

| File | Collection | Purpose |
|------|------------|----------|
| semester.model.ts | semesters | Curriculum slots. Holds subject_ids[] for M:N join. |
| subject.model.ts | subjects | Canonical course records. admin_name vs display_name split. |
| paper.model.ts | papers | One per PDF. Tracks parse pipeline status. |
| question.model.ts | questions | Atomic unit. topics[] powers analytics + practice mode. |
| solution.model.ts | solutions | AI-generated / manual solutions. Separate from Question to avoid document bloat. |
| user.model.ts | users | KIIT email OAuth users with role-based access. |
| notes.model.ts | notes | PPTs, PDFs, handwritten notes. Upvote ranking system. |
| contribution.model.ts | contributions | Student submissions pending admin review. |

---

# Core Relationships

```text
Semester  }o--o{  Subject
Subject   ||--o{  Paper
Paper     ||--o{  Question
Question  ||--o|  Solution
Subject   ||--o{  Note
User      ||--o{  Contribution
```

---

# Relationship Explanations

## Semester ↔ Subject (M:N)

A semester contains many subjects.

A subject can belong to multiple semesters across:
- branches
- schools
- curriculum revisions

Example:
- OOPJ may exist in:
  - CSE 4th Sem
  - IT 3rd Sem

This relationship is implemented using:

```js
subject_ids[]
```

stored on the Semester collection.

When KIIT rearranges curriculum:
- ONLY update `subject_ids[]`
- Papers and Questions remain untouched

This is one of the most important architectural decisions in the system.

---

## Subject → Paper (1:N)

One subject has many papers across:
- years
- exam types
- curriculum versions

Example:
- AI:
  - Midsem 2022
  - Endsem 2022
  - Midsem 2023
  - Endsem 2023

Each paper stores:
- historical subject code
- historical printed subject name

These are NOT derived dynamically from Subject.

---

## Paper → Question (1:N)

One paper contains many questions.

Questions are stored separately because:
- analytics work at question level
- practice mode works at question level
- solutions map to questions
- topic extraction happens per question

The Question collection is the:
- intelligence layer
- analytics layer
- AI retrieval layer

of the entire platform.

---

## Question → Solution (1:1)

Each question can have:
- AI-generated solution
- manually edited solution

Solutions are separated because:
- solution markdown can become large
- regeneration should not touch Question
- future multi-version support is possible

---

## Subject → Note (1:N)

A subject can contain:
- PPTs
- typed notes
- handwritten notes
- PDFs

Notes are ranked via:

```js
upvote_count
```

---

## User → Contribution (1:N)

Students can submit:
- PYQs
- PPTs
- Notes

Submissions go through:

```text
pending → approved/rejected
```

workflow before becoming real platform content.

---

# Collection Responsibilities

---

## Semester

Represents:
- one curriculum slot

Example:
- SCSE CSE 4th Semester

Stores:
- semester metadata
- linked subjects

Does NOT store:
- papers
- analytics
- notes

---

## Subject

Represents:
- canonical subject identity

Handles:
- aliases
- display names
- curriculum-independent identity

Important distinction:

```text
admin_name
vs
display_name
```

Example:

```text
admin_name: AI(CSE)
display_name: Artificial Intelligence
```

This allows:
- different syllabi
- same frontend display name

---

## Paper

Represents:
- one uploaded PDF

Tracks:
- parser pipeline
- OCR state
- upload source
- exam metadata

Does NOT store:
- extracted question intelligence
- analytics
- solutions

---

## Question

The most important collection in the platform.

Everything intelligent depends on this collection.

Stores:
- markdown question body
- topic tags
- OR question mappings
- grouping metadata
- marks

This powers:
- analytics
- chatbot retrieval
- semantic search
- practice mode
- topic frequency analysis

---

## Solution

Stores:
- AI-generated solutions
- manually edited solutions
- revision history

Kept separate to avoid:
- Question document bloat
- expensive updates

---

## User

Stores:
- KIIT-authenticated users
- roles
- lightweight activity metadata
- upvote tracking

Authentication:
- Google OAuth
- restricted to @kiit.ac.in domain

---

## Note

Stores:
- PPTs
- notes
- PDFs

Supports:
- chapter-wise organization
- upvote ranking
- contributor uploads

---

## Contribution

Moderation queue for:
- student uploads
- pending admin review

Tracks:
- original uploader
- suggested metadata
- approval status
- final resolved document

---

# Critical Design Decisions

---

## 1. NEVER Use KIIT Subject Codes as Primary Keys

KIIT subject codes:
- change over time
- vary across curricula
- are not stable identifiers

Use:

```text
ObjectId _id
```

everywhere internally.

---

## 2. Historical Preservation on Papers

Paper stores:

```text
subject_name_on_paper
subject_code_on_paper
```

exactly as printed historically.

These are NOT synced from Subject.

Reason:
- old papers must preserve historical authenticity

---

## 3. Denormalized subject_id on Question

Question stores:

```text
subject_id
```

even though:

```text
Question → Paper → Subject
```

already exists.

Reason:
- avoids multi-level joins
- enables fast analytics queries

Example:

```text
"all AI questions from all years"
```

becomes extremely fast.

---

## 4. topics[] Is the Intelligence Backbone

Question.topics[] powers:
- analytics
- chatbot retrieval
- practice mode
- semantic grouping
- topic frequency analysis

Parser quality here directly determines:
- platform intelligence quality

This is arguably the most important field in the entire database.

---

## 5. Soft Deletes Over Hard Deletes

Most collections use:

```text
is_active
```

instead of permanent deletion.

Reason:
- preserves historical data
- safer moderation
- prevents accidental loss

---

## 6. Parse Pipeline State Tracking

Paper tracks:

```text
pending
processing
done
failed
needs_review
```

This enables:
- retry pipelines
- admin review queues
- parser observability

---

# Atlas Search Indexes

These must be configured manually in MongoDB Atlas.

They are NOT regular Mongoose indexes.

---

## Questions Search Index

Collection:

```text
questions
```

Fields:

```text
body_md
topics
```

Purpose:
- global question search
- semantic retrieval
- chatbot context search

---

## Subject Search Index

Collection:

```text
subjects
```

Fields:

```text
display_name
admin_name
aliases
```

Purpose:
- subject search
- autocomplete
- fuzzy matching

---

# Environment Setup

## .env.local

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/kiitkatalog
```

---

# Final Architectural Philosophy

The platform is designed around:

```text
Questions as the atomic intelligence layer
```

Everything:
- AI
- analytics
- retrieval
- recommendations
- practice mode

ultimately pivots around:

```text
Question + Topics
```

This schema prioritizes:
- long-term maintainability
- curriculum flexibility
- analytical querying
- scalable AI integration
- contributor workflows
- historical preservation