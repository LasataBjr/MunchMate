
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
} from 'lucide-react'

import { useAuth } from '../../app/providers/AuthProvider'
import { buttonStyles } from '../ui/Button'

const itemClass =
  'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-fg hover:bg-hover focus-visible:bg-hover'

export default function AccountDropdown() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [logoutError, setLogoutError] = useState(false)

  const root = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    function dismissOutside(event: Event) {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }

    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)

    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [open])

  if (!user) return null

  const firstName = user.name.trim().split(/\s+/)[0]
  const admin = user.role === 'Admin'

  async function signOut() {
    setPending(true)
    setLogoutError(false)

    try {
      await logout()
      setOpen(false)
    } catch {
      setLogoutError(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <div ref={root} className="relative shrink-0">
      <button
        type="button"
        ref={toggle}
        aria-expanded={open}
        aria-label="Open account menu"
        onClick={() => setOpen((value) => !value)}
        className={buttonStyles({
          size: 'sm',
          variant: 'secondary',
        })}
      >
        <UserRound size={16} aria-hidden="true" />

        <span className="hidden max-w-28 truncate sm:inline">
          {firstName || 'Account'}
        </span>

        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-lg border border-line bg-card p-1 shadow-lg">
          <div className="border-b border-line px-3 py-2 sm:hidden">
            <p className="truncate text-sm font-semibold text-fg">
              {user.name}
            </p>
            <p className="truncate text-xs text-fg-muted">
              {user.email}
            </p>
          </div>

          <Link
            to={admin ? '/admin' : '/customer'}
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <LayoutDashboard size={16} aria-hidden="true" />
            Dashboard
          </Link>

          <Link
            to={admin ? '/admin/settings' : '/customer/profile'}
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <Settings size={16} aria-hidden="true" />
            Settings
          </Link>

          <button
            type="button"
            className={itemClass}
            disabled={pending}
            onClick={signOut}
          >
            <LogOut size={16} aria-hidden="true" />
            {pending ? 'Logging out…' : 'Log out'}
          </button>
          {logoutError && <p role="alert" className="px-3 py-2 text-xs text-danger">Couldn’t log out. Try again.</p>}
        </div>
      )}
    </div>
  )
}
