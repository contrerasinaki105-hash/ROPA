# PROJECT_AUDIT.md — BIG & TALL
**Proyecto:** Premium Luxury E-commerce Transformation · WebYA
**Etapa:** 1 — Auditoría
**Fecha de la auditoría:** 29 de noviembre de 2026
**Alcance:** sitio público, señales técnicas públicas de Odoo, catálogo y contenido. Sin acceso al panel de Odoo ni a credenciales.

> **Regla de lectura.** Cada dato lleva una marca:
> - **[VERIFICADO]** observado directamente en una respuesta pública del servidor el 29/11/2026.
> - **[INFERIDO]** deducido de evidencia pública; razonable, pero debe confirmarse.
> - **[PENDIENTE DE ACCESO]** imposible de saber sin el panel de Odoo o sin el cliente.

---

> **v2 · Revisión estratégica (29/11/2026).** Se conserva la auditoría original y se agregan: inventario de datos clasificados (§0.1), conclusiones de compatibilidad Odoo (§0.2), requisitos de Guatemala para vender en línea (§0.3) y autocrítica de la v1 (§0.4).

## 0.1 Inventario de datos clasificados

| Dato | Clase | Fuente / motivo | Fecha |
|---|---|---|---|
| Versión de Odoo `saas~19.3+e`, Odoo Online | **Verificado** | `/web/webclient/version_info`, DNS | 29/11/2026 |
| API JSON-2 activa (pide Bearer) | **Verificado** | Respuesta 401 del servidor | 29/11/2026 |
| 524 productos publicados; 6 categorías (todas de hombre) | **Verificado** | `/shop` | 29/11/2026 |
| 507 productos (todo el catálogo público) con nombre, precio, colores y tallas ofrecidos, imagen | **Verificado (lectura pública)** | Categorías y fichas públicas; guardado en `prototipo/data/_lectura-publica-2026-11-29.json` | 29/11/2026 |
| Marcas (28 etiquetas) | **Verificado** | Filtro "Etiquetas" | 29/11/2026 |
| Sucursales, horarios, teléfonos, WhatsApp | **Verificado** | `/sucursales`, encabezado | 29/11/2026 |
| Existencias por variante | **Pendiente** | Requiere API (la ficha pública muestra 0 en el ejemplo revisado, sin explicar si es real) | — |
| Stock por sucursal | **Pendiente** | Solo se ve una ubicación de recogida | — |
| Descuentos / precio tachado | **Pendiente** | Ningún producto revisado muestra precio tachado | — |
| Métodos de pago y entrega, costos | **Pendiente** | No visibles sin iniciar checkout | — |
| Tablas de medidas | **Pendiente** | No existen en el sitio | — |
| Reseñas | **No existen** | El sitio no tiene reseñas → no se muestran | — |
| Catálogo de mujer | **No existe hoy** → solo **demostración** marcada | — | — |
| Fotos/video de campaña y modelos | **Pendiente** → espacios de **demostración** marcados | — | — |

## 0.2 Compatibilidad: conclusión ejecutiva
- La arquitectura funciona con Odoo 14 a 19+ (dos transportes y detección de campos). Para Big & Tall (Odoo Online 19.3) se usará **JSON-2**.
- **Condición bloqueante:** plan **Custom** de Odoo (la API externa no está en Standard). Sin él: Plan B (rediseño dentro de Odoo Website) o migración a Odoo.sh/servidor propio (decisión del cliente, no recomendada solo por el sitio).
- En Odoo Online **no hay módulos de terceros**: condiciona pagos locales y webhooks a medida.

