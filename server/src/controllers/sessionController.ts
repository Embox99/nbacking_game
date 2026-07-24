import { Response } from 'express';
import Session from '../models/Session';
import { AuthRequest } from '../middleware/auth';

const MODES = ['dual', 'triple', 'quad'] as const;
type Mode = typeof MODES[number];

// Number of scored modalities per mode
const MODE_MODALITIES: Record<Mode, number> = { dual: 2, triple: 3, quad: 4 };

// Non-negative integer within an inclusive upper bound
const isCount = (v: unknown, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;

// Score derived from raw counters, so the client cannot inflate it.
// Mirrors the client formula: hits / (hits + misses + falseAlarms).
const modalityScore = (hits: number, misses: number, falseAlarms: number): number => {
  const denom = hits + misses + falseAlarms;
  // No matches to catch and no false alarms = perfect abstention, not a zero.
  return denom === 0 ? 100 : Math.round((hits / denom) * 100);
};

export const saveSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      mode, nLevel, totalTrials, durationSeconds,
      positionHits, positionMisses, positionFalseAlarms,
      audioHits, audioMisses, audioFalseAlarms,
      colorHits, colorMisses, colorFalseAlarms,
      shapeHits, shapeMisses, shapeFalseAlarms,
    } = req.body;

    if (!MODES.includes(mode)) {
      res.status(400).json({ message: 'Invalid mode' });
      return;
    }
    if (!isCount(nLevel, 9) || nLevel < 1) {
      res.status(400).json({ message: 'Invalid N level' });
      return;
    }
    if (!isCount(totalTrials, 200) || totalTrials < 1) {
      res.status(400).json({ message: 'Invalid trial count' });
      return;
    }
    if (typeof durationSeconds !== 'number' || durationSeconds < 0 || durationSeconds > 86400) {
      res.status(400).json({ message: 'Invalid duration' });
      return;
    }

    // Each counter is bounded by the number of trials in the session.
    const counters = [
      positionHits, positionMisses, positionFalseAlarms,
      audioHits, audioMisses, audioFalseAlarms,
      colorHits, colorMisses, colorFalseAlarms,
      shapeHits, shapeMisses, shapeFalseAlarms,
    ];
    if (!counters.every((c) => isCount(c, totalTrials))) {
      res.status(400).json({ message: 'Invalid score counters' });
      return;
    }

    const positionScore = modalityScore(positionHits, positionMisses, positionFalseAlarms);
    const audioScore = modalityScore(audioHits, audioMisses, audioFalseAlarms);
    const colorScore = mode !== 'dual' ? modalityScore(colorHits, colorMisses, colorFalseAlarms) : 0;
    const shapeScore = mode === 'quad' ? modalityScore(shapeHits, shapeMisses, shapeFalseAlarms) : 0;
    const overallScore = Math.round(
      (positionScore + audioScore + colorScore + shapeScore) / MODE_MODALITIES[mode as Mode]
    );

    const session = await Session.create({
      userId: req.userId,
      mode, nLevel, totalTrials, durationSeconds,
      positionScore, audioScore, colorScore, shapeScore, overallScore,
      positionHits, positionMisses, positionFalseAlarms,
      audioHits, audioMisses, audioFalseAlarms,
      colorHits, colorMisses, colorFalseAlarms,
      shapeHits, shapeMisses, shapeFalseAlarms,
    });
    res.status(201).json({ session });
  } catch (err) {
    console.error('saveSession error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const page = parseInt(req.query.page as string) || 1;
    const sessions = await Session.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);
    const total = await Session.countDocuments({ userId: req.userId });
    res.json({ sessions, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('getSessions error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
