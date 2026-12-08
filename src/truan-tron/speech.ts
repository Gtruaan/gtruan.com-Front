export const MOUTH_FRAMES_PER_SECOND = 40;
export const MOTION_DURATION_SECONDS = { spin: 0.48, shake: 0.4 } as const;

export type Motion = keyof typeof MOTION_DURATION_SECONDS;
export type MotionCue = { type: Motion; start: number };

export type SpeechTrack = {
    url: string;
    words: number[][];
    mouth: Uint8Array;
    motions: MotionCue[];
};

export type SynthesizedTrack = Omit<SpeechTrack, 'url'> & { wave: ArrayBuffer };
export type SpeechResult = { tracks: SynthesizedTrack[] } | { error: true };
