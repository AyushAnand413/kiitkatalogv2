// ============================================================
// USER COLLECTION
// ============================================================
// Authentication via KIIT email OAuth (Google OAuth restricted
// to @kiit.ac.in domain). Roles control access to admin features.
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
    | 'contributor'
    | 'admin'
    | 'superadmin';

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

    // KIIT email — must end in @kiit.ac.in
    // Enforced at OAuth level AND at schema level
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

    // "student" | "contributor" | "admin" | "superadmin"
    // contributor: can upload, gets credited
    // admin: can approve contributions, edit parsed data
    // superadmin: full access including user management
    role: {
      type: String,

      enum: [
        'student',
        'contributor',
        'admin',
        'superadmin',
      ],

      default: 'student',
    },

    // Upvote tracking — array of Note ObjectIds this user has upvoted
    // Prevents duplicate upvotes without a separate collection
    upvoted_note_ids: [
      {
        type: Types.ObjectId,
        ref: 'Note',
      },
    ],

    // Practice session stats (lightweight — detailed history in separate collection)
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

// already unique, but explicit
UserSchema.index({ email: 1 });

// admin: list all admins
UserSchema.index({ role: 1, is_active: 1 });

// ============================================================
// MODEL EXPORT
// ============================================================

export const User =
  mongoose.models.User ||
  model<IUser>('User', UserSchema);