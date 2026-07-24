import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Grid from '../components/Grid';
import LetterDisplay from '../components/LetterDisplay';
import ResponseButtons from '../components/ResponseButtons';
import HistoryDots from '../components/HistoryDots';
import { useGame, GameMode } from '../hooks/useGame';
import { useAuth } from '../context/AuthContext';
import { VoicePack, preloadPack } from '../hooks/useAudio';

const TRIAL_OPTIONS = [20, 30, 40, 50];
const MODES: { value: GameMode; label: string }[] = [
    { value: 'dual',   label: 'Dual'   },
    { value: 'triple', label: 'Triple' },
    { value: 'quad',   label: 'Quad'   },
];

function ScoreColor({ val, children }: { val: number; children: React.ReactNode }) {
    const color = val >= 75 ? '#34d399' : val >= 55 ? '#fbbf24' : '#f87171';
    return <span style={{ color }}>{children}</span>;
}

function SessionStatsPanel({
                               mode, nLevel,
                               posPercent, audPercent, colPercent, shpPercent, overallPercent,
                               posScore, audScore, colScore, shpScore,
                           }: {
    mode: GameMode; nLevel: number;
    posPercent: number; audPercent: number; colPercent: number; shpPercent: number; overallPercent: number;
    posScore: { hits: number; misses: number; falseAlarms: number; possible: number };
    audScore: { hits: number; misses: number; falseAlarms: number; possible: number };
    colScore: { hits: number; misses: number; falseAlarms: number; possible: number };
    shpScore: { hits: number; misses: number; falseAlarms: number; possible: number };
}) {
    const Row = ({ label, val, sub }: { label: string; val?: number | string; sub?: boolean }) => (
        <div className={`flex justify-between items-center ${sub ? 'pl-3' : ''}`}>
            <span className="text-xs" style={{ color: sub ? 'var(--text-dimmer)' : 'var(--text-secondary)' }}>{label}</span>
            {val !== undefined && (
                <span className={sub ? 'text-xs' : 'text-sm font-medium'} style={{ color: 'var(--text-primary)' }}>
          {typeof val === 'number' && !sub ? <ScoreColor val={val}>{val}%</ScoreColor> : val}
        </span>
            )}
        </div>
    );
    const Div = () => <div style={{ height: 1, background: 'var(--border)' }} />;

    const modalities = [
        { label: 'Visual', pct: posPercent, score: posScore },
        { label: 'Audio',  pct: audPercent, score: audScore },
        ...(mode !== 'dual'   ? [{ label: 'Color', pct: colPercent, score: colScore }] : []),
        ...(mode === 'quad'   ? [{ label: 'Shape', pct: shpPercent, score: shpScore }] : []),
    ];

    return (
        <div className="flex flex-col gap-3">
            <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>Session results</p>
            <div className="flex flex-col gap-1.5">
                <Row label="N level" val={nLevel} />
                <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Mode</span>
                    <span className="text-sm font-medium capitalize" style={{ color: 'var(--text-primary)' }}>{mode}</span>
                </div>
                {modalities.map(({ label, pct, score }, i) => (
                    <div key={label} className="flex flex-col gap-1">
                        {i > 0 && <Div />}
                        <Row label={label} val={pct} />
                        <Row label="hits" val={`${score.hits}/${score.possible}`} sub />
                        <Row label="misses" val={score.misses} sub />
                        <Row label="false alarms" val={score.falseAlarms} sub />
                    </div>
                ))}
                <Div />
                <div className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Overall</span>
                    <span className="text-lg font-medium"><ScoreColor val={overallPercent}>{overallPercent}%</ScoreColor></span>
                </div>
            </div>
            <p className="text-xs" style={{ color: overallPercent >= 75 ? '#34d399' : overallPercent >= 55 ? '#fbbf24' : 'var(--text-dim)' }}>
                {overallPercent >= 75 ? 'Excellent — consider raising N' : overallPercent >= 55 ? 'Good work, keep going' : 'Keep training'}
            </p>
        </div>
    );
}

