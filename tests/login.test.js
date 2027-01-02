'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

// La función lee estas variables al cargarse, así que se fijan antes del require.
process.env.ADMIN_PASSWORD = 'panel-secreta-de-prueba';
process.env.SESSION_SECRET = 'secreto-de-sesion-de-prueba-largo';
delete process.env.SESSION_VERSION;

const ROOT = path.resolve(__dirname, '..');
const loginPath = require.resolve('../api/login.js');
const handler = require('../api/login.js');

const TEST_SECRET = 'secreto-de-sesion-de-prueba-largo';

function mockRes() {
  const res = {
    statusCode: 0,
    payload: null,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.payload = payload; return this; }
  };
  return res;
}

function mockReq(action, body, ip) {
  return {
    method: 'POST',
    query: { a: action },
    headers: { 'x-forwarded-for': ip || '10.0.0.1' },
    socket: { remoteAddress: ip || '10.0.0.1' },
    body: body || {}
  };
}

async function call(action, body, ip) {
  const res = mockRes();
  await handler(mockReq(action, body, ip), res);
  return res;
}

async function callWith(handlerFn, action, body, ip) {
  const res = mockRes();
  await handlerFn(mockReq(action, body, ip), res);
  return res;
}

function signWith(secret, value) {
  return crypto.createHmac('sha256', secret).update(value).digest('hex');
}

function freshHandler(env) {
  delete require.cache[loginPath];
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return require('../api/login.js');
}

// ---------------------------------------------------------------------------
// ?a=login
// ---------------------------------------------------------------------------

test('login: la contraseña correcta devuelve un token con caducidad', async () => {
  const res = await call('login', { password: 'panel-secreta-de-prueba' }, '10.0.0.1');
  assert.equal(res.statusCode, 200);
  assert.match(res.payload.token, /^\d+\.[0-9a-f]{64}$/);
  const expires = Number(res.payload.token.split('.')[0]);
  assert.ok(expires > Date.now());
  assert.ok(expires <= Date.now() + 4 * 60 * 60 * 1000);
});

test('login: la contraseña incorrecta devuelve 401 y tarda ~900 ms', async () => {
  const start = Date.now();
  const res = await call('login', { password: 'no-es-esta' }, '10.0.0.2');
  assert.ok(Date.now() - start >= 800);
  assert.equal(res.statusCode, 401);
  assert.equal(res.payload.error, 'Contraseña incorrecta.');
});

test('login: 5 fallos bloquean la IP y el sexto intento es 429', async () => {
  const ip = '10.0.0.3';
  for (let i = 0; i < 5; i++) {
    const res = await call('login', { password: 'mal-' + i }, ip);
    assert.equal(res.statusCode, 401);
  }
  const blocked = await call('login', { password: 'panel-secreta-de-prueba' }, ip);
  assert.equal(blocked.statusCode, 429);
  assert.equal(blocked.payload.error, 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.');
});

test('login: sin ADMIN_PASSWORD devuelve 500', async () => {
  const saved = process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_PASSWORD;
  try {
    const res = await call('login', { password: 'panel-secreta-de-prueba' }, '10.0.0.4');
    assert.equal(res.statusCode, 500);
    assert.equal(res.payload.error, 'Faltan variables de entorno válidas en Vercel.');
  } finally {
    process.env.ADMIN_PASSWORD = saved;
  }
});

test('login: SESSION_SECRET igual a la contraseña devuelve 500', async () => {
  const handler2 = freshHandler({
    ADMIN_PASSWORD: 'misma-clave',
    SESSION_SECRET: 'misma-clave',
    SESSION_VERSION: undefined
  });
  try {
    const res = await callWith(handler2, 'login', { password: 'misma-clave' }, '10.0.0.5');
    assert.equal(res.statusCode, 500);
    assert.equal(res.payload.error, 'Faltan variables de entorno válidas en Vercel.');
  } finally {
    freshHandler({
      ADMIN_PASSWORD: 'panel-secreta-de-prueba',
      SESSION_SECRET: TEST_SECRET,
      SESSION_VERSION: undefined
    });
  }
});

// ---------------------------------------------------------------------------
// ?a=me
// ---------------------------------------------------------------------------

test('me: un token válido devuelve ok', async () => {
  const login = await call('login', { password: 'panel-secreta-de-prueba' }, '10.0.0.6');
  assert.equal(login.statusCode, 200);
  const res = await call('me', { token: login.payload.token }, '10.0.0.6');
  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.ok, true);
});

test('me: un token caducado es rechazado', async () => {
  const expires = String(Date.now() - 1000);
  const token = expires + '.' + signWith(TEST_SECRET, expires);
  const res = await call('me', { token }, '10.0.0.7');
  assert.equal(res.statusCode, 401);
  assert.equal(res.payload.error, 'Sesión expirada. Vuelve a iniciar sesión.');
});

test('me: un token firmado con otro secreto es rechazado', async () => {
  const expires = String(Date.now() + 60 * 60 * 1000);
  const token = expires + '.' + signWith('otro-secreto-distinto', expires);
  const res = await call('me', { token }, '10.0.0.8');
  assert.equal(res.statusCode, 401);
  assert.equal(res.payload.error, 'Sesión expirada. Vuelve a iniciar sesión.');
});

test('me: sin token es rechazado', async () => {
  const res = await call('me', {}, '10.0.0.9');
  assert.equal(res.statusCode, 401);
  assert.equal(res.payload.error, 'Sesión expirada. Vuelve a iniciar sesión.');
});