## 0.3 Lo que exige vender en línea en Guatemala (a confirmar con el contador del cliente)
- **Facturación electrónica FEL (SAT)** con un certificador autorizado. Odoo documenta el módulo oficial `l10n_gt_edi` con **Infile**.
- **Identificación fiscal del comprador:** NIT o "CF" (consumidor final) en el checkout.
- **IVA:** se configura en Odoo; el sitio muestra los precios tal como Odoo los calcula (hoy se publican con formato `550.00 Q`). [PENDIENTE: confirmar si los precios publicados incluyen IVA]
- **Pagos:** proveedor con cuenta de comercio en Guatemala; en Odoo Online, limitado a proveedores oficiales o métodos manuales (transferencia, contra entrega).
- **Entregas:** cobertura por departamento/municipio, costos y tiempos ("2 a 3 días hábiles" publicado hoy), recoger en tienda.
- **Políticas publicadas:** términos, privacidad, envíos, cambios y devoluciones ("30 días" publicado hoy).
Lista completa en CLIENT_INFORMATION_REQUIRED.md.

## 0.4 Autocrítica de la v1 y correcciones
| Punto débil de la v1 | Corrección en la v2 |
|---|---|
| El adaptador asumía una sola versión de Odoo | Dos transportes + `fields_get` + `capabilities()` |
| Los datos de demostración no tenían una regla formal | Clasificación `verified/pending/demo` obligatoria y visible |
| Faltaban funciones de compra (Personal Shopper, stock por sucursal, seguimiento, compra editorial, búsqueda inteligente) | Documentadas en E-COMMERCE_FEATURES.md y prototipadas las que no dependen de Odoo |
| No se trataban pagos/FEL de Guatemala | §0.3 y CLIENT_INFORMATION_REQUIRED.md |
| No había plan de QA ni seguridad de checkout explícito | SECURITY_AND_QA_PLAN.md |
| Solo existía la portada | Prototipo navegable: Home, catálogo, producto, carrito, checkout |

---

## 0. Resumen ejecutivo

1. **El sitio corre en Odoo Online (SaaS), versión `saas~19.3` Enterprise.** [VERIFICADO] Es la versión más reciente del ciclo SaaS de Odoo. No es un servidor propio: lo hospeda Odoo S.A. (`www.bigandtall.com.gt` → CNAME `bigandtall.odoo.com`).
2. **La API moderna de Odoo 19 (JSON-2) está activa** y exige una API key con encabezado `Authorization: Bearer`. [VERIFICADO] Es la vía de integración correcta para el nuevo frontend.
3. **Riesgo n.º 1: el plan de Odoo.** En Odoo Online el acceso a la API externa depende del plan contratado (en la documentación de precios de Odoo se reserva para el plan *Custom*). [PENDIENTE DE ACCESO] Si Big & Tall está en plan *Standard*, la integración headless no es posible sin cambiar de plan. **Es lo primero que hay que confirmar.**
4. **Odoo ya tiene la operación montada:** 524 productos publicados, variantes reales (talla, talla numérica, largo, corte, color), Click & Collect activo, lista de deseos y datos estructurados `ProductGroup`. [VERIFICADO] Se conserva todo; el proyecto cambia la experiencia, no el sistema.
5. **No se encontró catálogo de mujer** en las categorías públicas. [VERIFICADO] El brief pide "Men / Women"; hay que confirmar si existe inventario femenino.
6. **La identidad visual vigente (logo B&T azul marino y amarillo) no coincide con la paleta del brief (negro/blanco/gris).** [VERIFICADO] Es una decisión de marca que el cliente debe aprobar explícitamente.
7. **Problemas actuales de bajo costo y alto impacto:** enlaces rotos, correo de ejemplo en el pie, meta descripción genérica, imagen para compartir de 120 px. Se pueden corregir en Odoo hoy, aunque el nuevo sitio tarde.

---

## 1. Qué encontramos

### 1.1 Archivos del proyecto
La carpeta de trabajo estaba **vacía** al iniciar (29/11/2026). No hay repositorio, código heredado, dependencias ni componentes previos. El "proyecto existente" es la instalación de Odoo del cliente. Todo lo demás se construye desde cero.

### 1.2 Infraestructura y plataforma [VERIFICADO]

