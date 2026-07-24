import { Response } from 'express';
import Session from '../models/Session';
import { AuthRequest } from '../middleware/auth';
import { isMode, isCount, modalityScore, overallScore } from '../utils/scoring';

export const saveSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      mode, nLevel, totalTrials, durationSeconds,
      positionHits, positionMisses, positionFalseAlarms,
      audioHits, audioMisses, audioFalseAlarms,
      colorHits, colorMisses, colorFalseAlarms,
      shapeHits, shapeMisses, shapeFalseAlarms,
    } = req.body;

    if (!isMode(mode)) {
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
    const overall = overallScore(mode, positionScore, audioScore, colorScore, shapeScore);

    const session = await Session.create({
      userId: req.userId,
      mode, nLevel, totalTrials, durationSeconds,
      positionScore, audioScore, colorScore, shapeScore, overallScore: overall,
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
