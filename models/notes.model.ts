// ============================================================
// NOTE COLLECTION
// ============================================================
// Covers both PPTs and written notes uploaded by admins/contributors.
// Organized by subject and chapter/unit.
// Upvote system surfaces best content naturally.
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface INote extends Document {
  _id: Types.ObjectId;

  subject_id: Types.ObjectId;

  note_type:
    | 'ppt'
    | 'pdf'
    | 'handwritten'
    | 'typed';

  title: string;

  chapter: string;

  drive_file_id: string;

  drive_view_url: string;

  file_url: string;

  upvote_count: number;

  uploaded_by: Types.ObjectId;

  status:
    | 'pending'
    | 'approved'
    | 'rejected';

  is_active: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const NoteSchema = new Schema<INote>(
  {
    _id: { type: Types.ObjectId, auto: true },

    subject_id: {
      type: Types.ObjectId,
      ref: 'Subject',
      required: true,
    },

    // "ppt" | "pdf" | "handwritten" | "typed"
    note_type: {
      type: String,

      enum: ['ppt', 'pdf', 'handwritten', 'typed'],

      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Chapter or unit this note covers
    // e.g. "Unit 3 — Search Algorithms" or "Chapter 5"
    chapter: {
      type: String,
      trim: true,
      default: '',
    },

    // For Google Drive hosted files
    drive_file_id: {
      type: String,
      default: '',
    },

    drive_view_url: {
      type: String,
      default: '',
    },

    // For R2/S3 hosted files
    file_url: {
      type: String,
      default: '',
    },

    // Upvote count — denormalized for fast sorting
    // Actual voter IDs stored on User.upvoted_note_ids
    upvote_count: {
      type: Number,
      default: 0,
      min: 0,
    },

    uploaded_by: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // "pending" → admin reviews → "approved" | "rejected"
    status: {
      type: String,

      enum: ['pending', 'approved', 'rejected'],

      default: 'approved', // admin-uploaded notes skip review
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'notes',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Most common query: notes for a subject, sorted by upvotes
NoteSchema.index({
  subject_id: 1,
  status: 1,
  upvote_count: -1,
});

// Chapter-level browsing
NoteSchema.index({
  subject_id: 1,
  chapter: 1,
});

// ============================================================
// MODEL EXPORT
// ============================================================

export const Note =
  mongoose.models.Note ||
  model<INote>('Note', NoteSchema);