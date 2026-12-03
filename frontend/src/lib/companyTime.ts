// Fechas y horas en la zona de la empresa, nunca en la del navegador.

// Fecha de hoy en esa zona, con el formato YYYY-MM-DD que usan el input de fecha y el backend.
export function todayInZone(timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const part = (type: string) => parts.find((item) => item.type === type)?.value

  return `${part('year')}-${part('month')}-${part('day')}`
}

// Solo la hora de un instante UTC, para los botones de horario: 09:00.
export function formatTimeInZone(instant: string, timezone: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(instant))
}

// Solo la fecha de un instante UTC: 02/11/2026. Va en la tabla de turnos, arriba de la hora.
export function formatDateInZone(instant: string, timezone: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: timezone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(instant))
}

// Hoy en palabras, para el encabezado del Inicio: "sábado, 28 de noviembre".
export function formatTodayInZone(timezone: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: timezone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
}

// Día y mes cortos de un instante UTC, para el bloque de fecha de "Próximos turnos": { day: '02', month: 'nov' }.
export function formatDayMonthInZone(
  instant: string,
  timezone: string,
): { day: string; month: string } {
  const parts = new Intl.DateTimeFormat('es-AR', {
    timeZone: timezone,
    day: '2-digit',
    month: 'short',
  }).formatToParts(new Date(instant))
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? ''

  return { day: part('day'), month: part('month').replace('.', '') }
}

// Hora de un instante UTC con el día cuando no es hoy, para el "Próximo turno" del Inicio: "09:00", "Mañana 09:00" o
// "02/12 09:00". Los días se comparan en la zona de la empresa.
export function formatTimeWithDayInZone(
  instant: string,
  timezone: string,
): string {
  const time = formatTimeInZone(instant, timezone)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(instant))
  const part = (type: string) => parts.find((item) => item.type === type)?.value
  const day = `${part('year')}-${part('month')}-${part('day')}`

  const today = todayInZone(timezone)
  if (day === today) {
    return time
  }
  const tomorrow = new Date(`${today}T00:00:00Z`)
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)
  if (day === tomorrow.toISOString().slice(0, 10)) {
    return `Mañana ${time}`
  }
  return `${part('day')}/${part('month')} ${time}`
}

// Si el instante UTC es posterior a ahora.
export function isInFuture(instant: string): boolean {
  return new Date(instant).getTime() > Date.now()
}
