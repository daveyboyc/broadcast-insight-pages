(() => {
  const demo = document.querySelector('#report');
  const alerts = demo.querySelectorAll('.alert');
  const choices = demo.querySelectorAll('.select-clip');
  const players = [...document.querySelectorAll('video')];
  for (const video of players) {
    video.addEventListener('play', () => {
      for (const other of players) if (other !== video && !other.paused) other.pause();
    });
  }
  function play(clip, start) {
    clip.currentTime = start;
    clip.play().catch(() => { if (!clip.closest('[hidden]')) clip.focus(); });
    const rect = clip.getBoundingClientRect();
    if (rect.bottom > window.innerHeight || rect.top < 0) {
      clip.scrollIntoView({block:'center', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  }
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const active = document.getElementById(choice.getAttribute('aria-controls'));
      for (const option of choices) option.setAttribute('aria-pressed', String(choice === option));
      for (const panel of alerts) {
        if (panel !== active) panel.querySelector('video').pause();
        panel.hidden = panel !== active;
      }
      play(active.querySelector('video'), 0);
    });
  }
  for (const button of demo.querySelectorAll('.jump')) {
    button.addEventListener('click', () => play(button.closest('.alert').querySelector('video'), Number(button.dataset.start)));
  }
})();

(() => {
  const reel = document.querySelector('.film video');
  const watch = document.querySelector('.watch');
  watch.hidden = false;
  watch.addEventListener('click', () => {
    reel.play().then(() => reel.focus({preventScroll: true})).catch(() => reel.focus());
  });
  reel.addEventListener('play', () => { watch.hidden = true; });
  reel.addEventListener('ended', () => {
    watch.textContent = 'Replay showreel';
    watch.hidden = false;
  });
})();
