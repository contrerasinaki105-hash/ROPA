# PROJECT_ARCHITECTURE.md — BIG & TALL · v2 (revisión estratégica)
**Fecha:** 29/11/2026 · **Estado:** arquitectura corregida, pendiente de aprobación · **Reemplaza a:** v1 del mismo día

> **Cambio de enfoque respecto a v1.** La v1 describía "un frontend que se conecta a Odoo". La v2 invierte el orden: **Odoo es el núcleo comercial y el sitio es una vitrina que no puede funcionar sin él.** No existe ningún dato comercial que viva fuera de Odoo. El frontend solo **presenta**, **pide** y **reenvía**.

---

## 1. Principios no negociables

| # | Principio | Consecuencia técnica |
|---|---|---|
| P1 | **Odoo es la única fuente de verdad** para productos, variantes, tallas, colores, precios, descuentos, inventario, almacenes, clientes, pedidos y estados | El frontend no tiene base de datos comercial. Toda pantalla comercial se alimenta del *Commerce Port* (§4) |
| P2 | **Integración desacoplada y lista antes del acceso** | La UI depende de una interfaz (`CommercePort`), no de Odoo. Hoy la implementa `DemoAdapter`; mañana `OdooAdapter`, sin tocar la UI |
| P3 | **Clasificación obligatoria de cada dato** | Cada objeto lleva `provenance: verified \| pending \| demo` y la UI lo muestra (§6) |
| P4 | **El servidor decide; el navegador muestra** | Precio, promoción, impuesto y existencia se recalculan contra Odoo antes de confirmar un pedido |
| P5 | **Credenciales solo en servidor** | La API key de Odoo nunca llega al navegador ni al repositorio |
| P6 | **Cero producción sin autorización** | Desarrollo contra base duplicada de Odoo; producción solo tras aprobación escrita |
| P7 | **Sin ERP paralelo** | El panel complementario (§9) solo cubre lo que Odoo no hace, y nunca edita datos comerciales |

---

## 2. Diagrama de arquitectura

```mermaid
flowchart LR
  subgraph Cliente["Navegador (móvil primero)"]
    UI["Páginas y componentes<br/>(Home, Catálogo, Producto,<br/>Carrito, Checkout, Cuenta)"]
    LS["Almacenamiento local<br/>favoritos · vistos · carrito invitado<br/>(solo IDs)"]
  end

  subgraph Edge["Next.js en hosting con CDN"]
    RSC["Render en servidor + ISR<br/>(SEO, velocidad)"]
    BFF["BFF: Route Handlers / Server Actions<br/>validación zod · rate limit · idempotencia"]
    PORT["CommercePort (interfaz)"]
    DEMO["DemoAdapter<br/>datos clasificados"]
    ODA["OdooAdapter<br/>transporte JSON-2 o JSON-RPC"]
    CACHE["Caché de lectura<br/>1 min – 30 min"]
    CMS["Contenido editorial<br/>(campañas, historia, guías)"]
  end

  subgraph Odoo["Odoo (núcleo comercial)"]
    API["API externa<br/>/json/2 (≥19) · /jsonrpc · /xmlrpc (14–21)"]
    CAT["Productos · variantes · atributos<br/>listas de precios · etiquetas"]
    STK["Inventario · almacenes · ubicaciones"]
    SO["Pedidos · clientes · entregas"]
    PAY["Proveedores de pago · portal del pedido"]
    ACC["Contabilidad · FEL (Infile)"]
  end

  UI -->|HTML/JSON| RSC
  UI -->|acciones| BFF
  UI <--> LS
  RSC --> PORT
  BFF --> PORT
  PORT -.->|COMMERCE_PROVIDER=demo| DEMO
  PORT -->|COMMERCE_PROVIDER=odoo| ODA
  ODA <--> CACHE
  ODA -->|HTTPS + API key (servidor)| API
  API --- CAT & STK & SO & PAY & ACC
  RSC --> CMS
  UI -.->|pago| PAY
```

**Lectura del diagrama:** el navegador nunca toca Odoo, salvo en un único punto: la **página de pago del portal de Odoo** vinculada al pedido (§7.4), para que el dinero y la conciliación vivan 100 % en Odoo.

---

## 3. Compatibilidad con versiones de Odoo

Investigación del 29/11/2026. Lo marcado **[VERIFICADO]** se comprobó contra el servidor del cliente.

