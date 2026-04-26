import { Response } from 'express';
import Session from '../models/Session';
import { AuthRequest } from '../middleware/auth';

export const getStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const total = await Session.countDocuments({ userId });
    if (total === 0) {
      res.json({ total: 0, avgOverall: 0, avgPosition: 0, avgAudio: 0, bestScore: 0, highestN: 0, recentTrend: [] });
      return;
    }

    const agg = await Session.aggregate([
      { $match: { userId: new (require('mongoose').Types.ObjectId)(userId) } },
      {
        $group: {
          _id: null,
          avgOverall: { $avg: '$overallScore' },
          avgPosition: { $avg: '$positionScore' },
          avgAudio: { $avg: '$audioScore' },
          bestScore: { $max: '$overallScore' },
          highestN: { $max: '$nLevel' },
        },
      },
    ]);

    const recentTrend = await Session.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('overallScore nLevel createdAt');

    const stats = agg[0] || {};
    res.json({
      total,
      avgOverall: Math.round(stats.avgOverall || 0),
      avgPosition: Math.round(stats.avgPosition || 0),
      avgAudio: Math.round(stats.avgAudio || 0),
      bestScore: Math.round(stats.bestScore || 0),
      highestN: stats.highestN || 0,
      recentTrend: recentTrend.reverse(),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
};
