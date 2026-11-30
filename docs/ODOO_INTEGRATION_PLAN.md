# ODOO_INTEGRATION_PLAN.md — BIG & TALL
**Versión:** v2 (revisión estratégica) · **Fecha:** 29/11/2026 · **Estado:** plan; **ninguna conexión real implementada; producción intocada**

> **Marcas usadas en este documento**
> - **[VERIFICADO]** respuesta pública real del servidor del cliente el 29/11/2026.
> - **[ESTÁNDAR ODOO 19]** modelo, campo o ruta que forma parte de Odoo 19 estándar. Que exista en Odoo no garantiza que esta base lo use igual: hay que verificarlo con acceso.
> - **[PENDIENTE DE ACCESO]** no se puede saber sin el panel o una API key.
>
> No se inventan endpoints, campos ni respuestas. Ningún ejemplo de este documento es una respuesta real de la base del cliente.

---

## 0. Novedades de la v2

1. **Compatibilidad multiversión:** el adaptador funciona con Odoo 14–19+ eligiendo el transporte (JSON-2 para ≥ 19, JSON-RPC para 14–18) y detectando campos con `fields_get` en lugar de asumirlos. Matriz completa en PROJECT_ARCHITECTURE.md §3.
2. **Capacidades declaradas:** `capabilities()` informa qué soporta realmente la base del cliente (stock por sucursal, recoger en tienda, precio tachado, etc.). La UI solo muestra lo que existe.
3. **Restricciones de Odoo Online confirmadas por investigación:**
   - La API externa solo está incluida en el plan **Custom** (no en One App Free ni Standard).
   - No se pueden instalar módulos de terceros ni propios → no hay webhooks a medida; la invalidación de caché por evento solo es posible con **Acciones automatizadas** (Studio, plan Custom) llamando a un webhook firmado.
   - Facturación electrónica: Odoo documenta el módulo oficial **Guatemala Accounting EDI (`l10n_gt_edi`)** con el certificador **Infile**. Por ser oficial, es instalable en Odoo Online. [PENDIENTE: confirmar si Big & Tall ya factura desde Odoo o desde otro sistema]
   - Pasarelas locales publicadas como módulos de terceros (p. ej. BAC Credomatic/Powertranz, Pagadito) **no se pueden instalar en Odoo Online**. Ver §5.4.
4. **El RPC antiguo (`/xmlrpc`, `/jsonrpc`) está obsoleto desde 19.0**; su retiro, anunciado para Odoo 20, se pospuso según fuentes posteriores a Odoo 22 / Online 21.1. No se usa en este proyecto si la versión es ≥ 19.
5. **Nuevas verificaciones** V11 (portal de pago del pedido), V12 (`fields_get` de todos los modelos), V13 (stock por almacén), V14 (lectura de pedidos de un cliente para seguimiento).

### 0.1 Contrato de capacidades
```ts
interface Capabilities {
  apiTransport: 'json2' | 'jsonrpc';
  serverSerie: string;            // p. ej. 'saas~19.3' [VERIFICADO]
  stockByStore: boolean;          // true solo si hay almacenes/ubicaciones por sucursal legibles
  pickupInStore: boolean;         // website_sale_collect [VERIFICADO instalado]
  compareAtPrice: boolean;        // precio tachado real (lista de precios / "comparar con")
  wishlistSync: boolean;          // lista de deseos de Odoo para clientes registrados
  portalPayment: boolean;         // pago desde el portal del pedido (V11)
  orderTracking: boolean;         // lectura de pedidos y entregas (V14)
  eInvoicing: 'gt_edi' | 'external' | 'unknown';
}
```

### 0.2 Verificaciones adicionales
| # | Prueba | Esperado a confirmar |
|---|---|---|
| V11 | Abrir el portal del pedido creado en V6 con su `access_token` | Página de pago con los proveedores activos del cliente |
| V12 | `fields_get` en `product.template`, `product.product`, `sale.order`, `res.partner`, `stock.quant`, `stock.warehouse` | Mapa de campos real; se guarda en `docs/odoo-fields-snapshot.json` |
| V13 | Existencia de una misma variante por cada almacén/ubicación | Decide `stockByStore` |
| V14 | `sale.order` + entregas de un cliente de prueba | Estados reales para seguimiento |

