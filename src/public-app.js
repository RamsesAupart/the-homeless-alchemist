/* Public storefront runtime for The Homeless Alchemist (v2).
 * Fetches content.json, renders via AlchemistRenderer, and wires interactive UI.
 */
(function (root) {
  'use strict';

  function ensureCustomFonts(site) {
    if (!site || !site.theme || !site.theme.fonts) return;
    const defaults = new Set(['Special Elite', 'Work Sans', 'Rubik']);
    const requested = Object.values(site.theme.fonts)
      .filter(f => typeof f === 'string' && f.trim() && !defaults.has(f.trim()));
    if (!requested.length) return;

    const existing = document.getElementById('dynamic-google-fonts');
    if (existing) existing.remove();

    const families = [...new Set(requested)]
      .map(name => 'family=' + encodeURIComponent(name.trim()).replace(/%20/g, '+') + ':wght@400;600;700')
      .join('&');
    const link = document.createElement('link');
    link.id = 'dynamic-google-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?' + families + '&display=swap';
    document.head.appendChild(link);
  }

  // Which photo a carousel counter shows. On wide screens two photos sit
  // side by side, so the last one never becomes the "first visible" photo
  // and the old round(scrollLeft / step) formula stopped one short (found
  // live on desktop 2027-01-01: the collection counter stuck at 8/9 with
  // photos 8 and 9 fully visible). Once the track is scrolled to the end
  // the counter reads the total. Pure, so the tests can pin it without a DOM.
  function carouselCounterIndex(scrollLeft, clientWidth, scrollWidth, itemCount, stepWidth) {
    if (!itemCount) return 1;
    if (scrollLeft + clientWidth >= scrollWidth - 2) return itemCount;
    const w = Math.max(1, stepWidth || 300);
    return Math.max(1, Math.min(itemCount, Math.round(scrollLeft / w) + 1));
  }

  // WhatsApp link for the contact-form template: no backend, the message
  // opens in WhatsApp with the name + text prefilled. Pure, so the tests
  // can pin it without a DOM. Returns '' when there is no number.
  function buildWhatsAppFormUrl(number, name, message) {
    const digits = String(number || '').replace(/\D/g, '');
    if (!digits) return '';
    const cleanName = String(name || '').trim();
    const cleanMsg = String(message || '').trim();
    const text = (cleanName ? 'Hola, soy ' + cleanName + '. ' : 'Hola. ') + cleanMsg;
    return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text);
  }

  function hydrateInteractions(rootNode) {
    const byId = id => (rootNode.ownerDocument || document).getElementById(id);

    // 1. Mobile / Hamburger menu
    const menuBtn = byId('menu');
    const nav = byId('nav');
    if (menuBtn && nav) {
      const closeNav = () => {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      };
      menuBtn.addEventListener('click', event => {
        event.stopPropagation();
        const open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      nav.addEventListener('click', () => closeNav());
      document.addEventListener('click', event => {
        if (nav.classList.contains('open') && !nav.contains(event.target) && event.target !== menuBtn) {
          closeNav();
        }
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeNav();
      });
    }

    // 2. Hero slideshow
    const slides = Array.from(rootNode.querySelectorAll('#hero .s'));
    const dots = byId('dots');
    if (slides.length && dots) {
      let current = 0;
      let timer = null;
      const show = idx => {
        current = idx;
        slides.forEach((s, i) => s.classList.toggle('on', i === idx));
        Array.from(dots.children).forEach((d, i) => d.classList.toggle('on', i === idx));
      };
      const reset = () => {
        clearInterval(timer);
        if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          timer = setInterval(() => show((current + 1) % slides.length), 5500);
        }
      };
      dots.textContent = '';
      slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.addEventListener('click', () => {
          show(idx);
          reset();
        });
        dots.appendChild(dot);
      });
      show(0);
      reset();
    }

    // Carousel wiring, shared by the collection gallery (#track) and the
    // marketing PDF viewer (.gal-marketing): same pattern (track + prev/next +
    // counter, swipe via native scroll-snap), different IDs so the two
    // carousels never fight over each other's buttons or counter.
    // Template carousels (.gal-template, one per template section) and
    // template Marketing sections (.gal-marketing, one per section) carry
    // per-section IDs and are wired by scanning the gallery node itself.
    const wireCarouselEl = (track, counter, prevBtn, nextBtn) => {
      if (!track || !counter || !track.children.length) return;
      const items = track.children;
      const stepWidth = () => (items[0] ? items[0].getBoundingClientRect().width + 16 : 300);
      const step = dir => track.scrollBy({ left: dir * stepWidth(), behavior: 'smooth' });
      if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
      if (nextBtn) nextBtn.addEventListener('click', () => step(1));
      track.addEventListener('scroll', () => {
        counter.textContent = carouselCounterIndex(track.scrollLeft, track.clientWidth, track.scrollWidth, items.length, stepWidth()) + '/' + items.length;
      });
    };
    const wireCarousel = (trackId, counterId, prevId, nextId) => {
      wireCarouselEl(byId(trackId), byId(counterId), byId(prevId), byId(nextId));
    };
    wireCarousel('track', 'gc', 'gp', 'gn');
    Array.from(rootNode.querySelectorAll('.gal-marketing')).forEach(gal => {
      const track = gal.querySelector('.track');
      const nav = gal.querySelector('.gnav');
      if (!track || !nav) return;
      const buttons = nav.querySelectorAll('button');
      wireCarouselEl(track, nav.querySelector('span'), buttons[0] || null, buttons[1] || null);
    });
    Array.from(rootNode.querySelectorAll('.gal-template')).forEach(gal => {
      const track = gal.querySelector('.track');
      const nav = gal.querySelector('.gnav');
      if (!track || !nav) return;
      const buttons = nav.querySelectorAll('button');
      wireCarouselEl(track, nav.querySelector('span'), buttons[0] || null, buttons[1] || null);
    });

    // 4. Lazy external video embeds (YouTube / Vimeo) for the video
    // sections: one per section (the built-in one + any "Plantillas"
    // video), each autoplaying muted when it scrolls into view.
    // Card videos (Event/Identity) load plainly in 4b instead.
    Array.from(rootNode.querySelectorAll('.video-main iframe[data-src]')).forEach(vid => {
      if (!vid.dataset || !vid.dataset.src) return;
      const vbox = vid.closest ? vid.closest('.video-main') : null;
      const loadVideo = autoplay => {
        const base = vid.dataset.src;
        const provider = vid.dataset.provider || 'youtube';
        if (provider === 'youtube') {
          vid.src = base + '?rel=0&playsinline=1' + (autoplay ? '&autoplay=1&mute=1' : '');
        } else {
          vid.src = base + (autoplay ? '?autoplay=1&muted=1' : '');
        }
      };
      if (vbox && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
          if (entries[0] && entries[0].isIntersecting) {
            loadVideo(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            io.disconnect();
          }
        }, { threshold: 0.35 });
        io.observe(vbox);
      } else {
        loadVideo(false);
      }
    });

    // 4b. Lazy card video embeds (Event/Identity cards). The renderer leaves
    // these iframes with data-src only, and nothing else turns them on, so
    // without this they stay black boxes. Same pattern as the main video:
    // load when 35% visible, at once when there is no IntersectionObserver.
    // Video-section frames (.video-main) have their own loader above and
    // are excluded.
    const cardFrames = Array.from(rootNode.querySelectorAll('.video:not(.video-main) iframe[data-src]'));
    if (cardFrames.length) {
      const loadCard = frame => {
        if (!frame.getAttribute('src') && frame.dataset && frame.dataset.src) {
          frame.setAttribute('src', frame.dataset.src);
        }
      };
      if ('IntersectionObserver' in window) {
        const cio = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              loadCard(entry.target);
              cio.unobserve(entry.target);
            }
          });
        }, { threshold: 0.35 });
        cardFrames.forEach(frame => cio.observe(frame));
      } else {
        cardFrames.forEach(loadCard);
      }
    }

    // 5. Subscribe mailto handler
    const form = byId('sub');
    const emailInput = byId('email');
    const msg = byId('msg');
    if (form && emailInput && msg) {
      form.addEventListener('submit', event => {
        event.preventDefault();
        const email = emailInput.value.trim();
        if (!email) return;
        const recipient = form.getAttribute('data-recipient') || '';
        const confirmation = form.getAttribute('data-confirmation') || 'Your email app will open to confirm.';
        if (recipient) {
          location.href =
            'mailto:' + encodeURIComponent(recipient) +
            '?subject=' + encodeURIComponent('Newsletter') +
            '&body=' + encodeURIComponent("I'd like to subscribe with: " + email);
        }
        msg.textContent = confirmation;
      });
    }

    // 5b. Contact-form template: submit opens WhatsApp with the message
    // prefilled (no backend). Without a number configured in the panel
    // the form shows a hint instead of opening anything.
    Array.from(rootNode.querySelectorAll('.contact-form')).forEach(form => {
      form.addEventListener('submit', event => {
        event.preventDefault();
        const number = form.getAttribute('data-whatsapp') || '';
        const nameInput = form.querySelector('input[name="name"]');
        const msgInput = form.querySelector('textarea[name="message"]');
        const status = form.querySelector('.form-status');
        const url = buildWhatsAppFormUrl(number, nameInput && nameInput.value, msgInput && msgInput.value);
        if (!url) {
          if (status) {
            status.hidden = false;
            status.textContent = 'Falta el número de WhatsApp: configúralo en el panel.';
          }
          return;
        }
        window.open(url, '_blank', 'noopener');
      });
    });

    // 6. Cookie notice banner
    const cookiesBar = byId('cookies');
    if (cookiesBar) {
      let seen = false;
      try {
        seen = localStorage.getItem('ah-cookies') === '1';
      } catch (_) {}
      if (!seen) cookiesBar.hidden = false;
      const dismiss = () => {
        cookiesBar.hidden = true;
        try {
          localStorage.setItem('ah-cookies', '1');
        } catch (_) {}
      };
      const yes = byId('yes');
      const no = byId('no');
      if (yes) yes.addEventListener('click', dismiss);
      if (no) no.addEventListener('click', dismiss);
    }
  }

  async function initPublicSite() {
    const mount = document.getElementById('app');
    if (!mount || !root.AlchemistSchema || !root.AlchemistRenderer) return;
    const url = mount.getAttribute('data-content-url') || 'content.json';

    try {
      const response = await fetch(url, { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const raw = await response.json();
      const normalized = root.AlchemistSchema.normalizeContentV2(raw);

      document.title = normalized.site.title || 'The Homeless Alchemist';
      if (normalized.site.lang) document.documentElement.lang = normalized.site.lang;
      const desc = document.querySelector('meta[name="description"]');
      if (desc && normalized.site.description) {
        desc.setAttribute('content', normalized.site.description);
      }

      ensureCustomFonts(normalized.site);
      root.AlchemistRenderer.renderSite(normalized, mount, {
        assetBase: '',
        eagerMedia: false,
        showCookies: true
      });
      hydrateInteractions(mount);
    } catch (error) {
      mount.textContent = '';
      const box = document.createElement('div');
      box.className = 'load-error';
      const title = document.createElement('h2');
      title.textContent = 'Could not load site content';
      const details = document.createElement('p');
      details.textContent = error && error.message ? error.message : 'Error loading content.json';
      box.appendChild(title);
      box.appendChild(details);
      mount.appendChild(box);
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initPublicSite);
    } else {
      initPublicSite();
    }
  }

  root.AlchemistPublicApp = {
    hydrateInteractions,
    initPublicSite,
    carouselCounterIndex,
    buildWhatsAppFormUrl
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
