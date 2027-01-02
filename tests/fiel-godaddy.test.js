'use strict';

/* Faithful-GoDaddy-copy round (2026-12-31): hero slides in GoDaddy order,
 * collection product grid, reservations section (WhatsApp only), gold cookie
 * banner, How to play +2 images. Empty srcs are slots the panel task fills
 * after uploading the photos; the renderer must skip them, never break.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');

const ROOT = path.resolve(__dirname, '..');

function createMockDocument() {
  class MockStyle {
    constructor() {
      this._props = {};
    }
    setProperty(k, v) {
      this._props[k] = String(v);
    }
    getPropertyValue(k) {
      return this._props[k] || '';
    }
  }

  const doc = {};

  class MockNode {
    constructor(tagName) {
      this.tagName = String(tagName || '').toUpperCase();
      this.attrs = {};
      this.childNodes = [];
      this.style = new MockStyle();
      this.ownerDocument = doc;
      this._text = '';
      this.className = '';
    }
    setAttribute(name, value) {
      if (name === 'class') this.className = String(value);
      this.attrs[name] = String(value);
    }
    getAttribute(name) {
      if (name === 'class') return this.className;
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    }
    appendChild(child) {
      if (!child) return child;
      if (child.nodeType === 11) {
        child.childNodes.forEach(c => this.childNodes.push(c));
        child.childNodes = [];
        return child;
      }
      this.childNodes.push(child);
      return child;
    }
    set textContent(val) {
      this._text = String(val == null ? '' : val);
      this.childNodes = [];
    }
    get textContent() {
      if (!this.childNodes.length) return this._text;
      return this._text + this.childNodes.map(c => c.textContent).join('');
    }
    querySelector(selector) {
      return findAll(this, selector)[0] || null;
    }
    querySelectorAll(selector) {
      return findAll(this, selector);
    }
  }

  function matchesSelector(node, selector) {
    if (!node || !node.tagName) return false;
    if (selector.startsWith('#')) return node.getAttribute('id') === selector.slice(1);
    if (selector.startsWith('.')) return node.className.split(/\s+/).includes(selector.slice(1));
    return node.tagName.toLowerCase() === selector.toLowerCase();
  }

  function findAll(root, selector) {
    const results = [];
    for (const child of root.childNodes || []) {
      if (matchesSelector(child, selector)) results.push(child);
      results.push(...findAll(child, selector));
    }
    return results;
  }

  Object.assign(doc, {
    documentElement: new MockNode('html'),
    createElement(tag) {
      return new MockNode(tag);
    },
    createDocumentFragment() {
      const frag = new MockNode('#fragment');
      frag.nodeType = 11;
      return frag;
    }
  });

  return doc;
}

function renderRealContent() {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  renderer.renderSite(content, mount, {
    document: doc,
    assetBase: '',
    eagerMedia: false,
    showCookies: true
  });
  return { doc, mount, content };
}

function imgSrcs(node) {
  return (node.childNodes || [])
    .filter(c => c.tagName === 'IMG')
    .map(img => img.getAttribute('src'));
}

test('hero slides follow GoDaddy order; the first slot shows the published heart pattern', () => {
  const { mount, content } = renderRealContent();
  const heroSection = content.sections.find(s => s.kind === 'hero');
  assert.deepEqual(
    heroSection.data.slides.map(s => s.src),
    ['assets/media/7092-56-4x40-myb9pu23.webp', 'event-2.jpg', 'event-4.jpg', 'hero-1.jpg', 'gallery-1.jpg', 'gallery-2.jpg']
  );
  const hero = mount.querySelector('#hero');
  assert.ok(hero);
  // Slide 1 (heart pattern, published from the panel) renders first.
  assert.deepEqual(imgSrcs(hero), [
    'assets/media/7092-56-4x40-myb9pu23.webp',
    'event-2.jpg',
    'event-4.jpg',
    'hero-1.jpg',
    'gallery-1.jpg',
    'gallery-2.jpg'
  ]);
  // The held wings photo must not appear anywhere in the content.
  assert.equal(JSON.stringify(content).includes('458_63'), false);
  assert.equal(JSON.stringify(content).includes('alas-doradas'), false);
});

test('the five YouTube videos sit on the cards Ramses chose; event 1 stays without a video', () => {
  const { content } = renderRealContent();
  const events = content.sections.find(s => s.id === 'events').data.items;
  const identity = content.sections.find(s => s.id === 'identity').data.items;
  // Event 1 stays without a video (the renderer drops the empty field).
  assert.ok(!events[0].video);
  // The panel normalizes video links to parsed objects on publish
  // (provider/id/url/embedUrl/title); the ids are the pin.
  assert.equal(events[1].video.url, 'https://www.youtube.com/watch?v=lWUPPwAbsUk');
  assert.equal(events[1].video.id, 'lWUPPwAbsUk');
  assert.equal(events[2].video.url, 'https://www.youtube.com/watch?v=Zn-DwGNx_4o');
  assert.equal(events[2].video.id, 'Zn-DwGNx_4o');
  assert.equal(events[3].video.url, 'https://www.youtube.com/watch?v=mwn86UC3H9A');
  assert.equal(events[3].video.id, 'mwn86UC3H9A');
  assert.equal(identity[0].video.url, 'https://www.youtube.com/watch?v=Z7hQvSE4MJQ');
  assert.equal(identity[0].video.id, 'Z7hQvSE4MJQ');
  assert.equal(identity[1].video.url, 'https://www.youtube.com/watch?v=IM2QO2CEhxc');
  assert.equal(identity[1].video.id, 'IM2QO2CEhxc');
});

test('hero keeps Ramses panel edits merged with the videos (both buttons gold/large/square/striped)', () => {
  const { content } = renderRealContent();
  const hero = content.sections.find(s => s.kind === 'hero');
  assert.deepEqual(hero.data.buttons, [
    { id: 'hero-btn-1', label: 'Who are you?', href: '#welcome', style: 'gold', size: 'large', shadow: 'striped', shape: 'square', variant: '' },
    { id: 'hero-btn-2', label: 'Contact us', href: '#contact', style: 'gold', size: 'large', shadow: 'striped', shape: 'square', variant: '' }
  ]);
  assert.equal(hero.data.slides[2].alt, 'Introspection session');
  assert.deepEqual(hero.data.layout.title, { dx: -12, dy: -1 });
});

test('hero buttons are square with a square striped shadow, side by side on desktop and mobile', () => {
  const { mount, content } = renderRealContent();
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  // Square means radius 0, like GoDaddy — not the old 4px, not soft (14px).
  assert.ok(css.includes('.canvas-button-shape-square { border-radius: 0; }'),
    'square shape must be radius 0');
  assert.ok(css.includes('.canvas-button-shadow-striped::before {'));
  const striped = css.match(/\.canvas-button-shadow-striped::before \{[^}]*\}/);
  assert.ok(striped && striped[0].includes('border-radius: 0'),
    'the striped shadow must be square too, not rounded');
  // The rendered hero buttons carry the square shape and the striped shadow.
  const btns = mount.querySelector('.btns');
  assert.ok(btns);
  assert.equal(btns.childNodes.length, 2);
  btns.childNodes.forEach(node => {
    assert.ok(node.className.includes('canvas-button-shape-square'),
      'hero button must render square: ' + node.className);
    assert.ok(node.className.includes('canvas-button-shadow-striped'),
      'hero button must keep its striped shadow: ' + node.className);
    assert.ok(node.className.includes('canvas-button-gold'), 'hero button stays gold');
    assert.ok(node.className.includes('canvas-button-size-large'), 'hero button stays large');
  });
  // One row on mobile too: no wrap, smaller padding so both fit side by side.
  assert.ok(css.includes('@media (max-width: 560px) {'), 'mobile button rule must exist');
  assert.ok(css.includes('.hero .btns { flex-wrap: nowrap;'),
    'hero buttons must not stack on mobile');
  assert.ok(css.includes('.hero .btns .canvas-button-size-large { padding: .8rem .8rem;'),
    'hero buttons must shrink on mobile so both fit in one row');
});

test('Subscribe button is square like GoDaddy (Register, gold fill, striped shadow)', () => {
  const { mount } = renderRealContent();
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  const btn = css.match(/\.btn \{[^}]*\}/);
  assert.ok(btn, 'stylesheet must have a .btn rule');
  assert.ok(btn[0].includes('border-radius: 0'), 'Subscribe button (.btn) must be square');
  const form = mount.querySelector('#sub');
  assert.ok(form);
  const submit = form.childNodes.find(c => c.tagName === 'BUTTON');
  assert.ok(submit);
  assert.equal(submit.className, 'btn');
  assert.equal(submit.textContent, 'Register');
  // .btn already carries the gold ::after fill and the striped ::before shadow.
  assert.ok(css.includes('.btn::after {'));
  assert.ok(css.includes('.btn::before {'));
});

test('promo is 20% in both places: gold strip and Subscribe text', () => {
  const { mount, content } = renderRealContent();
  assert.ok(content.site.promo.text.includes('20%'), 'gold promo strip must say 20%');
  const subscribe = content.sections.find(s => s.id === 'subscribe');
  assert.ok(subscribe.data.text.includes('20%'), 'Subscribe text must say 20%');
  assert.equal(subscribe.data.text.includes('10%'), false,
    'Subscribe must no longer say 10%');
  const section = mount.querySelector('#subscribe');
  assert.ok(section);
  assert.ok(section.textContent.includes('20%'), 'rendered Subscribe must show 20%');
});

test('collection keeps its 1/9 carousel; the product grid renders after Identity, not under the carousel', () => {
  const { mount, content } = renderRealContent();
  const collection = mount.querySelector('#collection');
  assert.ok(collection);
  assert.equal(mount.querySelector('#gc').textContent, '1/9');
  // The carousel is untouched and holds no grid anymore.
  assert.equal(collection.querySelector('.grid'), null);
  // GoDaddy has the grid under the closing text after Identity.
  const identity = mount.querySelector('#identity');
  assert.ok(identity);
  const grid = identity.querySelector('.grid');
  assert.ok(grid);
  const closing = identity.querySelector('.identity-closing');
  assert.ok(closing);
  const wrap = identity.querySelector('.wrap');
  assert.ok(wrap);
  assert.ok(wrap.childNodes.indexOf(closing) < wrap.childNodes.indexOf(grid),
    'the grid must come after the closing text inside Identity');
  // All 9 grid photos render, including the 2 published from the panel (box, phone).
  assert.equal(imgSrcs(grid).length, 9);
  assert.deepEqual(imgSrcs(grid), [
    'gallery-3.jpg',
    'gallery-4.jpg',
    'gallery-5.jpg',
    'gallery-6.jpg',
    'gallery-7.jpg',
    'gallery-9.jpg',
    'marketing.jpg',
    'assets/media/2091-62-ktbc-myb9t7jb.webp',
    'assets/media/2032-64-hh1k-myb9tme8.webp'
  ]);
  assert.equal(content.sections.find(s => s.kind === 'collection').data.grid.length, 9);
});

test('collection carousel shows GoDaddy 9 distinct photos in order, no repeats', () => {
  const { mount, content } = renderRealContent();
  const items = content.sections.find(s => s.kind === 'collection').data.items;
  // GoDaddy order 1/9-9/9: banners, collage, posters, banners, murals,
  // banners, mall posters, banners, bearded man. No photo repeats.
  assert.deepEqual(items.map(i => i.src), [
    'assets/media/carousel-banners-fence-1.webp',
    'assets/media/carousel-collage.webp',
    'gallery-2.jpg',
    'assets/media/carousel-banners-lime.webp',
    'gallery-1.jpg',
    'assets/media/carousel-banners-suit.webp',
    'assets/media/carousel-mall-posters.webp',
    'assets/media/carousel-banners-lion.webp',
    'assets/media/carousel-banners-beard.webp'
  ]);
  assert.deepEqual(items.map(i => i.alt), [
    "Outdoor banners: pink, purple, blue and a woman's face",
    'Collage: UNMASK t-shirt, masquerade party and Instagram comments',
    'The Jester and The Creator posters',
    "Outdoor banners: lime green, beige and a young woman's portrait",
    'Archetype wall art',
    'Outdoor banners: orange, blue and purple, suited man and smiling young woman',
    'Framed posters in a shopping mall by the escalators',
    'Outdoor banners: blue lion, red face and green, suited man on the phone',
    'Outdoor banners: green and blue, bearded older man'
  ]);
  assert.equal(new Set(items.map(i => i.src)).size, 9);
  // The old 9th-slot repeat (gallery-2 twice) is gone.
  assert.equal(items.filter(i => i.src === 'gallery-2.jpg').length, 1);
  // The rendered track shows the same 9 photos and the counter reads 1/9.
  const collection = mount.querySelector('#collection');
  assert.ok(collection);
  assert.equal(mount.querySelector('#gc').textContent, '1/9');
  assert.deepEqual(imgSrcs(collection.querySelector('#track')), items.map(i => i.src));
  // The 7 new photos are registered in the media list.
  const mediaSrcs = content.media.map(m => m.src);
  [
    'assets/media/carousel-banners-fence-1.webp',
    'assets/media/carousel-collage.webp',
    'assets/media/carousel-banners-lime.webp',
    'assets/media/carousel-banners-suit.webp',
    'assets/media/carousel-mall-posters.webp',
    'assets/media/carousel-banners-lion.webp',
    'assets/media/carousel-banners-beard.webp'
  ].forEach(src => assert.ok(mediaSrcs.includes(src), src + ' must be in the media list'));
});

test('carousel counter reaches the total at the end (desktop stopped at 8/9)', () => {
  // Found live on desktop 2027-01-01 (Preview 6vc3n1bb9, 1920 px): the
  // collection counter started at 1/9, photos in order, no repeats, but
  // pressing Next stopped at 8/9 — photos 8 and 9 fully visible side by
  // side. On a wide screen the last photo never becomes the first visible
  // one, so round(scrollLeft / step) + 1 stops one short. The counter must
  // read the total once the track is scrolled to the end.
  require('../src/public-app.js');
  const { carouselCounterIndex } = globalThis.AlchemistPublicApp;
  // Desktop geometry from the live check: 9 photos, 480 px + 16 px gap
  // (step 496), track 4448 px wide, ~1100 px visible, max scroll 3348.
  // The old formula reads 8 there (round(3348 / 496) + 1); the counter
  // must read 9.
  assert.equal(carouselCounterIndex(3348, 1100, 4448, 9, 496), 9);
  assert.equal(carouselCounterIndex(3346, 1100, 4448, 9, 496), 9); // 2 px of slack
  assert.equal(carouselCounterIndex(0, 1100, 4448, 9, 496), 1);
  assert.equal(carouselCounterIndex(496, 1100, 4448, 9, 496), 2);
  assert.equal(carouselCounterIndex(99999, 1100, 4448, 9, 496), 9); // never past the total
  // Marketing gallery shares the same wiring: 15 pages, 736 px + 16 px gap.
  assert.equal(carouselCounterIndex(10164, 1100, 11264, 15, 752), 15);
  assert.equal(carouselCounterIndex(0, 1100, 11264, 15, 752), 1);
  // The scroll handler actually uses the helper.
  const appSrc = fs.readFileSync(path.join(ROOT, 'src', 'public-app.js'), 'utf8');
  assert.ok(appSrc.includes('carouselCounterIndex(track.scrollLeft'), 'scroll handler uses the counter helper');
});

test('the collection grid does not render after Events, only after Identity', () => {
  const { mount } = renderRealContent();
  const events = mount.querySelector('#events');
  assert.ok(events);
  assert.equal(events.querySelector('.grid'), null);
});

test('collection grid renders nothing when every grid item is still empty', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = schema.createDefaultContentV2();
  content.sections = [{
    id: 'collection',
    kind: 'collection',
    visible: true,
    title: 'Collection',
    data: {
      title: 'Collection',
      items: [{ src: 'gallery-1.jpg', alt: '' }],
      grid: [{ src: '', alt: 'Box' }, { src: '', alt: 'Phone' }]
    }
  }, {
    id: 'identity',
    kind: 'identity',
    visible: true,
    title: 'Identity Pursuit.',
    data: {
      title: 'Identity Pursuit.',
      items: [],
      closingText: 'Discover our collection.'
    }
  }];
  renderer.renderSite(content, mount, { document: doc, showCookies: false });
  assert.equal(mount.querySelector('.grid'), null);
  assert.equal(mount.querySelector('#gc').textContent, '1/1');
});

test('reservations section renders between Subscribe and Contact with a WhatsApp button only', () => {
  const { mount } = renderRealContent();
  const res = mount.querySelector('#reservations');
  assert.ok(res);
  assert.ok(res.textContent.includes('Reservations.'));
  const links = res.querySelectorAll('a');
  assert.equal(links.length, 1);
  assert.equal(links[0].getAttribute('href'), 'https://wa.me/33786642454');
  assert.equal(links[0].textContent, 'Book on WhatsApp');
  assert.equal(links[0].getAttribute('target'), '_blank');
  const order = mount.querySelector('main').querySelectorAll('section')
    .map(s => s.getAttribute('id'));
  assert.ok(order.indexOf('reservations') === order.indexOf('subscribe') + 1);
  assert.ok(order.indexOf('reservations') === order.indexOf('contact') - 1);
});

test('reservations WhatsApp button keeps white text on its gold fill', () => {
  const { mount } = renderRealContent();
  const res = mount.querySelector('#reservations');
  assert.ok(res);
  // The button sits in the centered wrap, where plain links are gold.
  const wrap = res.querySelector('.wrap');
  assert.ok(wrap);
  assert.ok(wrap.className.split(/\s+/).includes('ctr'));
  const btn = res.querySelectorAll('a')[0];
  assert.ok(btn);
  assert.ok(btn.className.split(/\s+/).includes('btn'));
  assert.equal(btn.textContent, 'Book on WhatsApp');
  assert.equal(btn.getAttribute('href'), 'https://wa.me/33786642454');
  // The stylesheet must override `.ctr a` for buttons, or the label renders
  // gold (#d4a82a) on the gold button fill (#b8860b) and is unreadable.
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  assert.ok(css.includes('.ctr a.btn { color: #fff; }'),
    'stylesheet must give .btn links white text inside .ctr');
});

test('how to play carries 5 images in data; all 5 render', () => {
  const { mount, content } = renderRealContent();
  const play = content.sections.find(s => s.kind === 'howto');
  assert.equal(play.data.images.length, 5);
  const section = mount.querySelector('#play');
  const ph = section.querySelector('.ph');
  assert.ok(ph);
  assert.equal(imgSrcs(ph).length, 5);
  // Images follow the steps as far as 5 photos can: board (step 1),
  // shuffle+fan (step 2), voting chips (steps 4/5), board in play (step 5),
  // plus a second fan-out shot that duplicates step 2's theme. Steps 3, 6
  // and 7 have no photo; the numbers are baked into the photos.
  assert.deepEqual(imgSrcs(ph), ['play-2.jpg', 'play-3.jpg', 'play-1.jpg', 'assets/media/6481-57-dgm2-myb9rs1x.webp', 'assets/media/6482-58-j1ti-myb9scy2.webp']);
});

test('orphan hero photos leave the media listing (files stay) and media-9 is relabelled in English', () => {
  const { content } = renderRealContent();
  const listed = content.media.map(m => m.src);
  ['hero-2.jpg', 'hero-3.jpg', 'hero-4.jpg', 'hero-6.jpg'].forEach(src => {
    assert.equal(listed.includes(src), false, src + ' must leave the media listing');
    assert.ok(fs.existsSync(path.join(ROOT, src)), src + ' file stays on the branch');
  });
  // hero-5.jpg was never listed: it stays unlisted, as before.
  assert.equal(listed.includes('hero-5.jpg'), false);
  const media9 = content.media.find(m => m.id === 'media-9');
  assert.ok(media9);
  assert.equal(media9.src, 'identity-1.jpg');
  assert.equal(media9.section, 'identity');
  assert.equal(media9.alt, 'The UNMASK game box');
});

test('cookie banner renders gold with Accept/Decline from the existing cookie data', () => {
  const { mount, content } = renderRealContent();
  const bar = mount.querySelector('#cookies');
  assert.ok(bar);
  assert.ok(bar.textContent.includes(content.site.cookies.message));
  assert.equal(mount.querySelector('#yes').textContent, 'Accept');
  assert.equal(mount.querySelector('#no').textContent, 'Decline');
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  assert.ok(css.includes('#cookies {'));
  assert.ok(css.includes('background: var(--gold);'), 'cookie banner must be gold, not dark');
  // Cookie buttons are identical to the dark hero button ("Contact us"):
  // dark fill, light text, square corners, striped shadow, gold border
  // (the banner is an offer, so the gold edge fits) — not gold fill.
  assert.ok(css.includes('#cookies .btn::after { background: #0b1f3a; }'),
    'cookie buttons must have the same dark fill as the "Contact us" button');
  assert.ok(css.includes('#cookies .btn { padding: .6rem 1.3rem; background: transparent; color: #f4e9d0; border: 2px solid var(--gold-hi); border-radius: 0; }'),
    'cookie buttons must be dark with light text, a gold border and square corners');
  assert.ok(css.includes('#cookies .btn:hover::after { background: #0b1f3a; }'),
    'cookie buttons must stay dark on hover');
  assert.equal(css.includes('#cookies .btn::before, #cookies .btn::after { content: none; }'), false,
    'cookie buttons must keep the striped shadow (no content: none)');
  assert.equal(mount.querySelector('#yes').className, 'btn');
  assert.equal(mount.querySelector('#no').className, 'btn');
});

test('header logo img has no CSS outline: the gold outline lives in the logo file, only around the navy MASK', () => {
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  const rule = css.match(/\.brand img \{[^}]*\}/);
  assert.ok(rule, 'stylesheet must have a .brand img rule');
  assert.ok(!rule[0].includes('drop-shadow'), 'no drop-shadow: it would outline the gold letters too and make them look thick');
  assert.ok(!rule[0].includes('box-shadow'), 'no box-shadow: it would box the letters in a rectangle');
  assert.ok(rule[0].includes('height: 3.4rem'), 'logo size must stay 3.4rem');
});

test('menu Home link is bright gold like metal, not flat mustard gold', () => {
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  assert.ok(css.includes('--gold-grad: linear-gradient(180deg, #fff0be 0%, #f2c45b 48%, #c48d28 100%);'), 'bright-gold gradient must be defined (same as the login title)');
  const rule = css.match(/#nav a \.home-link-text \{[^}]*\}/);
  assert.ok(rule, 'stylesheet must have a #nav a .home-link-text rule');
  // Diagonal multi-band gradient on a span fitted to the word, not on
  // the whole link: the link spans the full menu row, so a gradient on
  // it would only show a flat middle slice on the small letters (seen
  // live on ls1te0y9h and mkz4suv2x).
  assert.ok(rule[0].includes('background: linear-gradient(115deg, #fff0be 0%, #f2c45b 30%, #c48d28 55%, #f9e08a 80%, #c48d28 100%);'), 'Home text must use the diagonal multi-band gold gradient');
  assert.ok(rule[0].includes('background-clip: text;'), 'gradient must clip to the text so it shines like metal');
  assert.ok(rule[0].includes('color: transparent;'), 'text color must be transparent for the gradient to show');
  const hover = css.match(/#nav a:hover \.home-link-text \{[^}]*\}/);
  assert.ok(hover, 'stylesheet must have a #nav a:hover .home-link-text rule');
  assert.ok(!hover[0].includes('background:'), 'hover must not set a background: it would hide the gradient and the transparent text');
});

test('schema accepts the reservations kind and empty hero slide srcs', () => {
  assert.ok(schema.SECTION_KINDS.includes('reservations'));
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  const normalized = schema.normalizeContentV2(content);
  assert.equal(normalized.sections.find(s => s.id === 'reservations').kind, 'reservations');
  const validation = schema.validateContentV2(normalized);
  assert.equal(validation.valid, true, validation.errors.join(' | '));
  const bad = schema.createDefaultContentV2();
  bad.sections = [{
    id: 'reservations', kind: 'reservations', visible: true, title: 'R',
    data: { title: 'R', text: 'T', buttonLabel: 'B', buttonHref: 'javascript:alert(1)' }
  }];
  assert.equal(schema.validateContentV2(bad).valid, false);
});

test('marketing link still points at the GoDaddy-hosted 15-page PDF', () => {
  const { mount, content } = renderRealContent();
  const marketing = content.sections.find(s => s.kind === 'marketing');
  assert.equal(
    marketing.data.linkHref,
    'https://img1.wsimg.com/blobby/go/65c21e5d-153e-46c2-9a61-1bb898f4c4bd/documento_x5f_optimizado_x5f_30mb.pdf'
  );
  const section = mount.querySelector('#marketing');
  const link = section.querySelectorAll('a')[0];
  assert.ok(link);
  assert.equal(link.getAttribute('href'), marketing.data.linkHref);
  assert.equal(link.textContent, 'Marketing ›');
});

test('marketing renders the 15-page PDF viewer gallery (1/15) instead of the single image', () => {
  const { mount, content } = renderRealContent();
  const marketing = content.sections.find(s => s.kind === 'marketing');
  assert.equal(marketing.data.pages.length, 15);
  assert.equal(marketing.data.pages[0].src, 'assets/media/marketing-p01.webp');
  assert.equal(marketing.data.pages[14].src, 'assets/media/marketing-p15.webp');
  assert.equal(marketing.data.pages[0].alt, 'UNMASK creative presentation, page 1 of 15');
  const section = mount.querySelector('#marketing');
  assert.ok(section);
  // The gallery uses its own IDs so it never fights the collection carousel.
  const track = section.querySelector('#mtrack-marketing');
  assert.ok(track);
  assert.deepEqual(imgSrcs(track), marketing.data.pages.map(p => p.src));
  assert.equal(section.querySelector('#mc-marketing').textContent, '1/15');
  assert.ok(section.querySelector('#mp-marketing'));
  assert.ok(section.querySelector('#mn-marketing'));
  assert.equal(section.querySelector('#mp-marketing').getAttribute('aria-label'), 'Previous');
  assert.equal(section.querySelector('#mn-marketing').getAttribute('aria-label'), 'Next');
  // The single image is replaced in the render (it stays in the data/repo).
  const allImgs = section.querySelectorAll('img').map(img => img.getAttribute('src'));
  assert.equal(allImgs.includes('marketing.jpg'), false);
  assert.equal(allImgs.length, 15);
  // The PDF download link is kept.
  const link = section.querySelectorAll('a')[0];
  assert.equal(link.getAttribute('href'), marketing.data.linkHref);
});

test('marketing without pages falls back to the single image', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = schema.createDefaultContentV2();
  content.sections = [{
    id: 'marketing',
    kind: 'marketing',
    visible: true,
    title: 'Marketing',
    data: {
      title: 'Marketing',
      linkLabel: 'Marketing ›',
      linkHref: 'https://example.com/doc.pdf',
      image: { src: 'marketing.jpg', alt: 'UNMASK merchandise' }
    }
  }];
  renderer.renderSite(content, mount, { document: doc, showCookies: false });
  const section = mount.querySelector('#marketing');
  assert.ok(section);
  assert.equal(section.querySelector('#mtrack-marketing'), null);
  const allImgs = section.querySelectorAll('img').map(img => img.getAttribute('src'));
  assert.equal(allImgs.includes('marketing.jpg'), true);
});

test('schema: marketing pages are normalized and an unsafe page src is flagged', () => {
  const good = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: [{
      id: 'marketing', kind: 'marketing', visible: true, title: 'M',
      data: { title: 'M', pages: [{ src: 'assets/media/marketing-p01.webp', alt: 'Page 1' }] }
    }]
  });
  assert.deepEqual(good.sections[0].data.pages, [{ src: 'assets/media/marketing-p01.webp', alt: 'Page 1' }]);
  const bad = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: [{
      id: 'marketing', kind: 'marketing', visible: true, title: 'M',
      data: { title: 'M', pages: [{ src: 'javascript:alert(1)', alt: 'Bad' }] }
    }]
  });
  assert.equal(schema.validateContentV2(bad).valid, false);
});

test('the other custom sections still render exactly as before', () => {
  const { mount } = renderRealContent();
  assert.ok(mount.querySelector('#custom-section-1797770049881'));
  assert.ok(mount.querySelector('#custom-section-1797919111126'));
  assert.ok(mount.querySelector('#custom-section-1798589872540'));
  const ritual = mount.querySelector('#custom-section-1798589872540');
  assert.ok(ritual.textContent.includes('Ritual de la semana'));
});

test('header is black like GoDaddy and v1, with a light hamburger and a bright-gold cart', () => {
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  const headerRule = css.match(/header\.site-header \{[^}]*\}/);
  assert.ok(headerRule);
  assert.ok(headerRule[0].includes('background: #161616;'),
    'header must be the v1 black #161616, not white');
  const menuRule = css.match(/#menu \{[^}]*\}/);
  assert.ok(menuRule);
  assert.ok(menuRule[0].includes('color: #f2f2f2;'),
    'hamburger must be light on the black header');
  // The gold promo strip above the header stays.
  assert.ok(css.includes('.promo {'));
  assert.ok(css.includes('background: var(--gold);'));
  // The logo keeps no CSS filter or shadow fighting its baked-in gold outline.
  const logoRule = css.match(/\.brand img \{[^}]*\}/);
  assert.ok(logoRule);
  assert.equal(logoRule[0].includes('filter'), false);
  assert.equal(logoRule[0].includes('drop-shadow'), false);
});

test('hero has only two buttons; the shop is a cart icon in the header next to the menu', () => {
  const { mount, content } = renderRealContent();

  // Hero: only "Who are you?" and "Contact us" — no "Tienda" button (GoDaddy live shows 2).
  const heroSection = content.sections.find(s => s.kind === 'hero');
  assert.deepEqual(heroSection.data.buttons.map(b => b.label), ['Who are you?', 'Contact us']);
  const hero = mount.querySelector('#hero');
  const heroBtns = hero.querySelector('.btns');
  assert.ok(heroBtns);
  assert.deepEqual(heroBtns.childNodes.map(b => b.textContent), ['Who are you?', 'Contact us']);

  // Header: a cart icon link sits next to the hamburger, in the same actions row.
  const header = mount.querySelector('.site-header');
  assert.ok(header);
  const actions = header.querySelector('.header-actions');
  assert.ok(actions);
  assert.deepEqual(actions.childNodes.map(n => n.getAttribute('id')), ['cart', 'menu']);
  const cart = header.querySelector('#cart');
  assert.ok(cart);
  assert.equal(cart.getAttribute('href'), '#subscribe');
  assert.equal(cart.getAttribute('aria-label'), 'Tienda');
  const svg = cart.querySelector('svg');
  assert.ok(svg);
  assert.equal(svg.getAttribute('viewBox'), '0 0 24 24');
  assert.equal(svg.querySelectorAll('path').length, 1);
  assert.equal(svg.querySelectorAll('path')[0].getAttribute('d'),
    'M3 3h2l2.5 12.5a2 2 0 0 0 2 1.5h8.5a2 2 0 0 0 2-1.6L21.5 7H6');
  assert.equal(svg.querySelectorAll('circle').length, 2);

  // The "Tienda" menu link stays — only the hero button is gone.
  const nav = header.querySelector('#nav');
  assert.ok(nav.querySelectorAll('a').map(a => a.textContent).includes('Tienda'));

  // The icon must be visible on the black header: bright gold, and the
  // hamburger light — the old navy #1b315e is invisible on black.
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  assert.ok(css.includes('.header-actions {'), 'stylesheet must lay out the header actions row');
  assert.ok(/\.cart-btn \{[^}]*color: #f2c45b;[^}]*\}/.test(css),
    'cart icon must be bright gold on the black header');
  assert.ok(css.includes('.cart-btn svg { width: 1.55rem; height: 1.55rem;'));
});
