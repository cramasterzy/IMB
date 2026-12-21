import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const dest = new URL('../build/web-video.js', import.meta.url);
await mkdir(new URL('../build/', import.meta.url), { recursive: true });
const core = await readFile(require.resolve('@ffmpeg/core'), 'utf8');
const worker = await readFile(new URL('../web/video-worker.js', import.meta.url), 'utf8');
const wasm = gzipSync(await readFile(require.resolve('@ffmpeg/core/wasm')), { level: 9 });
const license = await readFile(new URL('../web/FFmpeg-GPL.txt', import.meta.url), 'utf8');
const payload = { worker: core + '\n' + worker, wasm: wasm.toString('base64'),
  notice: '@ffmpeg/core 0.12.10, GPL-2.0-or-later, https://github.com/ffmpegwasm/ffmpeg.wasm\n' + license };
await writeFile(dest, `window.IMB_VIDEO_CORE=${JSON.stringify(payload)};`);
console.log('Built offline video decoder:', fileURLToPath(dest));
