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
  semester_id: Types.ObjectId;
  collection_id: Types.ObjectId | null;

  content_type:
    | 'teacher-material'
    | 'student-handwritten'
    | 'student-typed';

  file_type:
    | 'pdf'
    | 'ppt'
    | 'pptx';

  title: string;

  chapter: string;

  drive_file_id: string;

  drive_view_url: string;

  
  file_url: string;
  r2StorageKey: string;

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

    semester_id: {
      type: Types.ObjectId,
      ref: 'Semester',
      required: true,
    },

    collection_id: {
      type: Types.ObjectId,
      default: null,
    },

    content_type: {
      type: String,

      enum: [
        'teacher-material',
        'student-handwritten',
        'student-typed',
      ],

      required: true,
    },

    file_type: {
      type: String,

      enum: ['pdf', 'ppt', 'pptx'],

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

    // Public CDN URL used by frontend
    file_url: {
      type: String,
      default: '',
    },

    // Internal R2/S3 object key
    // Required for storage management operations
    // like delete, replace, migration, signed URLs etc.
    r2StorageKey: {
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

    // Default state is always "pending".
    // Admin uploads can explicitly set status = "approved"
    // at creation time from backend logic.
    status: {
      type: String,

      enum: ['pending', 'approved', 'rejected'],

      default: 'pending', 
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

// Filter by note categories
NoteSchema.index({
  content_type: 1,
  file_type: 1,
});

// Batch grouping lookup
NoteSchema.index({
  collection_id: 1 
});


// ============================================================
// MODEL EXPORT
// ============================================================

export const Note =
  mongoose.models.Note ||
  model<INote>('Note', NoteSchema);