---

## 1. Lo que ya sabemos (los 10 puntos del brief)

| # | Punto | Estado | Detalle |
|---|---|---|---|
| 1 | Versión de Odoo | **[VERIFICADO]** | `saas~19.3+e` (Odoo Online, Enterprise). Fuente: `POST /web/webclient/version_info` y `odoo.__session_info__` |
| 2 | API disponible | **[VERIFICADO]** parcial | `POST /json/2/<modelo>/<método>` responde 401 pidiendo API key Bearer → la API JSON-2 está activa. `/jsonrpc` y `/xmlrpc/2/*` (heredadas) también responden. **Si el plan permite usarlas con credenciales: [PENDIENTE DE ACCESO]** |
| 3 | Autenticación y permisos | [PENDIENTE DE ACCESO] | JSON-2 usa API key de un usuario (Preferencias → Seguridad de la cuenta → Nueva API key). Los permisos son los del usuario dueño de la key |
| 4 | Modelos comerciales | [ESTÁNDAR ODOO 19] + parcial [VERIFICADO] | Ver §3. Verificado por rutas públicas: `product.template`, `product.product`, `website` |
| 5 | Variantes | **[VERIFICADO]** | Atributos públicos: Color, Talla (1XL–6XL), Talla numérica (38–62), Largo (28–32), Corte. Imágenes por variante (`/web/image/product.product/<id>/...`) |
| 6 | Inventario | **[VERIFICADO]** parcial | La ficha expone existencia "en tienda" y "para envío" (módulo Click & Collect). Estructura de almacenes: [PENDIENTE DE ACCESO] |
| 7 | Almacenes y sucursales | [PENDIENTE DE ACCESO] | Se ve **una** ubicación de recogida configurada (Guatemala). Chiquimula no aparece como punto de recogida |
| 8 | Flujo de pedidos | [PENDIENTE DE ACCESO] | Carrito nativo `/shop/cart` → checkout nativo. Estados, confirmación automática y facturación: por ver |
| 9 | Integraciones actuales | [PENDIENTE DE ACCESO] | Proveedores de pago, transportistas, facturación electrónica (FEL), analítica: por ver |
| 10 | Estrategia segura | Este documento | §4 en adelante |

---

## 2. Condición previa crítica: el plan de Odoo

En Odoo Online, el uso de la API externa depende del plan contratado; la página de precios de Odoo la asocia al plan **Custom**. Antes de cualquier desarrollo de integración:

1. El cliente confirma su plan en *Ajustes → Base de datos / Mi suscripción* o con su partner de Odoo.
2. Si es **Standard**: cotizar el cambio a **Custom** (también habilita Odoo.sh y módulos propios en el futuro) o pasar al Plan B (rediseño dentro de Odoo Website).
3. Se prueba con un usuario de integración en la **base duplicada de prueba**: una llamada de solo lectura (`product.template` → `search_count`). Si responde, la vía queda validada.

---

## 3. Modelos que usaremos

Todos son **[ESTÁNDAR ODOO 19]**. La columna "Verificar" indica lo que hay que comprobar en la base del cliente.