| Escenario | API externa disponible | Autenticación | Módulos propios | Encaje con esta arquitectura |
|---|---|---|---|---|
| **Odoo Online saas~19.x (caso Big & Tall)** [VERIFICADO saas~19.3+e] | **JSON-2** `/json/2/<modelo>/<método>` [VERIFICADO responde 401 pidiendo Bearer]; `/jsonrpc` y `/xmlrpc/2` aún responden pero están **obsoletas** | API key, encabezado `Authorization: Bearer` | **No** (solo apps oficiales y Studio) | ✅ Total, **si el plan es Custom** (en Odoo Online la API externa no está incluida en One App Free ni Standard) |
| Odoo 19 Community/Enterprise (servidor propio u Odoo.sh) | JSON-2 + RPC obsoleto | API key Bearer | Sí | ✅ Total; además permite webhooks propios |
| Odoo 17–18 | `/jsonrpc` y `/xmlrpc/2` (no hay JSON-2) | Usuario + API key (las API keys existen desde 14.0) | Sí (no en Online) | ✅ Con `RpcTransport` |
| Odoo 14–16 | `/jsonrpc` y `/xmlrpc/2` | Usuario + API key | Sí (no en Online) | ✅ Con `RpcTransport`; diferencias de campos (§3.2) |
| ≤ 13 | RPC sin API keys | Usuario + contraseña | — | ⚠️ No recomendado (sin API keys, fuera de soporte) |

**Fechas de retiro del RPC antiguo:** Odoo anunció en 19.0 la obsolescencia de `/xmlrpc` y `/jsonrpc` con retiro previsto en Odoo 20; fuentes posteriores indican que se **pospuso a Odoo 22 / Odoo Online 21.1**. Decisión: **usar JSON-2 desde el día uno** cuando la versión sea ≥ 19, y RPC solo si el cliente estuviera en ≤ 18.

### 3.1 Cómo se adapta el código a cada versión
```ts
// lib/odoo/transport.ts — interfaz común; dos implementaciones
interface OdooTransport {
  call<T>(model: string, method: string, args: Record<string, unknown>): Promise<T>;
}
class Json2Transport implements OdooTransport { /* POST /json/2/{model}/{method}, Bearer */ }
class RpcTransport  implements OdooTransport { /* POST /jsonrpc service=object execute_kw */ }

// Selección: ODOO_API=json2|jsonrpc, o autodetección con /web/webclient/version_info
// (endpoint público; [VERIFICADO] responde server_serie "saas~19.3").
```

### 3.2 Diferencias de modelo entre versiones (a confirmar con `fields_get`)
El adaptador **no asume campos**: al arrancar ejecuta `fields_get` sobre cada modelo usado y construye un mapa de capacidades. Si un campo no existe, la función que lo necesita se desactiva y se registra, en vez de romper.

| Concepto | Diferencia conocida entre versiones | Estrategia |
|---|---|---|
| Producto almacenable | Hasta 17: `detailed_type`/`type='product'`; desde 18: `type` + `is_storable` | Detectar campo disponible |
| Descripción para eCommerce | Campos distintos según versión | Lista de candidatos, usar el primero que exista |
| Recoger en tienda | Módulo `website_sale_collect` [VERIFICADO activo en el cliente] | Solo si el módulo está instalado |
| Etiquetas de producto | `product.tag` (hoy usadas como marcas) [VERIFICADO en filtros] | Configurable: marca = etiqueta, atributo o campo Studio |

---

## 4. El Commerce Port: la frontera que hace posible "construir antes del acceso"

```ts
// lib/commerce/port.ts — la UI solo conoce esto
export interface CommercePort {
  // Catálogo
  listProducts(q: CatalogQuery): Promise<Page<ProductSummary>>;
  getProduct(slug: string): Promise<Product | null>;
  listCategories(): Promise<Category[]>;
  listBrands(): Promise<Brand[]>;
  search(term: string, opts?: SearchOpts): Promise<SearchSuggestions>;
  // Inventario
  getAvailability(variantIds: number[], opts?: { byStore?: boolean }): Promise<Availability[]>;
  listStores(): Promise<Store[]>;
  // Precio y carrito (siempre en servidor)
  priceCart(lines: CartLineInput[], ctx: PricingContext): Promise<PricedCart>;
  // Pedido
  createOrder(input: CheckoutInput, idempotencyKey: string): Promise<OrderHandoff>;
  getOrderStatus(ref: OrderRef, auth: CustomerAuth): Promise<OrderStatus>;
  // Capacidades reales del backend (qué se puede mostrar)
  capabilities(): Promise<Capabilities>; // p. ej. { stockByStore: false, pickup: true, ... }
}
```

**`capabilities()`** es clave: la UI **solo muestra lo que el backend realmente soporta**. Ejemplo: si Odoo no expone stock por sucursal, el bloque "Disponible en tienda" se oculta en vez de inventarse.

---

## 5. Estructura del repositorio

