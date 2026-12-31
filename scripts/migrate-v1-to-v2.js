#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const schema = require('../shared/schema.js');

const DEFAULT_HTML_FALLBACKS = Object.freeze({
  brandLogoSrc: 'logo-unmask.png',
  brandLogoAlt: 'UNMASK, the real you',
  heroSlides: [
    { src: 'hero-1.jpg', alt: '' },
    { src: 'hero-2.jpg', alt: '' },
    { src: 'hero-3.jpg', alt: '' },
    { src: 'hero-4.jpg', alt: '' },
    { src: 'event-2.jpg', alt: '' },
    { src: 'hero-6.jpg', alt: '' }
  ],
  heroBanner: {
    src: 'mask-woman.jpg',
    alt: 'A woman half-covered by a black leather mask'
  },
  welcomeImage: {
    src: 'logo-hearts.jpg',
    alt: 'UNMASK, the real you'
  },
  videoSubtitle: 'Take a look at this amazing video',
  videoTitle: 'FINDING JOE | Full Movie (HD)',
  marketing: {
    title: 'UNMASK THE GAME',
    linkLabel: 'Marketing ›',
    linkHref: 'https://img1.wsimg.com/blobby/go/65c21e5d-153e-46c2-9a61-1bb898f4c4bd/documento_x5f_optimizado_x5f_30mb.pdf',
    image: { src: 'marketing.jpg', alt: 'UNMASK merchandise' }
  },
  events: [
    { src: 'event-1.jpg', alt: 'UNMASK campaign posters' },
    { src: 'event-2.jpg', alt: 'Friends playing UNMASK' },
    { src: 'event-3.jpg', alt: 'UNMASK banners on a street wall' },
    { src: 'event-4.jpg', alt: 'A woman looking in a mirror decorated with archetypes' }
  ],
  gallery: [
    { src: 'gallery-1.jpg', alt: 'Archetype wall art' },
    { src: 'gallery-2.jpg', alt: 'The Jester and The Creator posters' },
    { src: 'gallery-3.jpg', alt: 'Lover, Revolutionary and Sage t-shirts' },
    { src: 'gallery-4.jpg', alt: 'Merchandise on linen' },
    { src: 'gallery-5.jpg', alt: 'Backpack, tie, umbrella and flip-flops' },
    { src: 'gallery-6.jpg', alt: 'Earrings, cap, bag and necklace' },
    { src: 'gallery-7.jpg', alt: 'Pendants and tie' },
    { src: 'gallery-9.jpg', alt: 'UNMASK tote bag' }
  ],
  identity: [
    { src: 'identity-1.jpg', alt: 'The UNMASK game box' },
    { src: 'identity-2.jpg', alt: 'Inside the box: cards, chips and rule book' }
  ],
  identityClosingText: 'Discover our collection: a gallery of images showing the essence of The Homeless Alchemist and our unique products.',
  play: {
    lead: 'Suggested number of players: 4 to 6. Each player has 5 butterfly voting chips in their own color.',
    images: [
      { src: 'play-2.jpg', alt: 'The playing board unfolds in 6 panels', tall: false },
      { src: 'play-1.jpg', alt: 'Players place voting chips on the board', tall: false },
      { src: 'play-3.jpg', alt: 'Shuffling and fanning out the 72 cards', tall: true }
    ],
    steps: [
      'To begin, the playing board is spread flat. Everyone chooses the one archetype they feel is currently dominant within them and secretly drops their chip into the slot in the box.',
      'The first player shuffles the 72 cards and fans them out on the board, face down.',
      'The player draws five cards and places them on the board, face up.',
      'Each player gets a set of 5 voting chips rated from 1 as least to 5 as best. Player #1 reveals the 5 selected cards.',
      'All players simultaneously place their chips, confidentially voting on the archetype card they feel most to least describes Player #1.',
      'One at a time each player reveals their chips while verbally rationalizing each choice. A group discussion ensues. The process repeats clockwise with Player #2 and so on.',
      'When all participants have played, everybody reveals which archetype they chose for themselves at the beginning of the game.'
    ]
  },
  subscribe: {
    emailPlaceholder: 'Email',
    buttonLabel: 'Register',
    recipientEmail: 'davinolivier@proton.me',
    confirmationText: 'Your email app will open to confirm the subscription.'
  },
  contact: {
    lead: "We love hearing from our customers, so write to us anytime and we'll get back to you with the information you need!",
    ctaLabel: 'Send us a message',
    ctaHref: 'https://wa.me/33786642454',
    businessName: 'The Homeless Alchemist',
    hoursHeading: 'Hours',
    hours: [
      { day: 'Mon', value: 'By appointment' },
      { day: 'Tue', value: 'By appointment' },
      { day: 'Wed', value: 'By appointment' },
      { day: 'Thu', value: 'By appointment' },
      { day: 'Fri', value: 'By appointment' },
      { day: 'Sat', value: 'By appointment' },
      { day: 'Sun', value: 'By appointment' }
    ]
  },
  footerCopyright: 'Copyright © 2026 The Homeless Alchemist. All rights reserved.',
  cookies: {
    enabled: true,
    message: 'This website uses cookies to analyze website traffic and optimize your site experience.',
    acceptLabel: 'Accept',
    declineLabel: 'Decline'
  }
});

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&rsaquo;/g, '›')
    .replace(/&lsaquo;/g, '‹')
    .replace(/&copy;/g, '©')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseImgs(htmlBlock) {
  const out = [];
  const regex = /<img\b([^>]*)>/gi;
  let match;
  while ((match = regex.exec(htmlBlock)) !== null) {
    const attrs = match[1];
    const srcMatch = attrs.match(/\bsrc=["']([^"']*)["']/i);
    const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
    const classMatch = attrs.match(/\bclass=["']([^"']*)["']/i);
    out.push({
      src: srcMatch ? srcMatch[1].trim() : '',
      alt: altMatch ? decodeHtmlEntities(altMatch[1]) : '',
      className: classMatch ? classMatch[1].trim() : ''
    });
  }
  return out;
}

