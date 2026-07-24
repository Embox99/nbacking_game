import { GameMode } from '../hooks/useGame';

interface ResponseButtonsProps {
    onPosition: () => void;
    onAudio: () => void;
    onColor?: () => void;
    onShape?: () => void;
    disabled: boolean;
    posFlash: 'correct' | 'wrong' | null;
    audFlash: 'correct' | 'wrong' | null;
    colFlash?: 'correct' | 'wrong' | null;
    shpFlash?: 'correct' | 'wrong' | null;
    mode: GameMode;
}

type FlashState = 'correct' | 'wrong' | null | undefined;

function RespBtn({
                     onClick, disabled, flash, label, hotkey, baseColor,
                 }: {
    onClick: () => void;
    disabled: boolean;
    flash: FlashState;
    label: string;
    hotkey: string;
    baseColor: string;
}) {
    const style: React.CSSProperties = flash === 'correct'
        ? { background: '#065f46', borderColor: '#10b981', color: '#6ee7b7' }
        : flash === 'wrong'
            ? { background: '#7f1d1d', borderColor: '#ef4444', color: '#fca5a5' }
            : { borderColor: baseColor };

    // Non-color cue so correct/wrong is distinguishable without relying on hue
    const mark = flash === 'correct' ? '✓' : flash === 'wrong' ? '✗' : '';
    const ariaLabel = `${label} match, key ${hotkey}` +
        (flash === 'correct' ? ' — correct' : flash === 'wrong' ? ' — false alarm' : '');

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="btn-outline"
            style={style}
            aria-label={ariaLabel}
        >
            {mark && <span className="mr-1" aria-hidden="true">{mark}</span>}
            <span style={{ color: flash ? 'inherit' : undefined }}>{label}</span>
            <span className="text-xs ml-1.5" style={{ opacity: 0.5 }}>[{hotkey}]</span>
        </button>
    );
}

export default function ResponseButtons({
                                            onPosition, onAudio, onColor, onShape,
                                            disabled, posFlash, audFlash, colFlash, shpFlash, mode,
                                        }: ResponseButtonsProps) {
    return (
        <div className="flex gap-2 sm:gap-3 flex-wrap justify-center">
            <RespBtn onClick={onPosition} disabled={disabled} flash={posFlash} label="Position" hotkey="A" baseColor="#1e40af" />
            <RespBtn onClick={onAudio}    disabled={disabled} flash={audFlash} label="Audio"    hotkey="L" baseColor="#581c87" />
            {(mode === 'triple' || mode === 'quad') && (
                <RespBtn onClick={onColor!} disabled={disabled} flash={colFlash} label="Color" hotkey="D" baseColor="#065f46" />
            )}
            {mode === 'quad' && (
                <RespBtn onClick={onShape!} disabled={disabled} flash={shpFlash} label="Shape" hotkey="F" baseColor="#7c2d12" />
            )}
        </div>
    );
}