| Necesidad | Modelo | Campos de interés (estándar) | Verificar |
|---|---|---|---|
| Producto (ficha) | `product.template` | `name`, `description_ecommerce`, `website_published`/`is_published`, `website_url`, `public_categ_ids`, `product_tag_ids`, `list_price`, `image_1920`, `attribute_line_ids`, `product_variant_ids`, `website_sequence` | Campos de descripción realmente usados; productos duplicados |
| Variante | `product.product` | `product_template_attribute_value_ids`, `default_code` (SKU), `barcode`, `image_variant_1920`, `qty_available`, `free_qty`, `virtual_available` | Si cada talla/color es variante (sí, por evidencia) |
| Atributos | `product.attribute`, `product.attribute.value`, `product.template.attribute.value` | `name`, `display_type` (color/pills/select), `html_color`, `price_extra` | Si hay recargo por talla (`price_extra`) |
| Categorías web | `product.public.category` | `name`, `parent_id`, `sequence`, `image_1920` | Árbol completo; existencia de categorías de mujer |
| Marcas | `product.tag` (hoy se usan "Etiquetas" como marca) | `name` | Si todas las etiquetas son marcas o hay mezcla |
| Precios y descuentos | `product.pricelist`, `product.pricelist.item` | Reglas, fechas, mínimo | Lista de precios del sitio web; precio tachado ("comparar con") |
| Existencias | `stock.quant`, `stock.location`, `stock.warehouse` | `quantity`, `reserved_quantity`, `location_id` | Almacenes y ubicaciones reales |
| Clientes | `res.partner` | `name`, `email`, `phone`, `street`, `city`, `state_id`, `country_id`, `vat` | Uso de NIT / CF para FEL |
| Departamentos | `res.country.state` (Guatemala) | `name`, `code` | Que estén cargados los 22 departamentos; municipios no son estándar (ver §8) |
| Pedido | `sale.order`, `sale.order.line` | `partner_id`, `order_line`, `website_id`, `state`, `amount_total`, `access_token` | Confirmación automática, equipo de ventas web |
| Entrega | `delivery.carrier` | `name`, `delivery_type` (incl. `in_store`), `fixed_price` | **[VERIFICADO]** existe un método tipo `in_store` (id 2) |
| Pago | `payment.provider`, `payment.transaction` | Proveedores activos | [PENDIENTE DE ACCESO] |
| Factura | `account.move` | Estado, enlace al portal | FEL / SAT |
| Sitio | `website` | id 1 **[VERIFICADO]** | — |

---

## 4. API: cómo se llamará

### 4.1 JSON-2 (vía elegida)
- **Forma:** `POST {ODOO_URL}/json/2/{modelo}/{método}` con cuerpo JSON de argumentos con nombre y encabezados `Authorization: Bearer {API_KEY}` y, si hay varias bases, `X-Odoo-Database: {DB}`. **[VERIFICADO]** el mensaje de error del servidor pide exactamente el encabezado Bearer.
- **Métodos ORM previstos:** `search_read`, `search_count`, `read`, `create`, `write` y métodos públicos de negocio de cada modelo. Cuáles se pueden invocar desde fuera depende de la versión y de los permisos: **cada método se verifica en staging antes de usarlo.**
- **Por qué no XML-RPC/JSON-RPC:** Odoo 19 las marca como obsoletas en favor de JSON-2. Usarlas sería deuda técnica desde el día uno.

