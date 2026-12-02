import { LogOut, ShieldAlert, User } from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PerfilesPage() {
  const { session, seleccionarPerfil, logout } = useAuth()
  const navigate = useNavigate()

  const perfiles = session?.perfiles ?? []

  const handleSelect = (perfil) => {
    seleccionarPerfil(perfil)
    navigate('/catalogo')
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0A] px-4 py-10 font-sans text-zinc-100">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="w-full max-w-3xl space-y-8 text-center"
        >
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400">
              {session?.email}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              ¿Quién está viendo?
            </h1>
            <p className="text-sm text-zinc-400">
              Selecciona un perfil para personalizar tu experiencia y control parental
            </p>
          </div>

          {perfiles.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#141414] p-8 text-sm text-zinc-400">
              Esta cuenta aún no tiene perfiles creados.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {perfiles.map((perfil, idx) => {
                const nombre = perfil.nombre_perfil || 'Perfil'
                const inicial = nombre.trim().charAt(0).toUpperCase() || 'P'
                const esInfantil = perfil.es_infantil === '1'

                return (
                  <motion.button
                    key={perfil.id_perfil}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04, ease: 'easeOut' }}
                    onClick={() => handleSelect(perfil)}
                    className="group flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#141414] p-6 transition hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <div
                      className={`flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-semibold transition ${
                        esInfantil
                          ? 'border border-amber-400/30 bg-amber-500/15 text-amber-200 group-hover:bg-amber-500/25'
                          : 'border border-white/15 bg-white/10 text-white group-hover:bg-white/20'
                      }`}
                    >
                      {inicial || <User className="h-8 w-8" aria-hidden="true" />}
                    </div>

                    <span className="text-base font-semibold text-white">{nombre}</span>

                    {esInfantil && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        Infantil (L / 7+)
                      </span>
                    )}
                  </motion.button>
                )
              })}
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  )
}