export default function GamePage() {
    const { user } = useAuth();
    const [nLevel, setNLevel] = useState(2);
    const [totalTrials, setTotalTrials] = useState(30);
    const [voicePack, setVoicePack] = useState<VoicePack>('corsica');
    const [mode, setMode] = useState<GameMode>('dual');

    useEffect(() => { preloadPack(voicePack); }, [voicePack]);

    const {
        phase, activeCell, activeLetter, activeColor, activeShape,
        history, posScore, audScore, colScore, shpScore,
        flashPos, flashAud, flashCell, countdown, progress, canRespond,
        posFlashBtn, audFlashBtn, colFlashBtn, shpFlashBtn,
        startGame, stopGame, respondPos, respondAud, respondCol, respondShp,
        posPercent, audPercent, colPercent, shpPercent, overallPercent,
    } = useGame(nLevel, totalTrials, !!user, voicePack, mode);

    // Refs for stable keyboard handler
    const refs = useRef({ respondPos, respondAud, respondCol, respondShp, startGame, stopGame, phase, mode });
    useEffect(() => { refs.current = { respondPos, respondAud, respondCol, respondShp, startGame, stopGame, phase, mode }; });

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            // Ignore game hotkeys while typing in a form control (e.g. settings selects)
            const el = e.target as HTMLElement | null;
            if (el && (el.tagName === 'SELECT' || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
            const r = refs.current;
            if (e.code === 'KeyA') r.respondPos();
            if (e.code === 'KeyL') r.respondAud();
            if (e.code === 'KeyD' && (r.mode === 'triple' || r.mode === 'quad')) r.respondCol();
            if (e.code === 'KeyF' && r.mode === 'quad') r.respondShp();
            if (e.code === 'KeyS') {
                const p = r.phase;
                if (p === 'idle' || p === 'result') r.startGame();
                else if (p === 'playing' || p === 'countdown') r.stopGame();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const isPlaying   = phase === 'playing';
    const isIdle      = phase === 'idle';
    const isResult    = phase === 'result';
    const isCountdown = phase === 'countdown';
    const isActive    = isPlaying || isCountdown;

    // Warn before leaving/refreshing while a session is in progress
    useEffect(() => {
        if (!isActive) return;
        const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [isActive]);

    const keysHint = [
        ['A', 'Position match'],
        ['L', 'Audio match'],
        ...(mode !== 'dual'  ? [['D', 'Color match']]  : []),
        ...(mode === 'quad'  ? [['F', 'Shape match']]  : []),
        ['S', 'Start / Stop'],
    ];

    const settingsRow = (
        <div className="flex items-center gap-3 sm:gap-5 flex-wrap justify-center">
            {/* N */}
            <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>N =</span>
                <button onClick={() => setNLevel(n => Math.max(1, n - 1))} className="w-7 h-7 rounded text-sm transition-colors" style={{ border: '1px solid var(--border-mid)', color: 'var(--text-secondary)' }}>−</button>
                <span className="font-medium text-lg w-6 text-center" style={{ color: 'var(--accent)' }}>{nLevel}</span>
                <button onClick={() => setNLevel(n => Math.min(9, n + 1))} className="w-7 h-7 rounded text-sm transition-colors" style={{ border: '1px solid var(--border-mid)', color: 'var(--text-secondary)' }}>+</button>
            </div>
            {/* Mode */}
            <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>Mode</span>
                <select value={mode} onChange={e => setMode(e.target.value as GameMode)} className="input-field w-28 py-1.5">
                    {MODES.map(m => <option key={m.value} value={m.value}>{m.label} N-Back</option>)}
                </select>
            </div>
            {/* Trials */}
            <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>Trials</span>
                <select value={totalTrials} onChange={e => setTotalTrials(Number(e.target.value))} className="input-field w-20 py-1.5 text-center">
                    {TRIAL_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>
            {/* Voice */}
            <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>Voice</span>
                <select value={voicePack} onChange={e => setVoicePack(e.target.value as VoicePack)} className="input-field w-36 py-1.5">
                    <option value="corsica">Corsica</option>
                    <option value="regular">Regular</option>
                </select>
            </div>
        </div>
    );

    const livePanel = (
        <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>Live</p>
            {[
                ['Visual', posPercent],
                ['Audio',  audPercent],
                ...(mode !== 'dual'  ? [['Color', colPercent]] : []),
                ...(mode === 'quad'  ? [['Shape', shpPercent]] : []),
                ['Overall', overallPercent],
            ].map(([label, val]) => (
                <div key={label as string} className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: 'var(--text-dim)' }}>{label}</span>
                    <span className="text-sm font-medium"><ScoreColor val={val as number}>{val}%</ScoreColor></span>
                </div>
            ))}
        </div>
    );

    const leftPanel = (
        <div className="flex flex-col gap-4">
            {!user ? (
                <div className="panel-card flex flex-col gap-2">
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>Want to track your progress over time?</p>
                    <Link to="/login" className="text-xs transition-colors" style={{ color: 'var(--accent)' }}>Sign in to save results →</Link>
                    <Link to="/register" className="text-xs transition-colors" style={{ color: 'var(--text-dim)' }}>Create an account</Link>
                </div>
            ) : (
                <div className="panel-card flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>Logged in as</p>
                    <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{user.username}</p>
                    <Link to="/stats" className="text-xs transition-colors mt-1" style={{ color: 'var(--accent)' }}>View all stats →</Link>
                </div>
            )}
            <div className="hidden sm:flex flex-col gap-1.5 px-1 mt-1">
                <p className="text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--text-dimmer)' }}>Keys</p>
                {keysHint.map(([k, label]) => (
                    <div key={k} className="flex items-center gap-2">
                        <span className="w-5 h-5 flex items-center justify-center rounded text-xs" style={{ border: '1px solid var(--border-mid)', color: 'var(--text-secondary)' }}>{k}</span>
                        <span className="text-xs" style={{ color: 'var(--text-dim)' }}>{label}</span>
                    </div>
                ))}
            </div>
        </div>
    );

    const rightPanel = (
        <div className="flex flex-col pt-0">
            {isResult && (
                <SessionStatsPanel
                    mode={mode} nLevel={nLevel}
                    posPercent={posPercent} audPercent={audPercent}
                    colPercent={colPercent} shpPercent={shpPercent}
                    overallPercent={overallPercent}
                    posScore={posScore} audScore={audScore}
                    colScore={colScore} shpScore={shpScore}
                />
            )}
            {isActive && livePanel}
        </div>
    );

    const center = (
        <div className="flex flex-col items-center gap-4 sm:gap-5">
            {(isIdle || isResult) && settingsRow}

            {isCountdown && (
                <div className="text-6xl font-medium tabular-nums w-16 text-center" style={{ color: 'var(--accent)' }}>
                    {countdown || 'Go'}
                </div>
            )}

            <Grid
                activeCell={activeCell}
                activeColor={activeColor}
                activeShape={activeShape}
                flashPos={flashPos}
                flashCell={flashCell}
                mode={mode}
            />
            <LetterDisplay letter={isActive ? activeLetter : ''} flash={null} />

            <ResponseButtons
                onPosition={respondPos} onAudio={respondAud}
                onColor={respondCol} onShape={respondShp}
                disabled={!canRespond}
                posFlash={posFlashBtn} audFlash={audFlashBtn}
                colFlash={colFlashBtn} shpFlash={shpFlashBtn}
                mode={mode}
            />

            {isActive && (
                <button onClick={stopGame} className="btn-outline text-xs" style={{ borderColor: '#7f1d1d', color: '#f87171' }}>
                    Stop <span style={{ opacity: 0.5 }}>[S]</span>
                </button>
            )}

            {isPlaying && (
                <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dimmer)' }}>
                    Press if it matches {nLevel} trial{nLevel !== 1 ? 's' : ''} ago
                </p>
            )}

            {isPlaying && (
                <div className="w-56 sm:w-64 rounded-full overflow-hidden" style={{ height: 2, background: 'var(--bg-surface2)' }}>
                    <div className="h-full transition-all duration-300" style={{ width: `${progress}%`, background: 'var(--accent)' }} />
                </div>
            )}

            <HistoryDots history={history} />

            {(isIdle || isResult) && (
                <button onClick={startGame} className="btn-primary">
                    {isResult ? 'Play Again' : 'Start'}
                </button>
            )}
            {isIdle && <p className="text-xs" style={{ color: 'var(--text-dimmer)' }}>press S to start</p>}
        </div>
    );

    return (
        <>
            {/* DESKTOP */}
            <div className="hidden sm:grid min-h-[calc(100vh-57px)] grid-cols-[220px_1fr_220px] gap-6 px-6 py-8 max-w-5xl mx-auto">
                <div className="pt-1">{leftPanel}</div>
                <div className="flex items-center justify-center">{center}</div>
                <div className="pt-1">{rightPanel}</div>
            </div>
            {/* MOBILE */}
            <div className="sm:hidden flex flex-col gap-4 px-4 py-5">
                <div className="panel-card">
                    {!user ? (
                        <div className="flex items-center justify-between">
                            <span className="text-xs" style={{ color: 'var(--text-dim)' }}>Track progress?</span>
                            <Link to="/login" className="text-xs" style={{ color: 'var(--accent)' }}>Sign in →</Link>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between">
                            <span className="text-xs" style={{ color: 'var(--text-dim)' }}>{user.username}</span>
                            <Link to="/stats" className="text-xs" style={{ color: 'var(--accent)' }}>Stats →</Link>
                        </div>
                    )}
                </div>
                <div className="flex flex-col items-center gap-4 flex-1 justify-center">{center}</div>
                {(isResult || isActive) && <div className="panel-card">{rightPanel}</div>}
            </div>
        </>
    );
}