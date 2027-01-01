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
  assert.equal(events[1].video, 'https://www.youtube.com/watch?v=lWUPPwAbsUk');
  assert.equal(events[2].video, 'https://www.youtube.com/watch?v=Zn-DwGNx_4o');
  assert.equal(events[3].video, 'https://www.youtube.com/watch?v=mwn86UC3H9A');
  assert.equal(identity[0].video, 'https://www.youtube.com/watch?v=Z7hQvSE4MJQ');
  assert.equal(identity[1].video, 'https://www.youtube.com/watch?v=IM2QO2CEhxc');
});

test('hero keeps Ramses panel edits merged with the videos (both buttons gold/large/soft/striped)', () => {
  const { content } = renderRealContent();
  const hero = content.sections.find(s => s.kind === 'hero');
  assert.deepEqual(hero.data.buttons, [
    { id: 'hero-btn-1', label: 'Who are you?', href: '#welcome', style: 'gold', size: 'large', shadow: 'striped', shape: 'soft', variant: '' },
    { id: 'hero-btn-2', label: 'Contact us', href: '#contact', style: 'gold', size: 'large', shadow: 'striped', shape: 'soft', variant: '' }
  ]);
  assert.equal(hero.data.slides[2].alt, 'Sesión de introspección');
  assert.deepEqual(hero.data.layout.title, { dx: -12, dy: -1 });
});

test('collection keeps its 1/9 carousel and renders the product grid below it', () => {
  const { mount, content } = renderRealContent();
  const collection = mount.querySelector('#collection');
  assert.ok(collection);
  assert.equal(mount.querySelector('#gc').textContent, '1/9');
  const grid = mount.querySelector('.grid');
  assert.ok(grid);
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
  assert.deepEqual(imgSrcs(ph), ['play-2.jpg', 'play-1.jpg', 'play-3.jpg', 'assets/media/6481-57-dgm2-myb9rs1x.webp', 'assets/media/6482-58-j1ti-myb9scy2.webp']);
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
  assert.ok(css.includes('#cookies #yes { background: #0b1f3a;'));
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

test('the other custom sections still render exactly as before', () => {
  const { mount } = renderRealContent();
  assert.ok(mount.querySelector('#custom-section-1797770049881'));
  assert.ok(mount.querySelector('#custom-section-1797919111126'));
  assert.ok(mount.querySelector('#custom-section-1798589872540'));
  const ritual = mount.querySelector('#custom-section-1798589872540');
  assert.ok(ritual.textContent.includes('Ritual de la semana'));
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

  // The icon must be visible on the white header: navy, same as the hamburger.
  const css = fs.readFileSync(path.join(ROOT, 'shared/public.css'), 'utf8');
  assert.ok(css.includes('.header-actions {'), 'stylesheet must lay out the header actions row');
  assert.ok(/\.cart-btn \{[^}]*color: #1b315e;[^}]*\}/.test(css),
    'cart icon must be navy on the white header');
  assert.ok(css.includes('.cart-btn svg { width: 1.55rem; height: 1.55rem;'));
});
