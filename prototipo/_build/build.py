# Genera las páginas del prototipo con el mismo header, menú y pie.
# Uso:  python -I prototipo/_build/build.py
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
V = "20261129k"
SITE = "https://www.bigandtall.com.gt"

HEART = '<svg class="icon-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>'

def head(title, desc):
    return f'''<!doctype html>
<html lang="es" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#080808">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23080808'/%3E%3Ctext x='32' y='46' font-family='Georgia,serif' font-style='italic' font-size='44' fill='%23fff' text-anchor='middle'%3E%26%3C/text%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="{SITE}">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..500&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="assets/css/site.css?v={V}">
  <link rel="stylesheet" href="assets/css/components.css?v={V}">
  <script>document.documentElement.className=document.documentElement.className.replace('no-js','js');</script>
</head>'''

def mega_men():
    cats = [("Camisas","Manga larga · Manga corta"),("Playeras y Polos","Cuello redondo · Polos"),("Pantalones","De lona · Joggers"),("Pantalonetas",""),("Suéteres y Chaquetas",""),("Ropa interior y Accesorios","")]
    li = "".join(f'<li><a href="catalogo.html?g=men&amp;cat={c.replace(" ","+")}">{c}</a>{f"<span>{s}</span>" if s else ""}</li>' for c,s in cats)
    brands = ["Thickems","Van Heusen","Mode XL","Wrangler","Columbia","Nautica"]
    bl = "".join(f'<li><a href="catalogo.html?brand={b.replace(" ","+")}">{b}</a></li>' for b in brands)
    return f'''
    <div class="mega" id="mega-men" data-panel="men" hidden>
      <div class="mega__inner">
        <div class="mega__col"><p class="mega__label">Categorías</p><ul class="mega__list">{li}</ul></div>
        <div class="mega__col"><p class="mega__label">Marcas</p><ul class="mega__list mega__list--brands">{bl}</ul>
          <button type="button" class="link-arrow" data-mega-jump="brands">Ver todas las marcas</button></div>
        <div class="mega__col"><p class="mega__label">Descubrir</p><ul class="mega__list">
          <li><a href="catalogo.html?g=men&amp;sort=new">New Arrivals</a><span>Orden provisional hasta conectar Odoo</span></li>
          <li><a href="index.html#personal-shopper">Personal Shopper</a><span>Encuentra tu prenda en 4 pasos</span></li>
          <li><a href="favoritos.html">Mis favoritos</a></li></ul>
          <p class="mega__sizes" aria-label="Tallas del catálogo">1XL — 6XL · 38 — 62</p></div>
        <figure class="mega__photo frame mega__photo--img"><img src="https://www.bigandtall.com.gt/web/image/product.template/1460/image_1024" width="1024" height="1280" loading="lazy" alt="Modelo con chaqueta verde y jeans"><figcaption>Nueva temporada · Men</figcaption></figure>
      </div>
    </div>'''

