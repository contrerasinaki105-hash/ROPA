/* BIG & TALL — Hoja de muestra "Las dos medidas" · WebYA · 29/11/2026
   Firma: dos ejes (BIG = ancho, TALL = alto) que se cruzan, abren el marco de la portada
   y terminan como la línea y el divisor de los botones SHOP MEN | SHOP WOMEN. */
(() => {
  'use strict';

  // ---------- 1. Ayudantes, banderas y tokens ----------
  const d = document;
  const html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const DESK = matchMedia('(min-width: 1024px)');
  const SAVE_DATA = !!(navigator.connection && navigator.connection.saveData);
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[bigandtall]', e); } };

  // Movimiento de la marca: sereno, preciso, sin rebotes
  const M = { ease: 'power3.out', easeIO: 'power3.inOut', pop: 'power3.out', dur: 1.4, stagger: 0.14, dist: 24, lerp: 0.075 };

  if (!hasGSAP) html.classList.remove('js');          // sin librerías: todo visible y quieto
  else gsap.registerPlugin(ScrollTrigger);

  // ---------- 2. Lenis (solo escritorio con rueda; en táctil, scroll nativo) ----------
  let lenis = null;
  if (hasGSAP && !RM && window.Lenis && M.lerp) {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const lockScroll = (on) => {
    if (lenis) on ? lenis.stop() : lenis.start();
    d.body.style.overflow = on ? 'hidden' : '';
  };

  // ---------- Aviso ----------
  const toastEl = $('[data-toast]');
  let toastT;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastEl.hidden = true; }, 4200);
  };

  // ---------- 3. Lo que funciona siempre (con o sin GSAP) ----------
  const nav = $('[data-nav]');

  // Header sólido al bajar
  safe(() => {
    const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  });

  // Mega menú (Men, Women, Brands)
  let openId = null;
  let closeT = null;
  let openedAt = 0;
  const panel = (id) => $(`[data-panel="${id}"]`);
  function closeMega(immediate) {
    if (!openId) return;
    const id = openId;
    const p = panel(id);
    openId = null;
    p.classList.remove('is-visible');
    $$('[data-mega]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (!searchOpen()) nav.classList.remove('is-open');
    const hide = () => { if (openId !== id) p.hidden = true; };
    immediate || RM ? hide() : setTimeout(hide, 600);
  }
  function openMega(id) {
    clearTimeout(closeT);
    if (openId === id) return;
    if (openId) closeMega(true);
    closeSearch();
    const p = panel(id);
    if (!p) return;
    p.hidden = false;
    openId = id;
    openedAt = Date.now();
    requestAnimationFrame(() => requestAnimationFrame(() => { if (openId === id) p.classList.add('is-visible'); }));
    $$(`[data-mega="${id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
    nav.classList.add('is-open');
  }
  safe(() => {
    $$('[data-mega]').forEach((btn) => {
      const id = btn.dataset.mega;
      // Si el panel se acaba de abrir al pasar el mouse, el clic no lo cierra
      btn.addEventListener('click', () => (openId === id && Date.now() - openedAt > 500 ? closeMega() : openMega(id)));
      if (FINE) btn.addEventListener('mouseenter', () => { if (DESK.matches) openMega(id); });
    });
    $$('[data-mega-jump]').forEach((b) => b.addEventListener('click', () => openMega(b.dataset.megaJump)));
    if (FINE) {
      nav.addEventListener('mouseleave', () => { closeT = setTimeout(() => closeMega(), 220); });
      nav.addEventListener('mouseenter', () => clearTimeout(closeT));
    }
    nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) closeMega(); });
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (openId) { const t = $(`[data-mega="${openId}"]`); closeMega(); t && t.focus(); }
      if (searchOpen()) closeSearch(true);
      if (menuOpen()) closeMenu(true);
    });
  });

  // Buscador
  const search = $('#buscador');
  const searchBtn = $('[data-search-toggle]');
  const searchOpen = () => search && !search.hidden;
  function closeSearch(focusBtn) {
    if (!searchOpen()) return;
    search.hidden = true;
    searchBtn.setAttribute('aria-expanded', 'false');
    if (!openId) nav.classList.remove('is-open');
    if (focusBtn) searchBtn.focus();
  }
  safe(() => {
    searchBtn.addEventListener('click', () => {
      if (searchOpen()) return closeSearch();
      closeMega(true);
      search.hidden = false;
      searchBtn.setAttribute('aria-expanded', 'true');
      nav.classList.add('is-open');
      $('input', search).focus();
    });
  });

  // Menú móvil
  const burger = $('[data-burger]');
  const mmenu = $('#menu-movil');
  const menuOpen = () => mmenu && !mmenu.hidden;
  function openMenu(section) {
    closeSearch();
    mmenu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => mmenu.classList.add('is-visible')));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Cerrar menú');
    nav.classList.add('is-open');
    lockScroll(true);
    if (section) {
      const det = $$('.mmenu__group', mmenu).find((g) => $('summary', g).textContent.trim().toLowerCase() === section);
      if (det) det.open = true;
    }
  }
  function closeMenu(focusBtn) {
    if (!menuOpen()) return;
    mmenu.classList.remove('is-visible');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
    nav.classList.remove('is-open');
    lockScroll(false);
    setTimeout(() => { mmenu.hidden = true; }, RM ? 0 : 700);
    if (focusBtn) burger.focus();
  }
  safe(() => {
    burger.addEventListener('click', () => (menuOpen() ? closeMenu() : openMenu()));
    $$('a', mmenu).forEach((a) => a.addEventListener('click', () => closeMenu()));
    DESK.addEventListener('change', (e) => { if (e.matches) closeMenu(); else closeMega(true); });
  });

  // "Shop Women" de la portada: abre el panel de mujer (catálogo por confirmar)
  safe(() => {
    $$('[data-mega-open]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.megaOpen;
      if (DESK.matches) { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); openMega(id); }
      else openMenu(id);
    }));
  });

  // Tarjeta de producto: colores, talla, agregar y mensaje de WhatsApp
  safe(() => {
    const card = $('[data-card]');
    if (!card) return;
    const colors = $$('[data-color]', card);
    colors.forEach((b) => b.addEventListener('click', () => {
      colors.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      updateWa();
    }));
    $$('.size', card).forEach((b) => b.addEventListener('click', () => {
      toast('En el sitio nuevo esto agrega la talla 5XL a la bolsa, después de confirmar existencia con Odoo.');
    }));
    $$('[data-quick-add]').forEach((b) => b.addEventListener('click', () => {
      toast('Muestra del botón. En el sitio nuevo agrega la variante elegida, validada con Odoo.');
    }));
    const preview = $('[data-wa-preview]', card);
    const text = $('[data-wa-text]', card);
    function message() {
      const color = (colors.find((x) => x.getAttribute('aria-pressed') === 'true') || colors[0]).textContent.trim();
      return [
        'Hola, Big & Tall. Me interesa este producto:',
        '• Chaleco Acolchado — Mode XL',
        `• Color: ${color}`,
        '• Talla: 5XL',
        '• Precio mostrado: 550.00 Q',
        '• https://www.bigandtall.com.gt/shop/chaleco-acolchado-mode-xl-tallas-grandes-1469',
      ].join('\n');
    }
    function updateWa() { if (!preview.hidden) text.textContent = message(); }
    $('[data-wa]', card).addEventListener('click', () => {
      preview.hidden = !preview.hidden;
      updateWa();
    });
  });

  // Video de campaña: solo si hay archivo, si se permite y sin ahorro de datos
  function startHeroVideo() {
    const v = $('.hero__video');
    if (!v || !v.dataset.src || RM || SAVE_DATA) return;
    if (!v.src) v.src = v.dataset.src;
    v.addEventListener('playing', () => v.classList.add('is-playing'), { once: true });
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  }

  // Sin GSAP: aquí termina. Todo se ve completo.
  const repetir = $('[data-ver-de-nuevo]');
  const aviso = $('[data-aviso-rm]');
  if (!hasGSAP) { if (repetir) repetir.hidden = true; startHeroVideo(); return; }

  // ---------- 4. Firma: "El trazo de medida" ----------
  const hero = $('[data-portada]');
  const media = $('[data-hero-media]');
  const img = $('[data-hero-img]');
  const axH = $('[data-axis-h]');
  const axV = $('[data-axis-v]');
  const rule = $('[data-rule]');
  const divider = $('[data-divider]');
  const heroIn = $$('[data-hero-in]');
  const lines = $$('.hero__line-in');
  const ticks = $$('[data-tick]');

  const rel = (el) => {
    const h = hero.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
  };

  let tl = null;
  function firmaPortada() {
    if (tl) tl.kill();
    const W = hero.clientWidth;
    const H = hero.clientHeight;
    // Estados iniciales (GSAP toma el control y se quitan los rescates del CSS)
    gsap.set(axH, { left: 0, top: Math.round(H / 2), width: W, height: 1, scaleX: 0, transformOrigin: '50% 50%', autoAlpha: 1 });
    gsap.set(axV, { top: 0, left: Math.round(W / 2), width: 1, height: H, scaleY: 0, transformOrigin: '50% 50%', autoAlpha: 1 });
    gsap.set(media, { clipPath: 'inset(50% 50% 50% 50%)' });
    gsap.set(img, { scale: 1.14 });
    gsap.set(lines, { yPercent: 130, y: 0 });
    gsap.set(heroIn, { autoAlpha: 0, y: M.dist * 0.6 });
    gsap.set([rule, divider], { opacity: 0 });
    gsap.set(ticks, { opacity: 0, x: 8 });
    html.classList.add('is-ready');

    const R = rel(rule);
    const D = rel(divider);

    tl = gsap.timeline({ defaults: { ease: M.ease } })
      .to(axH, { scaleX: 1, duration: 0.9, ease: M.easeIO }, 0)                       // BIG: lo ancho
      .to(axV, { scaleY: 1, duration: 0.9, ease: M.easeIO }, 0.45)                    // TALL: lo alto
      .to(media, { clipPath: 'inset(49.5% 0% 49.5% 0%)', duration: 0.6, ease: M.easeIO }, 1.05) // el marco se abre a lo ancho…
      .to(media, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: M.easeIO }, 1.5)      // …y luego a lo alto
      .to(img, { scale: 1, duration: 2.8 }, 1.05)
      .to(ticks, { opacity: 1, x: 0, duration: 0.8, stagger: { each: 0.08, from: 'end' } }, 1.55) // la escala, de 1XL a 6XL
      .to(lines, { yPercent: 0, duration: M.dur, stagger: M.stagger }, 1.7)
      .to(axH, { top: R.y, left: R.x, width: R.w, duration: 1, ease: M.easeIO }, 2.05)          // el eje ancho se posa sobre los botones
      .to(axV, { top: D.y, left: D.x, height: D.h, duration: 1, ease: M.easeIO }, 2.05)         // el eje alto se vuelve el divisor
      .to(heroIn, { autoAlpha: 1, y: 0, duration: M.dur, stagger: M.stagger * 0.6 }, 2.3)
      .set([rule, divider], { opacity: 1 }, 3.05)
      .set([axH, axV], { autoAlpha: 0 }, 3.05)
      .add(startHeroVideo, 3.1);
    return tl;
  }

  // Un toque en la portada adelanta la firma hasta el final
  hero.addEventListener('pointerdown', () => { if (tl && tl.isActive()) tl.progress(1); });

  // Si cambia el tamaño a media firma, se termina para no dejar los ejes fuera de lugar
  window.addEventListener('resize', () => { if (tl && tl.isActive()) tl.progress(1); });

  // ---------- 5. Elementos de la marca: se dibujan ----------
  function playElements() {
    const root = $('[data-elements]');
    if (!root) return;
    const draws = $$('.draw', root);
    draws.forEach((p) => {
      const L = p.getTotalLength ? p.getTotalLength() : 400;
      gsap.set(p, { strokeDasharray: L, strokeDashoffset: L });
    });
    gsap.timeline({ defaults: { ease: M.easeIO } })
      .to(draws, { strokeDashoffset: 0, duration: 1.2, stagger: 0.18 }, 0)
      .fromTo($$('.ticks line', root), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.6, stagger: { each: 0.07, from: 'end' }, ease: M.ease }, 0.5)
      .fromTo($$('.tick-labels text', root), { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.1, ease: M.ease }, 0.9)
      .fromTo($$('.element__amp', root), { opacity: 0, y: M.dist }, { opacity: 1, y: 0, duration: M.dur, ease: M.ease }, 0.3)
      .fromTo($$('.fill-in', root), { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.9 }, 0.9);
  }

  // ---------- 6. Menos movimiento ----------
  if (RM) {
    if (aviso) aviso.hidden = false;
    html.classList.add('is-ready');
    if (repetir) repetir.addEventListener('click', () => {
      gsap.fromTo([media, ...heroIn, ...$$('.hero__title')], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.1, ease: 'none' });
    });
    const play = $('[data-elements-play]');
    if (play) play.addEventListener('click', () => toast('Con "Reducir movimiento" activado, los elementos se muestran quietos.'));
    return;
  }

  // ---------- 7. Arranque ----------
  safe(() => {
    Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))])
      .then(() => safe(firmaPortada));
    if (repetir) repetir.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (lenis) lenis.scrollTo(0, { immediate: true });
      requestAnimationFrame(() => safe(firmaPortada));
    });
    const play = $('[data-elements-play]');
    if (play) play.addEventListener('click', () => safe(playElements));
    ScrollTrigger.create({ trigger: '[data-elements]', start: 'top 70%', once: true, onEnter: () => safe(playElements) });
  });
})();
