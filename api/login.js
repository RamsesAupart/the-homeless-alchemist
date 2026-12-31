// Vercel Serverless Function: solo el acceso al panel (login y sesión).
// Es la lógica de acceso de api/admin.js (v1) reducida a entrar y comprobar
// la sesión: no carga, no guarda y no toca GitHub. El panel sigue publicando
// desde el navegador con el token de GitHub del usuario.
const crypto = require('crypto');

const ENV = process.env;
const SESSION_SECRET = ENV.SESSION_SECRET || '';
// Versión de sesión opcional: si Marco pone SESSION_VERSION con un valor
// nuevo en Vercel, todas las sesiones anteriores dejan de valer (revocación).
// Si no está definida, las sesiones actuales siguen funcionando.
const SESSION_VERSION = ENV.SESSION_VERSION || '';
// Las sesiones nuevas duran 4 horas. El flujo de login no cambia:
// al vencer, el panel pide entrar de nuevo.
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;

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

function isValidSession(token) {
  const [expires, signature, extra] = String(token || '').split('.');
  if (!expires || !signature || extra || !/^\d+$/.test(expires) || Number(expires) <= Date.now()) return false;
  // Acepta la firma antigua (sin versión) y la nueva con SESSION_VERSION,
  // para que poner SESSION_VERSION revoque solo las sesiones nuevas.
  if (safeEqual(signature, sign(expires))) return true;
  return SESSION_VERSION !== '' && safeEqual(signature, sign(expires + ':' + SESSION_VERSION));
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST.' });

  try {
    let body;
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    } catch (_) {
      return res.status(400).json({ error: 'El cuerpo enviado no es JSON válido.' });
    }
    const action = String(req.query?.a || '');
    if (!ENV.ADMIN_PASSWORD || !ENV.SESSION_SECRET || ENV.SESSION_SECRET === ENV.ADMIN_PASSWORD) {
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

    return res.status(404).json({ error: 'Acción desconocida.' });
  } catch (error) {
    // No se filtra el detalle al cliente: queda solo en el registro del servidor.
    console.error('Login API error:', error.message);
    return res.status(500).json({ error: 'No se pudo completar la operación. Inténtalo de nuevo.' });
  }
};
