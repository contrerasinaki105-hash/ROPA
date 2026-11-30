# CLIENT_INFORMATION_REQUIRED.md — BIG & TALL
**Fecha:** 29/11/2026 · Lista de lo que necesitamos de Big & Tall, por prioridad. Cada punto dice **qué desbloquea**.

> **Cómo entregarnos credenciales:** nunca por chat ni correo. La API key la genera Big & Tall y la carga directamente en las variables de entorno del hosting (lo guiamos en una llamada). WebYA no necesita la contraseña de administrador.

---

## 1. Críticos (bloquean la integración y el checkout)

| # | Necesitamos | Desbloquea | Quién lo tiene |
|---|---|---|---|
| C1 | **Plan de Odoo** (Standard o Custom) y número de usuarios | Saber si hay API externa (solo plan Custom en Odoo Online) | Administrador de Odoo / partner |
| C2 | **Base duplicada de prueba** de Odoo | Desarrollar sin tocar producción | Administrador de Odoo |
| C3 | **Usuario técnico** "Integración Web" con permisos mínimos + **API key** | Conexión segura | Administrador de Odoo |
| C4 | **Organización del inventario:** almacenes, ubicaciones, si Chiquimula tiene inventario propio, qué ubicaciones se pueden vender en línea | Stock por sucursal | Bodega / administración |
| C5 | **Métodos de pago** contratados y su estado en Odoo (proveedor, cuenta de comercio en Guatemala, transferencia, contra entrega) | Checkout real | Finanzas |
| C6 | **Métodos de entrega:** cobertura por departamento/municipio, costos, tiempos, transportista, recoger en tienda en ambas sucursales | Checkout real | Logística |
| C7 | **Facturación:** ¿FEL se emite desde Odoo (`l10n_gt_edi` + Infile) u otro sistema? Datos requeridos (NIT / CF, nombre fiscal) | Facturas automáticas | Contador |
| C8 | **¿Los precios publicados incluyen IVA?** | Mostrar precios correctos | Contador |
| C9 | **¿Existe catálogo de mujer?** Categorías y marcas | Sección Women (hoy solo demostración) | Comercial |

## 2. Importantes (bloquean contenido y diseño final)

| # | Necesitamos | Desbloquea |
|---|---|---|
| I1 | Logo oficial en **vector** (SVG, AI o PDF) y manual de marca | Logotipo definitivo (hoy uno provisional) |
| I2 | **Decisión de paleta:** negro/blanco del brief vs. azul marino y amarillo del logo actual | Sistema visual final |
| I3 | **Fotos y videos autorizados** (campañas, modelos hombre y mujer, tiendas), originales y no reenviados por WhatsApp | Hero con video y campañas |
| I4 | Si no hay material: aprobación y presupuesto de **sesión de fotos/video** (guion en DESIGN_SYSTEM §9) | Ídem |
| I5 | **Tablas de medidas por marca** y tipo de prenda (o autorización para usar las publicadas por cada marca) | Size Finder real |
| I6 | **Número oficial de WhatsApp** para ventas en línea | Botones de WhatsApp |
| I7 | **Correo oficial** de contacto (hoy hay dos versiones publicadas) | Contacto y notificaciones |
| I8 | **Historia de la marca:** año de fundación, propósito, quiénes están detrás (si quieren aparecer) | Página Our Story |
| I9 | **Políticas:** envíos, cambios y devoluciones (hoy "30 días" y "2 a 3 días hábiles"), privacidad, términos | Páginas legales y checkout |
| I10 | **Limpieza de datos** acordada: productos duplicados, códigos en nombres, marcas como etiquetas | Catálogo limpio |
| I11 | Revisar la **dirección de recogida** de Click & Collect (parece un domicilio particular) | Privacidad |

## 3. Deseables

| # | Necesitamos | Desbloquea |
|---|---|---|
| D1 | Acceso a Google Analytics, Search Console y Meta (si existen) | Medición desde el día uno |
| D2 | Cuentas Business de Instagram/Facebook y permiso para mostrar publicaciones | Bloque social real |
| D3 | Volumen mensual de visitas y pedidos | Dimensionar caché y hosting |
| D4 | Colecciones o campañas planeadas para 2027 | Editorial Shopping |
| D5 | Preferencia de dominio para el sitio nuevo y para Odoo (p. ej. `www.` para el sitio y `tienda.` o `pago.` para el portal) | Plan de DNS y migración |

---

## 4. Checklist de lanzamiento legal y fiscal (Guatemala)
- [ ] Razón social, NIT y dirección fiscal visibles en el sitio (pie de página / términos)
- [ ] FEL configurada y probada en ambiente de pruebas del certificador
- [ ] NIT o CF solicitado en el checkout y enviado a Odoo
- [ ] IVA confirmado en precios
- [ ] Términos, privacidad, envíos y devoluciones publicados y enlazados en el checkout
- [ ] Consentimiento de cookies y analítica
- [ ] Proveedor de pago en modo producción, probado con transacción real de bajo monto (la hace el cliente)
