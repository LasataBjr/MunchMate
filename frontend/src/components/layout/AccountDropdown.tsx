import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, LayoutDashboard, LogOut, Settings } from 'lucide-react'
import { useAuth } from '../../app/providers/AuthProvider'
import { buttonStyles } from '../ui/Button'

const itemClass = 'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-fg hover:bg-hover focus-visible:bg-hover'

export default function AccountDropdown() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function dismissOutside(event: Event) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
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
    try {
      await logout()
    } catch {
      window.alert('Could not confirm sign-out. Refresh the page to check your session.')
    } finally {
      setPending(false)
      setOpen(false)
    }
  }

  return (
    <div ref={root} className="relative">
      <button type="button" ref={toggle} aria-expanded={open} onClick={() => setOpen(!open)}
        className={buttonStyles({ size: 'sm', variant: 'secondary' })}>
        <span className="max-w-28 truncate sm:max-w-48">Welcome{firstName && `, ${firstName}`}</span>
        <ChevronDown size={16} aria-hidden="true" className={open ? 'rotate-180' : ''} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-44 rounded-lg border border-line bg-card p-1 shadow-lg">
          <Link to={admin ? '/admin' : '/customer'} className={itemClass} onClick={() => setOpen(false)}>
            <LayoutDashboard size={16} aria-hidden="true" /> Dashboard
          </Link>
          <Link to={admin ? '/admin/settings' : '/customer/profile'} className={itemClass} onClick={() => setOpen(false)}>
            <Settings size={16} aria-hidden="true" /> Settings
          </Link>
          <button type="button" className={itemClass} disabled={pending} onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> {pending ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      )}
    </div>
  )
}
