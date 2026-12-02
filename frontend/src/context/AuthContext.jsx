import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const SESSION_KEY = 'streamio_session'
const PROFILE_KEY = 'streamio_perfil_activo'

const AuthContext = createContext(null)

function readStoredJson(key) {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredJson(SESSION_KEY))
  const [perfilActivo, setPerfilActivo] = useState(() => readStoredJson(PROFILE_KEY))
  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  const clearToastTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scheduleToastDismiss = useCallback(() => {
    clearToastTimer()
    timerRef.current = setTimeout(() => {
      setToast(null)
      timerRef.current = null
    }, 4000)
  }, [clearToastTimer])

  useEffect(() => clearToastTimer, [clearToastTimer])

  const notify = useCallback(
    (msg, type = 'ok') => {
      setToast({ id: Date.now(), msg, type })
      scheduleToastDismiss()
    },
    [scheduleToastDismiss],
  )

  const dismissToast = useCallback(() => {
    clearToastTimer()
    setToast(null)
  }, [clearToastTimer])

  const login = useCallback((data) => {
    const nextSession = {
      token: data.token,
      email: data.email,
      admin: Boolean(data.admin),
      perfiles: Array.isArray(data.perfiles) ? data.perfiles : [],
    }
    setSession(nextSession)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))

    setPerfilActivo(null)
    sessionStorage.removeItem(PROFILE_KEY)
  }, [])

  const logout = useCallback(() => {
    setSession(null)
    setPerfilActivo(null)
    sessionStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(PROFILE_KEY)
  }, [])

  const seleccionarPerfil = useCallback((perfil) => {
    setPerfilActivo(perfil)
    if (perfil) {
      sessionStorage.setItem(PROFILE_KEY, JSON.stringify(perfil))
    } else {
      sessionStorage.removeItem(PROFILE_KEY)
    }
  }, [])

  const actualizarPerfiles = useCallback((perfiles) => {
    const lista = Array.isArray(perfiles) ? perfiles : []
    setSession((prev) => {
      if (!prev) return prev
      const next = { ...prev, perfiles: lista }
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const isError = toast?.type === 'bad'

  return (
    <AuthContext.Provider
      value={{
        session,
        perfilActivo,
        notify,
        login,
        logout,
        seleccionarPerfil,
        actualizarPerfiles,
      }}
    >
      {children}

      <div
        role="region"
        aria-label="Notificaciones"
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
      >
        {toast && (
          <div
            role="status"
            onFocus={clearToastTimer}
            onBlur={scheduleToastDismiss}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-opacity ${
              isError
                ? 'border-red-500/40 bg-red-950/90 text-red-100'
                : 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
            }`}
          >
            <span>{toast.msg}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Cerrar notificación"
              className="rounded px-1.5 py-0.5 text-xs opacity-75 transition hover:bg-white/10 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider')
  }
  return ctx
}
