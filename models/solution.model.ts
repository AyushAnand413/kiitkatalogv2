// ============================================================
// SOLUTION COLLECTION
// ============================================================
// Stores AI-generated or manually written solutions for questions.
// Kept as a separate collection (not embedded in Question) because:
// 1. Solutions are large — embedding bloats Question documents
// 2. Solutions can be regenerated independently
// 3. Multiple solution variants can exist for one question
//
// The Question document holds solution_id as FK.
// This is a 1:1 relationship (one solution per question for now).
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACES
// ============================================================

export interface IRevisionHistory {
  body_md: string;

  edited_by?: Types.ObjectId;

  edited_at: Date;
}

export interface ISolution extends Document {
  _id: Types.ObjectId;

  question_id: Types.ObjectId;

  subject_id: Types.ObjectId;

  body_md: string;

  generated_by: string;

  is_verified: boolean;

  verified_by?: Types.ObjectId | null;

  verified_at?: Date | null;

  revision_history: IRevisionHistory[];

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const SolutionSchema = new Schema<ISolution>(
  {
    _id: { type: Types.ObjectId, auto: true },

    // FK back to the question this solves
    question_id: {
      type: Types.ObjectId,
      ref: 'Question',
      required: true,
      unique: true, // enforce 1:1
    },

    // Denormalized for fast retrieval without joining Question
    subject_id: {
      type: Types.ObjectId,
      ref: 'Subject',
      required: true,
    },

    // The actual solution in Markdown
    // Supports headings, code blocks, math, tables, diagrams (mermaid)
    body_md: {
      type: String,
      required: true,
    },

    // "claude-3-5-sonnet" | "gpt-4o" | "manual"
    generated_by: {
      type: String,
      required: true,
    },

    // Has an admin or verified student reviewed and approved this?
    is_verified: {
      type: Boolean,
      default: false,
    },

    verified_by: {
      type: Types.ObjectId,
      ref: 'User',
      default: null,
    },

    verified_at: {
      type: Date,
      default: null,
    },

    // Version history — when admin edits, old version is saved here
    revision_history: [
      {
        body_md: String,

        edited_by: {
          type: Types.ObjectId,
          ref: 'User',
        },

        edited_at: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
    collection: 'solutions',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Note: question_id already has a unique index via `unique: true` on the field.
// No redundant index needed here.

// Admin: all unverified solutions for a subject
SolutionSchema.index({ subject_id: 1, is_verified: 1 });

// ============================================================
// MODEL EXPORT
// ============================================================

export const Solution =
  mongoose.models.Solution ||
  model<ISolution>('Solution', SolutionSchema);

// ============================================================
// EXAMPLE DOCUMENT
// ============================================================
/*
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d40"),
  "question_id": ObjectId("665a1b2c3d4e5f6a7b8c9d30"),
  "subject_id": ObjectId("665a1b2c3d4e5f6a7b8c9d10"),
  "body_md": "## A* Search Algorithm\n\nA* is an informed search algorithm that finds the **shortest path** from start to goal using:\n\n$$f(n) = g(n) + h(n)$$\n\nwhere:\n- $g(n)$ = cost from start to node $n$\n- $h(n)$ = heuristic estimate from $n$ to goal\n\n### Difference from Best First Search\n\n| Feature | Best First | A* |\n|---|---|---|\n| Uses g(n)? | No | Yes |\n| Optimal? | No | Yes (if h is admissible) |\n| Complete? | No | Yes |\n\n...",
  "generated_by": "claude-3-5-sonnet",
  "is_verified": true,
  "verified_by": ObjectId("665a1b2c3d4e5f6a7b8c9dFF"),
  "verified_at": "2024-06-10T14:00:00.000Z",
  "revision_history": [],
  "createdAt": "2024-06-05T09:00:00.000Z"
}
*/