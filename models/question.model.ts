// ============================================================
// QUESTION COLLECTION
// ============================================================
// The ATOMIC UNIT of the entire platform. Everything — analytics,
// solutions, chatbot, practice mode — pivots on this collection.
//
// Key design decisions:
// 1. body_md: question text in Markdown. This allows math (via
//    KaTeX), code blocks, and formatted lists to render properly.
//    The parser converts raw OCR text → clean Markdown.
//
// 2. topics[]: manually assigned or LLM-extracted topic tags.
//    e.g. ["Dijkstra's Algorithm", "Shortest Path", "Graphs"]
//    These are the foundation of analytics and practice mode.
//    Quality of these tags = quality of the entire intelligence layer.
//
// 3. part: handles sub-questions. "a", "b", "c" or null for
//    standalone questions. Parent question has part: null,
//    sub-questions have part: "a" etc. and share the same
//    question_group_id.
//
// 4. is_or_question: true when the paper says "OR" between two
//    questions. Both questions are stored separately but linked
//    via or_pair_id.
//
// 5. solution_id: null until solution is generated. Frontend
//    checks this to show "Solution pending" state.
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface IQuestion extends Document {
  _id: Types.ObjectId;

  paper_id: Types.ObjectId;

  subject_id: Types.ObjectId;

  question_number: number;

  part: string | null;

  question_group_id: Types.ObjectId | null;

  body_md: string;

  marks: number;

  topics: string[];

  is_or_question: boolean;

  or_pair_id: Types.ObjectId | null;

  has_unparsed_figure: boolean;

  solution_id: Types.ObjectId | null;

  solution_confidence:
    | 'high'
    | 'medium'
    | 'low'
    | 'unverified';

  needs_review: boolean;

  review_note: string;

  is_active: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const QuestionSchema = new Schema<IQuestion>(
  {
    _id: { type: Types.ObjectId, auto: true },

    // Parent paper
    paper_id: {
      type: Types.ObjectId,
      ref: 'Paper',
      required: true,
    },

    // Denormalized for fast queries without join
    // "give me all questions for subject X across all years"
    subject_id: {
      type: Types.ObjectId,
      ref: 'Subject',
      required: true,
    },

    // Question number as it appears on the paper: 1, 2, 3...
    question_number: { type: Number, required: true },

    // Sub-part: null | "a" | "b" | "c" | "i" | "ii"
    part: { type: String, default: null },

    // For grouping sub-parts of the same parent question
    // All parts of Q5 share the same question_group_id
    question_group_id: { type: Types.ObjectId, default: null },

    // Full question text in Markdown
    // Supports: **bold**, `code`, $math$, > blockquote
    body_md: {
      type: String,
      required: true,
    },

    // Marks allocated to this question
    marks: {
      type: Number,
      required: true,
      min: 0,
    },

    // LLM-extracted + admin-verified topic tags
    // e.g. ["Paging", "Virtual Memory", "Page Replacement Algorithms"]
    topics: [{ type: String, trim: true }],

    // true when two questions are alternatives (paper says "OR")
    is_or_question: { type: Boolean, default: false },

    // If is_or_question, links the two alternative questions
    or_pair_id: { type: Types.ObjectId, default: null },

    // Has an image/figure that couldn't be parsed as text
    has_unparsed_figure: { type: Boolean, default: false },

    // Linked solution (null until generated or manually added)
    solution_id: {
      type: Types.ObjectId,
      ref: 'Solution',
      default: null,
    },

    // "high" | "medium" | "low" | "unverified"
    // Set by admin after reviewing LLM-generated solution
    solution_confidence: {
      type: String,
      enum: ['high', 'medium', 'low', 'unverified'],
      default: 'unverified',
    },

    // Admin can flag questions for manual review
    needs_review: { type: Boolean, default: false },
    review_note: { type: String, default: '' },

    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'questions',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Core analytics query: topic frequency across years for a subject
QuestionSchema.index({ subject_id: 1, topics: 1 });

// Practice mode: "give me questions on topic X for subject Y"
QuestionSchema.index({ subject_id: 1, topics: 1, marks: 1 });

// All questions for a paper (paper viewer)
QuestionSchema.index({ paper_id: 1, question_number: 1, part: 1 });

// Admin: questions pending solution generation
QuestionSchema.index({ solution_id: 1, subject_id: 1 });

// Atlas Search index (configure separately in Atlas UI):
// Fields: body_md (string), topics (string array)
// This powers the global search across all questions

// ============================================================
// MODEL EXPORT
// ============================================================

export const Question =
  mongoose.models.Question ||
  model<IQuestion>('Question', QuestionSchema);

// ============================================================
// EXAMPLE DOCUMENTS
// ============================================================
/*
// Standalone question (no sub-parts)
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d30"),
  "paper_id": ObjectId("665a1b2c3d4e5f6a7b8c9d20"),
  "subject_id": ObjectId("665a1b2c3d4e5f6a7b8c9d10"),
  "question_number": 3,
  "part": null,
  "question_group_id": null,
  "body_md": "Explain the A* search algorithm. How does it differ from Best First Search? Illustrate with an example.",
  "marks": 10,
  "topics": ["A* Algorithm", "Heuristic Search", "Best First Search", "Informed Search"],
  "is_or_question": false,
  "or_pair_id": null,
  "has_unparsed_figure": false,
  "solution_id": ObjectId("665a1b2c3d4e5f6a7b8c9d40"),
  "solution_confidence": "high",
  "needs_review": false,
  "is_active": true
}

// Sub-part question — part (a) of Q5
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d31"),
  "paper_id": ObjectId("665a1b2c3d4e5f6a7b8c9d20"),
  "subject_id": ObjectId("665a1b2c3d4e5f6a7b8c9d10"),
  "question_number": 5,
  "part": "a",
  "question_group_id": ObjectId("665a1b2c3d4e5f6a7b8c9dGG"),
  "body_md": "Define a knowledge base. What are the components of a production system?",
  "marks": 5,
  "topics": ["Knowledge Representation", "Production Systems", "Knowledge Base"],
  "is_or_question": false,
  "solution_id": ObjectId("665a1b2c3d4e5f6a7b8c9d41"),
  "solution_confidence": "medium"
}
*/