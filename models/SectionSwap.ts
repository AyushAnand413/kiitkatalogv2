// ============================================================
// SECTION SWAP COLLECTION
// ============================================================
// NOTE ON AUTH:
// Auth not yet implemented. Email is unique identifier.
// Once NextAuth is wired, userId ref can be added.
//
// DESIGN DECISIONS:
// - One active request per email (upsert on register)
// - isActive flag for soft withdrawal (no hard deletes)
// - Branch + semester scoped matching
// - Match computation done at query time, not stored
// ============================================================
import mongoose, { Schema, model, Types, Document } from 'mongoose';

export type SwapBranch = 'CSE' | 'IT' | 'CSSE' | 'CSCE';

export interface ISectionSwap extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  branch: SwapBranch;
  semester: string;
  currentSection: string;
  preferredSection: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SectionSwapSchema = new Schema<ISectionSwap>(
  {
    _id: { type: Types.ObjectId, auto: true },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    branch: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      enum: ['CSE', 'IT', 'CSSE', 'CSCE'],
    },
    semester: {
      type: String,
      required: true,
      trim: true,
    },
    currentSection: {
      type: String,
      required: true,
      trim: true,
    },
    preferredSection: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'section_swap_requests',
  }
);

// ============================================================
// INDEXES
// ============================================================
// Semester added to all match indexes — CSE Sem3 ≠ CSE Sem5
SectionSwapSchema.index({ branch: 1, semester: 1, currentSection: 1, isActive: 1 });
SectionSwapSchema.index({ branch: 1, semester: 1, preferredSection: 1, isActive: 1 });
// email unique index already created by `unique: true` above

export const SectionSwap =
  mongoose.models.SectionSwap ||
  model<ISectionSwap>('SectionSwap', SectionSwapSchema);