def header():
    return f'''
  <a class="skip" href="#contenido">Saltar al contenido</a>
  <header class="nav" data-nav>
    <div class="nav__bar" data-hero-in="nav">
      <button class="nav__burger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu-movil" data-burger><span></span><span></span></button>
      <nav class="nav__primary" aria-label="Principal"><ul>
        <li><button type="button" class="nav__link" aria-expanded="false" aria-controls="mega-men" data-mega="men">Men</button></li>
        <li><button type="button" class="nav__link" aria-expanded="false" aria-controls="mega-women" data-mega="women">Women</button></li>
        <li><a class="nav__link" href="catalogo.html?sort=new">New Arrivals</a></li>
        <li><button type="button" class="nav__link" aria-expanded="false" aria-controls="mega-brands" data-mega="brands">Brands</button></li>
      </ul></nav>
      <a class="logo" href="index.html" aria-label="BIG & TALL, inicio"><span class="logo__word">BIG</span><span class="logo__amp">&amp;</span><span class="logo__word">TALL</span></a>
      <div class="nav__tools">
        <button type="button" class="icon-btn" aria-label="Buscar" aria-expanded="false" aria-controls="buscador" data-search-toggle><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></button>
        <a class="icon-btn icon-btn--hide-sm" href="favoritos.html" aria-label="Favoritos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg><span class="icon-btn__count" data-count="wish" hidden>0</span></a>
        <a class="icon-btn icon-btn--hide-sm" href="{SITE}/web/login" target="_blank" rel="noopener" aria-label="Mi cuenta (portal actual de Odoo, abre otra pestaña)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6"/></svg></a>
        <a class="icon-btn" href="carrito.html" aria-label="Bolsa de compras"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="icon-btn__count" data-count="cart">0</span></a>
      </div>
    </div>
    <div class="search" id="buscador" hidden>
      <form class="search__form" action="catalogo.html" method="get" role="search" data-search-form>
        <label class="sr-only" for="q">Buscar productos</label>
        <input id="q" name="q" type="search" placeholder="Camisas, polos, Thickems, 3XL, azul…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sugerencias" aria-autocomplete="list" data-search-input>
        <button type="submit" class="btn btn--light btn--sm"><span>Buscar</span></button>
      </form>
      <div class="suggest" id="sugerencias" role="listbox" aria-label="Sugerencias" data-suggest hidden></div>
    </div>
    {mega_men()}
    <div class="mega" id="mega-women" data-panel="women" hidden>
      <div class="mega__inner">
        <div class="mega__col mega__col--wide"><p class="mega__label">Women</p>
          <p class="mega__pending"><span class="marker">[CATÁLOGO DE MUJER — POR CONFIRMAR CON BIG &amp; TALL]</span></p>
          <p class="mega__note">La tienda actual no tiene categorías de mujer. Puedes ver cómo se verá la sección con productos de demostración.</p>
          <a class="link-arrow" href="catalogo.html?g=women">Ver Women (demostración)</a></div>
        <figure class="mega__photo frame"><div class="slot slot--dark" role="img" aria-label="Espacio para foto editorial de mujer"><span>Foto editorial · mujer</span><small>Espacio reservado · 4:5</small></div></figure>
      </div>
    </div>
    <div class="mega" id="mega-brands" data-panel="brands" hidden>
      <div class="mega__inner mega__inner--brands"><p class="mega__label">Marcas en el catálogo</p>
        <ul class="brand-cloud" data-brand-cloud></ul>
        <p class="mega__note">Lista leída de los filtros de la tienda actual (29/11/2026). Las marcas con enlace tienen productos en este prototipo.</p></div>
    </div>
  </header>
  <div class="mmenu" id="menu-movil" hidden data-lenis-prevent>
    <div class="mmenu__inner">
      <details class="mmenu__group"><summary>Men</summary><ul>
        <li><a href="catalogo.html?g=men">Todo Men</a></li>
        <li><a href="catalogo.html?g=men&amp;cat=Camisas">Camisas</a></li>
        <li><a href="catalogo.html?g=men&amp;cat=Playeras+y+Polos">Playeras y Polos</a></li>
        <li><a href="catalogo.html?g=men&amp;cat=Pantalones">Pantalones</a></li>
        <li><a href="catalogo.html?g=men&amp;cat=Pantalonetas">Pantalonetas</a></li>
        <li><a href="catalogo.html?g=men&amp;cat=Su%C3%A9teres+y+Chaquetas">Suéteres y Chaquetas</a></li>
        <li><a href="catalogo.html?g=men&amp;cat=Ropa+interior+y+Accesorios">Ropa interior y Accesorios</a></li></ul></details>
      <details class="mmenu__group"><summary>Women</summary><p class="mmenu__pending"><span class="marker">[CATÁLOGO DE MUJER — POR CONFIRMAR]</span></p><ul><li><a href="catalogo.html?g=women">Ver demostración</a></li></ul></details>
      <a class="mmenu__link" href="catalogo.html?sort=new">New Arrivals</a>
      <details class="mmenu__group"><summary>Brands</summary><ul class="mmenu__brands" data-brand-list></ul></details>
      <div class="mmenu__foot">
        <a href="index.html#personal-shopper">Personal Shopper</a>
        <a href="favoritos.html">Favoritos</a>
        <a href="{SITE}/web/login" target="_blank" rel="noopener">Mi cuenta (portal actual)</a>
        <a href="index.html#tiendas">Tiendas · Guatemala y Chiquimula</a>
      </div>
    </div>
  </div>'''

