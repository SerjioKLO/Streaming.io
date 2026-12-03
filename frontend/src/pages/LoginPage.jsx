import { Eye, EyeOff } from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, notify } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await apiFetch('/login', {
        method: 'POST',
        body: { email, clave },
      })
      login(data)
      notify('Sesión iniciada correctamente', 'ok')
      navigate('/perfiles', { replace: true })
    } catch (err) {
      setError(err.message)
      notify(err.message, 'bad')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (demoEmail, demoClave) => {
    setEmail(demoEmail)
    setClave(demoClave)
    setError('')
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4 py-10 font-sans text-zinc-100">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="glass-panel w-full max-w-md space-y-6 rounded-3xl p-6 sm:p-8"
        >
          <div className="space-y-2 text-center">
            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl font-bold text-black">
              S
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Iniciar sesión en Streamio
            </h1>
            <p className="text-sm text-zinc-400">Tu cine y series en un solo lugar</p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-zinc-200">
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="usuario@mail.com"
                className="min-h-11 w-full rounded-xl border border-white/10 bg-[#0A0A0A] px-3.5 text-sm text-white placeholder:text-zinc-500 transition focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="clave" className="block text-sm font-medium text-zinc-200">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="clave"
                  name="clave"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  value={clave}
                  onChange={(e) => {
                    setClave(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="••••••••"
                  className="min-h-11 w-full rounded-xl border border-white/10 bg-[#0A0A0A] pr-11 pl-3.5 text-sm text-white placeholder:text-zinc-500 transition focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="glass-ghost absolute inset-y-1 right-1 flex cursor-pointer items-center rounded-lg px-2.5 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="min-h-11 w-full cursor-pointer rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="space-y-2.5 border-t border-white/10 pt-4">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Accesos rápidos
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fillDemo('user1@mail.com', 'pass1*')}
                className="glass-ghost cursor-pointer rounded-full px-3 py-2 text-xs font-medium focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                Cuenta Admin
              </button>
              <button
                type="button"
                onClick={() => fillDemo('user5@mail.com', 'pass5*')}
                className="glass-ghost cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-amber-200/80 hover:text-amber-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                Cuenta Infantil
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  )
}
