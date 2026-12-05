# Sistema de diseño

Guía visual del front: panel de sistema, panel de empresa y página pública de reserva. Los tokens viven en `src/styles/index.css` y las clases compartidas en `src/lib/formStyles.ts`.

## 1. Principios

- **Casi monocromático.** Negro, grises y blanco. El color de marca es solo un acento, así no choca con el `primaryColor` de cada empresa.
- **Plano.** Bordes de 1px en vez de sombras.
- **Sin modo oscuro** en el MVP.

## 2. Colores

| Token (Tailwind) | Valor | Uso |
| :--- | :--- | :--- |
| `ink` | `#111111` | Títulos, botón principal, links de acción |
| `ink-active` | `#242424` | Botón principal presionado o con hover |
| `body` | `#374151` | Texto de cuerpo |
| `muted` | `#6b7280` | Texto secundario, cargando, lista vacía, texto de botón deshabilitado |
| `hairline` | `#e5e7eb` | Bordes y fondo de botón deshabilitado |
| `surface` | `#f8f9fa` | Fondo de página |
| `surface-card` | `#f5f5f5` | Encabezado de tabla, hover de botón secundario, badge neutro |
| `white` | `#ffffff` | Cards, tablas, header, inputs |
| `brand` | `#356378` | Título del panel |
| `brand-dark` | `#2c5568` | Ítem activo de la navegación |
| `brand-light` | `#74a4bc` | Anillo de foco |

Semánticos (paleta de Tailwind, sin tokens propios): éxito `emerald`, advertencia `amber`, error `red`, turno confirmado `blue`.

**Qué evitar:** el acento `brand` nunca va en el botón principal; solo en el título del panel, la navegación activa, el foco y el ícono de la app (sección 14).

## 3. Tipografía

Inter para todo (paquete `@fontsource-variable/inter`, sin CDN).

| Uso | Tamaño / peso |
| :--- | :--- |
| Título de página | 22px / 600 |
| Título de card | 18px / 600 |
| Cuerpo | 14–16px / 400 |
| Etiquetas y badges | 13–14px / 500 |
| Botones | 14px / 600 |

No usar peso mayor a 600.

## 4. Radios, espaciado y elevación

- **Radios:** 8px en botones e inputs; 12px en cards y tablas; píldora en badges. Ningún radio de card mayor a 16px.
- **Espaciado:** base de 4px. Padding de cards: 24px (16px en mobile).
- **Elevación:** plana. Como mucho `shadow-sm` en cards.

## 5. Componentes

- **Botones e inputs:** 40px de alto (`h-10`). El `textarea` no lleva alto fijo.
- **Ancho de los botones:** por defecto, el del texto. Los botones que cierran un form o una tarjeta (guardar, iniciar sesión, activar) llevan `w-full`.
- **Botón principal:** fondo `ink`, texto blanco. Deshabilitado: fondo `hairline`, texto `muted`.
- **Botón secundario:** fondo blanco, borde `hairline`, texto `ink`.
- **Botones de fila (tablas):** secundario compacto de 32px (`h-8`), con borde, para que las acciones se distingan del texto. Todas las acciones de una fila van así, también "Editar". Las destructivas (desactivar, borrar, cancelar) llevan texto y borde rojos.
- **Foco:** anillo `brand-light`. En los inputs se ve siempre; en los botones, solo al navegar con teclado (`focus-visible`), para que no quede pegado después de un clic.
- **Contraseña:** `PasswordInput`, con un botón de ojo (`muted`) dentro del input, a la derecha, para mostrar y ocultar lo que se escribió. Al enviar el form vuelve a ocultarse.
- **Tarjeta desplegable:** `<details>` con `COLLAPSIBLE_CARD_CLASSES`. Cerrada muestra una línea de resumen; si adentro hay un error, se abre sola al guardar. La usa el horario semanal, un día por tarjeta.
- **Hover:** solo se oscurece el botón principal y se subraya el link. Sin otros efectos.
- **Links de acción:** `ink` con subrayado al hover.
- **Navegación del panel:** píldora de 8px de radio (`NAV_LINK_CLASSES`). La activa lleva fondo `brand-light` al 15 % con texto `brand-dark` y peso 600 (`NAV_LINK_ACTIVE_CLASSES`); las inactivas, `muted` y `brand` al pasar el mouse. Sin token nuevo.

## 6. Layout del panel

- Header blanco con borde inferior `hairline`.
- Ancho máximo `max-w-5xl` en el header y en el contenido.
- Alto mínimo del header de 64px (`min-h-16`). Título del panel en `brand`.
- Navegación en píldora (ver §5). En mobile hace `flex-wrap`: no hay menú hamburguesa.
- Los paneles de empresa y de superadmin comparten `PanelLayout`.

### Tarjetas de resumen

El Inicio muestra tres tarjetas (`STAT_CARD_CLASSES`) en una grilla `sm:grid-cols-3`: etiqueta de 13px / 500 en `muted` (`STAT_LABEL_CLASSES`) y el dato de 28px / 600 en `ink` (`STAT_VALUE_CLASSES`). Solo usan datos que ya trae el summary.

## 7. Tablas

Dentro de una card con borde (`overflow-x-auto` para mobile). Encabezado en `surface-card`, filas separadas por divisor `hairline`.

Las listas con filtros o paginado usan una sola card (`CARD_CLASSES`): arriba la barra de filtros (`FILTER_BAR_CLASSES`), después el total en `muted`, la tabla y, al pie, el paginado (`CARD_FOOTER_CLASSES`). Las secciones con título usan `CARD_HEADER_CLASSES`. En la columna de fecha, la hora va en `ink` 600 y la fecha debajo, en `muted`.

