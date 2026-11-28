import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import {
  NAV_LINK_ACTIVE_CLASSES,
  NAV_LINK_CLASSES,
  SECONDARY_BUTTON_CLASSES,
} from '../lib/formStyles'

export interface PanelNavItem {
  to: string
  label: string
}

interface PanelLayoutProps {
  title: string
  // Línea chica debajo del título, en `muted`.
  subtitle?: string
  navItems: PanelNavItem[]
}

// Layout común de los paneles (/superadmin/* y /company/*): header con título, navegación y cierre de sesión.
export function PanelLayout({ title, subtitle, navItems }: PanelLayoutProps) {
  const { logout } = useAuth()

  function handleLogout() {
    if (window.confirm('¿Cerrar sesión?')) {
      logout()
    }
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-hairline bg-white">
        <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <h1 className="text-lg font-semibold text-brand">{title}</h1>
              {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
            </div>
            {/* Con 7 ítems en mobile hace wrap: no hay menú hamburguesa. */}
            <nav className="flex flex-wrap gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  // Sin `end`: "Servicios" y "Empresas" quedan activos también en su alta y su edición.
                  className={({ isActive }) =>
                    isActive ? NAV_LINK_ACTIVE_CLASSES : NAV_LINK_CLASSES
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className={SECONDARY_BUTTON_CLASSES}
          >
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
