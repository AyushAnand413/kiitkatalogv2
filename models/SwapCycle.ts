import mongoose, { Schema, model, models, Model, Document } from 'mongoose';

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface ISwapStep {
  name: string;
  email: string;
  phone: string;
  fromSection: string;
  toSection: string;
}

export interface ISwapCycle extends Document {
  branch: string;
  semester: string;
  length: number;
  steps: ISwapStep[];
  /** Flattened, lowercased email list — Multikey Index for O(log N) lookups */
  participantEmails: string[];
}

// ── Sub-schema ────────────────────────────────────────────────────────────────

const swapStepSchema = new Schema<ISwapStep>(
  {
    name:        { type: String, required: true, trim: true },
    email:       { type: String, required: true, lowercase: true, trim: true },
    phone:       { type: String, default: '', trim: true },
    fromSection: { type: String, required: true, uppercase: true, trim: true },
    toSection:   { type: String, required: true, uppercase: true, trim: true },
  },
  { _id: false } // save payload space — no ObjectId per step
);

// ── Main schema ───────────────────────────────────────────────────────────────

const swapCycleSchema = new Schema<ISwapCycle>({
  branch:   { type: String, required: true, index: true },
  semester: { type: String, required: true, index: true },
  length:   { type: Number, required: true },
  steps:    { type: [swapStepSchema], required: true },

  // MULTIKEY INDEX — guarantees a student is in at most one cycle and
  // enables instant indexed lookups by participantEmails: cleanEmail
  participantEmails: {
    type:     [String],
    required: true,
    unique:   true,
    index:    true,
  },
});

// ── Hooks ─────────────────────────────────────────────────────────────────────

/**
 * pre('save') — single document insertions.
 * Synchronous in Mongoose 9: no `next` callback needed.
 */
swapCycleSchema.pre('save', function () {
  if (this.isModified('steps')) {
    this.participantEmails = this.steps.map((step) => step.email.toLowerCase());
  }
});

/**
 * pre('insertMany') — pipeline bulk overwrites.
 * Mongoose 9 passes `docs` as the first (and only) argument; `this` is the
 * Model. The correct overload does NOT accept a `next` callback.
 */
swapCycleSchema.pre('insertMany', function (docs: any | any[]) {
  const list: any[] = Array.isArray(docs) ? docs : [docs];
  list.forEach((doc) => {
    if (doc.steps && Array.isArray(doc.steps)) {
      doc.participantEmails = doc.steps.map((step: ISwapStep) =>
        step.email.toLowerCase()
      );
    }
  });
});

// ── Next.js HMR-safe export ───────────────────────────────────────────────────

export const SwapCycle: Model<ISwapCycle> =
  (models.SwapCycle as Model<ISwapCycle>) ||
  model<ISwapCycle>('SwapCycle', swapCycleSchema);