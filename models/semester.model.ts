// ============================================================
// SEMESTER COLLECTION
// ============================================================
// Represents one specific "curriculum slot" — e.g. CSE 4th Sem.
// NOT just a number. Branch + School + Number together define it.
// The subject_ids array is the M:N join to Subject.
// When KIIT rearranges curriculum, you ONLY update this array.
// Papers and Questions carry through automatically.
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface ISemester extends Document {
  _id: Types.ObjectId;

  semester_number: number;

  branch: string;

  school: string;

  subject_ids: Types.ObjectId[];

  is_active: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const SemesterSchema = new Schema<ISemester>(
  {
    // Internal DB identifier — never exposed in URLs
    // This is what you use as FK everywhere else
    _id: { type: Types.ObjectId, auto: true },

    // The number students refer to: 1 through 8
    semester_number: {
      type: Number,
      required: true,
      min: 1,
      max: 8, 
    },

    // e.g. "CSE", "IT", "ECE", "MECH", "CIVIL"
    branch: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    // e.g. "SCSE", "MECH", "ENTC"
    // KIIT has multiple schools — this disambiguates
    school: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    // Array of Subject ObjectIds that belong to this semester
    // THIS is the M:N relationship handle
    // To move a subject from 5th sem to 6th: just update this array
    subject_ids: [
      {
        type: Types.ObjectId,
        ref: 'Subject',
      },
    ],

    // Soft delete — don't remove old semesters, just deactivate
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: true, // adds createdAt, updatedAt automatically
    collection: 'semesters',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Compound unique index: you can't have two CSE 4th Sem SCSE entries
SemesterSchema.index(
  { semester_number: 1, branch: 1, school: 1 },
  { unique: true }
);

// Fast lookup: "give me all active semesters for SCSE CSE"
SemesterSchema.index({ school: 1, branch: 1, is_active: 1 });

// ============================================================
// MODEL EXPORT
// ============================================================

export const Semester =
  mongoose.models.Semester ||
  model<ISemester>('Semester', SemesterSchema);

// ============================================================
// EXAMPLE DOCUMENT
// ============================================================
/*
{
  "_id": ObjectId("665a1b2c3d4e5f6a7b8c9d0e"),
  "semester_number": 4,
  "branch": "CSE",
  "school": "SCSE",
  "subject_ids": [
    ObjectId("665a1b2c3d4e5f6a7b8c9d01"),
    ObjectId("665a1b2c3d4e5f6a7b8c9d02"),
    ObjectId("665a1b2c3d4e5f6a7b8c9d03"),
    ObjectId("665a1b2c3d4e5f6a7b8c9d04"),
    ObjectId("665a1b2c3d4e5f6a7b8c9d05")
  ],
  "is_active": true,
  "createdAt": "2024-06-01T10:00:00.000Z",
  "updatedAt": "2024-06-01T10:00:00.000Z"
}
*/