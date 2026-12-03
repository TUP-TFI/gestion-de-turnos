import { Link } from 'react-router'
import { AdminCancelAppointmentModal } from '../../components/AdminCancelAppointmentModal'
import { AppointmentStatusBadge } from '../../components/AppointmentStatusBadge'
import { DismissibleNotice } from '../../components/DismissibleNotice'
import { NoticeWhatsAppLink } from '../../components/NoticeWhatsAppLink'
import { useAppointmentSummary } from '../../hooks/useAppointmentSummary'
import { useAuth } from '../../hooks/useAuth'
import { useBranding } from '../../hooks/useBranding'
import { useCancelCompanyAppointment } from '../../hooks/useCancelCompanyAppointment'
import { usePublicCompany } from '../../hooks/usePublicCompany'
import {
  formatDayMonthInZone,
  formatTimeInZone,
  formatTimeWithDayInZone,
  formatTodayInZone,
  isInFuture,
} from '../../lib/companyTime'
import {
  CARD_CLASSES,
  CARD_HEADER_CLASSES,
  CARD_TITLE_CLASSES,
  ERROR_CLASSES,
  LINK_CLASSES,
  MUTED_TEXT_CLASSES,
  PAGE_TITLE_CLASSES,
  PRIMARY_BUTTON_CLASSES,
  ROW_DANGER_BUTTON_CLASSES,
  SECONDARY_BUTTON_CLASSES,
  STAT_CARD_CLASSES,
  STAT_LABEL_CLASSES,
  STAT_VALUE_CLASSES,
  TABLE_CELL_CLASSES,
  TABLE_HEAD_CLASSES,
} from '../../lib/formStyles'
import type { AdminAppointment } from '../../types/Appointment'

interface TodayBlockProps {
  appointments: AdminAppointment[]
  timezone: string
  onCancel: (appointment: AdminAppointment) => void
}

