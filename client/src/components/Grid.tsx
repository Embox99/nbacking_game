import { COLORS, SHAPES, Shape } from '../hooks/useGame';

interface GridProps {
    activeCell: number | null;
    activeColor: number;
    activeShape: number;
    flashPos: 'correct' | 'wrong' | null;
    flashCell: number | null;
    mode: 'dual' | 'triple' | 'quad';
}

function ShapeIcon({ shape, color }: { shape: Shape; color: string }) {
    const size = 36;
    switch (shape) {
        case 'circle':
            return (
                <svg width={size} height={size} viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="14" fill={color} opacity={0.9} />
                </svg>
            );
        case 'square':
            return (
                <svg width={size} height={size} viewBox="0 0 36 36">
                    <rect x="5" y="5" width="26" height="26" rx="3" fill={color} opacity={0.9} />
                </svg>
            );
        case 'triangle':
            return (
                <svg width={size} height={size} viewBox="0 0 36 36">
                    <polygon points="18,4 33,32 3,32" fill={color} opacity={0.9} />
                </svg>
            );
        case 'diamond':
            return (
                <svg width={size} height={size} viewBox="0 0 36 36">
                    <polygon points="18,2 34,18 18,34 2,18" fill={color} opacity={0.9} />
                </svg>
            );
    }
}

export default function Grid({ activeCell, activeColor, activeShape, flashPos, flashCell, mode }: GridProps) {
    const showColor  = mode === 'triple' || mode === 'quad';
    const showShape  = mode === 'quad';

    return (
        <div
            className="grid grid-cols-3 rounded-xl"
            style={{ gap: '8px', padding: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
            {Array.from({ length: 9 }, (_, i) => {
                const isActive = i === activeCell;
                const isFlashCell = i === flashCell && flashPos !== null;
                const cellColor = isActive && showColor ? COLORS[activeColor] : undefined;

                let border = '1px solid var(--border)';
                let bg = 'var(--cell-bg)';

                if (isFlashCell) {
                    if (flashPos === 'correct') { bg = '#065f46'; border = '1px solid #10b981'; }
                    else { bg = '#7f1d1d'; border = '1px solid #ef4444'; }
                } else if (isActive) {
                    if (cellColor) { bg = cellColor + '33'; border = `1px solid ${cellColor}`; }
                    else { bg = 'var(--cell-active-bg)'; border = '1px solid var(--cell-active-br)'; }
                }

                return (
                    <div
                        key={i}
                        className="cell flex items-center justify-center"
                        style={{ background: bg, border }}
                    >
                        {isFlashCell && (
                            <span aria-hidden="true" style={{ color: '#fff', fontSize: 18, fontWeight: 600 }}>
                                {flashPos === 'correct' ? '✓' : '✗'}
                            </span>
                        )}
                        {!isFlashCell && isActive && showShape && (
                            <ShapeIcon shape={SHAPES[activeShape]} color={cellColor || COLORS[activeColor]} />
                        )}
                        {!isFlashCell && isActive && showColor && !showShape && cellColor && (
                            <div style={{ width: 20, height: 20, borderRadius: '50%', background: cellColor, opacity: 0.9 }} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}