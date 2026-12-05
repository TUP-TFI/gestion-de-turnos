// Clases de Tailwind compartidas por las pantallas. Los valores salen de DESIGN.md.
export const LABEL_CLASSES = 'block text-sm font-medium text-ink'

// Sin margen arriba, para los inputs que van dentro de un contenedor que ya lo trae (PasswordInput).
export const INPUT_BASE_CLASSES =
  'h-10 w-full rounded-lg border border-hairline bg-white px-3 text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/50'

export const INPUT_CLASSES = `mt-1 ${INPUT_BASE_CLASSES}`

// Igual que INPUT_CLASSES pero sin alto fijo, para los textarea.
export const TEXTAREA_CLASSES =
  'mt-1 w-full rounded-lg border border-hairline bg-white px-3 py-2 text-ink focus:border-brand-light focus:outline-none focus:ring-2 focus:ring-brand-light/50'

export const ERROR_CLASSES =
  'rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'

export const SUCCESS_CLASSES =
  'rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700'

// Los botones no traen ancho: se agrega `w-full` donde haga falta. Sumar `w-auto` encima de `w-full` no
// sirve, porque en Tailwind gana la clase que aparece después en el CSS, no la última del className.
// El anillo de foco de los botones es focus-visible: con teclado se ve, y con el mouse no queda pegado después del
// clic, por ejemplo al cerrar un confirm(). Los inputs sí lo muestran siempre, para ver dónde se escribe.
export const PRIMARY_BUTTON_CLASSES =
  'inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-ink-active focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted'

export const SECONDARY_BUTTON_CLASSES =
  'inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-hairline bg-white px-4 text-sm font-semibold text-ink hover:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted'

// Botón principal de las acciones destructivas, como cancelar un turno. Va en un modal de confirmación.
export const DANGER_BUTTON_CLASSES =
  'inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted'

// Acción destructiva de 40px fuera de un modal, junto a un botón secundario (cancelar un turno en "Mis turnos"): borde y
// texto rojos, sin relleno, para que no pese más que la acción principal.
export const DANGER_OUTLINE_BUTTON_CLASSES =
  'inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light disabled:cursor-not-allowed disabled:border-hairline disabled:bg-hairline disabled:text-muted'

// Acciones de una fila de tabla: botón secundario compacto (32px). La variante de peligro es para
// las acciones destructivas, como desactivar una empresa.
export const ROW_BUTTON_CLASSES =
  'inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-hairline bg-white px-3 text-sm font-semibold text-ink hover:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted'

export const ROW_DANGER_BUTTON_CLASSES =
  'inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light disabled:cursor-not-allowed disabled:border-hairline disabled:bg-hairline disabled:text-muted'

export const FIELDSET_CLASSES =
  'space-y-4 rounded-xl border border-hairline bg-white p-4 shadow-sm sm:p-6'

// Tarjeta desplegable (<details>): igual que FIELDSET_CLASSES pero sin space-y, que con la tarjeta cerrada le dejaría
// margen abajo al <summary>. El contenido lleva su propio margen arriba.
export const COLLAPSIBLE_CARD_CLASSES =
  'rounded-xl border border-hairline bg-white p-4 shadow-sm sm:p-6'

// Contenedor de tabla o sección: borde y esquinas de card, sin padding, para que la barra de filtros, la tabla y el
// paginado lleguen hasta el borde. Quien lo usa pone el padding donde haga falta.
export const CARD_CLASSES = 'overflow-hidden rounded-xl border border-hairline bg-white'

// Encabezado de una card: título a la izquierda, acción a la derecha, separados del cuerpo por un divisor.
export const CARD_HEADER_CLASSES =
  'flex items-center justify-between gap-3 border-b border-hairline px-4 py-4 sm:px-6'

// Barra de filtros arriba de una tabla, dentro de la misma card.
export const FILTER_BAR_CLASSES =
  'flex flex-wrap items-end gap-4 border-b border-hairline px-4 py-4 sm:px-6'

// Pie de una card, con el paginado.
export const CARD_FOOTER_CLASSES = 'border-t border-hairline px-4 py-3 sm:px-6'

// Tarjetas de resumen del Inicio: etiqueta chica arriba y el dato grande abajo.
export const STAT_CARD_CLASSES =
  'rounded-xl border border-hairline bg-white p-4 sm:p-6'

export const STAT_LABEL_CLASSES = 'text-[13px] font-medium text-muted'

export const STAT_VALUE_CLASSES = 'mt-1 text-[28px] font-semibold text-ink'

// Navegación del panel en píldora. El tinte de la activa sale de `brand-light` con opacidad: no hay token nuevo.
export const NAV_LINK_CLASSES =
  'rounded-lg px-3 py-1.5 text-sm font-medium text-muted hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light'

