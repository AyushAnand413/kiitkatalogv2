// ============================================================
// CONTRIBUTION COLLECTION
// ============================================================
// Tracks student-submitted PYQs and notes before admin approval.
// Once approved, the file is processed into a proper Paper or Note
// document. The contribution record is kept for attribution.
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface IContribution extends Document {
  _id: Types.ObjectId;

  submitted_by: Types.ObjectId;

  content_type:
    | 'pyq'
    | 'note'
    | 'ppt';

  file_url: string;

  file_name: string;

  suggested_subject_name: string;

  suggested_semester_number: number | null;

  suggested_branch: string;

  suggested_year: number | null;

  suggested_exam_type: string;

  status:
    | 'pending'
    | 'approved'
    | 'rejected';

  reviewed_by: Types.ObjectId | null;

  reviewed_at: Date | null;

  rejection_reason: string;

  resolved_document_id: Types.ObjectId | null;

  resolved_document_type:
    | 'Paper'
    | 'Note'
    | null;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const ContributionSchema = new Schema<IContribution>(
  {
    _id: { type: Types.ObjectId, auto: true },

    submitted_by: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // "pyq" | "note" | "ppt"
    content_type: {
      type: String,

      enum: ['pyq', 'note', 'ppt'],

      required: true,
    },

    // URL of the uploaded file (stored in R2 under /contributions/)
    file_url: {
      type: String,
      required: true,
    },

    file_name: {
      type: String,
      required: true,
    },

    // What the student says this is — admin confirms/corrects
    suggested_subject_name: {
      type: String,
      trim: true,
      default: '',
    },

    suggested_semester_number: {
      type: Number,
      default: null,
    },

    suggested_branch: {
      type: String,
      trim: true,
      default: '',
    },

    suggested_year: {
      type: Number,
      default: null,
    },

    suggested_exam_type: {
      type: String,
      default: '',
    },

    // "pending" → admin reviews → "approved" | "rejected"
    status: {
      type: String,

      enum: ['pending', 'approved', 'rejected'],

      default: 'pending',
    },

    reviewed_by: {
      type: Types.ObjectId,
      ref: 'User',
      default: null,
    },

    reviewed_at: {
      type: Date,
      default: null,
    },

    rejection_reason: {
      type: String,
      default: '',
    },

    // After approval: FK to the Paper or Note that was created from this
    resolved_document_id: {
      type: Types.ObjectId,
      default: null,
    },

    resolved_document_type: {
      type: String,

      enum: ['Paper', 'Note', null],

      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'contributions',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Admin queue: all pending contributions
ContributionSchema.index({
  status: 1,
  createdAt: 1,
});

// User: "my contribution history"
ContributionSchema.index({
  submitted_by: 1,
  status: 1,
});

// ============================================================
// MODEL EXPORT
// ============================================================

export const Contribution =
  mongoose.models.Contribution ||
  model<IContribution>('Contribution', ContributionSchema);