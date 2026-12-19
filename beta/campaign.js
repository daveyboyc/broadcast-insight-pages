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
  if (!rail || !track || !controls) return;

  const originals = [...track.children];
  for (const el of track.querySelectorAll('img, a')) el.draggable = false;

  const clones = originals.map(item => {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.dataset.clone = 'true';
    for (const el of clone.querySelectorAll('img, a')) el.draggable = false;
    for (const link of clone.querySelectorAll('a')) link.tabIndex = -1;
    track.appendChild(clone);
    return clone;
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = reducedMotion.matches;
  let hovered = false;
  let focused = false;
  let pointerDown = false;
  let dragging = false;
  let suppressClick = false;
  let activePointerId = null;
  let touching = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let floatScroll = 0;
  let lastTime = 0;

  function loopSpan() {
    return clones.length ? clones[0].offsetLeft - originals[0].offsetLeft : 0;
  }

  function canLoop() {
    return clones.length > 0 && rail.scrollWidth > rail.clientWidth + 4;
  }

  function updateControls() {
    const overflows = canLoop();
    controls.hidden = !overflows;
    toggle.hidden = !overflows;
    toggle.textContent = userPaused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-pressed', String(userPaused));
  }

  for (const arrow of section.querySelectorAll('.rail-btn')) {
    arrow.addEventListener('click', () => {
      const dir = Number(arrow.dataset.dir);
      const card = originals[0];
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
    pointerDown = true;
    dragging = false;
    suppressClick = false;
    activePointerId = e.pointerId;
    dragStartX = e.clientX;
    dragStartScroll = rail.scrollLeft;
  });
  rail.addEventListener('pointermove', e => {
    if (!pointerDown || e.pointerId !== activePointerId) return;
    const dx = e.clientX - dragStartX;
    if (!dragging && Math.abs(dx) > 6) {
      dragging = true;
      suppressClick = true;
      rail.classList.add('is-dragging');
      rail.setPointerCapture(e.pointerId);
    }
    if (!dragging) return;
    rail.scrollLeft = dragStartScroll - dx;
    floatScroll = rail.scrollLeft;
  });
  function stopDrag(e) {
    if (!pointerDown || e.pointerId !== activePointerId) return;
    pointerDown = false;
    activePointerId = null;
    if (dragging) {
      dragging = false;
      rail.classList.remove('is-dragging');
      if (rail.hasPointerCapture(e.pointerId)) rail.releasePointerCapture(e.pointerId);
      floatScroll = rail.scrollLeft;
      setTimeout(() => { suppressClick = false; }, 0);
    }
  }
  rail.addEventListener('pointerup', stopDrag);
  rail.addEventListener('pointercancel', stopDrag);
  rail.addEventListener('click', e => {
    if (!suppressClick) return;
    e.preventDefault();
    e.stopPropagation();
    suppressClick = false;
  }, true);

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
    if (lastTime && !userPaused && !hovered && !focused && !pointerDown && !dragging && !touching && canLoop()) {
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

  updateControls();
  requestAnimationFrame(tick);
})();
