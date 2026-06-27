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
// - preferredSections: array of up to 4 sections (ranked by preference)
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
  preferredSections: string[]; // up to 4, ordered by preference
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SectionSwapSchema = new Schema<ISectionSwap>(
  {
    _id: { type: Types.ObjectId, auto: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    branch: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      enum: ['CSE', 'IT', 'CSSE', 'CSCE'],
    },
    semester: { type: String, required: true, trim: true },
    currentSection: { type: String, required: true, trim: true },
    preferredSections: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => arr.length >= 1 && arr.length <= 4,
        message: 'preferredSections must have between 1 and 4 entries',
      },
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'section_swap_requests',
  }
);

// ============================================================
// INDEXES
// ============================================================
SectionSwapSchema.index({ branch: 1, semester: 1, currentSection: 1, isActive: 1 });
SectionSwapSchema.index({ branch: 1, semester: 1, preferredSections: 1, isActive: 1 });

export const SectionSwap =
  mongoose.models.SectionSwap ||
  model<ISectionSwap>('SectionSwap', SectionSwapSchema);