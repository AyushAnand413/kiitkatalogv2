import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion {
  questionNumber: string;
  marks: number;
  textMarkdown: string;
  topics: string[];
  embedding: number[];
}

export interface IPaper extends Document {
  subjectId: mongoose.Types.ObjectId;
  year: number;
  type: string;
  r2StorageKey: string;
  aiProcessingStatus: string;
  questions: IQuestion[];
}

const QuestionSchema = new Schema<IQuestion>({
  questionNumber: { type: String, required: true },
  marks: { type: Number },
  textMarkdown: { type: String },
  topics: [{ type: String }],
  embedding: [{ type: Number }]
}, { _id: false });

const PaperSchema: Schema = new Schema({
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  year: { type: Number, required: true },
  type: { type: String, required: true },
  r2StorageKey: { type: String, required: true },
  aiProcessingStatus: { type: String, default: 'PENDING' },
  questions: [QuestionSchema]
}, { timestamps: true });

export default mongoose.models.Paper || mongoose.model<IPaper>('Paper', PaperSchema);
