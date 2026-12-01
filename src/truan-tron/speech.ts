export const MOUTH_FRAMES_PER_SECOND = 40;

export type SpeechTrack = {
    url: string;
    words: number[][];
    mouth: Uint8Array;
};

export type SpeechResult =
    | (Omit<SpeechTrack, 'url'> & { wave: ArrayBuffer })
    | { error: true };
