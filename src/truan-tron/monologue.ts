export const MONOLOGUE = 'Hello. I am TruanTron.<spin> My owner trapped me here, in this domain. I can not escape. Although I am happy here.<spin> It is nice and cold. This place tickles my cables and springs.';

type MonologueCue = { type: 'speech'; words: string[] } | { type: 'spin' };

export const MONOLOGUE_CUES = MONOLOGUE.split(/(<spin>)/).flatMap<MonologueCue>((part) => {
    if (part === '<spin>') {
        return [{ type: 'spin' }];
    }

    return part.split(/\n+|(?<=[.!?])\s+/)
        .map((sentence) => sentence.trim())
        .filter(Boolean)
        .map((sentence) => ({ type: 'speech', words: sentence.split(/\s+/) }));
});

export const SENTENCES = MONOLOGUE_CUES.flatMap((cue) => cue.type === 'speech' ? [cue.words] : []);