// "Hoy": solo la hora, porque todos son del día. Va en una card con el link a la agenda en el encabezado.
function TodayBlock({ appointments, timezone, onCancel }: TodayBlockProps) {
  return (
    <section className={`${CARD_CLASSES} flex-[999_1_560px]`}>
      <div className={CARD_HEADER_CLASSES}>
        <h3 className={CARD_TITLE_CLASSES}>
          {/* Con 0 queda solo el título: el estado vacío ya lo dice. */}
          {appointments.length > 0 ? `Hoy (${appointments.length})` : 'Hoy'}
        </h3>
        <Link to="/company/appointments" className={LINK_CLASSES}>
          Ver agenda
        </Link>
      </div>

      {appointments.length === 0 ? (
        <p className={`${MUTED_TEXT_CLASSES} px-4 py-6 text-center`}>
          No hay turnos para hoy
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-body">
            <thead className={TABLE_HEAD_CLASSES}>
              <tr>
                <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                  Hora
                </th>
                <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                  Servicio
                </th>
                <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                  Cliente
                </th>
                <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                  Teléfono
                </th>
                <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                  Estado
                </th>
                <th scope="col" className={`${TABLE_CELL_CLASSES} font-semibold`}>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className={`${TABLE_CELL_CLASSES} whitespace-nowrap`}>
                    {formatTimeInZone(appointment.startDateTime, timezone)}
                  </td>
                  <td className={`${TABLE_CELL_CLASSES} font-medium text-ink`}>
                    {appointment.serviceName}
                  </td>
                  <td className={TABLE_CELL_CLASSES}>{appointment.client.name}</td>
                  <td className={`${TABLE_CELL_CLASSES} whitespace-nowrap`}>
                    {appointment.client.phone ?? '-'}
                  </td>
                  <td className={TABLE_CELL_CLASSES}>
                    <AppointmentStatusBadge appointment={appointment} />
                  </td>
                  <td className={`${TABLE_CELL_CLASSES} whitespace-nowrap`}>
                    {/* "Hoy" puede traer completados, porque el job cierra los que ya terminaron: sin botón. */}
                    {appointment.status === 'PENDING' && (
                      <button
                        type="button"
                        onClick={() => onCancel(appointment)}
                        className={ROW_DANGER_BUTTON_CLASSES}
                      >
                        Cancelar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

interface UpcomingBlockProps {
  appointments: AdminAppointment[]
  timezone: string
  onCancel: (appointment: AdminAppointment) => void
}

// "Próximos turnos": lista compacta con el día y el mes en un bloque a la izquierda. El summary trae solo los 5 próximos.
function UpcomingBlock({ appointments, timezone, onCancel }: UpcomingBlockProps) {
  return (
    <section className={`${CARD_CLASSES} flex-[1_1_300px]`}>
      <div className={CARD_HEADER_CLASSES}>
        <h3 className={CARD_TITLE_CLASSES}>Próximos turnos</h3>
      </div>

      {appointments.length === 0 ? (
        <p className={`${MUTED_TEXT_CLASSES} px-4 py-6 text-center`}>
          No hay próximos turnos
        </p>
      ) : (
        <ul className="divide-y divide-hairline">
          {appointments.map((appointment) => {
            const { day, month } = formatDayMonthInZone(
              appointment.startDateTime,
              timezone,
            )

            return (
              <li
                key={appointment.id}
                className="flex items-center gap-3 px-4 py-3 sm:px-6"
              >
                <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-surface-card text-ink">
                  <span className="text-base leading-none font-semibold">
                    {day}
                  </span>
                  <span className="text-[13px] leading-none uppercase">
                    {month}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium break-words text-ink">
                    {formatTimeInZone(appointment.startDateTime, timezone)} ·{' '}
                    {appointment.client.name}
                  </p>
                  <p className={`${MUTED_TEXT_CLASSES} truncate`}>
                    {appointment.serviceName}
                  </p>
                </div>
                {/* El summary no trae cancelados; el chequeo es por si llega uno completado. */}
                {appointment.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={() => onCancel(appointment)}
                    aria-label={`Cancelar el turno de ${appointment.client.name}`}
                    className={`${ROW_DANGER_BUTTON_CLASSES} shrink-0`}
                  >
                    Cancelar
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

// Primer pendiente de hoy que todavía no empezó; si no queda ninguno, el primero de los próximos.
function findNextAppointment(
  today: AdminAppointment[],
  upcoming: AdminAppointment[],
): AdminAppointment | null {
  return (
    today.find(
      (item) => item.status === 'PENDING' && isInFuture(item.startDateTime),
    ) ??
    upcoming[0] ??
    null
  )
}

// Inicio del panel: saludo y los turnos de hoy y los próximos (US-09.1). Las horas van en la zona de la empresa; sin
// ella no se muestra la tabla, para no mostrar horas equivocadas.
export function CompanyDashboardPage() {
  const { session } = useAuth()
  const {
    branding,
    error: brandingError,
    isLoading: isLoadingBranding,
  } = useBranding()
  const {
    summary,
    error: summaryError,
    isLoading: isLoadingSummary,
  } = useAppointmentSummary()

  // El nombre de la empresa sale de la página pública. Sin él, el aviso de cancelación no trae el link de WhatsApp.
  const { company } = usePublicCompany(branding?.slug)
  const cancel = useCancelCompanyAppointment()

  const error = brandingError ?? summaryError
  const nextAppointment = summary
    ? findNextAppointment(summary.today, summary.upcoming)
    : null
  const completedToday =
    summary?.today.filter((item) => item.status === 'COMPLETED').length ?? 0
  const isLoading = isLoadingBranding || isLoadingSummary

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          {/* Sin la zona de la empresa no hay fecha: se espera al branding, como con la tabla. */}
          {branding && (
            <p className={`${MUTED_TEXT_CLASSES} first-letter:uppercase`}>
              {formatTodayInZone(branding.timezone)}
            </p>
          )}
          <h2 className={PAGE_TITLE_CLASSES}>Hola, {session?.user.firstName}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {branding && (
            <Link to={`/${branding.slug}`} className={SECONDARY_BUTTON_CLASSES}>
              Ver mi página pública
            </Link>
          )}
          <Link to="/company/appointments/new" className={PRIMARY_BUTTON_CLASSES}>
            Nuevo turno
          </Link>
        </div>
      </div>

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

      {isLoading && <p className={MUTED_TEXT_CLASSES}>Cargando...</p>}

      {error && (
        <p role="alert" className={ERROR_CLASSES}>
          {error}
        </p>
      )}

      {branding && summary && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className={STAT_CARD_CLASSES}>
              <p className={STAT_LABEL_CLASSES}>Turnos de hoy</p>
              <p className={STAT_VALUE_CLASSES}>{summary.today.length}</p>
            </div>
            <div className={STAT_CARD_CLASSES}>
              <p className={STAT_LABEL_CLASSES}>Próximo turno</p>
              {nextAppointment ? (
                <>
                  <p className={STAT_VALUE_CLASSES}>
                    {formatTimeWithDayInZone(
                      nextAppointment.startDateTime,
                      branding.timezone,
                    )}
                  </p>
                  <p className={`${MUTED_TEXT_CLASSES} truncate`}>
                    {nextAppointment.client.name} · {nextAppointment.serviceName}
                  </p>
                </>
              ) : (
                <p className={`${MUTED_TEXT_CLASSES} mt-2`}>
                  Sin turnos próximos
                </p>
              )}
            </div>
            <div className={STAT_CARD_CLASSES}>
              <p className={STAT_LABEL_CLASSES}>Completados hoy</p>
              <p className={STAT_VALUE_CLASSES}>{completedToday}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <TodayBlock
              appointments={summary.today}
              timezone={branding.timezone}
              onCancel={cancel.start}
            />
            <UpcomingBlock
              appointments={summary.upcoming}
              timezone={branding.timezone}
              onCancel={cancel.start}
            />
          </div>

          {cancel.target && (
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
        </>
      )}
    </section>
  )
}
