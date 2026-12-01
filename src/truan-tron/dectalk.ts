// The DECtalk community's public DECtalkMini browser build, linked by dectalk/dectalk.
const engineUrl = 'https://webspeak.terminal.ink/DECtalkMini.wasm';
const engineIntegrity = 'sha384-/X/yLBTb1ZQDvquv0ToDyGGer3gcQr1FfKmPUBv1OzH0By1fGfjb2z0r3YaRm/S0';
const wasmPageSize = 65536;
const badFileDescriptor = 8;

type DECtalkExports = {
    memory: WebAssembly.Memory;
    emscripten_stack_init(): void;
    __wasm_call_ctors(): void;
    tts_init(): number;
    tts_speak(textPointer: number, format: number): number;
    tts_get_buffer(): number;
    tts_get_buffer_length(): number;
    malloc(bytes: number): number;
    free(pointer: number): void;
};

export async function loadDECtalk() {
    const response = await fetch(engineUrl, {
        integrity: engineIntegrity,
        signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
        throw new Error('DECtalk download failed');
    }

    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {
        env: {
            // This build retains the PCM buffer in Wasm. No streaming callback is needed.
            js_audio_callback: () => {},
            __syscall_openat: () => -44, // No filesystem.
            __syscall_fcntl64: () => -badFileDescriptor,
            __syscall_ioctl: () => -59, // No terminal.
            _abort_js: () => {
                throw new Error('DECtalk aborted');
            },
            emscripten_resize_heap: (bytes: number) => {
                try {
                    memory.grow(Math.ceil((bytes - memory.buffer.byteLength) / wasmPageSize));
                    return 1;
                } catch {
                    return 0;
                }
            },
        },
        wasi_snapshot_preview1: {
            fd_close: () => badFileDescriptor,
            fd_read: () => badFileDescriptor,
            fd_seek: () => 70, // A non-seekable stream.
            fd_write: (_descriptor: number, vectors: number, count: number, written: number) => {
                // Accept the engine's diagnostic writes without requiring a console device.
                const view = new DataView(memory.buffer);
                let length = 0;

                for (let index = 0; index < count; index++) {
                    length += view.getUint32(vectors + index * 8 + 4, true);
                }

                view.setUint32(written, length, true);
                return 0;
            },
        },
    });
    const engine = instance.exports as unknown as DECtalkExports;
    const { memory } = engine;
    engine.emscripten_stack_init();
    engine.__wasm_call_ctors();

    if (engine.tts_init() !== 0) {
        throw new Error('DECtalk initialization failed');
    }

    const encoder = new TextEncoder();

    return (text: string) => {
        const spokenText = text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[‘’]/g, '\'');
        const input = encoder.encode(`[:np :rate 155] ${spokenText}\0`);
        const pointer = engine.malloc(input.length);

        if (!pointer) {
            throw new Error('DECtalk could not allocate the input buffer');
        }

        try {
            new Uint8Array(memory.buffer, pointer, input.length).set(input);

            if (engine.tts_speak(pointer, 1) !== 0) {
                throw new Error('DECtalk synthesis failed');
            }

            return new Int16Array(memory.buffer, engine.tts_get_buffer(), engine.tts_get_buffer_length()).slice();
        } finally {
            engine.free(pointer);
        }
    };
}
