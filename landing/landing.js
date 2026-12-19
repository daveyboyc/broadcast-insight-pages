/* Broadcast Insight landing page behaviour.
   1. The "original site" window: a same-origin iframe of the restored 2018 site, drawn at its real
      1280px desktop width and scaled to fit, with back / reload / page tabs and an expand mode.
   2. The showreel: a poster with one play button; the 19 MB video only loads once asked for. */
(function () {
  'use strict';

  // ---------- 1. Original-site window ----------
  var browser = document.querySelector('[data-browser]');
  if (browser) {
    var SITE_BASE = 'versions/20181121172729/'; // relative to the homepage at the site root
    var DESKTOP_WIDTH = 1280; // width the 2018 site was designed for
    var frame = browser.querySelector('[data-frame]');
    var viewport = browser.querySelector('[data-viewport]');
    var urlLabel = browser.querySelector('[data-url]');
    var backBtn = browser.querySelector('[data-back]');
    var reloadBtn = browser.querySelector('[data-reload]');
    var expandBtn = browser.querySelector('[data-expand]');
    var expandLabel = browser.querySelector('[data-expand-label]');
    var expandIcon = browser.querySelector('[data-expand-icon]');
    var backdrop = document.querySelector('[data-backdrop]');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-page]'));

    // Narrower than 1280px: lay the iframe out at 1280px and scale it down to fit.
    // Wider (e.g. expanded on a big screen): no scaling, the iframe simply takes the full width.
    // Either way its height is stretched so the scaled page exactly fills the viewport.
    var fit = function () {
      var w = viewport.clientWidth;
      var scale = Math.min(1, w / DESKTOP_WIDTH);
      frame.style.width = Math.max(w, DESKTOP_WIDTH) + 'px';
      frame.style.transform = 'scale(' + scale + ')';
      frame.style.height = (viewport.clientHeight / scale) + 'px';
    };
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(viewport);
    else window.addEventListener('resize', fit);
    fit();

    // Our own record of pages visited inside the window. Back is done by loading the previous
    // page directly (location.replace) rather than history.back(), because the iframe shares
    // the browser's history with this page and history.back() could step the outer page instead.
    var visited = [];
    var goingBack = false;

    var currentFile = function () {
      try {
        var path = frame.contentWindow.location.pathname;
        return path.slice(path.lastIndexOf('/') + 1) || 'index.html';
      } catch (e) { return null; } // a page outside this site (not expected): leave the label alone
    };

    frame.addEventListener('load', function () {
      var file = currentFile();
      if (!file) return;
      var href = frame.contentWindow.location.href;
      if (goingBack) { goingBack = false; }
      else if (visited[visited.length - 1] !== href) { visited.push(href); }
      backBtn.disabled = visited.length < 2;
      urlLabel.textContent = 'broadcastinsight.com' + (file === 'index.html' ? '' : '/' + file.replace(/\.html$/, ''));
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.page === file)); });
    });

    backBtn.addEventListener('click', function () {
      if (visited.length < 2) return;
      visited.pop();
      goingBack = true;
      frame.contentWindow.location.replace(visited[visited.length - 1]);
    });

    reloadBtn.addEventListener('click', function () {
      try { frame.contentWindow.location.reload(); } catch (e) { frame.src = frame.src; }
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        if (currentFile() === tab.dataset.page) { frame.contentWindow.scrollTo(0, 0); return; }
        frame.contentWindow.location.href = new URL(SITE_BASE + tab.dataset.page, location.href).href;
      });
    });

    // Expand lifts the window above a dimmed backdrop; Close, the backdrop or Escape put it back.
    var setExpanded = function (on) {
      browser.classList.toggle('is-expanded', on);
      document.body.classList.toggle('has-expanded', on);
      backdrop.hidden = !on;
      expandBtn.setAttribute('aria-pressed', String(on));
      expandLabel.textContent = on ? 'Close' : 'Expand';
      expandIcon.setAttribute('d', on ? 'M4 4l8 8M12 4l-8 8' : 'M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9');
      expandBtn.focus();
      fit();
    };
    expandBtn.addEventListener('click', function () { setExpanded(!browser.classList.contains('is-expanded')); });
    backdrop.addEventListener('click', function () { setExpanded(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && browser.classList.contains('is-expanded')) setExpanded(false);
    });
  }

  // ---------- 2. Showreel ----------
  var reel = document.querySelector('[data-reel]');
  var reelPlay = document.querySelector('[data-reel-play]');
  if (reel && reelPlay) {
    var markPlaying = function () { reel.parentElement.classList.add('is-playing'); };
    reelPlay.addEventListener('click', function () {
      markPlaying();
      var p = reel.play();
      if (p && p.catch) p.catch(function () { /* playback blocked: native controls remain */ });
      reel.focus();
    });
    reel.addEventListener('play', markPlaying);
  }
})();
