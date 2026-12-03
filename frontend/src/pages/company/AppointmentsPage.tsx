import { Link, useSearchParams } from 'react-router'
import { AdminCancelAppointmentModal } from '../../components/AdminCancelAppointmentModal'
import { AppointmentStatusBadge } from '../../components/AppointmentStatusBadge'
import { DismissibleNotice } from '../../components/DismissibleNotice'
import { NoticeWhatsAppLink } from '../../components/NoticeWhatsAppLink'
import { Pagination } from '../../components/Pagination'
import { WhatsAppLink } from '../../components/WhatsAppLink'
import { useBranding } from '../../hooks/useBranding'
import { useCancelCompanyAppointment } from '../../hooks/useCancelCompanyAppointment'
import { useCompanyAppointments } from '../../hooks/useCompanyAppointments'
import { usePageInRange } from '../../hooks/usePageInRange'
import { usePublicCompany } from '../../hooks/usePublicCompany'
import type { AppointmentFilters } from '../../api/companyAppointments'
import {
  CANCELLED_BY_LABELS,
  ORIGIN_LABELS,
  STATUS_LABELS,
} from '../../lib/appointmentLabels'
import { formatDateInZone, formatTimeInZone } from '../../lib/companyTime'
import { formatInCompanyZone } from '../../lib/formatInCompanyZone'
import { formatPageTotal } from '../../lib/pageRange'
import { telHref } from '../../lib/phoneLink'
import {
  APPOINTMENT_NOTICE_LABELS,
  appointmentNotice,
} from '../../lib/whatsappMessages'
import {
  CARD_CLASSES,
  ERROR_CLASSES,
  FILTER_BAR_CLASSES,
  INPUT_CLASSES,
  LABEL_CLASSES,
  LINK_CLASSES,
  MUTED_TEXT_CLASSES,
  PAGE_TITLE_CLASSES,
  PRIMARY_BUTTON_CLASSES,
  ROW_DANGER_BUTTON_CLASSES,
  SECONDARY_BUTTON_CLASSES,
  TABLE_CELL_CLASSES,
  TABLE_HEAD_CLASSES,
} from '../../lib/formStyles'
import type {
  AppointmentOrigin,
  AppointmentStatus,
} from '../../types/Appointment'

const PRICE_FORMAT = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
})

// La agenda abre en Confirmados. 'ALL' es solo del front y quiere decir "sin filtro": nunca viaja al back.
type StatusView = AppointmentStatus | 'ALL'

const DEFAULT_STATUS: StatusView = 'PENDING'

// Los filtros viven en la URL: se pueden recargar y compartir, y "volver" respeta el filtro. Un valor que no es
// de la lista se ignora y queda el de por defecto. Object.hasOwn y no `in`, que también acepta 'toString'.
function readStatus(params: URLSearchParams): StatusView {
  const status = params.get('status')
  if (status === 'ALL') {
    return 'ALL'
  }
  return status && Object.hasOwn(STATUS_LABELS, status)
    ? (status as AppointmentStatus)
    : DEFAULT_STATUS
}

function readFilters(
  params: URLSearchParams,
  statusView: StatusView,
): AppointmentFilters {
  const origin = params.get('origin')
  const rescheduled = params.get('rescheduled')

  return {
    status: statusView === 'ALL' ? undefined : statusView,
    origin:
      origin && Object.hasOwn(ORIGIN_LABELS, origin)
        ? (origin as AppointmentOrigin)
        : undefined,
    rescheduled:
      rescheduled === 'true' ? true : rescheduled === 'false' ? false : undefined,
  }
}

function readPage(params: URLSearchParams): number {
  const page = Number(params.get('page'))
  return Number.isInteger(page) && page > 0 ? page : 0
}