| Señal | Valor observado | Fuente |
|---|---|---|
| Plataforma | Odoo (meta `generator="Odoo"`, pie "Con la tecnología de Odoo") | HTML de la portada |
| Versión | `saas~19.3+e` (`server_serie: saas~19.3`, Enterprise) | `/web/webclient/version_info` y `odoo.__session_info__` |
| Hospedaje | Odoo Online: DNS `www.bigandtall.com.gt` → `bigandtall.odoo.com` | Consulta DNS |
| Servidor web | nginx, cookies `session_id` (HttpOnly) y `frontend_lang=es_419` | Encabezados HTTP |
| API JSON-2 | `/json/2/<modelo>/<método>` responde 401: "use an API Key with a Bearer Authorization header" | Prueba sin credenciales |
| API JSON-RPC heredada | `/jsonrpc` responde (servicio `common.version`) | Prueba sin credenciales |
| XML-RPC | `/xmlrpc/2/common` existe (405 a GET) | Prueba sin credenciales |
| Gestor de bases de datos | `/web/database/selector` → 404 (correcto en SaaS) | Prueba |
| Monedas activas | USD, MXN, GTQ (Q, símbolo después del número) | `session_info` |
| Idioma | Español Latinoamérica (`es_419`) | Cookie y `bundle_params` |
| Comportamiento del carrito | `add_to_cart_action: go_to_cart` | `session_info` |

**Qué implica que sea Odoo Online SaaS** [INFERIDO a partir de las políticas públicas de Odoo; confirmar con el cliente]:
- **No se pueden instalar módulos Python propios.** Solo apps oficiales y personalizaciones con Odoo Studio. Por eso la integración debe hacerse desde fuera, por API.
- **Odoo actualiza la versión SaaS automáticamente** (aprox. cada dos meses). El adaptador de integración debe tener pruebas de contrato para detectar cambios.
- **La API externa depende del plan** (ver riesgo R1).

### 1.3 Módulos de Odoo detectados [VERIFICADO por rutas y componentes públicos]

| Módulo / función | Evidencia |
|---|---|
| Website + eCommerce (`website_sale`) | Rutas `/shop`, `/shop/cart`, `/shop/category/...`, `/shop/page/N` |
| Lista de deseos (`website_sale_wishlist`) | `/shop/wishlist`, botón "Agregar a la lista de deseos" |
| Click & Collect (`website_sale_collect`) | Componente `ClickAndCollectAvailability` en la ficha de producto, método de entrega tipo `in_store` |
| Inventario (`stock`) | Datos de existencia en tienda y para envío en la ficha de producto |
| Portal de clientes | `/web/login` ("Inicia sesión") |
| Datos estructurados | `OnlineStore` en todas las páginas; `ProductGroup` con `hasVariant` en ficha de producto |

### 1.4 Catálogo [VERIFICADO]

- **524 productos publicados**, 25 páginas en `/shop`.
- **Categorías públicas (todas de hombre):** Camisas · Playeras y Polos · Pantalones · Pantalonetas · Ropa interior y Accesorios · Suéteres y Chaquetas.
- **Subcategorías vistas en la portada:** Playeras cuello redondo, Polos, Camisas manga larga, Camisas manga corta, Pantalones de lona, Joggers.
- **Filtros (atributos):** Color · Talla (1XL a 6XL) · Talla numérica (38 a 62) · Largo (28, 29, 30, 32) · Corte (Regular, Semi-Ajustado, Amplio) · Etiquetas (usadas como marcas) · Rango de precio.
- **Marcas en "Etiquetas":** All In Motion, Arizona, Athletic Works, BRANIGANS, Chaps, Columbia, Deluxe Leisure, Dockers, George, Goodfellow, Izod, Jockey, Lee, Levi's, Magnus, Mode XL, Mutual Weave, Nautica, Original Use, Planet B, Shaquille O'Neal, St. John's Bay, Stylus, THICKEMS, US Polo Assn, Van Heusen, Wrangler, Xersion. En los nombres de producto del sitemap aparecen además otras (p. ej. Tommy Hilfiger, Nike, Fruit of the Loom). **El brief menciona 6 marcas; el catálogo real tiene más de 28.**
- **Ordenar por:** Destacado, Novedades, Nombre, Precio ascendente y descendente.
- **Formato de precio:** `400.00 Q`. Ejemplos leídos el 29/11/2026: Chaleco Acolchado Mode XL 550.00 Q; Suéter Zipper 1/4 Columbia 695.00 Q; Polo Thickems 450.00 Q.
- **Variantes reales:** cada producto es `product.template` con variantes `product.product` (las imágenes salen de `/web/image/product.product/<id>/...`). La ficha muestra selector de talla (p. ej. hasta 5XL) y color.
- **Existencias:** la ficha de producto expone existencia para recoger en tienda y para envío (en el ejemplo revisado, 0 en ambas). Hay productos que solo muestran "lista de deseos" y no "agregar al carrito" — probablemente sin existencia. [INFERIDO]
- **No hay comparador** de productos.

