export type VoicePack = 'corsica' | 'regular';

// Letters available per pack
export const PACK_LETTERS: Record<VoicePack, string[]> = {
    corsica: ['H', 'J', 'K', 'L', 'Q', 'R', 'S', 'T'],
    regular: ['C', 'H', 'K', 'L', 'Q', 'R', 'S', 'T'],
};

const cache: Record<string, AudioBuffer> = {};
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
    if (!audioCtx) audioCtx = new AudioContext();
    return audioCtx;
}

async function loadBuffer(url: string): Promise<AudioBuffer> {
    if (cache[url]) return cache[url];
    const res = await fetch(url);
    const arr = await res.arrayBuffer();
    const buf = await getCtx().decodeAudioData(arr);
    cache[url] = buf;
    return buf;
}

export function preloadPack(pack: VoicePack) {
    PACK_LETTERS[pack].forEach((letter) => {
        const url = `/audio/${pack}/${letter.toLowerCase()}.wav`;
        loadBuffer(url).catch(() => {});
    });
}

export async function playLetter(letter: string, pack: VoicePack): Promise<void> {
    const url = `/audio/${pack}/${letter.toLowerCase()}.wav`;
    try {
        const ctx = getCtx();
        // Resume context if suspended (browser autoplay policy)
        if (ctx.state === 'suspended') await ctx.resume();
        const buf = await loadBuffer(url);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start();
    } catch {
        // Fallback to speechSynthesis if file missing
        if ('speechSynthesis' in window) {
            const u = new SpeechSynthesisUtterance(letter);
            u.rate = 1.1;
            speechSynthesis.cancel();
            speechSynthesis.speak(u);
        }
    }
}