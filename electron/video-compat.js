const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { stat, rename, rm } = require('node:fs/promises');
const path = require('node:path');
const run = promisify(execFile);
const pending = new Map();

function prepareMov(source, ffmpeg) {
  if (path.extname(source).toLowerCase() !== '.mov') return Promise.resolve(source);
  if (pending.has(source)) return pending.get(source);
  const task = (async () => {
    const target = `${source}.playback.mp4`;
    if (await stat(target).then(file => file.size > 0, () => false)) return target;
    const temporary = `${source}.converting.mp4`;
    try {
      await run(ffmpeg, ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', source,
        '-map', '0:v:0', '-map', '0:a:0?', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', temporary],
      { windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
      await rename(temporary, target);
      return target;
    } finally {
      await rm(temporary, { force: true }).catch(() => {});
    }
  })();
  pending.set(source, task);
  task.finally(() => pending.delete(source)).catch(() => {});
  return task;
}

module.exports = { prepareMov };
