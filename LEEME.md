# LEEME — BIG & TALL · Entrega 2.1 (revisión estratégica + sitio navegable con fotos reales)
**WebYA · 29 de noviembre de 2026** · Estado: **prototipo para revisión. Ningún sistema real fue conectado ni modificado.**

## Qué hay en la carpeta

| Ruta | Contenido |
|---|---|
| `docs/PROJECT_AUDIT.md` | Auditoría + inventario de datos clasificados, compatibilidad Odoo, requisitos de Guatemala y autocrítica de la v1 |
| `docs/PROJECT_ARCHITECTURE.md` | Arquitectura v2: diagramas, compatibilidad Odoo 14–19+, CommercePort, flujos y dependencias |
| `docs/ODOO_INTEGRATION_PLAN.md` | Plan de integración v2: modelos, verificaciones V1–V14, inventario en 3 escenarios, pagos |
| `docs/DESIGN_SYSTEM.md` | Sistema visual "Las dos medidas" + ampliaciones v2 y guion de producción audiovisual |
| `docs/E-COMMERCE_FEATURES.md` | Personal Shopper, Size Finder, stock por sucursal, wishlist, vistos, seguimiento, compra editorial, búsqueda |
| `docs/CLIENT_INFORMATION_REQUIRED.md` | Lo que debe entregar Big & Tall, por prioridad |
| `docs/SECURITY_AND_QA_PLAN.md` | Seguridad, accesibilidad, rendimiento, SEO, analítica y control de calidad por módulo |
| `docs/DEVELOPMENT_ROADMAP.md` | Fases, puertas de aprobación y orden por etapas |
| `docs/DATABASE_AND_DATA_FLOW.md` | Qué se guarda (casi nada) y cómo viajan los datos |
| `prototipo/` | **Sitio navegable**: inicio, catálogo, producto, favoritos, bolsa y checkout |
| `propuesta-visual/` | Hoja de dirección de arte de la entrega 1 |
| `entregas/` | Entrega 1 tal como se envió |

## Cómo ver el sitio
```powershell
python -m http.server 5518 --directory prototipo
```
Abre `http://localhost:5518/`. Para verlo como celular: Chrome → F12 → ícono de celular → 375 × 812.

**Para editar las páginas:** se cambian los archivos de `prototipo/_build/` y se regeneran con `python -I prototipo/_build/build.py` (comparten header, menú y pie).

## Fotos reales usadas (v2.1)
Todas salen del sitio público de Big & Tall (29/11/2026) y llevan sello "Verificado":

| Dónde | Foto | Origen |
|---|---|---|
| Portada (hero) y mega menú | Modelos reales del catálogo (Stylus, Mode XL y otros), ninguno repetido en la página | Servidas por el Odoo del cliente. Se descartó el retrato de su portada porque se ve generado con IA |
| "Encuentra tu estilo" | Una foto real de producto por categoría (playeras, polos, camisas manga larga y corta, jeans, joggers); cada una abre su búsqueda | Servidas por el Odoo del cliente. Se descartaron las fotos de categoría de su portada (texto incrustado, aspecto generado) |
| Tiendas | 2 fachadas | bigandtall.com.gt/sucursales (`img/sitio/tienda-*.webp`). Según su nombre de archivo son imágenes generadas con IA: recomendamos reemplazarlas por fotos reales |
| Catálogo, ficha, bolsa, Men, campaña | Fotos de cada producto con modelo | Servidas directamente por el Odoo del cliente (`/web/image/product.template/<id>/…`), como lo hará el sitio final |

Lo que sigue pendiente de material: **video de campaña**, **fotos de mujer** y **fotos reales de las tiendas**.

