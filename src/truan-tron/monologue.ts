export const MONOLOGUE = `Pale thin lady of cold embrace

Hold me under your veil of confusion and alienation

Caress my hair, bend my body to your will

Show me my own mindscape, pushing aside every finite distraction there is to have

I no longer care for the warm life I once knew

I am left like a frigid empty shell;

Mind drained of substance

I’m fascinated by that

I am all yours`;

export const SENTENCES = MONOLOGUE.split(/\n+|(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .map((sentence) => sentence.split(/\s+/));
