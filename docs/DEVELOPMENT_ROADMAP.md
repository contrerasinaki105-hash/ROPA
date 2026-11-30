# DEVELOPMENT_ROADMAP.md — BIG & TALL
**Fecha:** 29/11/2026 · Las duraciones son estimaciones para un equipo de 2–3 personas y dependen de que el cliente entregue a tiempo lo pendiente.

---

## Puertas de aprobación (no se avanza sin ellas)

| Puerta | Qué se aprueba | Quién |
|---|---|---|
| **G0** | Auditoría + documentos técnicos | WebYA |
| **G1** | Dirección de arte (`direccion-de-arte.html`): concepto, paleta, letras, firma, header, mega menú, hero | WebYA → cliente |
| **G2** | Plan de Odoo confirmado (API disponible) + usuario técnico + base de prueba | Cliente |
| **G3** | Maquetas funcionales de catálogo, producto, carrito y checkout con datos de demostración | WebYA → cliente |
| **G4** | Integración validada en staging (V1–V10) | WebYA + cliente |
| **G5** | QA completo y salida a producción | Cliente |

---

## Fases

### Fase 1 — Auditoría ✅ (entregada 29/11/2026)
PROJECT_AUDIT.md.

### Fase 2 — Arquitectura ✅ (entregada 29/11/2026)
PROJECT_ARCHITECTURE.md (v2, con diagramas) · ODOO_INTEGRATION_PLAN.md (v2) · DATABASE_AND_DATA_FLOW.md · DESIGN_SYSTEM.md (v2) · E-COMMERCE_FEATURES.md · CLIENT_INFORMATION_REQUIRED.md · SECURITY_AND_QA_PLAN.md · este documento.

### Fase 3A — Primera propuesta visual ✅ (entregada)
- Dirección de arte "Las dos medidas".
- Header, mega menú (Men/Women) y hero cinematográfico con la firma, funcionando en móvil y escritorio.
- Muestra de paleta, tipografía, elementos de marca, botón y tarjeta de producto.
- **Espera G1.**

### Fase 3B — Prototipo navegable v2 🟡 (entregado 29/11/2026, en revisión)
Home completa, mega menú, catálogo demostrativo con filtros y búsqueda, ficha de producto con variantes, Size Finder, stock por sucursal (pendiente), favoritos, vistos, Personal Shopper, carrito y checkout (envío bloqueado hasta Odoo). Ver `prototipo/`.

### Fase 3C — Ajustes de diseño tras revisión (≈ 1 semana tras G1)
1. Home completa (11 secciones del brief).
2. Catálogo (Men; Women si existe) con filtros, orden, búsqueda con sugerencias.
3. Ficha de producto con variantes, guía de tallas, WhatsApp.
4. Carrito (drawer + página).
5. Checkout (invitado y con cuenta).
Todo con `DemoProvider` y sello "Demostración". **Espera G3.**

### Fase 4 — Desarrollo de la plataforma (≈ 3–4 semanas, en paralelo a G2)
- Repositorio Next.js + TypeScript + Tailwind; tokens del sistema de diseño.
- Componentes reutilizables (inventario en DESIGN_SYSTEM §7).
- Resto de páginas: New Arrivals, Brands, Collections, Our Story, Store Locator, Contact, My Account, Size Finder, Favoritos, Recientes, Quick View, legales, 404.
- SEO técnico (metadatos, sitemap, robots, JSON-LD), accesibilidad, analítica (con consentimiento).
- Seguridad base (cabeceras, validación, límites de tasa).

### Fase 5 — Integración con Odoo (≈ 2–3 semanas tras G2)
1. `OdooClient` sobre JSON-2 + lista blanca de modelos/métodos.
2. Verificaciones V1–V10 en la base de prueba; documento `docs/odoo-verification.md`.
3. Catálogo, variantes, precios, existencias (escenario de inventario definido).
4. Carrito con revalidación en servidor.
5. Checkout: partner + `sale.order` + pago en portal de Odoo.
6. Mi cuenta: pedidos y seguimiento.
7. Pruebas de contrato diarias.
8. Invalidación por eventos (si el plan lo permite). **Espera G4.**

### Fase 6 — Pruebas y lanzamiento (≈ 1–2 semanas)
| Área | Pruebas |
|---|---|
| Navegación | Mega menú con mouse, teclado y táctil; menú móvil |
| Catálogo | Filtros combinados, orden, paginación, búsqueda, sin resultados |
| Variantes | Combinaciones inexistentes, agotados, cambio de imagen/precio |
| Carrito | Agregar, quitar, cantidades, cambio de variante, precio que cambió en Odoo |
| Checkout | Invitado, registrado, errores de validación, total que difiere, pago aprobado/rechazado, doble clic (idempotencia) |
| WhatsApp | Mensaje correcto por producto/variante; número oficial |
| Responsive | 360, 375, 768, 1024, 1440, 1920 px |
| Rendimiento | Lighthouse y Core Web Vitals en móvil 4G |
| Accesibilidad | axe + revisión manual (teclado, lector de pantalla) |
| Seguridad | Cabeceras, inyección, CSRF, límites, secretos fuera del bundle |
| Integración | Odoo caído, lento, campo faltante |
| SEO | Redirecciones 301, sitemap, datos estructurados válidos |
Lanzamiento: congelamiento de cambios, redirecciones, Search Console, monitoreo 72 h. **G5.**

---

## Quick wins en el Odoo actual (recomendado ofrecer ya)
Corregir correo de ejemplo del pie, páginas 404 (`/contactus`, `/aboutus`), meta descripción, títulos en español, imagen para compartir, mapa de Chiquimula, y revisar la dirección de recogida de Click & Collect. Menos de 1 hora; mejora el sitio actual mientras se construye el nuevo.

---

## Dependencias del cliente (resumen)
Plan de Odoo y API key · base de prueba · inventario y sucursales · pagos y entregas · FEL · catálogo de mujer · logo vectorial y decisión de paleta · fotos/video autorizados · tablas de medidas · historia de la marca · correo oficial · políticas.

## Riesgo de calendario
El mayor riesgo es **G2** (plan de Odoo). Si se retrasa, las fases 3B y 4 avanzan con datos de demostración; la integración se mueve, el diseño no se detiene.


---

## v2 — Orden de construcción por etapas (cada una con su revisión)
1. **Etapa A (actual):** auditoría, arquitectura, sistema visual, Home, mega menú, catálogo, producto, carrito y checkout como prototipo. → *Revisión de WebYA*
2. **Etapa B:** repositorio Next.js con `CommercePort` + `DemoAdapter` y los mismos datos clasificados; componentes definitivos. → *Revisión*
3. **Etapa C (requiere G2):** `OdooAdapter` en base de prueba, verificaciones V1–V14, catálogo y stock reales. → *Revisión con el cliente*
4. **Etapa D:** checkout real (pagos, entregas, FEL según el cliente), cuenta y seguimiento. → *Revisión*
5. **Etapa E:** panel complementario (campañas, guías de tallas), SEO, analítica, QA completo, lanzamiento.
