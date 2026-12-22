// Vercel Serverless Function: autenticación y persistencia del panel en GitHub.
const crypto = require('crypto');

const ENV = process.env;
const REPO = ENV.GITHUB_REPO;
const BRANCH = ENV.VERCEL_GIT_COMMIT_REF || '';
const SESSION_SECRET = ENV.SESSION_SECRET || '';
const WRITABLE_BRANCH = 'cleanup/admin-api';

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
      elements.forEach((item, index) => {
        const itemLabel = label + '.elements[' + index + ']';
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
          errors.push(itemLabel + ': elemento inválido.');
          return;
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

function isValidSession(token) {
  const [expires, signature, extra] = String(token || '').split('.');
  if (!expires || !signature || extra || !/^\d+$/.test(expires) || Number(expires) <= Date.now()) return false;
  return safeEqual(signature, sign(expires));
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
    const error = new Error(payload.message || `GitHub respondió ${response.status}`);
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
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const action = String(req.query?.a || '');
    if (!ENV.ADMIN_PASSWORD || !ENV.SESSION_SECRET || ENV.SESSION_SECRET === ENV.ADMIN_PASSWORD || !ENV.GITHUB_TOKEN || !REPO || !/^[^/]+\/[^/]+$/.test(REPO)) {
      return res.status(500).json({ error: 'Faltan variables de entorno válidas en Vercel.' });
    }

    if (action === 'login') {
      if (!safeEqual(body.password || '', ENV.ADMIN_PASSWORD)) {
        await new Promise(resolve => setTimeout(resolve, 900));
        return res.status(401).json({ error: 'Contraseña incorrecta.' });
      }
      const expires = String(Date.now() + 12 * 60 * 60 * 1000);
      return res.status(200).json({ token: expires + '.' + sign(expires) });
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
      const validationErrors = validateVisualSections(body.content);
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
    console.error('Admin API error:', error.message);
    return res.status(error.status === 409 ? 409 : 500).json({ error: 'No se pudo completar la operación. ' + error.message });
  }
};
