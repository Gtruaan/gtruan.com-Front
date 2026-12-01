import { defineConfig } from 'vite';
import type { ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { fileURLToPath } from 'node:url';

function cleanTruanTronPath({ middlewares }: Pick<ViteDevServer, 'middlewares'>) {
    middlewares.use((request, _response, next) => {
        if (request.url) {
            request.url = request.url.replace(/^\/truan-tron\/?(?=\?|$)/, '/truan-tron.html');
        }

        next();
    });
}

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react(), {
        name: 'truan-tron-clean-path',
        configureServer: cleanTruanTronPath,
        configurePreviewServer: cleanTruanTronPath,
    }],
    build: {
        rollupOptions: {
            input: {
                home: fileURLToPath(new URL('./index.html', import.meta.url)),
                truanTron: fileURLToPath(new URL('./truan-tron.html', import.meta.url)),
            },
        },
    },
});
