export const MOUTH_FRAMES_PER_SECOND = 40;
export const SPIN_DURATION_SECONDS = 0.48;

export type SpeechTrack = {
    url: string;
    words: number[][];
    mouth: Uint8Array;
    spins: number[];
};

export type SpeechResult =
    | (Omit<SpeechTrack, 'url'> & { wave: ArrayBuffer })
    | { error: true };
