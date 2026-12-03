import { AlertCircle, LogOut, Plus, User } from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api/client'
import Button from '../components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/Dialog'
import Input from '../components/ui/Input'
import { useAuth } from '../context/AuthContext'

const AVATAR_PALETTES = [
  {
    gradient: 'from-blue-600/85 via-blue-900/90 to-slate-950',
    glow: 'rgba(37, 99, 235, 0.78)',
  },
  {
    gradient: 'from-emerald-600/85 via-emerald-900/90 to-zinc-950',
    glow: 'rgba(5, 150, 105, 0.78)',
  },
  {
    gradient: 'from-indigo-500/85 via-indigo-900/90 to-slate-950',
    glow: 'rgba(99, 102, 241, 0.78)',
  },
  {
    gradient: 'from-amber-500/85 via-amber-800/90 to-stone-950',
    glow: 'rgba(217, 119, 6, 0.78)',
  },
  {
    gradient: 'from-rose-600/85 via-rose-900/90 to-neutral-950',
    glow: 'rgba(225, 29, 72, 0.75)',
  },
  {
    gradient: 'from-cyan-600/85 via-sky-900/90 to-slate-950',
    glow: 'rgba(8, 145, 178, 0.78)',
  },
]

const KIDS_PALETTE = {
  gradient: 'from-amber-400/90 via-orange-700/90 to-stone-950',
  glow: 'rgba(245, 158, 11, 0.8)',
}

const DEFAULT_GLOW = 'rgba(255, 255, 255, 0.14)'

function getPaletteForProfile(perfil, idx) {
  if (perfil?.es_infantil === '1') {
    return KIDS_PALETTE
  }
  return AVATAR_PALETTES[idx % AVATAR_PALETTES.length]
}