### 4.2 Ejemplo de forma (ilustrativo, sin datos reales)
```ts
// lib/odoo/client.ts — esqueleto. NO es una respuesta real de Odoo.
export async function odoo<T>(model: string, method: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${env.ODOO_URL}/json/2/${model}/${method}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.ODOO_API_KEY}`,          // solo en servidor
      ...(env.ODOO_DB ? { 'X-Odoo-Database': env.ODOO_DB } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',                                       // la caché la decide la capa superior
  });
  if (!res.ok) throw new OdooError(res.status, await safeText(res)); // sin filtrar datos al cliente
  return res.json() as Promise<T>;
}
```

### 4.3 Endpoints y comportamientos a verificar en staging
| # | Prueba | Resultado esperado a confirmar |
|---|---|---|
| V1 | `product.template/search_count` con dominio de publicados en sitio 1 | ≈ 524 (cifra pública del 29/11/2026) |
| V2 | `product.template/search_read` con campos de §3 | Que todos los campos existan y sean legibles para el usuario técnico |
| V3 | Precio de una variante según la lista de precios del sitio | Igual al precio mostrado hoy en `/shop` |
| V4 | `product.product/read` de `qty_available`/`free_qty` con contexto `warehouse`/`location` | Cifras coherentes con el inventario real |
| V5 | `stock.warehouse/search_read` y `stock.location/search_read` | Lista real de almacenes/sucursales |
| V6 | `sale.order/create` con líneas (en base de prueba) | Pedido en borrador con precios calculados por Odoo |
| V7 | URL de portal del pedido con `access_token` | Página de pago del portal con los proveedores activos |
| V8 | Confirmación tras pago | Pedido confirmado, reserva de stock, factura según configuración |
| V9 | Imágenes públicas `/web/image/...` | Ya **[VERIFICADO]** públicas; se servirán vía `next/image` |
| V10 | Límite de peticiones / tiempos | Medir y dimensionar caché |

---

## 5. Flujo de datos por función

### 5.1 Catálogo
1. ISR del servidor pide a Odoo productos publicados (por categoría, marca o novedad), por lotes.
2. El mapper normaliza a `ProductSummary` (sin guardar nada permanente).
3. Filtros: atributos y valores tal como existen en Odoo; **no se crean filtros que Odoo no tenga.**
4. Disponibilidad en la tarjeta: "Disponible" / "Agotado" según existencia leída; sin cantidades exactas salvo que el cliente lo quiera.

### 5.2 Ficha de producto y variantes
- Datos fijos por ISR; **precio y existencia por variante** se piden al BFF al cargar y al cambiar talla/color (caché 30–60 s).
- La galería cambia a `image_variant_1920` si la variante tiene imagen propia; si no, usa la de la plantilla.
- Combinaciones inexistentes (talla × color que no existe como variante) se deshabilitan.

### 5.3 Carrito
- El carrito vive en una cookie firmada (ID) + almacenamiento del servidor de corta duración, **o** directamente como `sale.order` en borrador en Odoo desde el primer "agregar" (decisión tras V6: si crear borradores por cada visitante satura Odoo, se usa la cookie y el pedido se crea al iniciar checkout).
- Cada vez que se muestra el carrito, el servidor **recalcula** precios y existencia contra Odoo.

### 5.4 Checkout (recomendado: "pedido en Odoo + pago en el portal de Odoo")

**Opciones de pago según lo que permite Odoo Online:** (a) proveedores oficiales de Odoo que operen en Guatemala y que el cliente pueda contratar; (b) transferencia/depósito y pago contra entrega configurados en Odoo; (c) pasarela local integrada desde el BFF que registre el pago en Odoo por API (solo si (a) y (b) no bastan; implica conciliación). La elección es del cliente; **no se integra ninguna pasarela ficticia**.

```
Cliente completa datos ─▶ BFF valida (zod) ─▶ busca/crea res.partner ─▶ crea sale.order con líneas
   ─▶ Odoo calcula precios, impuestos y descuentos ─▶ BFF verifica total y existencia
   ─▶ redirige al portal del pedido (/my/orders/<id>?access_token=…) ─▶ el cliente paga con un proveedor configurado en Odoo
   ─▶ Odoo confirma pedido y concilia el pago ─▶ regresa a /checkout/confirmacion del nuevo sitio
