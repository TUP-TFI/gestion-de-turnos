import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { AppointmentStatusBadge } from '../../components/AppointmentStatusBadge'
import { CancelAppointmentModal } from '../../components/CancelAppointmentModal'
import { CompanyBand } from '../../components/CompanyBand'
import { RescheduleModal } from '../../components/RescheduleModal'
import { useAppointmentActions } from '../../hooks/useAppointmentActions'
import { useClientAppointments } from '../../hooks/useClientAppointments'
import { useClientAuth } from '../../hooks/useClientAuth'
import { usePublicCompany } from '../../hooks/usePublicCompany'
import { companyThemeStyle } from '../../lib/companyTheme'
import {
  formatDayMonthInZone,
  formatTimeInZone,
} from '../../lib/companyTime'
import { formatInCompanyZone } from '../../lib/formatInCompanyZone'
import {
  CARD_CLASSES,
  CARD_HEADER_CLASSES,
  CARD_TITLE_CLASSES,
  COMPANY_BUTTON_CLASSES,
  DANGER_OUTLINE_BUTTON_CLASSES,
  ERROR_CLASSES,
  MUTED_TEXT_CLASSES,
  NOTICE_CLASSES,
  PAGE_TITLE_CLASSES,
  SECONDARY_BUTTON_CLASSES,
  SUCCESS_CLASSES,
} from '../../lib/formStyles'
import type { ClientAppointment } from '../../types/Appointment'

const PRICE_FORMAT = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
})

// Por qué no se puede cancelar o reprogramar un turno pendiente. El front no calcula plazos: los informa el back.
function blockedReasons(appointment: ClientAppointment): string[] {
  const reasons: string[] = []
  const deadlinePassed = appointment.rescheduleBlockedReason === 'DEADLINE_PASSED'

  if (!appointment.canCancel && deadlinePassed) {
    reasons.push('Pasó el plazo para cancelar y reprogramar')
    return reasons
  }
  if (!appointment.canCancel) {
    reasons.push('Pasó el plazo para cancelar')
  }
  if (deadlinePassed) {
    reasons.push('Pasó el plazo para reprogramar')
  }
  if (appointment.rescheduleBlockedReason === 'LIMIT_REACHED') {
    reasons.push('Llegaste al máximo de reprogramaciones')
  }
  return reasons
}

