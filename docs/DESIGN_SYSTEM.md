# DESIGN_SYSTEM.md — BIG & TALL
**Versión:** v2 · **Fecha:** 29/11/2026 · **Estado:** propuesta, pendiente de aprobación visual
**Muestras vivas:** `propuesta-visual/direccion-de-arte.html` (dirección) y `prototipo/` (Home, catálogo, producto, carrito, checkout)

---

## 1. Dirección de arte: "Las dos medidas"

**La idea en una frase.** El nombre de la marca ya es un sistema de diseño: **BIG es el eje horizontal, TALL es el eje vertical.** Toda la experiencia se construye con dos líneas finas que se cruzan, se abren y enmarcan la moda, como el trazo de un sastre.

**Por qué funciona para esta marca y no para otra.** Si se tapa el logo, la cruz de ejes que abre el marco, la escala 1XL–6XL en el borde y el "&" en cursiva solo tienen sentido en *Big & Tall*. Convierte la talla —lo que hoy la marca explica como limitación— en una firma de lujo: medida, precisión, sastrería.

**Concepto rector del brief:** *Luxury Fashion Experience* · *BEYOND SIZE. BEYOND STYLE.*

**Tono (3 palabras):** sereno · preciso · seguro.

### Lo que NO haremos
- Lenguaje visual de "tienda de tallas grandes" (cintas de oferta, rojos de descuento, íconos de ropa).
- Colores fuera de la paleta del brief; degradados de moda, vidrio esmerilado, neón, partículas.
- Rebotes, marquesinas rápidas, cursor personalizado, efectos 3D.
- Fotos de banco que aparenten ser de la marca o imágenes generadas que simulen modelos reales de Big & Tall.

---

## 2. Color

Paleta del brief, con un solo tono de apoyo derivado (por accesibilidad).

| Token | HEX | Papel | Contraste comprobado |
|---|---|---|---|
| `--ink` | `#080808` | Fondo de campañas, hero, footer; texto sobre claro | Blanco sobre ink: 20.0 : 1 |
| `--ink-2` | `#141414` | Superficies oscuras: mega menú, tarjetas en zonas oscuras | Blanco sobre ink-2: 18.4 : 1 |
| `--paper` | `#FFFFFF` | Fondo de catálogo y ficha de producto; botón principal sobre oscuro | Ink sobre blanco: 20.0 : 1 |
| `--grey` | `#A0A0A0` | Texto secundario **solo sobre oscuro**, líneas de escala | Sobre ink: 7.7 : 1 ✅ · Sobre blanco: 2.6 : 1 ❌ (no usar como texto en claro) |
| `--mist` | `#E8E8E8` | Fondos de sección clara, bordes, fondo de foto de producto | Ink sobre mist: 16.4 : 1 |
| `--grey-ink` *(derivado)* | `#5E5E5E` | Texto secundario **sobre claro** (marca, precio anterior, ayudas) | Sobre blanco: 6.5 : 1 ✅ · Sobre mist: 5.3 : 1 ✅ |
| `--line-dark` | `rgba(255,255,255,.18)` | Líneas finas sobre oscuro | Decorativo |
| `--line-light` | `rgba(8,8,8,.14)` | Líneas finas sobre claro | Decorativo |
| `--error` | `#B42318` | Solo mensajes de error en formularios | Sobre blanco: 6.6 : 1 |

**Botón principal (`--cta`):** sobre oscuro, blanco con letra `#080808`; sobre claro, `#080808` con letra blanca. Hover: el relleno se invierte con un barrido de abajo hacia arriba (no cambia de tono, así nunca pierde contraste). Presionado: escala 0.98.

**Ritmo de fondos:** campañas y momentos de marca en oscuro (hero, campaña editorial, historia, footer); producto en claro (catálogo, ficha, carrito, checkout) para que la prenda se lea con su color real.

**Proporción:** 60 % oscuro/claro según la página, 35 % el opuesto, 5 % grises. Sin color de acento.

> **Por validar:** el logo vigente es azul marino con amarillo. La paleta del brief lo deja fuera. Ver §8.

