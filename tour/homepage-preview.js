// Follow the ten-second interval of the archived Zerif homepage slideshow.
const photos = document.querySelectorAll('.homepage-frames img');
const playback = document.querySelector('#playback');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let timer;

function advancePhoto() {
  document.querySelector('.homepage-frames .previous')?.classList.remove('previous');
  photos[current].classList.replace('showing', 'previous');
  photos[current].setAttribute('aria-hidden', 'true');
  current = (current + 1) % photos.length;
  photos[current].classList.add('showing');
  photos[current].removeAttribute('aria-hidden');
}

function play(enabled) {
  window.clearInterval(timer);
  timer = enabled ? window.setInterval(advancePhoto, 10000) : undefined;
  playback.textContent = enabled ? 'Pause slideshow' : 'Play slideshow';
}

playback.addEventListener('click', () => play(timer === undefined));
document.querySelector('#advance').addEventListener('click', () => {
  advancePhoto();
  if (timer !== undefined) play(true);
});
motion.addEventListener('change', () => play(!motion.matches));
document.querySelector('.slide-controls').hidden = false;
play(!motion.matches);
