# gtruan.com Front-end

Built with React, TypeScript, Vite, and vanilla CSS.
Site is running (or should be) on [gtruan.com](https://gtruan.com).

Sprites were made by me on **paint.net** :smile:

## Development

Installation

```bash
yarn install
```

---------------

Running

```bash
yarn dev
```

---------------

Building

```bash
yarn build
```

## Truan Tron

Open `/truan-tron` in the dev server. Edit `src/truan-tron/monologue.ts` to change the dialogues. Each click or tap after a dialogue ends starts the next one, and the last dialogue repeats. A newline or sentence-ending punctuation followed by a space starts a new caption. Insert `<spin>` for a full turn or `<shake>` for a quick horizontal shake during a short pause.

The browser's speech worker loads the [DECtalk community WebAssembly build](https://webspeak.terminal.ink/) and synthesizes the dialogues on page load. The worker computes caption and jaw timing from the synthesized audio.