```
bigandtall-web/
├─ app/                     # Presentación (rutas)
├─ components/              # UI pura: no importa nada de lib/odoo
├─ lib/
│  ├─ commerce/             # Dominio: tipos, port, reglas (carrito, WhatsApp, recomendaciones)
│  ├─ odoo/                 # ÚNICO lugar que conoce Odoo: transport, adapter, mappers, contract tests
│  ├─ demo/                 # DemoAdapter + datasets clasificados (verified/pending/demo)
│  ├─ content/              # Contenido editorial (campañas, guías, historia)
│  ├─ security/             # rate limit, idempotencia, firma de webhooks, CSP
│  └─ config/               # env validado (zod), feature flags
├─ admin/                   # Panel complementario (§9), protegido
├─ tests/                   # e2e (Playwright), unitarias, contrato
└─ docs/adr/                # Registro de decisiones
```

---

## 6. Clasificación de datos (sistema obligatorio)

| Clase | Significa | Cómo se ve en la UI | Ejemplo hoy |
|---|---|---|---|
| `verified` | Dato real, con fuente y fecha | Normal; en entornos de revisión, sello discreto "Verificado · fuente · fecha" | 23 productos, precios y variantes leídos del sitio público el 29/11/2026 |
| `pending` | Dato real esperado pero sin confirmar | Marcador visible "[PENDIENTE: …]"; nunca se muestra un valor inventado | Existencias, stock por sucursal, métodos de pago, tablas de medidas |
| `demo` | Dato ficticio solo para mostrar el diseño | Sello **"Demostración"** en cada tarjeta y ficha; texto "[PRECIO DEMO]"; nunca fotografía que parezca oficial | Catálogo de mujer (no existe hoy), campañas editoriales |

```ts
type Provenance =
  | { kind: 'verified'; source: string; checkedAt: string }   // p. ej. 'bigandtall.com.gt/shop', '2026-11-29'
  | { kind: 'pending'; reason: string }
  | { kind: 'demo'; note?: string };
```

**Reglas:** (1) un entorno con `COMMERCE_PROVIDER=odoo` **rechaza** cargar cualquier objeto `demo`; (2) los datos `verified` de lectura pública caducan: al conectar Odoo se reemplazan por lectura directa; (3) reseñas: **no hay** reseñas en el sitio actual, así que el componente no se muestra hasta que existan reseñas reales.

---

## 7. Flujos de información

### 7.1 Catálogo y producto
```mermaid
sequenceDiagram
  participant N as Navegador
  participant S as Next.js (servidor)
  participant C as Caché
  participant O as Odoo
  N->>S: GET /men/camisas
  S->>C: ¿lista vigente?
  alt vigente (≤5 min)
    C-->>S: ProductSummary[]
  else vencida
    S->>O: product.template search_read (publicados, categoría)
    O-->>S: registros
    S->>C: guarda (5 min)
  end
  S-->>N: HTML (SEO)
  N->>S: cambia a "3XL · Azul"
  S->>O: precio + existencia de la variante (caché 30–60 s)
  O-->>S: datos
  S-->>N: precio, disponibilidad, imagen
```

### 7.2 Carrito → pedido → pago
```mermaid
sequenceDiagram
  participant N as Navegador
  participant S as BFF
  participant O as Odoo
  N->>S: Confirmar pedido (datos + idempotency-key)
  S->>S: valida (zod), rate limit
  S->>O: busca/crea res.partner
  S->>O: crea sale.order con líneas
  O-->>S: total con precios, promociones e impuestos de Odoo
  S->>O: verifica existencia por variante
  alt total o existencia cambiaron
    S-->>N: "El precio/la existencia cambió" → confirmar de nuevo
  else coincide
    S-->>N: redirección a la página de pago del portal de Odoo del pedido
    N->>O: paga con el proveedor configurado en Odoo
    O-->>N: vuelve a /checkout/confirmacion
    N->>S: consulta estado
    S->>O: sale.order state / pago
  end
```

### 7.3 Seguimiento de pedido
`Cuenta → Pedidos` lee `sale.order` (y sus entregas) del cliente autenticado. **Invitado:** número de pedido + correo → el BFF compara con Odoo y muestra el estado. Sin datos reales, la página no muestra estados ficticios.

### 7.4 Por qué el pago va en el portal de Odoo
En Odoo Online **no se pueden instalar módulos de terceros**, así que las pasarelas locales que existen como módulos de la tienda de apps (p. ej. BAC Credomatic) no se pueden añadir allí. Las opciones reales son: (a) los proveedores oficiales que Odoo trae y que operen en Guatemala; (b) transferencia/depósito y pago contra entrega, configurables en Odoo; (c) a futuro, pasarela local integrada en el BFF que registre el pago en Odoo vía API (más compleja y con conciliación). **La decisión depende de lo que el cliente tenga contratado** (ver CLIENT_INFORMATION_REQUIRED.md).

---

## 8. Dependencias

