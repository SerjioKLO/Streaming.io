import {
  AlertCircle,
  ClipboardList,
  Database,
  Edit3,
  Film,
  Lock,
  PlayCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { apiFetch } from '../api/client'
import ContenidoFormModal from '../components/admin/ContenidoFormModal'
import Button from '../components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/Dialog'
import { SearchInput } from '../components/ui/Input'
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

const TIPO_LABELS = {
  pelicula: 'Película',
  serie: 'Serie',
  documental: 'Documental',
  cortometraje: 'Cortometraje',
}

function formatDateTime(raw) {
  if (!raw) return '—'
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return String(raw)
  return new Intl.DateTimeFormat('es-CL', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export default function AdminPage() {
  const { session, notify } = useAuth()
  const token = session?.token

  const [activeTab, setActiveTab] = useState('usuarios')
  const [refreshNonce, setRefreshNonce] = useState(0)

  const [kpisState, setKpisState] = useState({ loading: true, data: null, error: '' })

  const [planFiltro, setPlanFiltro] = useState('')
  const [cuentasQuery, setCuentasQuery] = useState('')
  const [cuentasState, setCuentasState] = useState({ loading: true, rows: [], error: '' })
  const [unlockModalOpen, setUnlockModalOpen] = useState(false)
  const [desbloqueando, setDesbloqueando] = useState(false)

  const [catalogoQuery, setCatalogoQuery] = useState('')
  const [catalogoTipo, setCatalogoTipo] = useState('')
  const [catalogoState, setCatalogoState] = useState({ loading: true, items: [], error: '' })

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formSessionKey, setFormSessionKey] = useState(0)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [auditoriaState, setAuditoriaState] = useState({ loading: true, rows: [], error: '' })

  const unlockTitleId = useId()
  const deleteTitleId = useId()

  const triggerRefresh = useCallback(() => {
    setKpisState((prev) => ({ ...prev, loading: true, error: '' }))
    setCuentasState((prev) => ({ ...prev, loading: true, error: '' }))
    setCatalogoState((prev) => ({ ...prev, loading: true, error: '' }))
    setAuditoriaState((prev) => ({ ...prev, loading: true, error: '' }))
    setRefreshNonce((n) => n + 1)
  }, [])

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
  }, [token, planFiltro, refreshNonce, notify])

  useEffect(() => {
    if (!token) return
    let cancelled = false

    apiFetch('/catalogo', { token })
      .then((data) => {
        if (!cancelled) {
          setCatalogoState({ loading: false, items: Array.isArray(data) ? data : [], error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCatalogoState({ loading: false, items: [], error: err.message })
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

    apiFetch('/admin/auditoria', { token })
      .then((data) => {
        if (!cancelled) {
          setAuditoriaState({ loading: false, rows: Array.isArray(data) ? data : [], error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAuditoriaState({ loading: false, rows: [], error: err.message })
          notify(err.message, 'bad')
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, refreshNonce, notify])

  const handleDesbloquearCuentas = async () => {
    if (!token) return
    setDesbloqueando(true)
    try {
      const res = await apiFetch('/admin/desbloquear', {
        method: 'POST',
        token,
      })
      notify(res.mensaje || 'Todas las cuentas bloqueadas han sido reactivadas', 'ok')
      setUnlockModalOpen(false)
      triggerRefresh()
    } catch (err) {
      notify(err.message, 'bad')
    } finally {
      setDesbloqueando(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!token || !deleteTarget?.mongoId) return
    setDeleting(true)
    try {
      await apiFetch(`/admin/contenidos/${encodeURIComponent(deleteTarget.mongoId)}`, {
        method: 'DELETE',
        token,
      })
      notify(`"${deleteTarget.titulo}" eliminado del catálogo`, 'ok')
      setDeleteTarget(null)
      triggerRefresh()
    } catch (err) {
      notify(err.message, 'bad')
    } finally {
      setDeleting(false)
    }
  }

  const openCreateModal = () => {
    setEditingItem(null)
    setFormSessionKey((k) => k + 1)
    setFormModalOpen(true)
  }

  const openEditModal = (item) => {
    setEditingItem(item)
    setFormSessionKey((k) => k + 1)
    setFormModalOpen(true)
  }

  const filteredCuentas = useMemo(() => {
    const q = cuentasQuery.trim().toLowerCase()
    if (!q) return cuentasState.rows
    return cuentasState.rows.filter(
      (row) =>
        String(row.email || '').toLowerCase().includes(q) ||
        String(row.perfil || '').toLowerCase().includes(q) ||
        String(row.nombre_plan || '').toLowerCase().includes(q),
    )
  }, [cuentasState.rows, cuentasQuery])

  const filteredCatalogo = useMemo(() => {
    const q = catalogoQuery.trim().toLowerCase()
    return catalogoState.items.filter((item) => {
      if (catalogoTipo && item.tipo !== catalogoTipo) return false
      if (!q) return true
      return (
        String(item.titulo || '').toLowerCase().includes(q) ||
        String(item.detalles?.productora || '').toLowerCase().includes(q)
      )
    })
  }, [catalogoState.items, catalogoQuery, catalogoTipo])

  const refreshingAny =
    kpisState.loading || cuentasState.loading || catalogoState.loading || auditoriaState.loading

  const blockedCount = Number(kpisState.data?.bloqueadas ?? 0)

  const summaryCards = [
    {
      label: 'Usuarios registrados',
      value: kpisState.data?.usuarios,
      hint: 'Cuentas totales',
      icon: Users,
    },
    {
      label: 'Cuentas bloqueadas',
      value: kpisState.data?.bloqueadas,
      hint: 'Bloqueos por intentos fallidos',
      icon: Lock,
      highlightDanger: blockedCount > 0,
    },
    {
      label: 'Catálogo disponible',
      value: kpisState.data?.titulos,
      hint: 'Títulos publicados',
      icon: Film,
    },
    {
      label: 'Reproducciones',
      value: kpisState.data?.reproducciones,
      hint: 'Total de visualizaciones',
      icon: PlayCircle,
    },
  ]

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full font-sans text-zinc-100">
        <div className="space-y-8">
          <header className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-zinc-400">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Gestión de plataforma
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Administración
              </h1>
              <p className="max-w-2xl text-sm text-zinc-400">
                Control de cuentas de usuario, publicación de títulos y registro de actividad de la
                plataforma.
              </p>
            </div>

            <Button
              variant="ghost"
              size="md"
              disabled={refreshingAny}
              onClick={triggerRefresh}
              className="self-start rounded-full sm:self-auto"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshingAny ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {refreshingAny ? 'Sincronizando...' : 'Actualizar datos'}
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

          <section aria-label="Resumen operativo" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map((card, idx) => {
              const Icon = card.icon
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04, ease: 'easeOut' }}
                  className={`rounded-2xl border p-5 ${
                    card.highlightDanger
                      ? 'border-red-500/30 bg-red-500/10'
                      : 'border-white/10 bg-[#141414]'
                  }`}
                >
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-medium">{card.label}</span>
                    <Icon
                      className={`h-4 w-4 ${card.highlightDanger ? 'text-red-400' : 'text-zinc-400'}`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3">
                    {kpisState.loading ? (
                      <div className="h-9 w-20 animate-pulse rounded-lg bg-white/10" />
                    ) : (
                      <p
                        className={`text-3xl font-semibold tracking-tight tabular-nums ${
                          card.highlightDanger ? 'text-red-300' : 'text-white'
                        }`}
                      >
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
            aria-label="Herramientas administrativas"
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList label="Secciones de administración">
                <TabsTrigger value="usuarios">
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    Usuarios y Accesos
                  </span>
                </TabsTrigger>
                <TabsTrigger value="catalogo">
                  <span className="inline-flex items-center gap-2">
                    <Database className="h-4 w-4" aria-hidden="true" />
                    Catálogo ({catalogoState.items.length})
                  </span>
                </TabsTrigger>
                <TabsTrigger value="auditoria">
                  <span className="inline-flex items-center gap-2">
                    <ClipboardList className="h-4 w-4" aria-hidden="true" />
                    Registro de Actividad
                  </span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="usuarios" className="space-y-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#141414] p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-white">
                        Reactivación de cuentas bloqueadas
                      </h2>
                      {!kpisState.loading && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            blockedCount > 0
                              ? 'border border-red-500/20 bg-red-500/10 text-red-400'
                              : 'border border-white/10 bg-white/5 text-zinc-300'
                          }`}
                        >
                          {blockedCount === 1
                            ? '1 cuenta bloqueada'
                            : `${blockedCount} cuentas bloqueadas`}
                        </span>
                      )}
                    </div>
                    <p className="max-w-2xl text-xs leading-relaxed text-zinc-400">
                      Las cuentas se bloquean automáticamente tras 3 intentos fallidos de inicio de
                      sesión. Reactiva todas las cuentas bloqueadas para restablecer su acceso.
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="md"
                    disabled={desbloqueando}
                    onClick={() => setUnlockModalOpen(true)}
                    className="shrink-0"
                  >
                    <Unlock className="h-4 w-4" aria-hidden="true" />
                    Desbloquear cuentas
                  </Button>
                </div>

                <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#141414] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Suscripciones y perfiles
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Listado consolidado por plan de suscripción y perfil activo.
                    </p>
                  </div>

                  <search className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <SearchInput
                      aria-label="Buscar por correo o perfil"
                      placeholder="Filtrar correo o perfil..."
                      value={cuentasQuery}
                      onChange={(e) => setCuentasQuery(e.target.value)}
                      onClear={() => setCuentasQuery('')}
                      className="h-9 sm:w-60"
                    />

                    <select
                      aria-label="Filtrar por plan de suscripción"
                      name="plan"
                      value={planFiltro}
                      onChange={(e) => {
                        setCuentasState((prev) => ({ ...prev, loading: true, error: '' }))
                        setPlanFiltro(e.target.value)
                      }}
                      className={`h-9 cursor-pointer rounded-full px-3.5 text-sm focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        planFiltro
                          ? 'glass-pill bg-white/15 text-white border-white/20'
                          : 'glass-ghost'
                      }`}
                    >
                      {PLAN_OPTIONS.map((opt) => (
                        <option key={opt.value || 'all'} value={opt.value} className="bg-[#141414] text-zinc-100">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </search>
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
                ) : filteredCuentas.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center text-sm text-zinc-400">
                    No se encontraron cuentas con el filtro actual.
                  </div>
                ) : (
                  <TableContainer label="Listado de cuentas y perfiles registrados">
                    <Table>
                      <TableCaption>Cuentas, planes y perfiles de Streamio</TableCaption>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Correo</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead>Perfil</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Reproducciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredCuentas.map((row, idx) => (
                          <TableRow key={`${row.id_usuario}-${row.perfil || 'none'}-${idx}`}>
                            <TableCell className="font-mono text-xs text-zinc-400">
                              #{row.id_usuario}
                            </TableCell>
                            <TableCell className="font-medium text-white">{row.email}</TableCell>
                            <TableCell className="text-zinc-300">{row.nombre_plan}</TableCell>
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
              </TabsContent>

              <TabsContent value="catalogo" className="space-y-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#141414] p-5 lg:flex-row lg:items-center lg:justify-between">
                  <search className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                    <SearchInput
                      aria-label="Buscar título en catálogo"
                      placeholder="Buscar título o productora..."
                      value={catalogoQuery}
                      onChange={(e) => setCatalogoQuery(e.target.value)}
                      onClear={() => setCatalogoQuery('')}
                      className="h-9 sm:w-72"
                    />

                    <select
                      aria-label="Filtrar por tipo de contenido"
                      name="tipo"
                      value={catalogoTipo}
                      onChange={(e) => setCatalogoTipo(e.target.value)}
                      className={`h-9 cursor-pointer rounded-full px-3.5 text-sm focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        catalogoTipo
                          ? 'glass-pill bg-white/15 text-white border-white/20'
                          : 'glass-ghost'
                      }`}
                    >
                      <option value="" className="bg-[#141414] text-zinc-100">Todos los tipos</option>
                      <option value="pelicula" className="bg-[#141414] text-zinc-100">Películas</option>
                      <option value="serie" className="bg-[#141414] text-zinc-100">Series</option>
                      <option value="documental" className="bg-[#141414] text-zinc-100">Documentales</option>
                      <option value="cortometraje" className="bg-[#141414] text-zinc-100">Cortometrajes</option>
                    </select>
                  </search>

                  <Button variant="primary" size="md" onClick={openCreateModal} className="shrink-0">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Nuevo contenido
                  </Button>
                </div>

                {catalogoState.error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{catalogoState.error}</span>
                  </div>
                ) : catalogoState.loading ? (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-[#141414] p-5">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="h-12 animate-pulse rounded-lg bg-white/5" />
                    ))}
                  </div>
                ) : filteredCatalogo.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center">
                    <p className="text-sm font-medium text-zinc-200">
                      No hay contenidos que coincidan con el filtro
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Crea un título nuevo o limpia los criterios de búsqueda.
                    </p>
                  </div>
                ) : (
                  <TableContainer label="Gestión del catálogo de Streamio">
                    <Table>
                      <TableCaption>Catálogo administrable de Streamio</TableCaption>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Título</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Año</TableHead>
                          <TableHead>Clasif.</TableHead>
                          <TableHead>Productora / Géneros</TableHead>
                          <TableHead>Código</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredCatalogo.map((item) => (
                          <TableRow key={item.mongoId || String(item.id)}>
                            <TableCell>
                              <div className="max-w-xs">
                                <p className="truncate font-medium text-white">{item.titulo}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-zinc-300">
                                {TIPO_LABELS[item.tipo] || item.tipo || '—'}
                              </span>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-zinc-300">
                              {item.anio ?? '—'}
                            </TableCell>
                            <TableCell>
                              <span className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
                                {item.clasificacion || '—'}
                              </span>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-xs space-y-0.5">
                                <p className="truncate text-xs text-zinc-200">
                                  {item.detalles?.productora || '—'}
                                </p>
                                {Array.isArray(item.generos) && item.generos.length > 0 && (
                                  <p className="truncate text-[11px] text-zinc-500">
                                    {item.generos.join(' · ')}
                                  </p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              {item.id != null ? (
                                <span className="inline-flex rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                                  #{item.id}
                                </span>
                              ) : (
                                <span className="text-xs text-zinc-500">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={!item.mongoId}
                                  onClick={() => openEditModal(item)}
                                  aria-label={`Editar ${item.titulo}`}
                                  className="h-8 rounded-full px-2.5 text-xs"
                                >
                                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Editar
                                </Button>
                                <button
                                  type="button"
                                  disabled={!item.mongoId}
                                  onClick={() => setDeleteTarget(item)}
                                  aria-label={`Eliminar ${item.titulo}`}
                                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:pointer-events-none disabled:opacity-40"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Eliminar
                                </button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </TabsContent>

              <TabsContent value="auditoria" className="space-y-6">
                <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#141414] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Historial de cambios en cuentas
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Últimas 15 operaciones registradas sobre las cuentas de usuario.
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={auditoriaState.loading}
                    onClick={triggerRefresh}
                    className="self-start rounded-full sm:self-auto"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${auditoriaState.loading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    Refrescar historial
                  </Button>
                </div>

                {auditoriaState.error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{auditoriaState.error}</span>
                  </div>
                ) : auditoriaState.loading ? (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-[#141414] p-5">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="h-10 animate-pulse rounded-lg bg-white/5" />
                    ))}
                  </div>
                ) : auditoriaState.rows.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center text-sm text-zinc-400">
                    No existen registros de actividad todavía.
                  </div>
                ) : (
                  <TableContainer label="Registro de actividad reciente en cuentas">
                    <Table>
                      <TableCaption>Últimas 15 entradas de actividad</TableCaption>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Operación</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Autor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {auditoriaState.rows.map((row) => {
                          const op = String(row.operacion || '').toUpperCase()
                          const opStyle =
                            op === 'DELETE'
                              ? 'border-red-500/20 bg-red-500/10 text-red-400'
                              : op === 'INSERT'
                                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                                : 'border-white/15 bg-white/5 text-zinc-200'

                          return (
                            <TableRow key={row.id_auditoria}>
                              <TableCell className="font-mono text-xs text-zinc-400">
                                #{row.id_auditoria}
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`inline-flex rounded border px-2 py-0.5 font-mono text-xs font-medium ${opStyle}`}
                                >
                                  {op || '—'}
                                </span>
                              </TableCell>
                              <TableCell className="text-zinc-200">
                                {formatDateTime(row.fecha)}
                              </TableCell>
                              <TableCell className="font-mono text-xs text-zinc-300">
                                {row.usuario_bd || '—'}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </TabsContent>
            </Tabs>
          </motion.section>
        </div>

        <ContenidoFormModal
          key={formSessionKey}
          open={formModalOpen}
          onOpenChange={setFormModalOpen}
          item={editingItem}
          onSaved={triggerRefresh}
        />

        <Dialog
          open={unlockModalOpen}
          onOpenChange={setUnlockModalOpen}
          ariaLabelledBy={unlockTitleId}
        >
          <DialogContent>
            <div className="p-6 sm:p-8">
              <DialogHeader>
                <DialogTitle id={unlockTitleId}>Confirmar reactivación de cuentas</DialogTitle>
                <DialogDescription>
                  Se reactivarán todas las cuentas bloqueadas por intentos fallidos para restablecer
                  su acceso a la plataforma.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  autoFocus
                  onClick={() => setUnlockModalOpen(false)}
                  className="rounded-full"
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={desbloqueando}
                  onClick={handleDesbloquearCuentas}
                >
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  {desbloqueando ? 'Ejecutando...' : 'Desbloquear cuentas'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null)
          }}
          ariaLabelledBy={deleteTitleId}
        >
          <DialogContent>
            <div className="p-6 sm:p-8">
              <DialogHeader>
                <DialogTitle id={deleteTitleId}>Eliminar título del catálogo</DialogTitle>
                <DialogDescription>
                  ¿Confirmas eliminar permanentemente{' '}
                  <strong className="font-medium text-white">
                    {deleteTarget?.titulo || 'este título'}
                  </strong>
                  ? Esta acción no se puede deshacer.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  autoFocus
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-full"
                >
                  Cancelar
                </Button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 text-sm font-medium text-red-400 transition hover:bg-red-500/20 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:pointer-events-none disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  {deleting ? 'Eliminando...' : 'Eliminar definitivamente'}
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  )
}