function extractHtmlFallbacks(html) {
  const fb = JSON.parse(JSON.stringify(DEFAULT_HTML_FALLBACKS));
  if (typeof html !== 'string' || !html.trim()) return fb;

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (titleMatch) fb.siteTitle = decodeHtmlEntities(titleMatch[1]);

  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  if (descMatch) fb.siteDescription = decodeHtmlEntities(descMatch[1]);

  const langMatch = html.match(/<html\b[^>]*\blang=["']([^"']*)["']/i);
  if (langMatch) fb.siteLang = langMatch[1].trim();

  const brandBlock = (html.match(/<a\s+class=["']brand["'][\s\S]*?<\/a>/i) || [])[0] || '';
  const brandImgs = parseImgs(brandBlock);
  if (brandImgs[0] && brandImgs[0].src) {
    fb.brandLogoSrc = brandImgs[0].src;
    if (brandImgs[0].alt) fb.brandLogoAlt = brandImgs[0].alt;
  }

  const heroBlock = (html.match(/<div\s+class=["']hero["'][\s\S]*?<div\s+class=["']dots["']/i) || [])[0] || '';
  const heroImgs = parseImgs(heroBlock);
  if (heroImgs.length) fb.heroSlides = heroImgs.map(i => ({ src: i.src, alt: i.alt }));

  const maskBlock = (html.match(/<div\s+class=["']mask["'][\s\S]*?<\/div>/i) || [])[0] || '';
  const maskImgs = parseImgs(maskBlock);
  if (maskImgs[0] && maskImgs[0].src) fb.heroBanner = { src: maskImgs[0].src, alt: maskImgs[0].alt };

  const welcomeBlock = (html.match(/<section\s+id=["']welcome["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const welcomeImgs = parseImgs(welcomeBlock);
  if (welcomeImgs[0] && welcomeImgs[0].src) fb.welcomeImage = { src: welcomeImgs[0].src, alt: welcomeImgs[0].alt };

  const videoBlock = (html.match(/<section\s+id=["']video["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const vidSub = videoBlock.match(/<p[^>]*class=["'][^"']*lead[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
  if (vidSub) fb.videoSubtitle = decodeHtmlEntities(vidSub[1]);
  const vidTitle = videoBlock.match(/<iframe[^>]*\btitle=["']([^"']*)["']/i);
  if (vidTitle) fb.videoTitle = decodeHtmlEntities(vidTitle[1]);

  const mktBlock = (html.match(/<section\s+id=["']marketing["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const mktH3 = mktBlock.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
  if (mktH3) fb.marketing.title = decodeHtmlEntities(mktH3[1]);
  const mktLink = mktBlock.match(/<a[^>]*\bhref=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/i);
  if (mktLink) {
    fb.marketing.linkHref = mktLink[1].trim();
    fb.marketing.linkLabel = decodeHtmlEntities(mktLink[2]);
  }
  const mktImgs = parseImgs(mktBlock);
  if (mktImgs[0] && mktImgs[0].src) fb.marketing.image = { src: mktImgs[0].src, alt: mktImgs[0].alt };

  const evBlock = (html.match(/<section\s+id=["']events["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const evImgs = parseImgs(evBlock);
  if (evImgs.length) fb.events = evImgs.map(i => ({ src: i.src, alt: i.alt }));

  const colBlock = (html.match(/<section\s+id=["']collection["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const colImgs = parseImgs(colBlock);
  if (colImgs.length) fb.gallery = colImgs.map(i => ({ src: i.src, alt: i.alt }));

  const idBlock = (html.match(/<section[^>]*\bid=["']identity["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const idImgs = parseImgs(idBlock);
  if (idImgs.length) fb.identity = idImgs.map(i => ({ src: i.src, alt: i.alt }));
  const idClosing = idBlock.match(/<\/div>\s*<p\b[^>]*>([\s\S]*?)<\/p>/i);
  if (idClosing) fb.identityClosingText = decodeHtmlEntities(idClosing[1]);

  const playBlock = (html.match(/<section[^>]*\bid=["']play["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const playLead = playBlock.match(/<p[^>]*class=["'][^"']*lead[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
  if (playLead) fb.play.lead = decodeHtmlEntities(playLead[1]);
  const playImgs = parseImgs(playBlock);
  if (playImgs.length) {
    fb.play.images = playImgs.map(i => ({
      src: i.src,
      alt: i.alt,
      tall: /\btall\b/.test(i.className)
    }));
  }
  const stepsMatches = [...playBlock.matchAll(/<li>([\s\S]*?)<\/li>/gi)].map(m => decodeHtmlEntities(m[1]));
  if (stepsMatches.length) fb.play.steps = stepsMatches;

  const ctBlock = (html.match(/<section[^>]*\bid=["']contact["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const ctLead = ctBlock.match(/<p[^>]*class=["'][^"']*lead[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
  if (ctLead) fb.contact.lead = decodeHtmlEntities(ctLead[1]);
  const ctCta = ctBlock.match(/<div\s+class=["']btns["']>\s*<a[^>]*\bhref=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/i);
  if (ctCta) {
    fb.contact.ctaHref = ctCta[1].trim();
    fb.contact.ctaLabel = decodeHtmlEntities(ctCta[2]);
  }
  const rowMatches = [...ctBlock.matchAll(/<tr><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/gi)];
  if (rowMatches.length) {
    fb.contact.hours = rowMatches.map(m => ({
      day: decodeHtmlEntities(m[1]),
      value: decodeHtmlEntities(m[2])
    }));
  }

  const footerMatch = html.match(/<footer><div[^>]*>([\s\S]*?)<\/div><\/footer>/i);
  if (footerMatch) fb.footerCopyright = decodeHtmlEntities(footerMatch[1]);

  return fb;
}

function findBoundElement(sectionEditors, sectionId, bindingPath) {
  const editor = sectionEditors && sectionEditors[sectionId];
  if (!editor || !Array.isArray(editor.elements)) return null;
  return editor.elements.find(el => el && el.binding === bindingPath) || null;
}

function isBackgroundOrEmptyElement(el) {
  if (!el || typeof el !== 'object') return true;
  if (el.isBackground === true || el.role === 'background') return true;
  if (el.type === 'shape' && typeof el.name === 'string' && /^fondo\b/i.test(el.name.trim())) return true;
  if (el.type === 'shape' && Number(el.x) <= 0 && Number(el.y) <= 0 && Number(el.width) >= 960) return true;
  const hasContent = typeof el.content === 'string' && el.content.trim().length > 0;
  const hasText = typeof el.text === 'string' && el.text.trim().length > 0;
  const hasSrc = typeof el.src === 'string' && el.src.trim().length > 0;
  const hasImage = typeof el.image === 'string' && el.image.trim().length > 0;
  const hasBg = typeof el.backgroundImage === 'string' && el.backgroundImage.trim().length > 0;
  const hasLink = typeof el.link === 'string' && el.link.trim().length > 0;
  const hasShapeText = typeof el.shapeText === 'string' && el.shapeText.trim().length > 0;
  return !(hasContent || hasText || hasSrc || hasImage || hasBg || hasLink || hasShapeText);
}

function extractExtras(sectionEditor, handledBindings) {
  if (!sectionEditor || !Array.isArray(sectionEditor.elements)) return [];
  const handled = new Set(handledBindings || []);
  const extras = [];
  sectionEditor.elements.forEach(el => {
    if (isBackgroundOrEmptyElement(el)) return;
    if (el.role === 'gallery-prev' || el.role === 'gallery-next') return;
    if (el.binding && handled.has(el.binding)) return;
    if (el.contentBinding && handled.has(el.contentBinding)) return;

    const style = {};
    ['color', 'backgroundColor', 'fontFamily', 'fontSize', 'fontWeight', 'textAlign',
      'opacity', 'borderRadius', 'borderWidth', 'borderColor', 'buttonStyle',
      'buttonSize', 'buttonShadow', 'buttonShape', 'shapeKind'].forEach(key => {
      if (el[key] !== undefined && el[key] !== '') style[key] = el[key];
    });

    extras.push({
      id: String(el.id || 'extra-' + (extras.length + 1)),
      type: String(el.type || 'text'),
      name: String(el.name || ''),
      content: typeof el.content === 'string' ? el.content : (typeof el.text === 'string' ? el.text : ''),
      src: String(el.src || el.image || el.url || '').trim(),
      link: String(el.link || '').trim(),
      visible: el.visible !== false,
      style,
      geometry: {
        x: Number(el.x) || 0,
        y: Number(el.y) || 0,
        width: Number(el.width) || 0,
        height: Number(el.height) || 0,
        zIndex: Number(el.zIndex) || 1,
        rotation: Number(el.rotation) || 0
      }
    });
  });
  return extras;
}

function migrateV1ToV2(v1Input, options) {
  const opts = options || {};
  if (v1Input && v1Input.schemaVersion === schema.SCHEMA_VERSION) {
    const normalized = schema.normalizeContentV2(v1Input);
    const validation = schema.validateContentV2(normalized);
    return {
      content: normalized,
      report: {
        alreadyV2: true,
        repaired: [],
        preservedExtras: [],
        externalMedia: [],
        validation
      }
    };
  }

  const v1 = v1Input && typeof v1Input === 'object' ? v1Input : {};
  const fb = opts.html ? extractHtmlFallbacks(opts.html) : JSON.parse(JSON.stringify(DEFAULT_HTML_FALLBACKS));
  const editors = v1.sectionEditors && typeof v1.sectionEditors === 'object' ? v1.sectionEditors : {};

  const report = {
    alreadyV2: false,
    repaired: [],
    preservedExtras: [],
    externalMedia: [],
    warnings: []
  };

  // 1. Site metadata
  const promoText = typeof v1.promo === 'string' ? v1.promo : '';
  const base = schema.createDefaultContentV2();
  const site = {
    title: fb.siteTitle || base.site.title,
    description: fb.siteDescription || base.site.description,
    lang: fb.siteLang || base.site.lang,
    brand: {
      name: fb.contact.businessName || base.site.brand.name,
      logoSrc: fb.brandLogoSrc || base.site.brand.logoSrc,
      logoAlt: fb.brandLogoAlt || base.site.brand.logoAlt
    },
    theme: base.site.theme,
    promo: {
      enabled: Boolean(promoText.trim()),
      text: promoText
    },
    footer: {
      copyright: fb.footerCopyright || base.site.footer.copyright
    },
    cookies: fb.cookies || base.site.cookies
  };

  // 2. Navigation (respecting menu.order, menu.hidden, and menu labels)
  const rawMenu = v1.menu && typeof v1.menu === 'object' ? v1.menu : {};
  const defaultNavOrder = ['home', 'collection', 'events', 'play', 'subscribe', 'contact'];
  const parsedOrder = typeof rawMenu.order === 'string' && rawMenu.order.trim()
    ? rawMenu.order.split(',').map(s => s.trim()).filter(Boolean)
    : defaultNavOrder;
  const orderSet = new Set(parsedOrder);
  defaultNavOrder.forEach(k => { if (!orderSet.has(k)) parsedOrder.push(k); });

  const hiddenSet = new Set(
    typeof rawMenu.hidden === 'string'
      ? rawMenu.hidden.split(',').map(s => s.trim()).filter(Boolean)
      : []
  );
  const navDefaults = {
    home: { label: 'Home', href: '#home' },
    collection: { label: 'Collection', href: '#collection' },
    events: { label: 'Events', href: '#events' },
    play: { label: 'How to play', href: '#play' },
    subscribe: { label: 'Tienda', href: '#subscribe' },
    contact: { label: 'Contact', href: '#contact' }
  };
  const navigation = {
    items: parsedOrder
      .filter(id => Boolean(navDefaults[id]))
      .map(id => ({
        id,
        label: typeof rawMenu[id] === 'string' && rawMenu[id].trim() ? rawMenu[id].trim() : navDefaults[id].label,
        href: navDefaults[id].href,
        visible: !hiddenSet.has(id)
      }))
  };

  // 3. Sections
  const titles = v1.sectionTitles && typeof v1.sectionTitles === 'object' ? v1.sectionTitles : {};
  const sections = [];

  // 3.1 Hero
  const rawHero = v1.hero && typeof v1.hero === 'object' ? v1.hero : {};
  const rawHeroBtns = Array.isArray(v1.heroButtons) && v1.heroButtons.length
    ? v1.heroButtons
    : [
        { label: 'Who are you?', href: '#welcome', buttonStyle: 'gold' },
        { label: 'Contact us', href: '#contact', buttonStyle: 'dark' }
      ];
  const heroExtras = extractExtras(editors.home, [
    'hero.title', 'hero.l1', 'hero.l2',
    'heroButtons.0.label', 'heroButtons.1.label', 'heroButtons.2.label'
  ]);
  if (heroExtras.length) report.preservedExtras.push({ section: 'hero', count: heroExtras.length });
  sections.push({
    id: 'hero',
    kind: 'hero',
    visible: true,
    title: rawHero.title || 'UNMASK THE GAME.',
    settings: { surface: 'hero', layout: 'default' },
    data: {
      title: rawHero.title || 'UNMASK THE GAME.',
      lines: [rawHero.l1 || '', rawHero.l2 || ''].filter(Boolean),
      slides: fb.heroSlides,
      buttons: rawHeroBtns.map((btn, idx) => schema.normalizeButton({
        id: 'hero-btn-' + (idx + 1),
        label: btn.label,
        href: btn.href,
        buttonStyle: btn.buttonStyle,
        buttonSize: btn.buttonSize,
        buttonShadow: btn.buttonShadow,
        buttonShape: btn.buttonShape,
        buttonStyleVariant: btn.buttonStyleVariant
      }, idx)),
      banner: fb.heroBanner
    },
    extras: heroExtras
  });

  // 3.2 Welcome
  const rawWelcome = v1.welcome && typeof v1.welcome === 'object' ? v1.welcome : {};
  const welcomeExtras = extractExtras(editors.welcome, ['welcome.title', 'welcome.t1', 'welcome.t2']);
  if (welcomeExtras.length) report.preservedExtras.push({ section: 'welcome', count: welcomeExtras.length });
  sections.push({
    id: 'welcome',
    kind: 'welcome',
    visible: true,
    title: rawWelcome.title || 'Welcome to The Homeless Alchemist',
    settings: { surface: 'default', layout: 'two-columns' },
    data: {
      title: rawWelcome.title || 'Welcome to The Homeless Alchemist',
      columns: [
        { heading: rawWelcome.h1 || '', text: rawWelcome.t1 || '' },
        { heading: rawWelcome.h2 || '', text: rawWelcome.t2 || '' }
      ],
      image: fb.welcomeImage
    },
    extras: welcomeExtras
  });

  // 3.3 Video
  const rawVideoInput = v1.videoUrl || v1.videoId || '';
  const parsedVideo = schema.parseExternalVideo(rawVideoInput, fb.videoTitle);
  if (rawVideoInput && !parsedVideo) {
    report.warnings.push('Video URL/ID could not be parsed as YouTube/Vimeo: ' + rawVideoInput);
  }
  const videoExtras = extractExtras(editors.video, ['sectionTitles.video']);
  if (videoExtras.length) report.preservedExtras.push({ section: 'video', count: videoExtras.length });
  sections.push({
    id: 'video',
    kind: 'video',
    visible: true,
    title: titles.video || "The Hero's Journey",
    settings: { surface: 'surface', layout: 'centered' },
    data: {
      title: titles.video || "The Hero's Journey",
      subtitle: fb.videoSubtitle,
      video: parsedVideo
    },
    extras: videoExtras
  });

  // 3.4 Marketing
  const marketingExtras = extractExtras(editors.marketing, ['promo']);
  if (marketingExtras.length) report.preservedExtras.push({ section: 'marketing', count: marketingExtras.length });
  sections.push({
    id: 'marketing',
    kind: 'marketing',
    visible: true,
    title: fb.marketing.title,
    settings: { surface: 'default', layout: 'centered' },
    data: {
      title: fb.marketing.title,
      linkLabel: fb.marketing.linkLabel,
      linkHref: fb.marketing.linkHref,
      image: fb.marketing.image
    },
    extras: marketingExtras
  });

  // 3.5 Events (repair corrupted top-level img strings via sectionEditors.events and index.html fallback)
  const rawEvents = Array.isArray(v1.events) ? v1.events : [];
  const eventsItems = rawEvents.map((ev, idx) => {
    let imgSrc = ev && typeof ev.img === 'string' ? ev.img.trim() : '';
    if (!schema.isLikelyImagePath(imgSrc)) {
      const editorEl = findBoundElement(editors, 'events', 'events.' + idx + '.img');
      const editorSrc = editorEl && typeof editorEl.src === 'string' ? editorEl.src.trim() : '';
      const htmlSrc = fb.events[idx] ? fb.events[idx].src : '';
      const repairedSrc = schema.isLikelyImagePath(editorSrc) ? editorSrc : htmlSrc;
      report.repaired.push({
        field: 'events[' + idx + '].img',
        from: imgSrc,
        to: repairedSrc
      });
      imgSrc = repairedSrc;
    }
    return {
      title: ev && typeof ev.title === 'string' ? ev.title : '',
      subtitle: ev && typeof ev.sub === 'string' ? ev.sub : '',
      image: {
        src: imgSrc,
        alt: (fb.events[idx] && fb.events[idx].alt) || (ev && ev.title) || 'Event'
      }
    };
  });
  const eventsExtras = extractExtras(editors.events, [
    'sectionTitles.events',
    'events.0.img', 'events.1.img', 'events.2.img', 'events.3.img',
    'events.0.title', 'events.1.title', 'events.2.title', 'events.3.title'
  ]);
  if (eventsExtras.length) report.preservedExtras.push({ section: 'events', count: eventsExtras.length });
  sections.push({
    id: 'events',
    kind: 'events',
    visible: true,
    title: titles.events || 'Information',
    settings: { surface: 'surface', layout: 'alternating' },
    data: {
      title: titles.events || 'Information',
      items: eventsItems
    },
    extras: eventsExtras
  });

  // 3.6 Collection / Gallery (repair empty slots via sectionEditors.collection and index.html)
  const rawGallery = Array.isArray(v1.gallery) ? v1.gallery : [];
  const galleryCount = Math.max(rawGallery.length, fb.gallery.length);
  const galleryItems = [];
  for (let i = 0; i < galleryCount; i++) {
    let src = typeof rawGallery[i] === 'string' ? rawGallery[i].trim() : '';
    if (!schema.isLikelyImagePath(src)) {
      const editorEl = findBoundElement(editors, 'collection', 'gallery.' + i);
      const editorSrc = editorEl && typeof editorEl.src === 'string' ? editorEl.src.trim() : '';
      const htmlSrc = fb.gallery[i] ? fb.gallery[i].src : '';
      const repairedSrc = schema.isLikelyImagePath(editorSrc) ? editorSrc : htmlSrc;
      if (repairedSrc) {
        report.repaired.push({
          field: 'gallery[' + i + ']',
          from: src,
          to: repairedSrc
        });
        src = repairedSrc;
      }
    }
    if (src) {
      galleryItems.push({
        src,
        alt: (fb.gallery[i] && fb.gallery[i].alt) || 'Gallery image ' + (i + 1)
      });
    }
  }
  const colEls = editors.collection && Array.isArray(editors.collection.elements) ? editors.collection.elements : [];
  const prevBtn = colEls.find(el => el && el.role === 'gallery-prev');
  const nextBtn = colEls.find(el => el && el.role === 'gallery-next');
  const colExtras = extractExtras(editors.collection, [
    'sectionTitles.collection',
    'gallery.0', 'gallery.1', 'gallery.2', 'gallery.3',
    'gallery.4', 'gallery.5', 'gallery.6', 'gallery.7'
  ]).concat(extractExtras(editors.gallery, []));
  if (colExtras.length) report.preservedExtras.push({ section: 'collection', count: colExtras.length });
  sections.push({
    id: 'collection',
    kind: 'collection',
    visible: true,
    title: titles.collection || 'Discover our collection of The Homeless Alchemist',
    settings: { surface: 'default', layout: 'carousel' },
    data: {
      title: titles.collection || 'Discover our collection of The Homeless Alchemist',
      items: galleryItems,
      prevLabel: (prevBtn && prevBtn.content) || '‹',
      nextLabel: (nextBtn && nextBtn.content) || '›'
    },
    extras: colExtras
  });

  // 3.7 Identity (repair corrupted top-level img strings)
  const rawIdentity = Array.isArray(v1.identity) ? v1.identity : [];
  const identityItems = rawIdentity.map((item, idx) => {
    let imgSrc = item && typeof item.img === 'string' ? item.img.trim() : '';
    if (!schema.isLikelyImagePath(imgSrc)) {
      const editorEl = findBoundElement(editors, 'identity', 'identity.' + idx + '.img');
      const editorSrc = editorEl && typeof editorEl.src === 'string' ? editorEl.src.trim() : '';
      const htmlSrc = fb.identity[idx] ? fb.identity[idx].src : '';
      const repairedSrc = schema.isLikelyImagePath(editorSrc) ? editorSrc : htmlSrc;
      report.repaired.push({
        field: 'identity[' + idx + '].img',
        from: imgSrc,
        to: repairedSrc
      });
      imgSrc = repairedSrc;
    }
    return {
      title: item && typeof item.title === 'string' ? item.title : '',
      subtitle: item && typeof item.sub === 'string' ? item.sub : '',
      image: {
        src: imgSrc,
        alt: (fb.identity[idx] && fb.identity[idx].alt) || (item && item.title) || 'Identity'
      }
    };
  });
  const identityExtras = extractExtras(editors.identity, [
    'sectionTitles.identity',
    'identity.0.img', 'identity.1.img',
    'identity.0.title', 'identity.1.title'
  ]);
  if (identityExtras.length) report.preservedExtras.push({ section: 'identity', count: identityExtras.length });
  sections.push({
    id: 'identity',
    kind: 'identity',
    visible: true,
    title: titles.identity || 'Identity Pursuit.',
    settings: { surface: 'gold', layout: 'alternating' },
    data: {
      title: titles.identity || 'Identity Pursuit.',
      items: identityItems,
      closingText: fb.identityClosingText
    },
    extras: identityExtras
  });

  // 3.8 How to play
  const playExtras = extractExtras(editors.play, ['sectionTitles.play']);
  if (playExtras.length) report.preservedExtras.push({ section: 'play', count: playExtras.length });
  sections.push({
    id: 'play',
    kind: 'howto',
    visible: true,
    title: titles.play || 'How to play.',
    settings: { surface: 'default', layout: 'steps' },
    data: {
      title: titles.play || 'How to play.',
      lead: fb.play.lead,
      images: fb.play.images,
      steps: fb.play.steps
    },
    extras: playExtras
  });

  // 3.9 Subscribe
  const rawSub = v1.subscribe && typeof v1.subscribe === 'object' ? v1.subscribe : {};
  const subExtras = extractExtras(editors.subscribe, ['subscribe.title', 'subscribe.text']);
  if (subExtras.length) report.preservedExtras.push({ section: 'subscribe', count: subExtras.length });
  sections.push({
    id: 'subscribe',
    kind: 'subscribe',
    visible: true,
    title: rawSub.title || 'Subscribe.',
    settings: { surface: 'surface', layout: 'two-columns' },
    data: {
      title: rawSub.title || 'Subscribe.',
      text: rawSub.text || '',
      emailPlaceholder: fb.subscribe.emailPlaceholder,
      buttonLabel: fb.subscribe.buttonLabel,
      recipientEmail: fb.subscribe.recipientEmail,
      confirmationText: fb.subscribe.confirmationText
    },
    extras: subExtras
  });

  // 3.10 Contact
  const rawContact = v1.contact && typeof v1.contact === 'object' ? v1.contact : {};
  const contactExtras = extractExtras(editors.contact, ['sectionTitles.contact']);
  if (contactExtras.length) report.preservedExtras.push({ section: 'contact', count: contactExtras.length });
  sections.push({
    id: 'contact',
    kind: 'contact',
    visible: true,
    title: titles.contact || 'Contact us',
    settings: { surface: 'default', layout: 'two-columns' },
    data: {
      title: titles.contact || 'Contact us',
      displayEmail: rawContact.displayEmail || rawContact.email || '',
      email: rawContact.email || rawContact.displayEmail || '',
      phone: rawContact.phone || '',
      lead: fb.contact.lead,
      ctaLabel: fb.contact.ctaLabel,
      ctaHref: fb.contact.ctaHref,
      businessName: fb.contact.businessName,
      hoursHeading: fb.contact.hoursHeading,
      hours: fb.contact.hours
    },
    extras: contactExtras
  });

  // 3.11 Custom sections
  const rawCustoms = Array.isArray(v1.customSections) ? v1.customSections : [];
  rawCustoms.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const rawId = String(item.id || 'section-' + (idx + 1));
    const sectionId = rawId.startsWith('custom-') ? rawId : 'custom-' + rawId;
    const editor = editors[sectionId];
    const customExtras = extractExtras(editor, [
      'customSections.' + idx + '.image',
      'customSections.' + idx + '.videoUrl'
    ]);
    if (customExtras.length) report.preservedExtras.push({ section: sectionId, count: customExtras.length });

    let videoObj = null;
    if (item.videoUrl && String(item.videoUrl).trim()) {
      videoObj = schema.parseExternalVideo(item.videoUrl, item.title || 'Video');
      if (!videoObj) {
        report.warnings.push('Custom section ' + sectionId + ' videoUrl ignored (not YouTube/Vimeo): ' + item.videoUrl);
      }
    }

    sections.push({
      id: sectionId,
      kind: 'custom',
      visible: item.visible !== false,
      title: typeof item.title === 'string' ? item.title : 'Nueva sección',
      settings: {
        surface: 'custom',
        layout: item.layout || item.preset || item.template || 'split',
        background: schema.sanitizeHexColor(item.background, '#262626'),
        color: schema.sanitizeHexColor(item.color, '#f2f2f2'),
        font: item.font || 'sans'
      },
      data: {
        title: typeof item.title === 'string' ? item.title : '',
        text: typeof item.text === 'string' ? item.text : '',
        image: {
          src: typeof item.image === 'string' ? item.image.trim() : '',
          alt: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Imagen de la sección'
        },
        video: videoObj,
        align: ['left', 'center', 'right'].includes(item.align) ? item.align : 'left',
        spacing: Number.isFinite(Number(item.spacing)) ? Number(item.spacing) : 20,
        fontSize: Number.isFinite(Number(item.fontSize)) ? Number(item.fontSize) : 18,
        bold: item.bold === true,
        italic: item.italic === true,
        underline: item.underline === true,
        contentOrder: item.contentOrder || 'text-image'
      },
      extras: customExtras
    });
  });

  // 4. Deduplicated media catalog
  const mediaMap = new Map();
  function registerMedia(src, alt, section) {
    const clean = typeof src === 'string' ? src.trim() : '';
    if (!clean) return;
    if (!mediaMap.has(clean)) {
      const external = schema.isExternalUrl(clean);
      const entry = {
        id: 'media-' + (mediaMap.size + 1),
        src: clean,
        alt: alt || '',
        section,
        format: schema.detectImageFormat(clean),
        external
      };
      mediaMap.set(clean, entry);
      if (external) {
        report.externalMedia.push({ section, src: clean });
      }
    }
  }

  registerMedia(site.brand.logoSrc, site.brand.logoAlt, 'site');
  sections.forEach(sec => {
    const d = sec.data || {};
    if (Array.isArray(d.slides)) d.slides.forEach(s => registerMedia(s.src, s.alt, sec.id));
    if (d.banner) registerMedia(d.banner.src, d.banner.alt, sec.id);
    if (d.image) registerMedia(d.image.src, d.image.alt, sec.id);
    if (Array.isArray(d.images)) d.images.forEach(img => registerMedia(img.src, img.alt, sec.id));
    if (Array.isArray(d.items)) {
      d.items.forEach(item => {
        if (item.image) registerMedia(item.image.src, item.image.alt, sec.id);
        else if (item.src) registerMedia(item.src, item.alt, sec.id);
      });
    }
    if (Array.isArray(sec.extras)) {
      sec.extras.forEach(ex => {
        if (ex.src && schema.isLikelyImagePath(ex.src)) registerMedia(ex.src, ex.name || ex.id, sec.id);
      });
    }
  });

  const normalized = schema.normalizeContentV2({
    schemaVersion: schema.SCHEMA_VERSION,
    site,
    navigation,
    sections,
    media: [...mediaMap.values()]
  });
  const validation = schema.validateContentV2(normalized);
  report.validation = validation;

  return { content: normalized, report };
}

function parseArgs(argv) {
  const args = {
    input: 'content.json',
    output: 'content.json',
    html: 'index.html',
    dryRun: false,
    quiet: false
  };
  for (let i = 2; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--input' || token === '-i') args.input = argv[++i];
    else if (token === '--output' || token === '-o') args.output = argv[++i];
    else if (token === '--html') args.html = argv[++i];
    else if (token === '--dry-run') args.dryRun = true;
    else if (token === '--quiet' || token === '-q') args.quiet = true;
  }
  return args;
}

if (require.main === module) {
  const args = parseArgs(process.argv);
  const cwd = process.cwd();
  const inputPath = path.resolve(cwd, args.input);
  const outputPath = path.resolve(cwd, args.output);
  const htmlPath = args.html ? path.resolve(cwd, args.html) : null;

  const rawJson = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const html = htmlPath && fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';

  const { content, report } = migrateV1ToV2(rawJson, { html });

  if (!report.validation.valid) {
    console.error('Migration validation failed:', report.validation.errors);
    process.exit(1);
  }

  if (!args.dryRun) {
    fs.writeFileSync(outputPath, JSON.stringify(content, null, 2) + '\n', 'utf8');
  }

  if (!args.quiet) {
    console.log(JSON.stringify({
      status: args.dryRun ? 'dry-run-ok' : 'migrated',
      input: path.relative(cwd, inputPath),
      output: path.relative(cwd, outputPath),
      schemaVersion: content.schemaVersion,
      sectionsCount: content.sections.length,
      navigationCount: content.navigation.items.length,
      mediaCount: content.media.length,
      repairedCount: report.repaired.length,
      repaired: report.repaired,
      preservedExtras: report.preservedExtras,
      externalMedia: report.externalMedia,
      validationWarningsCount: report.validation.warnings.length
    }, null, 2));
  }
}

module.exports = {
  DEFAULT_HTML_FALLBACKS,
  extractHtmlFallbacks,
  migrateV1ToV2
};
