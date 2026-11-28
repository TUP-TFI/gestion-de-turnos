import { Link, NavLink } from 'react-router'
import { useClientAuth } from '../hooks/useClientAuth'
import { COMPANY_CATEGORY_LABELS } from '../lib/companyCategories'
import {
  COMPANY_BAND_BADGE_CLASSES,
  COMPANY_BAND_BUTTON_CLASSES,
  COMPANY_BAND_CLASSES,
} from '../lib/formStyles'
import type { PublicCompany } from '../types/PublicCompany'
import { CompanyLogo } from './CompanyLogo'

interface CompanyBandProps {
  company: PublicCompany
  slug: string
  // Turnos pendientes del cliente. Los calcula quien usa la banda, para no pedirlos dos veces.
  pendingCount: number
  // Sin función no se muestra "Volver". Cada página decide a dónde vuelve, para no armar un bucle con el historial.
  onBack?: () => void
}

// Banda de la página pública y de "Mis turnos": logo, nombre y rubro a la izquierda; sesión y acciones a la derecha.
// Usa las variables de companyThemeStyle: va dentro de un wrapper que las defina.
export function CompanyBand({
  company,
  slug,
  pendingCount,
  onBack,
}: CompanyBandProps) {
  const { session, logout } = useClientAuth(slug)

  function handleLogout() {
    if (window.confirm('¿Cerrar sesión?')) {
      logout()
    }
  }

  return (
    <header className={COMPANY_BAND_CLASSES}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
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
            <h1 className="text-xl font-semibold break-words">{company.name}</h1>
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
            {/* NavLink: en "Mis turnos" marca el botón con aria-current="page", porque lleva a la misma página. */}
            <NavLink
              to={`/${slug}/my-appointments`}
              end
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
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className={COMPANY_BAND_BUTTON_CLASSES}
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          company.status === 'ACTIVE' && (
            <Link to={`/${slug}/login`} className={COMPANY_BAND_BUTTON_CLASSES}>
              Iniciar sesión
            </Link>
          )
        )}
      </div>
    </header>
  )
}
