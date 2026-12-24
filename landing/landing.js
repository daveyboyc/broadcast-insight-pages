/* Broadcast Insight landing page behaviour.
   1. The "original site" window: a same-origin iframe of the restored 2018 site, drawn at its real
      1280px desktop width and scaled to fit, with back / reload / page tabs and an expand mode.
   2. The showreel: a poster with one play button; the 19 MB video only loads once asked for.
   3. The coverage page: pick a broadcast to see its page with the playable clip.
   4. Client logos: one continuously moving line, with a pause button. */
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

  // ---------- 3. Coverage page ----------
  // Figures, times and transcripts come from the February 2013 Paddy Power monitoring report
  // (report rows 186, 102 and 459); "start" is where the quoted passage begins in each clip.
  var STATIONS = {
    wqad: { where: 'WQAD · ABC · Davenport, IA', programme: 'ABC World News With Diane Sawyer',
            date: '12 February 2013', time: '17:41:26', viewers: '30,522', length: '00:34', start: 3.7,
            transcript: '… taking bets. cardinal marc ouellet who would be the first north american pope. >> just ahead of cardinal …' },
    wway: { where: 'WWAY · ABC · Wilmington, NC', programme: 'WWAY News Channel 3 at 5:30',
            date: '12 February 2013', time: '17:56:14', viewers: '5,925', length: '00:14', start: 4.6,
            transcript: '… the new pope has to make clear he is the pastor of the universal church. not just the bishop of rome. it might be sacred but it’s …' },
    wjbk: { where: 'WJBK · FOX · Detroit, MI', programme: 'TMZ',
            date: '18 February 2013', time: '04:19:57', viewers: '31,137', length: '00:11', start: 2.4,
            transcript: '… church instead of the other way around. >> we got to bet on who’ll be the next pope.' }
  };
  var demo = document.querySelector('.demo');
  if (demo) {
    var current = 'wqad';
    var picks = Array.prototype.slice.call(demo.querySelectorAll('[data-station]'));
    var video = demo.querySelector('[data-video]');
    var covMedia = demo.querySelector('.cov-media');
    var download = demo.querySelector('[data-download]');

    // Swap every [data-f] field and the player to the chosen broadcast.
    var showStation = function (key) {
      var s = STATIONS[key]; if (!s) return;
      current = key;
      video.pause();
      demo.querySelectorAll('[data-f]').forEach(function (el) { el.textContent = s[el.dataset.f]; });
      video.poster = 'beta/media/' + key + '.jpg';
      video.querySelector('[data-src]').src = 'beta/media/' + key + '.mp4';
      video.querySelector('[data-track]').src = 'beta/media/' + key + '.vtt';
      video.load(); // pick up the new source; preload="none" keeps this from downloading yet
      covMedia.classList.remove('is-playing');
      video.controls = false;
      download.href = 'beta/media/' + key + '.mp4';
      picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.station === key)); });
    };
    picks.forEach(function (b) { b.addEventListener('click', function () { showStation(b.dataset.station); }); });

    video.controls = false; // same as the showreel: one play button until the clip starts
    // "Play this passage": start the clip where the quoted transcript begins.
    demo.querySelector('[data-jump]').addEventListener('click', function () {
      var go = function () { video.currentTime = STATIONS[current].start; video.play(); };
      if (video.readyState >= 1) go(); else { video.addEventListener('loadedmetadata', go, { once: true }); video.load(); }
      covMedia.classList.add('is-playing');
    });
    // A thumbnail with a big play button until the clip is started.
    demo.querySelector('[data-cov-play]').addEventListener('click', function () {
      covMedia.classList.add('is-playing');
      video.play(); video.focus();
    });
    video.addEventListener('play', function () { video.controls = true; covMedia.classList.add('is-playing'); });
  }

  // ---------- 2. Showreel ----------
  var reel = document.querySelector('[data-reel]');
  var reelPlay = document.querySelector('[data-reel-play]');
  if (reel && reelPlay) {
    reel.controls = false; // the poster has its own button; native controls appear once it plays
    var markPlaying = function () { reel.controls = true; reel.closest('.stage').classList.add('is-playing'); };
    reelPlay.addEventListener('click', function () {
      markPlaying();
      var p = reel.play();
      if (p && p.catch) p.catch(function () { /* playback blocked: native controls remain */ });
      reel.focus();
    });
    reel.addEventListener('play', markPlaying);
  }

  // ---------- 4. Client logos ----------
  var marquee = document.querySelector('[data-marquee]');
  if (marquee) {
    var toggle = document.querySelector('[data-marquee-toggle]');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    // A second copy follows the first so the loop has no gap. It is hidden from screen readers
    // and skipped by the Tab key, so each client is still only announced once.
    var copy = marquee.querySelector('.wall').cloneNode(true);
    copy.classList.add('wall-copy');
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
    marquee.appendChild(copy);

    var applyMotion = function () {
      marquee.classList.toggle('is-moving', !reduced.matches);
      marquee.scrollLeft = 0;
      toggle.hidden = reduced.matches;
    };
    if (reduced.addEventListener) reduced.addEventListener('change', applyMotion);
    applyMotion();

    toggle.addEventListener('click', function () {
      toggle.textContent = marquee.classList.toggle('is-paused') ? 'Play logos' : 'Pause logos';
    });
    // Tabbing to an off-screen logo makes the browser scroll the line; undo that afterwards.
    marquee.addEventListener('focusout', function (e) {
      if (!marquee.contains(e.relatedTarget) && !reduced.matches) marquee.scrollLeft = 0;
    });
  }
})();