// Agenda del admin: todos los turnos de la empresa, con filtros y paginado (US-09.2).
export function AppointmentsPage() {
  const [params, setParams] = useSearchParams()
  const statusView = readStatus(params)
  const filters = readFilters(params, statusView)
  const page = readPage(params)
  const {
    branding,
    error: brandingError,
    isLoading: isLoadingBranding,
  } = useBranding()
  const {
    appointments,
    error: appointmentsError,
    isLoading: isLoadingAppointments,
    isFetching,
  } = useCompanyAppointments(filters, page)
  // El nombre de la empresa sale de la página pública: sin él no hay mensajes de WhatsApp, pero la tabla funciona.
  const { company } = usePublicCompany(branding?.slug)
  const cancel = useCancelCompanyAppointment()

  // Corrige la URL si pide una página que ya no existe.
  const isOutOfRange = usePageInRange(appointments, page)

  // Cambiar un filtro vuelve a la primera página. Sin valor, el filtro sale de la URL.
  function changeFilter(name: string, value: string) {
    cancel.dismissNotice()
    const next = new URLSearchParams(params)
    // La URL de la vista por defecto no lleva el filtro.
    if (value && !(name === 'status' && value === DEFAULT_STATUS)) {
      next.set(name, value)
    } else {
      next.delete(name)
    }
    next.delete('page')
    setParams(next)
  }

  function clearFilters() {
    cancel.dismissNotice()
    setParams(new URLSearchParams())
  }

  function changePage(newPage: number) {
    cancel.dismissNotice()
    const next = new URLSearchParams(params)
    if (newPage > 0) {
      next.set('page', String(newPage))
    } else {
      next.delete('page')
    }
    setParams(next)
  }

  const error = brandingError ?? appointmentsError
  const isLoading = isLoadingBranding || isLoadingAppointments
  // Distinta de la vista por defecto: Confirmados, sin origen ni reprogramado.
  const hasChangedView = Boolean(
    statusView !== DEFAULT_STATUS ||
      filters.origin ||
      filters.rescheduled !== undefined,
  )
  const rows = appointments?.content ?? []
  const isRefreshing = isFetching && !isLoadingAppointments
  const showResults = appointments !== null && !error && !isOutOfRange

  let emptyText = 'No hay turnos con estos filtros'
  if (!filters.origin && filters.rescheduled === undefined) {
    if (statusView === 'PENDING') {
      emptyText = 'No hay turnos confirmados'
    } else if (statusView === 'ALL') {
      emptyText = 'Todavía no hay turnos'
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={PAGE_TITLE_CLASSES}>Turnos</h2>
        <Link to="/company/appointments/new" className={PRIMARY_BUTTON_CLASSES}>
          Nuevo turno
        </Link>
      </div>

      {/* Arriba de la card y no en la fila: al cancelar, la agenda abre en Confirmados y el turno ya no está. */}
      {cancel.notice && (
        <DismissibleNotice
          key={cancel.notice.id}
          kind={cancel.notice.kind}
          onDismiss={cancel.dismissNotice}
          actions={
            <NoticeWhatsAppLink
              appointment={cancel.notice.appointment}
              companyName={company?.name}
              timezone={branding?.timezone}
            />
          }
        >
          {cancel.notice.text}
        </DismissibleNotice>
      )}

      <div className={CARD_CLASSES}>
        <div className={FILTER_BAR_CLASSES}>
          <div className="min-w-40 flex-1">
            <label htmlFor="status" className={LABEL_CLASSES}>
              Estado
            </label>
            <select
              id="status"
              value={statusView}
              onChange={(event) => changeFilter('status', event.target.value)}
              className={INPUT_CLASSES}
            >
              <option value="ALL">Todos</option>
              <option value="PENDING">{STATUS_LABELS.PENDING}</option>
              <option value="COMPLETED">{STATUS_LABELS.COMPLETED}</option>
              <option value="CANCELLED">{STATUS_LABELS.CANCELLED}</option>
            </select>
          </div>
          <div className="min-w-40 flex-1">
            <label htmlFor="origin" className={LABEL_CLASSES}>
              Origen
            </label>
            <select
              id="origin"
              value={filters.origin ?? ''}
              onChange={(event) => changeFilter('origin', event.target.value)}
              className={INPUT_CLASSES}
            >
              <option value="">Todos</option>
              <option value="ONLINE">{ORIGIN_LABELS.ONLINE}</option>
              <option value="MANUAL">{ORIGIN_LABELS.MANUAL}</option>
            </select>
          </div>
          <div className="min-w-40 flex-1">
            <label htmlFor="rescheduled" className={LABEL_CLASSES}>
              Reprogramado
            </label>
            <select
              id="rescheduled"
              value={
                filters.rescheduled === undefined
                  ? ''
                  : String(filters.rescheduled)
              }
              onChange={(event) => changeFilter('rescheduled', event.target.value)}
              className={INPUT_CLASSES}
            >
              <option value="">Todos</option>
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>

        {/* Con la consulta fallida no hay fila de total, y el botón no puede quedar sin salida. Si no, vive en el total. */}
        {hasChangedView && error && (
          <div className="px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={clearFilters}
              className={SECONDARY_BUTTON_CLASSES}
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {(isLoading || isOutOfRange) && (
          <p className={`${MUTED_TEXT_CLASSES} px-4 py-4 sm:px-6`}>
            Cargando...
          </p>
        )}

        {error && (
          <p role="alert" className={`${ERROR_CLASSES} m-4 sm:mx-6`}>
            {error}
          </p>
        )}

        {appointments && showResults && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <p className={MUTED_TEXT_CLASSES}>
              {formatPageTotal(appointments, 'turno', 'turnos')}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <p className={MUTED_TEXT_CLASSES} aria-live="polite">
                {isRefreshing ? 'Actualizando...' : ''}
              </p>
              {hasChangedView && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={SECONDARY_BUTTON_CLASSES}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>
        )}

        {!isLoading && !error && !isOutOfRange && rows.length === 0 && (
          <p className={`${MUTED_TEXT_CLASSES} px-4 py-6 text-center`}>
            {emptyText}
          </p>
        )}

        {/* Sin la zona de la empresa no se puede mostrar la hora: si falla, solo el error. */}
        {branding && rows.length > 0 && !isOutOfRange && (
          <div
            aria-busy={isRefreshing}
            className={`overflow-x-auto transition-opacity ${isRefreshing ? 'opacity-60' : ''}`}
          >
            <table className="w-full text-left text-sm text-body">
              <thead className={TABLE_HEAD_CLASSES}>
                <tr>
                  <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                    Fecha y hora
                  </th>
                  <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                    Servicio
                  </th>
                  <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                    Cliente
                  </th>
                  <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                    Origen
                  </th>
                  <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                    Estado
                  </th>
                  <th
                    scope="col"
                    className={`${TABLE_CELL_CLASSES} text-right font-semibold`}
                  >
                    Precio
                  </th>
                  <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {rows.map((appointment) => {
                  const notice = company
                    ? appointmentNotice(
                        appointment,
                        company.name,
                        branding.timezone,
                      )
                    : null
                  return (
                    <tr key={appointment.id}>
                      <td className={`${TABLE_CELL_CLASSES} whitespace-nowrap`}>
                        <p className="font-semibold text-ink">
                          {formatTimeInZone(
                            appointment.startDateTime,
                            branding.timezone,
                          )}
                        </p>
                        <p className={MUTED_TEXT_CLASSES}>
                          {formatDateInZone(
                            appointment.startDateTime,
                            branding.timezone,
                          )}
                        </p>
                      </td>
                      <td className={`${TABLE_CELL_CLASSES} font-medium text-ink`}>
                        {appointment.serviceName}
                      </td>
                      <td className={TABLE_CELL_CLASSES}>
                        <p>{appointment.client.name}</p>
                        {appointment.client.phone && (
                          <p className={MUTED_TEXT_CLASSES}>
                            <a
                              href={telHref(appointment.client.phone)}
                              className={LINK_CLASSES}
                            >
                              {appointment.client.phone}
                            </a>
                          </p>
                        )}
                      </td>
                      <td className={TABLE_CELL_CLASSES}>
                        {ORIGIN_LABELS[appointment.origin]}
                      </td>
                      <td className={TABLE_CELL_CLASSES}>
                        <div className="space-y-1">
                          <AppointmentStatusBadge appointment={appointment} />
                          {appointment.rescheduleCount > 0 &&
                            appointment.previousStartDateTime && (
                              <p className={MUTED_TEXT_CLASSES}>
                                Antes:{' '}
                                {formatInCompanyZone(
                                  appointment.previousStartDateTime,
                                  branding.timezone,
                                )}
                              </p>
                            )}
                          {appointment.status === 'CANCELLED' && (
                            <>
                              {appointment.cancelledBy && (
                                <p className={MUTED_TEXT_CLASSES}>
                                  Canceló: {CANCELLED_BY_LABELS[appointment.cancelledBy]}
                                </p>
                              )}
                              {appointment.cancellationReason && (
                                <p className={MUTED_TEXT_CLASSES}>
                                  Motivo: {appointment.cancellationReason}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                      <td
                        className={`${TABLE_CELL_CLASSES} whitespace-nowrap text-right`}
                      >
                        {PRICE_FORMAT.format(appointment.priceSnapshot)}
                      </td>
                      <td className={`${TABLE_CELL_CLASSES} whitespace-nowrap`}>
                        <div className="flex gap-2">
                          {/* Sin aviso que dar (o sin nombre de empresa) no hay botón. */}
                          {notice && (
                            <WhatsAppLink
                              phone={appointment.client.phone}
                              text={notice.text}
                              label="WhatsApp"
                              ariaLabel={`Avisar a ${appointment.client.name} por WhatsApp: ${APPOINTMENT_NOTICE_LABELS[notice.kind]}`}
                              missingPhoneText="Sin teléfono"
                            />
                          )}
                          {/* Sin plazo: el admin cancela en cualquier momento. Solo los pendientes se cancelan. */}
                          {appointment.status === 'PENDING' && (
                            <button
                              type="button"
                              aria-label={`Cancelar el turno de ${appointment.client.name}`}
                              onClick={() => cancel.start(appointment)}
                              className={ROW_DANGER_BUTTON_CLASSES}
                            >
                              Cancelar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {appointments && !isOutOfRange && (
          <Pagination
            page={appointments.page}
            totalPages={appointments.totalPages}
            onChange={changePage}
          />
        )}
      </div>

      {branding && cancel.target && (
        <AdminCancelAppointmentModal
          serviceName={cancel.target.serviceName}
          clientName={cancel.target.client.name}
          clientPhone={cancel.target.client.phone}
          startDateTime={cancel.target.startDateTime}
          timezone={branding.timezone}
          error={cancel.error}
          isLoading={cancel.isLoading}
          onConfirm={cancel.confirm}
          onClose={cancel.close}
        />
      )}
    </section>
  )
}
