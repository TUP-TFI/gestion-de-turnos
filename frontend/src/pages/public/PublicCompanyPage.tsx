import { useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ApiRequestError } from '../../api/client'
import { getAvailability } from '../../api/publicCompany'
import { BookingConfirmModal } from '../../components/BookingConfirmModal'
import { CompanyBusinessHours } from '../../components/CompanyBusinessHours'
import { CompanyLogo } from '../../components/CompanyLogo'
import { CompanyNotFoundCard } from '../../components/CompanyNotFoundCard'
import { ServiceSlotPicker } from '../../components/ServiceSlotPicker'
import { useAuth } from '../../hooks/useAuth'
import { useBookingFlow } from '../../hooks/useBookingFlow'
import { useClientAppointments } from '../../hooks/useClientAppointments'
import { useClientAuth } from '../../hooks/useClientAuth'
import { usePublicBusinessHours } from '../../hooks/usePublicBusinessHours'
import { usePublicCompany } from '../../hooks/usePublicCompany'
import { COMPANY_CATEGORY_LABELS } from '../../lib/companyCategories'
import { companyThemeStyle } from '../../lib/companyTheme'
import {
  COMPANY_BAND_BADGE_CLASSES,
  COMPANY_BAND_BUTTON_CLASSES,
  COMPANY_BAND_CLASSES,
  ERROR_CLASSES,
  FIELDSET_CLASSES,
  LINK_CLASSES,
  MUTED_TEXT_CLASSES,
  NOTICE_CLASSES,
  SUCCESS_CLASSES,
} from '../../lib/formStyles'
import { getDashboardPath } from '../../lib/panelRoutes'
import type { PublicCompany } from '../../types/PublicCompany'

function CompanyContact({ company }: { company: PublicCompany }) {
  return (
    <>
      {company.phone && (
        <p className={MUTED_TEXT_CLASSES}>
          Teléfono:{' '}
          <a href={`tel:${company.phone}`} className={LINK_CLASSES}>
            {company.phone}
          </a>
        </p>
      )}
      {company.contactEmail && (
        <p className={MUTED_TEXT_CLASSES}>
          Email:{' '}
          <a href={`mailto:${company.contactEmail}`} className={LINK_CLASSES}>
            {company.contactEmail}
          </a>
        </p>
      )}
    </>
  )
}

function UnavailableNotice({ company }: { company: PublicCompany }) {
  return (
    <div className={FIELDSET_CLASSES}>
      <p className="text-body">
        {company.name} no está disponible por este medio.
      </p>
      <CompanyContact company={company} />
    </div>
  )
}

