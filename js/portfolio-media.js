'use strict';
// Native playback remains available even if JavaScript is disabled.
const zoneVideo = document.getElementById('zone-video');
if (zoneVideo) {
  const status = document.getElementById('zone-error');
  const retry = document.querySelector('[data-zone-retry]');
  const clearError = () => {
    zoneVideo.hidden = false;
    status.hidden = true;
    status.textContent = '';
    retry.hidden = true;
  };
  const showError = () => {
    zoneVideo.hidden = true;
    status.hidden = false;
    status.textContent = '映像を読み込めませんでした。通信環境を確認して再読み込みしてください。';
    retry.hidden = false;
  };
  // Keep seeking usable when the video itself, rather than its timeline, has focus.
  document.addEventListener('keydown', (event) => {
    if (document.activeElement !== zoneVideo) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || !Number.isFinite(zoneVideo.duration)) return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 5 : -5;
    zoneVideo.currentTime = Math.max(0, Math.min(zoneVideo.duration, zoneVideo.currentTime + step));
  }, { capture: true });
  zoneVideo.addEventListener('error', showError);
  zoneVideo.addEventListener('loadedmetadata', clearError);
  retry.addEventListener('click', () => {
    clearError();
    zoneVideo.load();
    zoneVideo.focus();
  });
  // Handle failures that happened before this deferred script was evaluated.
  if (zoneVideo.error) showError();
}
