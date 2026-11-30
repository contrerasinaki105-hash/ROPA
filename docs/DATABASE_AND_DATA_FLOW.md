# DATABASE_AND_DATA_FLOW.md — BIG & TALL
**Etapa:** 2 — Arquitectura · **Fecha:** 29/11/2026

## 1. Postura: no hay base de datos comercial propia

El nuevo sitio **no tiene una base de datos de productos, precios, inventario, pedidos ni clientes**. Esa información vive y se edita solo en Odoo. El frontend guarda únicamente lo técnico e indispensable:

| Almacén | Qué guarda | Qué NUNCA guarda | Duración |
|---|---|---|---|
| Caché del servidor (ISR / Data Cache) | Copias de lectura de catálogo, categorías, marcas | Pedidos, datos personales | 1–30 min (ver §4) |
| Cookie firmada `bt_cart` | ID del carrito (o del `sale.order` en borrador) | Precios, datos personales | 30 días |
| Cookie de sesión `bt_session` (HttpOnly) | ID de sesión del cliente autenticado | Contraseñas, tokens de Odoo | Sesión / 14 días |
| `localStorage` del navegador | Favoritos y "vistos recientemente" de invitados (solo IDs de producto) | Precios, existencias, datos personales | Hasta que el usuario limpie |
| Almacén clave-valor efímero (opcional, p. ej. Redis/KV) | Líneas del carrito antes del checkout; límites de tasa; claves de idempotencia | Datos de pago | Horas / días |
| Registros (logs) | Errores, latencias, IDs técnicos | Tarjetas, contraseñas, correo completo | 30 días |

> Si el carrito se maneja directamente como `sale.order` en borrador en Odoo (decisión tras la prueba V6 del plan de integración), el almacén clave-valor no es necesario para el carrito.

---

## 2. Tipos de dominio (`lib/commerce/types.ts`)

Son la forma en que el frontend entiende los datos. **Se llenan desde Odoo** (o desde el proveedor de demostración, marcado).

```ts
type Money = { amount: number; currency: 'GTQ' };          // Q, símbolo después (como en Odoo)

interface ProductSummary {
  id: number;                 // product.template id
  slug: string;               // conserva el slug actual de Odoo
  name: string;
  brand?: string;             // desde product.tag (hoy "Etiquetas")
  categoryPath: string[];     // product.public.category
  gender?: 'men' | 'women';   // derivado de la categoría raíz, si existe
  image: ImageRef; imageAlt?: ImageRef;
  price: Money; compareAt?: Money;   // compareAt solo si Odoo trae un descuento real
  availability: 'in_stock' | 'out_of_stock' | 'unknown';
  swatches: { attribute: string; values: string[] }[];
  source: 'odoo' | 'demo';    // la UI muestra un sello si es 'demo'
}

interface Variant {
  id: number;                 // product.product id
  sku?: string;
  options: Record<string, string>;   // { Talla: '3XL', Color: 'Azul', Largo: '30' }
  price: Money; compareAt?: Money;
  image?: ImageRef;
  availability: Availability;
}

interface Availability {
  variantId: number;
  online: 'in_stock' | 'out_of_stock' | 'unknown';
  byStore?: { storeId: string; status: 'in_stock' | 'out_of_stock' }[];   // solo si INVENTORY.mode lo permite
  checkedAt: string;          // ISO, para mostrar frescura si se quiere
}

interface CartLine { variantId: number; quantity: number }
interface PricedCart {
  lines: (CartLine & { unitPrice: Money; subtotal: Money; discount?: Money; available: boolean })[];
  subtotal: Money; discounts: Money; shipping?: Money; taxes?: Money; total: Money;
  pricedBy: 'odoo';           // nunca 'client'
}
```

---

## 3. Flujos

### 3.1 Lectura de catálogo
```
Visitante ─▶ /men/camisas ─▶ ¿caché vigente? ─sí─▶ HTML
                                  │ no
                                  ▼
                         OdooProvider.listProducts()
                                  ▼
                      JSON-2 search_read (product.template, filtros)
                                  ▼
                       mapper → ProductSummary[] → caché (5 min) → HTML
```

### 3.2 Cambio de variante en ficha de producto
```
Elige "3XL · Azul" ─▶ GET /api/availability?variant=… (BFF) ─▶ caché 30–60 s ─▶ Odoo (precio + existencia)
                    ◀─ { price, compareAt?, availability, image? } ─ actualiza galería, precio y botón
```

### 3.3 Agregar al carrito
```
Clic "Agregar" ─▶ Server Action addToCart(variantId, qty)
   ─▶ valida (zod) ─▶ consulta existencia en Odoo ─▶ ¿hay? ─no─▶ mensaje "Agotado en esta talla" + WhatsApp
                                                     │ sí
                                                     ▼
                         guarda línea (KV o sale.order borrador) ─▶ devuelve PricedCart recalculado por Odoo
```

### 3.4 Checkout
```
Datos del cliente ─▶ validación servidor ─▶ res.partner (buscar/crear) ─▶ sale.order (crear)
   ─▶ Odoo calcula total ─▶ BFF compara con el total mostrado ─▶ ¿difiere? ─sí─▶ se informa y se pide confirmar
                                                                  │ no
                                                                  ▼
                       redirige al pago del portal de Odoo ─▶ Odoo confirma y concilia ─▶ /checkout/confirmacion
```

### 3.5 Invalidación (Fase 2, si el plan lo permite)
```
Cambio en Odoo (producto/precio/stock) ─▶ Acción automatizada (webhook firmado HMAC) ─▶ /api/revalidate
   ─▶ verifica firma ─▶ revalidateTag('product:<id>') ─▶ siguiente visita ve el dato nuevo
```

---

## 4. Política de caché

| Dato | TTL | Motivo |
|---|---|---|
| Categorías, marcas, menú | 30 min | Cambian poco |
| Listados de catálogo | 5 min | Novedades y agotados |
| Ficha (texto, imágenes) | 10 min | — |
| Precio y existencia por variante | 30–60 s | Evitar vender lo que no hay |
| Carrito, checkout, cuenta | Sin caché | Siempre contra Odoo |

---

## 5. Datos de demostración

Mientras no haya acceso a Odoo, `DemoProvider` sirve un archivo `lib/demo/catalog.json`:
- Cada objeto lleva `source: 'demo'` y la UI muestra la etiqueta **"Demostración"** en tarjetas y ficha.
- Nombres de producto genéricos y precios marcados `[PRECIO DEMO]`, **o** datos públicos leídos del sitio actual con su fecha de lectura (29/11/2026) y la nota "se sincronizará desde Odoo".
- **Nunca se mezclan** demo y Odoo en un mismo entorno: la variable `COMMERCE_PROVIDER=demo|odoo` lo decide.

---

## 6. Datos personales

- Mínimo necesario para entregar el pedido: nombre, apellido, correo, teléfono, dirección, departamento, municipio, (NIT si se factura).
- Se envían a Odoo y no se conservan en el frontend tras crear el pedido.
- Ningún dato de tarjeta pasa por el frontend: el pago ocurre en el proveedor configurado en Odoo.
- Política de privacidad publicada y enlazada en el checkout.
