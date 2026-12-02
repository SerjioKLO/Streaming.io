import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Mail,
  Percent,
  Plus,
  Shield,
  Sparkles,
  User,
  Users,
} from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../api/client'
import Button from '../components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/Dialog'
import Input from '../components/ui/Input'
import { useAuth } from '../context/AuthContext'

const DESCUENTO_PRESETS = [0, 10, 25, 50]

function formatCurrency(value) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value))
}

function formatDate(raw) {
  if (!raw) return '—'
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return String(raw)
  return new Intl.DateTimeFormat('es-CL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed)
}

export default function CuentaPage() {
  const { session, perfilActivo, seleccionarPerfil, actualizarPerfiles, notify } = useAuth()
  const navigate = useNavigate()

  const modalTitleId = useId()
  const nombreInputId = useId()
  const nombreErrorId = useId()
  const descuentoHeadingId = useId()
  const descuentoInputId = useId()
  const descuentoHelpId = useId()
  const descuentoErrorId = useId()

  const nombreInputRef = useRef(null)
  const descuentoInputRef = useRef(null)

  const [descuentoInput, setDescuentoInput] = useState('0')
  const [cuentaState, setCuentaState] = useState({ loading: true, data: null, error: '' })
  const [calculandoDescuento, setCalculandoDescuento] = useState(false)
  const [descuentoError, setDescuentoError] = useState('')

  const [perfilesState, setPerfilesState] = useState({
    loading: true,
    items: session?.perfiles ?? [],
    error: '',
  })

  const [modalOpen, setModalOpen] = useState(false)
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevoInfantil, setNuevoInfantil] = useState(false)
  const [creandoPerfil, setCreandoPerfil] = useState(false)
  const [perfilError, setPerfilError] = useState('')

  const cargarCuenta = useCallback(
    async (descuento = 0, isDiscountCheck = false) => {
      if (!session?.token) return
      if (isDiscountCheck) {
        setCalculandoDescuento(true)
      } else {
        setCuentaState((prev) => ({ ...prev, loading: true, error: '' }))
      }
      setDescuentoError('')

      try {
        const data = await apiFetch(`/cuenta?descuento=${encodeURIComponent(descuento)}`, {
          token: session.token,
        })
        setCuentaState({ loading: false, data, error: '' })
      } catch (err) {
        if (isDiscountCheck) {
          setDescuentoError(err.message)
        } else {
          setCuentaState({ loading: false, data: null, error: err.message })
        }
        notify(err.message, 'bad')
      } finally {
        if (isDiscountCheck) {
          setCalculandoDescuento(false)
        }
      }
    },
    [session?.token, notify],
  )

  const cargarPerfiles = useCallback(async () => {
    if (!session?.token) return
    setPerfilesState((prev) => ({ ...prev, loading: true, error: '' }))
    try {
      const data = await apiFetch('/perfiles', { token: session.token })
      const lista = Array.isArray(data) ? data : []
      setPerfilesState({ loading: false, items: lista, error: '' })
      actualizarPerfiles(lista)
    } catch (err) {
      setPerfilesState((prev) => ({ ...prev, loading: false, error: err.message }))
      notify(err.message, 'bad')
    }
  }, [session?.token, actualizarPerfiles, notify])

  useEffect(() => {
    if (!session?.token) return
    cargarCuenta(0, false)
    cargarPerfiles()
  }, [session?.token, cargarCuenta, cargarPerfiles])

  const handleAplicarDescuento = (e) => {
    e.preventDefault()
    const raw = descuentoInput.trim()
    const valor = raw === '' ? 0 : Number(raw)
    if (Number.isNaN(valor)) {
      setDescuentoError('Ingresa un porcentaje numérico válido.')
      descuentoInputRef.current?.focus()
      return
    }
    cargarCuenta(valor, true)
  }

  const handlePresetDescuento = (pct) => {
    setDescuentoInput(String(pct))
    cargarCuenta(pct, true)
  }

  const handleCrearPerfil = async (e) => {
    e.preventDefault()
    if (!session?.token) return

    const nombreTrim = nuevoNombre.trim()
    if (!nombreTrim) {
      setPerfilError('Ingresa un nombre válido para el perfil.')
      nombreInputRef.current?.focus()
      return
    }

    setPerfilError('')
    setCreandoPerfil(true)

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
      setPerfilesState({ loading: false, items: lista, error: '' })
      actualizarPerfiles(lista)
      setNuevoNombre('')
      setNuevoInfantil(false)
      setModalOpen(false)
      notify(`Perfil "${nombreTrim}" creado correctamente`, 'ok')
      cargarCuenta(Number(descuentoInput) || 0, false)
    } catch (err) {
      setPerfilError(err.message)
      notify(err.message, 'bad')
    } finally {
      setCreandoPerfil(false)
    }
  }

  const cuenta = cuentaState.data
  const totalPerfiles = cuenta?.total ?? perfilesState.items.length
  const limitePerfiles = cuenta?.limite ?? 0
  const cumpleLimite = cuenta?.cumple !== 'N'
  const cupoPct =
    limitePerfiles > 0 ? Math.min(100, Math.round((totalPerfiles / limitePerfiles) * 100)) : 0

  return (
    <MotionConfig reducedMotion="user">
      <div className="-mx-4 -my-6 min-h-[calc(100vh-3.75rem)] bg-[#0A0A0A] px-4 py-8 font-sans text-zinc-100 sm:-mx-6 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-8">
          <header className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-400">
                Suscripción y Perfiles
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Mi Cuenta
              </h1>
              <p className="text-sm text-zinc-400">
                Administra tu suscripción, calcula descuentos promocionales y gestiona los perfiles
                de tu cuenta.
              </p>
            </div>

            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate('/perfiles')}
              className="self-start bg-white/5 hover:bg-white/10 sm:self-auto"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              Cambiar de perfil
            </Button>
          </header>

          {cuentaState.error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{cuentaState.error}</span>
            </div>
          )}

          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            aria-label="Resumen de cuenta y suscripción"
            className="grid grid-cols-1 gap-6 lg:grid-cols-5"
          >
            <div className="space-y-6 rounded-2xl border border-white/10 bg-[#141414] p-6 lg:col-span-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Plan de suscripción actual
                  </p>
                  {cuentaState.loading ? (
                    <div className="mt-2 h-8 w-44 animate-pulse rounded-lg bg-white/10" />
                  ) : (
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                      {cuenta?.nombre_plan || '—'}
                    </h2>
                  )}
                  {cuenta?.descripcion_plan && (
                    <p className="mt-1 text-sm text-zinc-400">{cuenta.descripcion_plan}</p>
                  )}
                </div>

                {!cuentaState.loading && cuenta && (
                  <div className="text-right">
                    <p className="text-2xl font-semibold text-white tabular-nums">
                      {formatCurrency(cuenta.precio_final)}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {Number(cuenta.descuento) > 0
                        ? `Base ${formatCurrency(cuenta.precio_base)} · -${cuenta.descuento}%`
                        : 'Tarifa mensual'}
                    </p>
                  </div>
                )}
              </div>

              <dl className="grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    Correo electrónico
                  </dt>
                  <dd className="mt-1 truncate text-sm font-medium text-white">
                    {cuenta?.email || session?.email || '—'}
                  </dd>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    Método de pago
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-white">
                    {cuenta?.metodo_pago || 'No especificado'}
                  </dd>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Miembro desde
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-white">
                    {formatDate(cuenta?.fecha_registro)}
                  </dd>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    Auditoría de plan
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                    {cuentaState.loading ? (
                      <span className="inline-block h-4 w-36 animate-pulse rounded bg-white/10" />
                    ) : !cuenta ? (
                      <span className="text-zinc-500">—</span>
                    ) : cumpleLimite ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Cumple límite ({totalPerfiles}/{limitePerfiles})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-red-400">
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                        Excede límite ({totalPerfiles}/{limitePerfiles})
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col justify-between space-y-5 rounded-2xl border border-white/10 bg-[#141414] p-6 lg:col-span-2">
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-400">
                  <Percent className="h-3.5 w-3.5" aria-hidden="true" />
                  Beneficios y promociones
                </p>
                <h2 id={descuentoHeadingId} className="text-lg font-semibold text-white">
                  Simulador de descuento
                </h2>
                <p id={descuentoHelpId} className="text-xs leading-relaxed text-zinc-400">
                  Ingresa un porcentaje promocional (0 a 100%) para proyectar tu tarifa mensual.
                </p>
              </div>

              <form onSubmit={handleAplicarDescuento} aria-labelledby={descuentoHeadingId} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor={descuentoInputId} className="block text-xs text-zinc-400">
                    Porcentaje de descuento (%)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      ref={descuentoInputRef}
                      id={descuentoInputId}
                      name="descuento"
                      type="number"
                      inputMode="numeric"
                      step="1"
                      value={descuentoInput}
                      onChange={(e) => {
                        setDescuentoInput(e.target.value)
                        if (descuentoError) setDescuentoError('')
                      }}
                      aria-invalid={descuentoError ? 'true' : 'false'}
                      aria-describedby={
                        descuentoError ? `${descuentoHelpId} ${descuentoErrorId}` : descuentoHelpId
                      }
                      className="bg-[#0A0A0A]"
                    />
                    <Button type="submit" variant="primary" size="md" disabled={calculandoDescuento}>
                      {calculandoDescuento ? 'Calculando...' : 'Calcular'}
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {DESCUENTO_PRESETS.map((pct) => {
                    const active = Number(cuenta?.descuento) === pct
                    return (
                      <button
                        key={pct}
                        type="button"
                        disabled={calculandoDescuento}
                        onClick={() => handlePresetDescuento(pct)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          active
                            ? 'bg-white text-black'
                            : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        {pct}%
                      </button>
                    )
                  })}
                </div>

                {descuentoError && (
                  <div
                    id={descuentoErrorId}
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{descuentoError}</span>
                  </div>
                )}
              </form>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.05, ease: 'easeOut' }}
            aria-label="Gestión de perfiles"
            className="space-y-5 rounded-2xl border border-white/10 bg-[#141414] p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-white">Perfiles de la cuenta</h2>
                {cuentaState.loading ? (
                  <div className="h-4 w-56 animate-pulse rounded bg-white/10" />
                ) : (
                  <p className="text-xs text-zinc-400">
                    Cupo actual: <span className="font-medium text-zinc-200">{totalPerfiles}</span> de{' '}
                    <span className="font-medium text-zinc-200">{limitePerfiles || '—'}</span>{' '}
                    perfiles incluidos en tu plan.
                  </p>
                )}
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setPerfilError('')
                  setModalOpen(true)
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nuevo perfil
              </Button>
            </div>

            {limitePerfiles > 0 && (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    totalPerfiles >= limitePerfiles ? 'bg-zinc-300' : 'bg-white'
                  }`}
                  style={{ width: `${cupoPct}%` }}
                />
              </div>
            )}

            {perfilError && !modalOpen && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-medium text-red-300">No se pudo completar la operación</p>
                  <p className="mt-0.5">{perfilError}</p>
                </div>
              </div>
            )}

            {perfilesState.error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{perfilesState.error}</span>
              </div>
            )}

            {perfilesState.loading && perfilesState.items.length === 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 animate-pulse rounded-xl border border-white/5 bg-[#0A0A0A]"
                  />
                ))}
              </div>
            ) : perfilesState.items.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-8 text-center text-sm text-zinc-400">
                No hay perfiles registrados en esta cuenta todavía.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {perfilesState.items.map((perfil) => {
                  const isActive = perfilActivo?.id_perfil === perfil.id_perfil
                  const isInfantil = perfil.es_infantil === '1'
                  const inicial = (perfil.nombre_perfil || 'P').trim().charAt(0).toUpperCase()

                  return (
                    <div
                      key={perfil.id_perfil}
                      className={`flex flex-col justify-between gap-4 rounded-xl border p-4 transition ${
                        isActive
                          ? 'border-white/30 bg-white/[0.06]'
                          : 'border-white/10 bg-[#0A0A0A]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-base font-semibold text-white">
                            {inicial || <User className="h-5 w-5" aria-hidden="true" />}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {perfil.nombre_perfil}
                            </p>
                            <p className="font-mono text-[11px] text-zinc-500">
                              ID #{perfil.id_perfil}
                            </p>
                          </div>
                        </div>

                        {isInfantil ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-zinc-200">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            Infantil
                          </span>
                        ) : (
                          <span className="shrink-0 text-[11px] text-zinc-500">Estándar</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <span className="text-xs text-zinc-400">
                          {isInfantil ? 'Clasificación L / 7+' : 'Sin restricción de edad'}
                        </span>

                        {isActive ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-white">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Activo
                          </span>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              seleccionarPerfil(perfil)
                              notify(`Perfil cambiado a "${perfil.nombre_perfil}"`, 'ok')
                            }}
                            className="h-7 bg-white/5 px-2.5 text-xs hover:bg-white/10"
                          >
                            Usar perfil
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.section>
        </div>

        <Dialog open={modalOpen} onOpenChange={setModalOpen} ariaLabelledBy={modalTitleId}>
          <DialogContent>
            <div className="p-6 sm:p-8">
              <DialogHeader>
                <DialogTitle id={modalTitleId}>Crear nuevo perfil</DialogTitle>
                <DialogDescription>
                  El límite de perfiles se ajusta automáticamente según tu plan (
                  {cuenta?.nombre_plan || 'actual'}).
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCrearPerfil} aria-labelledby={modalTitleId} noValidate className="mt-6 space-y-5">
                {perfilError && (
                  <div
                    id={nombreErrorId}
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-red-300">No se pudo crear el perfil</p>
                      <p className="mt-0.5">{perfilError}</p>
                    </div>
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
                      if (perfilError) setPerfilError('')
                    }}
                    aria-invalid={perfilError ? 'true' : 'false'}
                    aria-describedby={perfilError ? nombreErrorId : undefined}
                    className="bg-[#0A0A0A]"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-[#0A0A0A] p-4">
                  <input
                    type="checkbox"
                    checked={nuevoInfantil}
                    onChange={(e) => setNuevoInfantil(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-white"
                  />
                  <div className="space-y-0.5">
                    <span className="block text-sm font-medium text-white">Perfil infantil</span>
                    <span className="block text-xs text-zinc-400">
                      Restringe la reproducción a contenidos aptos para todo público y mayores de 7
                      años (L / 7+).
                    </span>
                  </div>
                </label>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => setModalOpen(false)}
                    className="bg-white/5 hover:bg-white/10"
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" variant="primary" size="md" disabled={creandoPerfil}>
                    {creandoPerfil ? 'Creando perfil...' : 'Crear perfil'}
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