### 1.5 Contenido y contacto [VERIFICADO]

| Dato | Valor publicado |
|---|---|
| Teléfono / WhatsApp principal | +502 4134-7084 · `wa.me/50241347084` ("Habla con un asesor") |
| Sucursal Ciudad de Guatemala | 10 avenida 37-30 zona 11, Colonia Las Charcas, Edificio Santa María de las Charcas, primer nivel, local #2 · 9:00–17:00 h, lunes a domingo · Parqueo gratis |
| Sucursal Chiquimula | Plaza Los Girasoles (donde está CEMACO), local #7, Calzada Héctor Augusto Bracamonte, zona 2 · 9:00–21:00 h, lunes a domingo · Parqueo gratis · +502 5215-3029 |
| Correo visible | admin@bigandtall.com.gt (pero el enlace apunta a un correo de ejemplo, ver problemas) |
| Redes | Facebook `/bigandtallgt` · Instagram `/bigandtallgt` · TikTok `@bigandtallgt` |
| Políticas visibles | "Garantía de devolución de 30 días. Envío: de 2 a 3 días hábiles" (ficha de producto) · páginas `/terms` y `/privacy` |
| Razón social | Big and Tall S.A. · "BIG & TALL® es una marca registrada" |

**Nota:** el brief enlaza Facebook por ID numérico (`/297917474246083/`); el sitio usa `/bigandtallgt`. Se usará el enlace del sitio, pendiente de confirmar que es la misma página. El brief no menciona TikTok; el sitio sí.

### 1.6 Diseño existente [VERIFICADO]

