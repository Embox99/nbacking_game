import { Response } from 'express';
import Session from '../models/Session';
import { AuthRequest } from '../middleware/auth';

export const saveSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      nLevel, totalTrials, positionScore, audioScore, overallScore,
      positionHits, positionMisses, positionFalseAlarms,
      audioHits, audioMisses, audioFalseAlarms, durationSeconds,
    } = req.body;

    const session = await Session.create({
      userId: req.userId,
      nLevel, totalTrials, positionScore, audioScore, overallScore,
      positionHits, positionMisses, positionFalseAlarms,
      audioHits, audioMisses, audioFalseAlarms, durationSeconds,
    });
    res.status(201).json({ session });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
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
    res.status(500).json({ message: 'Server error', error: err });
  }
};
