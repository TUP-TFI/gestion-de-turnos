import { useRef, useState } from 'react'
import type { QueryKey } from '@tanstack/react-query'
import { ApiRequestError } from '../api/client'
import {
  BADGE_CLASSES,
  BADGE_VARIANT_CLASSES,
  CARD_CLASSES,
  CARD_HEADER_CLASSES,
  CARD_TITLE_CLASSES,
  COMPANY_BUTTON_CLASSES,
  INPUT_CLASSES,
  LABEL_CLASSES,
  MUTED_TEXT_CLASSES,
  NOTICE_CLASSES,
  SERVICE_CARD_CLASSES,
  SERVICE_CARD_SELECTED_CLASSES,
  STEP_NUMBER_CLASSES,
} from '../lib/formStyles'
import type {
  Availability,
  PublicService,
  SlotSelection,
} from '../types/PublicCompany'
import { SlotPicker } from './SlotPicker'

const PRICE_FORMAT = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
})

// Con pocos servicios se ven todos de un vistazo y el buscador sobra.
const SEARCH_MIN_SERVICES = 7

// Minúsculas y sin tildes, para que "depilacion" encuentre "Depilación".
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
}

interface ServiceSlotPickerProps {
  services: PublicService[]
  timezone: string
  queryKey: (serviceId: string, date: string) => QueryKey
  fetchAvailability: (serviceId: string, date: string) => Promise<Availability>
  onSelect: (selection: SlotSelection) => void
  // Para que quien lo usa reaccione a un error de los horarios, por ejemplo recargando sus datos.
  onAvailabilityError?: (error: Error) => void
}

// Elige servicio, fecha y horario (US-06.2). No conoce la página: la fuente de horarios llega por props, para
// reutilizarlo al reprogramar y en la carga manual. Usa las variables de companyThemeStyle: va dentro de un wrapper
// que las defina.
export function ServiceSlotPicker({
  services,
  timezone,
  queryKey,
  fetchAvailability,
  onSelect,
  onAvailabilityError,
}: ServiceSlotPickerProps) {
  const [serviceId, setServiceId] = useState<string | null>(null)
  // Cada vez que se elige un servicio, también el que ya estaba elegido, el horario elegido se suelta.
  const [choice, setChoice] = useState(0)
  const [serviceGone, setServiceGone] = useState(false)
  const [search, setSearch] = useState('')
  const dateSectionRef = useRef<HTMLElement>(null)
  const dateInputRef = useRef<HTMLInputElement>(null)

  // Si el servicio dejó de estar en la lista, ya no cuenta como elegido.
  const service = services.find((item) => item.id === serviceId) ?? null

  // Filtra en el navegador: la página ya trae todos los servicios. El elegido sigue elegido aunque quede afuera.
  const showSearch = services.length >= SEARCH_MIN_SERVICES
  const query = normalize(search.trim())
  const visibleServices = query
    ? services.filter((item) =>
        normalize(`${item.name} ${item.description ?? ''}`).includes(query),
      )
    : services

  function handleAvailabilityError(error: Error) {
    onAvailabilityError?.(error)
    if (error instanceof ApiRequestError && error.code === 'SERVICE_NOT_FOUND') {
      setServiceId(null)
      setChoice((current) => current + 1)
      setServiceGone(true)
    }
  }

  function chooseService(id: string) {
    setServiceId(id)
    setChoice((current) => current + 1)
    setServiceGone(false)
    goToDateSection()
  }

  // Lleva al paso siguiente, también si el servicio ya estaba elegido. El foco queda en la fecha, sin abrir el
  // calendario.
  function goToDateSection() {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    dateSectionRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
    dateInputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="space-y-8">
      <section className={CARD_CLASSES}>
        <div className={CARD_HEADER_CLASSES}>
          <h2 className={`${CARD_TITLE_CLASSES} flex items-center gap-3`}>
            <span aria-hidden="true" className={STEP_NUMBER_CLASSES}>
              1
            </span>
            Elegí un servicio
          </h2>
        </div>
        <div className="space-y-4 p-4 sm:p-6">
          {serviceGone && (
            <p role="status" className={NOTICE_CLASSES}>
              Ese servicio ya no está disponible. Elegí otro.
            </p>
          )}

          {showSearch && (
            <div className="max-w-md">
              <label htmlFor="service-search" className={LABEL_CLASSES}>
                Buscar servicio
              </label>
              <input
                id="service-search"
                type="text"
                enterKeyHint="search"
                autoComplete="off"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={INPUT_CLASSES}
              />
            </div>
          )}

          {visibleServices.length === 0 && (
            <p className={MUTED_TEXT_CLASSES}>
              No hay servicios que coincidan con "{search.trim()}"
            </p>
          )}

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleServices.map((item) => {
              const isSelected = item.id === service?.id

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => chooseService(item.id)}
                    className={`${SERVICE_CARD_CLASSES} ${isSelected ? SERVICE_CARD_SELECTED_CLASSES : 'border-hairline'}`}
                  >
                    <span className={CARD_TITLE_CLASSES}>{item.name}</span>
                    {item.description && (
                      <span className="text-sm text-body">
                        {item.description}
                      </span>
                    )}
                    <span className="mt-auto flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xl font-semibold text-ink">
                        {PRICE_FORMAT.format(item.price)}
                      </span>
                      <span
                        className={`${BADGE_CLASSES} ${BADGE_VARIANT_CLASSES.neutral}`}
                      >
                        {item.durationMinutes} min
                      </span>
                    </span>
                    {/* Dentro del botón de la tarjeta: es un span para no anidar dos botones. */}
                    <span className={COMPANY_BUTTON_CLASSES}>
                      {isSelected ? '✓ Elegido' : 'Elegir'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section ref={dateSectionRef} className={CARD_CLASSES}>
        <div className={CARD_HEADER_CLASSES}>
          <h2 className={`${CARD_TITLE_CLASSES} flex items-center gap-3`}>
            <span aria-hidden="true" className={STEP_NUMBER_CLASSES}>
              2
            </span>
            {service
              ? `Elegí día y horario para ${service.name}`
              : 'Elegí día y horario'}
          </h2>
        </div>

        <div className="p-4 sm:p-6">
          <SlotPicker
            timezone={timezone}
            enabled={service !== null}
            disabledMessage="Elegí un servicio para ver sus horarios."
            scope={`${service?.id ?? ''}:${choice}`}
            queryKey={(day) => queryKey(service?.id ?? '', day)}
            fetchAvailability={(day) => fetchAvailability(service?.id ?? '', day)}
            summaryLabel={service?.name ?? ''}
            actionLabel="Reservar"
            onSelect={(startDateTime) => {
              if (service) {
                onSelect({ service, startDateTime })
              }
            }}
            onAvailabilityError={handleAvailabilityError}
            dateInputRef={dateInputRef}
          />
        </div>
      </section>
    </div>
  )
}