export default function PerfilesPage() {
  const { session, perfilActivo, seleccionarPerfil, actualizarPerfiles, logout, notify } =
    useAuth()
  const navigate = useNavigate()

  const [hoveredId, setHoveredId] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevoInfantil, setNuevoInfantil] = useState(false)
  const [creando, setCreando] = useState(false)
  const [formError, setFormError] = useState('')

  const modalTitleId = useId()
  const nombreInputId = useId()
  const errorId = useId()
  const nombreInputRef = useRef(null)

  const perfiles = session?.perfiles ?? []

  const activeGlow = (() => {
    if (hoveredId === null) return DEFAULT_GLOW
    if (hoveredId === 'add') return 'rgba(255, 255, 255, 0.28)'
    const idx = perfiles.findIndex((p) => p.id_perfil === hoveredId)
    if (idx === -1) return DEFAULT_GLOW
    return getPaletteForProfile(perfiles[idx], idx).glow
  })()

  const handleSelect = (perfil) => {
    seleccionarPerfil(perfil)
    navigate('/catalogo')
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const handleCreateProfile = async (e) => {
    e.preventDefault()
    if (!session?.token) return

    const nombreTrim = nuevoNombre.trim()
    if (!nombreTrim) {
      setFormError('Ingresa un nombre válido para el perfil.')
      nombreInputRef.current?.focus()
      return
    }

    setFormError('')
    setCreando(true)

    try {
      const listaActualizada = await apiFetch('/perfiles', {
        method: 'POST',
        token: session.token,
        body: {
          nombre: nombreTrim,
          infantil: nuevoInfantil,
        },
      })
      const lista = Array.isArray(listaActualizada) ? listaActualizada : []
      actualizarPerfiles(lista)
      setNuevoNombre('')
      setNuevoInfantil(false)
      setModalOpen(false)
      notify(`Perfil "${nombreTrim}" creado correctamente`, 'ok')
    } catch (err) {
      setFormError(err.message)
      notify(err.message, 'bad')
    } finally {
      setCreando(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#0A0A0A] font-sans text-zinc-100">
        {/* Ambient Glow dinámico reactivo al perfil en hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
        >
          <motion.div
            animate={{ backgroundColor: activeGlow }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-[34rem] w-[34rem] rounded-full opacity-20 blur-[120px]"
          />
        </div>

        {/* Header minimalista */}
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-6 sm:px-8">
          {perfilActivo ? (
            <Link
              to="/catalogo"
              className="flex items-center gap-2.5 rounded-full py-1 pr-2 text-lg font-semibold tracking-tight text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-black">
                S
              </span>
              <span>Streamio</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-black">
                S
              </span>
              <span>Streamio</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="glass-ghost inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium sm:text-sm focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </header>

        {/* Escenario principal centrado */}
        <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pt-4 pb-16 sm:px-8">
          <div className="w-full max-w-5xl space-y-12 text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="space-y-3"
            >
              <h1 className="text-3xl font-semibold tracking-tight text-white md:text-5xl">
                ¿Quién está viendo?
              </h1>
              <p className="text-sm text-zinc-400 md:text-base">
                Selecciona tu perfil para continuar en Streamio
              </p>
            </motion.div>

            <div className="flex flex-wrap items-start justify-center gap-8">
              {perfiles.map((perfil, idx) => {
                const nombre = perfil.nombre_perfil || 'Perfil'
                const inicial = nombre.trim().charAt(0).toUpperCase() || 'P'
                const esInfantil = perfil.es_infantil === '1'
                const palette = getPaletteForProfile(perfil, idx)

                const isHovered = hoveredId === perfil.id_perfil
                const isDimmed = hoveredId !== null && !isHovered

                return (
                  <motion.div
                    key={perfil.id_perfil}
                    initial={{ opacity: 0, y: 18, scale: 0.94 }}
                    animate={{
                      opacity: isDimmed ? 0.45 : 1,
                      y: isHovered ? -6 : 0,
                      scale: isHovered ? 1.06 : isDimmed ? 0.95 : 1,
                    }}
                    transition={{
                      opacity: { duration: 0.24, ease: 'easeOut' },
                      y: { duration: 0.25, ease: 'easeOut' },
                      scale: { duration: 0.25, ease: 'easeOut' },
                    }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(perfil)}
                      onMouseEnter={() => setHoveredId(perfil.id_perfil)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(perfil.id_perfil)}
                      onBlur={() => setHoveredId(null)}
                      className="group flex cursor-pointer flex-col items-center gap-3.5 focus-visible:outline-none"
                    >
                      <div
                        className={`relative flex h-32 w-32 items-center justify-center rounded-3xl border border-white/20 bg-gradient-to-br ${palette.gradient} shadow-[inset_0_1px_0_0_rgba(255,255,255,0.3)] transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-white/80 md:h-40 md:w-40 ${
                          isHovered ? 'ring-2 ring-white/70 shadow-2xl' : ''
                        }`}
                      >
                        <span className="select-none text-4xl font-semibold tracking-tight text-white drop-shadow-sm md:text-5xl">
                          {inicial || <User className="h-12 w-12" aria-hidden="true" />}
                        </span>

                        {esInfantil && (
                          <span className="glass-pill absolute right-2.5 bottom-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white">
                            KIDS
                          </span>
                        )}
                      </div>

                      <span className="max-w-[8.5rem] truncate text-sm font-medium text-zinc-300 transition-colors group-hover:text-white md:max-w-[10rem] md:text-base">
                        {nombre}
                      </span>
                    </button>
                  </motion.div>
                )
              })}

              {/* Tarjeta para añadir un nuevo perfil */}
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                animate={{
                  opacity: hoveredId !== null && hoveredId !== 'add' ? 0.45 : 1,
                  y: hoveredId === 'add' ? -6 : 0,
                  scale:
                    hoveredId === 'add'
                      ? 1.06
                      : hoveredId !== null && hoveredId !== 'add'
                        ? 0.95
                        : 1,
                }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                whileTap={{ scale: 0.96 }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setFormError('')
                    setModalOpen(true)
                  }}
                  onMouseEnter={() => setHoveredId('add')}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId('add')}
                  onBlur={() => setHoveredId(null)}
                  className="group flex cursor-pointer flex-col items-center gap-3.5 focus-visible:outline-none"
                >
                  <div
                    className={`glass-panel flex h-32 w-32 items-center justify-center rounded-3xl transition-all duration-300 group-hover:bg-white/10 group-focus-visible:ring-2 group-focus-visible:ring-white/80 md:h-40 md:w-40 ${
                      hoveredId === 'add' ? 'ring-2 ring-white/70 shadow-2xl' : ''
                    }`}
                  >
                    <Plus
                      className="h-10 w-10 text-zinc-300 transition-transform duration-300 group-hover:scale-110 group-hover:text-white md:h-12 md:w-12"
                      aria-hidden="true"
                    />
                  </div>

                  <span className="text-sm font-medium text-zinc-300 transition-colors group-hover:text-white md:text-base">
                    Añadir perfil
                  </span>
                </button>
              </motion.div>
            </div>
          </div>
        </main>

        <Dialog open={modalOpen} onOpenChange={setModalOpen} ariaLabelledBy={modalTitleId}>
          <DialogContent>
            <div className="p-6 sm:p-8">
              <DialogHeader>
                <DialogTitle id={modalTitleId}>Crear nuevo perfil</DialogTitle>
                <DialogDescription>
                  Personaliza un perfil adicional según el cupo disponible en tu plan actual.
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleCreateProfile}
                aria-labelledby={modalTitleId}
                noValidate
                className="mt-6 space-y-5"
              >
                {formError && (
                  <div
                    id={errorId}
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor={nombreInputId} className="block text-sm font-medium text-zinc-200">
                    Nombre del perfil <span aria-hidden="true">*</span>
                  </label>
                  <Input
                    ref={nombreInputRef}
                    id={nombreInputId}
                    name="nombre"
                    type="text"
                    required
                    maxLength={50}
                    autoFocus
                    placeholder="Ej. Invitados o Sofía"
                    value={nuevoNombre}
                    onChange={(e) => {
                      setNuevoNombre(e.target.value)
                      if (formError) setFormError('')
                    }}
                    aria-invalid={formError ? 'true' : 'false'}
                    aria-describedby={formError ? errorId : undefined}
                    className="bg-[#0A0A0A]"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#0A0A0A]/80 p-4">
                  <input
                    type="checkbox"
                    checked={nuevoInfantil}
                    onChange={(e) => setNuevoInfantil(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-white"
                  />
                  <div className="space-y-0.5">
                    <span className="block text-sm font-medium text-white">Perfil infantil</span>
                    <span className="block text-xs text-zinc-400">
                      Restringe la reproducción a títulos aptos para todo público y mayores de 7 años
                      (L / 7+).
                    </span>
                  </div>
                </label>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={() => setModalOpen(false)}
                    className="rounded-full"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={creando}
                    className="rounded-full"
                  >
                    {creando ? 'Creando perfil...' : 'Crear perfil'}
                  </Button>
                </div>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  )
}