---

## 3. Tipografía

| Rol | Familia | Pesos | Uso |
|---|---|---|---|
| Titulares editoriales | **Bodoni Moda** (Google Fonts, variable con tamaño óptico) | 400, 500 · cursiva 400 | Hero, títulos de sección, nombre de colección, el "&" de la marca |
| Navegación, botones, etiquetas | **Inter** | 500, 600 | Mayúsculas con espaciado amplio (0.16–0.2 em) |
| Texto y precios | **Inter** | 400, 500 | Descripciones; precios con números tabulares (`tnum`) |

**Por qué Bodoni Moda:** alto contraste, aire de revista de moda, y su tamaño óptico mantiene los trazos finos legibles en grande y en pequeño. **Por qué Inter:** legibilidad máxima en móvil, números tabulares para precios y tallas, todos los caracteres del español.

### Escala (móvil → escritorio)

| Token | Tamaño | Interlineado | Espaciado |
|---|---|---|---|
| `--fs-display` | `clamp(3rem, 9.5vw, 8.5rem)` | 0.92 | −0.02em |
| `--fs-h1` | `clamp(2.25rem, 6vw, 5rem)` | 1.0 | −0.015em |
| `--fs-h2` | `clamp(1.75rem, 4vw, 3.25rem)` | 1.05 | −0.01em |
| `--fs-h3` | `clamp(1.25rem, 2vw, 1.5rem)` | 1.2 | 0 |
| `--fs-body` | `clamp(1rem, 1.05vw, 1.0625rem)` | 1.6 | 0 |
| `--fs-small` | `0.875rem` | 1.5 | 0 |
| `--fs-label` | `0.75rem` | 1.2 | 0.18em, mayúsculas |
| `--fs-price` | `1rem` / `1.25rem` en ficha | 1.2 | `tnum` |

**Regla de la cursiva de acento:** una palabra en Bodoni cursiva solo en el hero ("*style.*") y, como máximo, en un título más del sitio. El "&" de la marca siempre va en cursiva.

**Precios:** formato de Odoo `550.00 Q` (símbolo después). Se respeta tal cual para no confundir al cliente.

---

## 4. Elementos gráficos propios

| # | Elemento | De dónde sale | Dónde aparece | Comportamiento (siempre el mismo) |
|---|---|---|---|---|
| 1 | **Los dos ejes** — una línea horizontal y una vertical de 1 px | El nombre: BIG (ancho) & TALL (alto) | Firma del hero; divisor entre SHOP MEN \| SHOP WOMEN; separadores de sección; mega menú | Se dibujan desde su centro hacia los extremos |
| 2 | **La escala** — marcas finas con 1XL · 2XL · 3XL · 4XL · 5XL · 6XL | El rango real de tallas del catálogo (filtro "Talla" de Odoo) | Borde del hero, Size Finder, guía de tallas | Aparece de abajo hacia arriba, marca por marca |
| 3 | **El "&" en cursiva** | El "&" destacado del logo B&T vigente | Logotipo provisional, separador de marcas, favicon provisional, sello del footer | Quieto; es firma tipográfica |
| 4 | **El marco** — paspartú de 1 px separado de la foto | La idea de "medida" y la fotografía editorial | Fotos editoriales, mega menú, campañas | Se abre del centro hacia afuera (primero ancho, luego alto) |

---

## 5. Forma, espacio y retícula

- **Radios:** `0` en todo (botones, tarjetas, campos). La precisión de la sastrería pide esquinas rectas. Única excepción: muestras de color (círculos).
- **Bordes:** 1 px; nunca más gruesos.
- **Sombras:** ninguna. La profundidad la dan la luz de la foto y el contraste de fondos.
- **Retícula:** 4 columnas en móvil, 12 en escritorio. `--gutter: clamp(16px, 4vw, 48px)`. Contenido máximo `--maxw: 1680px`.
- **Espacio vertical entre secciones:** `--section-y: clamp(80px, 12vw, 200px)`. Lujo = aire.
- **Áreas táctiles:** mínimo 44 × 44 px.

