import { useState, useEffect, useRef, useCallback } from 'react';
import { GamePhase, GameScore, SessionPayload, TrialResult } from '../types';
import { saveSession } from '../api/sessions';
import { playLetter, VoicePack, PACK_LETTERS } from './useAudio';

export type GameMode = 'dual' | 'triple' | 'quad';

const TRIAL_MS = 2500;
const ACTIVE_MS = 500;
const INTER_TRIAL_MS = 400;
const MATCH_RATE = 0.3;

export const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
export const SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;
export type Shape = typeof SHAPES[number];

interface Trial {
  pos: number;
  aud: string;
  color: number;   // index into COLORS
  shape: number;   // index into SHAPES
}

function generateSequence(n: number, total: number, pack: VoicePack): Trial[] {
  const letters = PACK_LETTERS[pack];
  const seq: Trial[] = Array.from({ length: total }, () => ({
    pos: Math.floor(Math.random() * 9),
    aud: letters[Math.floor(Math.random() * letters.length)],
    color: Math.floor(Math.random() * COLORS.length),
    shape: Math.floor(Math.random() * SHAPES.length),
  }));
  for (let i = n; i < total; i++) {
    if (Math.random() < MATCH_RATE) seq[i].pos   = seq[i - n].pos;
    if (Math.random() < MATCH_RATE) seq[i].aud   = seq[i - n].aud;
    if (Math.random() < MATCH_RATE) seq[i].color = seq[i - n].color;
    if (Math.random() < MATCH_RATE) seq[i].shape = seq[i - n].shape;
  }
  return seq;
}

function emptyScore(): GameScore {
  return { hits: 0, misses: 0, falseAlarms: 0, correct: 0, possible: 0 };
}

function pct(score: GameScore): number {
  const denom = score.possible + score.falseAlarms;
  // No matches to catch and no false alarms = perfect abstention, not a zero.
  if (denom === 0) return 100;
  return Math.round((score.hits / denom) * 100);
}

function scoreModality(
    score: GameScore,
    isMatch: boolean,
    responded: boolean,
): { score: GameScore; result: TrialResult['posResult'] } {
  const s = { ...score };
  let result: TrialResult['posResult'] = null;
  if (isMatch) {
    s.possible++;
    if (responded) { s.hits++; s.correct++; result = 'correct'; }
    else { s.misses++; result = 'miss'; }
  } else {
    if (responded) { s.falseAlarms++; result = 'false-alarm'; }
    else s.correct++;
  }
  return { score: s, result };
}

