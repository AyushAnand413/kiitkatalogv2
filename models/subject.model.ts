// ============================================================
// SUBJECT COLLECTION
// ============================================================
// Canonical representation of a course. Decoupled from semester,
// year, or KIIT subject codes (which change and are unreliable).
//
// Key design decisions:
// 1. admin_name: precise internal name, e.g. "AI(CSE)" vs "AI(ECE)"
//    Used when the "same" subject has different syllabi for different
//    branches. Electrical students get a reduced CS subject — they
//    are TWO separate Subject documents with the same display_name.
//
// 2. display_name: what students see. Can be shared across variants.
//    "AI(CSE)" and "AI(ECE)" both show as "AI" to students.
//
// 3. aliases[]: catches historical name changes. If "Data Structures"
//    was renamed to "Data Structures & Algorithms", both names live
//    here. Useful for search.
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface ISubject extends Document {
  _id: Types.ObjectId;

  admin_name: string;

  display_name: string;

  aliases: string[];

  description: string;

  is_active: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const SubjectSchema = new Schema<ISubject>(
  {
    _id: { type: Types.ObjectId, auto: true },

    // Internal precise name — used by admins and in the parser
    // e.g. "AI(CSE)", "AI(ECE)", "OOPJ", "Mathematics-IV"
    admin_name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    // What students see on the platform
    // e.g. "Artificial Intelligence", "Object Oriented Programming"
    display_name: {
      type: String,
      required: true,
      trim: true,
    },

    // Historical names or common abbreviations
    // Powers fuzzy search ("DS", "DSA", "Data Structures" all match)
    aliases: [{ type: String, trim: true }],

    // Short description shown on subject page (optional)
    description: { type: String, default: '' },

    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'subjects',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Full-text search on name + aliases
// Used by MongoDB Atlas Search (configure as Atlas Search index, not regular)
SubjectSchema.index({
  display_name: 'text',
  aliases: 'text',
  admin_name: 'text',
});

// Fast exact lookup by admin name (already unique, but explicit index for clarity)
SubjectSchema.index({ admin_name: 1 });

// ============================================================
// MODEL EXPORT
// ============================================================

export const Subject =
  mongoose.models.Subject ||
  model<ISubject>('Subject', SubjectSchema);

// ============================================================
// EXAMPLE DOCUMENTS
// ============================================================
/*
// CSE version of AI — full syllabus
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d10"),
  "admin_name": "AI(CSE)",
  "display_name": "Artificial Intelligence",
  "aliases": ["AI", "Artificial Intelligence & Machine Learning", "AIML"],
  "description": "Covers search algorithms, knowledge representation, ML basics.",
  "is_active": true,
  "createdAt": "2024-06-01T10:00:00.000Z"
}

// ECE version of AI — reduced syllabus, SAME display_name
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d11"),
  "admin_name": "AI(ECE)",
  "display_name": "Artificial Intelligence",
  "aliases": ["AI"],
  "description": "Reduced syllabus version for ECE branch.",
  "is_active": true,
  "createdAt": "2024-06-01T10:00:00.000Z"
}

// Subject shared across streams — OOPJ appears in CSE 4th AND IT 3rd
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d01"),
  "admin_name": "OOPJ",
  "display_name": "Object Oriented Programming with Java",
  "aliases": ["OOP", "Java", "OOPS with Java"],
  "is_active": true
}
*/