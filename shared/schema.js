/* Canonical v2 schema, defaults, and validators for The Homeless Alchemist.
 * Pure, dependency-free UMD module shared between Node tooling and browser apps.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlchemistSchema = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SCHEMA_VERSION = 2;

  const SECTION_KINDS = Object.freeze([
    'hero',
    'welcome',
    'video',
    'marketing',
    'events',
    'collection',
    'identity',
    'howto',
    'subscribe',
    'reservations',
    'contact',
    'gallery',
    'carousel',
    'form',
    'custom'
  ]);

  const CUSTOM_LAYOUTS = Object.freeze([
    'stacked',
    'image-left',
    'image-right',
    'text-overlay',
    'split'
  ]);

  const BUTTON_STYLES = Object.freeze(['gold', 'dark', 'light', 'ghost']);
  const BUTTON_SIZES = Object.freeze(['small', 'medium', 'large']);
  const BUTTON_SHADOWS = Object.freeze(['none', 'soft', 'strong', 'striped', 'glow', 'lift']);
  const BUTTON_SHAPES = Object.freeze(['pill', 'soft', 'square', 'round']);

  // Icons a button extra may carry. Rendered as a small inline SVG before
  // the label by shared/renderer.js; '' means no icon. The panel offers
  // these in the button inspector and in the section form.
  const BUTTON_ICONS = Object.freeze(['facebook', 'youtube', 'whatsapp', 'shovel', 'cart', 'play', 'mail', 'phone', 'star', 'heart']);

  // Canvas (lienzo) font choices: the 3 loaded fonts plus the serif stack.
  // Values are FONT_STACKS keys; the renderer maps them to font-family CSS.
  const FONT_FAMILIES = Object.freeze(['sans', 'type', 'serif', 'logo']);

  // Clamp a finite number into [min, max] (rounded), or null when not a number.
  function clampNum(value, min, max) {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  // A usable size in px, or null (0 / too small / not a number means "no size").
  function sizeOrNull(value) {
    const n = clampNum(value, 0, 4000);
    return n !== null && n >= 8 ? n : null;
  }

  // A usable text size in px, or null (too small / not a number means
  // "no size" — the text falls back to the site's size).
  function fontSizeOrNull(value) {
    const n = clampNum(value, 8, 200);
    return n !== null && n >= 8 ? n : null;
  }

  // Zoom of a photo inside its own frame, in percent (100 = the photo
  // as published, whole and uncropped). Only 50–200 is offered: below
  // 50 the photo is a thumbnail in its own frame, above 200 it is
  // mostly one blurred part. Null when not set (100). Note: clampNum
  // turns null into 0 (Number(null) is 0), which would clamp to the 50
  // minimum — so null/undefined/'' are rejected before clamping, or a
  // stored "no zoom" would reload as a 50% zoom.
  function zoomOrNull(value) {
    if (value === null || value === undefined || value === '') return null;
    const n = clampNum(value, 50, 200);
    return n !== null ? n : null;
  }

  // Pan of the visible part inside the frame, in percent of the frame
  // (0 = centered). One decimal is kept: a whole percent is too coarse
  // on a phone frame, and more precision is noise. Null when not set
  // (same null guard as zoomOrNull: Number(null) is 0, which is a
  // real pan value, not "not set").
  function panOrNull(value) {
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    const clamped = Math.min(100, Math.max(-100, n));
    const rounded = Math.round(clamped * 10) / 10;
    return rounded === 0 ? 0 : rounded;
  }

  /**
   * Normalize one canvas layout entry (per-element offset/size/font/z).
   * Fields: dx, dy (px offset from the element's natural place), w, h (px),
   * zIndex, fontFamily (a FONT_FAMILIES key), color (hex, text color),
   * fontSize (px, text size), zoom (%, the photo inside its frame),
   * panX, panY (% of the frame, the visible part when zoomed), mobile
   * (same fields, no nesting).
   * Empty entries (nothing set) normalize to null so they are pruned.
   */
  function normalizeLayoutEntry(raw, allowMobile) {
    if (!isObject(raw)) return null;
    const entry = {};
    const dx = clampNum(raw.dx, -2000, 2000);
    const dy = clampNum(raw.dy, -2000, 2000);
    const w = sizeOrNull(raw.w);
    const h = sizeOrNull(raw.h);
    const z = clampNum(raw.zIndex, 0, 100);
    const fontFamily = FONT_FAMILIES.includes(raw.fontFamily) ? raw.fontFamily : null;
    const color = sanitizeHexColor(raw.color, '');
    const fontSize = fontSizeOrNull(raw.fontSize);
    const zoom = zoomOrNull(raw.zoom);
    const panX = panOrNull(raw.panX);
    const panY = panOrNull(raw.panY);
    if (dx) entry.dx = dx;
    if (dy) entry.dy = dy;
    if (w !== null) entry.w = w;
    if (h !== null) entry.h = h;
    if (z) entry.zIndex = z;
    if (fontFamily) entry.fontFamily = fontFamily;
    if (color) entry.color = color;
    if (fontSize !== null) entry.fontSize = fontSize;
    // A zoom of 100% and a centered pan are the defaults, so they are
    // not stored (the entry stays prunable); anything else is the photo
    // framed on purpose and must survive save/publish.
    if (zoom !== null && zoom !== 100) entry.zoom = zoom;
    if (panX !== null && panX !== 0) entry.panX = panX;
    if (panY !== null && panY !== 0) entry.panY = panY;
    if (allowMobile !== false && isObject(raw.mobile)) {
      const mobile = normalizeLayoutMobile(raw.mobile);
      if (mobile) entry.mobile = mobile;
    }
    return Object.keys(entry).length ? entry : null;
  }

  // Mobile override: an explicitly set 0 overrides the desktop value
  // (e.g. mobile dy: 0 cancels a desktop dy: 10), so zeros are kept here,
  // unlike the top level where 0 is the same as "not set".
  function normalizeLayoutMobile(raw) {
    if (!isObject(raw)) return null;
    const entry = {};
    const dx = clampNum(raw.dx, -2000, 2000);
    const dy = clampNum(raw.dy, -2000, 2000);
    const w = sizeOrNull(raw.w);
    const h = sizeOrNull(raw.h);
    const z = clampNum(raw.zIndex, 0, 100);
    const fontFamily = FONT_FAMILIES.includes(raw.fontFamily) ? raw.fontFamily : null;
    const color = sanitizeHexColor(raw.color, '');
    const fontSize = fontSizeOrNull(raw.fontSize);
    const zoom = zoomOrNull(raw.zoom);
    const panX = panOrNull(raw.panX);
    const panY = panOrNull(raw.panY);
    if (dx !== null) entry.dx = dx;
    if (dy !== null) entry.dy = dy;
    if (w !== null) entry.w = w;
    if (h !== null) entry.h = h;
    if (z !== null) entry.zIndex = z;
    if (fontFamily) entry.fontFamily = fontFamily;
    if (color) entry.color = color;
    if (fontSize !== null) entry.fontSize = fontSize;
    // Mobile overrides are explicit, so a 100% zoom or a centered pan
    // set on mobile is kept (it cancels the desktop framing there).
    if (zoom !== null) entry.zoom = zoom;
    if (panX !== null) entry.panX = panX;
    if (panY !== null) entry.panY = panY;
    return Object.keys(entry).length ? entry : null;
  }

  function normalizeLayoutMap(raw) {
    if (!isObject(raw)) return null;
    const out = {};
    Object.keys(raw).forEach(key => {
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(key)) return;
      const entry = normalizeLayoutEntry(raw[key]);
      if (entry) out[key] = entry;
    });
    return Object.keys(out).length ? out : null;
  }

  /**
   * Normalize an extra's absolute geometry inside its section.
   * Accepts w/h/z and the v1-migration aliases width/height/zIndex.
   * Returns null when nothing usable was given (the extra stays in flow).
   */
  function normalizeGeometry(raw) {
    if (!isObject(raw)) return null;
    const x = clampNum(raw.x, -2000, 4000);
    const y = clampNum(raw.y, -2000, 4000);
    const w = sizeOrNull(raw.w !== undefined ? raw.w : raw.width);
    const h = sizeOrNull(raw.h !== undefined ? raw.h : raw.height);
    const z = clampNum(raw.z !== undefined ? raw.z : raw.zIndex, 0, 100);
    const rotation = clampNum(raw.rotation, -360, 360);
    if (x === null && y === null && w === null && h === null && z === null && rotation === null) return null;
    const out = { x: x || 0, y: y || 0, w: w || 280, h: h || 64, z: z || 0 };
    if (rotation) out.rotation = rotation;
    return out;
  }

  const DEFAULT_PALETTE = Object.freeze({
    bg: '#1c1c1c',
    surface: '#262626',
    ink: '#f2f2f2',
    muted: '#b5b5b5',
    gold: '#b8860b',
    goldHi: '#d4a82a',
    line: '#3a3a3a',
    cream: '#f7ecca'
  });

  const DEFAULT_FONTS = Object.freeze({
    heading: 'Special Elite',
    body: 'Work Sans',
    logo: 'Rubik'
  });

  const FONT_STACKS = Object.freeze({
    sans: '"Work Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    type: '"Special Elite", "Courier New", Courier, monospace',
    serif: 'Georgia, "Times New Roman", serif',
    logo: '"Rubik", "Arial Black", sans-serif'
  });

  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

  function clone(value) {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
  }

  function cleanString(value, fallback) {
    if (typeof value === 'string') return value.trim();
    return typeof fallback === 'string' ? fallback : '';
  }

  function isHexColor(value) {
    return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value || '').trim());
  }

  function sanitizeHexColor(value, fallback) {
    const raw = String(value || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(raw)) {
      return (
        '#' +
        raw[1] + raw[1] +
        raw[2] + raw[2] +
        raw[3] + raw[3]
      ).toLowerCase();
    }
    return fallback;
  }

  function isSafeUrl(value, options) {
    const opts = options || {};
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return opts.allowEmpty !== false;
    if (/[\u0000-\u001f\u007f]/.test(raw)) return false;

    const lowered = raw.toLowerCase();
    if (/^(?:javascript|vbscript|file):/.test(lowered)) return false;
    if (/^data:/i.test(raw)) return false;

    if (raw.charAt(0) === '#') {
      return opts.allowAnchor !== false && /^#[A-Za-z0-9_.:-]+$/.test(raw);
    }

    if (/^(?:mailto|tel):/i.test(raw)) {
      return opts.allowContact === true && !/[<>]/.test(raw);
    }

    if (!/^[a-z][a-z0-9+.-]*:/i.test(raw)) {
      return opts.allowRelative !== false && !raw.startsWith('//') && !/[<>]/.test(raw);
    }

    try {
      const parsed = new URL(raw);
      if (parsed.username || parsed.password) return false;
      return parsed.protocol === 'https:' || (opts.allowHttp === true && parsed.protocol === 'http:');
    } catch (_) {
      return false;
    }
  }

  function isLikelyImagePath(value) {
    const raw = String(value || '').trim();
    if (!raw || !isSafeUrl(raw, { allowEmpty: false, allowAnchor: false })) return false;
    if (/^https?:/i.test(raw)) {
      return /\.(?:webp|avif|png|jpe?g|gif|svg)(?:[?#].*)?$/i.test(raw) || /blob\.vercel-storage\.com/i.test(raw);
    }
    return /\.(?:webp|avif|png|jpe?g|gif|svg)(?:[?#].*)?$/i.test(raw);
  }

  function detectImageFormat(src) {
    const raw = String(src || '').trim().toLowerCase();
    if (!raw) return 'unknown';
    const match = raw.match(/\.(webp|avif|png|jpe?g|gif|svg)(?:[?#].*)?$/i);
    if (match) return match[1] === 'jpeg' ? 'jpg' : match[1];
    if (/^https?:/i.test(raw)) return 'external';
    return 'unknown';
  }

  function isExternalUrl(src) {
    return /^https?:\/\//i.test(String(src || '').trim());
  }

  /**
   * Parses external video inputs (YouTube or Vimeo only per v2 architecture).
   * Rejects self-hosted mp4/webm or arbitrary URLs.
   */
  function parseExternalVideo(input, title) {
    const raw = isObject(input) ? cleanString(input.url || input.embedUrl || input.id) : cleanString(input);
    if (!raw) return null;

    if (/^[A-Za-z0-9_-]{11}$/.test(raw)) {
      return {
        provider: 'youtube',
        id: raw,
        url: 'https://www.youtube.com/watch?v=' + raw,
        embedUrl: 'https://www.youtube-nocookie.com/embed/' + raw,
        title: cleanString(title || (isObject(input) ? input.title : ''), 'Video')
      };
    }

    let parsed;
    try {
      parsed = new URL(raw);
    } catch (_) {
      return null;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
      if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
        return {
          provider: 'youtube',
          id,
          url: 'https://www.youtube.com/watch?v=' + id,
          embedUrl: 'https://www.youtube-nocookie.com/embed/' + id,
          title: cleanString(title || (isObject(input) ? input.title : ''), 'Video')
        };
      }
      return null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const pathMatch = parsed.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/);
      const id = parsed.searchParams.get('v') || (pathMatch ? pathMatch[1] : '');
      if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
        return {
          provider: 'youtube',
          id,
          url: 'https://www.youtube.com/watch?v=' + id,
          embedUrl: 'https://www.youtube-nocookie.com/embed/' + id,
          title: cleanString(title || (isObject(input) ? input.title : ''), 'Video')
        };
      }
      return null;
    }

    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
      if (match) {
        const id = match[1];
        return {
          provider: 'vimeo',
          id,
          url: 'https://vimeo.com/' + id,
          embedUrl: 'https://player.vimeo.com/video/' + id,
          title: cleanString(title || (isObject(input) ? input.title : ''), 'Video')
        };
      }
    }

    return null;
  }

  function normalizeButton(raw, index) {
    const item = isObject(raw) ? raw : {};
    const style = BUTTON_STYLES.includes(item.style || item.buttonStyle)
      ? (item.style || item.buttonStyle)
      : 'gold';
    const size = BUTTON_SIZES.includes(item.size || item.buttonSize)
      ? (item.size || item.buttonSize)
      : 'medium';
    const shadow = BUTTON_SHADOWS.includes(item.shadow || item.buttonShadow)
      ? (item.shadow || item.buttonShadow)
      : 'soft';
    const shape = BUTTON_SHAPES.includes(item.shape || item.buttonShape)
      ? (item.shape || item.buttonShape)
      : 'pill';

    return {
      id: cleanString(item.id, 'btn-' + (index + 1)),
      label: cleanString(item.label || item.content, 'Button'),
      href: cleanString(item.href || item.link, '#'),
      style,
      size,
      shadow,
      shape,
      variant: cleanString(item.variant || item.buttonStyleVariant, '')
    };
  }

  function normalizeMediaRef(raw, fallbackAlt) {
    if (typeof raw === 'string') {
      return { src: raw.trim(), alt: cleanString(fallbackAlt, '') };
    }
    const item = isObject(raw) ? raw : {};
    return {
      src: cleanString(item.src || item.image || item.url, ''),
      alt: cleanString(item.alt, cleanString(fallbackAlt, ''))
    };
  }

  /**
   * Normalize a button extra's style object. Known fields are validated
   * (bad hex colors and out-of-range opacity are dropped, so the renderer
   * falls back to the button's style); any other keys the panel writes
   * are kept as-is for forward compatibility.
   * Fields: buttonStyle/buttonSize/buttonShadow/buttonShape (schema lists),
   * background + color (hex, custom colors picked in the panel),
   * opacity (0-100, background transparency; text stays readable),
   * fontSize (px, text size of a text extra).
   */
  function normalizeButtonStyle(raw) {
    if (!isObject(raw)) return {};
    const out = {};
    if (BUTTON_STYLES.includes(raw.buttonStyle)) out.buttonStyle = raw.buttonStyle;
    if (BUTTON_SIZES.includes(raw.buttonSize)) out.buttonSize = raw.buttonSize;
    if (BUTTON_SHADOWS.includes(raw.buttonShadow)) out.buttonShadow = raw.buttonShadow;
    if (BUTTON_SHAPES.includes(raw.buttonShape)) out.buttonShape = raw.buttonShape;
    const background = sanitizeHexColor(raw.background, '');
    if (background) out.background = background;
    const color = sanitizeHexColor(raw.color, '');
    if (color) out.color = color;
    const opacity = clampNum(raw.opacity, 0, 100);
    if (opacity !== null) out.opacity = opacity;
    const fontSize = fontSizeOrNull(raw.fontSize);
    if (fontSize !== null) out.fontSize = fontSize;
    // Unknown future fields are kept as-is; the known ones above were
    // already validated, so an invalid known value must stay dropped
    // instead of sneaking back in through this loop.
    const knownKeys = ['buttonStyle', 'buttonSize', 'buttonShadow', 'buttonShape', 'background', 'color', 'opacity', 'fontSize'];
    Object.keys(raw).forEach(key => {
      if (knownKeys.indexOf(key) !== -1) return;
      if (!Object.prototype.hasOwnProperty.call(out, key)) out[key] = clone(raw[key]);
    });
    return out;
  }

  function normalizeExtras(extras) {
    if (!Array.isArray(extras)) return [];
    return extras
      .filter(isObject)
      .map((item, index) => ({
        id: cleanString(item.id, 'extra-' + (index + 1)),
        type: cleanString(item.type, 'text'),
        name: cleanString(item.name, ''),
        content: typeof item.content === 'string' ? item.content : '',
        src: cleanString(item.src, ''),
        link: cleanString(item.link, ''),
        icon: BUTTON_ICONS.includes(item.icon) ? item.icon : '',
        visible: item.visible !== false,
        style: normalizeButtonStyle(item.style),
        // Zoom + framing of an image extra inside its frame (null =
        // the whole photo, as published). Stored per image, shared by
        // both devices — extras have no mobile geometry split.
        zoom: zoomOrNull(item.zoom),
        panX: panOrNull(item.panX),
        panY: panOrNull(item.panY),
        geometry: normalizeGeometry(item.geometry)
      }));
  }

  function createDefaultContentV2() {
    return {
      schemaVersion: SCHEMA_VERSION,
      site: {
        title: 'The Homeless Alchemist',
        description: 'Archetype-based board games for self-discovery. Unmask the game.',
        lang: 'en',
        brand: {
          name: 'The Homeless Alchemist',
          logoSrc: 'logo-unmask.png',
          logoAlt: 'UNMASK, the real you'
        },
        theme: {
          palette: clone(DEFAULT_PALETTE),
          fonts: clone(DEFAULT_FONTS)
        },
        promo: {
          enabled: true,
          text: ''
        },
        footer: {
          copyright: 'Copyright © 2026 The Homeless Alchemist. All rights reserved.'
        },
        cookies: {
          enabled: true,
          message: 'This website uses cookies to analyze website traffic and optimize your site experience.',
          acceptLabel: 'Accept',
          declineLabel: 'Decline'
        }
      },
      navigation: {
        items: [
          { id: 'home', label: 'Home', href: '#home', visible: true },
          { id: 'collection', label: 'Collection', href: '#collection', visible: true },
          { id: 'events', label: 'Events', href: '#events', visible: true },
          { id: 'play', label: 'How to play', href: '#play', visible: true },
          { id: 'subscribe', label: 'Tienda', href: '#subscribe', visible: true },
          { id: 'contact', label: 'Contact', href: '#contact', visible: true }
        ]
      },
      sections: [],
      media: []
    };
  }

  // Starter templates ("Plantillas") the panel offers with one tap.
  // Each entry is a ready-made section with placeholder content the user
  // edits in the panel. They reuse existing renderer patterns only: the
  // gallery reuses the collection grid, the carousel reuses the carousel
  // pattern, the PDF one reuses the marketing section, the video one the
  // video section, and the form posts to WhatsApp (no backend, like the
  // rest of the site). data.template marks template-born sections so the
  // panel can offer to delete them.
  const SECTION_TEMPLATES = Object.freeze([
    { key: 'gallery', label: 'Galería de fotos', hint: 'Cuadrícula de fotos para añadir tus imágenes.' },
    { key: 'carousel', label: 'Carrusel de fotos', hint: 'Fotos que se pasan con flechas y con el dedo.' },
    { key: 'pdf', label: 'Archivos PDF', hint: 'Portada + enlace a un PDF, como la sección de Marketing.' },
    { key: 'video', label: 'Video', hint: 'Un video de YouTube o Vimeo a lo ancho.' },
    { key: 'form', label: 'Formulario de contacto', hint: 'Nombre y mensaje que llegan por WhatsApp.' }
  ]);

  function emptyImageSlot(n) {
    return { src: '', alt: 'Foto ' + n };
  }

  function createTemplateSection(key, id) {
    const sectionId = cleanString(id, key + '-template');
    const base = {
      id: sectionId,
      visible: true,
      settings: { surface: 'default', layout: 'default', background: '', color: '', font: '' }
    };
    switch (key) {
      case 'gallery':
        return Object.assign(base, {
          kind: 'gallery',
          title: 'Nueva galería',
          data: { title: 'Nueva galería', text: '', grid: [emptyImageSlot(1), emptyImageSlot(2), emptyImageSlot(3)], template: 'gallery' }
        });
      case 'carousel':
        return Object.assign(base, {
          kind: 'carousel',
          title: 'Nuevo carrusel',
          data: { title: 'Nuevo carrusel', items: [emptyImageSlot(1), emptyImageSlot(2), emptyImageSlot(3)], prevLabel: '‹', nextLabel: '›', template: 'carousel' }
        });
      case 'pdf':
        return Object.assign(base, {
          kind: 'marketing',
          title: 'Archivos PDF',
          data: { title: 'Archivos PDF', linkLabel: 'Ver el PDF', linkHref: '', image: { src: '', alt: 'Portada del documento' }, pages: [], template: 'pdf' }
        });
      case 'video':
        return Object.assign(base, {
          kind: 'video',
          title: 'Video',
          data: { title: 'Video', subtitle: '', video: null, template: 'video' }
        });
      case 'form':
        return Object.assign(base, {
          kind: 'form',
          title: 'Contacto',
          data: { title: 'Escríbenos', text: 'Cuéntanos qué necesitas y te respondemos por WhatsApp.', whatsapp: '', buttonLabel: 'Enviar por WhatsApp', nameLabel: 'Tu nombre', messageLabel: 'Tu mensaje', template: 'form' }
        });
      default:
        return null;
    }
  }

  function normalizeSection(raw, index) {
    const item = isObject(raw) ? raw : {};
    const kind = SECTION_KINDS.includes(item.kind) ? item.kind : 'custom';
    const id = cleanString(item.id, kind + '-' + (index + 1));
    const settings = isObject(item.settings) ? clone(item.settings) : {};
    const data = isObject(item.data) ? clone(item.data) : {};

    // Canvas layout map: per-element offset/size/font/z, normalized per element.
    if (isObject(data.layout)) {
      const layout = normalizeLayoutMap(data.layout);
      if (layout) data.layout = layout;
      else delete data.layout;
    }

    if (kind === 'video' && data.video) {
      data.video = parseExternalVideo(data.video, data.video.title || item.title) || null;
    }
    if (kind === 'custom' && data.video) {
      data.video = parseExternalVideo(data.video, data.title || item.title) || null;
    }
    if ((kind === 'events' || kind === 'identity') && Array.isArray(data.items)) {
      data.items.forEach(card => {
        if (!isObject(card) || !card.video) return;
        const parsed = parseExternalVideo(card.video, card.title);
        if (parsed) card.video = parsed;
        else delete card.video;
      });
    }
    if (kind === 'hero') {
      data.showDots = data.showDots !== false;
    }
    if (kind === 'marketing' && Array.isArray(data.pages)) {
      // Marketing PDF viewer pages: [{ src, alt }]. Empty srcs are kept as
      // slots (the renderer skips them, like the collection grid), but the
      // shape is normalized so the panel and the renderer see clean strings.
      data.pages = data.pages.filter(isObject).map(page => ({
        src: cleanString(page.src, ''),
        alt: cleanString(page.alt, '')
      }));
    }
    if (kind === 'gallery' && Array.isArray(data.grid)) {
      // Template photo grid: same shape as the collection grid; empty
      // srcs are kept as slots to fill in from the panel.
      data.grid = data.grid.filter(isObject).map(item => ({
        src: cleanString(item.src, ''),
        alt: cleanString(item.alt, '')
      }));
    }
    if (kind === 'carousel' && Array.isArray(data.items)) {
      // Template carousel: same shape as the collection carousel items.
      data.items = data.items.filter(isObject).map(item => ({
        src: cleanString(item.src, ''),
        alt: cleanString(item.alt, '')
      }));
    }
    if (kind === 'form' && data.whatsapp !== undefined) {
      // Contact-form WhatsApp number: digits only (country code + number).
      data.whatsapp = String(data.whatsapp || '').replace(/\D/g, '');
    }

    const normalized = {
      id,
      kind,
      visible: item.visible !== false,
      title: typeof item.title === 'string' ? item.title : '',
      settings: {
        surface: cleanString(settings.surface, 'default'),
        layout: cleanString(settings.layout, 'default'),
        background: settings.background ? sanitizeHexColor(settings.background, '') : '',
        color: settings.color ? sanitizeHexColor(settings.color, '') : '',
        font: cleanString(settings.font, '')
      },
      data
    };

    if (Array.isArray(item.extras) && item.extras.length) {
      normalized.extras = normalizeExtras(item.extras);
    }

    return normalized;
  }

  function normalizeContentV2(input) {
    const base = createDefaultContentV2();
    const raw = isObject(input) ? input : {};
    const rawSite = isObject(raw.site) ? raw.site : {};
    const rawBrand = isObject(rawSite.brand) ? rawSite.brand : {};
    const rawTheme = isObject(rawSite.theme) ? rawSite.theme : {};
    const rawPalette = isObject(rawTheme.palette) ? rawTheme.palette : {};
    const rawFonts = isObject(rawTheme.fonts) ? rawTheme.fonts : {};
    const rawPromo = isObject(rawSite.promo) ? rawSite.promo : {};
    const rawFooter = isObject(rawSite.footer) ? rawSite.footer : {};
    const rawCookies = isObject(rawSite.cookies) ? rawSite.cookies : {};
    const rawNav = isObject(raw.navigation) ? raw.navigation : {};

    const palette = {};
    Object.keys(DEFAULT_PALETTE).forEach(key => {
      palette[key] = sanitizeHexColor(rawPalette[key], DEFAULT_PALETTE[key]);
    });

    const fonts = {
      heading: cleanString(rawFonts.heading, DEFAULT_FONTS.heading),
      body: cleanString(rawFonts.body, DEFAULT_FONTS.body),
      logo: cleanString(rawFonts.logo, DEFAULT_FONTS.logo)
    };

    const navItems = Array.isArray(rawNav.items) && rawNav.items.length
      ? rawNav.items.filter(isObject).map((item, idx) => ({
          id: cleanString(item.id, 'nav-' + (idx + 1)),
          label: cleanString(item.label, item.id || 'Link'),
          href: cleanString(item.href, '#'),
          visible: item.visible !== false
        }))
      : base.navigation.items;

    const sections = Array.isArray(raw.sections)
      ? raw.sections.filter(isObject).map(normalizeSection)
      : [];

    const media = Array.isArray(raw.media)
      ? raw.media
          .filter(isObject)
          .map((item, idx) => {
            const src = cleanString(item.src, '');
            return {
              id: cleanString(item.id, 'media-' + (idx + 1)),
              src,
              alt: cleanString(item.alt, ''),
              section: cleanString(item.section, 'general'),
              format: cleanString(item.format, detectImageFormat(src)),
              external: isExternalUrl(src)
            };
          })
          .filter(item => Boolean(item.src))
      : [];

    return {
      schemaVersion: SCHEMA_VERSION,
      site: {
        title: cleanString(rawSite.title, base.site.title),
        description: cleanString(rawSite.description, base.site.description),
        lang: cleanString(rawSite.lang, base.site.lang),
        brand: {
          name: cleanString(rawBrand.name, base.site.brand.name),
          logoSrc: cleanString(rawBrand.logoSrc, base.site.brand.logoSrc),
          logoAlt: cleanString(rawBrand.logoAlt, base.site.brand.logoAlt)
        },
        theme: { palette, fonts },
        promo: {
          enabled: rawPromo.enabled !== false,
          text: typeof rawPromo.text === 'string' ? rawPromo.text : base.site.promo.text
        },
        footer: {
          copyright: cleanString(rawFooter.copyright, base.site.footer.copyright)
        },
        cookies: {
          enabled: rawCookies.enabled !== false,
          message: cleanString(rawCookies.message, base.site.cookies.message),
          acceptLabel: cleanString(rawCookies.acceptLabel, base.site.cookies.acceptLabel),
          declineLabel: cleanString(rawCookies.declineLabel, base.site.cookies.declineLabel)
        }
      },
      navigation: {
        items: navItems
      },
      sections,
      media
    };
  }

  function validateContentV2(doc) {
    const errors = [];
    const warnings = [];

    if (!isObject(doc)) {
      return { valid: false, errors: ['Root content must be a JSON object.'], warnings };
    }

    if (doc.schemaVersion !== SCHEMA_VERSION) {
      errors.push('schemaVersion must equal ' + SCHEMA_VERSION + '.');
    }

    if (!isObject(doc.site)) {
      errors.push('site object is required.');
    } else {
      if (!cleanString(doc.site.title)) errors.push('site.title is required.');
      if (doc.site.brand && doc.site.brand.logoSrc && !isSafeUrl(doc.site.brand.logoSrc, { allowEmpty: false, allowAnchor: false })) {
        errors.push('site.brand.logoSrc is not a safe image URL.');
      }
      if (doc.site.theme && isObject(doc.site.theme.palette)) {
        Object.entries(doc.site.theme.palette).forEach(([key, value]) => {
          if (!isHexColor(value)) errors.push('site.theme.palette.' + key + ' must be a hex color.');
        });
      }
    }

    if (!isObject(doc.navigation) || !Array.isArray(doc.navigation.items)) {
      errors.push('navigation.items must be an array.');
    } else {
      const seenNav = new Set();
      doc.navigation.items.forEach((item, index) => {
        if (!isObject(item)) {
          errors.push('navigation.items[' + index + '] must be an object.');
          return;
        }
        if (!cleanString(item.id)) errors.push('navigation.items[' + index + '].id is required.');
        if (seenNav.has(item.id)) errors.push('Duplicate navigation id: ' + item.id);
        seenNav.add(item.id);
        if (!cleanString(item.label)) errors.push('navigation.items[' + index + '].label is required.');
        if (!isSafeUrl(item.href, { allowEmpty: false, allowAnchor: true, allowContact: true })) {
          errors.push('navigation.items[' + index + '].href is unsafe or empty.');
        }
      });
    }

    if (!Array.isArray(doc.sections)) {
      errors.push('sections must be an array.');
    } else {
      const seenSections = new Set();
      doc.sections.forEach((section, index) => {
        const prefix = 'sections[' + index + ']';
        if (!isObject(section)) {
          errors.push(prefix + ' must be an object.');
          return;
        }
        if (!cleanString(section.id)) errors.push(prefix + '.id is required.');
        if (seenSections.has(section.id)) errors.push('Duplicate section id: ' + section.id);
        seenSections.add(section.id);

        if (!SECTION_KINDS.includes(section.kind)) {
          errors.push(prefix + '.kind invalid: ' + section.kind);
        }
        if (!isObject(section.data)) {
          errors.push(prefix + '.data must be an object.');
          return;
        }

        const data = section.data;
        if (section.kind === 'hero') {
          if (Array.isArray(data.slides)) {
            data.slides.forEach((slide, sIdx) => {
              const src = isObject(slide) ? slide.src : slide;
              // Empty slide srcs are allowed: the renderer skips them and
              // the panel lets you add an empty slide to fill in later.
              if (src && !isSafeUrl(src, { allowEmpty: true, allowAnchor: false })) {
                errors.push(prefix + '.data.slides[' + sIdx + '] has invalid URL.');
              }
            });
          }
          if (Array.isArray(data.buttons)) {
            data.buttons.forEach((btn, bIdx) => {
              if (!isSafeUrl(btn && btn.href, { allowEmpty: false, allowAnchor: true, allowContact: true })) {
                errors.push(prefix + '.data.buttons[' + bIdx + '].href is unsafe or empty.');
              }
            });
          }
          if (data.banner && data.banner.src && !isSafeUrl(data.banner.src, { allowEmpty: true, allowAnchor: false })) {
            errors.push(prefix + '.data.banner.src has invalid URL.');
          }
        }

        if (section.kind === 'marketing' && data.linkHref && !isSafeUrl(data.linkHref, { allowEmpty: true, allowAnchor: true })) {
          errors.push(prefix + '.data.linkHref is unsafe.');
        }
        if (section.kind === 'marketing' && data.pages !== undefined) {
          if (!Array.isArray(data.pages)) {
            errors.push(prefix + '.data.pages must be an array.');
          } else {
            data.pages.forEach((page, pIdx) => {
              if (!isObject(page)) {
                errors.push(prefix + '.data.pages[' + pIdx + '] must be an object.');
                return;
              }
              if (page.src && !isSafeUrl(page.src, { allowEmpty: true, allowAnchor: false })) {
                errors.push(prefix + '.data.pages[' + pIdx + '].src is unsafe.');
              }
              if (page.alt !== undefined && typeof page.alt !== 'string') {
                errors.push(prefix + '.data.pages[' + pIdx + '].alt must be a string.');
              }
            });
          }
        }

        if ((section.kind === 'video' || section.kind === 'custom') && data.video) {
          if (!parseExternalVideo(data.video)) {
            errors.push(prefix + '.data.video must be a valid external YouTube or Vimeo link.');
          }
        }

        if ((section.kind === 'events' || section.kind === 'identity') && Array.isArray(data.items)) {
          data.items.forEach((card, cIdx) => {
            if (isObject(card) && card.video && !parseExternalVideo(card.video)) {
              errors.push(prefix + '.data.items[' + cIdx + '].video must be a valid external YouTube or Vimeo link.');
            }
          });
        }

        if (section.kind === 'collection' && Array.isArray(data.grid)) {
          data.grid.forEach((item, gIdx) => {
            if (isObject(item) && item.src && !isSafeUrl(item.src, { allowEmpty: true, allowAnchor: false })) {
              errors.push(prefix + '.data.grid[' + gIdx + '].src is unsafe.');
            }
          });
        }

        if (section.kind === 'gallery' && Array.isArray(data.grid)) {
          data.grid.forEach((item, gIdx) => {
            if (isObject(item) && item.src && !isSafeUrl(item.src, { allowEmpty: true, allowAnchor: false })) {
              errors.push(prefix + '.data.grid[' + gIdx + '].src is unsafe.');
            }
          });
        }

        if (section.kind === 'carousel' && Array.isArray(data.items)) {
          data.items.forEach((item, cIdx) => {
            if (isObject(item) && item.src && !isSafeUrl(item.src, { allowEmpty: true, allowAnchor: false })) {
              errors.push(prefix + '.data.items[' + cIdx + '].src is unsafe.');
            }
          });
        }

        if (section.kind === 'form' && data.whatsapp && !/^\d{7,15}$/.test(data.whatsapp)) {
          errors.push(prefix + '.data.whatsapp must be digits only (country code + number).');
        }

        if (section.kind === 'reservations') {
          if (data.buttonHref && !isSafeUrl(data.buttonHref, { allowEmpty: true, allowAnchor: true, allowContact: true })) {
            errors.push(prefix + '.data.buttonHref is unsafe.');
          }
        }

        if (section.kind === 'contact') {
          if (data.ctaHref && !isSafeUrl(data.ctaHref, { allowEmpty: true, allowAnchor: true, allowContact: true })) {
            errors.push(prefix + '.data.ctaHref is unsafe.');
          }
        }

        if (Array.isArray(section.extras)) {
          section.extras.forEach((extra, eIdx) => {
            if (extra.src && !isSafeUrl(extra.src, { allowEmpty: true, allowAnchor: false })) {
              errors.push(prefix + '.extras[' + eIdx + '].src is unsafe.');
            }
            if (extra.link && !isSafeUrl(extra.link, { allowEmpty: true, allowAnchor: true, allowContact: true })) {
              errors.push(prefix + '.extras[' + eIdx + '].link is unsafe.');
            }
            if (extra.geometry !== undefined && extra.geometry !== null && !isObject(extra.geometry)) {
              errors.push(prefix + '.extras[' + eIdx + '].geometry must be an object.');
            }
          });
        }

        if (isObject(data.layout)) {
          Object.keys(data.layout).forEach(key => {
            const entry = data.layout[key];
            const lPrefix = prefix + '.data.layout.' + key;
            if (!isObject(entry)) {
              errors.push(lPrefix + ' must be an object.');
              return;
            }
            if (entry.fontFamily && !FONT_FAMILIES.includes(entry.fontFamily)) {
              errors.push(lPrefix + '.fontFamily is invalid.');
            }
            ['dx', 'dy', 'w', 'h', 'zIndex'].forEach(field => {
              if (entry[field] !== undefined && !Number.isFinite(Number(entry[field]))) {
                errors.push(lPrefix + '.' + field + ' must be a number.');
              }
            });
            if (isObject(entry.mobile) && entry.mobile.fontFamily && !FONT_FAMILIES.includes(entry.mobile.fontFamily)) {
              errors.push(lPrefix + '.mobile.fontFamily is invalid.');
            }
          });
        }
      });
    }

    if (!Array.isArray(doc.media)) {
      errors.push('media must be an array.');
    } else {
      doc.media.forEach((asset, index) => {
        if (!isObject(asset) || !isSafeUrl(asset.src, { allowEmpty: false, allowAnchor: false })) {
          errors.push('media[' + index + '].src is invalid or unsafe.');
          return;
        }
        if (isExternalUrl(asset.src)) {
          warnings.push('External image URL retained (consider migrating to local .webp under assets/media/): ' + asset.src);
        } else if (detectImageFormat(asset.src) !== 'webp' && detectImageFormat(asset.src) !== 'svg') {
          warnings.push('Non-WebP local image asset (can be optimized to .webp): ' + asset.src);
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Move one section one place up (direction -1) or down (+1) in the page
  // order. Returns a NEW array; the input is never changed. When the
  // section is missing or already at the edge, the order comes back
  // unchanged. The moved section travels whole — its content, canvas
  // layout and extras move with it, because the section object itself
  // moves (nothing is keyed by position).
  function moveSection(sections, sectionId, direction) {
    const list = Array.isArray(sections) ? sections.slice() : [];
    const idx = list.findIndex(s => s && s.id === sectionId);
    if (idx < 0) return list;
    const target = idx + (direction > 0 ? 1 : -1);
    if (target < 0 || target >= list.length) return list;
    const tmp = list[target];
    list[target] = list[idx];
    list[idx] = tmp;
    return list;
  }

  return {
    SCHEMA_VERSION,
    SECTION_KINDS,
    CUSTOM_LAYOUTS,
    BUTTON_STYLES,
    BUTTON_SIZES,
    BUTTON_SHADOWS,
    BUTTON_SHAPES,
    BUTTON_ICONS,
    FONT_FAMILIES,
    SECTION_TEMPLATES,
    createTemplateSection,
    normalizeButtonStyle,
    normalizeGeometry,
    normalizeLayoutEntry,
    normalizeLayoutMap,
    moveSection,
    DEFAULT_PALETTE,
    DEFAULT_FONTS,
    FONT_STACKS,
    isHexColor,
    sanitizeHexColor,
    isSafeUrl,
    isLikelyImagePath,
    detectImageFormat,
    isExternalUrl,
    parseExternalVideo,
    normalizeButton,
    normalizeMediaRef,
    createDefaultContentV2,
    normalizeContentV2,
    validateContentV2
  };
});