export function useGame(
    nLevel: number,
    totalTrials: number,
    saveResult = false,
    voicePack: VoicePack = 'corsica',
    mode: GameMode = 'dual',
) {
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [activeLetter, setActiveLetter] = useState<string>('');
  const [activeColor, setActiveColor] = useState<number>(0);
  const [activeShape, setActiveShape] = useState<number>(0);
  const [trialIndex, setTrialIndex] = useState(0);
  const [history, setHistory] = useState<TrialResult[]>([]);
  const [posScore, setPosScore] = useState<GameScore>(emptyScore());
  const [audScore, setAudScore] = useState<GameScore>(emptyScore());
  const [colScore, setColScore] = useState<GameScore>(emptyScore());
  const [shpScore, setShpScore] = useState<GameScore>(emptyScore());
  const [flashPos, setFlashPos] = useState<'correct' | 'wrong' | null>(null);
  const [flashCell, setFlashCell] = useState<number | null>(null);
  const [flashAud, setFlashAud] = useState<'correct' | 'wrong' | null>(null);
  const [flashCol, setFlashCol] = useState<'correct' | 'wrong' | null>(null);
  const [flashShp, setFlashShp] = useState<'correct' | 'wrong' | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [finalPayload, setFinalPayload] = useState<SessionPayload | null>(null);

  const sequenceRef = useRef<Trial[]>([]);
  const posRespondedRef = useRef(false);
  const audRespondedRef = useRef(false);
  const colRespondedRef = useRef(false);
  const shpRespondedRef = useRef(false);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const posScoreRef = useRef<GameScore>(emptyScore());
  const audScoreRef = useRef<GameScore>(emptyScore());
  const colScoreRef = useRef<GameScore>(emptyScore());
  const shpScoreRef = useRef<GameScore>(emptyScore());
  const historyRef = useRef<TrialResult[]>([]);

  // Always points at the latest finishGame so runTrial never calls a stale closure
  const finishGameRef = useRef<() => void>(() => {});

  const speak = useCallback((letter: string) => {
    playLetter(letter, voicePack);
  }, [voicePack]);

  const flash = useCallback((
      setter: (v: 'correct' | 'wrong' | null) => void,
      result: TrialResult['posResult'],
  ) => {
    if (result === 'correct') { setter('correct'); setTimeout(() => setter(null), 350); }
    else if (result === 'false-alarm') { setter('wrong'); setTimeout(() => setter(null), 350); }
  }, []);

  const clear = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (activeTimerRef.current) clearTimeout(activeTimerRef.current);
  }, []);

  const runTrial = useCallback((idx: number) => {
    if (idx >= sequenceRef.current.length) return;
    const trial = sequenceRef.current[idx];
    posRespondedRef.current = false;
    audRespondedRef.current = false;
    colRespondedRef.current = false;
    shpRespondedRef.current = false;

    setTrialIndex(idx);
    setActiveCell(trial.pos);
    setActiveLetter(trial.aud);
    setActiveColor(trial.color);
    setActiveShape(trial.shape);
    speak(trial.aud);

    activeTimerRef.current = setTimeout(() => setActiveCell(null), ACTIVE_MS);

    timerRef.current = setTimeout(() => {
      const n = nLevel;
      if (idx >= n) {
        const prev = sequenceRef.current[idx - n];
        const cur  = sequenceRef.current[idx];

        const { score: ps, result: posResult } = scoreModality(posScoreRef.current, cur.pos === prev.pos, posRespondedRef.current);
        const { score: as, result: audResult } = scoreModality(audScoreRef.current, cur.aud === prev.aud, audRespondedRef.current);
        posScoreRef.current = ps; setPosScore({ ...ps });
        audScoreRef.current = as; setAudScore({ ...as });
        flash(setFlashPos, posResult);
        flash(setFlashAud, audResult);
        // Highlight the just-shown cell at scoring time (it is no longer "active" by now)
        if (posResult === 'correct' || posResult === 'false-alarm') {
          setFlashCell(cur.pos);
          setTimeout(() => setFlashCell(null), 350);
        }

        let colResult: TrialResult['posResult'] = null;
        let shpResult: TrialResult['posResult'] = null;

        if (mode === 'triple' || mode === 'quad') {
          const { score: cs, result: cr } = scoreModality(colScoreRef.current, cur.color === prev.color, colRespondedRef.current);
          colScoreRef.current = cs; setColScore({ ...cs });
          colResult = cr;
          flash(setFlashCol, cr);
        }
        if (mode === 'quad') {
          const { score: ss, result: sr } = scoreModality(shpScoreRef.current, cur.shape === prev.shape, shpRespondedRef.current);
          shpScoreRef.current = ss; setShpScore({ ...ss });
          shpResult = sr;
          flash(setFlashShp, sr);
        }

        const result: TrialResult = { posResult, audResult, colResult, shpResult };
        historyRef.current = [...historyRef.current, result];
        setHistory([...historyRef.current]);
      }

      const next = idx + 1;
      if (next >= sequenceRef.current.length) finishGameRef.current();
      else timerRef.current = setTimeout(() => runTrial(next), INTER_TRIAL_MS);
    }, TRIAL_MS);
  }, [nLevel, mode, speak, flash]);

  const finishGame = useCallback(() => {
    clear();
    setActiveCell(null);
    setPhase('result');
    const ps = posScoreRef.current;
    const as = audScoreRef.current;
    const cs = colScoreRef.current;
    const ss = shpScoreRef.current;
    const posP = pct(ps), audP = pct(as), colP = pct(cs), shpP = pct(ss);
    const modalities = mode === 'dual' ? 2 : mode === 'triple' ? 3 : 4;
    const overall = Math.round((posP + audP + (mode !== 'dual' ? colP : 0) + (mode === 'quad' ? shpP : 0)) / modalities);
    const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
    const payload: SessionPayload = {
      mode, nLevel, totalTrials,
      positionScore: posP, audioScore: audP,
      colorScore: mode !== 'dual' ? colP : 0,
      shapeScore: mode === 'quad' ? shpP : 0,
      overallScore: overall,
      positionHits: ps.hits, positionMisses: ps.misses, positionFalseAlarms: ps.falseAlarms,
      audioHits: as.hits, audioMisses: as.misses, audioFalseAlarms: as.falseAlarms,
      colorHits: cs.hits, colorMisses: cs.misses, colorFalseAlarms: cs.falseAlarms,
      shapeHits: ss.hits, shapeMisses: ss.misses, shapeFalseAlarms: ss.falseAlarms,
      durationSeconds: duration,
    };
    setFinalPayload(payload);
    if (saveResult) saveSession(payload).catch(console.error);
  }, [clear, nLevel, totalTrials, mode, saveResult]);

  useEffect(() => { finishGameRef.current = finishGame; }, [finishGame]);

  const startGame = useCallback(() => {
    clear();
    sequenceRef.current = generateSequence(nLevel, totalTrials, voicePack);
    posScoreRef.current = emptyScore(); audScoreRef.current = emptyScore();
    colScoreRef.current = emptyScore(); shpScoreRef.current = emptyScore();
    historyRef.current = [];
    setPosScore(emptyScore()); setAudScore(emptyScore());
    setColScore(emptyScore()); setShpScore(emptyScore());
    setHistory([]); setFinalPayload(null);
    setActiveCell(null); setActiveLetter('');
    setFlashPos(null); setFlashAud(null); setFlashCol(null); setFlashShp(null);
    setFlashCell(null);
    setCountdown(3);
    setPhase('countdown');
  }, [clear, nLevel, totalTrials, voicePack]);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown === 0) {
      setPhase('playing');
      startTimeRef.current = Date.now();
      timerRef.current = setTimeout(() => runTrial(0), 300);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, runTrial]);

  useEffect(() => () => clear(), [clear]);

  const [posFlashBtn, setPosFlashBtn] = useState<'correct' | 'wrong' | null>(null);
  const [audFlashBtn, setAudFlashBtn] = useState<'correct' | 'wrong' | null>(null);
  const [colFlashBtn, setColFlashBtn] = useState<'correct' | 'wrong' | null>(null);
  const [shpFlashBtn, setShpFlashBtn] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => { if (flashPos === 'wrong') { setPosFlashBtn('wrong'); setTimeout(() => setPosFlashBtn(null), 400); } }, [flashPos]);
  useEffect(() => { if (flashAud === 'wrong') { setAudFlashBtn('wrong'); setTimeout(() => setAudFlashBtn(null), 400); } }, [flashAud]);
  useEffect(() => { if (flashCol === 'wrong') { setColFlashBtn('wrong'); setTimeout(() => setColFlashBtn(null), 400); } }, [flashCol]);
  useEffect(() => { if (flashShp === 'wrong') { setShpFlashBtn('wrong'); setTimeout(() => setShpFlashBtn(null), 400); } }, [flashShp]);

  const respondPos = useCallback(() => {
    if (phase !== 'playing' || trialIndex < nLevel) return;
    posRespondedRef.current = true;
    setPosFlashBtn('correct'); setTimeout(() => setPosFlashBtn(null), 300);
  }, [phase, trialIndex, nLevel]);

  const respondAud = useCallback(() => {
    if (phase !== 'playing' || trialIndex < nLevel) return;
    audRespondedRef.current = true;
    setAudFlashBtn('correct'); setTimeout(() => setAudFlashBtn(null), 300);
  }, [phase, trialIndex, nLevel]);

  const respondCol = useCallback(() => {
    if (phase !== 'playing' || trialIndex < nLevel) return;
    colRespondedRef.current = true;
    setColFlashBtn('correct'); setTimeout(() => setColFlashBtn(null), 300);
  }, [phase, trialIndex, nLevel]);

  const respondShp = useCallback(() => {
    if (phase !== 'playing' || trialIndex < nLevel) return;
    shpRespondedRef.current = true;
    setShpFlashBtn('correct'); setTimeout(() => setShpFlashBtn(null), 300);
  }, [phase, trialIndex, nLevel]);

  const stopGame = useCallback(() => {
    clear();
    setActiveCell(null); setActiveLetter('');
    setPhase('idle');
    setPosScore(emptyScore()); setAudScore(emptyScore());
    setColScore(emptyScore()); setShpScore(emptyScore());
    setHistory([]); setFinalPayload(null);
    setFlashCell(null);
    setPosFlashBtn(null); setAudFlashBtn(null);
    setColFlashBtn(null); setShpFlashBtn(null);
    posScoreRef.current = emptyScore(); audScoreRef.current = emptyScore();
    colScoreRef.current = emptyScore(); shpScoreRef.current = emptyScore();
    historyRef.current = [];
  }, [clear]);

  const progress = totalTrials > 0 ? Math.round((trialIndex / totalTrials) * 100) : 0;
  const canRespond = phase === 'playing' && trialIndex >= nLevel;

  const posP = pct(posScore), audP = pct(audScore), colP = pct(colScore), shpP = pct(shpScore);
  const modalities = mode === 'dual' ? 2 : mode === 'triple' ? 3 : 4;
  const overallPercent = Math.round((posP + audP + (mode !== 'dual' ? colP : 0) + (mode === 'quad' ? shpP : 0)) / modalities);

  return {
    phase, activeCell, activeLetter, activeColor, activeShape,
    history, posScore, audScore, colScore, shpScore,
    flashPos, flashAud, flashCol, flashShp, flashCell, countdown,
    finalPayload, progress, canRespond,
    posFlashBtn, audFlashBtn, colFlashBtn, shpFlashBtn,
    startGame, stopGame, respondPos, respondAud, respondCol, respondShp,
    posPercent: posP, audPercent: audP, colPercent: colP, shpPercent: shpP,
    overallPercent,
  };
}