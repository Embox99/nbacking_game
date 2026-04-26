import mongoose, { Document, Schema } from 'mongoose';

export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  nLevel: number;
  totalTrials: number;
  positionScore: number;
  audioScore: number;
  overallScore: number;
  positionHits: number;
  positionMisses: number;
  positionFalseAlarms: number;
  audioHits: number;
  audioMisses: number;
  audioFalseAlarms: number;
  durationSeconds: number;
  createdAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    nLevel: { type: Number, required: true, min: 1, max: 9 },
    totalTrials: { type: Number, required: true },
    positionScore: { type: Number, required: true, min: 0, max: 100 },
    audioScore: { type: Number, required: true, min: 0, max: 100 },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    positionHits: { type: Number, default: 0 },
    positionMisses: { type: Number, default: 0 },
    positionFalseAlarms: { type: Number, default: 0 },
    audioHits: { type: Number, default: 0 },
    audioMisses: { type: Number, default: 0 },
    audioFalseAlarms: { type: Number, default: 0 },
    durationSeconds: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<ISession>('Session', sessionSchema);
