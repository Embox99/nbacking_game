import { TrialResult } from '../types';

export default function HistoryDots({ history }: { history: TrialResult[] }) {
  return (
      <div className="flex flex-wrap gap-1.5 max-w-xs justify-center min-h-3">
        {history.map((r, i) => {
          const bad = r.posResult === 'miss' || r.audResult === 'miss' ||
              r.posResult === 'false-alarm' || r.audResult === 'false-alarm';
          const good = r.posResult === 'correct' || r.audResult === 'correct';
          const bg = bad ? '#b91c1c' : good ? '#065f46' : 'var(--bg-surface2)';
          const border = bad ? '#ef4444' : good ? '#10b981' : 'var(--border)';
          return (
              <div
                  key={i}
                  title={`Trial ${i + 1}`}
                  style={{ width: 8, height: 8, borderRadius: '50%', background: bg, border: `1px solid ${border}` }}
              />
          );
        })}
      </div>
  );
}