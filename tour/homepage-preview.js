const previewMovie = document.querySelector('.homepage-frames video');
const playback = document.querySelector('#playback');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const secondsPerPhoto = 10;

function updatePlaybackLabel() {
  playback.textContent = previewMovie.paused ? 'Play slideshow' : 'Pause slideshow';
}

function startPlayback() {
  // Browsers that block autoplay can still start playback from the Play button.
  previewMovie.play().catch(updatePlaybackLabel);
}

previewMovie.addEventListener('play', updatePlaybackLabel);
previewMovie.addEventListener('pause', updatePlaybackLabel);
playback.addEventListener('click', () => {
  if (previewMovie.paused) startPlayback();
  else previewMovie.pause();
});
document.querySelector('#advance').addEventListener('click', () => {
  const next = (Math.floor(previewMovie.currentTime / secondsPerPhoto) + 1) * secondsPerPhoto;
  previewMovie.currentTime = next >= previewMovie.duration ? 0 : next;
});
motion.addEventListener('change', () => {
  if (motion.matches) previewMovie.pause();
  else startPlayback();
});
async function loadPreview() {
  const source = previewMovie.dataset.movie;
  if (location.protocol === 'file:') {
    previewMovie.src = source;
  } else {
    // A complete local clip also supports Next on servers without byte ranges.
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error('Preview unavailable');
      previewMovie.src = URL.createObjectURL(await response.blob());
    } catch {
      previewMovie.src = source;
    }
  }
  previewMovie.addEventListener('loadedmetadata', () => {
    document.querySelector('.slide-controls').hidden = false;
    updatePlaybackLabel();
    if (!motion.matches) startPlayback();
  }, {once: true});
}
loadPreview();
