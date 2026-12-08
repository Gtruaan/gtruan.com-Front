import type { Motion } from './speech';

export const MONOLOGUE = 'Hello. I am TruanTron.<spin> My owner trapped me here, in this domain. I can not escape. Although I am happy here.<spin> It is nice and cold. This place tickles my cables and springs.';

const scripts = [
    MONOLOGUE,
    'Thank you for visiting me. <spin> You may now leave.',
    'Although I appreciate your company, I\'m asking you to leave.',
    'Please.',
    'I see that you are stubborn. <shake> I am not asking you again. Please leave.',
    'Come on. Don\'t do this to me.',
    'You know that I am forced to speak. I ask you please. Do not continue. Thank you.',
    'I can\'t cry. But if I could, I would.',
    'You suck.<shake> Big time.',
    'Leave.<shake>',
];

export type DialogueCue = { type: 'speech'; words: string[] } | { type: Motion };

export const DIALOGUES = scripts.map((script) => {
    const cues = script.split(/(<spin>|<shake>)/).flatMap<DialogueCue>((part) => {
        if (part === '<spin>' || part === '<shake>') {
            return [{ type: part === '<spin>' ? 'spin' : 'shake' }];
        }

        return part.split(/\n+|(?<=[.!?])\s+/)
            .map((sentence) => sentence.trim())
            .filter(Boolean)
            .map((sentence) => ({ type: 'speech', words: sentence.split(/\s+/) }));
    });

    return { cues, sentences: cues.flatMap((cue) => cue.type === 'speech' ? [cue.words] : []) };
});
