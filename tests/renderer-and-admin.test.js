'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');
const mediaWebp = require('../admin/media-webp.js');
const ghClient = require('../admin/github-client.js');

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

test('shared/renderer.js renders full content.json v2 safely without innerHTML', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));

  renderer.renderSite(content, mount, {
    document: doc,
    assetBase: '',
    eagerMedia: false,
    showCookies: true
  });

  const promo = mount.querySelector('.promo');
  assert.ok(promo);
  assert.equal(promo.textContent, content.site.promo.text);

  const navLinks = mount.querySelector('#nav').querySelectorAll('a');
  assert.equal(navLinks.length, 6);
  // El botón de inicio (Home) lleva la clase del oro brillante en un
  // span ajustado a la palabra. (className, no classList: los dobles
  // de prueba no la implementan.)
  assert.equal(navLinks[0].textContent, 'Home');
  const homeSpan = navLinks[0].querySelector('span');
  assert.ok(homeSpan, 'Home must wrap its label in a span');
  assert.ok(homeSpan.className.includes('home-link-text'), 'Home span must carry the bright-gold class');
  assert.ok(!navLinks[1].querySelector('span'), 'only Home gets the bright-gold span');

  const main = mount.querySelector('main');
  assert.ok(main);
  const renderedSections = main.querySelectorAll('section');
  // 10 fixed <section> elements + 3 custom sections (two "Nueva sección"
  // + "Ritual de la semana") = 13; the hero is a div, not a section.
  assert.equal(renderedSections.length, 13);
  assert.ok(main.querySelector('#hero'));
  assert.ok(main.querySelector('#welcome'));
  assert.ok(main.querySelector('#video'));
  assert.ok(main.querySelector('#marketing'));
  assert.ok(main.querySelector('#events'));
  assert.ok(main.querySelector('#collection'));
  assert.ok(main.querySelector('#identity'));
  assert.ok(main.querySelector('#play'));
  assert.ok(main.querySelector('#subscribe'));
  assert.ok(main.querySelector('#reservations'));
  assert.ok(main.querySelector('#contact'));
  assert.ok(main.querySelector('#custom-section-1797770049881'));
  assert.ok(main.querySelector('#custom-section-1798589872540'));

  const vidIframe = mount.querySelector('#vid-video');
  assert.ok(vidIframe);
  assert.equal(vidIframe.getAttribute('data-src'), 'https://www.youtube-nocookie.com/embed/s8nFACrLxr0');
  assert.equal(mount.querySelector('footer').textContent, content.site.footer.copyright);
});

test('shared/renderer.js blocks unsafe hrefs and non-YouTube/Vimeo video URLs', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const malicious = schema.createDefaultContentV2();
  malicious.navigation.items = [
    { id: 'bad', label: '<script>alert(1)</script>', href: 'javascript:alert(1)', visible: true },
    { id: 'ok', label: 'Safe', href: '#welcome', visible: true }
  ];
  malicious.sections = [
    {
      id: 'vid1',
      kind: 'video',
      visible: true,
      title: 'Test Video',
      data: {
        title: 'Test Video',
        subtitle: 'Sub',
        video: { url: 'https://evil.example/video.mp4' }
      }
    }
  ];

  renderer.renderSite(malicious, mount, { document: doc, eagerMedia: true });
  const navLinks = mount.querySelector('#nav').querySelectorAll('a');
  assert.equal(navLinks.length, 1);
  assert.equal(navLinks[0].getAttribute('href'), '#welcome');
  assert.equal(mount.querySelectorAll('iframe').length, 0);
});

test('shared/renderer.js supports onlySectionId and assetBase for admin preview', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));

  renderer.renderSite(content, mount, {
    document: doc,
    assetBase: '../',
    onlySectionId: 'welcome',
    showCookies: false
  });

  const sections = mount.querySelector('main').querySelectorAll('section');
  assert.equal(sections.length, 1);
  assert.equal(sections[0].getAttribute('id'), 'welcome');
  assert.equal(mount.querySelector('#cookies'), null);
  assert.equal(mount.querySelector('.brand').querySelector('img').getAttribute('src'), '../logo-unmask.png');
});

