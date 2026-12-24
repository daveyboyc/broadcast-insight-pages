// Count standalone pages only. The landing page already measures its embedded archive controls.
(() => {
  'use strict';
  // For a deployment check, open the site with ?utm_source=posthog_test.
  // Log status only, without printing event data, identifiers or configuration.
  const campaign = new URLSearchParams(location.search);
  const check = message => {
    if (campaign.get('utm_source') === 'posthog_test') console.info('[BI analytics]', message);
  };
  if (window.self !== window.top || window.posthog ||
      !['broadcastinsight.com', 'www.broadcastinsight.com'].includes(location.hostname) ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl) {
    check('Skipped by privacy, host or frame guard');
    return;
  }

  const configURL = new URL('public-env.json', document.currentScript.src);
  const pending = [];
  let client;
  function track(event, properties = {}, options) {
    if (client) client.capture(event, properties, options);
    else if (pending.length < 50) pending.push([event, properties, options]);
  }

  // Don't forward arbitrary URL parameters, referrer paths or any captured page text.
  function clean(payload) {
    if (!payload || (payload.event !== '$pageview' && !payload.event.startsWith('bi_'))) return null;
    check('Preparing ' + payload.event);
    const props = payload.properties;
    props.site = 'broadcast_insight';
    const version = location.pathname.match(/^\/versions\/(\d{14})\//);
    if (version) props.archive_version = version[1];
    props.$current_url = location.origin + location.pathname;
    props.$pathname = location.pathname;
    props.$host = location.host;
    for (const key of ['$referrer', '$initial_referrer']) {
      if (props[key] && props[key] !== '$direct') {
        try { props[key] = new URL(props[key]).origin; } catch { delete props[key]; }
      }
    }
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
      const value = campaign.get(key);
      if (value && /^[a-zA-Z0-9._-]{1,80}$/.test(value)) props[key] = value;
    }
    return payload;
  }

  function start({ POSTHOG_PROJECT_TOKEN: token, POSTHOG_HOST: host }) {
    if (!token || !host || window.posthog) return;
    const options = {
      api_host: host, defaults: '2026-08-30',
      capture_pageview: false, capture_pageleave: false, autocapture: false,
      capture_performance: false, rageclick: false, disable_session_recording: true,
      disable_surveys: true, disable_external_dependency_loading: true,
      advanced_disable_flags: true, person_profiles: 'never',
      persistence: 'memory', disable_persistence: true, respect_dnt: true,
      save_campaign_params: false, save_referrer: false,
      before_send: clean,
      loaded(ph) {
        check('SDK initialised');
        client = ph;
        ph.capture('$pageview', {
          $referring_domain: document.referrer ? new URL(document.referrer).hostname : '$direct'
        });
        for (const args of pending.splice(0)) track(...args);
      }
    };
    // PostHog snippet bootstrap. Queue a single default instance until the async SDK arrives.
    const queue = window.posthog = [];
    queue._i = [[token, options, 'posthog']];
    queue.__SV = 1;
    const sdk = document.createElement('script');
    sdk.async = true;
    sdk.referrerPolicy = 'no-referrer';
    sdk.src = host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
    sdk.onerror = () => check('SDK did not load');
    sdk.onload = () => check('SDK script loaded');
    document.head.appendChild(sdk);
  }

  fetch(configURL).then(response => response.ok ? response.json() : null)
    .then(config => { if (config) start(config); else check('Configuration unavailable'); })
    .catch(() => check('Could not initialise analytics')); // Analytics must never block the demo.

  const station = () => document.querySelector('[data-station][aria-pressed="true"]')?.dataset.station;
  document.addEventListener('click', event => {
    const el = event.target.closest('button, a');
    if (!el) return;
    const data = el.dataset;
    if (data.station) track('bi_station_selected', { station: data.station });
    if (data.demoTab || data.demoOpen) {
      track('bi_demo_tab_selected', { tab: data.demoTab || data.demoOpen, station: station() });
    }
    if (el.hasAttribute('data-download')) track('bi_download_clicked', { station: station() });
    if (data.page) track('bi_archive_tab_selected', { page: data.page });
    if (el.hasAttribute('data-expand') && el.getAttribute('aria-pressed') === 'true') {
      track('bi_archive_expanded');
    }
    if (el.tagName !== 'A' || el.origin !== location.origin) return;
    if (['#product', '#case', '#clients', '#site', '#focus', '#aboutus', '#subscribe', '#contact'].includes(el.hash)) {
      track('bi_section_clicked', { section: el.hash.slice(1) });
    } else if (/^\/(archive\.html|versions\/|tour\/|showcase\/|reconstruction\/)/.test(el.pathname)) {
      track('bi_archive_link_clicked', { destination: el.pathname }, { transport: 'sendBeacon' });
    }
  });

  for (const video of document.querySelectorAll('video[data-video], video[data-reel]')) {
    const isReel = video.hasAttribute('data-reel');
    let started = false;
    const details = () => isReel ? { video: 'showreel' } : { video: video.dataset.video, station: station() };
    video.addEventListener('playing', () => {
      if (!started) track('bi_video_started', details());
      started = true;
    });
    video.addEventListener('emptied', () => { started = false; });
    video.addEventListener('ended', () => {
      track('bi_video_ended', details());
      started = false;
    });
  }
})();
