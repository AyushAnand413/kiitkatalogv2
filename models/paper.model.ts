// ============================================================
// PAPER COLLECTION
// ============================================================
// One document per question paper (one PDF = one Paper).
//
// Key design decisions:
// 1. subject_id: FK to Subject. This is the stable reference.
//
// 2. subject_name_on_paper + subject_code_on_paper: HISTORICAL
//    PRESERVATION. We store exactly what was printed on the paper.
//    If KIIT changes the code next year, old papers still correctly
//    reflect what they said. Do NOT derive these from Subject.
//
// 3. parse_status: tracks where this paper is in the pipeline.
//    pending → processing → done | failed
//    Never delete failed papers — they're queued for retry.
//
// 4. exam_type: "midsem" | "makeup-midsem" | "endsem" | "supplementary" | "quiz"
//    Critical for analytics (midsem papers have different patterns).
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface IPaper extends Document {
  _id: Types.ObjectId;

  subject_id: Types.ObjectId;

  display_name: string;

  subject_name_on_paper: string;

  subject_code_on_paper: string;

  year: number;

  exam_type:
    | 'midsem'
    | 'makeup-midsem'
    | 'endsem'
    | 'supplementary'
    | 'quiz'
    | 'other';

  parse_status:
    | 'pending'
    | 'processing'
    | 'done'
    | 'failed'
    | 'needs_review';

  parse_error: string;

  parse_attempts: number;

  original_file_url?: string;

  r2StorageKey: string;

  thumbnail_url: string;

  thumbnail_r2_key: string;

  uploaded_by?: Types.ObjectId;

  contribution_id?: Types.ObjectId | null;

  is_active: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const PaperSchema = new Schema<IPaper>(
  {
    _id: { type: Types.ObjectId, auto: true },

    // Stable FK — survives subject code / name changes
    subject_id: {
      type: Types.ObjectId,
      ref: 'Subject',
      required: true,
    },

    // Calculated display name
    display_name: {
      type: String,
      required: true,
      trim: true,
    },

    // Exactly as printed on the paper — historical record
    subject_name_on_paper: { type: String, trim: true, default: '' },
    subject_code_on_paper: { type: String, trim: true, default: '' },

    // Academic year: use start year, e.g. 2023 means "2023-24"
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
    },

    exam_type: {
      type: String,
      required: true,
      enum: ['midsem', 'makeup-midsem','endsem', 'supplementary', 'quiz', 'other'],
    },

    // Parser pipeline state
    parse_status: {
      type: String,
      enum: ['pending', 'processing', 'done', 'failed', 'needs_review'],
      default: 'pending',
    },

    // Optional: reason for failure or review flag
    parse_error: { type: String, default: '' },
    parse_attempts: { type: Number, default: 0 },

    // ========================================================
    // STORAGE
    // ========================================================
    // file_url:
    //   public CDN-served URL used by frontend
    //
    // r2StorageKey:
    //   internal R2/S3 object key used for backend
    //   storage management operations
    // ========================================================

    // Original uploaded paper PDF metadata
    original_file_url: {
      type: String,
      default: '',
    },

    r2StorageKey: {
      type: String,
      required: true,
    },

    // Generated thumbnail preview image
    thumbnail_url: {
      type: String,
      default: '',
    },

    thumbnail_r2_key: {
      type: String,
      default: '',
    },

    // Who uploaded it: admin ObjectId or "system"
    uploaded_by: { type: Types.ObjectId, ref: 'User' },

    // Contribution reference if this came from a student submission
    contribution_id: {
      type: Types.ObjectId,
      ref: 'Contribution',
      default: null,
    },

    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'papers',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Most common query: "give me all papers for this subject"
PaperSchema.index({ subject_id: 1, year: -1 });

// Admin dashboard: "show me all pending parse jobs"
PaperSchema.index({ parse_status: 1, createdAt: 1 });

// Subject + year + type must be unique (no duplicate papers)

//TODO:restore this index, only after multiple papers of the same year are neatly organized.
// PaperSchema.index(
//   { subject_id: 1, year: 1, exam_type: 1 },
//   { unique: true }
// );

// ============================================================
// MODEL EXPORT
// ============================================================

export const Paper =
  mongoose.models.Paper ||
  model<IPaper>('Paper', PaperSchema);

// ============================================================
// EXAMPLE DOCUMENT
// ============================================================
/*
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d20"),
  "subject_id": ObjectId("665a1b2c3d4e5f6a7b8c9d10"),
  "display_name": "2023 Endsem 1 Artificial Intelligence.pdf",
  "subject_name_on_paper": "Artificial Intelligence & Machine Learning",
  "subject_code_on_paper": "CS3H001",
  "year": 2023,
  "exam_type": "endsem",
  "parse_status": "done",
  "parse_error": "",
  "parse_attempts": 1,
  "original_file_url": "",
  "r2StorageKey": "papers/cs3h001-endsem-2023.pdf",
  "thumbnail_url": "https://r2.kiitkatalog.in/thumbs/cs3h001-endsem-2023.webp",
  "uploaded_by": ObjectId("665a1b2c3d4e5f6a7b8c9dFF"),
  "contribution_id": null,
  "is_active": true,
  "createdAt": "2024-06-01T10:00:00.000Z"
}
*/