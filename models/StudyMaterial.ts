import mongoose, { Schema, Document } from 'mongoose';

export interface IStudyMaterial extends Document {
  subjectId: mongoose.Types.ObjectId;
  title: string;
  resourceLink: string;
  upvoteCount: number;
  uploadedBy: mongoose.Types.ObjectId;
  approvalStatus: string;
}

const StudyMaterialSchema: Schema = new Schema({
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
  title: { type: String, required: true },
  resourceLink: { type: String, required: true },
  upvoteCount: { type: Number, default: 0 },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  approvalStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' }
}, { timestamps: true });

export default mongoose.models.StudyMaterial || mongoose.model<IStudyMaterial>('StudyMaterial', StudyMaterialSchema);