---

## 6. Movimiento

**Se siente:** sereno, preciso, cinematográfico. Base "lujosa/editorial" con un rasgo "técnico" (líneas que se dibujan).

| Token CSS | Valor | Pareja GSAP (`M`) |
|---|---|---|
| `--ease` | `cubic-bezier(.25,1,.5,1)` | `M.ease = 'power3.out'` |
| `--ease-io` | `cubic-bezier(.76,0,.24,1)` | `M.easeIO = 'power3.inOut'` |
| `--ease-pop` | `var(--ease)` (sin rebote) | `M.pop = 'power3.out'` |
| `--dur` | `1.4s` | `M.dur = 1.4` |
| `--dist` | `24px` | `M.dist = 24` |
| `--t-hover` | `.5s` | — |
| Escalonado | — | `M.stagger = 0.14` |
| Inercia de scroll (Lenis) | — | `M.lerp = 0.075` (solo escritorio; en móvil, scroll nativo) |

### Firma: "El trazo de medida" (≈ 2.8 s, se salta con un toque)
```
0.00 s  Pantalla negra. Una línea horizontal se dibuja desde el centro hasta los bordes   (BIG)
0.45 s  Una línea vertical cruza de arriba abajo                                          (TALL)
1.05 s  Desde el cruce se abre el marco: primero a lo ancho, luego a lo alto;
        la imagen de campaña aparece y baja de escala lentamente
1.55 s  La escala 1XL–6XL se enciende en el borde
1.70 s  El titular "Beyond size. / Beyond style." sube por líneas
2.10 s  La línea horizontal se posa sobre los botones y la vertical se vuelve
        el divisor entre SHOP MEN | SHOP WOMEN  ← la firma termina en la acción
2.30 s  Aparecen la navegación y el logotipo
```
**Rima:** los ejes reaparecen como divisores de sección (se dibujan al entrar), en el mega menú (línea bajo la categoría activa) y en el footer (cruz que enmarca el logotipo).

### Coreografía (Home)
| # | Sección | Intensidad | Gesto protagonista |
|---|---|---|---|
| 1 | Hero | 3 | Firma + titular por líneas |
| 2 | Shop Men / Shop Women | 2 | El marco se abre sobre cada foto |
| 3 | New Arrivals | 1 | Tarjetas en cascada lenta |
| 4 | Best Sellers | 1 | Revelado discreto |
| 5 | Featured Brands | 1 | Nombres de marca que aparecen separados por el "&" |
| 6 | Editorial Campaign | 3 | Foto a sangre que baja de escala con el scroll |
| 7 | Brand Story | 2 | El eje vertical se dibuja junto al texto |
| 8 | Visit Our Stores | 1 | — |
| 9 | Newsletter | 1 | — |
| 10 | Footer | 2 | Los ejes enmarcan el logotipo |

### Microinteracciones
- **Tarjeta de producto:** la foto cambia a la alternativa con fundido de 0.5 s; aparece la fila de tallas para agregar rápido.
- **Botón:** relleno que sube; flecha que avanza 4 px.
- **Mega menú:** se despliega con cortina de arriba abajo (0.6 s); la columna activa se subraya con el eje horizontal.

### Reglas no negociables
- Nada oculto si falla JavaScript; con "Reducir movimiento" todo aparece sin desplazamientos.
- Precios, formularios, filtros y checkout: sin animación mientras se leen o llenan.
- El video del hero arranca después de la firma, solo si el dispositivo lo permite (no con ahorro de datos).

---

## 7. Componentes base (inventario)

| Componente | Variantes | Estados |
|---|---|---|
| Button | Primary (claro/oscuro), Ghost, Link con flecha | hover, focus visible, active, disabled, loading |
| Header | Transparente sobre hero → sólido al bajar | mega menú abierto, móvil abierto |
| MegaMenu | Men, Women | teclado: flechas, Esc, Tab |
| ProductCard | Estándar, Editorial (grande) | hover alt, quick add, agotado, demo |
| Swatch / SizePill | Color, Talla | seleccionado, no disponible, foco |
| PriceTag | Normal, con descuento real | — |
| Badge | "Nuevo", "Demostración" | — |
| Drawer | Carrito, filtros móvil | — |
| Field | Texto, select, radio, checkbox | error, ayuda, foco |
| Toast | Éxito, error | — |
| Axis / Scale / Frame | Elementos de marca | dibujo con scroll |

