import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { buttonStyles } from '../ui/Button'
import ThemeToggle from '../ui/ThemeToggle'
import Container from './Container'
import Logo from '../common/Logo'
import { useAuth } from '../../app/providers/AuthProvider'
import AccountDropdown from './AccountDropdown'

const links = [
  { to: '/', label: 'Home', end: true },
    { to: '/about', label: 'About' },
  { to: '/machines', label: 'Vending Machines' },
  { to: '/contact', label: 'Contact' },
]

function navClass({ isActive }: { isActive: boolean }) {
  return `relative px-3 py-2 text-base font-medium transition-colors hover:text-accent ${
    isActive
      ? 'text-accent after:absolute after:inset-x-3 after:-bottom-0 after:h-0.5 after:rounded-full after:bg-accent'
      : 'text-fg'
  }`
}

function mobileNavClass({ isActive }: { isActive: boolean }) {
  return `block rounded-md px-3 py-3 text-base font-medium transition-colors hover:text-accent ${
    isActive ? 'bg-brand-red/10 text-accent' : 'text-fg'
  }`
}

function PublicLayout() {
  const { user, isLoading } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const closeMenu = () => setMenuOpen(false)

  const isHome = pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  // Transparent only on Home, at the very top, with the mobile menu closed
  const transparent = isHome && !scrolled && !menuOpen
  const authPage = pathname === '/login' || pathname === '/register'
  if (authPage && user) return <Navigate to={user.role === 'Admin' ? '/admin' : '/customer'} replace />

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-fg focus:shadow"
      >
        Skip to content
      </a>

      <header
        className={`${isHome ? 'fixed inset-x-0' : 'sticky'} top-0 z-40 border-b transition-colors duration-200 ${
          transparent
            ? 'border-transparent bg-transparent'
            : 'border-line bg-surface/95 shadow-sm backdrop-blur'
        }`}
      >
        <nav aria-label="Main">
          <Container className="flex h-16 min-w-0 items-center justify-between gap-2">
            <Link
              to="/"
              onClick={closeMenu}
              className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <Logo />
            </Link>

            {/* Desktop menu */}
            <div className="ml-auto hidden items-center gap-1 md:flex">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>
                  {l.label}
                </NavLink>
              ))}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
              <ThemeToggle />

              {user ? (
                <AccountDropdown key={pathname} />
              ) : (
                !isLoading && (
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className={buttonStyles({ size: 'sm' })}
                  >
                    Log in
                  </Link>
                )
              )}

              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                className="shrink-0 rounded-md p-2 text-fg-muted hover:bg-hover hover:text-fg md:hidden"
              >
                {menuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </Container>
        </nav>

        {/* Mobile menu panel */}
        {menuOpen && (
          <div id="mobile-menu" className="border-t border-line md:hidden">
            <Container className="flex flex-col gap-1 py-3">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  onClick={closeMenu}
                  className={mobileNavClass}
                >
                  {l.label}
                </NavLink>
              ))}
            </Container>
          </div>
        )}
      </header>

     <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
      <div key={pathname} className="page-enter">
        {(!authPage || !isLoading) && <Outlet />}
      </div>
    </main>

      {!authPage && (
        <footer className="border-t border-line bg-surface-alt">
          <Container className="py-10 sm:py-12">
            {/* Footer main content */}
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">

              {/* Brand information */}
              <div className="lg:col-span-2">
                <Link to="/" className="inline-block">
                  <Logo />
                </Link>

                <p className="mt-4 max-w-md text-sm leading-7 text-fg-muted">
                  GRAB 24 VENDINGS helps businesses explore vending machine
                  solutions, request quotations, and coordinate machine
                  purchases, delivery, and installation.
                </p>
              </div>

              {/* Quick links */}
              <div>
                <h3 className="text-sm font-semibold text-fg">
                  Quick Links
                </h3>

                <ul className="mt-4 space-y-3 text-sm text-fg-muted">
                  <li>
                    <Link to="/" className="transition-colors hover:text-accent">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="transition-colors hover:text-accent">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/machines" className="transition-colors hover:text-accent">
                      Vending Machines
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="transition-colors hover:text-accent">
                      Contact Us
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Legal links */}
              <div>
                <h3 className="text-sm font-semibold text-fg">
                  Information
                </h3>

                <ul className="mt-4 space-y-3 text-sm text-fg-muted">
                  <li>
                    <Link to="/terms" className="transition-colors hover:text-accent">
                      Terms & Conditions
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacy" className="transition-colors hover:text-accent">
                      Privacy Policy
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Copyright */}
            <div className="mt-10 border-t border-line pt-5">
              <p className="text-center text-xs leading-6 text-fg-muted sm:text-sm">
                © {new Date().getFullYear()} Grab24 Vendings. All rights reserved.
              </p>
            </div>
          </Container>
        </footer>
      )}
    </div>
  )
}

export default PublicLayout
