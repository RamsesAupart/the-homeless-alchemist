// Servidor del panel: login, guardar contenido y subir fotos. Escribe en tu repositorio de GitHub.
const c = require('crypto');
const E = process.env, BR = E.GITHUB_BRANCH || 'main';
const SEC = E.SESSION_SECRET || c.createHash('sha256').update('s' + E.ADMIN_PASSWORD).digest('hex');
const sign = x => c.createHmac('sha256', SEC).update(x).digest('hex');
const h256 = x => c.createHash('sha256').update(String(x)).digest();
const same = (a, b) => c.timingSafeEqual(h256(a), h256(b));
const valid = t => { const [e, s] = String(t || '').split('.'); return !!(e && s && +e > Date.now() && same(s, sign(e))); };

async function put(path, b64, msg) {
  const u = `https://api.github.com/repos/${E.GITHUB_REPO}/contents/${path}`;
  const h = { Authorization: 'Bearer ' + E.GITHUB_TOKEN, 'User-Agent': 'admin-panel', Accept: 'application/vnd.github+json' };
  const g = await fetch(u + '?ref=' + BR, { headers: h });
  const sha = g.ok ? (await g.json()).sha : undefined;
  const r = await fetch(u, { method: 'PUT', headers: h, body: JSON.stringify({ message: msg, content: b64, branch: BR, sha }) });
  if (!r.ok) throw new Error('GitHub respondió ' + r.status);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const a = req.query.a;
    if (!E.ADMIN_PASSWORD || !E.GITHUB_TOKEN || !E.GITHUB_REPO) return res.status(500).json({ error: 'Faltan variables de entorno en Vercel' });
    if (a === 'login') {
      if (!same(b.password || '', E.ADMIN_PASSWORD)) { await new Promise(r => setTimeout(r, 1200)); return res.status(401).json({ error: 'Contraseña incorrecta' }); }
      const e = String(Date.now() + 12 * 3600e3);
      return res.json({ token: e + '.' + sign(e) });
    }
    if (!valid(b.token)) return res.status(401).json({ error: 'Sesión expirada' });
    if (a === 'save') {
      if (!b.content || typeof b.content !== 'object') return res.status(400).json({ error: 'Contenido inválido' });
      const txt = JSON.stringify(b.content, null, 2);
      if (txt.length > 200000) return res.status(400).json({ error: 'Contenido demasiado grande' });
      await put('content.json', Buffer.from(txt).toString('base64'), 'Editar contenido desde el panel');
      return res.json({ ok: true });
    }
    if (a === 'upload') {
      const name = String(b.name || 'foto').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) + '.jpg';
      if (!b.data || b.data.length > 4.2e6) return res.status(400).json({ error: 'Foto demasiado pesada' });
      const path = 'img/' + Date.now() + '-' + name;
      await put(path, b.data, 'Subir foto desde el panel');
      return res.json({ path });
    }
    res.status(404).json({ error: 'Acción desconocida' });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
};
EOF
node --check api/admin.js && echo api-okmkdir -p /home/claude/repo/admin /home/claude/repo/api && cd /home/claude/repo && cat > content.json <<'EOF'
{
  "promo": "Get 20% off this month when you try get subscription!",
  "hero": {"title": "UNMASK THE GAME.", "l1": "YOU ARE MORE THAN YOU THINK YOU ARE", "l2": "THE CARDS KNOW YOU BETTER THAN YOU KNOW YOURSELF."},
  "welcome": {"title": "Welcome to The Homeless Alchemist", "h1": "Transform your self-awareness", "t1": "At The Homeless Alchemist, we offer board games that encourage self-discovery and personal growth. Our focus on archetypes helps players explore who they truly are and", "h2": "About the site", "t2": "Online store and event platform for board games. We specialize in archetype-based self-discovery games. The site also offers informative content about the purpose of board games."},
  "videoId": "s8nFACrLxr0",
  "events": [
    {"title": "Grand commemoration!", "sub": "High Impact Event - Playa del Carmen 2023", "img": "event-1.jpg"},
    {"title": "Strangers?", "sub": "Night at Casa Mnantial - Tulum 2023", "img": "event-2.jpg"},
    {"title": "The opportunity to see beyond!", "sub": "High Impact Event - Playa del Carmen 2023", "img": "event-3.jpg"},
    {"title": "Seeing through the mirror!", "sub": "Strangers?", "img": "event-4.jpg"}
  ],
  "identity": [
    {"title": "CAROLINE MYSS", "sub": "Identity Pursuit.", "img": "identity-1.jpg"},
    {"title": "KEN BECK", "sub": "More of Identity Pursuit", "img": "identity-2.jpg"}
  ],
  "subscribe": {"title": "Subscribe.", "text": "Get a 10% discount on your first purchase when you sign up for our newsletter!"},
  "contact": {"email": "davinolivier@gmail.com", "phone": "+33 7 86 64 24 54"}
}
EOF
cat > vercel.json <<'EOF'
{"rewrites":[{"source":"/admin","destination":"/admin/index.html"}]}
EOF
cat > api/admin.js <<'EOF'
// Servidor del panel: login, guardar contenido y subir fotos. Escribe en tu repositorio de GitHub.
const c = require('crypto');
const E = process.env, BR = E.GITHUB_BRANCH || 'main';
const SEC = E.SESSION_SECRET || c.createHash('sha256').update('s' + E.ADMIN_PASSWORD).digest('hex');
const sign = x => c.createHmac('sha256', SEC).update(x).digest('hex');
const h256 = x => c.createHash('sha256').update(String(x)).digest();
const same = (a, b) => c.timingSafeEqual(h256(a), h256(b));
const valid = t => { const [e, s] = String(t || '').split('.'); return !!(e && s && +e > Date.now() && same(s, sign(e))); };