```mermaid
flowchart TD
  A["Plan Odoo con API externa"] --> B["Usuario técnico + API key"]
  B --> C["Base duplicada de prueba"]
  C --> D["Verificaciones V1–V12"]
  D --> E["OdooAdapter: catálogo"]
  D --> F["OdooAdapter: inventario"]
  G["Modelo de inventario confirmado"] --> F
  E --> H["Carrito con precios de Odoo"]
  F --> H
  I["Proveedores de pago en Odoo"] --> J["Checkout real"]
  K["Métodos de entrega y costos"] --> J
  L["FEL / NIT-CF"] --> J
  H --> J
  J --> M["Seguimiento de pedidos"]
  N["Tablas de medidas por marca"] --> O["Size Finder real"]
  P["Fotos/video autorizados"] --> Q["Hero y campañas finales"]
  R["Dirección de arte aprobada"] --> S["Desarrollo de componentes"]
  S --> E
```

**Lo que NO depende de Odoo y puede avanzar ya:** sistema visual, componentes, páginas con `DemoAdapter`, SEO técnico, accesibilidad, rendimiento, contenido editorial.

---

## 9. Panel complementario (solo lo que Odoo no cubre)

| Módulo | ¿Por qué no en Odoo? | Edita datos comerciales | Decisión |
|---|---|---|---|
| **Campañas editoriales** (imagen/video, texto, productos vinculados por ID de Odoo) | El editor de Odoo no gobierna el nuevo frontend | **No**: solo guarda IDs de producto | Recomendado (Fase 2) |
| **Guías de tallas por marca** (contenido validado por el cliente) | No es un modelo estándar de Odoo | No | Recomendado; alternativa: campos de Studio si el plan lo permite |
| **Banners y textos del sitio** | Contenido de presentación | No | Recomendado (puede ser un CMS ligero) |
| **Redirecciones SEO** | Pertenecen al frontend | No | Recomendado |
| Productos, precios, stock, pedidos, clientes | **Odoo ya lo hace** | — | ❌ No se construye |
| Reportes de ventas | Odoo ya los tiene | — | ❌ No se construye |

Acceso al panel: usuarios del personal con autenticación fuerte (2FA), registro de cambios. **Implementación sugerida:** un CMS sin cabeza ligero o un panel mínimo propio; se decide en Fase 2.

---

## 10. Stack

| Capa | Elección | Justificación |
|---|---|---|
| Framework | Next.js (App Router) + React + TypeScript | SSR/ISR para SEO, BFF integrado, imágenes optimizadas |
| Estilos | Tailwind CSS con tokens del DESIGN_SYSTEM | Consistencia; tokens en variables CSS |
| Animación | GSAP (ScrollTrigger, SplitText) + Lenis en escritorio | Un solo motor; gratuito para uso comercial |
| Framer Motion | Solo si un componente React lo justifica | Evitar dos motores |
| Three.js | No en esta fase | No mejora la venta; pesa en móvil |
| Validación | zod | Entradas y respuestas de Odoo |
| Pruebas | Playwright (e2e), Vitest (unidad), pruebas de contrato contra Odoo de prueba | Ver SECURITY_AND_QA_PLAN.md |
| Analítica | GA4 con modo de consentimiento | Ver §11 |
| Errores | Servicio de monitoreo (p. ej. Sentry) | Fallas de integración visibles |
| Hosting | Plataforma con soporte nativo de Next.js | ISR y CDN |

---

## 11. SEO, analítica y rendimiento (resumen; detalle en SECURITY_AND_QA_PLAN.md)

- **SEO:** metadatos por página, canonical, sitemap con productos/categorías/marcas, robots, **URLs `/shop/<slug>-<id>` conservadas** o redirecciones 301 una a una.
- **Datos estructurados:** `ClothingStore` + `LocalBusiness` por sucursal, `ProductGroup`/`Product` con `offers` **solo con precio y disponibilidad reales**, `BreadcrumbList`. Nunca `aggregateRating` sin reseñas reales.
- **GA4:** eventos de comercio electrónico (`view_item_list`, `view_item`, `add_to_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase`) — `purchase` se dispara **solo** cuando Odoo confirma el pedido. Consent Mode v2.
- **Core Web Vitals (móvil 4G):** LCP < 2.5 s, INP < 200 ms, CLS < 0.1.
- **Imágenes:** Odoo ya sirve tamaños `image_128` a `image_1920` [VERIFICADO]; el frontend usa `srcset` y AVIF/WebP vía optimizador.
- **Video del hero:** MP4 H.264 720p ≤ 2.5 MB en móvil, 1080p ≤ 5 MB en escritorio, póster WebP, sin audio, arranca después del primer pintado, no se carga con ahorro de datos ni con "reducir movimiento".
