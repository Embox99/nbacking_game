import mongoose, { Document, Schema } from 'mongoose';

export type GameModeName = 'dual' | 'triple' | 'quad';

export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  mode: GameModeName;
  nLevel: number;
  totalTrials: number;
  positionScore: number;
  audioScore: number;
  colorScore: number;
  shapeScore: number;
  overallScore: number;
  positionHits: number;
  positionMisses: number;
  positionFalseAlarms: number;
  audioHits: number;
  audioMisses: number;
  audioFalseAlarms: number;
  colorHits: number;
  colorMisses: number;
  colorFalseAlarms: number;
  shapeHits: number;
  shapeMisses: number;
  shapeFalseAlarms: number;
  durationSeconds: number;
  createdAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, required: true, enum: ['dual', 'triple', 'quad'], default: 'dual' },
    nLevel: { type: Number, required: true, min: 1, max: 9 },
    totalTrials: { type: Number, required: true, min: 1, max: 200 },
    positionScore: { type: Number, required: true, min: 0, max: 100 },
    audioScore: { type: Number, required: true, min: 0, max: 100 },
    colorScore: { type: Number, default: 0, min: 0, max: 100 },
    shapeScore: { type: Number, default: 0, min: 0, max: 100 },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    positionHits: { type: Number, default: 0 },
    positionMisses: { type: Number, default: 0 },
    positionFalseAlarms: { type: Number, default: 0 },
    audioHits: { type: Number, default: 0 },
    audioMisses: { type: Number, default: 0 },
    audioFalseAlarms: { type: Number, default: 0 },
    colorHits: { type: Number, default: 0 },
    colorMisses: { type: Number, default: 0 },
    colorFalseAlarms: { type: Number, default: 0 },
    shapeHits: { type: Number, default: 0 },
    shapeMisses: { type: Number, default: 0 },
    shapeFalseAlarms: { type: Number, default: 0 },
    durationSeconds: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<ISession>('Session', sessionSchema);
