/* BIG & TALL — Prototipo v2 · WebYA · 29/11/2026
   Este archivo simula el papel del CommercePort con un DemoAdapter en el navegador.
   Todo dato lleva su procedencia (verified / pending / demo). Nada se envía a ningún servidor. */
(() => {
  'use strict';

  // ---------- Ayudantes ----------
  const d = document;
  const html = d.documentElement;
  const body = d.body;
  const PAGE = body.dataset.page;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const DESK = matchMedia('(min-width: 1024px)');
  const SAVE_DATA = !!(navigator.connection && navigator.connection.saveData);
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[bigandtall]', e); } };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const fmtQ = (n) => (n == null ? '[PRECIO DEMO]' : `${n.toFixed(2)} Q`);
  const params = new URLSearchParams(location.search);
  const M = { ease: 'power3.out', easeIO: 'power3.inOut', dur: 1.4, stagger: 0.14, dist: 24, lerp: 0.075 };

  const DATA = window.BT_DATA;
  if (!DATA) { console.warn('[bigandtall] Falta data.js'); return; }
  const PRODUCTS = DATA.products;
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  const isBuyable = (p) => p && p.prov.kind !== 'demo' && p.price != null;
  const PRICE_MAX = Math.ceil(Math.max(...PRODUCTS.filter((p) => p.price != null).map((p) => p.price)) / 50) * 50;

  // ---------- Almacenamiento local (solo IDs y opciones; nunca precios como verdad) ----------
  const store = {
    get(k, def) { try { const v = localStorage.getItem('bt_' + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('bt_' + k, JSON.stringify(v)); } catch (e) { /* modo privado */ } },
  };
  const getCart = () => store.get('cart', []).filter((l) => byId.has(l.id));
  const setCart = (c) => { store.set('cart', c); updateCounts(); };
  const getWish = () => store.get('wish', []).filter((id) => byId.has(id));
  const getRecent = () => store.get('recent', []).filter((id) => byId.has(id));

  function addToCart(id, color, size, qty = 1) {
    const p = byId.get(id);
    if (!isBuyable(p)) { toast('Este es un producto de demostración: no se puede comprar.'); return false; }
    const c = getCart();
    const hit = c.find((l) => l.id === id && l.color === color && l.size === size);
    if (hit) hit.qty = Math.min(10, hit.qty + qty); else c.push({ id, color, size, qty: Math.min(10, qty) });
    setCart(c);
    toast(`Agregado: ${p.name}${color ? ' · ' + color : ''}${size ? ' · ' + size : ''}.`, { href: 'carrito.html', label: 'Ver bolsa' });
    return true;
  }
  function toggleWish(id) {
    const w = getWish();
    const i = w.indexOf(id);
    if (i >= 0) w.splice(i, 1); else w.unshift(id);
    store.set('wish', w);
    updateCounts();
    $$(`[data-fav="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', String(i < 0)));
    return i < 0;
  }
  function pushRecent(id) {
    const r = getRecent().filter((x) => x !== id);
    r.unshift(id);
    store.set('recent', r.slice(0, 12));
  }
  function updateCounts() {
    const n = getCart().reduce((a, l) => a + l.qty, 0);
    $$('[data-count="cart"]').forEach((el) => { el.textContent = n; });
    const w = getWish().length;
    $$('[data-count="wish"]').forEach((el) => { el.textContent = w; el.hidden = !w; });
  }

  // ---------- UI comunes ----------
  const provBadge = (prov) => {
    if (!prov) return '';
    if (prov.kind === 'verified') return `<span class="prov prov--verified" title="${esc(prov.source)}">Verificado ${prov.checkedAt.slice(8, 10)}/${prov.checkedAt.slice(5, 7)}</span>`;
    if (prov.kind === 'pending') return `<span class="prov prov--pending">${esc(prov.reason || 'Pendiente')}</span>`;
    return '<span class="prov prov--demo">Demostración</span>';
  };
  const img = (p, size = 512) => (p.image ? `${p.image}${size}` : null);
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>';
  const pdpUrl = (p) => `producto.html?id=${p.id}`;

  function cardHTML(p) {
    const wished = getWish().includes(p.id);
    const media = p.image
      ? `<img src="${img(p, 512)}" srcset="${img(p, 256)} 256w, ${img(p, 512)} 512w, ${img(p, 1024)} 1024w" sizes="(min-width:900px) 30vw, 48vw" width="512" height="640" loading="lazy" alt="${esc(p.name)}${p.brand ? ', ' + esc(p.brand) : ''}">`
      : '<div class="slot slot--light" role="img" aria-label="Foto de demostración pendiente"><span>Demostración</span><small>Sin foto oficial</small></div>';
    const quick = isBuyable(p) && p.sizes.length
      ? `<div class="pcard__quick"><span class="pcard__quick-label">Agregar talla${p.colors[0] ? ' · ' + esc(p.colors[0]) : ''}</span>${p.sizes.map((s) => `<button type="button" data-quick="${p.id}" data-size="${esc(s)}">${esc(s)}</button>`).join('')}</div>`
      : '';
    const meta = p.colors.length ? `${p.colors.length} ${p.colors.length === 1 ? 'color' : 'colores'} · ${p.sizes[0] || ''}${p.sizes.length > 1 ? '–' + p.sizes[p.sizes.length - 1] : ''}` : (p.prov.kind === 'demo' ? 'Catálogo de mujer por confirmar' : '');
    return `<article class="pcard">
      <div class="pcard__media">${media}
        <div class="pcard__badges">${provBadge(p.prov)}</div>
        ${quick}
      </div>
      ${isBuyable(p) ? `<button type="button" class="pcard__fav" aria-label="Guardar ${esc(p.name)} en favoritos" aria-pressed="${wished}" data-fav="${p.id}">${HEART}</button>` : ''}
      <div class="pcard__body">
        <span class="pcard__brand">${esc(p.brand || (p.prov.kind === 'demo' ? 'Women' : 'Big & Tall'))}</span>
        <h3 class="pcard__name"><a href="${pdpUrl(p)}">${esc(p.name)}</a></h3>
        <span class="pcard__price">${p.price != null ? fmtQ(p.price) + (p.compareAt > p.price ? `<span class="price-old">${fmtQ(p.compareAt)}</span>` : '') : '<span class="marker-inline">[PRECIO DEMO]</span>'}</span>
        <span class="pcard__meta">${esc(meta)}</span>
      </div>
    </article>`;
  }

  // Delegación de eventos de tarjetas (favoritos y agregar rápido)
  d.addEventListener('click', (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) { e.preventDefault(); const on = toggleWish(+fav.dataset.fav); toast(on ? 'Guardado en favoritos.' : 'Quitado de favoritos.', on ? { href: 'favoritos.html', label: 'Ver favoritos' } : null); if (PAGE === 'wishlist') renderLists(); return; }
    const q = e.target.closest('[data-quick]');
    if (q) { e.preventDefault(); const p = byId.get(+q.dataset.quick); addToCart(p.id, p.colors[0] || '', q.dataset.size, 1); }
  });

  // Aviso
  const toastEl = $('[data-toast]');
  let toastT;
  function toast(msg, link) {
    if (!toastEl) return;
    toastEl.innerHTML = esc(msg) + (link ? ` <a href="${link.href}" style="margin-left:8px;font-weight:600">${esc(link.label)}</a>` : '');
    toastEl.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastEl.hidden = true; }, 4200);
  }

  // Modal
  const modal = $('[data-modal]');
  let lastFocus = null;
  function openModal(title, bodyHTML, actions = []) {
    lastFocus = d.activeElement;
    $('[data-modal-title]', modal).textContent = title;
    $('[data-modal-body]', modal).innerHTML = bodyHTML;
    const box = $('[data-modal-actions]', modal);
    box.innerHTML = '';
    actions.concat([{ label: 'Cerrar', kind: 'outline', onClick: closeModal }]).forEach((a) => {
      const b = d.createElement(a.href ? 'a' : 'button');
      b.className = `btn btn--${a.kind || 'dark'} btn--sm`;
      if (a.href) { b.href = a.href; if (a.blank) { b.target = '_blank'; b.rel = 'noopener'; } } else b.type = 'button';
      b.innerHTML = `<span>${esc(a.label)}</span>`;
      if (a.onClick) b.addEventListener('click', a.onClick);
      box.appendChild(b);
    });
    modal.hidden = false;
    lockScroll(true);
    $('button, a', box).focus();
  }
  function closeModal() { modal.hidden = true; lockScroll(false); if (lastFocus) lastFocus.focus(); }
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  // WhatsApp: con número configurado abre wa.me; sin él, enseña y copia el mensaje
  function whatsapp(message) {
    const num = DATA.whatsapp.number;
    if (num) { window.open(`https://wa.me/${num}?text=${encodeURIComponent(message)}`, '_blank', 'noopener'); return; }
    openModal('Consulta por WhatsApp',
      `<p><span class="prov prov--pending">Número oficial por confirmar</span> Así llegará el mensaje. En cuanto Big &amp; Tall confirme su número de ventas, este botón abrirá WhatsApp directamente.</p><pre>${esc(message)}</pre>`,
      [{ label: 'Copiar mensaje', onClick: () => { (navigator.clipboard ? navigator.clipboard.writeText(message) : Promise.reject()).then(() => toast('Mensaje copiado.'), () => toast('No se pudo copiar; selecciónalo y cópialo.')); } }]);
  }

  // ---------- Scroll suave, bloqueo y revelados ----------
  let lenis = null;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
  if (hasGSAP && !RM && window.Lenis && FINE) {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  function lockScroll(on) { if (lenis) on ? lenis.stop() : lenis.start(); body.style.overflow = on ? 'hidden' : ''; }
  function observeReveals(root = d) {
    const els = $$('[data-reveal]:not(.is-in), [data-axis-draw]:not(.is-in)', root);
    if (!('IntersectionObserver' in window) || RM) { els.forEach((e) => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach((e) => io.observe(e));
  }

  // ---------- Header, mega menú, buscador, menú móvil ----------
  const nav = $('[data-nav]');
  safe(() => {
    const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  });

  const presentBrands = new Set(PRODUCTS.filter((p) => p.brand).map((p) => p.brand));
  safe(() => {
    const cloud = $('[data-brand-cloud]');
    if (cloud) cloud.innerHTML = DATA.brandsAll.map((b) => presentBrands.has(b) ? `<li><a href="catalogo.html?brand=${encodeURIComponent(b)}">${esc(b)}</a></li>` : `<li>${esc(b)}</li>`).join('');
    const list = $('[data-brand-list]');
    if (list) list.innerHTML = [...presentBrands].sort().map((b) => `<li><a href="catalogo.html?brand=${encodeURIComponent(b)}">${esc(b)}</a></li>`).join('');
  });

  let openId = null, closeT = null, openedAt = 0;
  const panel = (id) => $(`[data-panel="${id}"]`);
  function closeMega(immediate) {
    if (!openId) return;
    const id = openId, p = panel(id);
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
    openId = id; openedAt = Date.now();
    requestAnimationFrame(() => requestAnimationFrame(() => { if (openId === id) p.classList.add('is-visible'); }));
    $$(`[data-mega="${id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
    nav.classList.add('is-open');
  }
  safe(() => {
    $$('[data-mega]').forEach((btn) => {
      const id = btn.dataset.mega;
      btn.addEventListener('click', () => (openId === id && Date.now() - openedAt > 500 ? closeMega() : openMega(id)));
      if (FINE) btn.addEventListener('mouseenter', () => { if (DESK.matches) openMega(id); });
    });
    $$('[data-mega-jump]').forEach((b) => b.addEventListener('click', () => openMega(b.dataset.megaJump)));
    if (FINE) {
      nav.addEventListener('mouseleave', () => { closeT = setTimeout(() => closeMega(), 220); });
      nav.addEventListener('mouseenter', () => clearTimeout(closeT));
    }
    nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) closeMega(); });
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (modal && !modal.hidden) return closeModal();
      const dr = $('.drawer:not([hidden])'); if (dr) return closeDrawer(dr);
      if (openId) { const t = $(`[data-mega="${openId}"]`); closeMega(); if (t) t.focus(); }
      if (searchOpen()) closeSearch(true);
      if (menuOpen()) closeMenu(true);
      const f = $('[data-filters].is-open'); if (f) closeFilters();
    });
  });

  // Buscador con sugerencias (categorías, marcas, productos; tolera acentos)
  const search = $('#buscador');
  const searchBtn = $('[data-search-toggle]');
  const sInput = $('[data-search-input]');
  const sBox = $('[data-suggest]');
  const searchOpen = () => search && !search.hidden;
  function closeSearch(focusBtn) {
    if (!searchOpen()) return;
    search.hidden = true;
    searchBtn.setAttribute('aria-expanded', 'false');
    if (!openId) nav.classList.remove('is-open');
    if (focusBtn) searchBtn.focus();
  }
  const mark = (text, q) => {
    const i = norm(text).indexOf(norm(q));
    if (i < 0 || !q) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  };
  // Prendas que se muestran al abrir el buscador (mismas fotos y búsquedas que "Encuentra tu estilo")
  const GARMENTS = [[1409, 'Playeras', 'Playeras y Polos', 'playera'], [1449, 'Polos', 'Playeras y Polos', 'polo'], [1220, 'Camisas manga larga', 'Camisas', 'manga larga'],
    [1174, 'Camisas manga corta', 'Camisas', 'manga corta'], [1314, 'Jeans', 'Pantalones', 'lona'], [1239, 'Joggers', 'Pantalones', 'jogger']];
  const garmentsHTML = () => `<div class="suggest__group"><h5>Busca por prenda</h5><div class="garments">${GARMENTS.map(([id, label, cat, q]) =>
    `<a href="catalogo.html?cat=${encodeURIComponent(cat)}&q=${encodeURIComponent(q)}"><img src="https://www.bigandtall.com.gt/web/image/product.template/${id}/image_256" alt="" width="256" height="320" loading="lazy"><span>${label}</span></a>`).join('')}</div></div>`;
  function suggest(q) {
    const n = norm(q);
    if (n.length < 2) { sBox.innerHTML = garmentsHTML(); sBox.hidden = false; sInput.setAttribute('aria-expanded', 'true'); return; }
    const cats = DATA.categories.filter((c) => norm(c).includes(n)).slice(0, 4);
    const brands = [...presentBrands].filter((b) => norm(b).includes(n)).slice(0, 4);
    const prods = PRODUCTS.filter((p) => p.prov.kind !== 'demo' && searchMatch(p, n)).slice(0, 6);
    const group = (t, items) => (items.length ? `<div class="suggest__group"><h5>${t}</h5><ul>${items.join('')}</ul></div>` : '');
    sBox.innerHTML = (cats.length + brands.length + prods.length)
      ? group('Categorías', cats.map((c) => `<li><a role="option" href="catalogo.html?cat=${encodeURIComponent(c)}">${mark(c, q)}</a></li>`))
        + group('Marcas', brands.map((b) => `<li><a role="option" href="catalogo.html?brand=${encodeURIComponent(b)}">${mark(b, q)}</a></li>`))
        + group('Productos', prods.map((p) => `<li><a role="option" href="${pdpUrl(p)}"><img src="${img(p, 128)}" alt="" width="36" height="45" loading="lazy"><span>${mark(p.name, q)} <small style="color:var(--grey)">· ${esc(p.brand || '')} · ${fmtQ(p.price)}</small></span></a></li>`))
        + `<p class="suggest__empty"><a href="catalogo.html?q=${encodeURIComponent(q)}" style="color:inherit">Ver todos los resultados de “${esc(q)}”</a></p>`
      : `<p class="suggest__empty">Sin resultados para “${esc(q)}”. Prueba con una categoría, una marca o una talla (p. ej. 3XL).</p>`;
    sBox.hidden = false;
    sInput.setAttribute('aria-expanded', 'true');
  }
  function searchMatch(p, n) {
    const hay = norm([p.fullName, p.brand, p.colors.join(' '), p.sizes.join(' ')].join(' ')); // sin la categoría: "Playeras y Polos" haría que "polo" encuentre todas las playeras
    return n.split(/\s+/).every((t) => hay.includes(t));
  }
  safe(() => {
    searchBtn.addEventListener('click', () => {
      if (searchOpen()) return closeSearch();
      closeMega(true);
      search.hidden = false;
      searchBtn.setAttribute('aria-expanded', 'true');
      nav.classList.add('is-open');
      suggest(sInput.value);
      sInput.focus();
    });
    let t;
    sInput.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => suggest(sInput.value), 120); });
    sInput.addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp'].includes(e.key) || sBox.hidden) return;
      e.preventDefault();
      const opts = $$('a', sBox); if (!opts.length) return;
      const cur = opts.findIndex((o) => o.classList.contains('is-active'));
      opts.forEach((o) => o.classList.remove('is-active'));
      const next = opts[(cur + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length];
      next.classList.add('is-active'); next.focus();
    });
  });

  // Menú móvil
  const burger = $('[data-burger]');
  const mmenu = $('#menu-movil');
  const menuOpen = () => mmenu && !mmenu.hidden;
  function openMenu() {
    closeSearch();
    mmenu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => mmenu.classList.add('is-visible')));
    burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Cerrar menú');
    nav.classList.add('is-open'); lockScroll(true);
  }
  function closeMenu(focusBtn) {
    if (!menuOpen()) return;
    mmenu.classList.remove('is-visible');
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menú');
    nav.classList.remove('is-open'); lockScroll(false);
    setTimeout(() => { mmenu.hidden = true; }, RM ? 0 : 700);
    if (focusBtn) burger.focus();
  }
  safe(() => {
    burger.addEventListener('click', () => (menuOpen() ? closeMenu() : openMenu()));
    mmenu.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
    DESK.addEventListener('change', (e) => { if (e.matches) closeMenu(); else closeMega(true); });
  });

  // Sellos de procedencia (modo revisión)
  safe(() => {
    const btn = $('[data-review-toggle]');
    const on = store.get('review', true);
    const apply = (v) => { body.classList.toggle('review-off', !v); btn.setAttribute('aria-pressed', String(v)); btn.textContent = v ? 'Sellos de datos: visibles' : 'Sellos de datos: ocultos'; };
    apply(on);
    btn.addEventListener('click', () => { const v = btn.getAttribute('aria-pressed') !== 'true'; store.set('review', v); apply(v); });
  });

  // ---------- Listas de productos por tipo ----------
  function listFor(type, el) {
    const limit = +(el.dataset.limit || 8);
    const real = PRODUCTS.filter((p) => p.prov.kind !== 'demo');
    let arr = [];
    if (type === 'new') arr = [...real].sort((a, b) => b.id - a.id);                       // provisional: ID mayor ≈ más reciente
    else if (type === 'sizes') arr = [...real].sort((a, b) => b.sizes.length - a.sizes.length || b.colors.length - a.colors.length);
    else if (type === 'recent') arr = getRecent().map((id) => byId.get(id)).filter((p) => p && (PAGE !== 'product' || p.id !== currentId));
    else if (type === 'wish') arr = getWish().map((id) => byId.get(id));
    else if (type === 'related') { const cur = byId.get(currentId); arr = cur ? real.filter((p) => p.category === cur.category && p.id !== cur.id) : []; }
    return arr.slice(0, limit);
  }
  let currentId = null;
  function renderLists() {
    $$('[data-products]').forEach((el) => {
      const arr = listFor(el.dataset.products, el);
      el.innerHTML = arr.map(cardHTML).join('');
      const sec = el.closest('[data-recent-section], [data-related-section]');
      if (sec) sec.hidden = !arr.length;
      if (el.dataset.products === 'wish') { const em = $('[data-wish-empty]'); if (em) em.hidden = !!arr.length; }
    });
  }

  // ================= HOME =================
  function home() {
    // Personal Shopper
    const cats = $('[data-ps-cats]');
    const sizes = $('[data-ps-sizes]');
    const range = $('[data-ps-range]');
    const out = $('[data-ps-out]');
    const fillPS = () => {
      const g = ($('[data-ps-form] input[name="g"]:checked') || {}).value;
      if (g === 'women') {
        cats.innerHTML = '<p class="news__note"><span class="prov prov--demo">Demostración</span> El catálogo de mujer aún no existe; verás productos de ejemplo.</p>';
        sizes.innerHTML = '';
        return;
      }
      cats.innerHTML = '<label class="chip"><input type="radio" name="cat" value="" checked><span>Todo</span></label>' + DATA.categories.map((c) => `<label class="chip"><input type="radio" name="cat" value="${esc(c)}"><span>${esc(c)}</span></label>`).join('');
      const allSizes = [...DATA.sizeRange, ...[...new Set(PRODUCTS.filter((p) => p.sizeType === 'Talla numérica').flatMap((p) => p.sizes))].sort((a, b) => a - b)];
      sizes.innerHTML = '<label class="chip"><input type="radio" name="talla" value="" checked><span>Cualquiera</span></label>' + allSizes.map((s) => `<label class="chip"><input type="radio" name="talla" value="${esc(s)}"><span>${esc(s)}</span></label>`).join('');
    };
    if (cats) {
      fillPS();
      $$('[data-ps-form] input[name="g"]').forEach((r) => r.addEventListener('change', fillPS));
      range.max = PRICE_MAX; range.value = PRICE_MAX;
      const upd = () => { out.textContent = +range.value >= PRICE_MAX ? 'Sin límite' : `Hasta ${range.value} Q`; };
      range.addEventListener('input', upd); upd();
      $('[data-ps-form]').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const q = new URLSearchParams();
        for (const [k, v] of f) if (v && !(k === 'max' && +v >= PRICE_MAX)) q.set(k, v);
        location.href = 'catalogo.html?' + q.toString();
      });
    }

    // Campaña: productos vinculados + puntos
    const cp = $('[data-campaign-products]');
    if (cp) {
      const ids = cp.dataset.campaignProducts.split(',').map(Number);
      cp.innerHTML = ids.map((id) => byId.get(id)).filter(Boolean).map((p) => `<a class="mini" href="${pdpUrl(p)}" data-mini="${p.id}"><img src="${img(p, 256)}" alt="" width="84" height="105" loading="lazy"><span><b>${esc(p.name)}</b><span>${esc(p.brand || '')} · ${fmtQ(p.price)}</span><br>${provBadge(p.prov)}</span></a>`).join('');
      $$('[data-hotspot]').forEach((h) => {
        const act = () => {
          $$('[data-hotspot]').forEach((x) => x.setAttribute('aria-pressed', String(x === h)));
          $$('[data-mini]').forEach((m) => m.classList.toggle('is-active', m.dataset.mini === h.dataset.hotspot));
        };
        h.addEventListener('mouseenter', act); h.addEventListener('focus', act);
        h.addEventListener('click', () => { act(); const m = $(`[data-mini="${h.dataset.hotspot}"]`); if (!DESK.matches && m) m.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); else if (m) m.focus(); });
      });
    }

    // Marcas
    const bs = $('[data-brands-strip]');
    if (bs) {
      const featured = ['Thickems', 'Van Heusen', 'Mode XL', 'Wrangler', 'Columbia', "Levi's", 'Nautica', 'Dockers', 'US Polo Assn', 'Xersion'];
      bs.innerHTML = featured.map((b) => presentBrands.has(b) ? `<a href="catalogo.html?brand=${encodeURIComponent(b)}">${esc(b)}</a>` : `<span title="En el catálogo actual; no incluida en la muestra del prototipo">${esc(b)}</span>`).join('');
    }

    // Tiendas
    const st = $('[data-stores]');
    if (st) st.innerHTML = DATA.stores.map((s) => `<article class="store"><div>${provBadge(s.prov)}</div><h3>${esc(s.name)}</h3><p>${esc(s.address)}</p><p>${esc(s.hours)} · ${esc(s.parking)}</p><p><a href="tel:${s.phone.replace(/[^+\d]/g, '')}">${esc(s.phone)}</a></p><a class="link-arrow link-arrow--dark" href="${s.maps}" target="_blank" rel="noopener">Cómo llegar</a></article>`).join('');

    // Newsletter (sin backend: lo dice)
    const nf = $('[data-news-form]');
    if (nf) nf.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = nf.email.value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      $('[data-news-msg]').innerHTML = ok
        ? '<span class="prov prov--pending">No enviado</span> Correo válido. La suscripción se conectará a la herramienta de correo que elija Big &amp; Tall; este prototipo no guarda datos.'
        : 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    });

    heroIntro();
  }

  // Firma de la portada: "El trazo de medida"
  function heroIntro() {
    const hero = $('[data-portada]');
    if (!hero) return;
    const startVideo = () => { const v = $('.hero__video'); if (!v || !v.dataset.src || RM || SAVE_DATA) return; if (!v.src) v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('is-playing'), { once: true }); const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if (!hasGSAP) { html.classList.remove('js'); startVideo(); return; }
    if (RM) { html.classList.add('is-ready'); return; }
    const media = $('[data-hero-media]'), imgEl = $('[data-hero-img]'), axH = $('[data-axis-h]'), axV = $('[data-axis-v]');
    const rule = $('[data-rule]'), divider = $('[data-divider]'), heroIn = $$('[data-hero-in]'), lines = $$('.hero__line-in'), ticks = $$('[data-tick]');
    const rel = (el) => { const h = hero.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height }; };
    let tl = null;
    const run = () => {
      const W = hero.clientWidth, H = hero.clientHeight;
      gsap.set(axH, { left: 0, top: Math.round(H / 2), width: W, height: 1, scaleX: 0, autoAlpha: 1 });
      gsap.set(axV, { top: 0, left: Math.round(W / 2), width: 1, height: H, scaleY: 0, autoAlpha: 1 });
      gsap.set(media, { clipPath: 'inset(50% 50% 50% 50%)' });
      gsap.set(imgEl, { scale: 1.14 });
      gsap.set(lines, { yPercent: 130, y: 0 });
      gsap.set(heroIn, { autoAlpha: 0, y: M.dist * 0.6 });
      gsap.set([rule, divider], { opacity: 0 });
      gsap.set(ticks, { opacity: 0, x: 8 });
      html.classList.add('is-ready');
      const R = rel(rule), D = rel(divider);
      tl = gsap.timeline({ defaults: { ease: M.ease } })
        .to(axH, { scaleX: 1, duration: 0.9, ease: M.easeIO }, 0)
        .to(axV, { scaleY: 1, duration: 0.9, ease: M.easeIO }, 0.45)
        .to(media, { clipPath: 'inset(49.5% 0% 49.5% 0%)', duration: 0.6, ease: M.easeIO }, 1.05)
        .to(media, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: M.easeIO }, 1.5)
        .to(imgEl, { scale: 1, duration: 2.8 }, 1.05)
        .to(ticks, { opacity: 1, x: 0, duration: 0.8, stagger: { each: 0.08, from: 'end' } }, 1.55)
        .to(lines, { yPercent: 0, duration: M.dur, stagger: M.stagger }, 1.7)
        .to(axH, { top: R.y, left: R.x, width: R.w, duration: 1, ease: M.easeIO }, 2.05)
        .to(axV, { top: D.y, left: D.x, height: D.h, duration: 1, ease: M.easeIO }, 2.05)
        .to(heroIn, { autoAlpha: 1, y: 0, duration: M.dur, stagger: M.stagger * 0.6 }, 2.3)
        .set([rule, divider], { opacity: 1 }, 3.05)
        .set([axH, axV], { autoAlpha: 0 }, 3.05)
        .add(startVideo, 3.1);
      if (sessionStorage.getItem('bt_intro')) tl.timeScale(2.2);
      // Respaldo: si el navegador congela las animaciones (pestaña oculta, ahorro de energía), la portada se completa igual
      setTimeout(() => { if (tl && tl.progress() < 1) tl.progress(1); }, 6000);
      try { sessionStorage.setItem('bt_intro', '1'); } catch (e) { /* */ }
    };
    hero.addEventListener('pointerdown', () => { if (tl && tl.isActive()) tl.progress(1); });
    window.addEventListener('resize', () => { if (tl && tl.isActive()) tl.progress(1); });
    Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]).then(() => safe(run));
    // Profundidad: la foto de campaña se desplaza levemente dentro de su marco (solo escritorio)
    if (FINE && DESK.matches) $$('[data-parallax] .slot').forEach((s) => gsap.fromTo(s, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: s.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  }

  // ================= CATÁLOGO =================
  function catalog() {
    const form = $('[data-filter-form]');
    const state = {
      g: params.get('g') || '', cat: params.get('cat') || '', brand: params.get('brand') || '', talla: params.get('talla') || '',
      color: params.get('color') || '', max: +(params.get('max') || 0), q: params.get('q') || '', sort: params.get('sort') || '',
    };
    const real = PRODUCTS.filter((p) => p.prov.kind !== 'demo');
    const uniq = (a) => [...new Set(a)];
    const chipGroup = (name, values) => `<label class="chip"><input type="radio" name="${name}" value=""><span>Todo</span></label>` + values.map((v) => `<label class="chip"><input type="radio" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('');
    const sizesAll = [...DATA.sizeRange, ...uniq(real.filter((p) => p.sizeType === 'Talla numérica').flatMap((p) => p.sizes)).sort((a, b) => a - b)];
    $('[data-f="cat"]').innerHTML = chipGroup('cat', DATA.categories);
    $('[data-f="brand"]').innerHTML = chipGroup('brand', uniq(real.map((p) => p.brand).filter(Boolean)).sort());
    $('[data-f="talla"]').innerHTML = chipGroup('talla', sizesAll);
    $('[data-f="color"]').innerHTML = chipGroup('color', uniq(real.flatMap((p) => p.colors)).sort());
    const maxEl = $('[data-max]'), maxOut = $('[data-max-out]'), sortEl = $('[data-sort]');

    const syncForm = () => {
      ['g', 'cat', 'brand', 'talla', 'color'].forEach((k) => { const r = $(`input[name="${k}"][value="${CSS.escape(state[k])}"]`, form); if (r) r.checked = true; });
      maxEl.max = PRICE_MAX; maxEl.value = state.max || PRICE_MAX; maxOut.textContent = state.max ? `Hasta ${state.max} Q` : 'Sin límite';
      sortEl.value = state.sort;
    };
    const filtered = () => {
      let arr = PRODUCTS.filter((p) => {
        if (state.g === 'men' && p.gender !== 'men') return false;
        if (state.g === 'women' && p.gender !== 'women') return false;
        if (!state.g && p.prov.kind === 'demo') return false;            // la demo de mujer solo aparece si se pide
        if (state.cat && p.category !== state.cat) return false;
        if (state.brand && p.brand !== state.brand) return false;
        if (state.talla && !p.sizes.includes(state.talla)) return false;
        if (state.color && !p.colors.includes(state.color)) return false;
        if (state.max && (p.price == null || p.price > state.max)) return false;
        if (state.q && !searchMatch(p, norm(state.q))) return false;
        return true;
      });
      if (state.sort === 'price-asc') arr.sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
      else if (state.sort === 'price-desc') arr.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      else if (state.sort === 'name') arr.sort((a, b) => a.name.localeCompare(b.name, 'es'));
      else if (state.sort === 'new') arr.sort((a, b) => b.id - a.id);
      return arr;
    };
    const labels = { g: (v) => (v === 'men' ? 'Men' : 'Women'), cat: (v) => v, brand: (v) => v, talla: (v) => `Talla ${v}`, color: (v) => v, max: (v) => `Hasta ${v} Q`, q: (v) => `“${v}”` };
    let shown = 24;
    function render(push, keep) {
      if (!keep) shown = 24;
      const arr = filtered();
      const title = state.q ? `Resultados para “${state.q}”` : state.cat || state.brand || (state.g === 'women' ? 'Women' : state.g === 'men' ? 'Men' : state.sort === 'new' ? 'New Arrivals' : 'Catálogo');
      $('[data-cat-title]').textContent = title;
      $('[data-crumb]').textContent = title;
      d.title = `${title} — BIG & TALL`;
      $('[data-cat-notice]').innerHTML = state.g === 'women'
        ? '<div class="notice notice--demo"><span class="prov prov--demo">Demostración</span> La tienda actual no tiene catálogo de mujer. Estas prendas son ejemplos para mostrar el diseño: sin foto oficial, sin precio y no se pueden comprar.</div>'
        : `<div class="notice"><span class="prov prov--verified">Verificado 29/11</span> ${real.length} productos reales leídos de la tienda pública el 29/11/2026. Precios, colores y tallas leídos del sitio actual; existencias pendientes de Odoo.</div>`;
      $('[data-count-label]').textContent = `${arr.length} ${arr.length === 1 ? 'producto' : 'productos'}`;
      $('[data-apply-label]').textContent = `Ver ${arr.length} ${arr.length === 1 ? 'producto' : 'productos'}`;
      const res = $('[data-results]');
      res.innerHTML = arr.length ? arr.slice(0, shown).map(cardHTML).join('') + (arr.length > shown ? `<div style="grid-column:1/-1;display:grid;justify-items:center;gap:10px;padding-top:12px"><span class="toolbar__count">Mostrando ${shown} de ${arr.length}</span><button type="button" class="btn btn--outline" data-more><span>Ver más productos</span></button></div>` : '') : `<div class="empty" style="grid-column:1/-1"><h3>No hay prendas con esos filtros</h3><p>Quita algún filtro o escríbenos: te ayudamos a encontrar tu talla.</p><button type="button" class="btn btn--dark" data-filters-clear><span>Limpiar filtros</span></button></div>`;
      const act = $('[data-active]');
      act.innerHTML = Object.keys(labels).filter((k) => state[k]).map((k) => `<button type="button" data-remove="${k}" aria-label="Quitar filtro ${esc(labels[k](state[k]))}">${esc(labels[k](state[k]))}</button>`).join('');
      if (push) {
        const q = new URLSearchParams();
        Object.entries(state).forEach(([k, v]) => { if (v) q.set(k, v); });
        history.replaceState(null, '', 'catalogo.html' + (q.toString() ? '?' + q : ''));
      }
    }
    form.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name && t.type === 'radio') { state[t.name] = t.value; if (t.name === 'g' && t.value === 'women') { state.cat = state.brand = state.talla = state.color = ''; syncForm(); } render(true); }
    });
    maxEl.addEventListener('input', () => { state.max = +maxEl.value >= PRICE_MAX ? 0 : +maxEl.value; maxOut.textContent = state.max ? `Hasta ${state.max} Q` : 'Sin límite'; render(true); });
    sortEl.addEventListener('change', () => { state.sort = sortEl.value; render(true); });
    d.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-remove]');
      if (rm) { state[rm.dataset.remove] = rm.dataset.remove === 'max' ? 0 : ''; syncForm(); render(true); }
      if (e.target.closest('[data-more]')) { shown += 24; render(false, true); }
      if (e.target.closest('[data-filters-clear]')) { Object.keys(state).forEach((k) => { state[k] = k === 'max' ? 0 : ''; }); syncForm(); render(true); }
    });
    const filters = $('[data-filters]');
    const openBtn = $('[data-filters-open]');
    openBtn.addEventListener('click', () => { filters.classList.add('is-open'); openBtn.setAttribute('aria-expanded', 'true'); lockScroll(true); $('.icon-close', filters).focus(); });
    $$('[data-filters-close]').forEach((b) => b.addEventListener('click', closeFilters));
    syncForm(); render(false);
  }
  function closeFilters() {
    const f = $('[data-filters]'); if (!f || !f.classList.contains('is-open')) return;
    f.classList.remove('is-open'); lockScroll(false);
    const b = $('[data-filters-open]'); if (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); }
  }

  // ================= PRODUCTO =================
  function product() {
    const p = byId.get(+params.get('id'));
    const root = $('[data-pdp-root]');
    if (!p) { $('[data-pdp-empty]').hidden = false; return; }
    currentId = p.id;
    if (p.prov.kind !== 'demo') pushRecent(p.id);
    d.title = `${p.name}${p.brand ? ' · ' + p.brand : ''} — BIG & TALL`;
    $('[data-pdp-crumbs]').insertAdjacentHTML('beforeend', `<li><a href="catalogo.html?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a></li><li>${esc(p.name)}</li>`);
    const buyable = isBuyable(p);
    const sel = { color: p.colors[0] || '', size: '' , qty: 1 };
    const wished = getWish().includes(p.id);
    root.insertAdjacentHTML('afterbegin', `
      <div class="pdp">
        <div>
          <div class="pdp__gallery ${p.image ? 'can-zoom' : ''}" data-gallery>
            ${p.image ? `<img src="${img(p, 1024)}" srcset="${img(p, 512)} 512w, ${img(p, 1024)} 1024w, ${img(p, 1920)} 1920w" sizes="(min-width:1024px) 55vw, 100vw" width="1024" height="1280" alt="${esc(p.name)}${p.brand ? ', ' + esc(p.brand) : ''}" fetchpriority="high">` : '<div class="slot slot--light" role="img" aria-label="Foto de demostración pendiente"><span>Demostración</span><small>Sin foto oficial</small></div>'}
          </div>
          <div class="pdp__thumbs" aria-hidden="true">
            <div class="slot slot--light">Espalda</div><div class="slot slot--light">Detalle</div><div class="slot slot--light">Modelo</div>
          </div>
          <p class="field__hint">${p.image ? 'Foto oficial servida por Odoo. Vistas adicionales por variante: pendientes de fotografía.' : ''}</p>
        </div>
        <div class="pdp__info">
          <div>${provBadge(p.prov)}</div>
          <p class="pdp__brand">${esc(p.brand || (p.prov.kind === 'demo' ? 'Women · demostración' : 'Big & Tall'))}</p>
          <h1 class="pdp__name">${esc(p.name)}</h1>
          <p class="pdp__price">${p.price != null ? fmtQ(p.price) + (p.compareAt > p.price ? ` <span class="price-old">${fmtQ(p.compareAt)}</span> <span class="prov prov--verified">Descuento publicado</span>` : '') : '<span class="marker-inline">[PRECIO DEMO]</span>'}</p>
          ${p.prov.kind === 'demo' ? '<div class="notice notice--demo" style="margin:0">Producto de demostración: no existe en el catálogo de Big &amp; Tall y no se puede comprar.</div>' : ''}
          ${p.colors.length ? `<fieldset class="opt"><legend>Color <b data-color-label>${esc(sel.color)}</b></legend><div class="chips">${p.colors.map((c, i) => `<label class="chip"><input type="radio" name="color" value="${esc(c)}" ${i === 0 ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div></fieldset>` : ''}
          ${p.sizes.length ? `<fieldset class="opt"><legend>${esc(p.sizeType)} <b data-size-label>Elige una</b></legend><div class="chips">${p.sizes.map((s) => `<label class="chip"><input type="radio" name="size" value="${esc(s)}"><span>${esc(s)}</span></label>`).join('')}</div>
            <button type="button" class="linkbtn" data-open-sf>¿Cuál es mi talla? Abrir Size Finder</button><span class="field__error" data-size-error></span></fieldset>` : ''}
          ${buyable ? `<p class="field__hint">Colores y tallas ofrecidos hoy en la tienda actual. Las combinaciones exactas y su disponibilidad las confirmará Odoo al conectar.</p>` : ''}
          <div class="stock" aria-labelledby="t-stock"><h3 id="t-stock">Disponibilidad <span class="prov prov--pending">Pendiente de Odoo</span></h3>
            <ul>${DATA.stores.map((s) => `<li><span>${esc(s.name)}</span><span class="marker-inline">[EXISTENCIA DESDE ODOO]</span></li>`).join('')}<li><span>Envío a domicilio</span><span class="marker-inline">[EXISTENCIA DESDE ODOO]</span></li></ul></div>
          <div class="pdp__actions">
            <div class="qty" role="group" aria-label="Cantidad"><button type="button" aria-label="Menos" data-qty="-1">−</button><input type="number" min="1" max="10" value="1" aria-label="Cantidad" data-qty-input><button type="button" aria-label="Más" data-qty="1">+</button></div>
            <button type="button" class="btn btn--dark" data-add ${buyable ? '' : 'disabled'}><span>${buyable ? 'Agregar a la bolsa' : 'No disponible (demostración)'}</span></button>
            <button type="button" class="btn btn--outline wide" data-wish-btn ${buyable ? '' : 'disabled'} aria-pressed="${wished}" data-fav="${p.id}"><span>${HEART.replace('<svg', '<svg class="icon-heart"')}<span data-wish-text>${wished ? 'En favoritos' : 'Guardar en favoritos'}</span></span></button>
            <button type="button" class="btn btn--outline wide" data-wa ${p.prov.kind === 'demo' ? 'disabled' : ''}><span>Consultar por WhatsApp</span></button>
          </div>
          <div class="acc">
            <details open><summary>Descripción</summary><div class="acc__body"><p><span class="marker-inline">[DESCRIPCIÓN — se tomará de Odoo]</span></p><p>Categoría: ${esc(p.category)}.</p></div></details>
            <details><summary>Características</summary><div class="acc__body"><p>${p.colors.length ? `Colores: ${esc(p.colors.join(', '))}.` : ''}</p><p>${p.sizes.length ? `${esc(p.sizeType)}: ${esc(p.sizes.join(', '))}.` : ''}</p><p><span class="marker-inline">[MATERIAL Y CUIDADOS — pendiente]</span></p></div></details>
            <details><summary>Envío y devoluciones</summary><div class="acc__body"><p>${esc(DATA.policies.text)} ${provBadge(DATA.policies.prov)}</p><p>Costos por zona: <span class="marker-inline">[DESDE ODOO]</span></p></div></details>
          </div>
          ${p.url ? `<p class="field__hint">Ver en la tienda actual: <a href="${p.url}" target="_blank" rel="noopener">bigandtall.com.gt</a></p>` : ''}
        </div>
      </div>`);
    if (buyable) body.insertAdjacentHTML('beforeend', `<div class="stickybar" data-sticky aria-hidden="true"><div class="stickybar__info"><b>${esc(p.name)}</b>${fmtQ(p.price)}</div><button type="button" class="btn btn--dark btn--sm" data-add-sticky tabindex="-1"><span>Agregar</span></button></div>`);

    const qtyIn = $('[data-qty-input]');
    $$('[data-qty]').forEach((b) => b.addEventListener('click', () => { qtyIn.value = Math.max(1, Math.min(10, (+qtyIn.value || 1) + +b.dataset.qty)); }));
    qtyIn.addEventListener('change', () => { qtyIn.value = Math.max(1, Math.min(10, Math.round(+qtyIn.value) || 1)); });
    root.addEventListener('change', (e) => {
      if (e.target.name === 'color') { sel.color = e.target.value; $('[data-color-label]').textContent = sel.color; }
      if (e.target.name === 'size') { sel.size = e.target.value; $('[data-size-label]').textContent = sel.size; $('[data-size-error]').textContent = ''; }
    });
    const add = () => {
      if (p.sizes.length && !sel.size) { $('[data-size-error]').textContent = 'Elige una talla para continuar.'; $('input[name="size"]').focus(); return; }
      addToCart(p.id, sel.color, sel.size, +qtyIn.value || 1);
    };
    const addBtn = $('[data-add]');
    addBtn.addEventListener('click', add);
    const sb = $('[data-add-sticky]');
    if (sb) {
      sb.addEventListener('click', () => { if (p.sizes.length && !sel.size) { addBtn.scrollIntoView({ behavior: 'smooth', block: 'center' }); } add(); });
      const bar = $('[data-sticky]');
      new IntersectionObserver(([en]) => { const on = !en.isIntersecting && en.boundingClientRect.top < 0; bar.classList.toggle('is-on', on); bar.setAttribute('aria-hidden', String(!on)); sb.tabIndex = on ? 0 : -1; body.classList.toggle('has-stickybar', on); }).observe(addBtn);
    }
    const wb = $('[data-wish-btn]');
    if (wb) new MutationObserver(() => { $('[data-wish-text]').textContent = wb.getAttribute('aria-pressed') === 'true' ? 'En favoritos' : 'Guardar en favoritos'; }).observe(wb, { attributes: true, attributeFilter: ['aria-pressed'] });
    $('[data-wa]').addEventListener('click', () => {
      whatsapp(['Hola, Big & Tall. Me interesa este producto:', `• ${p.name}${p.brand ? ' — ' + p.brand : ''}`, sel.color ? `• Color: ${sel.color}` : '', `• Talla: ${sel.size || 'por definir'}`, `• Precio mostrado: ${fmtQ(p.price)}`, `• ${p.url || location.href}`].filter(Boolean).join('\n'));
    });
    // Zoom de la foto (solo con mouse)
    const gal = $('[data-gallery]');
    if (FINE && p.image) {
      const im = $('img', gal);
      gal.addEventListener('mousemove', (e) => { const r = gal.getBoundingClientRect(); im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; });
      gal.addEventListener('click', () => gal.classList.toggle('is-zoom'));
      gal.addEventListener('mouseleave', () => gal.classList.remove('is-zoom'));
    }
    // Size Finder
    const sfBtn = $('[data-open-sf]');
    if (sfBtn) sfBtn.addEventListener('click', () => openDrawer($('[data-drawer="size"]'), sfBtn));
    sizeFinder(p);
    if (location.hash === '#size-finder' && sfBtn) openDrawer($('[data-drawer="size"]'), sfBtn);
  }

  function sizeFinder(p) {
    const T = DATA.sizeTableDemo;
    $('[data-sf-intro]').innerHTML = `${provBadge(T.prov)} Aún no tenemos las tablas oficiales de ${esc(p.brand || 'esta marca')}. Esta tabla es <b>ficticia</b> y solo muestra cómo funcionará la herramienta. <b>No la uses para comprar.</b>`;
    const table = $('[data-sf-table]');
    const draw = (match) => {
      table.innerHTML = `<table class="sf-table"><caption class="sr-only">Tabla de demostración de pecho por talla</caption><thead><tr><th>Talla</th><th>Pecho desde (cm)</th><th>Pecho hasta (cm)</th></tr></thead><tbody>${T.rows.map((r) => `<tr class="${r[0] === match ? 'is-match' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
    };
    draw();
    const f = $('[data-sf-form]');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = f.chest, err = $('#sf-chest-e'), field = input.closest('.field');
      let v = parseFloat(String(input.value).replace(',', '.'));
      if (!v) { field.classList.add('is-invalid'); err.textContent = 'Escribe tu contorno de pecho.'; input.focus(); return; }
      if (f.unit.value === 'in') v *= 2.54;
      if (v < 60 || v > 220) { field.classList.add('is-invalid'); err.textContent = 'Revisa la medida: parece fuera de rango.'; input.focus(); return; }
      field.classList.remove('is-invalid'); err.textContent = '';
      const row = T.rows.find((r) => v >= r[1] && v < r[2]);
      const out = $('[data-sf-result]');
      if (!row) { out.innerHTML = '<div class="sf-result">Tu medida queda fuera de esta tabla de demostración. Escríbenos y te asesoramos.</div>'; draw(); return; }
      const offered = p.sizes.includes(row[0]);
      out.innerHTML = `<div class="sf-result">${provBadge(T.prov)}<br>Con la tabla de demostración te correspondería <b>${row[0]}</b>. ${offered ? 'Esta prenda se ofrece en esa talla.' : 'Esta prenda no se ofrece en esa talla en la tienda actual.'}</div>`;
      draw(row[0]);
      if (offered) { const r = $(`input[name="size"][value="${row[0]}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
    });
  }

  // Panel lateral
  let drawerOpener = null;
  function openDrawer(dr, opener) { drawerOpener = opener; dr.hidden = false; lockScroll(true); const c = $('[data-drawer-close]', dr); c.focus(); c.onclick = () => closeDrawer(dr); dr.onclick = (e) => { if (e.target === dr) closeDrawer(dr); }; }
  function closeDrawer(dr) { dr.hidden = true; lockScroll(false); if (drawerOpener) drawerOpener.focus(); }

  // ================= CARRITO =================
  function priced() {
    return getCart().map((l) => ({ ...l, p: byId.get(l.id) })).filter((l) => isBuyable(l.p));
  }
  function totals(lines) { return lines.reduce((a, l) => a + l.p.price * l.qty, 0); }
  function cart() {
    const wrap = $('[data-cart-lines]');
    const render = () => {
      const lines = priced();
      $('[data-cart-empty]').hidden = !!lines.length;
      $('[data-cart-summary]').hidden = !lines.length;
      wrap.innerHTML = lines.map((l, i) => `
        <article class="cline" data-line="${i}">
          <img src="${img(l.p, 256)}" alt="" width="88" height="110" loading="lazy">
          <div>
            <div class="cline__top"><div><span class="pcard__brand">${esc(l.p.brand || 'Big & Tall')}</span><h2 class="cline__name"><a href="${pdpUrl(l.p)}">${esc(l.p.name)}</a></h2></div><strong style="font-feature-settings:'tnum';white-space:nowrap">${fmtQ(l.p.price * l.qty)}</strong></div>
            <div class="cline__opts">
              ${l.p.colors.length ? `<label class="sr-only" for="c${i}">Color</label><select class="select" id="c${i}" data-edit="color">${l.p.colors.map((c) => `<option ${c === l.color ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}
              ${l.p.sizes.length ? `<label class="sr-only" for="s${i}">Talla</label><select class="select" id="s${i}" data-edit="size">${l.p.sizes.map((s) => `<option ${s === l.size ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}
            </div>
            <div class="cline__bottom">
              <div class="qty" role="group" aria-label="Cantidad de ${esc(l.p.name)}"><button type="button" aria-label="Menos" data-step="-1">−</button><input type="number" min="1" max="10" value="${l.qty}" aria-label="Cantidad" data-edit="qty"><button type="button" aria-label="Más" data-step="1">+</button></div>
              <span class="pcard__meta">${fmtQ(l.p.price)} c/u</span>
              <button type="button" class="cline__remove" data-remove-line>Quitar</button>
            </div>
          </div>
        </article>`).join('');
      const sub = totals(lines);
      $$('[data-sum-subtotal]').forEach((e) => { e.textContent = fmtQ(sub); });
      $$('[data-sum-total]').forEach((e) => { e.textContent = fmtQ(sub); });
    };
    const mutate = (i, fn) => { const c = priced().map(({ p, ...l }) => l); fn(c, i); const merged = []; c.forEach((l) => { const h = merged.find((m) => m.id === l.id && m.color === l.color && m.size === l.size); if (h) h.qty = Math.min(10, h.qty + l.qty); else merged.push(l); }); setCart(merged); render(); };
    wrap.addEventListener('change', (e) => {
      const line = e.target.closest('[data-line]'); if (!line) return;
      const i = +line.dataset.line, k = e.target.dataset.edit;
      mutate(i, (c) => { if (k === 'qty') c[i].qty = Math.max(1, Math.min(10, Math.round(+e.target.value) || 1)); else c[i][k] = e.target.value; });
    });
    wrap.addEventListener('click', (e) => {
      const line = e.target.closest('[data-line]'); if (!line) return;
      const i = +line.dataset.line;
      if (e.target.closest('[data-step]')) mutate(i, (c) => { c[i].qty = Math.max(1, Math.min(10, c[i].qty + +e.target.closest('[data-step]').dataset.step)); });
      if (e.target.closest('[data-remove-line]')) { const name = priced()[i].p.name; mutate(i, (c) => c.splice(i, 1)); toast(`Quitado: ${name}.`); }
    });
    $('[data-cart-wa]').addEventListener('click', () => {
      const lines = priced();
      whatsapp(['Hola, Big & Tall. Quiero hacer este pedido:', ...lines.map((l) => `• ${l.qty} × ${l.p.name}${l.p.brand ? ' (' + l.p.brand + ')' : ''} · ${l.color || ''} · ${l.size || ''} · ${fmtQ(l.p.price)}`), `Total estimado: ${fmtQ(totals(lines))}`].join('\n'));
    });
    render();
  }

  // ================= CHECKOUT =================
  function nitValid(raw) {
    const v = String(raw || '').toUpperCase().replace(/[\s-]/g, '');
    if (v === 'CF') return true;
    if (!/^\d{1,12}[\dK]$/.test(v)) return false;
    const num = v.slice(0, -1), check = v.slice(-1);
    let sum = 0;
    for (let i = 0; i < num.length; i++) sum += +num[num.length - 1 - i] * (i + 2);
    const r = (11 - (sum % 11)) % 11;
    return check === (r === 10 ? 'K' : String(r));
  }
  function checkout() {
    const f = $('[data-co-form]');
    const lines = priced();
    $('[data-co-items]').innerHTML = lines.length
      ? lines.map((l) => `<div class="summary__item"><img src="${img(l.p, 128)}" alt="" width="52" height="65"><span>${esc(l.p.name)}<br><small style="color:var(--grey-ink)">${esc([l.color, l.size].filter(Boolean).join(' · '))} · ${l.qty} u.</small></span><span>${fmtQ(l.p.price * l.qty)}</span></div>`).join('')
      : '<p class="summary__note">Tu bolsa está vacía. <a href="catalogo.html?g=men">Agrega prendas</a> para continuar.</p>';
    const sub = totals(lines);
    $$('[data-sum-subtotal]').forEach((e) => { e.textContent = fmtQ(sub); });
    $$('[data-sum-total]').forEach((e) => { e.textContent = fmtQ(sub); });
    const dept = $('#f-dept');
    dept.insertAdjacentHTML('beforeend', DATA.departamentos.map((x) => `<option>${esc(x)}</option>`).join(''));
    f.addEventListener('change', (e) => {
      if (e.target.name === 'mode') $('[data-account-box]').hidden = e.target.value !== 'account';
      if (e.target.name === 'delivery') {
        const home = e.target.value === 'home';
        $('[data-address]').hidden = !home;
        ['address', 'dept', 'muni'].forEach((n) => { f[n].required = home; });
      }
    });
    const rules = {
      first: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
      last: (v) => v.trim().length >= 2 || 'Escribe tu apellido.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Escribe un correo válido.',
      phone: (v) => /^\d{8}$/.test(v.replace(/[\s-]/g, '')) || 'El teléfono debe tener 8 dígitos.',
      address: (v) => !f.address.required || v.trim().length >= 6 || 'Escribe la dirección completa.',
      dept: (v) => !f.dept.required || !!v || 'Elige un departamento.',
      muni: (v) => !f.muni.required || v.trim().length >= 2 || 'Escribe el municipio.',
      nit: (v) => nitValid(v) || 'Escribe CF o un NIT válido (revisa el dígito verificador).',
      bname: (v) => v.trim().length >= 2 || 'Escribe el nombre para la factura.',
    };
    const check = (name) => {
      const el = f[name], res = rules[name](el.value), field = el.closest('.field'), err = $('#e-' + name);
      const ok = res === true;
      field.classList.toggle('is-invalid', !ok);
      el.setAttribute('aria-invalid', String(!ok));
      err.textContent = ok ? '' : res;
      return ok;
    };
    Object.keys(rules).forEach((n) => f[n].addEventListener('blur', () => { if (f[n].value) check(n); }));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((n) => !check(n));
      const termsOk = f.terms.checked;
      $('[data-terms-error]').textContent = termsOk ? '' : 'Debes aceptar los términos para continuar.';
      if (bad.length || !termsOk) { (bad.length ? f[bad[0]] : f.terms).focus(); toast('Revisa los campos marcados.'); return; }
      if (!lines.length) { toast('Tu bolsa está vacía.'); return; }
      const data = new FormData(f);
      const delivery = { home: 'Envío a domicilio', 'pickup-gt': 'Recoger en Ciudad de Guatemala', 'pickup-chq': 'Recoger en Chiquimula' }[data.get('delivery')];
      openModal('Formulario completo',
        `<p>Todo está correcto. <b>No se envió ningún pedido.</b></p>
         <p>En el sitio conectado, al confirmar: el servidor valida estos datos, crea el cliente y el pedido en Odoo, recalcula precios, promociones, impuestos y existencias, y te lleva a la página de pago con los métodos que Big &amp; Tall tenga configurados.</p>
         <pre>${esc(`${data.get('first')} ${data.get('last')} · ${data.get('email')} · +502 ${data.get('phone')}\n${delivery}${data.get('delivery') === 'home' ? `\n${data.get('address')}, ${data.get('muni')}, ${data.get('dept')}` : ''}\nFactura: ${String(data.get('nit')).toUpperCase()} · ${data.get('bname')}\n${lines.length} ${lines.length === 1 ? 'línea' : 'líneas'} · Total estimado ${fmtQ(sub)}`)}</pre>`,
        []);
    });
  }

  // ---------- Arranque por página ----------
  updateCounts();
  if (PAGE === 'product') safe(product);
  safe(renderLists);
  if (PAGE === 'home') safe(home);
  if (PAGE === 'catalog') safe(catalog);
  if (PAGE === 'cart') safe(cart);
  if (PAGE === 'checkout') safe(checkout);
  safe(() => observeReveals());
  window.addEventListener('storage', () => { updateCounts(); });
})();