// Turnos del cliente en esta empresa (US-07.6). Se piden todos juntos (la lista no está paginada) y se separan acá:
// los pendientes son "Próximos" y los completados y cancelados, el historial.
export function MyAppointmentsPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { session } = useClientAuth(slug)
  const {
    company,
    error: companyError,
    isLoading: isLoadingCompany,
  } = usePublicCompany(slug)
  const {
    appointments,
    error: appointmentsError,
    isLoading: isLoadingAppointments,
  } = useClientAppointments(slug)
  const actions = useAppointmentActions(slug)

  if (!session) {
    return <Navigate to={`/${slug}/login`} replace />
  }

  const error = companyError ?? appointmentsError
  const isLoading = isLoadingCompany || isLoadingAppointments

  // El back los manda del más nuevo al más viejo: el historial queda como viene y los próximos se invierten.
  const upcoming = appointments
    .filter((item) => item.status === 'PENDING')
    .sort((a, b) => a.startDateTime.localeCompare(b.startDateTime))
  const history = appointments.filter((item) => item.status !== 'PENDING')

  // Un link a la empresa sumaría una entrada al historial, y su "Volver" regresaría acá en bucle.
  function handleBack() {
    if (location.key !== 'default') {
      navigate(-1)
    } else {
      navigate(`/${slug}`)
    }
  }

  return (
    // Las variables de color de la empresa las usan la banda, el modal de reprogramar y su selector de horarios.
    <div
      className="min-h-screen bg-surface"
      style={companyThemeStyle(company?.primaryColor ?? null)}
    >
      {company && (
        <CompanyBand
          company={company}
          slug={slug}
          pendingCount={upcoming.length}
          onBack={handleBack}
        />
      )}

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        <h2 className={PAGE_TITLE_CLASSES}>Mis turnos</h2>

        {actions.notice && (
          <p
            role="status"
            className={
              actions.notice.kind === 'success'
                ? SUCCESS_CLASSES
                : NOTICE_CLASSES
            }
          >
            {actions.notice.text}
          </p>
        )}

        {isLoading && <p className={MUTED_TEXT_CLASSES}>Cargando...</p>}

        {error && (
          <p role="alert" className={ERROR_CLASSES}>
            {error}
          </p>
        )}

        {/* La hora se muestra en la zona de la empresa: sin la empresa todavía no se puede convertir. */}
        {company && !isLoading && !error && (
          <>
            <section className="space-y-3">
              <h3 className={CARD_TITLE_CLASSES}>Próximos</h3>

              {upcoming.length === 0 ? (
                <div className={`${CARD_CLASSES} space-y-3 px-4 py-6 text-center sm:px-6`}>
                  <p className={MUTED_TEXT_CLASSES}>No tenés turnos próximos</p>
                  <Link to={`/${slug}`} className={COMPANY_BUTTON_CLASSES}>
                    Reservar un turno
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {upcoming.map((appointment) => {
                    const { day, month } = formatDayMonthInZone(
                      appointment.startDateTime,
                      company.timezone,
                    )
                    const reasons = blockedReasons(appointment)
                    // Con varios turnos, cada botón dice de cuál es: "Cancelar" solo no alcanza con lector de pantalla.
                    const appointmentLabel = `${appointment.serviceName} del ${formatInCompanyZone(
                      appointment.startDateTime,
                      company.timezone,
                    )}`

                    return (
                      <li key={appointment.id} className={`${CARD_CLASSES} p-4 sm:p-6`}>
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg bg-surface-card text-ink">
                            <span className="text-lg leading-none font-semibold">
                              {day}
                            </span>
                            <span className="text-[13px] leading-none uppercase">
                              {month}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="font-semibold text-ink">
                              {formatTimeInZone(
                                appointment.startDateTime,
                                company.timezone,
                              )}{' '}
                              · {appointment.durationMinutesSnapshot} min
                            </p>
                            <p className="text-sm text-body">
                              {appointment.serviceName} ·{' '}
                              {PRICE_FORMAT.format(appointment.priceSnapshot)}
                            </p>
                            <AppointmentStatusBadge appointment={appointment} />
                          </div>
                          {/* Solo las acciones que se pueden usar: un botón gris no le sirve al cliente, el motivo sí. */}
                          {/* En mobile los botones van en su propia fila, debajo del turno, para no apretar el texto. */}
                          {(appointment.canReschedule || appointment.canCancel) && (
                            <div className="flex basis-full flex-wrap gap-2 sm:basis-auto">
                              {appointment.canReschedule && (
                                <button
                                  type="button"
                                  onClick={() => actions.reschedule.start(appointment)}
                                  aria-label={`Reprogramar ${appointmentLabel}`}
                                  className={SECONDARY_BUTTON_CLASSES}
                                >
                                  Reprogramar
                                </button>
                              )}
                              {appointment.canCancel && (
                                <button
                                  type="button"
                                  onClick={() => actions.cancel.start(appointment)}
                                  aria-label={`Cancelar ${appointmentLabel}`}
                                  className={DANGER_OUTLINE_BUTTON_CLASSES}
                                >
                                  Cancelar
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        {reasons.length > 0 && (
                          <div className="mt-3 space-y-1 border-t border-hairline pt-3">
                            {reasons.map((reason) => (
                              <p key={reason} className="text-[13px] text-muted">
                                {reason}
                              </p>
                            ))}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            {history.length > 0 && (
              <section className={CARD_CLASSES}>
                <div className={CARD_HEADER_CLASSES}>
                  <h3 className={CARD_TITLE_CLASSES}>Historial</h3>
                </div>
                <ul className="divide-y divide-hairline">
                  {history.map((appointment) => (
                    <li
                      key={appointment.id}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm sm:px-6"
                    >
                      <span className="text-body">
                        {formatInCompanyZone(
                          appointment.startDateTime,
                          company.timezone,
                        )}
                      </span>
                      <span className="min-w-0 flex-1 font-medium text-ink">
                        {appointment.serviceName}
                      </span>
                      <AppointmentStatusBadge appointment={appointment} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}

        {company && actions.cancel.target && (
          <CancelAppointmentModal
            serviceName={actions.cancel.target.serviceName}
            startDateTime={actions.cancel.target.startDateTime}
            timezone={company.timezone}
            error={actions.cancel.error}
            isLoading={actions.cancel.isLoading}
            onConfirm={actions.cancel.confirm}
            onClose={actions.cancel.close}
          />
        )}

        {company && actions.reschedule.target && (
          <RescheduleModal
            // Un turno distinto empieza con el selector limpio.
            key={actions.reschedule.target.id}
            slug={slug}
            appointment={actions.reschedule.target}
            timezone={company.timezone}
            error={actions.reschedule.error}
            isSlotRejected={actions.reschedule.isSlotRejected}
            isLoading={actions.reschedule.isLoading}
            onConfirm={actions.reschedule.confirm}
            onClose={actions.reschedule.close}
            onResetError={actions.reschedule.resetError}
            onAvailabilityError={actions.reschedule.handleAvailabilityError}
          />
        )}
      </main>
    </div>
  )
}