---

## 8. Por validar con el cliente

1. **Paleta del brief vs. identidad vigente** (azul marino + amarillo del logo B&T). Esta propuesta sigue el brief. Alternativa: conservar el amarillo del "&" como único acento.
2. **Logotipo:** no existe vector público. Se usa un **logotipo tipográfico provisional** "BIG *&* TALL" en Bodoni Moda, marcado como provisional. No reemplaza a la marca registrada; se cambia en cuanto llegue el vector oficial.
3. **Tono de apoyo `#5E5E5E`** derivado de la paleta para que el texto gris sea legible sobre blanco.
4. **Titular del hero** "Beyond size. Beyond style." en inglés (frase del brief). Opción en español a decidir.
5. **Navegación en inglés** (MEN, WOMEN, NEW ARRIVALS, BRANDS) como pide el brief, con el resto del sitio en español.


---

## 9. v2 — Ampliaciones del sistema

### 9.1 Profundidad sin recargar
| Recurso | Dónde | Límite |
|---|---|---|
| Parallax interno de foto (la imagen se mueve 6–8 % dentro de su marco) | Campañas, Shop Men/Women | Solo escritorio; en móvil, quieta |
| Capas de luz en el hero (luz de estudio que deriva lento) | Hero sin video | Se apaga con "reducir movimiento" |
| Foto que baja de escala al entrar (1.08 → 1) | Bloques editoriales | Una vez por sección |
| Tarjeta: segunda imagen o acercamiento al pasar el mouse | Catálogo | Nunca en táctil |
| Mega menú con cortina de arriba abajo | Header | 0.6 s |
**Regla de dosis:** máximo un gesto protagonista por sección y dos secciones intensas por página.

### 9.2 Tarjeta de producto premium
Foto 4:5 sobre gris claro · marca en etiqueta · nombre en Bodoni · precio en números tabulares (precio anterior solo si Odoo trae un descuento real) · colores reales como texto · tallas en fila de "agregar rápido" · corazón de favoritos · sello de procedencia en revisión ("Verificado 29/11" / "Demostración") · disponibilidad solo si viene de Odoo.

### 9.3 Componentes nuevos
Personal Shopper (4 pasos), Size Finder (panel lateral), bloque de stock por sucursal, buscador con sugerencias, panel de filtros (lateral en escritorio, hoja inferior en móvil), cajón del carrito, pasos del checkout, sello de procedencia (`verified`/`pending`/`demo`), marcador de pendiente.

### 9.4 Móvil al mismo nivel que escritorio
- La firma del hero corre igual en 375 px (cruce centrado, botones a todo el ancho).
- Filtros en hoja inferior con botón fijo "Ver N productos".
- Ficha de producto con barra fija inferior "Agregar a la bolsa" cuando el botón principal sale de pantalla.
- Checkout en una columna, teclado numérico para teléfono y NIT.

### 9.5 Guion de producción audiovisual (para cotizar con el cliente)
| Pieza | Especificación |
|---|---|
| Video hero | 3–4 tomas de 3–4 s: hombre y mujer de tallas grandes con prendas del catálogo real; luz de estudio lateral, fondo oscuro; movimiento lento de cámara; sin texto quemado. Entrega 4K, se comprime a 1080p/720p |
| Retratos editoriales | 6 hombre + 6 mujer, 4:5 vertical, fondo negro y gris claro |
| Producto | Fondo gris claro uniforme (#E8E8E8), 4:5, frente/espalda/detalle, por variante de color |
| Tiendas | Fachada e interior de Guatemala y Chiquimula |
| Derechos | Cesión de uso web y redes por escrito; modelos con autorización firmada |
