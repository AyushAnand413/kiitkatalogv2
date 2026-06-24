// ============================================================
// SWAP SECTION CONFIG COLLECTION
// ============================================================
// Admin-managed config that defines valid sections per
// branch + semester combination.
//
// WHY:
// Official section lists are not hardcoded — they change
// each semester. Admins populate this when the official
// list is released. Register form dropdowns are powered
// by this collection.
//
// EXAMPLE:
// { branch: "CSE", semester: "Semester 3", sections: ["CSE-1", ..., "CSE-48"] }
// ============================================================
import mongoose, { Schema, model, Types, Document } from 'mongoose';
import { SwapBranch } from './SectionSwap';

export interface ISwapSectionConfig extends Document {
  _id: Types.ObjectId;
  branch: SwapBranch;
  semester: string;
  sections: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SwapSectionConfigSchema = new Schema<ISwapSectionConfig>(
  {
    _id: { type: Types.ObjectId, auto: true },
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
    sections: {
      type: [String],
      required: true,
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'swap_section_configs',
  }
);

// ============================================================
// INDEXES
// ============================================================
// Unique compound — one config per branch+semester
SwapSectionConfigSchema.index({ branch: 1, semester: 1 }, { unique: true });

export const SwapSectionConfig =
  mongoose.models.SwapSectionConfig ||
  model<ISwapSectionConfig>('SwapSectionConfig', SwapSectionConfigSchema);