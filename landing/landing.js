/* Broadcast Insight landing page behaviour.
   1. The "original site" window: a same-origin iframe of the restored 2018 site, drawn at its real
      1280px desktop width and scaled to fit, with back / reload / page tabs and an expand mode.
   2. The showreel: a poster with one play button; the 19 MB video only loads once asked for.
   3. "See it in action": pick a broadcast from the report, then view its email alert or its
      coverage page, each with the playable clip.
   4. Real coverage alerts: tabs switch between the Channel 4 News and Sky News alerts; the
      Channel 4 thumbnail opens and plays its recovered clip. */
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

  // ---------- 3. See it in action: report → email alert → coverage page ----------
  // Figures, times and transcripts come from the February 2013 Paddy Power monitoring report
  // (report rows 186, 102 and 459); "start" is where the quoted passage begins in each clip.
  var STATIONS = {
    wqad: { station: 'WQAD · ABC', where: 'WQAD · ABC · Davenport, IA', programme: 'ABC World News With Diane Sawyer',
            date: '12 February 2013', aired: '12 Feb 2013 · 17:41:26', sent: '12 Feb 2013, 17:41', time: '17:41:26', viewers: '30,522', length: '00:34', start: 3.7,
            transcript: '… taking bets. cardinal marc ouellet who would be the first north american pope. >> just ahead of cardinal …' },
    wway: { station: 'WWAY · ABC', where: 'WWAY · ABC · Wilmington, NC', programme: 'WWAY News Channel 3 at 5:30',
            date: '12 February 2013', aired: '12 Feb 2013 · 17:56:14', sent: '12 Feb 2013, 17:56', time: '17:56:14', viewers: '5,925', length: '00:14', start: 4.6,
            transcript: '… the new pope has to make clear he is the pastor of the universal church. not just the bishop of rome. it might be sacred but it’s …' },
    wjbk: { station: 'WJBK · FOX', where: 'WJBK · FOX · Detroit, MI', programme: 'TMZ',
            date: '18 February 2013', aired: '18 Feb 2013 · 04:19:57', sent: '18 Feb 2013, 04:19', time: '04:19:57', viewers: '31,137', length: '00:11', start: 2.4,
            transcript: '… church instead of the other way around. >> we got to bet on who’ll be the next pope.' }
  };
  var demo = document.querySelector('.demo');
  if (demo) {
    var current = 'wqad';
    var picks = Array.prototype.slice.call(demo.querySelectorAll('[data-station]'));
    var tabsEls = Array.prototype.slice.call(demo.querySelectorAll('[data-demo-tab]'));
    var videos = Array.prototype.slice.call(demo.querySelectorAll('[data-video]'));
    var covMedia = demo.querySelector('.cov-media');
    var download = demo.querySelector('[data-download]');
    var pauseAll = function () { videos.forEach(function (v) { v.pause(); }); };

    // Swap every [data-f] field and both players to the chosen broadcast.
    var showStation = function (key) {
      var s = STATIONS[key]; if (!s) return;
      current = key;
      pauseAll();
      demo.querySelectorAll('[data-f]').forEach(function (el) { el.textContent = s[el.dataset.f]; });
      videos.forEach(function (v) {
        v.poster = 'beta/media/' + key + '.jpg';
        v.querySelector('[data-src]').src = 'beta/media/' + key + '.mp4';
        v.querySelector('[data-track]').src = 'beta/media/' + key + '.vtt';
        v.load(); // pick up the new source; preload="none" keeps this from downloading yet
      });
      covMedia.classList.remove('is-playing');
      download.href = 'beta/media/' + key + '.mp4';
      picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.station === key)); });
    };
    picks.forEach(function (b) { b.addEventListener('click', function () { showStation(b.dataset.station); }); });

    var showTab = function (name) {
      pauseAll();
      tabsEls.forEach(function (t) {
        var on = t.dataset.demoTab === name;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabsEls.forEach(function (t, i) {
      t.addEventListener('click', function () { showTab(t.dataset.demoTab); });
      // Arrow keys move between tabs, as screen-reader users expect of a tab list.
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var next = tabsEls[(i + (e.key === 'ArrowRight' ? 1 : tabsEls.length - 1)) % tabsEls.length];
        next.focus(); showTab(next.dataset.demoTab);
      });
    });

    // "Play this passage": start the clip where the quoted transcript begins.
    demo.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = demo.querySelector('[data-video="' + btn.dataset.jump + '"]');
        var go = function () { v.currentTime = STATIONS[current].start; v.play(); };
        if (v.readyState >= 1) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.load(); }
        if (btn.dataset.jump === 'coverage') covMedia.classList.add('is-playing');
      });
    });
    // Coverage page: a thumbnail with a big play button until the clip is started.
    demo.querySelector('[data-cov-play]').addEventListener('click', function () {
      covMedia.classList.add('is-playing');
      var v = covMedia.querySelector('video'); v.play(); v.focus();
    });
    covMedia.querySelector('video').addEventListener('play', function () { covMedia.classList.add('is-playing'); });

    // Links elsewhere on the page ("See an alert", "See a coverage page") open the right view.
    document.querySelectorAll('[data-demo-open]').forEach(function (a) {
      a.addEventListener('click', function () { showTab(a.dataset.demoOpen); });
    });
  }

  // ---------- 4. Real coverage alerts: switch alert; the Channel 4 thumbnail plays its clip ----------
  var alertTabs = Array.prototype.slice.call(document.querySelectorAll('[data-alert-tab]'));
  var c4Video = document.querySelector('[data-c4-video]');
  var c4Clip = document.querySelector('[data-c4-clip]');
  var showAlert = function (name) {
    if (c4Video) c4Video.pause();
    alertTabs.forEach(function (t) {
      var on = t.dataset.alertTab === name;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  alertTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showAlert(t.dataset.alertTab); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var next = alertTabs[(i + (e.key === 'ArrowRight' ? 1 : alertTabs.length - 1)) % alertTabs.length];
      next.focus(); showAlert(next.dataset.alertTab);
    });
  });
  // "(click to play)", as in the original emails: open the clip under the alert and start it.
  var c4Play = document.querySelector('[data-c4-play]');
  if (c4Play && c4Video) {
    c4Play.addEventListener('click', function () {
      c4Clip.hidden = false;
      var p = c4Video.play();
      if (p && p.catch) p.catch(function () { /* blocked: native controls remain */ });
      c4Video.focus();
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
