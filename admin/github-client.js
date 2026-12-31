/* Direct GitHub Contents API client for static zero-backend publishing.
 * Stores PAT strictly in browser sessionStorage or localStorage on user request.
 */
(function (root, factory) {
  const schema = typeof module === 'object' && module.exports
    ? require('../shared/schema.js')
    : root.AlchemistSchema;
  const api = factory(schema);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlchemistGitHub = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (schema) {
  'use strict';

  const CONFIG_KEY = 'alchemist_gh_config_v2';
  const TOKEN_KEY = 'alchemist_gh_token_v2';
  const DEFAULT_CONFIG = Object.freeze({
    owner: 'RamsesAupart',
    repo: 'the-homeless-alchemist',
    branch: 'feat/static-v2',
    storageMode: 'session'
  });

  function encodeUtf8Base64(text) {
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(String(text), 'utf8').toString('base64');
    }
    const bytes = new TextEncoder().encode(String(text));
    const chunkSize = 0x8000;
    const chunks = [];
    for (let i = 0; i < bytes.length; i += chunkSize) {
      chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize)));
    }
    return btoa(chunks.join(''));
  }

  function decodeUtf8Base64(base64) {
    const cleaned = String(base64 || '').replace(/\s+/g, '');
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(cleaned, 'base64').toString('utf8');
    }
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function normalizeConfig(input) {
    const raw = input && typeof input === 'object' ? input : {};
    const owner = String(raw.owner || DEFAULT_CONFIG.owner).trim();
    const repo = String(raw.repo || DEFAULT_CONFIG.repo).trim();
    const branch = String(raw.branch || DEFAULT_CONFIG.branch).trim();
    const storageMode = raw.storageMode === 'local' ? 'local' : 'session';
    return { owner, repo, branch, storageMode };
  }

  function loadConfig(storages) {
    const s = storages || {
      local: typeof localStorage !== 'undefined' ? localStorage : null
    };
    try {
      const saved = s.local ? s.local.getItem(CONFIG_KEY) : null;
      return saved ? normalizeConfig(JSON.parse(saved)) : normalizeConfig(DEFAULT_CONFIG);
    } catch (_) {
      return normalizeConfig(DEFAULT_CONFIG);
    }
  }

  function saveConfig(config, storages) {
    const normalized = normalizeConfig(config);
    const s = storages || {
      local: typeof localStorage !== 'undefined' ? localStorage : null
    };
    if (s.local) {
      s.local.setItem(CONFIG_KEY, JSON.stringify(normalized));
    }
    return normalized;
  }

  function loadToken(storageMode, storages) {
    const s = storages || {
      session: typeof sessionStorage !== 'undefined' ? sessionStorage : null,
      local: typeof localStorage !== 'undefined' ? localStorage : null
    };
    try {
      if (storageMode === 'local' && s.local) {
        return s.local.getItem(TOKEN_KEY) || (s.session ? s.session.getItem(TOKEN_KEY) : '') || '';
      }
      return (s.session ? s.session.getItem(TOKEN_KEY) : '') || (s.local ? s.local.getItem(TOKEN_KEY) : '') || '';
    } catch (_) {
      return '';
    }
  }

  function saveToken(token, storageMode, storages) {
    const clean = String(token || '').trim();
    const s = storages || {
      session: typeof sessionStorage !== 'undefined' ? sessionStorage : null,
      local: typeof localStorage !== 'undefined' ? localStorage : null
    };
    try {
      if (s.session) s.session.removeItem(TOKEN_KEY);
      if (s.local) s.local.removeItem(TOKEN_KEY);
      if (!clean) return '';
      if (storageMode === 'local' && s.local) {
        s.local.setItem(TOKEN_KEY, clean);
      } else if (s.session) {
        s.session.setItem(TOKEN_KEY, clean);
      }
    } catch (_) {}
    return clean;
  }

  function clearToken(storages) {
    return saveToken('', 'session', storages);
  }

  function mapGitHubError(status, apiMessage, contextLabel) {
    const prefix = contextLabel ? contextLabel + ': ' : '';
    if (status === 401) {
      return prefix + 'Token inválido o expirado (HTTP 401). Verifica tu Personal Access Token.';
    }
    if (status === 403) {
      return prefix + 'Acceso denegado o límite alcanzado (HTTP 403). Asegúrate de que el token tenga permiso "Contents: Read and write" sobre el repositorio.';
    }
    if (status === 404) {
      return prefix + 'No se encontró el repositorio, la rama o la ruta (HTTP 404).';
    }
    if (status === 409 || status === 422) {
      return prefix + 'Conflicto de versión (HTTP ' + status + '). Recarga content.json desde GitHub e inténtalo de nuevo.';
    }
    return prefix + (apiMessage || 'Error de comunicación con GitHub (HTTP ' + status + ').');
  }

  function encodeRepoPath(filePath) {
    return String(filePath || '')
      .split('/')
      .filter(Boolean)
      .map(encodeURIComponent)
      .join('/');
  }

  async function githubRequest(endpoint, options, token, fetchImpl) {
    const fetcher = fetchImpl || globalThis.fetch;
    if (typeof fetcher !== 'function') {
      throw new Error('Fetch API no está disponible en este entorno.');
    }
    const opts = options || {};
    const headers = Object.assign(
      {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      opts.headers || {}
    );
    if (token) headers.Authorization = 'Bearer ' + token;

    const response = await fetcher('https://api.github.com' + endpoint, {
      method: opts.method || 'GET',
      headers,
      body: opts.body
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {}

    if (!response.ok) {
      const error = new Error(mapGitHubError(response.status, payload && payload.message, opts.contextLabel));
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  async function testConnection(config, token, fetchImpl) {
    const cfg = normalizeConfig(config);
    if (!token || !String(token).trim()) {
      throw new Error('Ingresa tu Personal Access Token de GitHub.');
    }
    const repoInfo = await githubRequest(
      '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo),
      { contextLabel: 'Repositorio' },
      token.trim(),
      fetchImpl
    );
    const branchInfo = await githubRequest(
      '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) +
      '/branches/' + encodeURIComponent(cfg.branch),
      { contextLabel: 'Rama "' + cfg.branch + '"' },
      token.trim(),
      fetchImpl
    );
    return {
      fullName: repoInfo.full_name,
      private: Boolean(repoInfo.private),
      canPush: Boolean(repoInfo.permissions && repoInfo.permissions.push),
      branch: branchInfo.name,
      headSha: branchInfo.commit && branchInfo.commit.sha
    };
  }

  async function fetchFileFromGitHub(config, filePath, token, fetchImpl) {
    const cfg = normalizeConfig(config);
    const endpoint =
      '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) +
      '/contents/' + encodeRepoPath(filePath) + '?ref=' + encodeURIComponent(cfg.branch);
    return githubRequest(endpoint, { contextLabel: filePath }, token, fetchImpl);
  }

  async function fetchContentFromGitHub(config, token, fetchImpl) {
    const file = await fetchFileFromGitHub(config, 'content.json', token, fetchImpl);
    const jsonText = decodeUtf8Base64(file.content);
    const parsed = JSON.parse(jsonText);
    return {
      content: schema.normalizeContentV2(parsed),
      sha: file.sha
    };
  }

  async function putFileToGitHub(config, filePath, base64Content, message, token, knownSha, fetchImpl) {
    const cfg = normalizeConfig(config);
    let sha = knownSha || null;
    if (!sha) {
      try {
        const existing = await fetchFileFromGitHub(cfg, filePath, token, fetchImpl);
        sha = existing && existing.sha ? existing.sha : null;
      } catch (err) {
        if (err.status !== 404) throw err;
      }
    }

    const endpoint =
      '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) +
      '/contents/' + encodeRepoPath(filePath);

    const body = {
      message,
      content: base64Content,
      branch: cfg.branch
    };
    if (sha) body.sha = sha;

    return githubRequest(
      endpoint,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        contextLabel: 'Guardar ' + filePath
      },
      token,
      fetchImpl
    );
  }

  async function publishChanges(params) {
    const {
      config,
      token,
      content,
      pendingUploads,
      commitMessage,
      onProgress,
      fetchImpl
    } = params || {};

    if (!token || !String(token).trim()) {
      throw new Error('Configura tu Personal Access Token de GitHub antes de publicar.');
    }

    const normalized = schema.normalizeContentV2(content);
    const validation = schema.validateContentV2(normalized);
    if (!validation.valid) {
      const err = new Error('Validación v2 fallida: ' + validation.errors.join(' | '));
      err.validationErrors = validation.errors;
      throw err;
    }

    const cfg = normalizeConfig(config);
    const cleanToken = String(token).trim();
    const baseMsg = String(commitMessage || 'chore(content): update site content via static admin').trim();
    const uploads = Array.isArray(pendingUploads) ? pendingUploads : [];
    const uploadedPaths = [];

    for (let i = 0; i < uploads.length; i++) {
      const item = uploads[i];
      if (!item || !item.path || !item.base64) continue;
      if (typeof onProgress === 'function') {
        onProgress('Subiendo imagen ' + (i + 1) + '/' + uploads.length + ': ' + item.path);
      }
      await putFileToGitHub(
        cfg,
        item.path,
        item.base64,
        baseMsg + ' (' + item.path + ')',
        cleanToken,
        null,
        fetchImpl
      );
      uploadedPaths.push(item.path);
    }

    if (typeof onProgress === 'function') {
      onProgress('Guardando content.json en ' + cfg.owner + '/' + cfg.repo + ' (' + cfg.branch + ')...');
    }

    const serialized = JSON.stringify(normalized, null, 2) + '\n';
    const result = await putFileToGitHub(
      cfg,
      'content.json',
      encodeUtf8Base64(serialized),
      baseMsg,
      cleanToken,
      null,
      fetchImpl
    );

    return {
      content: normalized,
      validation,
      uploadedPaths,
      contentSha: result && result.content ? result.content.sha : null,
      commitUrl: result && result.commit ? result.commit.html_url : null
    };
  }

  return {
    DEFAULT_CONFIG,
    encodeUtf8Base64,
    decodeUtf8Base64,
    normalizeConfig,
    loadConfig,
    saveConfig,
    loadToken,
    saveToken,
    clearToken,
    mapGitHubError,
    testConnection,
    fetchContentFromGitHub,
    publishChanges
  };
});
