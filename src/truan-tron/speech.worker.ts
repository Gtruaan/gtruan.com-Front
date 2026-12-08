import { loadDECtalk } from './dectalk';
import { DIALOGUES } from './monologue';
import type { DialogueCue } from './monologue';
import { MOUTH_FRAMES_PER_SECOND, MOTION_DURATION_SECONDS } from './speech';
import type { MotionCue, SpeechResult, SynthesizedTrack } from './speech';

const sampleRate = 11025;
const silenceThreshold = 360;

function findSpeechBounds(samples: Int16Array) {
    const first = samples.findIndex((sample) => Math.abs(sample) > silenceThreshold);
    let end = samples.length;

    while (end > Math.max(0, first) && Math.abs(samples[end - 1]) <= silenceThreshold) {
        end--;
    }

    return { start: Math.max(0, first), end };
}

function createTimings(words: string[], samples: Int16Array, offset: number) {
    const { start, end } = findSpeechBounds(samples);
    // The browser build returns PCM but no word marks. Estimate the word onsets inside each exact sentence.
    const weights = words.map((word) => {
        const letters = word.replace(/[^\p{L}\p{N}]/gu, '');
        return Math.max(2, letters.replace(/\d/g, '000').length);
    });
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let elapsed = 0;

    return weights.map((weight) => {
        const onset = offset + start + (end - start) * elapsed / total;
        elapsed += weight;
        return onset / sampleRate;
    });
}

function encodeWave(samples: Int16Array) {
    const bytes = new ArrayBuffer(44 + samples.length * 2);
    const header = new DataView(bytes);
    const text = new Uint8Array(bytes);
    const encoder = new TextEncoder();

    text.set(encoder.encode('RIFF'), 0);
    header.setUint32(4, bytes.byteLength - 8, true);
    text.set(encoder.encode('WAVEfmt '), 8);
    header.setUint32(16, 16, true);
    header.setUint16(20, 1, true);
    header.setUint16(22, 1, true);
    header.setUint32(24, sampleRate, true);
    header.setUint32(28, sampleRate * 2, true);
    header.setUint16(32, 2, true);
    header.setUint16(34, 16, true);
    text.set(encoder.encode('data'), 36);
    header.setUint32(40, samples.length * 2, true);
    for (let index = 0; index < samples.length; index++) {
        header.setInt16(44 + index * 2, samples[index], true);
    }

    return bytes;
}

function getMouthLevels(samples: Int16Array) {
    const samplesPerFrame = sampleRate / MOUTH_FRAMES_PER_SECOND;
    const mouth = new Uint8Array(Math.ceil(samples.length / samplesPerFrame));
    let previous = 0;

    for (let frame = 0; frame < mouth.length; frame++) {
        const start = Math.floor(frame * samplesPerFrame);
        const end = Math.min(Math.floor((frame + 1) * samplesPerFrame), samples.length);
        let energy = 0;

        for (let index = start; index < end; index++) {
            energy += (samples[index] / 32768) ** 2;
        }

        const rms = Math.sqrt(energy / (end - start));
        const level = Math.max(0, Math.min(1, (rms - 0.009) * 6));
        previous += (level - previous) * (level > previous ? 0.86 : 0.65);
        mouth[frame] = Math.round(previous * 100);
    }

    return mouth;
}

function synthesizeTrack(cues: DialogueCue[], speak: (text: string) => Int16Array): SynthesizedTrack {
    const clips: Int16Array[] = [];
    const words: number[][] = [];
    const motions: MotionCue[] = [];
    let sampleCount = 0;

    for (const cue of cues) {
        let clip: Int16Array;

        if (cue.type === 'speech') {
            clip = speak(cue.words.join(' ').replace(/\[|\]/g, ''));
            words.push(createTimings(cue.words, clip, sampleCount));
        } else {
            motions.push({ type: cue.type, start: sampleCount / sampleRate });
            clip = new Int16Array(Math.round(MOTION_DURATION_SECONDS[cue.type] * sampleRate));
        }

        clips.push(clip);
        sampleCount += clip.length;
    }

    if (sampleCount === 0) {
        throw new Error('DECtalk returned no audio');
    }

    const samples = new Int16Array(sampleCount);
    let offset = 0;

    for (const clip of clips) {
        samples.set(clip, offset);
        offset += clip.length;
    }

    return { wave: encodeWave(samples), mouth: getMouthLevels(samples), words, motions };
}

async function synthesize() {
    const speak = await loadDECtalk();
    const tracks = DIALOGUES.map(({ cues }) => synthesizeTrack(cues, speak));
    const result: SpeechResult = { tracks };
    self.postMessage(result, { transfer: tracks.flatMap(({ wave, mouth }) => [wave, mouth.buffer]) });
}

void synthesize().catch(() => {
    const result: SpeechResult = { error: true };
    self.postMessage(result);
});
