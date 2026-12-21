// One conversion per worker. Terminating it also releases FFmpeg's WASM heap.
self.onmessage = async ({ data: { file, wasm } }) => {
  try {
    const core = await createFFmpegCore({ wasmBinary: wasm });
    const input = new Uint8Array(await file.arrayBuffer());
    core.FS.writeFile('source.mov', input, { canOwn: true });
    let error = '';
    core.setLogger(({ message }) => { error = message; });
    let percent = 0;
    core.setProgress(({ progress }) => {
      const next = Math.floor(progress * 100);
      if (next > percent && next < 100) self.postMessage({ percent: percent = next });
    });
    const code = core.exec('-hide_banner', '-loglevel', 'error', '-protocol_whitelist', 'file',
      '-i', 'source.mov', '-map', '0:v:0', '-map', '0:a:0?', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2',
      '-c:v', 'libx264', '-threads', '1', '-preset', 'ultrafast', '-crf', '18', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', 'preview.mp4');
    if (code !== 0) throw new Error(error || 'MOV 转换失败');
    const bytes = core.FS.readFile('preview.mp4');
    self.postMessage({ bytes }, [bytes.buffer]);
  } catch (err) {
    self.postMessage({ error: err.message || String(err) });
  }
};