```
- **Ventaja:** el pago y la conciliación ocurren 100 % en Odoo; no hay pasarela paralela ni ficticia.
- **A verificar:** V6–V8, y que la página del portal pueda llevar la marca visual (es editable en Odoo Website).
- **Alternativa futura:** checkout embebido con el proveedor de pago directo, solo si el proveedor y Odoo lo soportan y el cliente lo pide.

### 5.5 Invitado vs. cuenta registrada
- **Invitado:** se crea/reutiliza `res.partner` por correo (sin cuenta de portal).
- **Registrado:** dos caminos a decidir:
  - (a) **Portal de Odoo** como identidad (los usuarios ya existentes siguen funcionando; el nuevo sitio redirige al login de Odoo) — menos riesgo.
  - (b) **Cuentas propias** del frontend vinculadas a `res.partner` — mejor experiencia, más superficie de seguridad.
  - Recomendación Fase 1: **(a)**, y medir.

### 5.6 Pedidos y seguimiento ("Mi cuenta")
Lectura de `sale.order` del partner autenticado (estado, líneas, total, entregas) y enlace a facturas del portal de Odoo.

### 5.7 WhatsApp
No toca Odoo para escribir. Mensaje armado en el frontend con datos que ya vinieron de Odoo (producto, variante, talla, color, precio mostrado, enlace). Número oficial en configuración (`WHATSAPP_NUMBER`). Hoy publicado: +502 4134-7084 — **confirmar si es el número de ventas para el nuevo sitio.**

---

## 6. Inventario: tres escenarios soportados

El adaptador expone una sola interfaz: `getAvailability(variantIds, { locationIds? })`. La configuración decide el escenario; **no se asume ninguno**.

| Escenario | Cómo está en Odoo | Cómo se lee (estándar) | Qué muestra el sitio |
|---|---|---|---|
| 1. Centralizado | Un almacén, una ubicación de stock | `free_qty` / `qty_available` sin contexto | "Disponible para envío" |
| 2. Independiente por sucursal | Un `stock.warehouse` por sucursal | Mismos campos con contexto `warehouse=<id>` por sucursal | "Disponible en Guatemala / Chiquimula" + envío |
| 3. Central con almacenes internos | Un almacén con varias ubicaciones hijas | Contexto `location=<id>` o `stock.quant` agrupado por ubicación | Según qué ubicaciones son "vendibles" (decisión del cliente) |

```ts
// lib/config/inventory.ts — se llena tras V5, no antes
export const INVENTORY = {
  mode: 'unknown' as 'central' | 'per_store' | 'central_with_locations' | 'unknown',
  stores: [] as { id: string; label: string; odooWarehouseId?: number; odooLocationId?: number }[],
};
// Con mode 'unknown' el sitio muestra solo "Disponible / Agotado" global, nunca por sucursal.
```

---

## 7. Seguridad de la integración

- **Usuario técnico** "Integración Web" con grupo de permisos mínimo. Si el plan cobra por usuario interno, considerarlo en la cotización. [PENDIENTE DE ACCESO]
- La API key la genera **el cliente** y la carga **directamente** en las variables de entorno del hosting. No viaja por chat ni correo. WebYA nunca necesita la contraseña del administrador.
- Lista blanca en el adaptador: solo los modelos y métodos de §3–§5. Cualquier otro se rechaza en código.
- Todo `create`/`write` va con validación previa y registro (quién, qué, cuándo; sin datos de tarjeta).
- Reintentos con backoff solo en lecturas; las escrituras son idempotentes (clave de idempotencia por checkout) para no duplicar pedidos.
- Disyuntor: si Odoo no responde, el catálogo sirve la última versión cacheada **marcada como "consultar disponibilidad"** y el checkout se suspende con un mensaje claro y enlace a WhatsApp. Nunca se vende sin confirmar con Odoo.

---

## 8. Datos que Odoo no trae de fábrica

| Dato | Situación | Propuesta |
|---|---|---|
| Municipios de Guatemala | No es un modelo estándar | Lista estática versionada en el repo (dato público), enviada a Odoo como texto en `city` del partner. Confirmar con el cliente cómo lo registra hoy |
| Tablas de medidas por marca | No existen en el sitio | Contenido del cliente; en Fase 1 como contenido estático validado; en Fase 2 campos de Studio por marca |
| Página de marca (logo, texto) | Las marcas son etiquetas | Contenido editorial estático en el frontend; o modelo con Studio si el plan lo permite |
| Colecciones editoriales | No existen | Etiqueta o categoría pública dedicada en Odoo (lo crea el cliente), para que la colección siga siendo dato de Odoo |
| Novedades | Odoo ordena por "Novedades" (parámetro público `order=publish_date desc`) | Usar ese mismo orden; ventana de días configurable |
| Más vendidos | No se muestra hoy | Calcular desde `sale.order.line` confirmadas de los últimos N días (lectura) — verificar permisos y rendimiento |

---

## 9. Pruebas de contrato

`lib/odoo/contract.test.ts` corre a diario contra **staging**: comprueba que los modelos, campos y métodos usados siguen existiendo y devuelven los tipos esperados. Si Odoo actualiza el SaaS y algo cambia, la alerta llega antes de que lo note un cliente.

---

## 10. Checklist de arranque de la integración

- [ ] Plan de Odoo confirmado (API habilitada)
- [ ] Base duplicada de prueba creada por el cliente
- [ ] Usuario técnico con permisos mínimos + API key cargada en el hosting por el cliente
- [ ] V1–V10 ejecutadas y documentadas en `docs/odoo-verification.md`
- [ ] Escenario de inventario definido (§6)
- [ ] Proveedores de pago y métodos de entrega confirmados
- [ ] FEL / facturación confirmada
- [ ] Limpieza de datos acordada (duplicados, marcas, nombres con SKU)
- [ ] Revisión de la dirección de recogida de Click & Collect (posible dato privado)