- **Logo vigente:** monograma circular "B&T": círculo azul marino (≈ #051D3E), letras blancas, "&" y anillo en amarillo. Solo está disponible como imagen WebP de **120 × 120 px**. No hay versión vectorial pública ni logotipo horizontal "BIG & TALL".
- **Estructura:** tema estándar de Odoo Website con encabezado estándar, hero "Ropa en Tallas grandes", rejilla de 6 categorías, bloque "Sobre nosotros".
- **Imágenes:** fotos de producto planas (sobre madera, pizarra), sin fotografía editorial ni modelos. La página de sucursales usa una imagen con nombre de archivo de imagen generada por IA.
- **Tono actual:** tienda funcional de "tallas grandes". Exactamente lo que el brief pide superar.

### 1.7 Redes sociales
Instagram, Facebook y TikTok **requieren sesión para revisarse a fondo**; no se auditó su contenido publicación por publicación. [PENDIENTE DE ACCESO] Se pide al cliente: acceso o exportación de sus mejores fotos y videos originales (no reenviados por WhatsApp) y confirmación de qué material está autorizado (fotos propias vs. fotos de las marcas).

---

## 2. Problemas detectados

| # | Problema | Gravedad | Corrección | Dónde |
|---|---|---|---|---|
| P1 | El enlace de correo del pie apunta a `info@yourcompany.example.com` (texto visible: admin@bigandtall.com.gt) | Alta | Corregir el enlace en el editor del pie | Odoo, hoy |
| P2 | `/contactus` (enlazado en el pie) y `/aboutus` dan **404** | Alta | Crear o quitar las páginas | Odoo, hoy |
| P3 | Meta descripción genérica: "Esta es la página principal del sitio web" | Alta (SEO) | Escribir descripciones por página | Odoo, hoy |
| P4 | Imagen para compartir (`og:image`) = logo de 120 px | Media | Imagen de 1200 × 630 | Odoo, hoy |
| P5 | Títulos en inglés: "Home \| Bigandtall", "Products \| Bigandtall"; nombre de sitio "Bigandtall" sin espacios | Media | Renombrar sitio y páginas | Odoo, hoy |
| P6 | Productos duplicados como plantillas distintas (p. ej. "Sudadero Ligero Logo Thickems" aparece 3 veces con precios 245, 245 y 400 Q; una con el código "102900CA" en el nombre) | Alta (datos) | Unificar en una plantilla con variantes o diferenciar nombres | Odoo, con el cliente |
| P7 | Marcas modeladas como "Etiquetas" sin página propia por marca | Media | Definir modelo de marca (ver plan Odoo) | Arquitectura |
| P8 | Sitemap sin URLs de categoría; casi sin `lastmod` | Media (SEO) | El nuevo sitio genera su propio sitemap | Nuevo sitio |
| P9 | Imágenes de categorías y sucursales sin texto alternativo | Media (accesibilidad) | `alt` descriptivo | Odoo / nuevo sitio |
| P10 | Teléfono en dos formatos y el mapa de Chiquimula enlaza primero al de Guatemala | Baja | Corregir enlace | Odoo, hoy |
| P11 | La dirección configurada para "recoger en tienda" (Click & Collect) **no coincide** con la dirección pública de la sucursal de Guatemala y parece un domicilio particular | **Alta (privacidad)** | Revisar el almacén/ubicación de recogida | Odoo, con el cliente |
| P12 | Solo se ve una ubicación de recogida (Guatemala); Chiquimula no aparece como punto de recogida | Media | Confirmar si es intencional | Cliente |
| P13 | Fotografía de producto plana y heterogénea; sin campaña ni modelos | Alta (marca) | Sesión de fotos/video (ver pendientes) | Cliente |
| P14 | Texto "Cargando… 524 resultado(s)" en el HTML inicial; navegación duplicada escritorio/móvil | Baja | Lo resuelve el nuevo frontend | Nuevo sitio |

**Recomendación inmediata:** P1, P2, P3, P5, P10 y P11 se corrigen en menos de una hora dentro de Odoo y mejoran el sitio actual mientras se construye el nuevo. Conviene ofrecerlo al cliente como "quick wins".

---

## 3. Qué debemos conservar

- **Odoo como sistema central**: productos, variantes, precios, listas de precios, existencias, almacenes, pedidos, clientes, facturación, métodos de entrega y pago.
- **Las URLs de producto actuales** (`/shop/<slug>-<id>`) o, si cambian, **redirecciones 301 una a una** para no perder posicionamiento.
- **El modelo de variantes** (talla, talla numérica, largo, corte, color): ya es rico y sirve para filtros y para el Size Finder.
- **Click & Collect** como método de entrega.
- **La lista de deseos** y las cuentas de clientes existentes (portal de Odoo).
- **Datos estructurados `ProductGroup`/`Product`**: el nuevo sitio debe igualarlos o mejorarlos.
- **El número de WhatsApp y los datos de sucursales** publicados.
- **La marca registrada BIG & TALL®.**

## 4. Qué debemos mejorar

- **Experiencia y marca:** de "tienda de tallas grandes" a **marca de moda**. Fotografía editorial, tipografía de alto contraste, ritmo cinematográfico.
- **Navegación:** hoy solo hay "Catálogo" y "Tiendas". Falta mega menú, marcas, novedades y colecciones.
- **Descubrimiento:** búsqueda con sugerencias, filtros claros en móvil, quick view, recientemente vistos.
- **Ficha de producto:** guía de tallas por marca, disponibilidad por sucursal, consulta por WhatsApp con contexto del producto.
- **SEO técnico:** metadatos por página, Open Graph, sitemap completo con categorías y marcas, canonical.
- **Calidad de datos en Odoo:** duplicados, nombres con códigos, marcas como etiquetas.
- **Rendimiento móvil:** imágenes responsivas en formatos modernos y carga diferida (Odoo ya ofrece `image_128` a `image_1920`, que se aprovecharán).

---

## 5. Cómo se integrará Odoo (resumen; detalle en ODOO_INTEGRATION_PLAN.md)

```
Navegador ──> Next.js (frontend + BFF en servidor) ──> Odoo Online saas~19.3 (JSON-2 API, API key)
                 │                                         ▲
                 └── caché de catálogo (minutos) ──────────┘  Odoo sigue siendo la única fuente de verdad
```

- **Lectura** (catálogo, variantes, precios, existencias): JSON-2 API desde el servidor, con caché corta e invalidación.
- **Escritura** (carrito → pedido, clientes): el servidor crea el pedido (`sale.order`) en Odoo y **revalida precio, existencia e impuestos** contra Odoo antes de confirmar.
- **Pago:** se usarán **los proveedores de pago ya configurados en Odoo** (por confirmar). La estrategia recomendada es que el cliente pague en la página de pago del portal de Odoo vinculada al pedido; no se integra ninguna pasarela ficticia.
- **Credenciales:** solo en variables de entorno del servidor. Nunca en el navegador.
- **Sin base comercial paralela:** el frontend no guarda productos, precios ni existencias propias; solo caché temporal.

**Plan B si el plan de Odoo no incluye API:** (1) subir a plan Custom; o (2) rediseñar dentro de Odoo Website con su editor y bloques de código (menos libertad, sin headless). Se documenta la comparación en PROJECT_ARCHITECTURE.md.

---

## 6. Información pendiente del cliente

### Crítica (bloquea la integración)
1. **Plan de suscripción de Odoo** (Standard o Custom) y número de usuarios.
2. **Usuario técnico de integración** con permisos mínimos y una **API key** (la genera el cliente; nunca se envía por chat o correo: se carga directo en el entorno del servidor).
3. **Proveedores de pago activos en Odoo** y si se pueden usar desde el portal (tarjeta, transferencia, contra entrega, etc.).
4. **Métodos de entrega y costos** configurados (envío nacional, recoger en tienda, por departamento).
5. **Cómo está organizado el inventario:** cuántos almacenes y ubicaciones, si Chiquimula tiene inventario propio.
6. **¿Existe catálogo de mujer?** Si existe, en qué categorías y con qué marcas.

### Importante (bloquea contenido y diseño final)
7. **Logo en vector** (SVG/AI/PDF) y manual de marca, si existe.
8. **Decisión de marca:** ¿la nueva paleta negro/blanco reemplaza al azul marino y amarillo del logo vigente, o convive con él?
9. **Fotos y videos autorizados** (campañas, modelos, tiendas). Si no hay, presupuesto para sesión de fotos/video.
10. **Tablas de medidas por marca** (el Size Finder no puede inventarlas).
11. **Historia de la marca** (año de fundación, propósito, fundadores si quieren aparecer).
12. **Correo oficial** de contacto (hay dos versiones publicadas).
13. **Política de envíos, cambios y devoluciones** completa (hoy: "30 días" y "2 a 3 días hábiles").
14. **Facturación electrónica (FEL / SAT Guatemala):** ¿se emite desde Odoo? ¿Qué datos pide (NIT, CF)?

### Deseable
15. Acceso de administración a Instagram/Facebook (cuentas Business) si se quiere mostrar publicaciones reales.
16. Herramienta de analítica actual (Google Analytics, Meta Pixel) y Search Console.
17. Volumen mensual de pedidos y visitas (para dimensionar caché y hosting).

---

## 7. Riesgos técnicos

| # | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R1 | El plan de Odoo no incluye API externa | Media | **Bloqueante** | Confirmar antes de firmar alcance; cotizar plan Custom; Plan B documentado |
| R2 | Actualizaciones automáticas del SaaS cambian campos o métodos | Media | Alto | Adaptador aislado + pruebas de contrato diarias contra Odoo; monitoreo de errores |
| R3 | La API JSON-RPC/XML-RPC heredada está marcada como obsoleta en Odoo 19 | Alta | Medio | Usar solo JSON-2 desde el día uno |
| R4 | Límites de uso / rendimiento del SaaS ante tráfico del frontend | Media | Alto | Caché en el servidor, ISR, consultas por lote; nunca consultar Odoo por cada visita |
| R5 | Pago fuera del flujo nativo de Odoo genera conciliación manual | Media | Alto | Pagar en el portal de Odoo vinculado al pedido (los proveedores de Odoo concilian solos) |
| R6 | Existencias desfasadas por caché (vender lo que no hay) | Media | Alto | Revalidación de existencia en el servidor al agregar al carrito y al confirmar |
| R7 | Calidad de datos (duplicados, marcas como etiquetas, nombres con SKU) | Alta | Medio | Limpieza en Odoo como tarea previa; normalización en el adaptador sin duplicar datos |
| R8 | Sin material audiovisual autorizado: el hero cinematográfico depende de ello | Alta | Alto (marca) | Recursos de demostración marcados y reemplazables; recomendar producción propia |
| R9 | Pérdida de SEO al migrar URLs | Media | Alto | Mantener slugs o redirecciones 301; sitemap nuevo; Search Console |
| R10 | Conflicto entre la identidad vigente y la paleta del brief | Media | Medio | Aprobación explícita del cliente antes del desarrollo |
| R11 | Dato posiblemente privado (dirección de recogida) expuesto públicamente por Odoo | — | Alto (privacidad) | Avisar al cliente de inmediato |
| R12 | Cookies y sesión entre dominios si parte del flujo vive en Odoo | Media | Medio | Subdominio dedicado para Odoo (p. ej. `tienda.` o `pago.`) y prueba de concepto |

---

## 8. Páginas que vamos a construir

Home · Men · Women (condicionada a que exista catálogo) · New Arrivals · Brands (directorio + página por marca) · Collections · Product Detail · Cart · Checkout (invitado y con cuenta) · My Account (registro, inicio de sesión, datos, direcciones, pedidos, seguimiento) · Store Locator · Our Story · Contact · Size Finder · Búsqueda · Favoritos · Páginas legales (términos, privacidad, envíos y devoluciones) · 404 de marca.

Detalle y prioridades en DEVELOPMENT_ROADMAP.md.

---

## 9. Arquitectura recomendada (resumen)

- **Frontend:** Next.js (App Router) + React + TypeScript + Tailwind CSS.
- **Animación:** GSAP (ScrollTrigger, SplitText) como motor principal; Lenis para scroll suave en escritorio. **No se recomienda instalar Framer Motion y GSAP a la vez** (dos motores para lo mismo = más peso); se usará Framer Motion solo si un componente de React lo justifica. **Three.js no se recomienda** en esta fase: no aporta a la venta de ropa y pesa.
- **Integración:** capa BFF (servidor de Next.js) con un adaptador `OdooClient` sobre JSON-2.
- **Hosting:** plataforma con soporte nativo de Next.js (p. ej. Vercel) en región cercana; Odoo sigue en Odoo Online.
- **Sin base de datos comercial propia.** Solo almacenamiento técnico mínimo (caché, sesiones, registros de errores).

Detalle completo en PROJECT_ARCHITECTURE.md.

---

## 10. Plan de desarrollo (resumen)

| Fase | Contenido | Estado |
|---|---|---|
| 1. Auditoría | Este documento | ✅ Entregado |
| 2. Arquitectura | 5 documentos técnicos | ✅ Entregado |
| 3. Diseño | Dirección de arte + header, mega menú y hero (primera propuesta visual) | 🟡 Primera propuesta entregada, **en revisión** |
| 3b. Diseño | Home completa, catálogo, producto, carrito, checkout | ⏸ Tras aprobación |
| 4. Desarrollo | Componentes, páginas, datos de demostración identificados | ⏸ |
| 5. Integración Odoo | Adaptador JSON-2 contra el Odoo real | ⏸ Requiere plan + API key |
| 6. Pruebas | Funcionales, responsive, accesibilidad, rendimiento, seguridad | ⏸ |

Detalle en DEVELOPMENT_ROADMAP.md.
