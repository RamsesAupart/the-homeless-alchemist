/* Editor de lienzo único por sección pública.
   Sustituye los editores paralelos por paneles desplegables con la composición real del sitio. */
(function () {
  'use strict';
  if (typeof C === 'undefined' || typeof renderSections !== 'function') return;
  const panel = document.getElementById('panel');
  const sections = [
    ['navigation','Navegación y botones','Cabecera pública, menú y enlaces principales.'],
    ['home','Inicio','Banner, cabecera visual, textos y llamadas a la acción.'],
    ['welcome','Bienvenida','Composición pública de bienvenida, columnas e imagen.'],
    ['video','Video','Título, descripción y reproductor.'],
    ['marketing','Marketing','Contenido promocional y documento enlazado.'],
    ['events','Eventos','Tarjetas, fotografías y textos de eventos.'],
    ['collection','Colección y galería','Carrusel público y controles de navegación.'],
    ['identity','Identity Pursuit','Tarjetas, imágenes y composición de colección.'],
    ['play','Cómo jugar','Texto, imágenes e instrucciones.'],
    ['subscribe','Suscripción','Contenido y formulario público.']
  ];
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function card(id, title, description, index, open) {
    const sectionAttrs = index == null ? '' : ' data-public-index="' + index + '"';
    return '<article class="canvas-section' + (open ? ' is-open' : '') + '" data-canvas-section="' + esc(id) + '">' +
      '<div class="canvas-section-heading"><div class="canvas-section-title"><strong>' + esc(title) + '</strong><small>' + esc(description) + '</small></div>' +
      '<button type="button" class="canvas-collapse" data-canvas-collapse aria-expanded="' + String(!!open) + '" aria-label="' + (open ? 'Contraer' : 'Expandir') + ' ' + esc(title) + '"><span aria-hidden="true">⌄</span></button></div>' +
      '<div class="canvas-section-body"' + (open ? '' : ' hidden') + '><div class="public-canvas" data-public-canvas data-public-section="' + esc(id) + '"' + sectionAttrs + '></div></div></article>';
  }
  renderSections = function () {
    C.customSections = Array.isArray(C.customSections) ? C.customSections : [];
    const fixed = sections.map((item, index) => card(item[0], item[1], item[2], null, index === 0));
    const custom = C.customSections.map((item, index) => card(
      'custom',
      item && item.title ? item.title : 'Sección personalizada ' + (index + 1),
      'Composición pública completa de esta sección.',
      index,
      false
    ));
    return '<div class="canvas-sections">' + fixed.join('') + custom.join('') + '</div>';
  };
  renderContact = function () {
    return '<div class="canvas-sections">' + card('contact','Contacto','Datos, enlaces y composición pública de contacto.',null,true) + '</div>';
  };
  if (panel) panel.addEventListener('click', function (event) {
    const button = event.target.closest('[data-canvas-collapse]');
    if (!button) return;
    const article = button.closest('[data-canvas-section]');
    const body = article && article.querySelector('.canvas-section-body');
    if (!body) return;
    const open = body.hidden;
    body.hidden = !open;
    article.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', (open ? 'Contraer ' : 'Expandir ') + (article.querySelector('.canvas-section-title strong')?.textContent || 'sección'));
    if (open && window.AlchemistPublicRenderer) requestAnimationFrame(() => window.AlchemistPublicRenderer.refresh());
  });
  window.AlchemistCanvasEditor = { version: 'single-public-canvas-v1' };
})();