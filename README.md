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

Open `/truan-tron` in the dev server. Edit `src/truan-tron/monologue.ts` to change the script. A newline or sentence-ending punctuation followed by a space starts a new caption. Insert `<spin>` to turn the head once during a short pause.

The browser's speech worker loads the [DECtalk community WebAssembly build](https://webspeak.terminal.ink/) and synthesizes the monologue on page load. The worker computes caption and jaw timing from the synthesized audio.
