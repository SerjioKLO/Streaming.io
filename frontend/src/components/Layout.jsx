import {
  BarChart3,
  ChevronDown,
  CreditCard,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { session, perfilActivo, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [openPath, setOpenPath] = useState(null)
  const menuOpen = openPath === location.pathname
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const openedByKeyboardRef = useRef(false)

  const triggerId = useId()

  const nombrePerfil = perfilActivo?.nombre_perfil || 'Perfil'
  const inicial = nombrePerfil.trim().charAt(0).toUpperCase() || 'P'
  const esInfantil = perfilActivo?.es_infantil === '1'
  const isAdmin = session?.admin === true

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpenPath(null)
    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus()
      })
    }
  }, [])

  // Cierra el menú al hacer clic o foco fuera del contenedor
  useEffect(() => {
    if (!menuOpen) return

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpenPath(null)
      }
    }

    const handleFocusIn = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpenPath(null)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('focusin', handleFocusIn)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('focusin', handleFocusIn)
    }
  }, [menuOpen])

  // Enfoca el primer elemento cuando el menú se abre con teclado
  useEffect(() => {
    if (menuOpen && openedByKeyboardRef.current) {
      openedByKeyboardRef.current = false
      requestAnimationFrame(() => {
        const firstItem = menuRef.current?.querySelector('[role="menuitem"]')
        firstItem?.focus()
      })
    }
  }, [menuOpen])

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      if (!menuOpen) {
        event.preventDefault()
        openedByKeyboardRef.current = true
        setOpenPath(location.pathname)
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        const firstItem = menuRef.current?.querySelector('[role="menuitem"]')
        firstItem?.focus()
      }
    } else if (event.key === 'Escape' && menuOpen) {
      event.preventDefault()
      closeMenu(true)
    }
  }

  const handleMenuKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu(true)
      return
    }
    if (event.key === 'Tab') {
      setOpenPath(null)
      return
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return

    const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])
    if (items.length === 0) return

    event.preventDefault()
    const currentIdx = items.indexOf(document.activeElement)
    let nextIdx = 0
    if (event.key === 'Home') {
      nextIdx = 0
    } else if (event.key === 'End') {
      nextIdx = items.length - 1
    } else if (event.key === 'ArrowDown') {
      nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % items.length
    } else if (event.key === 'ArrowUp') {
      nextIdx = currentIdx <= 0 ? items.length - 1 : currentIdx - 1
    }
    items[nextIdx]?.focus()
  }

  const goTo = (path) => {
    setOpenPath(null)
    navigate(path)
  }

  const handleLogout = () => {
    setOpenPath(null)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0A0A0A] font-sans text-zinc-100">
        <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-xl">
          <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-6">
              <NavLink
                to="/catalogo"
                className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-lg"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">
                  S
                </span>
                <span>Streamio</span>
              </NavLink>

              <nav aria-label="Navegación principal" className="flex items-center">
                <NavLink
                  to="/catalogo"
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                    }`
                  }
                >
                  Catálogo
                </NavLink>
              </nav>
            </div>

            <div ref={containerRef} className="relative">
              <button
                ref={triggerRef}
                id={triggerId}
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => {
                  openedByKeyboardRef.current = false
                  setOpenPath((prev) => (prev === location.pathname ? null : location.pathname))
                }}
                onKeyDown={handleTriggerKeyDown}
                className={`flex cursor-pointer items-center gap-2.5 rounded-full border px-2.5 py-1.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                  menuOpen
                    ? 'border-white/25 bg-white/10 text-white'
                    : 'border-white/10 bg-[#141414]/80 text-zinc-200 hover:border-white/20 hover:bg-white/10'
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    esInfantil
                      ? 'border border-amber-400/35 bg-amber-500/15 text-amber-200'
                      : 'border border-white/15 bg-white/10 text-white'
                  }`}
                >
                  {inicial}
                </span>
                <span className="hidden max-w-28 truncate font-medium text-zinc-100 sm:inline">
                  {nombrePerfil}
                </span>
                {esInfantil && (
                  <span className="hidden rounded-full border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200 md:inline">
                    Infantil
                  </span>
                )}
                <ChevronDown
                  className={`h-4 w-4 text-zinc-400 transition-transform duration-200 ${
                    menuOpen ? 'rotate-180 text-white' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    ref={menuRef}
                    role="menu"
                    aria-labelledby={triggerId}
                    onKeyDown={handleMenuKeyDown}
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    className="absolute right-0 mt-2 w-68 origin-top-right rounded-xl border border-white/10 bg-[#141414]/95 p-1.5 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="px-3 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-white">{nombrePerfil}</p>
                        {esInfantil && (
                          <span className="shrink-0 rounded-full border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                            Infantil
                          </span>
                        )}
                      </div>
                      {session?.email && (
                        <p className="mt-0.5 truncate text-xs text-zinc-400">{session.email}</p>
                      )}
                    </div>

                    <hr className="my-1 border-white/10" />

                    <div className="space-y-0.5 py-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => goTo('/perfiles')}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 transition hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white focus:outline-none"
                      >
                        <Users className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                        <span>Cambiar perfil</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => goTo('/cuenta')}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 transition hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white focus:outline-none"
                      >
                        <CreditCard className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                        <span>Mi cuenta y plan</span>
                      </button>
                    </div>

                    <hr className="my-1 border-white/10" />

                    <div className="space-y-0.5 py-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => goTo('/reportes')}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 transition hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white focus:outline-none"
                      >
                        <BarChart3 className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                        <span>Actividad y estadísticas</span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => goTo('/admin')}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 transition hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white focus:outline-none"
                        >
                          <ShieldCheck className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                          <span>Administración</span>
                        </button>
                      )}
                    </div>

                    <hr className="my-1 border-white/10" />

                    <div className="py-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-400 transition hover:bg-red-500/10 focus:bg-red-500/10 focus:outline-none"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>Cerrar sesión</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </MotionConfig>
  )
}
