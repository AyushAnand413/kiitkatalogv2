// ============================================================
// USER COLLECTION
// ============================================================
// Authentication via KIIT email OAuth.
//
// IMPORTANT:
// This collection STRICTLY represents KIIT-authenticated
// student accounts.
//
// Admins are intentionally stored in a separate Admin collection.
//
// WHY?
// - Users must use @kiit.ac.in emails
// - Cleaner RBAC separation
// - Prevents permission confusion
// - Infrastructure/admin accounts may use personal emails
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface IUser extends Document {
  _id: Types.ObjectId;

  email: string;

  name: string;

  role:
    | 'student'
    | 'contributor';

  upvoted_note_ids: Types.ObjectId[];

  questions_practiced: number;

  last_active_at: Date | null;

  is_active: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const UserSchema = new Schema<IUser>(
  {
    _id: { type: Types.ObjectId, auto: true },

    // ========================================================
    // KIIT EMAIL ONLY
    // ========================================================
    // Enforced at:
    // 1. OAuth layer
    // 2. Schema validation layer
    // ========================================================

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,

      validate: {
        validator: (v: string) => v.endsWith('@kiit.ac.in'),

        message: 'Only @kiit.ac.in emails are allowed.',
      },
    },

    name: {
      type: String,
      trim: true,
      default: '',
    },

    // ========================================================
    // USER ROLE
    // ========================================================
    //
    // student:
    //   normal platform user
    //
    // contributor:
    //   can upload notes/PYQs and gets credited
    //
    // Administrative users are intentionally stored
    // in a separate Admin collection.
    // ========================================================

    role: {
      type: String,

      enum: [
        'student',
        'contributor',
      ],

      default: 'student',
    },

    // ========================================================
    // NOTE UPVOTES
    // ========================================================
    // Prevents duplicate upvotes without requiring
    // a separate vote collection.
    // ========================================================

    upvoted_note_ids: [
      {
        type: Types.ObjectId,
        ref: 'Note',
      },
    ],

    // ========================================================
    // PRACTICE STATS
    // ========================================================
    // Lightweight counters only.
    // Detailed practice history can later move into
    // a separate analytics collection.
    // ========================================================

    questions_practiced: {
      type: Number,
      default: 0,
    },

    last_active_at: {
      type: Date,
      default: null,
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Note: email already has a unique index via `unique: true` on the field.
// No redundant index needed here.

// contributor lookup
UserSchema.index({
  role: 1,
  is_active: 1,
});

// ============================================================
// MODEL EXPORT
// ============================================================

export const User =
  mongoose.models.User ||
  model<IUser>('User', UserSchema);