async function put(path, b64, msg) {
  const u = `https://api.github.com/repos/${E.GITHUB_REPO}/contents/${path}`;
  const h = { Authorization: 'Bearer ' + E.GITHUB_TOKEN, 'User-Agent': 'admin-panel', Accept: 'application/vnd.github+json' };
  const g = await fetch(u + '?ref=' + BR, { headers: h });
  const sha = g.ok ? (await g.json()).sha : undefined;
  const r = await fetch(u, { method: 'PUT', headers: h, body: JSON.stringify({ message: msg, content: b64, branch: BR, sha }) });
  if (!r.ok) throw new Error('GitHub respondió ' + r.status);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const a = req.query.a;
    if (!E.ADMIN_PASSWORD || !E.GITHUB_TOKEN || !E.GITHUB_REPO) return res.status(500).json({ error: 'Faltan variables de entorno en Vercel' });
    if (a === 'login') {
      if (!same(b.password || '', E.ADMIN_PASSWORD)) { await new Promise(r => setTimeout(r, 1200)); return res.status(401).json({ error: 'Contraseña incorrecta' }); }
      const e = String(Date.now() + 12 * 3600e3);
      return res.json({ token: e + '.' + sign(e) });
    }
    if (!valid(b.token)) return res.status(401).json({ error: 'Sesión expirada' });
    if (a === 'save') {
      if (!b.content || typeof b.content !== 'object') return res.status(400).json({ error: 'Contenido inválido' });
      const txt = JSON.stringify(b.content, null, 2);
      if (txt.length > 200000) return res.status(400).json({ error: 'Contenido demasiado grande' });
      await put('content.json', Buffer.from(txt).toString('base64'), 'Editar contenido desde el panel');
      return res.json({ ok: true });
    }
    if (a === 'upload') {
      const name = String(b.name || 'foto').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) + '.jpg';
      if (!b.data || b.data.length > 4.2e6) return res.status(400).json({ error: 'Foto demasiado pesada' });
      const path = 'img/' + Date.now() + '-' + name;
      await put(path, b.data, 'Subir foto desde el panel');
      return res.json({ path });
    }
    res.status(404).json({ error: 'Acción desconocida' });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
};
EOF
node --check api/admin.js && echo api-ok
