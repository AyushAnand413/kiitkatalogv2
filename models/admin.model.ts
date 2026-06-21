// ============================================================
// ADMIN COLLECTION
// ============================================================
// Separate privileged accounts collection.
//
// IMPORTANT:
// Admins are intentionally separated from User collection.
//
// WHY?
// - User collection strictly enforces @kiit.ac.in emails
// - Infrastructure/admin accounts may use personal emails
// - Cleaner RBAC separation
// - Safer permission boundaries
// ============================================================

import mongoose, { Schema, model, Types, Document } from 'mongoose';

// ============================================================
// INTERFACE
// ============================================================

export interface IAdmin extends Document {
  _id: Types.ObjectId;

  email: string;

  name: string;

  role:
    | 'admin'
    | 'superadmin'
    | 'moderator';

  is_active: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// SCHEMA
// ============================================================

const AdminSchema = new Schema<IAdmin>(
  {
    _id: { type: Types.ObjectId, auto: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    name: {
      type: String,
      trim: true,
      default: '',
    },

    // ========================================================
    // ADMIN ROLE
    // ========================================================
    //
    // moderator:
    //   moderation-only permissions
    //
    // admin:
    //   normal administrative access
    //
    // superadmin:
    //   full system access
    // ========================================================

    role: {
      type: String,

      enum: [
        'admin',
        'superadmin',
        'moderator',
      ],

      default: 'admin',
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'admins',
  }
);

// ============================================================
// INDEXES
// ============================================================

// Note: email already has a unique index via `unique: true` on the field.
// No redundant index needed here.

AdminSchema.index({
  role: 1,
  is_active: 1,
});

// ============================================================
// MODEL EXPORT
// ============================================================

export const Admin =
  mongoose.models.Admin ||
  model<IAdmin>('Admin', AdminSchema);