interface TrendPoint {
    overallScore: number;
    nLevel: number;
    createdAt: string;
}

const scoreColor = (v: number) =>
    v >= 75 ? '#34d399' : v >= 55 ? '#fbbf24' : '#f87171';

/**
 * Compact line chart of the overall score across the most recent sessions.
 * Chronological order (oldest → newest) as returned by the stats endpoint.
 */
export default function TrendChart({ data }: { data: TrendPoint[] }) {
    if (data.length < 2) return null;

    const W = 100;
    const H = 40;
    const pad = 4;
    const n = data.length;

    const x = (i: number) => pad + (i * (W - 2 * pad)) / (n - 1);
    const y = (v: number) => H - pad - (v / 100) * (H - 2 * pad);

    const path = data
        .map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(2)} ${y(d.overallScore).toFixed(2)}`)
        .join(' ');

    const last = data[n - 1].overallScore;

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>
                    Overall Trend
                </h2>
                <span className="text-xs" style={{ color: 'var(--text-dimmer)' }}>
                    last {n} sessions
                </span>
            </div>
            <div className="rounded-lg p-4" style={{ border: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
                <svg
                    viewBox={`0 0 ${W} ${H}`}
                    preserveAspectRatio="none"
                    className="w-full"
                    style={{ height: 120 }}
                    role="img"
                    aria-label={`Overall score trend over the last ${n} sessions, most recent ${last} percent`}
                >
                    {/* baseline gridlines at 55% and 75% thresholds */}
                    {[55, 75].map((t) => (
                        <line
                            key={t}
                            x1={pad} x2={W - pad} y1={y(t)} y2={y(t)}
                            stroke="var(--border)" strokeWidth={0.4} strokeDasharray="2 2"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                    <path d={path} fill="none" stroke="var(--accent)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                    {data.map((d, i) => (
                        <circle key={i} cx={x(i)} cy={y(d.overallScore)} r={1.4} fill={scoreColor(d.overallScore)} vectorEffect="non-scaling-stroke" />
                    ))}
                </svg>
            </div>
        </div>
    );
}
