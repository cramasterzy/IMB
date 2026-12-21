// The standalone HTML and editable exports already contain the decoder.
// The hosted app only fetches it when preparing MOV files or an editable ZIP.
(() => {
  let loading;
  function loadVideoCore() {
    if (window.IMB_VIDEO_CORE) return Promise.resolve();
    if (loading) return loading;
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    status.style.cssText = 'position:fixed;bottom:62px;left:50%;transform:translateX(-50%);background:#202226;color:#fff;border-radius:8px;padding:9px 15px;font-size:12px;z-index:5000;pointer-events:none';
    status.textContent = '首次加载 MOV 解码器…';
    document.body.append(status);
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './web-video.js';
      script.onload = () => window.IMB_VIDEO_CORE ? resolve() : script.onerror();
      script.onerror = () => reject(new Error('无法加载 MOV 解码器，请检查网络后重试'));
      document.head.append(script);
    }).finally(() => {
      status.remove();
      loading = null;
    });
    return loading;
  }
  const api = window.boardAPI;
  const { prepareVideo, exportShare } = api;
  api.prepareVideo = async path => {
    if (/\.mov$/i.test(path)) await loadVideoCore();
    return prepareVideo(path);
  };
  api.exportShare = async options => {
    if (options.mode === 'editable' || options.items.some(item => /\.mov$/i.test(item.path))) {
      await loadVideoCore();
    }
    return exportShare(options);
  };
})();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
