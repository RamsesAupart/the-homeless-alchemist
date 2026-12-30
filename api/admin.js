// Vercel Serverless Function: autenticación y persistencia del panel en GitHub.
const crypto = require('crypto');

const ENV = process.env;
const REPO = ENV.GITHUB_REPO;
const BRANCH = ENV.VERCEL_GIT_COMMIT_REF || '';
const SESSION_SECRET = ENV.SESSION_SECRET || '';
// Versión de sesión opcional: si Marco pone SESSION_VERSION con un valor
// nuevo en Vercel, todas las sesiones anteriores dejan de valer (revocación).
// Si no está definida, las sesiones actuales siguen funcionando.
const SESSION_VERSION = ENV.SESSION_VERSION || '';
// Las sesiones nuevas duran 4 horas (antes 12). El flujo de login no cambia:
// al vencer, el panel pide entrar de nuevo.
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const WRITABLE_BRANCH = 'feature/godaddy-copy';

// Freno por intentos de login, por IP. Nota honesta: este registro vive en
// la memoria de cada instancia de Vercel, no es compartido entre instancias,
// así que es un freno real por instancia, no un bloqueo global perfecto.
// 5 fallos en 10 minutos bloquean esa IP 15 minutos (y el bloqueo se alarga
// 15 minutos más por cada bloqueo repetido).
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_BLOCK_MS = 15 * 60 * 1000;
const loginAttempts = new Map();

function clientIp(req) {
  const forwarded = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || String(req.socket?.remoteAddress || 'unknown');
}

function loginAttemptRecord(ip) {
  const now = Date.now();
  let record = loginAttempts.get(ip);
  if (!record || now - record.windowStart > LOGIN_WINDOW_MS) {
    record = { windowStart: now, failures: 0, blockedUntil: 0, blocks: 0 };
    loginAttempts.set(ip, record);
  }
  return record;
}

function isLoginBlocked(ip) {
  const record = loginAttempts.get(ip);
  if (!record) return false;
  if (record.blockedUntil && Date.now() < record.blockedUntil) return true;
  if (record.blockedUntil && Date.now() >= record.blockedUntil) record.blockedUntil = 0;
  return false;
}

function recordLoginFailure(ip) {
  const record = loginAttemptRecord(ip);
  record.failures += 1;
  if (record.failures >= LOGIN_MAX_ATTEMPTS) {
    record.blocks += 1;
    record.blockedUntil = Date.now() + LOGIN_BLOCK_MS * record.blocks;
    record.failures = 0;
    record.windowStart = Date.now();
  }
}

const sha256 = value => crypto.createHash('sha256').update(String(value)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));
const sign = value => crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('hex');

/**
 * Valida recursos del modelo visual antes de persistirlos.
 * Se aceptan rutas relativas y HTTPS; los data: solo pueden contener imágenes
 * raster válidas en base64. Nunca se admiten data: en enlaces.
 */
function isValidImageDataUri(value) {
  const match = String(value || '').trim().match(/^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,([A-Za-z0-9+/]+={0,2})$/i);
  if (!match || match[1].length % 4 !== 0) return false;
  try {
    const bytes = Buffer.from(match[1], 'base64');
    return bytes.length > 0 && bytes.toString('base64') === match[1];
  } catch (_) {
    return false;
  }
}

function isSafeResourceUrl(value, options = {}) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) return true;
  if (/[\u0000-\u001f\u007f]/.test(raw)) return false;
  if (/^data:/i.test(raw)) return options.allowDataImage === true && isValidImageDataUri(raw);
  if (/^(?:mailto:|tel:)/i.test(raw)) return options.allowContactLink === true && !/[<>]/.test(raw);
  try {
    const url = new URL(raw, 'https://editor.invalid/');
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch (_) {
    return false;
  }
}

/**
 * Tipo real de un archivo por sus primeros bytes (magic bytes), no por el
 * MIME que declara quien lo sube. Devuelve el MIME detectado o null.
 */
function detectFileType(bytes) {
  if (!bytes || bytes.length < 4) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
  if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (bytes.length >= 16 && bytes.toString('ascii', 0, 16).includes('ftyp')) return 'video/mp4';
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return 'video/webm';
  if (bytes.toString('ascii', 0, 4) === '%PDF') return 'application/pdf';
  return null;
}