## 8. Estados de pantalla

- **Cargando:** texto `muted`.
- **Error:** alerta roja.
- **Lista vacía:** texto `muted` centrado.
- **Éxito:** alerta verde.

## 9. Badges de estado

Píldora de 13px / 500.

| Variante | Estados |
| :--- | :--- |
| `success` (verde) | Activo, completado |
| `neutral` (gris) | Inactivo, cancelado |
| `warning` (ámbar) | Pendiente de activación (admin) |
| `info` (azul) | Confirmado (turno `PENDING`) |

Sirve de guía para los estados de turnos.

## 10. Modal de confirmación

Para acciones destructivas (desactivar empresa, cancelar turno). El botón destructivo va en rojo (`DANGER_BUTTON_CLASSES`). Implementado en `CancelAppointmentModal` (cancelar turno, cliente) y `AdminCancelAppointmentModal` (cancelar turno, admin, con motivo opcional).

## 11. Página pública

El color de acción de la página pública `/{slug}` es el `primaryColor` de la empresa; si no tiene, el neutro (`ink`). El wrapper de la página lo aplica con `style`.

El color de texto sobre ese fondo es blanco si su contraste llega a 4.5 (AA de WCAG); si no, el que tenga más contraste entre blanco y negro (`lib/companyTheme.ts`). Los botones sobre la banda son compactos (32px), con borde (40 %) y fondo (10 %, 20 % al pasar el mouse) translúcidos del color de texto de la banda, y el texto de ese mismo color (`COMPANY_BAND_BUTTON_CLASSES`). Como ese color ya contrasta con el de la empresa, el botón se distingue sobre colores oscuros y claros. Un contador dentro de uno de esos botones (turnos pendientes en "Mis turnos") invierte los colores: fondo del color del texto y texto del color de la empresa (`COMPANY_BAND_BADGE_CLASSES`). Sin pendientes, no se muestra. El acento solo va en el botón principal, los elementos elegidos, la acción de elegir de cada tarjeta de servicio y la banda del encabezado. Debajo de la banda, el selector va a la izquierda y el horario de atención en una card a la derecha (en mobile, abajo). Cada paso del selector es una card con su número (`STEP_NUMBER_CLASSES`, círculo `ink` de 24px) delante del título: 1 "Elegí un servicio" y 2 "Elegí día y horario". La banda es angosta: logo, nombre y rubro a la izquierda, y las acciones a la derecha, que pasan abajo si no entran. La descripción va debajo de la banda.

## 11b. Banda compartida y "Mis turnos"

La banda de la empresa es el componente `CompanyBand`, que usan la página pública y "Mis turnos". Trae "Volver" (solo si la página le pasa `onBack`), logo, nombre y rubro, "Mis turnos" con el contador de pendientes, "Cerrar sesión" e "Iniciar sesión". Cada página decide a dónde vuelve: un link a la empresa desde "Mis turnos" armaría un bucle con el historial.

"Mis turnos" pide todos los turnos de una vez y los separa en el front, sin filtro de estado:

- **Próximos:** los pendientes, del más cercano al más lejano, una card por turno (`CARD_CLASSES`, en un `<ul>`). A la izquierda, el bloque de día y mes; al lado, "hora · duración", el servicio con su precio y el badge de estado. A la derecha, solo las acciones que se pueden usar: "Reprogramar" (`SECONDARY_BUTTON_CLASSES`) y "Cancelar" (`DANGER_OUTLINE_BUTTON_CLASSES`, 40px). Los motivos por los que no se puede (`blockedReasons`) van como aviso chico `muted` al pie de la card. Sin próximos: "No tenés turnos próximos" y un botón "Reservar un turno" (`COMPANY_BUTTON_CLASSES`).
- **Historial:** completados y cancelados, del más nuevo al más viejo, en una card con una línea por turno (fecha y hora, servicio y badge), sin acciones. Sin turnos en el historial, la sección no se muestra.

## 12. Buscador de cliente y avisos con link

`ClientSearch` es el patrón para elegir un registro buscando: un input con debounce de 300 ms y, debajo, los resultados como una lista de botones (`LIST_OPTION_BUTTON_CLASSES`) con el dato principal y los secundarios en `muted`. Sin texto no muestra nada, con pocos resultados avisa cuántos hay en total y no es un combobox ARIA: se recorre con Tab. Al elegir, quien lo usa muestra el registro elegido con un botón "Cambiar".

Un link dentro de un aviso de color (verde) va siempre subrayado (`NOTICE_LINK_CLASSES`): ahí solo el color no lo distingue del texto (WCAG 1.4.1). En los avisos que se cierran (`DismissibleNotice`), las acciones ("Ver en la agenda", "Avisar por WhatsApp") van en una fila debajo del texto, separadas entre sí, y no pegadas a la frase.

El total sobre una tabla paginada dice "N turnos" con una sola página, y "21–40 de 45 turnos" con más (`lib/pageRange.ts`).

## 13. Cómo usarlo

Toda pantalla nueva usa las constantes de `src/lib/formStyles.ts`. No se arman botones, inputs, tablas ni badges con clases sueltas. Si falta una variante, se agrega ahí.

## 14. Ícono de la app

El favicon (`public/favicon.svg`) es un calendario blanco sobre un cuadrado redondeado `brand`, con el encabezado y algunos días en `brand-light`. Es el mismo en el panel y en la página pública: identifica a la app, no a la empresa. El fondo sólido hace que se vea en pestañas claras y oscuras. `theme-color` en `index.html` usa el mismo `brand`, para la barra del navegador en el celular.