## Clasificación de datos en el sitio
El botón **"Sellos de datos"** (abajo a la izquierda) muestra u oculta los sellos:
- 🟢 **Verificado 29/11:** 507 productos reales, todo el catálogo público (nombre, marca, precio, colores, tallas e imagen) leídos del sitio público, sucursales y políticas publicadas.
- 🟡 **Pendiente:** existencias, stock por sucursal, descuentos, envío, pagos, descripciones, ranking de más vendidos y orden de novedades.
- 🟣 **Demostración:** look editorial y tabla del Size Finder.

**Solo caballero (decisión del 29/11/2026):** se quitó todo lo de dama (menú, portada, catálogo, Personal Shopper y la foto de tienda con el letrero "hombre y mujer").

## Qué funciona de verdad en el prototipo
- Mega menú (Men, Brands) con mouse, toque y teclado; menú móvil.
- Búsqueda con sugerencias (tolera acentos) sobre los 507 productos verificados.
- Catálogo con los 507 productos, filtros (colección, categoría, marca, talla, color, precio), orden, carga de 24 en 24 y URL que se puede compartir.
- Ficha de producto con color, talla, cantidad, zoom, favoritos, mensaje de WhatsApp y barra fija en celular.
- Size Finder (con tabla de **demostración** marcada), Personal Shopper, favoritos y vistos recientemente.
- Bolsa: cambiar color, talla y cantidad, quitar, total estimado y pedido por WhatsApp.
- Checkout invitado / con cuenta, con validación de cada campo, teléfono de 8 dígitos y NIT con dígito verificador o CF.

## Qué NO hace, a propósito
- **No envía pedidos ni cobra:** al confirmar el checkout explica qué hará el servidor con Odoo. No hay pasarela ficticia.
- **No abre WhatsApp:** el número oficial está por confirmar; se muestra y se copia el mensaje. Se activa en `prototipo/assets/js/data.js` (`whatsapp.number`).
- **No inventa existencias ni descuentos:** se muestran como "[EXISTENCIA DESDE ODOO]".
- **El boletín no guarda correos:** la herramienta de correo está pendiente.

## Por validar (decisiones que tomé)
1. Concepto "Las dos medidas", paleta del brief y logotipo tipográfico provisional (sin cambios desde la entrega 1).
2. Usar el catálogo público real (507 productos) como datos verificados, en lugar de productos inventados. Ninguno muestra hoy precio tachado, así que no hay descuentos en pantalla.
3. Sitio solo de caballero; los 21 productos sin foto en Odoo no salen en los carruseles de la portada.
4. "New Arrivals" ordena por número de producto (provisional) hasta tener la fecha de publicación de Odoo.
5. "Best Sellers" se llama "En todas las tallas" y muestra las prendas con más tallas, hasta tener el ranking real de Odoo.
6. Municipio como texto libre; la lista oficial se carga en la versión conectada.
7. Pago en el portal de Odoo vinculado al pedido (recomendado en la arquitectura).
8. Las cuentas de cliente siguen en el portal de Odoo en la fase 1.

## Revisión hecha (29/11/2026)
- 375 × 812 y 1440 × 900: inicio, catálogo, producto, bolsa, checkout y favoritos. Sin scroll horizontal y sin errores de consola.
- Pruebas: filtros combinados y limpiar, sin resultados, talla obligatoria, agregar a la bolsa, cambiar variante y cantidad, Size Finder (vacío, fuera de rango y resultado), WhatsApp, favoritos, producto inexistente, producto de demostración (no se puede comprar), checkout con todos los errores, NIT inválido, CF y formulario completo.
- Enlaces: todos los internos existen; los externos (tienda actual, mapas y redes) responden 200.
- **No probado:** Safari/iOS real, lector de pantalla, "Reducir movimiento" en un dispositivo y medición de Lighthouse. El panel del navegador estuvo oculto, así que las animaciones se revisaron completando su línea de tiempo y no viéndolas en vivo.

## Siguiente etapa (tras tu revisión)
Etapa B del roadmap: repositorio Next.js con `CommercePort` + `DemoAdapter`, usando estos mismos datos clasificados y componentes.
