# SECURITY_AND_QA_PLAN.md — BIG & TALL
**Fecha:** 29/11/2026 · Regla: **ningún módulo se declara terminado sin pasar su lista de control.**

---

## 1. Seguridad

### 1.1 Credenciales e integración
| Control | Detalle |
|---|---|
| Secretos solo en servidor | `ODOO_URL`, `ODOO_DB`, `ODOO_API_KEY`, `WEBHOOK_SECRET` en variables del hosting; nunca `NEXT_PUBLIC_*`; escaneo de secretos en CI |
| Mínimo privilegio | Usuario técnico sin derechos de administración; solo lectura de catálogo/stock y creación de partner/pedido |
| Lista blanca | El adaptador rechaza cualquier modelo/método fuera de la lista documentada |
| Rotación | API key cada 90 días o ante cualquier sospecha |
| Separación de entornos | Demo → staging (base duplicada) → producción; claves distintas |
| Webhooks | Firma HMAC + marca de tiempo; rechazo de repeticiones |

### 1.2 Checkout
| Riesgo | Control |
|---|---|
| Manipulación de precio desde el navegador | El navegador envía solo `variantId` y `cantidad`; el precio lo calcula Odoo |
| Promoción falsa | Códigos validados por Odoo; el frontend no aplica descuentos |
| Vender sin stock | Revalidación de existencia en el servidor al confirmar |
| Doble pedido por doble clic | Clave de idempotencia por intento de checkout |
| Datos de tarjeta | Nunca pasan por el sitio: el pago ocurre en el proveedor configurado en Odoo |
| Abuso / bots | Límite de tasa por IP y por correo; honeypot; desafío solo si hay abuso |
| CSRF | Server Actions con protección de origen; cookies `SameSite=Lax` |
| Sesión | Cookies `HttpOnly`, `Secure`; rotación al iniciar sesión; expiración |
| Errores | Mensajes genéricos al usuario; detalle solo en registros sin datos personales |

### 1.3 Plataforma
CSP estricta (scripts propios + analítica autorizada), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; dependencias con versión fija y auditoría automática; registro de errores con alertas.

### 1.4 Privacidad
Datos mínimos; nada sensible en URLs; aviso de privacidad; consentimiento para analítica (Consent Mode v2); los datos del cliente se envían a Odoo y no se guardan en el frontend.

---

## 2. Accesibilidad (WCAG 2.2 AA)
- Contraste comprobado (tabla en DESIGN_SYSTEM §2).
- Mega menú y filtros operables con teclado (Tab, Esc, flechas), `aria-expanded`, foco visible.
- Formularios con etiqueta, ayuda y error asociados (`aria-describedby`); errores anunciados.
- Imágenes con `alt` real; decorativas con `alt=""`.
- `prefers-reduced-motion`: sin desplazamientos automáticos.
- Áreas táctiles ≥ 44 px; zoom permitido.

## 3. Rendimiento y móvil
| Métrica (móvil 4G, p75) | Objetivo |
|---|---|
| LCP | < 2.5 s |
| INP | < 200 ms |
| CLS | < 0.1 |
| JS inicial Home | < 180 KB comprimido |
| Peso Home sin video | < 1.2 MB |
- Imágenes con `srcset` (Odoo sirve 128–1920 px), AVIF/WebP, `loading="lazy"` fuera del primer pantallazo, dimensiones fijas para evitar saltos.
- Video: póster primero, carga diferida, 720p en móvil, sin audio, no con ahorro de datos.
- Fuentes autoalojadas, 2 familias, `font-display: swap`, precarga de las del primer pantallazo.

## 4. SEO técnico
Metadatos y canonical por página · sitemap (productos, categorías, marcas) · robots (bloquea carrito, checkout, cuenta, búsqueda con parámetros) · JSON-LD (`ClothingStore`, `LocalBusiness` ×2, `ProductGroup`/`Product`, `BreadcrumbList`) validado con la herramienta de resultados enriquecidos · redirecciones 301 · Search Console.

## 5. Analítica (GA4)
Eventos de e-commerce estándar; `purchase` solo con confirmación de Odoo; sin datos personales en eventos; Consent Mode v2; panel de embudo (lista → producto → carrito → checkout → compra).

---

## 6. Control de calidad por módulo

### 6.1 Lista universal (aplica a todo módulo)
- [ ] Todos los botones hacen algo real o explican por qué están deshabilitados
- [ ] Todos los enlaces llevan a un destino existente (verificación automática de enlaces)
- [ ] 360, 375, 768, 1024, 1440 px sin scroll horizontal ni elementos encimados
- [ ] Teclado completo y foco visible
- [ ] Sin errores en consola
- [ ] Estados de carga, vacío y error diseñados y probados
- [ ] Con "reducir movimiento" y sin JavaScript el contenido se ve
- [ ] Datos clasificados: ningún `demo` presentado como real

### 6.2 Listas específicas
| Módulo | Pruebas |
|---|---|
| Header / mega menú | Hover, clic, toque, Esc, salir con el mouse, foco fuera, menú móvil abre/cierra, scroll bloqueado al abrir |
| Búsqueda | Sugerencias con y sin acentos, sin resultados, Enter, teclado en sugerencias |
| Catálogo | Cada filtro solo y combinado, limpiar filtros, ordenar, URL compartible, sin resultados |
| Producto | Cada combinación de color/talla, combinación inexistente, agotado, galería, favoritos, WhatsApp con el mensaje correcto |
| Size Finder | Unidades cm/pulgadas, campos vacíos, valores fuera de rango, marca sin tabla |
| Carrito | Agregar, quitar, cantidades 1–10, cambiar variante, persistencia al recargar, carrito vacío |
| Checkout | Invitado y cuenta, cada campo inválido, NIT válido/inválido/CF, departamento/municipio, total que cambió, pago rechazado, doble clic, volver atrás |
| Integración | Odoo caído, lento (timeout), campo faltante (`fields_get`), respuesta inesperada |
| Seguimiento | Pedido inexistente, correo que no coincide, cada estado real |

### 6.3 Herramientas
Playwright (e2e en Chrome/Safari/Firefox móvil y escritorio) · Vitest (unidad: carrito, NIT, mensaje de WhatsApp, motor de tallas) · Lighthouse CI · axe · verificador de enlaces · pruebas de contrato diarias contra la base de prueba de Odoo.

---

## 7. Estado del prototipo actual (29/11/2026)
Resultados de la revisión manual del prototipo en `prototipo/` en la sección "Revisión hecha" del LEEME. Lo no probado se indica allí explícitamente.
