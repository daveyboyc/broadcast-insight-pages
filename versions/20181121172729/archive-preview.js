// The archived theme cycled the three background images every ten seconds.
const slider = document.querySelector('.fadein-slider');
if (slider && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const slides = slider.querySelectorAll('.slide-item');
  if (slides.length > 1) {
    let current = 0;
    slides[current].classList.add('current');
    slider.classList.add('playing');
    window.setInterval(() => {
      slides[current].classList.remove('current');
      current = (current + 1) % slides.length;
      slides[current].classList.add('current');
    }, 10000);
  }
}

const toggle = document.querySelector('button.navbar-toggle');
const menu = document.querySelector('.bs-navbar-collapse');
if (toggle && menu) {
  function setExpanded(expanded) {
    menu.classList.toggle('in', expanded);
    toggle.classList.toggle('collapsed', !expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
  }
  toggle.addEventListener('click', () => setExpanded(!menu.classList.contains('in')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('in')) {
      setExpanded(false);
      toggle.focus();
    }
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a[href]')) setExpanded(false);
  });
}
