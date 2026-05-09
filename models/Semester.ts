import mongoose, { Schema, Document } from 'mongoose';

export interface ISemester extends Document {
  semesterNumber: number;
  branch: string;
  school: string;
  subjects: mongoose.Types.ObjectId[];
}

const SemesterSchema: Schema = new Schema({
  semesterNumber: { type: Number, required: true },
  branch: { type: String, required: true },
  school: { type: String, required: true },
  subjects: [{ type: Schema.Types.ObjectId, ref: 'Subject' }]
}, { timestamps: true });

export default mongoose.models.Semester || mongoose.model<ISemester>('Semester', SemesterSchema);
