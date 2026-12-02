import {
  AlertCircle,
  BarChart3,
  Calendar,
  Film,
  Lock,
  PlayCircle,
  RefreshCw,
  Shield,
  Trophy,
  Users,
} from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { apiFetch } from '../api/client'
import Button from '../components/ui/button'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/Table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs'
import { useAuth } from '../context/AuthContext'

const PLAN_OPTIONS = [
  { value: '', label: 'Todos los planes' },
  { value: '1', label: 'Básico con Anuncios' },
  { value: '2', label: 'Básico' },
  { value: '3', label: 'Estándar' },
  { value: '4', label: 'Premium' },
]

function parseAnnualLine(line) {
  const match = line.match(
    /^PUESTO\s+(\d+)\s*\|\s*REPRODUCCIONES:\s*(\d+)\s*\|\s*PRODUCTORA:\s*(.+?)\s*\|\s*TÍTULO:\s*(.+)$/i,
  )
  if (!match) return null
  return {
    puesto: Number(match[1]),
    reproducciones: Number(match[2]),
    productora: match[3].trim(),
    titulo: match[4].trim(),
  }
}

export default function ReportesPage() {
  const { session, notify } = useAuth()
  const token = session?.token
  const isAdmin = session?.admin === true

  const [activeTab, setActiveTab] = useState('ranking')
  const [refreshNonce, setRefreshNonce] = useState(0)

  const [kpisState, setKpisState] = useState({ loading: true, data: null, error: '' })

  const [topRanking, setTopRanking] = useState(5)
  const [rankingState, setRankingState] = useState({ loading: true, rows: [], error: '' })

  const [anioInput, setAnioInput] = useState('2023')
  const [topAnualInput, setTopAnualInput] = useState(10)
  const [anualQuery, setAnualQuery] = useState({ anio: '2023', top: 10 })
  const [anualState, setAnualState] = useState({ loading: true, lineas: [], error: '' })
  const [anioError, setAnioError] = useState('')

  const [planFiltro, setPlanFiltro] = useState('')
  const [cuentasState, setCuentasState] = useState({ loading: false, rows: [], error: '' })

  const anualHeadingId = useId()
  const anioErrorId = useId()
  const anioInputRef = useRef(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false

    apiFetch('/kpis', { token })
      .then((data) => {
        if (!cancelled) setKpisState({ loading: false, data, error: '' })
      })
      .catch((err) => {
        if (!cancelled) {
          setKpisState({ loading: false, data: null, error: err.message })
          notify(err.message, 'bad')
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, refreshNonce, notify])

  useEffect(() => {
    if (!token) return
    let cancelled = false

    apiFetch(`/reportes/ranking?top=${encodeURIComponent(topRanking)}`, { token })
      .then((data) => {
        if (!cancelled) {
          setRankingState({ loading: false, rows: Array.isArray(data) ? data : [], error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRankingState({ loading: false, rows: [], error: err.message })
          notify(err.message, 'bad')
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, topRanking, refreshNonce, notify])

  useEffect(() => {
    if (!token) return
    let cancelled = false

    const params = new URLSearchParams({
      top: String(anualQuery.top),
      anio: String(anualQuery.anio),
    })

    apiFetch(`/reportes/anual?${params.toString()}`, { token })
      .then((data) => {
        if (!cancelled) {
          setAnualState({
            loading: false,
            lineas: Array.isArray(data?.lineas) ? data.lineas : [],
            error: '',
          })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAnualState({ loading: false, lineas: [], error: err.message })
          notify(err.message, 'bad')
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, anualQuery, refreshNonce, notify])

  useEffect(() => {
    if (!token || !isAdmin) return
    let cancelled = false

    const query = planFiltro ? `?plan=${encodeURIComponent(planFiltro)}` : ''
    apiFetch(`/reportes/cuentas${query}`, { token })
      .then((data) => {
        if (!cancelled) {
          setCuentasState({ loading: false, rows: Array.isArray(data) ? data : [], error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCuentasState({ loading: false, rows: [], error: err.message })
          notify(err.message, 'bad')
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, isAdmin, planFiltro, refreshNonce, notify])

  const refreshingAny =
    kpisState.loading || rankingState.loading || anualState.loading || cuentasState.loading

  const handleRefreshAll = () => {
    setKpisState((prev) => ({ ...prev, loading: true, error: '' }))
    setRankingState((prev) => ({ ...prev, loading: true, error: '' }))
    setAnualState((prev) => ({ ...prev, loading: true, error: '' }))
    if (isAdmin) {
      setCuentasState((prev) => ({ ...prev, loading: true, error: '' }))
    }
    setRefreshNonce((n) => n + 1)
  }

  const maxRankingPlays = useMemo(() => {
    if (rankingState.rows.length === 0) return 1
    return Math.max(1, ...rankingState.rows.map((r) => Number(r.reproducciones) || 0))
  }, [rankingState.rows])

  const parsedAnnualRows = useMemo(
    () => anualState.lineas.map(parseAnnualLine).filter(Boolean),
    [anualState.lineas],
  )

  const kpiCards = [
    {
      label: 'Reproducciones totales',
      value: kpisState.data?.reproducciones,
      hint: 'Visualizaciones acumuladas',
      icon: PlayCircle,
    },
    {
      label: 'Títulos en catálogo',
      value: kpisState.data?.titulos,
      hint: 'Disponibles para ver',
      icon: Film,
    },
    {
      label: 'Cuentas registradas',
      value: kpisState.data?.usuarios,
      hint: 'Miembros de la plataforma',
      icon: Users,
    },
    {
      label: 'Cuentas bloqueadas',
      value: kpisState.data?.bloqueadas,
      hint: 'Requieren reactivación',
      icon: Lock,
    },
  ]

  return (
    <MotionConfig reducedMotion="user">
      <div className="-mx-4 -my-6 min-h-[calc(100vh-3.75rem)] bg-[#0A0A0A] px-4 py-8 font-sans text-zinc-100 sm:-mx-6 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-8">
          <header className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-400">
                Analítica de la plataforma
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Actividad y Estadísticas
              </h1>
              <p className="max-w-2xl text-sm text-zinc-400">
                Resumen de reproducciones, títulos destacados y tendencias de visualización en Streamio.
              </p>
            </div>

            <Button
              variant="secondary"
              size="md"
              disabled={refreshingAny}
              onClick={handleRefreshAll}
              className="self-start bg-white/5 hover:bg-white/10 sm:self-auto"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshingAny ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {refreshingAny ? 'Actualizando...' : 'Actualizar datos'}
            </Button>
          </header>

          {kpisState.error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{kpisState.error}</span>
            </div>
          )}

          <section aria-label="Indicadores generales" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map((card, idx) => {
              const Icon = card.icon
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04, ease: 'easeOut' }}
                  className="rounded-2xl border border-white/10 bg-[#141414] p-5"
                >
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-medium">{card.label}</span>
                    <Icon className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  </div>
                  <div className="mt-3">
                    {kpisState.loading ? (
                      <div className="h-9 w-20 animate-pulse rounded-lg bg-white/10" />
                    ) : (
                      <p className="text-3xl font-semibold tracking-tight text-white tabular-nums">
                        {card.value ?? '—'}
                      </p>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">{card.hint}</p>
                </motion.div>
              )
            })}
          </section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            aria-label="Métricas de actividad y tendencias"
            className="space-y-6"
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList label="Secciones de actividad y estadísticas">
                <TabsTrigger value="ranking">
                  <span className="inline-flex items-center gap-2">
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                    Tendencias
                  </span>
                </TabsTrigger>
                <TabsTrigger value="anual">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    Resumen Anual
                  </span>
                </TabsTrigger>
                <TabsTrigger value="cuentas">
                  <span className="inline-flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                    Cuentas y Perfiles
                  </span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="ranking" className="space-y-4">
                <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#141414] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Títulos más vistos
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Clasificación de los contenidos con mayor número de reproducciones.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <label htmlFor="ranking-top" className="text-xs text-zinc-400">
                      Mostrar top
                    </label>
                    <select
                      id="ranking-top"
                      name="rankingTop"
                      value={topRanking}
                      onChange={(e) => {
                        setRankingState((prev) => ({ ...prev, loading: true, error: '' }))
                        setTopRanking(Number(e.target.value))
                      }}
                      className="h-9 rounded-lg border border-white/10 bg-[#0A0A0A] px-3 text-sm text-zinc-100 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                    >
                      <option value={3}>Top 3</option>
                      <option value={5}>Top 5</option>
                      <option value={10}>Top 10</option>
                    </select>
                  </div>
                </div>

                {rankingState.error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{rankingState.error}</span>
                  </div>
                ) : rankingState.loading ? (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-[#141414] p-5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <div key={idx} className="h-10 animate-pulse rounded-lg bg-white/5" />
                    ))}
                  </div>
                ) : rankingState.rows.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center">
                    <p className="text-sm font-medium text-zinc-200">
                      Aún no hay reproducciones registradas
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Reproduce títulos desde el Catálogo para ver aquí las tendencias de
                      visualización.
                    </p>
                  </div>
                ) : (
                  <TableContainer label="Ranking de contenidos más reproducidos">
                    <Table>
                      <TableCaption>Títulos más vistos en Streamio</TableCaption>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Puesto</TableHead>
                          <TableHead>ID</TableHead>
                          <TableHead>Título</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Reproducciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rankingState.rows.map((row) => {
                          const count = Number(row.reproducciones) || 0
                          const widthPct = Math.max(6, Math.round((count / maxRankingPlays) * 100))
                          return (
                            <TableRow key={row.id_contenido ?? row.puesto}>
                              <TableCell className="font-mono font-semibold text-white">
                                #{row.puesto}
                              </TableCell>
                              <TableCell className="font-mono text-xs text-zinc-400">
                                {row.id_contenido}
                              </TableCell>
                              <TableCell className="font-medium text-white">{row.titulo}</TableCell>
                              <TableCell>
                                <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-zinc-300">
                                  {row.tipo}
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <span className="w-8 font-mono text-sm font-medium text-white tabular-nums">
                                    {count}
                                  </span>
                                  <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-white/10 sm:block">
                                    <div
                                      className="h-full rounded-full bg-white"
                                      style={{ width: `${widthPct}%` }}
                                    />
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </TabsContent>

              <TabsContent value="anual" className="space-y-4">
                <form
                  aria-labelledby={anualHeadingId}
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault()
                    const parsedAnio = Number(anioInput)
                    if (!anioInput.trim() || !Number.isInteger(parsedAnio) || parsedAnio < 1990 || parsedAnio > 2035) {
                      setAnioError('Ingresa un año válido entre 1990 y 2035.')
                      anioInputRef.current?.focus()
                      return
                    }
                    setAnioError('')
                    setAnualState((prev) => ({ ...prev, loading: true, error: '' }))
                    setAnualQuery({ anio: String(parsedAnio), top: topAnualInput })
                  }}
                  className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#141414] p-5 sm:flex-row sm:items-end sm:justify-between"
                >
                  <div>
                    <h2 id={anualHeadingId} className="text-base font-semibold text-white">
                      Lo más visto por año
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Consulta el ranking histórico de reproducciones filtrado por año.
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="space-y-1">
                        <label htmlFor="anual-year" className="block text-xs text-zinc-400">
                          Año
                        </label>
                        <input
                          ref={anioInputRef}
                          id="anual-year"
                          name="anio"
                          type="number"
                          inputMode="numeric"
                          min={1990}
                          max={2035}
                          required
                          value={anioInput}
                          aria-invalid={anioError ? 'true' : 'false'}
                          aria-describedby={anioError ? anioErrorId : undefined}
                          onChange={(e) => {
                            setAnioInput(e.target.value)
                            if (anioError) setAnioError('')
                          }}
                          className="h-9 w-24 rounded-lg border border-white/10 bg-[#0A0A0A] px-3 text-sm text-white focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                        />
                      </div>

                      <div className="space-y-1">
                        <label htmlFor="anual-top" className="block text-xs text-zinc-400">
                          Límite
                        </label>
                        <select
                          id="anual-top"
                          name="top"
                          value={topAnualInput}
                          onChange={(e) => setTopAnualInput(Number(e.target.value))}
                          className="h-9 rounded-lg border border-white/10 bg-[#0A0A0A] px-3 text-sm text-white focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                        >
                          <option value={5}>Top 5</option>
                          <option value={10}>Top 10</option>
                          <option value={20}>Top 20</option>
                        </select>
                      </div>

                      <Button type="submit" variant="primary" size="sm" disabled={anualState.loading} className="h-9 px-4">
                        {anualState.loading ? 'Consultando...' : 'Consultar'}
                      </Button>
                    </div>

                    {anioError && (
                      <p id={anioErrorId} className="flex items-center gap-1.5 text-xs text-red-400">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{anioError}</span>
                      </p>
                    )}
                  </div>
                </form>

                {anualState.error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{anualState.error}</span>
                  </div>
                ) : anualState.loading ? (
                  <div className="h-44 animate-pulse rounded-2xl border border-white/10 bg-[#141414]" />
                ) : (
                  <div className="space-y-4">
                    {parsedAnnualRows.length > 0 ? (
                      <TableContainer label="Resumen anual de títulos más vistos">
                        <Table>
                          <TableCaption>Top contenidos del año {anualQuery.anio}</TableCaption>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Puesto</TableHead>
                              <TableHead>Título</TableHead>
                              <TableHead>Productora</TableHead>
                              <TableHead>Reproducciones</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {parsedAnnualRows.map((row) => (
                              <TableRow key={`${row.puesto}-${row.titulo}`}>
                                <TableCell className="font-mono font-semibold text-white">
                                  #{row.puesto}
                                </TableCell>
                                <TableCell className="font-medium text-white">{row.titulo}</TableCell>
                                <TableCell className="text-zinc-300">{row.productora}</TableCell>
                                <TableCell className="font-mono text-white tabular-nums">
                                  {row.reproducciones}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center">
                        <p className="text-sm font-medium text-zinc-200">
                          No hay reproducciones registradas para el año {anualQuery.anio}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Prueba seleccionando otro año para consultar el historial de tendencias.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="cuentas" className="space-y-4">
                {!isAdmin ? (
                  <div className="flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-[#141414] p-6 sm:flex-row sm:items-center">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-300">
                      <Shield className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-base font-semibold text-white">
                        Sección exclusiva para administradores
                      </h2>
                      <p className="text-sm text-zinc-400">
                        El resumen consolidado de cuentas y perfiles requiere una sesión con permisos
                        de administrador.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#141414] p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-base font-semibold text-white">
                          Actividad por suscripción y perfil
                        </h2>
                        <p className="text-xs text-zinc-400">
                          Resumen de cuentas registradas, perfiles activos y reproducciones por plan.
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <label htmlFor="cuentas-plan" className="text-xs text-zinc-400">
                          Filtrar plan
                        </label>
                        <select
                          id="cuentas-plan"
                          name="plan"
                          value={planFiltro}
                          onChange={(e) => {
                            setCuentasState((prev) => ({ ...prev, loading: true, error: '' }))
                            setPlanFiltro(e.target.value)
                          }}
                          className="h-9 rounded-lg border border-white/10 bg-[#0A0A0A] px-3 text-sm text-zinc-100 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                        >
                          {PLAN_OPTIONS.map((opt) => (
                            <option key={opt.value || 'all'} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {cuentasState.error ? (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{cuentasState.error}</span>
                      </div>
                    ) : cuentasState.loading ? (
                      <div className="space-y-2 rounded-xl border border-white/10 bg-[#141414] p-5">
                        {Array.from({ length: 6 }).map((_, idx) => (
                          <div key={idx} className="h-10 animate-pulse rounded-lg bg-white/5" />
                        ))}
                      </div>
                    ) : cuentasState.rows.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center">
                        <p className="text-sm font-medium text-zinc-200">
                          No hay cuentas para el filtro seleccionado
                        </p>
                      </div>
                    ) : (
                      <TableContainer label="Informe consolidado de cuentas y perfiles">
                        <Table>
                          <TableCaption>Cuentas, perfiles y reproducciones por plan</TableCaption>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Plan</TableHead>
                              <TableHead>Usuario</TableHead>
                              <TableHead>Perfil</TableHead>
                              <TableHead>Tipo</TableHead>
                              <TableHead>Reproducciones</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {cuentasState.rows.map((row, idx) => (
                              <TableRow key={`${row.id_usuario}-${row.perfil || 'none'}-${idx}`}>
                                <TableCell className="font-medium text-white">
                                  {row.nombre_plan}
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-col">
                                    <span className="text-zinc-100">{row.email}</span>
                                    <span className="font-mono text-[11px] text-zinc-500">
                                      ID #{row.id_usuario}
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {row.perfil ? (
                                    <span className="text-zinc-200">{row.perfil}</span>
                                  ) : (
                                    <span className="text-xs text-zinc-500">Sin perfiles</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {row.es_infantil === '1' ? (
                                    <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs text-zinc-200">
                                      Infantil
                                    </span>
                                  ) : row.es_infantil === '0' ? (
                                    <span className="text-xs text-zinc-400">Estándar</span>
                                  ) : (
                                    <span className="text-xs text-zinc-600">—</span>
                                  )}
                                </TableCell>
                                <TableCell className="font-mono text-white tabular-nums">
                                  {row.reproducciones ?? 0}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    )}
                  </>
                )}
              </TabsContent>
            </Tabs>
          </motion.section>
        </div>
      </div>
    </MotionConfig>
  )
}
