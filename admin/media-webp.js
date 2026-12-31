/* Browser-side WebP optimizer and converter using <canvas>.
 * Pure client-side zero-cost media pipeline targeting assets/media/*.webp.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlchemistMediaWebp = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function slugifyFilename(filename) {
    const base = String(filename || 'image')
      .replace(/\.[^.]+$/, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
    return base || 'image';
  }

  function buildMediaPath(filename, suffix) {
    const slug = slugifyFilename(filename);
    const stamp = suffix || Date.now().toString(36);
    return 'assets/media/' + slug + '-' + stamp + '.webp';
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function computeTargetDimensions(width, height, maxWidth, maxHeight) {
    const w = Math.max(1, Number(width) || 1);
    const h = Math.max(1, Number(height) || 1);
    const mw = Math.max(64, Number(maxWidth) || 1600);
    const mh = Math.max(64, Number(maxHeight) || 1600);
    const ratio = Math.min(1, mw / w, mh / h);
    return {
      width: Math.max(1, Math.round(w * ratio)),
      height: Math.max(1, Math.round(h * ratio))
    };
  }

  function bytesToBase64(uint8Array) {
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(uint8Array).toString('base64');
    }
    const chunkSize = 0x8000;
    const chunks = [];
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const slice = uint8Array.subarray(i, i + chunkSize);
      chunks.push(String.fromCharCode.apply(null, slice));
    }
    return btoa(chunks.join(''));
  }

  async function blobToBase64(blob) {
    const buffer = await blob.arrayBuffer();
    return bytesToBase64(new Uint8Array(buffer));
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('No se pudo leer la imagen seleccionada.'));
      };
      img.src = url;
    });
  }

  async function convertFileToWebp(file, options) {
    if (!file || typeof file.type !== 'string' || !file.type.startsWith('image/')) {
      throw new Error('Selecciona un archivo de imagen válido.');
    }

    const opts = options || {};
    const maxWidth = Number(opts.maxWidth) || 1600;
    const maxHeight = Number(opts.maxHeight) || 1600;
    const quality = Number.isFinite(Number(opts.quality)) ? Math.max(0.1, Math.min(1, Number(opts.quality))) : 0.82;

    const img = await loadImageFromFile(file);
    const dims = computeTargetDimensions(img.naturalWidth || img.width, img.naturalHeight || img.height, maxWidth, maxHeight);

    const canvas = document.createElement('canvas');
    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('El navegador no pudo inicializar el lienzo 2D para WebP.');

    ctx.drawImage(img, 0, 0, dims.width, dims.height);

    const webpBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (!blob) {
          reject(new Error('No se pudo codificar la imagen en formato WebP.'));
          return;
        }
        resolve(blob);
      }, 'image/webp', quality);
    });

    if (webpBlob.type !== 'image/webp') {
      throw new Error('Este navegador no soporta exportación nativa a WebP.');
    }

    const base64 = await blobToBase64(webpBlob);
    const objectUrl = URL.createObjectURL(webpBlob);
    const mediaPath = buildMediaPath(file.name);
    const originalSize = Number(file.size) || webpBlob.size;
    const savingsPercent = originalSize > 0
      ? Math.round(((originalSize - webpBlob.size) / originalSize) * 100)
      : 0;

    return {
      path: mediaPath,
      filename: mediaPath.split('/').pop(),
      originalName: file.name,
      originalSize,
      webpSize: webpBlob.size,
      savingsPercent,
      width: dims.width,
      height: dims.height,
      blob: webpBlob,
      objectUrl,
      base64
    };
  }

  return {
    slugifyFilename,
    buildMediaPath,
    formatBytes,
    computeTargetDimensions,
    bytesToBase64,
    blobToBase64,
    convertFileToWebp
  };
});
