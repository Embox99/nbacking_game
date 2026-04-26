interface LetterDisplayProps {
    letter: string;
    flash: 'correct' | 'wrong' | null;
}

export default function LetterDisplay({ letter, flash }: LetterDisplayProps) {
    const style: React.CSSProperties = flash === 'correct'
        ? { color: '#34d399', borderColor: '#059669', background: 'var(--bg-surface)' }
        : flash === 'wrong'
            ? { color: '#f87171', borderColor: '#b91c1c', background: 'var(--bg-surface)' }
            : { color: 'var(--text-primary)', borderColor: 'var(--border)', background: 'var(--bg-surface)' };

    return (
        <div
            className="flex items-center justify-center rounded-lg text-4xl font-medium tracking-wider transition-colors duration-100"
            style={{ width: 64, height: 64, border: '1px solid', ...style }}
        >
            {letter || '—'}
        </div>
    );
}