def footer():
    return f'''
  <footer class="footer">
    <div class="wrap">
      <div class="footer__grid">
        <div class="footer__brand">
          <p class="footer__logo"><span>BIG</span><em>&amp;</em><span>TALL</span></p>
          <p>Beyond size. Beyond style. Ropa de 1XL a 6XL en Ciudad de Guatemala y Chiquimula.</p>
          <p><small>Logotipo tipográfico provisional hasta recibir el logo oficial en vector.</small></p>
        </div>
        <div><h4>Comprar</h4><ul>
          <li><a href="catalogo.html?g=men">Men</a></li><li><a href="catalogo.html?g=women">Women (demostración)</a></li>
          <li><a href="catalogo.html?sort=new">New Arrivals</a></li><li><a href="index.html#marcas">Brands</a></li>
          <li><a href="index.html#personal-shopper">Personal Shopper</a></li></ul></div>
        <div><h4>Ayuda</h4><ul>
          <li><a href="carrito.html">Bolsa de compras</a></li><li><a href="favoritos.html">Favoritos</a></li>
          <li><a href="index.html#tiendas">Tiendas y horarios</a></li>
          <li><a href="{SITE}/terms" target="_blank" rel="noopener">Términos (sitio actual)</a></li>
          <li><a href="{SITE}/privacy" target="_blank" rel="noopener">Privacidad (sitio actual)</a></li></ul></div>
        <div><h4>Síguenos</h4><ul>
          <li><a href="https://www.instagram.com/bigandtallgt/" target="_blank" rel="noopener">Instagram</a></li>
          <li><a href="https://www.facebook.com/bigandtallgt" target="_blank" rel="noopener">Facebook</a></li>
          <li><a href="https://www.tiktok.com/@bigandtallgt" target="_blank" rel="noopener">TikTok</a></li></ul></div>
      </div>
      <div class="footer__legal">
        <span>© 2026 Big and Tall S.A. BIG &amp; TALL® es una marca registrada de Big and Tall S.A.</span>
        <span>Prototipo de WebYA · No es el sitio oficial · 29/11/2026</span>
      </div>
    </div>
  </footer>
  <button type="button" class="review-toggle" aria-pressed="true" data-review-toggle>Sellos de datos</button>
  <div class="toast" role="status" aria-live="polite" data-toast hidden></div>
  <div class="modal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal__box">
    <h2 id="modal-title" data-modal-title></h2><div data-modal-body></div>
    <div class="modal__actions" data-modal-actions></div></div></div>'''

def scripts(gsap=True):
    libs = ('''
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js" defer></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/ScrollTrigger.min.js" defer></script>
  <script src="https://cdn.jsdelivr.net/npm/lenis@1.3.11/dist/lenis.min.js" defer></script>''' if gsap else '')
    return f'''{libs}
  <script src="assets/js/data.js?v={V}" defer></script>
  <script src="assets/js/app.js?v={V}" defer></script>
</body>
</html>
'''

def page(name, title, desc, slug, body, gsap=True):
    html = head(title, desc) + f'\n<body data-page="{slug}">' + header() + body + footer() + scripts(gsap)
    (ROOT / name).write_text(html, encoding="utf-8")
    print("ok", name)

BODIES = {}
for f in (ROOT / "_build").glob("body-*.html"):
    BODIES[f.stem[5:]] = f.read_text(encoding="utf-8")

page("index.html", "BIG & TALL — Beyond size. Beyond style.", "Moda de 1XL a 6XL en Guatemala y Chiquimula. Prototipo de WebYA.", "home", BODIES["home"])
page("catalogo.html", "Catálogo — BIG & TALL", "Catálogo de BIG & TALL: camisas, polos, pantalones y más de 1XL a 6XL.", "catalog", BODIES["catalog"], gsap=False)
page("producto.html", "Producto — BIG & TALL", "Ficha de producto de BIG & TALL.", "product", BODIES["product"], gsap=False)
page("carrito.html", "Bolsa de compras — BIG & TALL", "Tu bolsa de compras en BIG & TALL.", "cart", BODIES["cart"], gsap=False)
page("checkout.html", "Checkout — BIG & TALL", "Finaliza tu compra en BIG & TALL.", "checkout", BODIES["checkout"], gsap=False)
page("favoritos.html", "Favoritos — BIG & TALL", "Tus prendas favoritas de BIG & TALL.", "wishlist", BODIES["wishlist"], gsap=False)
