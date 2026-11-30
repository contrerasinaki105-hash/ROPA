# E-COMMERCE_FEATURES.md — BIG & TALL
**Fecha:** 29/11/2026 · Cada función indica **de dónde salen sus datos**, **qué depende de Odoo** y **qué hay hoy en el prototipo**.

Leyenda de estado en el prototipo:
- ✅ **Funcional con datos verificados** (lectura pública del 29/11/2026)
- 🟡 **Funcional con datos de demostración**, marcado como tal
- ⏸ **Diseñado, bloqueado por un dato pendiente** (se muestra el aviso, nunca un valor inventado)
- 📄 **Solo documentado** (fase posterior)

---

## Resumen

| Función | Fuente de verdad | Depende de | Prototipo |
|---|---|---|---|
| A. Personal Shopper | Odoo (catálogo, variantes, precios) | Catálogo vía API | ✅ con los 23 productos verificados |
| B. Size Finder | Tablas de medidas validadas por el cliente | Tablas por marca | ⏸ motor listo; sin tabla verificada no recomienda |
| C. Stock por sucursal | Odoo (`stock.quant` por almacén/ubicación) | `capabilities.stockByStore` | ⏸ bloque con "pendiente de Odoo" |
| D. Wishlist | Navegador (invitado) / Odoo (registrado, si se sincroniza) | — | ✅ |
| E. Recently Viewed | Navegador (solo IDs) | — | ✅ |
| F. Order Tracking | Odoo (`sale.order`, entregas) | API + cliente autenticado | 📄 (no se muestra ningún estado ficticio) |
| G. Editorial Shopping | Panel de campañas (IDs) + Odoo (producto, precio) | Fotos de campaña | 🟡 campaña demo con productos verificados |
| H. Smart Search | Odoo (búsqueda) + índice en caché | Catálogo vía API | ✅ sobre los datos verificados |
| Carrito | Odoo (precio final) | API | ✅ cálculo estimado, marcado "lo confirma Odoo" |
| Checkout invitado / cuenta | Odoo (partner, pedido, pago) | Plan Custom, pagos, entregas, FEL | ⏸ formulario y validación funcionales; envío bloqueado con explicación |
| WhatsApp desde producto | Configuración (número oficial) | Confirmar número | ✅ mensaje con producto, color, talla, precio y enlace |

---

## A. Personal Shopper
**Objetivo:** que un cliente que no sabe por dónde empezar llegue a 6–12 prendas que sí le quedan y caben en su presupuesto.

**Flujo (4 pasos, ≤ 30 segundos):**
1. ¿Para quién? Hombre / Mujer (Mujer se habilita cuando exista catálogo real).
2. ¿Qué buscas? Categorías reales de Odoo (Camisas, Playeras y Polos, Pantalones, Pantalonetas, Suéteres y Chaquetas, Ropa interior y Accesorios).
3. ¿Tu talla? Valores reales de los atributos **Talla** (1XL–6XL) o **Talla numérica** (38–62). Enlace al Size Finder si no la sabe.
4. ¿Presupuesto? Rango en Q con los mínimos y máximos reales del catálogo.

**Resultado:** catálogo filtrado (misma URL compartible `?cat=…&talla=…&max=…`). **Sin IA generativa en Fase 1**: reglas transparentes sobre datos de Odoo. En Fase 2 se puede ordenar por "más vendidos" calculado desde Odoo.

**Regla:** si no hay resultados, se dice claramente y se ofrece WhatsApp con un mensaje que incluye las preferencias elegidas.

## B. Size Finder
**Objetivo:** recomendar talla por marca y tipo de prenda **solo con medidas verificadas**.

