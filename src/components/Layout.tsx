import { Link, useLocation, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Shield, LogOut, RefreshCw, Store, MessageSquareWarning, Star, Building2 } from 'lucide-react'

export const Layout = () => {
  const { adminUser, logout } = useAuth()
  const location = useLocation()

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar: one row on desktop; on phones the title/logout row sits above a scrollable row of tabs */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-y-2 py-3 lg:h-16 lg:py-0 lg:flex-nowrap">
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="w-6 h-6 text-purple-600 shrink-0" />
              <span className="text-lg sm:text-xl font-bold text-gray-900 truncate">MunchMap Operations</span>
            </div>

            <div className="flex items-center gap-3 lg:order-last">
              {adminUser && (
                <>
                  <div className="text-sm hidden sm:block">
                    <div className="font-medium text-gray-900">{adminUser.name}</div>
                    <div className="text-gray-500 text-xs">{adminUser.role}</div>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                    aria-label="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              )}
            </div>

            <div className="w-full lg:w-auto lg:ml-10 lg:mr-auto -mx-1 overflow-x-auto">
              <div className="flex items-center gap-1 sm:gap-2 px-1 whitespace-nowrap">
                <NavLink to="/restaurants" active={isActive('/restaurants')}>
                  <Store className="w-4 h-4" />
                  Restaurants
                </NavLink>
                <NavLink to="/employers" active={isActive('/employers')}>
                  <Building2 className="w-4 h-4" />
                  Employers
                </NavLink>
                <NavLink to="/refunds" active={isActive('/refunds')}>
                  <RefreshCw className="w-4 h-4" />
                  Refunds
                </NavLink>
                <NavLink to="/issues" active={isActive('/issues')}>
                  <MessageSquareWarning className="w-4 h-4" />
                  Issues
                </NavLink>
                <NavLink to="/feedback" active={isActive('/feedback')}>
                  <Star className="w-4 h-4" />
                  Feedback
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  )
}

const NavLink = ({
  to,
  active,
  children,
}: {
  to: string
  active: boolean
  children: React.ReactNode
}) => (
  <Link
    to={to}
    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition ${
      active
        ? 'bg-purple-100 text-purple-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`}
  >
    {children}
  </Link>
)
