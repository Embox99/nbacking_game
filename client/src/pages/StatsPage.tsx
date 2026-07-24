import { useState, useEffect } from 'react';
import { getStats, getSessions } from '../api/sessions';
import { Stats, Session } from '../types';
import TrendChart from '../components/TrendChart';

const scoreColor = (v: number) =>
    v >= 75 ? '#34d399' : v >= 55 ? '#fbbf24' : '#f87171';

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getStats(), getSessions(1, 15)])
        .then(([statsRes, sessionsRes]) => {
          setStats(statsRes.data);
          setSessions(sessionsRes.data.sessions);
        })
        .catch(() => setError('Failed to load stats'))
        .finally(() => setLoading(false));
  }, []);

  if (loading) return (
      <div className="min-h-[calc(100vh-57px)] flex items-center justify-center">
        <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>Loading...</p>
      </div>
  );

  if (error) return (
      <div className="min-h-[calc(100vh-57px)] flex items-center justify-center">
        <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
      </div>
  );

  if (!stats || stats.total === 0) return (
      <div className="min-h-[calc(100vh-57px)] flex items-center justify-center">
        <p className="text-sm" style={{ color: 'var(--text-dim)' }}>No sessions yet. Play a game first!</p>
      </div>
  );

  return (
      <div className="max-w-2xl mx-auto px-4 py-10 flex flex-col gap-8">
        <h1 className="text-sm uppercase tracking-widest text-center" style={{ color: 'var(--text-secondary)' }}>
          Your Stats
        </h1>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {[
            { label: 'Sessions', value: stats.total, color: 'var(--text-primary)' },
            { label: 'Best', value: `${stats.bestScore}%`, color: scoreColor(stats.bestScore) },
            { label: 'Avg Overall', value: `${stats.avgOverall}%`, color: scoreColor(stats.avgOverall) },
            { label: 'Highest N', value: stats.highestN, color: 'var(--accent)' },
            { label: 'Avg Position', value: `${stats.avgPosition}%`, color: scoreColor(stats.avgPosition) },
            { label: 'Avg Audio', value: `${stats.avgAudio}%`, color: scoreColor(stats.avgAudio) },
            { label: 'Avg Color', value: `${stats.avgColor}%`, color: scoreColor(stats.avgColor) },
            { label: 'Avg Shape', value: `${stats.avgShape}%`, color: scoreColor(stats.avgShape) },
          ].map(({ label, value, color }) => (
              <div key={label} className="stat-card col-span-1">
                <span className="text-xl font-medium" style={{ color }}>{value}</span>
                <span className="text-xs uppercase tracking-widest text-center" style={{ color: 'var(--text-dim)' }}>{label}</span>
              </div>
          ))}
        </div>

        <TrendChart data={stats.recentTrend} />

        <div>
          <h2 className="text-xs uppercase tracking-widest mb-4" style={{ color: 'var(--text-dim)' }}>
            Recent Sessions
          </h2>
          <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            <table className="w-full text-sm">
              <thead>
              <tr
                  className="text-xs uppercase tracking-widest"
                  style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-dim)', background: 'var(--bg-surface)' }}
              >
                <th className="text-left px-4 py-2.5 font-medium">Date</th>
                <th className="text-center px-3 py-2.5 font-medium">Mode</th>
                <th className="text-center px-3 py-2.5 font-medium">N</th>
                <th className="text-center px-3 py-2.5 font-medium">Pos</th>
                <th className="text-center px-3 py-2.5 font-medium">Aud</th>
                <th className="text-center px-3 py-2.5 font-medium">Col</th>
                <th className="text-center px-3 py-2.5 font-medium">Shp</th>
                <th className="text-center px-3 py-2.5 font-medium">Overall</th>
              </tr>
              </thead>
              <tbody>
              {sessions.map((s, idx) => (
                  <tr
                      key={s._id}
                      style={{
                        borderBottom: idx < sessions.length - 1 ? '1px solid var(--border)' : 'none',
                        background: 'var(--bg-surface)',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface2)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg-surface)')}
                  >
                    <td className="px-4 py-2.5 text-xs" style={{ color: 'var(--text-dim)' }}>
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2.5 text-center text-xs capitalize" style={{ color: 'var(--text-secondary)' }}>{s.mode ?? 'dual'}</td>
                    <td className="px-3 py-2.5 text-center" style={{ color: 'var(--accent)' }}>{s.nLevel}</td>
                    <td className="px-3 py-2.5 text-center" style={{ color: scoreColor(s.positionScore) }}>{s.positionScore}%</td>
                    <td className="px-3 py-2.5 text-center" style={{ color: scoreColor(s.audioScore) }}>{s.audioScore}%</td>
                    <td className="px-3 py-2.5 text-center" style={{ color: (s.mode ?? 'dual') !== 'dual' ? scoreColor(s.colorScore) : 'var(--text-dimmer)' }}>{(s.mode ?? 'dual') !== 'dual' ? `${s.colorScore}%` : '—'}</td>
                    <td className="px-3 py-2.5 text-center" style={{ color: (s.mode ?? 'dual') === 'quad' ? scoreColor(s.shapeScore) : 'var(--text-dimmer)' }}>{(s.mode ?? 'dual') === 'quad' ? `${s.shapeScore}%` : '—'}</td>
                    <td className="px-3 py-2.5 text-center font-medium" style={{ color: scoreColor(s.overallScore) }}>{s.overallScore}%</td>
                  </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );
}