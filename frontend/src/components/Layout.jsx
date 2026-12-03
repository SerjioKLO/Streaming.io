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

  const isCatalogo = location.pathname === '/catalogo'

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
        <header className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between gap-4 bg-transparent px-2 sm:px-3">
            <div className="pointer-events-auto flex items-center gap-5">
              <NavLink
                to="/catalogo"
                className="flex items-center gap-2.5 rounded-full py-1 pr-2 text-base font-semibold tracking-tight text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:text-lg"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-bold text-black">
                  S
                </span>
                <span>Streamio</span>
              </NavLink>

              <nav aria-label="Navegación principal" className="flex items-center">
                <NavLink
                  to="/catalogo"
                  className={({ isActive }) =>
                    `rounded-full px-3.5 py-1.5 text-sm font-medium focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                      isActive
                        ? 'glass-pill bg-white/15 text-white border-white/20'
                        : 'glass-ghost'
                    }`
                  }
                >
                  Catálogo
                </NavLink>
              </nav>
            </div>

            <div ref={containerRef} className="pointer-events-auto relative">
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
                className={`flex cursor-pointer items-center gap-2.5 rounded-full px-2 py-1 text-sm focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                  menuOpen
                    ? 'glass-button text-white'
                    : 'glass-ghost'
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    esInfantil
                      ? 'border border-amber-400/35 bg-amber-500/20 text-amber-200'
                      : 'border border-white/20 bg-white/15 text-white'
                  }`}
                >
                  {inicial}
                </span>
                <span className="hidden max-w-28 truncate font-medium text-zinc-100 sm:inline">
                  {nombrePerfil}
                </span>
                {esInfantil && (
                  <span className="hidden rounded-full border border-amber-400/25 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-200 md:inline">
                    Infantil
                  </span>
                )}
                <ChevronDown
                  className={`mr-1 h-4 w-4 text-zinc-300 transition-transform duration-200 ${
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
                    className="glass-panel absolute right-0 mt-3 w-68 origin-top-right rounded-2xl p-1.5"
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
                        className="glass-ghost flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm focus:bg-white/12 focus:text-white"
                      >
                        <Users className="h-4 w-4 text-current opacity-75" aria-hidden="true" />
                        <span>Cambiar perfil</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => goTo('/cuenta')}
                        className="glass-ghost flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm focus:bg-white/12 focus:text-white"
                      >
                        <CreditCard className="h-4 w-4 text-current opacity-75" aria-hidden="true" />
                        <span>Mi cuenta y plan</span>
                      </button>
                    </div>

                    <hr className="my-1 border-white/10" />

                    <div className="space-y-0.5 py-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => goTo('/reportes')}
                        className="glass-ghost flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm focus:bg-white/12 focus:text-white"
                      >
                        <BarChart3 className="h-4 w-4 text-current opacity-75" aria-hidden="true" />
                        <span>Actividad y estadísticas</span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => goTo('/admin')}
                          className="glass-ghost flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm focus:bg-white/12 focus:text-white"
                        >
                          <ShieldCheck className="h-4 w-4 text-current opacity-75" aria-hidden="true" />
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
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-transparent px-3 py-2 text-left text-sm font-medium text-red-400 transition-all duration-250 ease-out hover:border-red-500/20 hover:bg-red-500/10 focus:bg-red-500/10 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-[0.97]"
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

        <main
          className={
            isCatalogo
              ? 'w-full'
              : 'mx-auto max-w-7xl px-4 pt-24 pb-10 sm:px-6'
          }
        >
          <Outlet />
        </main>
      </div>
    </MotionConfig>
  )
}
