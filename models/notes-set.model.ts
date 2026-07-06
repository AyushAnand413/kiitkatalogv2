// ============================================================
// NOTES SET COLLECTION
// ============================================================
// Groups individual Note documents into logical collections
// (e.g. "Unit 3 slides", "Handwritten notes for MTE prep").
// Replaces the ad-hoc collection_id field on Note with a
// proper relational model. One NotesSet -> many Notes.
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface INotesSet extends Document {
  _id: Types.ObjectId;

  subject_id: Types.ObjectId;
  semester_id: Types.ObjectId;

  notes: Types.ObjectId[];

  display_name: string;

  created_by: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const NotesSetSchema = new Schema<INotesSet>(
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

    // Ordered list of Note ObjectIds that belong to this set
    notes: [
      {
        type: Types.ObjectId,
        ref: 'Note',
        required: true,
      },
    ],

    // User-typed display name — never auto-generated
    // e.g. "Unit 3 — Search Algorithms" or "MTE 2024 Handwritten"
    display_name: {
      type: String,
      required: true,
      trim: true,
    },

    created_by: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'notes_sets',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Fast lookup: all sets for a given subject
NotesSetSchema.index({ subject_id: 1 });

// Fast reverse-lookup: which set does this note belong to?
NotesSetSchema.index({ notes: 1 });

// ============================================================
// MODEL EXPORT
// ============================================================

export const NotesSet =
  mongoose.models.NotesSet ||
  model<INotesSet>('NotesSet', NotesSetSchema);

// ============================================================
// EXAMPLE DOCUMENTS
// ============================================================
/*
{
  "_id": ObjectId("66a1b2c3d4e5f6a7b8c9d001"),
  "subject_id": ObjectId("665a1b2c3d4e5f6a7b8c9d01"),
  "semester_id": ObjectId("665a1b2c3d4e5f6a7b8c9d0e"),
  "notes": [
    ObjectId("66a1b2c3d4e5f6a7b8c9d101"),
    ObjectId("66a1b2c3d4e5f6a7b8c9d102"),
    ObjectId("66a1b2c3d4e5f6a7b8c9d103")
  ],
  "display_name": "Unit 3 — Search Algorithms",
  "created_by": ObjectId("66a1b2c3d4e5f6a7b8c9d201"),
  "createdAt": "2024-07-01T10:00:00.000Z",
  "updatedAt": "2024-07-01T10:00:00.000Z"
}
*/