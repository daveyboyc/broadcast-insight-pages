(() => {
  'use strict';

  /* ── 1. Hero Stage Toggle (2018 WordPress vs 2012 Classic Portal) ─────── */
  const heroToggleButtons = document.querySelectorAll('[data-hero-era]');
  const heroImg = document.getElementById('hero-stage-img');
  const heroUrl = document.getElementById('hero-stage-url');
  const heroCaption = document.getElementById('hero-stage-caption');
  const heroLink = document.getElementById('hero-stage-link');

  const HERO_ERAS = {
    '2018': {
      img: '../tour/homepage-preview.webp',
      alt: 'Restored November 2018 Broadcast Insight homepage showing the Burbank studio photography and headline',
      url: 'www.broadcastinsight.com · Nov 2018',
      caption: 'Final WordPress edition · Captured 21 November 2018',
      href: '../versions/20181121172729/index.html',
      linkText: 'Launch 2018 site ↗'
    },
    '2012': {
      img: '../versions/20120520144744/homepage.png',
      alt: 'Restored May 2012 Broadcast Insight corporate portal homepage with login panel and service overview',
      url: 'broadcastinsight.com · May 2012',
      caption: 'Original portal edition · Captured 20 May 2012',
      href: '../versions/20120520144744/index.html',
      linkText: 'Launch 2012 site ↗'
    }
  };

  heroToggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-hero-era');
      const data = HERO_ERAS[key];
      if (!data) return;

      heroToggleButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      heroImg.src = data.img;
      heroImg.alt = data.alt;
      heroUrl.textContent = data.url;
      heroCaption.textContent = data.caption;
      heroLink.href = data.href;
      document.getElementById('hero-stage-viewport').href = data.href;
      heroLink.textContent = data.linkText;
    });
  });

  /* ── 2. Interactive Broadcast Alert Inbox ─────────────────────────────── */
  const alertItems = document.querySelectorAll('[data-alert-id]');
  const alertFrame = document.getElementById('showcase-alert-frame');
  const alertTitle = document.getElementById('alert-viewer-title');
  const alertSub = document.getElementById('alert-viewer-sub');
  const alertOpen = document.getElementById('alert-viewer-open');

  const ALERTS = {
    'sky-news': {
      href: '../tour/alerts/sky-news.html',
      title: 'Sky News · Monitored mention: King’s College London',
      sub: 'Broadcast 20 Nov 2014 · 15:41:19 · Redacted original HTML email template',
      frameTitle: 'Archived Sky News broadcast alert email'
    },
    'lbc': {
      href: '../tour/alerts/lbc.html',
      title: 'LBC · Monitored mention: King’s College London',
      sub: 'Broadcast 21 Nov 2014 · 22:24:48 · Redacted original HTML email template',
      frameTitle: 'Archived LBC broadcast alert email'
    },
    'bbc-northampton': {
      href: '../tour/alerts/bbc-northampton.html',
      title: 'BBC Northampton · Monitored mention: UK Sport',
      sub: 'Broadcast 19 Nov 2014 · 16:12:07 · Redacted original HTML email template',
      frameTitle: 'Archived BBC Northampton broadcast alert email'
    }
  };

  alertItems.forEach((item) => {
    item.addEventListener('click', () => {
      const id = item.getAttribute('data-alert-id');
      const data = ALERTS[id];
      if (!data) return;

      alertItems.forEach((el) => el.setAttribute('aria-selected', String(el === item)));
      alertFrame.src = data.href;
      alertFrame.title = data.frameTitle;
      alertTitle.textContent = data.title;
      alertSub.textContent = data.sub;
      alertOpen.href = data.href;
    });
  });

  /* ── 3. Site Evolution Timeline (2012 -> 2018) ────────────────────────── */
  const eraTabs = document.querySelectorAll('[data-era-id]');
  const eraImg = document.getElementById('era-stage-img');
  const eraDate = document.getElementById('era-stage-date');
  const eraTitle = document.getElementById('era-stage-title');
  const eraDesc = document.getElementById('era-stage-desc');
  const eraOpen = document.getElementById('era-stage-open');
  const eraPng = document.getElementById('era-stage-png');

  const ERAS = {
    '2018': {
      date: '21 November 2018 · Final Company Capture',
      title: 'Final WordPress Edition',
      desc: 'The latest company homepage recovered. In 2019 the archive recorded hosting placeholders. Features the full-bleed Burbank, Silicon Roundabout, and Deutsche Bank studio slideshow, service icons, and London & Burbank contact details.',
      img: '../versions/20181121172729/homepage.png',
      href: '../versions/20181121172729/index.html',
      png: '../versions/20181121172729/homepage.png'
    },
    '2017': {
      date: '29 March 2017 · WordPress Era',
      title: 'International Expansion Footprint',
      desc: 'Maintained the single-page Zerif Pro layout with dual UK (0203) and US (213) contact lines, compatibility badges, and integrated demo request flow.',
      img: '../versions/20170329185120/homepage.png',
      href: '../versions/20170329185120/index.html',
      png: '../versions/20170329185120/homepage.png'
    },
    '2016': {
      date: '5 December 2016 · WordPress Era',
      title: 'Quote & Client Portal Integration',
      desc: 'Captured alongside the last surviving Get a Quote form (/333-2) and WordPress-era client login page from mid-December 2016.',
      img: '../versions/20161205142916/homepage.png',
      href: '../versions/20161205142916/index.html',
      png: '../versions/20161205142916/homepage.png'
    },
    '2015-sep': {
      date: '2 September 2015 · Redesign Launch',
      title: 'The 2015 Brand & Site Relaunch',
      desc: 'Broadcast Insight moved from its original static portal to a modern responsive WordPress site introducing the tagline “Find your story. Measure your impact.”',
      img: '../versions/20150902082913/homepage.png',
      href: '../versions/20150902082913/index.html',
      png: '../versions/20150902082913/homepage.png'
    },
    '2015-jun': {
      date: '30 June 2015 · Classic Portal',
      title: 'Final Classic Portal Snapshot',
      desc: 'A June capture of the original multi-page site (Home, Services, Broadcast Monitoring, About Us, Contact Us) with an inline client login sidebar.',
      img: '../versions/20150630142508/homepage.png',
      href: '../versions/20150630142508/index.html',
      png: '../versions/20150630142508/homepage.png'
    },
    '2014': {
      date: '20 December 2014 · Classic Portal',
      title: 'Era of the Surviving Email Alerts',
      desc: 'Captured one month after the three surviving November 2014 Sky News, LBC, and BBC Northampton broadcast alert emails were sent to subscribers.',
      img: '../versions/20141220221259/homepage.png',
      href: '../versions/20141220221259/index.html',
      png: '../versions/20141220221259/homepage.png'
    },
    '2012': {
      date: '20 May 2012 · Early Portal',
      title: 'Real-Time Media Intelligence',
      desc: 'The earliest restored design: brushed metallic framing, blue navigation bar, direct portal sign-in box, and core pitch to search thousands of hours of TV & radio.',
      img: '../versions/20120520144744/homepage.png',
      href: '../versions/20120520144744/index.html',
      png: '../versions/20120520144744/homepage.png'
    }
  };

  eraTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-era-id');
      const data = ERAS[id];
      if (!data) return;

      eraTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      eraImg.src = data.img;
      eraImg.alt = `${data.title} (${data.date})`;
      eraDate.textContent = data.date;
      eraTitle.textContent = data.title;
      eraDesc.textContent = data.desc;
      eraOpen.href = data.href;
      eraPng.href = data.png;
    });
  });
})();
