import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { IntervalField } from '../../components/IntervalField'
import { useBusinessHours } from '../../hooks/useBusinessHours'
import { useSaveBusinessHours } from '../../hooks/useSaveBusinessHours'
import { DAY_OF_WEEK_LABELS, DAYS_OF_WEEK } from '../../lib/daysOfWeek'
import {
  COLLAPSIBLE_CARD_CLASSES,
  ERROR_CLASSES,
  INPUT_CLASSES,
  LABEL_CLASSES,
  MUTED_TEXT_CLASSES,
  PAGE_TITLE_CLASSES,
  PRIMARY_BUTTON_CLASSES,
  SECONDARY_BUTTON_CLASSES,
  SUCCESS_CLASSES,
} from '../../lib/formStyles'
import { handleInvalidField, resetFieldValidity } from '../../lib/formValidation'
import {
  FULL_DAY_END,
  FULL_DAY_LABEL,
  FULL_DAY_START,
  isFullDay,
} from '../../lib/fullDay'
import { describeStarts } from '../../lib/slotInterval'
import type { BusinessHours, DayOfWeek } from '../../types/BusinessHours'

// Franja mientras se edita. La key identifica la fila para React; el intervalo es texto para poder borrarlo
// y escribir otro número sin que aparezca un 0.
interface EditableSlot {
  key: string
  dayOfWeek: DayOfWeek
  startTime: string
  endTime: string
  intervalMinutes: string
}

type SlotField = 'startTime' | 'endTime' | 'intervalMinutes'

// El backend manda '09:00:00' y el input de hora espera '09:00'.
function toEditableSlot(hours: BusinessHours): EditableSlot {
  return {
    key: crypto.randomUUID(),
    dayOfWeek: hours.dayOfWeek,
    startTime: hours.startTime.slice(0, 5),
    endTime: hours.endTime.slice(0, 5),
    intervalMinutes: String(hours.intervalMinutes),
  }
}

// Error de cada franja, por su key.
type SlotErrors = Record<string, string>

// Las mismas reglas que ScheduleService.validate en el backend, pero juntando todos los errores para mostrar
// cada uno debajo de su franja. Las horas 'HH:mm' se comparan como texto. Dos franjas que se tocan
// (09:00–13:00 y 13:00–17:00) no se superponen.
function findSlotErrors(slots: EditableSlot[]): SlotErrors {
  const errors: SlotErrors = {}
  for (const day of DAYS_OF_WEEK) {
    const daySlots = slots.filter((slot) => slot.dayOfWeek === day)

    for (const slot of daySlots) {
      if (slot.endTime <= slot.startTime) {
        errors[slot.key] = 'La hora de fin tiene que ser posterior a la de inicio.'
      }
    }

    // Una franja sin rango válido no se compara. Cada una se compara con la que termina más tarde de las
    // anteriores, así una franja larga detecta todas las que se le meten adentro.
    const sorted = daySlots
      .filter((slot) => slot.endTime > slot.startTime)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
    let latest: EditableSlot | null = null
    for (const slot of sorted) {
      if (latest && slot.startTime < latest.endTime) {
        errors[slot.key] =
          `Se superpone con la franja de ${latest.startTime} a ${latest.endTime}.`
      }
      if (!latest || slot.endTime > latest.endTime) {
        latest = slot
      }
    }
  }
  return errors
}

// Lo que se lee en la línea del día cuando está cerrado el desplegable: "Cerrado", "Abierto las 24 horas" o las
// franjas en orden, por ejemplo "09:00 a 13:00 y 14:00 a 18:00".
function summarizeDay(daySlots: EditableSlot[]): string {
  if (daySlots.length === 0) {
    return 'Cerrado'
  }
  if (daySlots.length === 1 && isFullDay(daySlots[0].startTime, daySlots[0].endTime)) {
    return FULL_DAY_LABEL
  }
  const ranges = [...daySlots]
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((slot) => `${slot.startTime || '--:--'} a ${slot.endTime || '--:--'}`)
  if (ranges.length === 1) {
    return ranges[0]
  }
  return `${ranges.slice(0, -1).join(', ')} y ${ranges[ranges.length - 1]}`
}

export function BusinessHoursPage() {
  const { hours, error, isLoading } = useBusinessHours()

  if (isLoading) {
    return <p className={MUTED_TEXT_CLASSES}>Cargando...</p>
  }

  if (error) {
    return (
      <p role="alert" className={ERROR_CLASSES}>
        {error}
      </p>
    )
  }

  return <BusinessHoursForm initialHours={hours} />
}

