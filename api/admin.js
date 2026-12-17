// Vercel Serverless Function: autenticación y persistencia del panel en GitHub.
const crypto = require('crypto');

const ENV = process.env;
const REPO = ENV.GITHUB_REPO;
const BRANCH = ENV.VERCEL_GIT_COMMIT_REF || '';
const SESSION_SECRET = ENV.SESSION_SECRET || '';
const WRITABLE_BRANCH = 'fix/admin-content-safety-sync';

const sha256 = value => crypto.createHash('sha256').update(String(value)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));
const sign = value => crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('hex');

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