test('SESSION_VERSION: un token se revoca al cambiar la versión, pero el token antiguo sin versión sigue valiendo', async () => {
  const handlerV1 = freshHandler({
    ADMIN_PASSWORD: 'panel-secreta-de-prueba',
    SESSION_SECRET: TEST_SECRET,
    SESSION_VERSION: 'v1'
  });
  const login = await callWith(handlerV1, 'login', { password: 'panel-secreta-de-prueba' }, '10.0.0.10');
  assert.equal(login.statusCode, 200);
  const versionedToken = login.payload.token;

  const handlerV2 = freshHandler({
    ADMIN_PASSWORD: 'panel-secreta-de-prueba',
    SESSION_SECRET: TEST_SECRET,
    SESSION_VERSION: 'v2'
  });
  const revoked = await callWith(handlerV2, 'me', { token: versionedToken }, '10.0.0.10');
  assert.equal(revoked.statusCode, 401);

  // El token antiguo (firmado sin versión) sigue valiendo con la versión nueva.
  const expires = String(Date.now() + 60 * 60 * 1000);
  const oldToken = expires + '.' + signWith(TEST_SECRET, expires);
  const stillOk = await callWith(handlerV2, 'me', { token: oldToken }, '10.0.0.10');
  assert.equal(stillOk.statusCode, 200);
  assert.equal(stillOk.payload.ok, true);

  freshHandler({
    ADMIN_PASSWORD: 'panel-secreta-de-prueba',
    SESSION_SECRET: TEST_SECRET,
    SESSION_VERSION: undefined
  });
});

// ---------------------------------------------------------------------------
// La pantalla de acceso del panel (igual que la del v1)
// ---------------------------------------------------------------------------

test('panel: la pantalla de acceso trae los textos del v1 y el botón Entrar', () => {
  const html = fs.readFileSync(path.join(ROOT, 'admin', 'index.html'), 'utf8');
  assert.ok(html.includes('id="login"'));
  assert.ok(html.includes('Alchemy Dashboard'));
  assert.ok(html.includes('Entra con tu contraseña para editar tu página.'));
  assert.ok(html.includes('placeholder="Contraseña"'));
  assert.ok(html.includes('id="go"'));
  assert.ok(html.includes('>Entrar<'));
  assert.ok(html.includes('hearts-emblem.png'));
  assert.ok(html.includes('Playfair+Display'));
  assert.ok(html.includes('id="app"'));
  assert.ok(html.includes('id="btn-logout"'));
  assert.ok(html.includes('id="login-error"'));

  const css = fs.readFileSync(path.join(ROOT, 'admin', 'admin.css'), 'utf8');
  assert.ok(css.includes('#login'));
  assert.ok(css.includes('Playfair Display'));
  assert.ok(css.includes('#d4a900'));

  const js = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
  assert.ok(js.includes('/api/login'));
  assert.ok(js.includes('alchemist_admin_session_v2'));
  // El texto "Contraseña incorrecta." llega del servidor; el panel solo muestra
  // el error que el servidor devuelve.
  assert.ok(js.includes('login-error'));  assert.ok(js.includes('result.error'));
});

test('panel: el encabezado es como el de la página pública (corazones a la izquierda, verde y dorado a la derecha, resto en el menú hamburguesa)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'admin', 'index.html'), 'utf8');
  const topbar = html.match(/<header class="topbar">[\s\S]*?<\/header>/);
  assert.ok(topbar, 'the panel must have a topbar header');
  const bar = topbar[0];
  // A la izquierda, el logotipo de corazones de colores (el mismo de acceso).
  assert.ok(bar.includes('hearts-emblem.png'), 'topbar must show the colourful hearts emblem');
  // A la derecha, visibles: el letrero verde y el botón dorado Publicar.
  assert.ok(bar.includes('id="dirty-badge"'), 'green status badge must be in the topbar');
  assert.ok(bar.includes('id="btn-publish-top"'), 'gold publish button must be in the topbar');
  // El botón hamburguesa y su lista.
  assert.ok(bar.includes('id="btn-topbar-menu"'), 'topbar must have a hamburger button');
  assert.ok(bar.includes('aria-controls="topbar-menu-list"'), 'hamburger must control the menu list');
  const menu = bar.match(/id="topbar-menu-list"[\s\S]*?<\/div>/);
  assert.ok(menu, 'topbar must have a menu list');
  // Los demás controles viven DENTRO del menú, no sueltos en la barra.
  for (const id of ['btn-toggle-preview', 'btn-export-json', 'input-import-json', 'btn-logout']) {
    assert.ok(menu[0].includes(`id="${id}"`), `${id} must live inside the hamburger menu`);
    assert.ok(bar.indexOf(`id="${id}"`) > bar.indexOf('id="topbar-menu-list"'), `${id} must come after the menu list opens`);
  }
  // The Lienzo button does NOT live in the menu anymore: there is exactly
  // one, in the preview toolbar (see the video-feedback tests).
  assert.ok(!bar.includes('id="btn-canvas"'), 'no hamburger-menu Lienzo button must remain');
  assert.ok(!html.includes('id="tab-canvas"'), 'no disabled Lienzo tab must remain');
  assert.ok(menu[0].includes('Ver sitio'), 'Ver sitio must live inside the hamburger menu');
  assert.ok(!bar.slice(0, bar.indexOf('id="topbar-menu-list"')).includes('id="btn-toggle-preview"'), 'Vista previa must not sit loose in the topbar');

  const css = fs.readFileSync(path.join(ROOT, 'admin', 'admin.css'), 'utf8');
  assert.ok(css.includes('.topbar .hearts-emblem'), 'stylesheet must size the topbar hearts emblem');
  assert.ok(css.includes('.topbar-menu-list'), 'stylesheet must style the hamburger menu list');

  const js = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
  assert.ok(js.includes("btn-topbar-menu"), 'script must wire the hamburger button');
  assert.ok(js.includes('topbar-menu-list'), 'script must wire the menu list');
});
