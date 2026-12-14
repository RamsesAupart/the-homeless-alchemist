// API del panel del alquimista. Solo escribe en la rama del deployment actual.
const crypto = require('crypto');
const env = process.env;
const branch = env.VERCEL_GIT_COMMIT_REF || env.GITHUB_BRANCH;
const secret = env.SESSION_SECRET || crypto.createHash('sha256').update('alchemist:' + (env.ADMIN_PASSWORD || '')).digest('hex');
const sign = value => crypto.createHmac('sha256', secret).update(value).digest('hex');
const digest = value => crypto.createHash('sha256').update(String(value)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(digest(a), digest(b));
const validSession = token => {
  const [expires, signature] = String(token || '').split('.');
  return Boolean(expires && signature && Number(expires) > Date.now() && safeEqual(signature, sign(expires)));
};

async function saveToGitHub(path, contentBase64, message) {
  const url = `https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`;
  const headers = {
    Authorization: 'Bearer ' + env.GITHUB_TOKEN,
    'User-Agent': 'the-homeless-alchemist-admin',
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };
  const current = await fetch(url + '?ref=' + encodeURIComponent(branch), { headers });
  let sha;
  if (current.ok) sha = (await current.json()).sha;
  else if (current.status !== 404) throw new Error('No se pudo consultar GitHub (' + current.status + ')');

  const response = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ message, content: contentBase64, branch, ...(sha ? { sha } : {}) })
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error('GitHub no pudo guardar el archivo (' + response.status + '): ' + (detail.message || 'error'));
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const action = req.query.a;

    if (!env.ADMIN_PASSWORD || !env.GITHUB_TOKEN || !env.GITHUB_REPO || !branch) {
      return res.status(503).json({ error: 'El panel necesita ADMIN_PASSWORD, GITHUB_TOKEN, GITHUB_REPO y una rama de despliegue válida en Vercel.' });
    }

    if (action === 'login') {
      if (!safeEqual(body.password || '', env.ADMIN_PASSWORD)) {
        await new Promise(resolve => setTimeout(resolve, 900));
        return res.status(401).json({ error: 'Contraseña incorrecta' });
      }
      const expires = String(Date.now() + 12 * 60 * 60 * 1000);
      return res.status(200).json({ token: expires + '.' + sign(expires) });
    }

    if (!validSession(body.token)) return res.status(401).json({ error: 'La sesión expiró. Vuelve a entrar.' });

    if (action === 'save') {
      if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content)) {
        return res.status(400).json({ error: 'Contenido inválido' });
      }
      const text = JSON.stringify(body.content, null, 2);
      if (text.length > 200000) return res.status(413).json({ error: 'El contenido supera el límite permitido.' });
      await saveToGitHub('content.json', Buffer.from(text, 'utf8').toString('base64'), 'Actualizar contenido desde el panel');
      return res.status(200).json({ ok: true, branch });
    }

    if (action === 'upload') {
      const name = String(body.name || 'imagen').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'imagen';
      if (typeof body.data !== 'string' || body.data.length > 4.2e6 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.data)) {
        return res.status(400).json({ error: 'La imagen no es válida o es demasiado pesada.' });
      }
      const path = 'img/' + Date.now() + '-' + name + '.jpg';
      await saveToGitHub(path, body.data, 'Subir imagen desde el panel');
      return res.status(200).json({ path });
    }

    return res.status(404).json({ error: 'Acción desconocida' });
  } catch (error) {
    return res.status(500).json({ error: String(error.message || error) });
  }
};
