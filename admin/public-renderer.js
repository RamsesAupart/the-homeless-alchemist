/* Vista pública canónica para los lienzos del administrador.
   Reutiliza el HTML/CSS/JS real de / sin modificar la página pública.
   Inyecta una instantánea del borrador en la lectura de /content.json dentro del iframe. */
(function () {
  'use strict';
  const panel = document.getElementById('panel');
  if (!panel || typeof C === 'undefined') return;

  const SECTION_SELECTORS = {
    home: '#hero',
    welcome: '#welcome',
    video: '#video',
    events: '#events',
    collection: '#collection',
    gallery: '#collection',
    contact: '#contact'
  };
  let publicHtmlPromise = null;
  let refreshHandle = null;
  const mounted = new WeakMap();

  function snapshot() {
    try { return JSON.parse(JSON.stringify(C)); }
    catch (_) { return {}; }
  }

  function selectorFor(host) {
    const card = host.closest('[data-independent-editor]');
    if (card) {
      const id = card.dataset.independentEditor || '';
      if (SECTION_SELECTORS[id]) return SECTION_SELECTORS[id];
      if (id.indexOf('custom-') === 0) {
        const customId = id.slice(7);
        const index = (Array.isArray(C.customSections) ? C.customSections : [])
          .findIndex(item => item && String(item.id) === customId);
        if (index >= 0) return '#custom-sections > section:nth-of-type(' + (index + 1) + ')';
      }
    }

    if (host.hasAttribute('data-preview-kind') && host.dataset.previewKind === 'contact') {
      return '#contact';
    }
    if (host.hasAttribute('data-preview-content')) {
      const index = Number(host.dataset.previewContent);
      if (Number.isInteger(index) && index >= 0) {
        return '#custom-sections > section:nth-of-type(' + (index + 1) + ')';
      }
    }
    return '#hero';
  }

  function publicDocument() {
    if (!publicHtmlPromise) {
      publicHtmlPromise = fetch('/', { cache: 'no-store', credentials: 'same-origin' })
        .then(response => {
          if (!response.ok) throw new Error('No se pudo cargar la página pública (' + response.status + ').');
          return response.text();
        })
        .catch(error => {
          publicHtmlPromise = null;
          throw error;
        });
    }
    return publicHtmlPromise;
  }

  function buildDocument(content, selector) {
    return publicDocument().then(html => {
      const data = JSON.stringify(content).replace(/</g, '\\u003c');
      const base = '<base href="' + location.origin + '/">';
      const bootstrap = '<script>' +
        'window.__ALCHEMIST_EDITOR_CONTENT__=' + data + ';' +
        'var __alchemistFetch=window.fetch.bind(window);' +
        'window.fetch=function(input,init){' +
          'var raw=typeof input==="string"?input:(input&&input.url)||"";' +
          'var method=(init&&init.method)||"GET";' +
          'try{if(new URL(raw,location.href).pathname==="/content.json"&&method.toUpperCase()==="GET"){' +
            'return Promise.resolve(new Response(JSON.stringify(window.__ALCHEMIST_EDITOR_CONTENT__),{' +
              'status:200,headers:{"Content-Type":"application/json"}}));' +
          '}}catch(e){}' +
          'return __alchemistFetch(input,init);' +
        '};' +
        'var __alchemistPickMode=false;' +
        'function __alchemistNodePath(node){var parts=[];while(node&&node.nodeType===1&&node!==document.documentElement){var part=node.tagName.toLowerCase();if(node.id){part+="#"+node.id;parts.unshift(part);break;}var parent=node.parentElement;if(parent){var same=Array.from(parent.children).filter(function(el){return el.tagName===node.tagName;});if(same.length>1)part+=":nth-of-type("+(same.indexOf(node)+1)+")";}parts.unshift(part);node=parent;}return parts.join(" > ");}' +
        'document.addEventListener("click",function(event){if(!__alchemistPickMode)return;var node=event.target&&event.target.closest("a,button,input,textarea,select,img,video,iframe,h1,h2,h3,h4,p,section,article,div");if(!node)return;event.preventDefault();event.stopPropagation();if(event.stopImmediatePropagation)event.stopImmediatePropagation();var rect=node.getBoundingClientRect();var text=(node.innerText||node.getAttribute("aria-label")||node.alt||"").trim().replace(/\\s+/g," ").slice(0,240);parent.postMessage({type:"alchemist-preview-selection",element:{tag:node.tagName.toLowerCase(),id:node.id||"",classes:typeof node.className==="string"?node.className:"",text:text,selector:__alchemistNodePath(node),width:Math.round(rect.width),height:Math.round(rect.height),href:node.getAttribute("href")||"",src:node.getAttribute("src")||""}},"*");},true);' +
        'window.addEventListener("message",function(event){' +
          'var data=event.data||{};' +
          'if(data.type==="alchemist-preview-scroll"&&typeof data.selector==="string"){' +
            'requestAnimationFrame(function(){var target=document.querySelector(data.selector);' +
              'if(target)target.scrollIntoView({block:"start",behavior:"auto"});});' +
          '}else if(data.type==="alchemist-preview-pick-mode"){__alchemistPickMode=!!data.enabled;document.documentElement.style.cursor=__alchemistPickMode?"crosshair":"";}' +
        '});' +
        '</script>';
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head([^>]*)>/i, function (match) { return match + base + bootstrap; });
      } else {
        html = base + bootstrap + html;
      }
      return { html, selector };
    });
  }

  function isMobile(host) {
    const stage = host.closest('.advanced-preview-stage, .live-preview-stage');
    return !!(stage && (stage.classList.contains('mobile') || stage.classList.contains('is-mobile')));
  }

  function sizeFrame(host, frame) {
    const mobile = isMobile(host);
    const width = mobile ? 390 : Math.max(768, Math.floor(host.clientWidth || 900));
    frame.style.width = width + 'px';
    frame.style.maxWidth = 'none';
    frame.style.height = mobile ? '720px' : '620px';
    frame.style.display = 'block';
    frame.style.border = '0';
    frame.style.background = '#1c1c1c';
  }

  function render(host, force) {
    if (!host || !host.isConnected) return;
    let state = mounted.get(host);
    if (!state) {
      host.dataset.publicRendererHost = 'true';
      host.style.overflow = 'auto';
      host.style.minHeight = '300px';
      host.innerHTML = '<div class="public-renderer-loading" role="status" style="padding:1rem;color:inherit">Cargando composición pública…</div>';
      const controls = document.createElement('div');
      controls.className = 'public-renderer-controls';
      controls.style.cssText = 'position:sticky;top:0;z-index:4;display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;padding:.55rem;background:rgba(8,13,30,.94);color:#f5f6fb;border-bottom:1px solid rgba(151,169,255,.3)';
      const picker = document.createElement('button');
      picker.type = 'button';
      picker.className = 'small';
      picker.textContent = 'Seleccionar elemento';
      picker.setAttribute('aria-pressed','false');
      picker.style.cssText = 'padding:.45rem .7rem;border:1px solid #7c91cb;border-radius:8px;background:#17264b;color:#fff';
      const status = document.createElement('span');
      status.className = 'public-renderer-selection';
      status.textContent = 'Activa la selección para inspeccionar elementos del sitio.';
      status.style.cssText = 'font-size:.76rem;opacity:.9;min-width:0;overflow-wrap:anywhere';
      controls.append(picker,status);
      const frame = document.createElement('iframe');
      frame.title = 'Vista real del sitio público';
      frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-popups');
      frame.setAttribute('loading', 'lazy');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.style.width = '100%';
      frame.style.height = '620px';
      frame.style.border = '0';
      frame.style.background = '#1c1c1c';
      host.textContent = '';
      host.append(controls,frame);
      state = { frame, controls, picker, status, selector: selectorFor(host), busy: false, requestId: 0, pickMode: false, selected: null };
      picker.addEventListener('click', function () {
        state.pickMode = !state.pickMode;
        picker.setAttribute('aria-pressed',String(state.pickMode));
        picker.textContent = state.pickMode ? 'Cancelar selección' : 'Seleccionar elemento';
        status.textContent = state.pickMode ? 'Haz clic en un elemento dentro de la página.' : 'Selección desactivada.';
        try { frame.contentWindow.postMessage({ type: 'alchemist-preview-pick-mode', enabled: state.pickMode }, '*'); } catch (_) {}
      });
      mounted.set(host, state);
      frame.addEventListener('load', function () {
        sizeFrame(host, frame);
        try {
          frame.contentWindow.postMessage({ type: 'alchemist-preview-scroll', selector: state.selector }, '*');
          frame.contentWindow.postMessage({ type: 'alchemist-preview-pick-mode', enabled: state.pickMode }, '*');
        } catch (_) {}
      });
    } else if (!force && state.busy) {
      return;
    }

    state.selector = selectorFor(host);
    state.busy = true;
    state.requestId += 1;
    const requestId = state.requestId;
    const frame = state.frame;
    sizeFrame(host, frame);
    buildDocument(snapshot(), state.selector).then(result => {
      if (!host.isConnected || mounted.get(host) !== state || requestId !== state.requestId) return;
      frame.srcdoc = result.html;
      state.busy = false;
    }).catch(error => {
      if (requestId !== state.requestId) return;
      state.busy = false;
      host.innerHTML = '<div role="status" style="padding:1rem;color:#f2b8b5">No se pudo construir la vista pública: ' +
        String(error.message || error).replace(/[&<>"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[char])) +
        '</div>';
      mounted.delete(host);
    });
  }

  function hosts() {
    return Array.from(panel.querySelectorAll('[data-advanced-stage], .public-preview[data-preview-content], .public-preview[data-preview-kind="contact"]'));
  }

  function scan() {
    hosts().forEach(host => {
      if (!mounted.has(host)) render(host, true);
    });
  }

  function refresh() {
    hosts().forEach(host => {
      if (mounted.has(host)) render(host, true);
    });
  }

  function scheduleRefresh(delay) {
    clearTimeout(refreshHandle);
    refreshHandle = setTimeout(refresh, delay);
  }

  let lazyObserver = null;
  const observedHosts = new WeakSet();
  if ('IntersectionObserver' in window) {
    lazyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const host = entry.target;
          if (!mounted.has(host)) render(host, true);
          lazyObserver.unobserve(host);
        }
      });
    }, { rootMargin: '300px' });
  }

  function registerHosts() {
    hosts().forEach(host => {
      if (observedHosts.has(host)) return;
      observedHosts.add(host);
      if (lazyObserver) lazyObserver.observe(host);
      else render(host, true);
    });
  }

  const observer = new MutationObserver(registerHosts);
  observer.observe(panel, { childList: true, subtree: true });
  registerHosts();

  window.addEventListener('message', function (event) {
    let state = null;
    for (const host of hosts()) {
      const candidate = mounted.get(host);
      if (candidate && candidate.frame.contentWindow === event.source) { state = candidate; break; }
    }
    if (!state || !event.data || event.data.type !== 'alchemist-preview-selection' || !event.data.element) return;
    state.selected = event.data.element;
    const item = state.selected;
    state.status.textContent = item.tag.toUpperCase() +
      (item.id ? ' #' + item.id : '') +
      (item.classes ? ' · .' + item.classes.trim().split(/\s+/).slice(0,3).join('.') : '') +
      (item.text ? ' · ' + item.text : '') +
      ' · ' + item.width + '×' + item.height + ' px';
    state.picker.textContent = 'Seleccionar otro elemento';
    state.picker.setAttribute('aria-pressed','false');
    state.pickMode = false;
    try { state.frame.contentWindow.postMessage({ type: 'alchemist-preview-pick-mode', enabled: false }, '*'); } catch (_) {}
    window.dispatchEvent(new CustomEvent('alchemist:public-element-selected', { detail: item }));
  });

  panel.addEventListener('input', () => scheduleRefresh(650));
  panel.addEventListener('change', () => scheduleRefresh(180));
  panel.addEventListener('click', event => {
    if (event.target.closest('[data-advanced-mode], [data-preview-mode]')) {
      setTimeout(() => {
        hosts().forEach(host => {
          const state = mounted.get(host);
          if (state) sizeFrame(host, state.frame);
        });
      }, 0);
    }
  });

  window.AlchemistPublicRenderer = {
    refresh,
    version: 'public-dom-preview-v1'
  };
})();