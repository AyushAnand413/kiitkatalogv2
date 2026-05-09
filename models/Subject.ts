import mongoose, { Schema, Document } from 'mongoose';

export interface ISubject extends Document {
  administrativeName: string;
  displayName: string;
  subjectCode: string;
}

const SubjectSchema: Schema = new Schema({
  administrativeName: { type: String, required: true },
  displayName: { type: String, required: true },
  subjectCode: { type: String, required: true, unique: true }
}, { timestamps: true });

export default mongoose.models.Subject || mongoose.model<ISubject>('Subject', SubjectSchema);