// Página pública de una empresa (US-06.1 y US-06.2), sin sesión; para reservar se pide sesión (Paso 7). Es la misma
// para todas: solo cambia lo que trae el slug.
export function PublicCompanyPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { session: panelSession } = useAuth()
  const { session, logout } = useClientAuth(slug)
  const { company, services, notFound, error, isLoading } =
    usePublicCompany(slug)
  const booking = useBookingFlow(slug, services)
  // Con carga o error el conteo queda en 0 y el contador no se muestra.
  const pendingCount = useClientAppointments(slug, 'PENDING').appointments.length
  const businessHours = usePublicBusinessHours(
    slug,
    company?.status === 'ACTIVE',
  )

  // "Volver" es volver al panel: solo lo ve quien tiene sesión ahí. Con el historial, un cliente que inicia sesión
  // volvería a esta misma página. 'default' es la primera pantalla de la pestaña: ahí se va al inicio del panel.
  const hasHistory = location.key !== 'default'
  const panelPath = panelSession
    ? getDashboardPath(panelSession.user.role)
    : null
  const canGoBack = panelPath !== null

  function handleBack() {
    if (hasHistory) {
      navigate(-1)
    } else if (panelPath) {
      navigate(panelPath)
    }
  }

  function handleLogout() {
    if (window.confirm('¿Cerrar sesión?')) {
      logout()
    }
  }

  // La empresa se desactivó o el servicio dejó de estar: se vuelve a pedir la página para mostrar lo que hay ahora.
  function handleAvailabilityError(availabilityError: Error) {
    if (
      availabilityError instanceof ApiRequestError &&
      (availabilityError.code === 'COMPANY_INACTIVE' ||
        availabilityError.code === 'SERVICE_NOT_FOUND')
    ) {
      queryClient.invalidateQueries({ queryKey: ['public-company', slug] })
    }
  }

  if (notFound) {
    return <CompanyNotFoundCard />
  }

  // Sin empresa todavía. Si ya se cargó y falla una actualización en segundo plano, la página sigue a la vista.
  if (!company) {
    return (
      <main className="min-h-screen bg-surface px-4 py-8">
        <div className="mx-auto max-w-5xl">
          {isLoading ? (
            <p className={MUTED_TEXT_CLASSES}>Cargando...</p>
          ) : (
            <p role="alert" className={ERROR_CLASSES}>
              {error}
            </p>
          )}
        </div>
      </main>
    )
  }

  const isActive = company.status === 'ACTIVE'

  return (
    <div
      className="min-h-screen bg-surface"
      style={companyThemeStyle(company.primaryColor)}
    >
      <header className={COMPANY_BAND_CLASSES}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            {canGoBack && (
              <button
                type="button"
                onClick={handleBack}
                className={COMPANY_BAND_BUTTON_CLASSES}
              >
                Volver
              </button>
            )}
            {company.logoUrl && (
              <CompanyLogo key={company.logoUrl} url={company.logoUrl} />
            )}
            <div className="min-w-0">
              {/* Sin text-ink: el color del texto sale de la banda, según el contraste con el de la empresa. */}
              <h1 className="text-xl font-semibold break-words">
                {company.name}
              </h1>
              <p className="text-[13px] font-medium">
                {COMPANY_CATEGORY_LABELS[company.category]}
              </p>
            </div>
          </div>

          {/* En una empresa desactivada no se puede iniciar sesión, pero sí cerrar una que quedó abierta. */}
          {session ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden text-sm font-medium sm:inline">
                {session.user.firstName} {session.user.lastName}
              </span>
              <Link
                to={`/${slug}/my-appointments`}
                className={COMPANY_BAND_BUTTON_CLASSES}
                aria-label={
                  pendingCount > 0
                    ? `Mis turnos, ${pendingCount} ${pendingCount === 1 ? 'pendiente' : 'pendientes'}`
                    : undefined
                }
              >
                Mis turnos
                {pendingCount > 0 && (
                  <span aria-hidden="true" className={COMPANY_BAND_BADGE_CLASSES}>
                    {pendingCount}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className={COMPANY_BAND_BUTTON_CLASSES}
              >
                Cerrar sesión
              </button>
            </div>
          ) : (
            isActive && (
              <Link
                to={`/${slug}/login`}
                className={COMPANY_BAND_BUTTON_CLASSES}
              >
                Iniciar sesión
              </Link>
            )
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        {isActive ? (
          <>
            {(company.description ||
              company.address ||
              company.phone ||
              company.contactEmail) && (
              <div className="space-y-2">
                {company.description && (
                  <p className="max-w-prose text-body">{company.description}</p>
                )}
                <div className="flex flex-wrap gap-x-8 gap-y-1">
                  {company.address && (
                    <p className={MUTED_TEXT_CLASSES}>{company.address}</p>
                  )}
                  <CompanyContact company={company} />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-start gap-8">
              <div className="min-w-0 flex-[999_1_560px] space-y-8">
                {services.length === 0 ? (
                  <p className={`${MUTED_TEXT_CLASSES} text-center`}>
                    Todavía no hay servicios cargados
                  </p>
                ) : (
                  <ServiceSlotPicker
                    // Tras una reserva, el selector vuelve a empezar: sin servicio ni fecha elegidos.
                    key={booking.bookingCount}
                    services={services}
                    timezone={company.timezone}
                    queryKey={(serviceId, date) => [
                      'availability',
                      slug,
                      serviceId,
                      date,
                    ]}
                    fetchAvailability={(serviceId, date) =>
                      getAvailability(slug, serviceId, date)
                    }
                    onSelect={booking.startBooking}
                    onAvailabilityError={handleAvailabilityError}
                  />
                )}

                {/* En la columna del selector y no al pie: en mobile el horario va abajo y el aviso quedaría lejos del botón. */}
                {booking.isBooked && (
                  <p role="status" className={SUCCESS_CLASSES}>
                    Tu turno quedó reservado.{' '}
                    <Link to={`/${slug}/my-appointments`} className={LINK_CLASSES}>
                      Ver mis turnos
                    </Link>
                  </p>
                )}

                {booking.rejection && (
                  <p role="status" className={NOTICE_CLASSES}>
                    {booking.rejection}
                  </p>
                )}
              </div>
              <div className="min-w-0 flex-[1_1_300px]">
                <CompanyBusinessHours
                  hours={businessHours.hours}
                  error={businessHours.error}
                  isLoading={businessHours.isLoading}
                />
              </div>
            </div>

            {booking.selection && (
              <BookingConfirmModal
                companyName={company.name}
                serviceName={booking.selection.service.name}
                startDateTime={booking.selection.startDateTime}
                timezone={company.timezone}
                error={booking.error}
                isLoading={booking.isLoading}
                onConfirm={booking.confirmBooking}
                onCancel={booking.cancelBooking}
              />
            )}
          </>
        ) : (
          <UnavailableNotice company={company} />
        )}
      </main>
    </div>
  )
}
