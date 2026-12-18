/* Vista pública canónica para los lienzos del administrador.
   Reutiliza el HTML/CSS/JS real de / sin modificar la página pública.
   Inyecta una instantánea del borrador en la lectura de /content.json dentro del iframe. */
(function () {
  'use strict';
  const panel = document.getElementById('panel');
  if (!panel || typeof C === 'undefined') return;

  const SECTION_SELECTORS = {
    navigation: 'header', home: '#hero', welcome: '#welcome', video: '#video',
    marketing: '#marketing', events: '#events', collection: '#collection',
    identity: '#identity', play: '#play', subscribe: '#subscribe', contact: '#contact'
  };
  let publicHtmlPromise = null;
  let refreshHandle = null;
  const mounted = new WeakMap();

  function snapshot() {
    try { return JSON.parse(JSON.stringify(C)); }
    catch (_) { return {}; }
  }

  function selectorFor(host) {
    const publicSection = host.dataset.publicSection || '';
    if (publicSection === 'custom') {
      const index = Number(host.dataset.publicIndex);
      if (Number.isInteger(index) && index >= 0) return '#custom-sections > section:nth-of-type(' + (index + 1) + ')';
    }
    if (SECTION_SELECTORS[publicSection]) return SECTION_SELECTORS[publicSection];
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
      const isolatedSelector = selector === 'header'
        ? 'body>header{display:block!important;position:relative!important;top:auto!important}body>main{display:none!important}'
        : 'body>main{display:block!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important}body>main>*{display:none!important}body>main>' + selector + '{display:block!important;visibility:visible!important}' +
          (selector.indexOf('#custom-sections >') === 0 ? 'body>main>#custom-sections{display:block!important}' : '');
      const isolation = '<style id="alchemist-section-isolation">html,body{margin:0!important;padding:0!important;min-height:0!important}body>*{display:none!important}body>main,body>header{box-sizing:border-box!important}' + isolatedSelector + '</style>';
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
        "function __alchemistBinding(node){\n  var direct=[\n    [\"#hero h1\",\"hero.title\"],[\"#hero .wrap > p:nth-of-type(1)\",\"hero.l1\"],[\"#hero .wrap > p:nth-of-type(2)\",\"hero.l2\"],\n    [\"#welcome h2\",\"welcome.title\"],[\"#welcome .two > div:nth-child(1) h3\",\"welcome.h1\"],[\"#welcome .two > div:nth-child(2) h3\",\"welcome.h2\"],\n    [\"#welcome .two > div:nth-child(1) p\",\"welcome.t1\"],[\"#welcome .two > div:nth-child(2) p\",\"welcome.t2\"],\n    [\"#video h2\",\"sectionTitles.video\"],[\"#events h2\",\"sectionTitles.events\"],[\"#collection h2\",\"sectionTitles.collection\"],\n    [\"#identity h2\",\"sectionTitles.identity\"],[\"#play h2\",\"sectionTitles.play\"],[\"#subscribe h2\",\"subscribe.title\"],\n    [\"#subscribe .lead\",\"subscribe.text\"],[\"#contact h2\",\"sectionTitles.contact\"]\n  ];\n  for(var j=0;j<direct.length;j++)if(node.matches(direct[j][0]))return direct[j][1];\n  var nav=node.closest(\"#nav a\");\n  if(nav){var key=({\"#home\":\"home\",\"#collection\":\"collection\",\"#events\":\"events\",\"#play\":\"play\",\"#contact\":\"contact\"})[nav.getAttribute(\"href\")];if(key)return \"menu.\"+key;}\n  var eventCard=node.closest(\"#events .ev\");\n  if(eventCard){var i=Array.from(document.querySelectorAll(\"#events .ev\")).indexOf(eventCard);if(i>=0){if(node.matches(\"h3\"))return \"events.\"+i+\".title\";if(node.matches(\"p\"))return \"events.\"+i+\".sub\";if(node.matches(\"img\"))return \"events.\"+i+\".img\";}}\n  var identityCard=node.closest(\"#identity .ev\");\n  if(identityCard){var i=Array.from(document.querySelectorAll(\"#identity .ev\")).indexOf(identityCard);if(i>=0){if(node.matches(\"h3\"))return \"identity.\"+i+\".title\";if(node.matches(\"p\"))return \"identity.\"+i+\".sub\";if(node.matches(\"img\"))return \"identity.\"+i+\".img\";}}\n  var galleryImage=node.closest(\"#track img\");\n  if(galleryImage){var i=Array.from(document.querySelectorAll(\"#track img\")).indexOf(galleryImage);if(i>=0)return \"gallery.\"+i;}\n  if(node.matches(\"#contact a[href^=mailto]\"))return \"contact.email\";\n  if(node.matches(\"#contact a[href^=tel]\"))return \"contact.phone\";\n  return \"\";\n}\ndocument.addEventListener(\"click\",function(event){\n  if(!__alchemistPickMode)return;\n  var node=event.target&&event.target.closest(\"a,button,input,textarea,select,img,video,iframe,h1,h2,h3,h4,p,section,article,div\");\n  if(!node)return;\n  event.preventDefault();event.stopPropagation();if(event.stopImmediatePropagation)event.stopImmediatePropagation();\n  var rect=node.getBoundingClientRect(),binding=__alchemistBinding(node);\n  var text=(node.innerText||node.getAttribute(\"aria-label\")||node.alt||\"\").trim().replace(/\\s+/g,\" \").slice(0,240);\n  node.style.outline=\"2px dashed #58b7ff\";\n  var savedStyle=window.__ALCHEMIST_EDITOR_CONTENT__&&window.__ALCHEMIST_EDITOR_CONTENT__.editorStyles&&window.__ALCHEMIST_EDITOR_CONTENT__.editorStyles[binding];\n  if(savedStyle&&Number.isFinite(Number(savedStyle.widthPercent))&&Number.isFinite(Number(savedStyle.height))){node.style.width=Number(savedStyle.widthPercent)+\"%\";node.style.height=Number(savedStyle.height)+\"px\";node.style.boxSizing=\"border-box\";}\n  if(binding&&/^(H1|H2|H3|H4|P|A)$/.test(node.tagName)){\n    node.style.resize=\"both\";node.style.overflow=\"auto\";node.style.minWidth=\"80px\";node.style.minHeight=\"32px\";\n    if(node.dataset.alchemistResizeBound!==\"1\"){\n      node.dataset.alchemistResizeBound=\"1\";\n      var resizeStart=null;\n      node.addEventListener(\"pointerdown\",function(){var r=node.getBoundingClientRect();resizeStart={width:r.width,height:r.height};},true);\n      document.addEventListener(\"pointerup\",function(){\n        if(!resizeStart)return;\n        var r=node.getBoundingClientRect(),parentRect=node.parentElement&&node.parentElement.getBoundingClientRect();\n        if(parentRect&&parentRect.width>0&&(Math.abs(r.width-resizeStart.width)>1||Math.abs(r.height-resizeStart.height)>1)){\n          parent.postMessage({type:\"alchemist-preview-size\",path:binding,widthPercent:r.width/parentRect.width*100,height:r.height},\"*\");\n        }\n        resizeStart=null;\n      },true);\n    }\n    node.contentEditable=\"true\";node.focus();\n    if(node.dataset.alchemistEditBound!==\"1\"){\n      node.dataset.alchemistEditBound=\"1\";\n      node.addEventListener(\"input\",function(){parent.postMessage({type:\"alchemist-preview-text\",path:binding,value:node.innerText},\"*\");});\n    }\n  }\n  parent.postMessage({type:\"alchemist-preview-selection\",element:{tag:node.tagName.toLowerCase(),id:node.id||\"\",classes:typeof node.className===\"string\"?node.className:\"\",text:text,selector:__alchemistNodePath(node),binding:binding,width:Math.round(rect.width),height:Math.round(rect.height),href:node.getAttribute(\"href\")||\"\",src:node.getAttribute(\"src\")||\"\"}},\"*\");\n},true);" +
        'window.addEventListener("message",function(event){' +
          'var data=event.data||{};' +
          'if(data.type==="alchemist-preview-scroll"&&typeof data.selector==="string"){' +
            'requestAnimationFrame(function(){var target=document.querySelector(data.selector);' +
              'if(target){if(data.selector==="header"){var nav=document.getElementById("nav"),menu=document.getElementById("menu");if(nav)nav.classList.add("open");if(menu)menu.setAttribute("aria-expanded","true");}target.scrollIntoView({block:"start",behavior:"auto"});}});' +
          '}else if(data.type==="alchemist-preview-pick-mode"){__alchemistPickMode=!!data.enabled;document.documentElement.style.cursor=__alchemistPickMode?"crosshair":"";}' +
        '});' +
        '</script>';
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head([^>]*)>/i, function (match) { return match + base + isolation + bootstrap; });
      } else {
        html = base + isolation + bootstrap + html;
      }
      return { html, selector };
    });
  }

  function isMobile(host) {
    if (host.classList.contains('is-mobile')) return true;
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
      const desktop = document.createElement('button');
      desktop.type = 'button'; desktop.className = 'small'; desktop.textContent = 'Escritorio';
      desktop.setAttribute('aria-pressed','true');
      const mobile = document.createElement('button');
      mobile.type = 'button'; mobile.className = 'small'; mobile.textContent = 'Móvil';
      mobile.setAttribute('aria-pressed','false');
      const status = document.createElement('span');
      status.className = 'public-renderer-selection';
      status.textContent = 'Selecciona un elemento para editarlo directamente en este lienzo.';
      status.style.cssText = 'font-size:.76rem;opacity:.9;min-width:0;overflow-wrap:anywhere;flex:1 1 100%';
      controls.append(picker,desktop,mobile,status);
      desktop.addEventListener('click',function(){host.classList.remove('is-mobile');desktop.setAttribute('aria-pressed','true');mobile.setAttribute('aria-pressed','false');sizeFrame(host,frame);});
      mobile.addEventListener('click',function(){host.classList.add('is-mobile');desktop.setAttribute('aria-pressed','false');mobile.setAttribute('aria-pressed','true');sizeFrame(host,frame);});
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
    return Array.from(panel.querySelectorAll('[data-public-canvas]'));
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
    if (!state || !event.data) return;
    if (event.data.type === 'alchemist-preview-size') {
      const path = String(event.data.path || '');
      const allowed = /^(hero\.(title|l1|l2)|welcome\.(title|h1|h2|t1|t2)|sectionTitles\.(video|events|collection|identity|play|contact)|events\.\d+\.(title|sub)|identity\.\d+\.(title|sub)|menu\.(home|collection|events|play|contact)|subscribe\.(title|text)|contact\.(email|phone))$/.test(path);
      const width = Number(event.data.widthPercent), height = Number(event.data.height);
      if (allowed && Number.isFinite(width) && width >= 5 && width <= 100 && Number.isFinite(height) && height >= 30 && height <= 2000) {
        C.editorStyles = C.editorStyles && typeof C.editorStyles === 'object' ? C.editorStyles : {};
        C.editorStyles[path] = { widthPercent: Math.round(width * 100) / 100, height: Math.round(height) };
        if (typeof mark === 'function') mark(true);
      }
      return;
    }
    if (event.data.type === 'alchemist-preview-text') {
      const path = String(event.data.path || '');
      const allowed = /^(hero\.(title|l1|l2)|welcome\.(title|h1|h2|t1|t2)|sectionTitles\.(video|events|collection|identity|play|contact)|events\.\d+\.(title|sub)|identity\.\d+\.(title|sub)|menu\.(home|collection|events|play|contact)|subscribe\.(title|text)|contact\.(email|phone)|gallery\.\d+)$/.test(path);
      if (allowed && typeof event.data.value === 'string' && event.data.value.length <= 5000 && typeof set === 'function') {
        set(path,event.data.value);
        if (typeof mark === 'function') mark(true);
      }
      return;
    }
    if (event.data.type !== 'alchemist-preview-selection' || !event.data.element) return;
    state.selected = event.data.element;
    const item = state.selected;
    state.status.textContent = item.tag.toUpperCase() +
      (item.binding ? ' · ' + item.binding : ' · elemento sin vínculo editable') +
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