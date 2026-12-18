(() => {
  const demo = document.querySelector('#report');
  if (!demo) return;
  const alerts = demo.querySelectorAll('.alert');
  const choices = demo.querySelectorAll('.select-clip');
  const players = [...document.querySelectorAll('video')];
  for (const video of players) {
    if (video.closest('.homepage-frames')) continue;
    video.addEventListener('play', () => {
      for (const other of players) if (other !== video && !other.paused) other.pause();
    });
  }
  function play(clip, start) {
    clip._seekAbort?.abort();
    const seek = () => {
      if (clip.duration && start < clip.duration) clip.currentTime = start;
      else if (start === 0) clip.currentTime = 0;
    };
    if (clip.readyState >= 1) {
      seek();
    } else {
      const ac = new AbortController();
      clip._seekAbort = ac;
      clip.addEventListener('loadedmetadata', () => {
        seek();
        ac.abort();
      }, {signal: ac.signal});
    }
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
  if (!reel || !watch) return;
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

(() => {
  const section = document.querySelector('#clients');
  if (!section) return;
  const rail = section.querySelector('.marks-rail');
  const track = section.querySelector('.marks-track');
  const controls = section.querySelector('.rail-controls');
  const toggle = section.querySelector('.rail-toggle');
  const filterButtons = [...section.querySelectorAll('.filter-btn')];
  if (!rail || !track || !controls) return;

  const originals = [...track.children];
  for (const img of track.querySelectorAll('img')) img.draggable = false;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeFilter = 'all';
  let clones = [];
  let userPaused = reducedMotion.matches;
  let hovered = false;
  let focused = false;
  let dragging = false;
  let touching = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let floatScroll = 0;
  let lastTime = 0;

  function clearClones() {
    for (const c of clones) c.remove();
    clones = [];
  }

  function ensureClones() {
    if (clones.length || activeFilter !== 'all') return;
    clones = originals.map(item => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.dataset.clone = 'true';
      for (const img of clone.querySelectorAll('img')) img.draggable = false;
      track.appendChild(clone);
      return clone;
    });
  }

  function loopSpan() {
    if (!clones.length) return 0;
    return clones[0].offsetLeft - originals[0].offsetLeft;
  }

  function canLoop() {
    return activeFilter === 'all' && clones.length > 0 && rail.scrollWidth > rail.clientWidth + 4;
  }

  function updateControls() {
    const overflows = rail.scrollWidth > rail.clientWidth + 4;
    controls.hidden = !overflows;
    const loopable = canLoop();
    toggle.hidden = !loopable;
    toggle.textContent = userPaused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-pressed', String(userPaused));
  }

  function applyFilter(filter) {
    activeFilter = filter;
    for (const btn of filterButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
    }
    clearClones();
    for (const item of originals) {
      item.hidden = filter !== 'all' && item.dataset.group !== filter;
    }
    if (filter === 'all') ensureClones();
    rail.scrollLeft = 0;
    floatScroll = 0;
    updateControls();
  }

  for (const btn of filterButtons) {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  }

  for (const arrow of section.querySelectorAll('.rail-btn')) {
    arrow.addEventListener('click', () => {
      const dir = Number(arrow.dataset.dir);
      const card = originals.find(el => !el.hidden);
      const step = (card ? card.offsetWidth + 14 : 232) * 2;
      if (canLoop()) {
        userPaused = true;
        updateControls();
        const span = loopSpan();
        if (dir < 0 && rail.scrollLeft < step && span > 0) {
          rail.scrollLeft = rail.scrollLeft + span - 1;
          floatScroll = rail.scrollLeft;
        }
      }
      rail.scrollBy({left: dir * step, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    });
  }

  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    floatScroll = rail.scrollLeft;
    lastTime = 0;
    updateControls();
  });

  rail.addEventListener('pointerenter', () => { hovered = true; });
  rail.addEventListener('pointerleave', () => { hovered = false; });
  rail.addEventListener('focusin', () => { focused = true; });
  rail.addEventListener('focusout', () => { focused = false; });
  rail.addEventListener('touchstart', () => { touching = true; }, {passive: true});
  rail.addEventListener('touchend', () => { touching = false; floatScroll = rail.scrollLeft; }, {passive: true});

  rail.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartScroll = rail.scrollLeft;
    rail.classList.add('is-dragging');
    rail.setPointerCapture(e.pointerId);
  });
  rail.addEventListener('pointermove', e => {
    if (!dragging) return;
    rail.scrollLeft = dragStartScroll - (e.clientX - dragStartX);
    floatScroll = rail.scrollLeft;
  });
  function stopDrag(e) {
    if (!dragging) return;
    dragging = false;
    rail.classList.remove('is-dragging');
    if (rail.hasPointerCapture(e.pointerId)) rail.releasePointerCapture(e.pointerId);
    floatScroll = rail.scrollLeft;
  }
  rail.addEventListener('pointerup', stopDrag);
  rail.addEventListener('pointercancel', stopDrag);

  rail.addEventListener('scroll', () => {
    if (!canLoop()) return;
    const span = loopSpan();
    if (span <= 0) return;
    if (rail.scrollLeft >= span + 1) {
      rail.scrollLeft -= span;
      floatScroll = rail.scrollLeft;
    }
  }, {passive: true});

  reducedMotion.addEventListener('change', () => {
    userPaused = reducedMotion.matches;
    updateControls();
  });

  window.addEventListener('resize', updateControls);

  function tick(now) {
    if (lastTime && !userPaused && !hovered && !focused && !dragging && !touching && canLoop()) {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      if (Math.abs(rail.scrollLeft - floatScroll) > 4) floatScroll = rail.scrollLeft;
      floatScroll += 38 * dt;
      const span = loopSpan();
      if (span > 0 && floatScroll >= span) floatScroll -= span;
      rail.scrollLeft = floatScroll;
    }
    lastTime = now;
    requestAnimationFrame(tick);
  }

  applyFilter('all');
  requestAnimationFrame(tick);
})();