export const NAV_LINK_ACTIVE_CLASSES =
  'rounded-lg bg-brand-light/15 px-3 py-1.5 text-sm font-semibold text-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light'

// Número del paso (1 y 2) delante del título de cada sección de la página pública.
export const STEP_NUMBER_CLASSES =
  'inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-white'

export const TABLE_WRAPPER_CLASSES =
  'overflow-x-auto rounded-xl border border-hairline bg-white'

export const TABLE_HEAD_CLASSES =
  'border-b border-hairline bg-surface-card text-ink'

export const TABLE_CELL_CLASSES = 'px-4 py-3'

export const BADGE_CLASSES =
  'inline-block rounded-full px-2.5 py-0.5 text-[13px] font-medium'

export const BADGE_VARIANT_CLASSES = {
  success: 'bg-emerald-50 text-emerald-700',
  neutral: 'bg-surface-card text-muted',
  warning: 'bg-amber-50 text-amber-700',
  info: 'bg-blue-50 text-blue-700',
}

export const LINK_CLASSES = 'font-medium text-ink hover:underline'

export const PAGE_TITLE_CLASSES = 'text-[22px] font-semibold text-ink'

export const CARD_TITLE_CLASSES = 'text-lg font-semibold text-ink'

export const MUTED_TEXT_CLASSES = 'text-sm text-muted'

// Encabezado de la página pública. Las variables las define companyThemeStyle, en el wrapper de la página.
export const COMPANY_BAND_CLASSES =
  'bg-(--company-accent) text-(--company-on-accent)'

// Botones sobre la banda: borde y fondo translúcidos del color de texto de la banda. Ese color ya contrasta con el de la
// empresa (blanco sobre oscuro, negro sobre claro), así que el botón se distingue con cualquier `primaryColor`. La base
// es solo el aspecto, sin cursor, hover ni foco, para las muestras de la vista previa de "Marca".
export const COMPANY_BAND_BUTTON_BASE_CLASSES =
  'inline-flex h-8 items-center justify-center rounded-lg border border-(--company-on-accent)/40 bg-(--company-on-accent)/10 px-3 text-sm font-semibold text-(--company-on-accent)'

export const COMPANY_BAND_BUTTON_CLASSES = `${COMPANY_BAND_BUTTON_BASE_CLASSES} cursor-pointer hover:bg-(--company-on-accent)/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-(--company-on-accent)`

// Contador dentro de un botón de la banda, como los turnos pendientes en "Mis turnos". Invierte los colores de la banda:
// el fondo es el color del texto y el texto es el de la empresa, así que contrasta con cualquier `primaryColor`.
export const COMPANY_BAND_BADGE_CLASSES =
  'ml-2 inline-flex min-w-5 items-center justify-center rounded-full bg-(--company-on-accent) px-1.5 text-[13px] font-semibold text-(--company-accent)'

// Botón principal con el color de la empresa. Sin hover propio: oscurecer un color cualquiera puede romper el contraste.
// La base es solo el aspecto, igual que en los botones de la banda.
export const COMPANY_BUTTON_BASE_CLASSES =
  'inline-flex h-10 items-center justify-center rounded-lg bg-(--company-accent) px-4 text-sm font-semibold text-(--company-on-accent)'

export const COMPANY_BUTTON_CLASSES = `${COMPANY_BUTTON_BASE_CLASSES} cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted`

// Tarjeta de servicio que se puede elegir. La elegida suma el borde con el color de la empresa.
export const SERVICE_CARD_CLASSES =
  'flex h-full w-full cursor-pointer flex-col gap-3 rounded-xl border bg-white p-4 text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light sm:p-6'

export const SERVICE_CARD_SELECTED_CLASSES =
  'border-(--company-accent) ring-2 ring-(--company-accent)'

export const SLOT_BUTTON_CLASSES =
  'inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-hairline bg-white text-sm font-semibold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light'

export const SLOT_BUTTON_SELECTED_CLASSES =
  'inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-(--company-accent) bg-(--company-accent) text-sm font-semibold text-(--company-on-accent) focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light focus-visible:ring-offset-2'

export const NOTICE_CLASSES =
  'rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700'

// Link dentro de un aviso de color (verde): siempre subrayado, porque ahí solo el color no lo distingue del texto
// (WCAG 1.4.1).
export const NOTICE_LINK_CLASSES = `${LINK_CLASSES} underline`

// Resultado de un buscador que se elige con un clic: un botón de ancho completo con el dato principal y, debajo, los
// secundarios (ClientSearch).
export const LIST_OPTION_BUTTON_CLASSES =
  'flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-lg border border-hairline bg-white px-3 py-2 text-left text-sm text-ink hover:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light'