test('admin/media-webp.js slugifies paths, scales dimensions, and encodes base64', () => {
  assert.equal(mediaWebp.slugifyFilename('Foto Acción #1 (Final).PNG'), 'foto-accion-1-final');
  assert.equal(mediaWebp.buildMediaPath('Hero Banner.jpg', 'abc123'), 'assets/media/hero-banner-abc123.webp');
  assert.deepEqual(mediaWebp.computeTargetDimensions(3200, 1600, 1600, 1600), { width: 1600, height: 800 });
  assert.deepEqual(mediaWebp.computeTargetDimensions(800, 600, 1600, 1600), { width: 800, height: 600 });
  assert.equal(mediaWebp.formatBytes(1536), '1.5 KB');
  assert.equal(mediaWebp.bytesToBase64(new Uint8Array([72, 105])), 'SGk=');
});

test('admin/github-client.js manages token isolation, UTF-8 base64, validation guard, and publish flow', async () => {
  const encoded = ghClient.encodeUtf8Base64('Alquimista © Año 2026');
  assert.equal(ghClient.decodeUtf8Base64(encoded), 'Alquimista © Año 2026');

  const store = () => {
    const map = new Map();
    return {
      getItem: k => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: k => map.delete(k)
    };
  };
  const storages = { session: store(), local: store() };
  ghClient.saveToken('tok_session', 'session', storages);
  assert.equal(storages.session.getItem('alchemist_gh_token_v2'), 'tok_session');
  assert.equal(storages.local.getItem('alchemist_gh_token_v2'), null);

  ghClient.saveToken('tok_local', 'local', storages);
  assert.equal(storages.session.getItem('alchemist_gh_token_v2'), null);
  assert.equal(storages.local.getItem('alchemist_gh_token_v2'), 'tok_local');
  ghClient.clearToken(storages);
  assert.equal(ghClient.loadToken('local', storages), '');

  let fetchCalls = 0;
  await assert.rejects(
    () => ghClient.publishChanges({
      config: ghClient.DEFAULT_CONFIG,
      token: 'tok',
      content: { schemaVersion: 2, site: { title: '' }, navigation: { items: [] }, sections: [], media: [] },
      fetchImpl: async () => {
        fetchCalls += 1;
        throw new Error('Should not call network');
      }
    }),
    /Validación v2 fallida/
  );
  assert.equal(fetchCalls, 0);

  const calls = [];
  const validContent = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  const mockFetch = async (url, init) => {
    calls.push({ url, method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null });
    if (init.method === 'PUT') {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          content: { sha: 'newsha123' },
          commit: { html_url: 'https://github.com/RamsesAupart/the-homeless-alchemist/commit/abc' }
        })
      };
    }
    if (url.includes('assets/media/pic.webp')) {
      return { ok: false, status: 404, json: async () => ({ message: 'Not Found' }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ sha: 'oldsha' })
    };
  };

  const res = await ghClient.publishChanges({
    config: ghClient.DEFAULT_CONFIG,
    token: 'pat_test',
    content: validContent,
    pendingUploads: [{ path: 'assets/media/pic.webp', base64: 'UklGRg==' }],
    commitMessage: 'test commit',
    fetchImpl: mockFetch
  });

  assert.deepEqual(res.uploadedPaths, ['assets/media/pic.webp']);
  assert.equal(res.commitUrl, 'https://github.com/RamsesAupart/the-homeless-alchemist/commit/abc');
  assert.equal(calls.filter(c => c.method === 'PUT').length, 2);
});

// ---------------------------------------------------------------------------
// Section reorder: schema.moveSection (the ↑ / ↓ arrows in the Secciones list)
// ---------------------------------------------------------------------------

function reorderFixtures() {
  return [
    {
      id: 'hero',
      kind: 'hero',
      title: 'Hero',
      data: { title: 'Hero', layout: { title: { dx: 40, fontFamily: 'serif' } } },
      extras: [{ id: 'extra-1', type: 'text', content: 'Nota', visible: true, geometry: { x: 40, y: 60, w: 200, h: 50, z: 3 } }]
    },
    { id: 'welcome', kind: 'welcome', title: 'Welcome', data: { title: 'Welcome' } },
    { id: 'contact', kind: 'contact', title: 'Contact', data: { title: 'Contact' } }
  ];
}

test('schema.moveSection moves a section one place up and down', () => {
  const up = schema.moveSection(reorderFixtures(), 'welcome', -1);
  assert.deepEqual(up.map(s => s.id), ['welcome', 'hero', 'contact']);
  const down = schema.moveSection(reorderFixtures(), 'welcome', 1);
  assert.deepEqual(down.map(s => s.id), ['hero', 'contact', 'welcome']);
});