- **Entradas:** pecho, cintura, cadera, largo de pierna (cm o pulgadas), tipo de prenda, marca.
- **Motor:** compara las medidas con la tabla de la marca; devuelve talla recomendada, alternativa y nota de ajuste (Regular, Semi-Ajustado, Amplio — valores reales del atributo "Corte").
- **Sin tabla verificada:** el motor **no recomienda**; muestra "Aún no tenemos la guía oficial de esta marca" + WhatsApp. En el prototipo hay una tabla **de demostración** solo para ver el diseño, con sello visible.
- **Datos:** tabla por marca en el panel complementario (o campos de Studio), con fuente y fecha.

## C. Stock por sucursal
- **Fuente:** existencias por almacén/ubicación de Odoo; escenario (centralizado, por sucursal o central con ubicaciones) confirmado en la verificación V13.
- **Presentación:** "Guatemala (zona 11): Disponible / Agotado" — sin cantidades exactas salvo decisión del cliente.
- **Recoger en tienda:** usa el método `in_store` ya configurado en Odoo [VERIFICADO].
- **Si `stockByStore = false`:** el bloque se oculta y solo se muestra disponibilidad general.

## D. Wishlist
- Invitado: IDs en `localStorage`. Registrado: Odoo tiene lista de deseos (`/shop/wishlist` [VERIFICADO]); sincronizar si la API lo permite (a verificar).
- Corazón en tarjeta y ficha; contador en el header; página de favoritos.

## E. Recently Viewed
- Últimos 12 productos vistos (solo IDs, en el navegador). Se muestra en la ficha y en la Home. Precios y disponibilidad se vuelven a pedir a Odoo al mostrarlos.

## F. Order Tracking
- Registrado: lista de pedidos y detalle (estado del pedido, estado de la entrega, factura del portal de Odoo).
- Invitado: número de pedido + correo.
- **Estados mostrados = estados reales de Odoo** traducidos a lenguaje simple (p. ej. "Recibido", "En preparación", "Enviado", "Entregado"). Mapeo exacto tras V14.

## G. Editorial Shopping
- Campaña = imagen o video + texto + **productos vinculados por ID de Odoo**.
- Puntos sobre la imagen (escritorio) y carrusel de productos (móvil). Cada producto muestra precio y disponibilidad actuales de Odoo; si un producto se despublica, desaparece de la campaña sola.
- Prototipo: campaña de **demostración** (sin fotos oficiales) vinculada a productos **verificados**.

## H. Smart Search
- Sugerencias al escribir (desde 2 letras): categorías, marcas y productos; tolera acentos y mayúsculas ("sueter" encuentra "Suéter").
- Búsquedas por talla ("3xl"), color ("azul") y marca.
- Fase 1: búsqueda sobre el catálogo cacheado desde Odoo. Fase 2 opcional: motor de búsqueda dedicado si el volumen lo exige.
- Sin resultados: sugerencias de categorías + WhatsApp.

## Carrito
- Agregar, quitar, cambiar cantidad, cambiar variante.
- Subtotal **estimado** en el navegador, con la leyenda "El total final lo calcula Odoo al confirmar".
- Al abrir el checkout, el servidor recalcula precios, promociones y existencia contra Odoo.

## Checkout
**Modalidades:** invitado y cuenta registrada.

**Campos:** nombre, apellido, correo, teléfono (+502), dirección, departamento (22 departamentos), municipio, referencias, método de entrega, método de pago, NIT o CF, nombre para la factura.

**Validación:** en el navegador para ayudar; en el servidor para decidir. Teléfono de 8 dígitos; NIT con dígito verificador (algoritmo módulo 11 de la SAT) o "CF".

**Métodos de entrega y pago:** se leen de Odoo. **Mientras no haya conexión, el prototipo no muestra métodos inventados**: indica "Se cargarán desde Odoo" y el botón de confirmar explica por qué está bloqueado.

## WhatsApp desde producto
Mensaje prellenado: producto, marca, color, talla, precio mostrado y enlace. Número oficial en configuración (hoy publicado +502 4134-7084, **por confirmar** para ventas). Variante: desde el carrito, con el resumen de prendas.