function BusinessHoursForm({ initialHours }: { initialHours: BusinessHours[] }) {
  const [slots, setSlots] = useState(() => initialHours.map(toEditableSlot))
  const [slotErrors, setSlotErrors] = useState<SlotErrors>({})
  const [hasChanges, setHasChanges] = useState(false)
  const { save, saved, error, isLoading, reset } = useSaveBusinessHours()
  const hasSlotErrors = Object.keys(slotErrors).length > 0
  // Franjas que tenía cada día antes de marcarlo como abierto las 24 horas, para devolverlas al desmarcarlo.
  const slotsBeforeFullDay = useRef(new Map<DayOfWeek, EditableSlot[]>())
  // Días con el desplegable abierto. Arrancan todos cerrados: la página se lee como un resumen de la semana.
  const [openDays, setOpenDays] = useState<Set<DayOfWeek>>(() => new Set())

  function setDayOpen(day: DayOfWeek, isOpen: boolean) {
    setOpenDays((current) => {
      if (current.has(day) === isOpen) {
        return current
      }
      const next = new Set(current)
      if (isOpen) {
        next.add(day)
      } else {
        next.delete(day)
      }
      return next
    })
  }

  // Un campo vacío dentro de un día cerrado: el navegador no puede mostrar su aviso en un campo oculto, y el botón
  // parecería no hacer nada. Se abre el día antes de que el navegador lo enfoque; onToggle lo pasa después al estado.
  function handleInvalid(event: FormEvent<HTMLFormElement>) {
    const dayDetails = (event.target as HTMLElement).closest('details')
    if (dayDetails) {
      dayDetails.open = true
    }
    handleInvalidField(event)
  }

  // Al cambiar el horario aparece el botón de guardar y se borran el resultado del último guardado y los
  // errores de cada franja.
  function markChanged() {
    setHasChanges(true)
    reset()
    setSlotErrors({})
  }

  function addSlot(day: DayOfWeek) {
    markChanged()
    setSlots((current) => [
      ...current,
      {
        key: crypto.randomUUID(),
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '18:00',
        intervalMinutes: '30',
      },
    ])
  }

  function updateSlot(key: string, field: SlotField, value: string) {
    markChanged()
    setSlots((current) =>
      current.map((slot) => (slot.key === key ? { ...slot, [field]: value } : slot)),
    )
  }

  function removeSlot(key: string) {
    markChanged()
    setSlots((current) => current.filter((slot) => slot.key !== key))
  }

  // Abrir las 24 horas reemplaza las franjas del día por una sola de 00:00 a 23:59: cualquier otra se superpondría.
  // Al desmarcarlo vuelven las franjas que tenía el día antes de marcarlo: ninguna si estaba cerrado, o las dos de
  // una jornada partida. Si el día ya venía abierto las 24 horas del backend, no hay franjas que devolver y vuelve a
  // la franja por defecto. Al marcarlo se conserva el intervalo que tenía el día.
  function setFullDay(day: DayOfWeek, isOpenAllDay: boolean) {
    const daySlots = slots.filter((slot) => slot.dayOfWeek === day)
    const otherSlots = slots.filter((slot) => slot.dayOfWeek !== day)
    markChanged()

    if (isOpenAllDay) {
      slotsBeforeFullDay.current.set(day, daySlots)
      setSlots([
        ...otherSlots,
        {
          key: crypto.randomUUID(),
          dayOfWeek: day,
          startTime: FULL_DAY_START,
          endTime: FULL_DAY_END,
          intervalMinutes: daySlots[0]?.intervalMinutes ?? '30',
        },
      ])
      return
    }

    const previousSlots = slotsBeforeFullDay.current.get(day)
    slotsBeforeFullDay.current.delete(day)
    setSlots([
      ...otherSlots,
      ...(previousSlots ?? [
        {
          key: crypto.randomUUID(),
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '18:00',
          intervalMinutes: daySlots[0]?.intervalMinutes ?? '30',
        },
      ]),
    ])
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = findSlotErrors(slots)
    setSlotErrors(errors)
    if (Object.keys(errors).length > 0) {
      // Se abren los días con error, para que se vea el mensaje debajo de cada franja.
      const daysWithErrors = slots.filter((slot) => errors[slot.key]).map((slot) => slot.dayOfWeek)
      setOpenDays((current) => new Set([...current, ...daysWithErrors]))
      return
    }
    save(
      slots.map(({ dayOfWeek, startTime, endTime, intervalMinutes }) => ({
        dayOfWeek,
        startTime,
        endTime,
        intervalMinutes: Number(intervalMinutes),
      })),
    )
  }

  return (
    <form
      className="space-y-6"
      onSubmit={handleSubmit}
      onInvalidCapture={handleInvalid}
      onInputCapture={resetFieldValidity}
    >
      <div className="space-y-1">
        <h2 className={PAGE_TITLE_CLASSES}>Horario semanal</h2>
        <p className={MUTED_TEXT_CLASSES}>
          Un día sin franjas queda cerrado. Si cerrás a medianoche, poné 23:59. Un servicio que dura más que el
          tiempo entre turnos usa varios seguidos.
        </p>
      </div>

      {DAYS_OF_WEEK.map((day) => {
        const daySlots = slots.filter((slot) => slot.dayOfWeek === day)
        // Se deduce de las franjas, sin un dato aparte: un día con una sola franja de 00:00 a 23:59 está abierto
        // las 24 horas, también si se cargó a mano.
        const fullDaySlot =
          daySlots.length === 1 && isFullDay(daySlots[0].startTime, daySlots[0].endTime)
            ? daySlots[0]
            : null
        const hasDayErrors = daySlots.some((slot) => slotErrors[slot.key])
        return (
          <details
            key={day}
            open={openDays.has(day)}
            onToggle={(event) => setDayOpen(day, event.currentTarget.open)}
            className={COLLAPSIBLE_CARD_CLASSES}
          >
            <summary className="cursor-pointer rounded text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light">
              <span className="font-semibold text-ink">{DAY_OF_WEEK_LABELS[day]}</span>
              <span className="text-muted"> · {summarizeDay(daySlots)}</span>
              {hasDayErrors && <span className="font-medium text-red-700"> · Revisar</span>}
            </summary>

            <fieldset className="mt-4 space-y-4">
              <legend className="sr-only">{DAY_OF_WEEK_LABELS[day]}</legend>

              {/* Primero la decisión del día y después el detalle, igual que "Cerrado todo el día" en las excepciones. */}
              <div className="flex items-center gap-2">
                <input
                  id={`${day}-full-day`}
                  type="checkbox"
                  checked={fullDaySlot !== null}
                  onChange={(event) => setFullDay(day, event.target.checked)}
                  className="h-4 w-4"
                />
                <label htmlFor={`${day}-full-day`} className="text-sm text-ink">
                  {FULL_DAY_LABEL}
                </label>
              </div>

              {fullDaySlot ? (
                <div className="space-y-2">
                  <div className="sm:w-1/3">
                    <IntervalField
                      id={`${fullDaySlot.key}-interval`}
                      value={fullDaySlot.intervalMinutes}
                      onChange={(value) => updateSlot(fullDaySlot.key, 'intervalMinutes', value)}
                    />
                  </div>
                  <SlotPreview slot={fullDaySlot} />
                </div>
              ) : (
                <>
                  {daySlots.length === 0 && <p className={MUTED_TEXT_CLASSES}>Cerrado</p>}

                  {daySlots.map((slot) => (
                    <div key={slot.key} className="space-y-2">
                      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
                        <div>
                          <label htmlFor={`${slot.key}-start`} className={LABEL_CLASSES}>
                            Desde *
                          </label>
                          <input
                            id={`${slot.key}-start`}
                            type="time"
                            required
                            value={slot.startTime}
                            onChange={(event) => updateSlot(slot.key, 'startTime', event.target.value)}
                            className={INPUT_CLASSES}
                          />
                        </div>
                        <div>
                          <label htmlFor={`${slot.key}-end`} className={LABEL_CLASSES}>
                            Hasta *
                          </label>
                          <input
                            id={`${slot.key}-end`}
                            type="time"
                            required
                            value={slot.endTime}
                            onChange={(event) => updateSlot(slot.key, 'endTime', event.target.value)}
                            className={INPUT_CLASSES}
                          />
                        </div>
                        <IntervalField
                          id={`${slot.key}-interval`}
                          value={slot.intervalMinutes}
                          onChange={(value) => updateSlot(slot.key, 'intervalMinutes', value)}
                        />
                        <button
                          type="button"
                          onClick={() => removeSlot(slot.key)}
                          className={SECONDARY_BUTTON_CLASSES}
                        >
                          Quitar
                        </button>
                      </div>
                      {/* Con error, el mensaje ya dice qué corregir: la vista previa no aporta. */}
                      {!slotErrors[slot.key] && <SlotPreview slot={slot} />}
                      {slotErrors[slot.key] && (
                        <p role="alert" className={ERROR_CLASSES}>
                          {slotErrors[slot.key]}
                        </p>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addSlot(day)}
                    className={SECONDARY_BUTTON_CLASSES}
                  >
                    Agregar franja
                  </button>
                </>
              )}
            </fieldset>
          </details>
        )
      })}

      {hasSlotErrors && (
        <p role="alert" className={ERROR_CLASSES}>
          Hay errores en el horario. Revisá los días marcados.
        </p>
      )}

      {error && (
        <p role="alert" className={ERROR_CLASSES}>
          {error}
        </p>
      )}

      {saved && (
        <p role="status" className={SUCCESS_CLASSES}>
          Horario guardado
        </p>
      )}

      {/* Solo con cambios sin guardar: si no, la pantalla muestra el horario como está. */}
      {hasChanges && !saved && (
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full ${PRIMARY_BUTTON_CLASSES}`}
        >
          {isLoading ? 'Guardando...' : 'Guardar cambios'}
        </button>
      )}
    </form>
  )
}

// Horarios de inicio que genera la franja, debajo de sus campos. Se actualiza mientras el admin escribe.
function SlotPreview({ slot }: { slot: EditableSlot }) {
  const preview = describeStarts(slot.startTime, slot.endTime, slot.intervalMinutes)
  return preview ? <p className={MUTED_TEXT_CLASSES}>{preview}</p> : null
}