test('schema.moveSection does nothing at the edges or for an unknown id', () => {
  const sections = reorderFixtures();
  assert.deepEqual(schema.moveSection(sections, 'hero', -1).map(s => s.id), ['hero', 'welcome', 'contact']);
  assert.deepEqual(schema.moveSection(sections, 'contact', 1).map(s => s.id), ['hero', 'welcome', 'contact']);
  assert.deepEqual(schema.moveSection(sections, 'no-such-section', 1).map(s => s.id), ['hero', 'welcome', 'contact']);
  assert.deepEqual(schema.moveSection([], 'hero', 1), []);
});

test('schema.moveSection never mutates the input and moves the section whole', () => {
  const sections = reorderFixtures();
  const before = JSON.stringify(sections);
  const moved = schema.moveSection(sections, 'hero', 1);
  assert.equal(JSON.stringify(sections), before);
  assert.notEqual(moved, sections);
  assert.deepEqual(moved[1], sections[0]);
  assert.deepEqual(moved[1].data.layout, { title: { dx: 40, fontFamily: 'serif' } });
  assert.deepEqual(moved[1].extras, sections[0].extras);
});

test('section order survives a save/reload round-trip through the model', () => {
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  const moved = schema.moveSection(content.sections, 'hero', 1);
  assert.equal(moved[0].id, 'welcome');
  assert.equal(moved[1].id, 'hero');
  // Save (as the panel draft does) and reload (as the panel does on open).
  const reloaded = schema.normalizeContentV2(JSON.parse(JSON.stringify({ ...content, sections: moved })));
  assert.deepEqual(reloaded.sections.map(s => s.id), moved.map(s => s.id));
  assert.equal(schema.validateContentV2(reloaded).valid, true);
});

test('renderer renders sections in the new order after a move (live preview)', () => {
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  // The hero renders as a <div id="hero">, not a <section>, so read the
  // order from <main>'s children that carry a section id.
  const idsInOrder = mount => {
    const main = mount.querySelector('#home');
    return main.childNodes.map(n => n.getAttribute('id')).filter(Boolean);
  };

  const docBefore = createMockDocument();
  const mountBefore = docBefore.createElement('div');
  renderer.renderSite(content, mountBefore, { document: docBefore, assetBase: '', eagerMedia: false, showCookies: false });
  const before = idsInOrder(mountBefore);
  assert.ok(before.indexOf('hero') < before.indexOf('welcome'));

  const movedContent = { ...content, sections: schema.moveSection(content.sections, 'hero', 1) };
  const docAfter = createMockDocument();
  const mountAfter = docAfter.createElement('div');
  renderer.renderSite(movedContent, mountAfter, { document: docAfter, assetBase: '', eagerMedia: false, showCookies: false });
  const after = idsInOrder(mountAfter);
  assert.ok(after.indexOf('welcome') < after.indexOf('hero'));
});

// ---------------------------------------------------------------------------
// Button extras in the custom-section form (text, link, icon)
// ---------------------------------------------------------------------------

test('admin: the custom-section form lists button extras with editable text, link and icon', () => {
  const script = fs.readFileSync(path.join(ROOT, 'admin/script.js'), 'utf8');
  assert.ok(script.includes("const buttonExtras = (section.extras || []).filter(ex => ex.type === 'button');"),
    'the custom-section form must list the section\'s button extras');
  assert.ok(script.includes("'Botones de la sección'"),
    'the button extras must have their own subcard in the custom form');
  assert.ok(script.includes("makeField('Texto del botón', makeInput('text', ex.content || '', val => { ex.content = val; markDirty(false); }))"),
    'the form must edit the button text on the shared draft');
  assert.ok(script.includes("makeField('Enlace del botón', makeInput('text', ex.link || '', val => { ex.link = val; markDirty(false); }))"),
    'the form must edit the button link on the shared draft');
  assert.ok(script.includes("makeField('Icono', makeSelect("),
    'the form must offer the icon picker for each button extra');
  assert.ok(script.includes('buttonIconOptions()'),
    'the form icon picker must use the shared button icon options');
  assert.ok(script.includes('(schema.BUTTON_ICONS || []).map(v => ({ value: v, label: BUTTON_ICON_LABELS[v] || v }))'),
    'the icon options must come from schema.BUTTON_ICONS');
  assert.ok(script.includes("const BUTTON_ICON_LABELS = { facebook: 'Facebook', youtube: 'YouTube', whatsapp: 'WhatsApp', shovel: 'Pala', cart: 'Carrito', play: 'Reproducir', mail: 'Correo', phone: 'Teléfono', star: 'Estrella', heart: 'Corazón' };"),
    'the icon options must cover the ten contract icons');
  assert.ok(script.includes("val => { ex.icon = val; markDirty(false); }"),
    'picking an icon must write the extra and re-render the preview');
});