function validateCssResource(value, label, errors) {
  if (typeof value !== 'string' || !value.trim()) return;
  if (/(?:javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|expression\s*\(|@import)/i.test(value)) {
    errors.push(label + ': contiene CSS o un esquema no permitido.');
    return;
  }
  const matches = [...value.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)];
  for (const match of matches) {
    const url = String(match[1] ?? match[2] ?? match[3] ?? '').trim();
    if (!isSafeResourceUrl(url, { allowDataImage: true })) errors.push(label + ': URL de recurso no permitida.');
  }
  if (/url\s*\(/i.test(value) && matches.length === 0) errors.push(label + ': referencia CSS de recurso mal formada.');
}

function validateVisualSections(content) {
  const errors = [];
  const collections = [];
  if (content.sectionEditors !== undefined) {
    if (!content.sectionEditors || typeof content.sectionEditors !== 'object' || Array.isArray(content.sectionEditors)) {
      errors.push('sectionEditors debe ser un objeto.');
    } else {
      collections.push(['sectionEditors', Object.entries(content.sectionEditors)]);
    }
  }
  if (content.sections !== undefined) {
    if (!Array.isArray(content.sections)) errors.push('sections debe ser un arreglo.');
    else collections.push(['sections', content.sections.map((section, index) => [String(section?.id || index), section])]);
  }

  for (const [collectionName, entries] of collections) {
    for (const [sectionId, section] of entries) {
      const label = collectionName + '.' + sectionId;
      if (!section || typeof section !== 'object' || Array.isArray(section)) {
        errors.push(label + ': sección inválida.');
        continue;
      }
      if (section.elements !== undefined && !Array.isArray(section.elements)) {
        errors.push(label + '.elements debe ser un arreglo.');
        continue;
      }
      const elements = section.elements || [];
      if (elements.length > 1000) {
        errors.push(label + ': supera el máximo de 1000 elementos.');
        continue;
      }
      const seenIds = new Set();
      elements.forEach((item, index) => {
        const itemLabel = label + '.elements[' + index + ']';
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
          errors.push(itemLabel + ': elemento inválido.');
          return;
        }
        if (item.id != null) {
          if (typeof item.id !== 'string' || !item.id.trim() || item.id.length > 200) {
            errors.push(itemLabel + '.id: identificador inválido.');
          } else if (seenIds.has(item.id)) {
            errors.push(itemLabel + '.id: identificador duplicado en la sección.');
          } else {
            seenIds.add(item.id);
          }
        }
        if (item.type != null && !['text', 'image', 'video', 'pdf', 'shape', 'button', 'icon', 'emoji', 'widget', 'background'].includes(item.type)) {
          errors.push(itemLabel + '.type: tipo de elemento no permitido.');
        }
        const numberRanges = { x: [-100, 2000], y: [-100, 2000], width: [1, 2000], height: [1, 2000], rotation: [-360, 360], opacity: [0, 1], zIndex: [0, 1000], fontSize: [8, 200], borderRadius: [0, 200], borderWidth: [0, 50] };
        for (const [field, [min, max]] of Object.entries(numberRanges)) {
          if (item[field] != null && (typeof item[field] !== 'number' || !Number.isFinite(item[field]) || item[field] < min || item[field] > max)) {
            errors.push(itemLabel + '.' + field + ': valor fuera del rango permitido.');
          }
        }
        for (const field of ['visible', 'locked', 'isBackground']) {
          if (item[field] != null && typeof item[field] !== 'boolean') errors.push(itemLabel + '.' + field + ': debe ser verdadero o falso.');
        }
        if (item.buttonStyle != null && !['gold', 'dark', 'light', 'ghost'].includes(item.buttonStyle)) errors.push(itemLabel + '.buttonStyle: estilo de botón no permitido.');
        if (item.buttonSize != null && !['small', 'medium', 'large'].includes(item.buttonSize)) errors.push(itemLabel + '.buttonSize: tamaño de botón no permitido.');
        if (item.buttonShadow != null && !['none', 'soft', 'strong'].includes(item.buttonShadow)) errors.push(itemLabel + '.buttonShadow: sombra de botón no permitida.');
        if (item.buttonShape != null && !['pill', 'soft', 'square'].includes(item.buttonShape)) errors.push(itemLabel + '.buttonShape: forma de botón no permitida.');
        if (item.shapeKind != null && !['rect', 'rounded', 'circle', 'triangle', 'diamond', 'star', 'arrow', 'line'].includes(item.shapeKind)) errors.push(itemLabel + '.shapeKind: forma no permitida.');
        if (item.widgetKind != null && !['card', 'quote', 'cta', 'counter'].includes(item.widgetKind)) errors.push(itemLabel + '.widgetKind: widget no permitido.');
        if (item.image != null && !isSafeResourceUrl(item.image, { allowDataImage: true })) errors.push(itemLabel + '.image: URL no permitida.');
        if (item.url != null && !isSafeResourceUrl(item.url, { allowDataImage: true })) errors.push(itemLabel + '.url: URL no permitida.');
        if (item.videoUrl != null && !isSafeResourceUrl(item.videoUrl)) errors.push(itemLabel + '.videoUrl: URL no permitida.');
        if (item.geometry != null) {
          if (!item.geometry || typeof item.geometry !== 'object' || Array.isArray(item.geometry)) {
            errors.push(itemLabel + '.geometry: geometría inválida.');
          } else {
            for (const [field, [min, max]] of Object.entries(numberRanges)) {
              if (item.geometry[field] != null && (typeof item.geometry[field] !== 'number' || !Number.isFinite(item.geometry[field]) || item.geometry[field] < min || item.geometry[field] > max)) {
                errors.push(itemLabel + '.geometry.' + field + ': valor fuera del rango permitido.');
              }
            }
          }
        }
        if (item.src != null && !isSafeResourceUrl(item.src, { allowDataImage: true })) {
          errors.push(itemLabel + '.src: URL no permitida; data: solo admite imágenes base64 válidas.');
        }
        if (item.link != null && !isSafeResourceUrl(item.link, { allowContactLink: true })) {
          errors.push(itemLabel + '.link: enlace no permitido.');
        }
        if (item.backgroundImage != null) {
          const backgroundImage = String(item.backgroundImage).trim();
          if (/^url\s*\(/i.test(backgroundImage) || /url\s*\(/i.test(backgroundImage)) {
            validateCssResource(backgroundImage, itemLabel + '.backgroundImage', errors);
          } else if (!isSafeResourceUrl(backgroundImage, { allowDataImage: true })) {
            errors.push(itemLabel + '.backgroundImage: URL no permitida.');
          }
        }
        if (item.background != null) validateCssResource(item.background, itemLabel + '.background', errors);
        if (item.style && typeof item.style === 'object') {
          if (item.style.backgroundImage != null) validateCssResource(item.style.backgroundImage, itemLabel + '.style.backgroundImage', errors);
          if (item.style.background != null) validateCssResource(item.style.background, itemLabel + '.style.background', errors);
        }
      });
      if (section.blocks !== undefined && !Array.isArray(section.blocks)) {
        errors.push(label + '.blocks debe ser un arreglo.');
      } else if (Array.isArray(section.blocks)) {
        if (section.blocks.length > 1000) errors.push(label + ': supera el máximo de 1000 bloques.');
        section.blocks.forEach((block, index) => {
          const blockLabel = label + '.blocks[' + index + ']';
          if (!block || typeof block !== 'object' || Array.isArray(block)) {
            errors.push(blockLabel + ': bloque inválido.');
            return;
          }
          if (block.image != null && !isSafeResourceUrl(block.image, { allowDataImage: true })) {
            errors.push(blockLabel + '.image: URL no permitida; data: solo admite imágenes base64 válidas.');
          }
          if (block.src != null && !isSafeResourceUrl(block.src, { allowDataImage: true })) {
            errors.push(blockLabel + '.src: URL no permitida; data: solo admite imágenes base64 válidas.');
          }
          if (block.url != null && !isSafeResourceUrl(block.url)) {
            errors.push(blockLabel + '.url: URL no permitida; solo se admiten HTTPS o rutas relativas.');
          }
        });
      }
    }
  }
  return [...new Set(errors)];
}

/**
 * Esquema de todo content.json, no solo de sectionEditors/sections.
 * Rechaza claves desconocidas en el nivel superior, profundidad excesiva,
 * textos gigantes y URLs no permitidas también en la ruta custom
 * (customSections), la galería, los eventos, la identidad y los botones.
 * Los elementos conservan campos desconocidos (el modelo los guarda tal cual),
 * así que ahí se validan los valores conocidos y cualquier campo que parezca
 * una URL, un enlace o CSS, sin inventar una lista cerrada de claves.
 */
const TOP_LEVEL_KEYS = new Set(['promo', 'hero', 'welcome', 'videoId', 'events', 'identity', 'subscribe', 'contact', 'menu', 'sectionTitles', 'gallery', 'customSections', 'sectionEditors', 'heroButtons', 'reservations', 'mosaic', 'textStyles', 'heroCarousel', 'brand', 'heroSlides', 'logo', 'actionButton']);
const URL_FIELDS = new Set(['src', 'image', 'url', 'videoUrl', 'href', 'link', 'backgroundImage']);
const BINDING_FIELDS = new Set(['binding', 'bindingField', 'contentBinding', 'linkBinding']);

function validateContent(content) {
  const errors = [];
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    return ['El contenido debe ser un objeto.'];
  }
  for (const key of Object.keys(content)) {
    if (!TOP_LEVEL_KEYS.has(key)) errors.push('Clave desconocida en el contenido: ' + key + '.');
  }

  let nodeCount = 0;
  const walk = (value, label, depth) => {
    nodeCount += 1;
    if (nodeCount > 20000) return;
    if (depth > 6) {
      errors.push(label + ': estructura demasiado profunda.');
      return;
    }
    if (typeof value === 'string') {
      const max = /\.(src|image|backgroundImage)$/.test(label) ? 200000 : 20000;
      if (value.length > max) errors.push(label + ': texto demasiado largo.');
      return;
    }
    if (Array.isArray(value)) {
      if (value.length > 1000) errors.push(label + ': supera el máximo de 1000 elementos.');
      value.forEach((item, index) => walk(item, label + '[' + index + ']', depth + 1));
      return;
    }
    if (value && typeof value === 'object') {
      if (Object.keys(value).length > 200) errors.push(label + ': demasiadas claves.');
      for (const [key, item] of Object.entries(value)) {
        const childLabel = label + '.' + key;
        if (typeof item === 'string') {
          if (URL_FIELDS.has(key) && item.trim() && !isSafeResourceUrl(item, { allowDataImage: key !== 'link' && key !== 'href' && key !== 'videoUrl' })) {
            errors.push(childLabel + ': URL no permitida; solo se admiten HTTPS o rutas relativas.');
          }
          if (BINDING_FIELDS.has(key) && item.trim() && !/^[A-Za-z0-9_.\[\]-]+$/.test(item)) {
            errors.push(childLabel + ': ruta de enlace inválida.');
          }
          if ((key === 'background' || key === 'backgroundColor' || key === 'color' || key === 'borderColor') && item.trim()) {
            validateCssResource(item, childLabel, errors);
          }
          if (key === 'fontFamily' && /[<>;{}]/.test(item)) {
            errors.push(childLabel + ': familia tipográfica inválida.');
          }
        }
        walk(item, childLabel, depth + 1);
      }
    }
  };
  walk(content, 'content', 0);
  if (nodeCount > 20000) errors.push('content: demasiados datos.');

  const str = (label, value, max) => {
    if (value === undefined) return;
    if (typeof value !== 'string') errors.push(label + ': debe ser texto.');
    else if (value.length > max) errors.push(label + ': texto demasiado largo.');
  };
  const obj = (label, value, keys) => {
    if (value === undefined) return null;
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      errors.push(label + ': debe ser un objeto.');
      return null;
    }
    for (const key of Object.keys(value)) {
      if (!keys.has(key)) errors.push(label + '.' + key + ': clave desconocida.');
    }
    return value;
  };

  str('promo', content.promo, 200);
  const hero = obj('hero', content.hero, new Set(['title', 'l1', 'l2']));
  if (hero) { str('hero.title', hero.title, 200); str('hero.l1', hero.l1, 200); str('hero.l2', hero.l2, 200); }
  const carousel = obj('heroCarousel', content.heroCarousel, new Set(['auto', 'seconds', 'images']));
  if (carousel) {
    if (carousel.auto !== undefined && typeof carousel.auto !== 'boolean') errors.push('heroCarousel.auto: debe ser verdadero o falso.');
    if (carousel.seconds !== undefined && (!Number.isInteger(carousel.seconds) || carousel.seconds < 3 || carousel.seconds > 15)) errors.push('heroCarousel.seconds: debe ser un número entero entre 3 y 15.');
    if (carousel.images !== undefined) {
      if (!Array.isArray(carousel.images) || carousel.images.length < 1 || carousel.images.length > 6) errors.push('heroCarousel.images: debe ser una lista de 1 a 6 fotos.');
      else carousel.images.forEach((src, i) => {
        if (typeof src !== 'string' || !src.trim() || src.length > 200 || !isSafeResourceUrl(src, { allowDataImage: false })) errors.push('heroCarousel.images[' + i + ']: foto no permitida.');
      });
    }
  }
  const heroSlides = obj('heroSlides', content.heroSlides, new Set(['mode', 'slides']));
  if (heroSlides) {
    if (heroSlides.mode !== undefined && heroSlides.mode !== 'same' && heroSlides.mode !== 'per-slide') errors.push('heroSlides.mode: debe ser "same" o "per-slide".');
    if (heroSlides.slides !== undefined) {
      if (!Array.isArray(heroSlides.slides) || heroSlides.slides.length > 6) errors.push('heroSlides.slides: debe ser una lista de hasta 6 diapositivas.');
      else heroSlides.slides.forEach((s, i) => {
        if (!s || typeof s !== 'object' || Array.isArray(s)) { errors.push('heroSlides.slides[' + i + ']: diapositiva inválida.'); return; }
        for (const k of Object.keys(s)) if (!['src', 'title', 'l1', 'l2', 'style'].includes(k)) errors.push('heroSlides.slides[' + i + '].' + k + ': clave desconocida.');
        if (s.src !== undefined && (typeof s.src !== 'string' || !s.src.trim() || s.src.length > 200 || !isSafeResourceUrl(s.src, { allowDataImage: false }))) errors.push('heroSlides.slides[' + i + '].src: foto no permitida.');
        ['title', 'l1', 'l2'].forEach(f => { if (s[f] !== undefined) str('heroSlides.slides[' + i + '].' + f, s[f], 200); });
        if (s.style !== undefined) {
          if (!s.style || typeof s.style !== 'object' || Array.isArray(s.style)) errors.push('heroSlides.slides[' + i + '].style: estilo inválido.');
          else {
            for (const k of Object.keys(s.style)) if (!['bold', 'italic', 'underline', 'lineHeight'].includes(k)) errors.push('heroSlides.slides[' + i + '].style.' + k + ': clave desconocida.');
            ['bold', 'italic', 'underline'].forEach(f => { if (s.style[f] !== undefined && typeof s.style[f] !== 'boolean') errors.push('heroSlides.slides[' + i + '].style.' + f + ': debe ser verdadero o falso.'); });
            if (s.style.lineHeight !== undefined && (typeof s.style.lineHeight !== 'number' || !Number.isFinite(s.style.lineHeight) || s.style.lineHeight < 1 || s.style.lineHeight > 2)) errors.push('heroSlides.slides[' + i + '].style.lineHeight: interlineado fuera del rango permitido.');
          }
        }
      });
    }
  }
  if (content.logo !== undefined) {
    if (typeof content.logo !== 'string' || content.logo.length > 200) errors.push('logo: debe ser un texto de máximo 200 caracteres.');
    else if (content.logo.trim() && !isSafeResourceUrl(content.logo, { allowDataImage: false })) errors.push('logo: enlace de imagen no permitido.');
  }
const brand = obj('brand', content.brand, new Set(['gold', 'goldHi', 'headerBg', 'bg', 'surface', 'ink', 'muted', 'headingFont', 'bodyFont', 'buttonBg', 'buttonText', 'buttonRadius']));
  if (brand) {
    const hex = /^#[0-9a-fA-F]{6}$/;
    ['gold', 'goldHi', 'headerBg', 'bg', 'surface', 'ink', 'muted', 'buttonText'].forEach(k => {
      if (brand[k] !== undefined && (typeof brand[k] !== 'string' || !hex.test(brand[k]))) errors.push('brand.' + k + ': debe ser un color HEX como #b8860b.');
    });
    if (brand.buttonBg !== undefined && brand.buttonBg !== '' && (typeof brand.buttonBg !== 'string' || !hex.test(brand.buttonBg))) errors.push('brand.buttonBg: debe ser un color HEX o estar vacío para seguir el dorado.');
    ['headingFont', 'bodyFont'].forEach(k => {
      if (brand[k] !== undefined && (typeof brand[k] !== 'string' || brand[k].length > 40 || /[<>;{}]/.test(brand[k]))) errors.push('brand.' + k + ': fuente no permitida.');
    });
    if (brand.buttonRadius !== undefined && (!Number.isInteger(brand.buttonRadius) || brand.buttonRadius < 0 || brand.buttonRadius > 999)) errors.push('brand.buttonRadius: debe ser un número entero entre 0 y 999.');
  }
  const welcome = obj('welcome', content.welcome, new Set(['title', 'h1', 'h2', 't1', 't2', 'subtitle1', 'text1', 'subtitle2', 'text2']));
  if (welcome) {
    for (const key of ['title', 'h1', 'h2', 'subtitle1', 'subtitle2']) str('welcome.' + key, welcome[key], 500);
    for (const key of ['t1', 't2', 'text1', 'text2']) str('welcome.' + key, welcome[key], 2000);
  }
  if (content.videoId !== undefined && (typeof content.videoId !== 'string' || !/^[A-Za-z0-9_-]{6,20}$/.test(content.videoId))) {
    errors.push('videoId: identificador de vídeo inválido.');
  }
  for (const [name, list] of [['events', content.events], ['identity', content.identity]]) {
    if (list === undefined) continue;
    if (!Array.isArray(list)) { errors.push(name + ': debe ser un arreglo.'); continue; }
    if (list.length > 20) errors.push(name + ': demasiados elementos.');
    list.forEach((item, index) => {
      const itemLabel = name + '[' + index + ']';
      if (!item || typeof item !== 'object' || Array.isArray(item)) { errors.push(itemLabel + ': elemento inválido.'); return; }
      for (const key of Object.keys(item)) {
        if (!['title', 'sub', 'img', 'video'].includes(key)) errors.push(itemLabel + '.' + key + ': clave desconocida.');
      }
      str(itemLabel + '.title', item.title, 200);
      str(itemLabel + '.sub', item.sub, 500);
      if (item.video != null && item.video !== '' && !isSafeResourceUrl(item.video)) errors.push(itemLabel + '.video: URL no permitida.');
      if (item.img != null && !isSafeResourceUrl(item.img, { allowDataImage: true })) errors.push(itemLabel + '.img: URL no permitida.');
    });
  }
  const subscribe = obj('subscribe', content.subscribe, new Set(['title', 'text']));
  if (subscribe) { str('subscribe.title', subscribe.title, 200); str('subscribe.text', subscribe.text, 500); }
  const contact = obj('contact', content.contact, new Set(['email', 'displayEmail', 'phone', 'whatsapp']));
  if (contact) {
    for (const key of ['email', 'displayEmail', 'phone', 'whatsapp']) {
      str('contact.' + key, contact[key], 200);
      if (typeof contact[key] === 'string' && /[<>]/.test(contact[key])) errors.push('contact.' + key + ': valor inválido.');
    }
    if (typeof contact.whatsapp === 'string' && contact.whatsapp.trim()) {
      const waDigits = contact.whatsapp.replace(/[^0-9]/g, '');
      if (waDigits.length < 7 || waDigits.length > 15) errors.push('contact.whatsapp: número inválido.');
    }
  }
  const reservations = obj('reservations', content.reservations, new Set(['title', 'text', 'service', 'duration', 'details', 'buttonLabel']));
  if (reservations) {
    for (const key of ['title', 'text', 'service', 'duration', 'details', 'buttonLabel']) str('reservations.' + key, reservations[key], 500);
  }
  const mosaic = obj('mosaic', content.mosaic, new Set(['title']));
  if (mosaic) { str('mosaic.title', mosaic.title, 500); }
  if (content.textStyles !== undefined) {
    if (!content.textStyles || typeof content.textStyles !== 'object' || Array.isArray(content.textStyles)) {
      errors.push('textStyles: debe ser un objeto.');
    } else {
      for (const [key, style] of Object.entries(content.textStyles)) {
        if (!/^[A-Za-z0-9_.]+$/.test(key)) { errors.push('textStyles.' + key + ': clave inválida.'); continue; }
        if (!style || typeof style !== 'object' || Array.isArray(style)) { errors.push('textStyles.' + key + ': estilo inválido.'); continue; }
        for (const k of Object.keys(style)) {
          if (!['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'textDecoration', 'lineHeight', 'letterSpacing', 'color', 'textAlign'].includes(k)) errors.push('textStyles.' + key + '.' + k + ': clave desconocida.');
        }
        if (style.fontFamily != null) str('textStyles.' + key + '.fontFamily', style.fontFamily, 80);
        if (style.fontSize != null && (typeof style.fontSize !== 'number' || !Number.isFinite(style.fontSize) || style.fontSize < 8 || style.fontSize > 200)) errors.push('textStyles.' + key + '.fontSize: tamaño fuera del rango permitido.');
        if (style.letterSpacing != null && (typeof style.letterSpacing !== 'number' || !Number.isFinite(style.letterSpacing) || style.letterSpacing < -0.1 || style.letterSpacing > 0.5)) errors.push('textStyles.' + key + '.letterSpacing: espaciado fuera del rango permitido.');
        if (style.textDecoration != null && style.textDecoration !== 'none' && style.textDecoration !== 'underline') errors.push('textStyles.' + key + '.textDecoration: valor no permitido.');
        if (style.lineHeight != null && (typeof style.lineHeight !== 'number' || !Number.isFinite(style.lineHeight) || style.lineHeight < 1 || style.lineHeight > 2)) errors.push('textStyles.' + key + '.lineHeight: interlineado fuera del rango permitido.');
        if (style.color != null) validateCssResource(String(style.color), 'textStyles.' + key + '.color', errors);
      }
    }
  }
  const menu = obj('menu', content.menu, new Set(['home', 'collection', 'events', 'play', 'subscribe', 'contact', 'order', 'hidden', 'video', 'marketing', 'welcome', 'identity', 'reservations', 'mosaic']));
  if (menu) {
    for (const [key, value] of Object.entries(menu)) str('menu.' + key, value, 500);
  }
  const actionButton = obj('actionButton', content.actionButton, new Set(['show', 'label', 'linkType', 'link']));
  if (actionButton) {
    if (actionButton.show !== undefined && typeof actionButton.show !== 'boolean') errors.push('actionButton.show debe ser verdadero o falso.');
    str('actionButton.label', actionButton.label, 100);
    if (actionButton.linkType !== undefined && !['none', 'section', 'external'].includes(actionButton.linkType)) errors.push('actionButton.linkType debe ser none, section o external.');
    str('actionButton.link', actionButton.link, 300);
    if (actionButton.linkType === 'external' && actionButton.link !== undefined && !/^https:\/\//.test(actionButton.link)) errors.push('actionButton.link debe empezar por https:// cuando es externo.');
    if (actionButton.linkType === 'section' && actionButton.link !== undefined && !/^#/.test(actionButton.link)) errors.push('actionButton.link debe empezar por # cuando es una sección del sitio.');
  }
  const sectionTitles = obj('sectionTitles', content.sectionTitles, new Set(['video', 'events', 'collection', 'identity', 'play', 'contact', 'home', 'welcome', 'marketing', 'subscribe', 'gallery', 'navigation', 'reservations', 'mosaic']));
  if (sectionTitles) {
    for (const [key, value] of Object.entries(sectionTitles)) str('sectionTitles.' + key, value, 200);
  }
  if (content.gallery !== undefined) {
    if (!Array.isArray(content.gallery)) errors.push('gallery: debe ser un arreglo.');
    else {
      if (content.gallery.length > 50) errors.push('gallery: demasiadas imágenes.');
      content.gallery.forEach((item, index) => {
        if (typeof item !== 'string') errors.push('gallery[' + index + ']: debe ser texto.');
        else if (item.trim() && !isSafeResourceUrl(item, { allowDataImage: true })) errors.push('gallery[' + index + ']: URL no permitida.');
      });
    }
  }
  if (content.customSections !== undefined) {
    if (!Array.isArray(content.customSections)) errors.push('customSections: debe ser un arreglo.');
    else {
      if (content.customSections.length > 50) errors.push('customSections: demasiadas secciones.');
      content.customSections.forEach((item, index) => {
        const itemLabel = 'customSections[' + index + ']';
        if (!item || typeof item !== 'object' || Array.isArray(item)) { errors.push(itemLabel + ': sección inválida.'); return; }
        for (const key of Object.keys(item)) {
          if (!['id', 'title', 'text', 'image', 'videoUrl', 'font', 'color', 'background', 'preset', 'template', 'visible'].includes(key)) {
            errors.push(itemLabel + '.' + key + ': clave desconocida.');
          }
        }
        str(itemLabel + '.id', item.id, 200);
        str(itemLabel + '.title', item.title, 200);
        if (item.visible !== undefined && typeof item.visible !== 'boolean') errors.push(itemLabel + '.visible: debe ser verdadero o falso.');
        str(itemLabel + '.text', item.text, 5000);
        if (item.image != null && item.image !== '' && !isSafeResourceUrl(item.image, { allowDataImage: true })) errors.push(itemLabel + '.image: URL no permitida.');
        if (item.videoUrl != null && item.videoUrl !== '' && !isSafeResourceUrl(item.videoUrl)) errors.push(itemLabel + '.videoUrl: URL no permitida.');
        if (item.font != null && typeof item.font !== 'string') errors.push(itemLabel + '.font: debe ser texto.');
        if (item.color != null) validateCssResource(String(item.color), itemLabel + '.color', errors);
        if (item.background != null) validateCssResource(String(item.background), itemLabel + '.background', errors);
      });
    }
  }
  if (content.heroButtons !== undefined) {
    if (!Array.isArray(content.heroButtons)) errors.push('heroButtons: debe ser un arreglo.');
    else {
      if (content.heroButtons.length > 10) errors.push('heroButtons: demasiados botones.');
      content.heroButtons.forEach((item, index) => {
        const itemLabel = 'heroButtons[' + index + ']';
        if (!item || typeof item !== 'object' || Array.isArray(item)) { errors.push(itemLabel + ': botón inválido.'); return; }
        for (const key of Object.keys(item)) {
          if (!['label', 'href', 'buttonStyle', 'buttonSize', 'buttonShadow', 'buttonShape'].includes(key)) {
            errors.push(itemLabel + '.' + key + ': clave desconocida.');
          }
        }
        str(itemLabel + '.label', item.label, 200);
        if (item.href != null && item.href !== '' && !isSafeResourceUrl(item.href)) errors.push(itemLabel + '.href: enlace no permitido.');
        if (item.buttonStyle != null && !['gold', 'dark', 'light', 'ghost'].includes(item.buttonStyle)) errors.push(itemLabel + '.buttonStyle: estilo no permitido.');
        if (item.buttonSize != null && !['small', 'medium', 'large'].includes(item.buttonSize)) errors.push(itemLabel + '.buttonSize: tamaño no permitido.');
        if (item.buttonShadow != null && !['none', 'soft', 'strong'].includes(item.buttonShadow)) errors.push(itemLabel + '.buttonShadow: sombra no permitida.');
        if (item.buttonShape != null && !['pill', 'soft', 'square'].includes(item.buttonShape)) errors.push(itemLabel + '.buttonShape: forma no permitida.');
      });
    }
  }
  if (content.sectionEditors !== undefined) {
    if (!content.sectionEditors || typeof content.sectionEditors !== 'object' || Array.isArray(content.sectionEditors)) {
      errors.push('sectionEditors debe ser un objeto.');
    } else if (Object.keys(content.sectionEditors).length > 50) {
      errors.push('sectionEditors: demasiadas secciones.');
    } else {
      for (const [sectionId, section] of Object.entries(content.sectionEditors)) {
        if (!/^[A-Za-z0-9_-]+$/.test(sectionId)) errors.push('sectionEditors: identificador de sección inválido: ' + sectionId + '.');
        if (!section || typeof section !== 'object' || Array.isArray(section)) { errors.push('sectionEditors.' + sectionId + ': sección inválida.'); continue; }
        for (const key of Object.keys(section)) {
          if (!['closed', 'title', 'id', 'height', 'elements', 'text', 'image', 'videoUrl', 'font', 'color', 'background', 'preset', 'template', 'blocks', 'layout'].includes(key)) {
            errors.push('sectionEditors.' + sectionId + '.' + key + ': clave desconocida.');
          }
        }
        if (section.height != null && (typeof section.height !== 'number' || !Number.isFinite(section.height) || section.height < 100 || section.height > 2000)) {
          errors.push('sectionEditors.' + sectionId + '.height: altura fuera del rango permitido.');
        }
      }
    }
  }

  errors.push(...validateVisualSections(content));
  return [...new Set(errors)];
}

function isValidSession(token) {
  const [expires, signature, extra] = String(token || '').split('.');
  if (!expires || !signature || extra || !/^\d+$/.test(expires) || Number(expires) <= Date.now()) return false;
  // Acepta la firma antigua (sin versión) y la nueva con SESSION_VERSION,
  // para que poner SESSION_VERSION revoque solo las sesiones nuevas.
  if (safeEqual(signature, sign(expires))) return true;
  return SESSION_VERSION !== '' && safeEqual(signature, sign(expires + ':' + SESSION_VERSION));
}

function githubHeaders() {
  return {
    Authorization: 'Bearer ' + ENV.GITHUB_TOKEN,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'the-homeless-alchemist-admin'
  };
}

function isAdminBlobUrl(value) {
  let url;
  try {
    url = new URL(String(value));
  } catch (_) {
    return false;
  }

  if (url.protocol !== 'https:' ||
      url.username || url.password || url.port ||
      !/^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/i.test(url.hostname) ||
      url.search || url.hash) {
    return false;
  }

  const segments = url.pathname.split('/');
  if (segments.length < 3 || segments[0] !== '' || segments[1] !== 'admin') return false;

  try {
    const fileSegments = segments.slice(2).map(segment => decodeURIComponent(segment));
    return fileSegments.length > 0 && fileSegments.every(segment =>
      segment && segment !== '.' && segment !== '..' &&
      !segment.includes('/') && !segment.includes('\\')
    );
  } catch (_) {
    return false;
  }
}

function contentsUrl(path = '') {
  const encodedPath = path.split('/').filter(Boolean).map(encodeURIComponent).join('/');
  return `https://api.github.com/repos/${REPO}/contents/${encodedPath}`;
}

async function githubJson(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...githubHeaders(), ...(options.headers || {}) } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    // No se filtra el mensaje de GitHub: el cliente solo ve el estado.
    const error = new Error('GitHub respondió ' + response.status);
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function saveFile(path, base64, message, expectedSha) {
  let existing;
  try {
    existing = await githubJson(contentsUrl(path) + '?ref=' + encodeURIComponent(BRANCH));
  } catch (error) {
    if (error.status === 404) {
      const conflict = new Error('No existe el contenido original en la rama de trabajo. Se bloqueó el guardado para evitar crear un archivo incompleto.');
      conflict.status = 409;
      throw conflict;
    }
    throw error;
  }

  if (!expectedSha || existing.sha !== expectedSha) {
    const conflict = new Error('El contenido cambió en GitHub desde que abriste el editor. Recarga el panel antes de guardar para evitar sobrescribir cambios.');
    conflict.status = 409;
    throw conflict;
  }

  return githubJson(contentsUrl(path), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, content: base64, branch: BRANCH, sha: existing.sha })
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST.' });
  // El panel solo puede operar en despliegues Preview de ramas de trabajo.
  // Nunca se permite escribir en Production ni en la rama principal.
  if (ENV.VERCEL_ENV === 'production' || ENV.VERCEL_ENV !== 'preview' || BRANCH === 'main' || BRANCH !== WRITABLE_BRANCH) {
    return res.status(403).json({ error: 'El administrador solo está disponible en Preview y en una rama de trabajo.' });
  }

  try {
    let body;
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    } catch (_) {
      return res.status(400).json({ error: 'El cuerpo enviado no es JSON válido.' });
    }
    const action = String(req.query?.a || '');
    if (!ENV.ADMIN_PASSWORD || !ENV.SESSION_SECRET || ENV.SESSION_SECRET === ENV.ADMIN_PASSWORD || !ENV.GITHUB_TOKEN || !REPO || !/^[^/]+\/[^/]+$/.test(REPO)) {
      return res.status(500).json({ error: 'Faltan variables de entorno válidas en Vercel.' });
    }

    if (action === 'login') {
      const ip = clientIp(req);
      if (isLoginBlocked(ip)) {
        return res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' });
      }
      if (!safeEqual(body.password || '', ENV.ADMIN_PASSWORD)) {
        recordLoginFailure(ip);
        await new Promise(resolve => setTimeout(resolve, 900));
        return res.status(401).json({ error: 'Contraseña incorrecta.' });
      }
      loginAttempts.delete(ip);
      const expires = String(Date.now() + SESSION_TTL_MS);
      const tokenValue = SESSION_VERSION ? expires + ':' + SESSION_VERSION : expires;
      return res.status(200).json({ token: expires + '.' + sign(tokenValue) });
    }

    const authorization = String(req.headers?.authorization || '');
    const token = body.token || authorization.replace(/^Bearer\s+/i, '');
    if (!isValidSession(token)) return res.status(401).json({ error: 'Sesión expirada. Vuelve a iniciar sesión.' });

    if (action === 'me') {
      return res.status(200).json({ ok: true });
    }

    if (action === 'load') {
      const file = await githubJson(contentsUrl('content.json') + '?ref=' + encodeURIComponent(BRANCH));
      if (file.type !== 'file' || file.encoding !== 'base64' || typeof file.content !== 'string' || !file.sha) {
        return res.status(502).json({ error: 'GitHub no devolvió un archivo content.json íntegro. No se habilitó el editor.' });
      }
      let content;
      try {
        content = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
      } catch (_) {
        return res.status(502).json({ error: 'content.json no contiene JSON válido. Se bloqueó la edición para proteger los datos.' });
      }
      if (!content || typeof content !== 'object' || Array.isArray(content) || Object.keys(content).length === 0) {
        return res.status(502).json({ error: 'content.json está vacío o tiene una estructura inválida. Se bloqueó la edición.' });
      }
      return res.status(200).json({ content, contentSha: file.sha, branch: BRANCH });
    }

    if (action === 'save') {
      if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content) || Object.keys(body.content).length === 0) {
        return res.status(400).json({ error: 'El contenido enviado está vacío o no es válido. No se guardó ningún cambio.' });
      }
      if (typeof body.expectedSha !== 'string' || !/^[a-f0-9]{40}$/i.test(body.expectedSha)) {
        return res.status(400).json({ error: 'Falta la versión original del contenido. Recarga el panel antes de guardar.' });
      }
      const validationErrors = validateContent(body.content);
      if (validationErrors.length) {
        return res.status(400).json({
          error: 'Validación de seguridad: ' + validationErrors.slice(0, 5).join(' ') +
            (validationErrors.length > 5 ? ' (y ' + (validationErrors.length - 5) + ' errores más).' : '')
        });
      }
      const serialized = JSON.stringify(body.content, null, 2);
      if (Buffer.byteLength(serialized, 'utf8') > 200000) {
        return res.status(413).json({ error: 'El contenido supera el límite permitido.' });
      }
      const result = await saveFile('content.json', Buffer.from(serialized, 'utf8').toString('base64'), 'Actualizar contenido desde el panel', body.expectedSha);
      return res.status(200).json({ ok: true, commit: result.commit?.sha || null, contentSha: result.content?.sha || null, branch: BRANCH });
    }

    if (action === 'upload') {
      const data = String(body.data || '');
      const mimeType = String(body.mimeType || 'image/jpeg').toLowerCase();
      const allowedTypes = ['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf'];
      if (!allowedTypes.includes(mimeType)) return res.status(415).json({ error: 'Formato no compatible. Usa JPG, PNG, WebP, GIF, MP4, WebM o PDF.' });
      if (!data || !/^[A-Za-z0-9+/]+={0,2}$/.test(data) || data.length > 4.2e6) {
        return res.status(400).json({ error: 'El archivo está vacío, no es válido o supera el tamaño permitido.' });
      }
      if (!ENV.BLOB_READ_WRITE_TOKEN) {
        return res.status(500).json({ error: 'Falta conectar el almacenamiento multimedia de Vercel Blob.' });
      }

      const originalName = String(body.name || 'archivo').replace(/\.[^.]+$/, '');
      const name = originalName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'archivo';
      const bytes = Buffer.from(data, 'base64');
      if (!bytes.length || bytes.length > 3 * 1024 * 1024) {
        return res.status(413).json({ error: 'El archivo supera el límite de 3 MB.' });
      }
      // El tipo real del archivo debe coincidir con el declarado: si alguien
      // renombra un ejecutable a .jpg, se rechaza aquí.
      const detectedType = detectFileType(bytes);
      if (detectedType !== mimeType) {
        return res.status(415).json({ error: 'El contenido del archivo no coincide con su formato declarado.' });
      }
      const extension = ({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm','application/pdf':'pdf'})[mimeType];

      const { put } = await import('@vercel/blob');
      const blob = await put(`admin/${Date.now()}-${name}.${extension}`, bytes, {
        access: 'public',
        addRandomSuffix: true,
        contentType: mimeType,
        token: ENV.BLOB_READ_WRITE_TOKEN
      });

      return res.status(200).json({ url: blob.url, pathname: blob.pathname });
    }

    if (action === 'list-blobs') {
      if (!ENV.BLOB_READ_WRITE_TOKEN) return res.status(500).json({ error: 'Falta conectar Vercel Blob.' });
      const { list } = await import('@vercel/blob');
      const result = await list({ prefix: 'admin/', token: ENV.BLOB_READ_WRITE_TOKEN });
      return res.status(200).json({ blobs: (result.blobs || []).map(item => ({ url: item.url, pathname: item.pathname, size: item.size, uploadedAt: item.uploadedAt })) });
    }

    if (action === 'delete') {
      if (!ENV.BLOB_READ_WRITE_TOKEN) {
        return res.status(500).json({ error: 'Falta conectar el almacenamiento multimedia de Vercel Blob.' });
      }
      const url = String(body.url || '');
      if (!isAdminBlobUrl(url)) {
        return res.status(400).json({ error: 'Solo se pueden eliminar archivos del panel bajo el prefijo admin/.' });
      }

      const { del, list } = await import('@vercel/blob');
      let cursor;
      let belongsToAdminStorage = false;
      do {
        const options = { prefix: 'admin/', token: ENV.BLOB_READ_WRITE_TOKEN };
        if (cursor) options.cursor = cursor;
        const page = await list(options);
        belongsToAdminStorage = (page.blobs || []).some(item => item.url === url);
        cursor = page.cursor;
      } while (cursor && !belongsToAdminStorage);

      if (!belongsToAdminStorage) {
        return res.status(404).json({ error: 'El archivo no pertenece al almacenamiento del panel.' });
      }
      await del(url, { token: ENV.BLOB_READ_WRITE_TOKEN });
      return res.status(200).json({ ok: true });
    }

    if (action === 'list') {
      const root = await githubJson(contentsUrl('') + '?ref=' + encodeURIComponent(BRANCH));
      const files = root.filter(item => item.type === 'file' && /\.(jpe?g|png|webp|gif)$/i.test(item.name)).map(item => item.name);
      try {
        const images = await githubJson(contentsUrl('img') + '?ref=' + encodeURIComponent(BRANCH));
        for (const item of images) {
          if (item.type === 'file' && /\.(jpe?g|png|webp|gif)$/i.test(item.name)) files.push('img/' + item.name);
        }
      } catch (error) {
        if (error.status !== 404) throw error;
      }
      return res.status(200).json({ files });
    }

    return res.status(404).json({ error: 'Acción desconocida.' });
  } catch (error) {
    // No se filtra el mensaje de GitHub ni de ninguna dependencia al cliente:
    // el detalle queda solo en el registro del servidor.
    console.error('Admin API error:', error.message);
    if (error.status === 409) {
      return res.status(409).json({ error: 'El contenido cambió en GitHub desde que abriste el editor. Recarga el panel antes de guardar para evitar sobrescribir cambios.' });
    }
    if (error.status === 404) {
      return res.status(404).json({ error: 'No se encontró el recurso solicitado.' });
    }
    return res.status(500).json({ error: 'No se pudo completar la operación. Inténtalo de nuevo.' });
  }
};
