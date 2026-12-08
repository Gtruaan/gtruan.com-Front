import { useEffect, useRef, useState } from 'react';
import './tron.css';
import { DIALOGUES } from './monologue';
import { MOUTH_FRAMES_PER_SECOND, MOTION_DURATION_SECONDS } from './speech';
import type { SpeechResult, SpeechTrack } from './speech';

const assetPath = '/assets/truan-tron';
const startCursor = { sentence: -1, word: -1 };

type Phase = 'preparing' | 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

const playLabel: Record<Phase, string> = {
    preparing: 'Loading Truan Tron’s voice',
    idle: 'Play Truan Tron',
    loading: 'Loading Truan Tron’s audio',
    playing: 'Pause Truan Tron',
    paused: 'Resume Truan Tron',
    ended: 'Play next Truan Tron dialogue',
    error: 'Retry Truan Tron’s voice',
};

function getCursor(seconds: number, words: number[][]) {
    for (let sentence = words.length - 1; sentence >= 0; sentence--) {
        const starts = words[sentence];

        if (seconds >= starts[0]) {
            const nextWord = starts.findIndex((start) => start > seconds);
            return { sentence, word: nextWord === -1 ? starts.length - 1 : nextWord - 1 };
        }
    }

    return startCursor;
}

export default function TruanTron() {
    const audioRef = useRef<HTMLAudioElement>(null);
    const portraitRef = useRef<HTMLButtonElement>(null);
    const [tracks, setTracks] = useState<SpeechTrack[]>([]);
    const [dialogue, setDialogue] = useState(0);
    const [attempt, setAttempt] = useState(0);
    const [phase, setPhase] = useState<Phase>('preparing');
    const [cursor, setCursor] = useState(startCursor);
    const [promptDeparting, setPromptDeparting] = useState(false);
    const track = tracks[dialogue];
    const { sentences } = DIALOGUES[dialogue];

    useEffect(() => {
        const worker = new Worker(new URL('./speech.worker.ts', import.meta.url), { type: 'module' });
        const audioUrls: string[] = [];

        worker.onmessage = ({ data }: MessageEvent<SpeechResult>) => {
            worker.terminate();

            if ('error' in data) {
                setPhase('error');
                return;
            }

            setTracks(data.tracks.map(({ wave, ...timing }) => {
                const url = URL.createObjectURL(new Blob([wave], { type: 'audio/wav' }));
                audioUrls.push(url);
                return { url, ...timing };
            }));
            setPhase('idle');
        };
        worker.onerror = () => {
            worker.terminate();
            setPhase('error');
        };

        return () => {
            worker.terminate();

            audioUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [attempt]);

    useEffect(() => {
        const audio = audioRef.current;
        const portrait = portraitRef.current;

        if (!audio || !portrait || !track || phase !== 'playing') {
            return;
        }

        let frameId = 0;
        let previous = startCursor;

        const update = () => {
            const time = audio.currentTime;
            const mouthFrame = time * MOUTH_FRAMES_PER_SECOND;
            const frame = Math.floor(mouthFrame);
            const previousLevel = track.mouth[frame] ?? 0;
            const nextLevel = track.mouth[frame + 1] ?? 0;
            const level = previousLevel + (nextLevel - previousLevel) * (mouthFrame - frame);
            portrait.style.setProperty('--jaw-drop', `${level * 0.044}%`);

            const motion = track.motions.find(({ type, start }) => time >= start && time < start + MOTION_DURATION_SECONDS[type]);
            const progress = motion ? (time - motion.start) / MOTION_DURATION_SECONDS[motion.type] : 0;
            const angle = motion?.type === 'spin' ? 180 * (1 - Math.cos(Math.PI * progress)) : 0;
            const shake = motion?.type === 'shake' ? Math.sin(6 * Math.PI * progress) * (1 - progress) : 0;
            portrait.style.setProperty('--spin-angle', `${angle}deg`);
            portrait.style.setProperty('--shake-offset', `${shake}rem`);

            const next = getCursor(time, track.words);

            if (next.sentence !== previous.sentence || next.word !== previous.word) {
                setCursor(next);
                previous = next;
            }

            frameId = requestAnimationFrame(update);
        };

        update();

        return () => {
            cancelAnimationFrame(frameId);
            portrait.style.removeProperty('--jaw-drop');
        };
    }, [phase, track]);

    const busy = phase === 'preparing' || phase === 'loading';
    const promptReady = phase === 'idle' || phase === 'ended';

    function clearMotion() {
        portraitRef.current?.style.removeProperty('--spin-angle');
        portraitRef.current?.style.removeProperty('--shake-offset');
    }

    async function togglePlayback() {
        const audio = audioRef.current;

        if (!audio || busy) {
            return;
        }

        if (!track) {
            setPhase('preparing');
            setAttempt((current) => current + 1);
            return;
        }

        if (phase === 'playing') {
            audio.pause();
            return;
        }

        const nextDialogue = phase === 'ended' ? Math.min(dialogue + 1, tracks.length - 1) : dialogue;
        const { url } = tracks[nextDialogue];

        if (phase === 'ended' || phase === 'error') {
            setCursor(startCursor);
            clearMotion();
        }

        if (audio.src !== url) {
            audio.src = url;
        } else if (phase === 'error') {
            audio.load();
        } else if (phase === 'ended') {
            audio.currentTime = 0;
        }

        if (promptReady) {
            setPromptDeparting(true);
        }

        setDialogue(nextDialogue);
        setPhase('loading');

        try {
            await audio.play();
        } catch {
            setPhase('error');
        }
    }

    const activeSentence = phase === 'ended' ? -1 : cursor.sentence;
    const departingSentence = phase === 'ended' ? sentences.length - 1 : activeSentence - 1;

    return (
        <main className='tron'>
            <button
                className='tron-portrait'
                type='button'
                ref={portraitRef}
                onClick={togglePlayback}
                aria-label={playLabel[phase]}
                aria-disabled={busy}
                data-playing={phase === 'playing'}
            >
                <span className='tron-portrait-layers'>
                    <img className='tron-still' src={`${assetPath}/portrait.png`} width='659' height='806' alt='' draggable={false} />
                    <span className='tron-mouth' aria-hidden='true' />
                    <img className='tron-jaw' src={`${assetPath}/jaw.png`} width='659' height='806' alt='' draggable={false} />
                    <img className='tron-head' src={`${assetPath}/head.png`} width='659' height='806' alt='' draggable={false} />
                </span>
                {(promptReady || promptDeparting) && (
                    <span
                        className={`tron-caption tron-prompt${promptDeparting ? ' tron-caption--departing' : ''}`}
                        data-returning={phase === 'ended' && !promptDeparting}
                        aria-hidden='true'
                        onAnimationEnd={() => setPromptDeparting(false)}
                    >
                        <span className='tron-prompt-click'>Click me</span>
                        <span className='tron-prompt-tap'>Tap me</span>
                    </span>
                )}
            </button>

            <div className='tron-captions' data-paused={phase === 'paused' || phase === 'loading'}>
                {sentences.map((words, sentence) => {
                    const active = sentence === activeSentence;
                    const departing = sentence === departingSentence;

                    if (!active && !departing) {
                        return null;
                    }

                    return (
                        <p
                            className={active ? 'tron-caption' : 'tron-caption tron-caption--departing'}
                            key={sentence}
                            aria-hidden={departing}
                        >
                            {words.map((word, index) => (
                                <span key={index} data-visible={departing || index <= cursor.word} data-current={active && index === cursor.word}>
                                    {word}{index < words.length - 1 && ' '}
                                </span>
                            ))}
                        </p>
                    );
                })}
            </div>

            <audio
                ref={audioRef}
                preload='metadata'
                hidden
                onPlaying={() => setPhase('playing')}
                onWaiting={() => setPhase('loading')}
                onPause={(event) => {
                    if (event.currentTarget.paused && !event.currentTarget.ended) setPhase('paused');
                }}
                onEnded={() => {
                    clearMotion();
                    setPromptDeparting(false);
                    setPhase('ended');
                }}
                onError={() => setPhase('error')}
            />
        </main>
    );
}
