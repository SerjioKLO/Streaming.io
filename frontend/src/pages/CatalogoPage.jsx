import { Search, Shield } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { apiFetch } from '../api/client'
import CatalogoCard from '../components/catalogo/CatalogoCard'
import DetalleModal from '../components/catalogo/DetalleModal'
import HeroBanner from '../components/catalogo/HeroBanner'
import Button from '../components/ui/button'
import Input from '../components/ui/Input'
import { useAuth } from '../context/AuthContext'

const TIPO_TABS = [
  { value: '', label: 'Todos' },
  { value: 'pelicula', label: 'Películas' },
  { value: 'serie', label: 'Series' },
  { value: 'documental', label: 'Documentales' },
  { value: 'cortometraje', label: 'Cortometrajes' },
]

export default function CatalogoPage() {
  const { session, perfilActivo, notify } = useAuth()

  const [queryInput, setQueryInput] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [tipo, setTipo] = useState('')
  const [genero, setGenero] = useState('')
  const [soloAptosInfantil, setSoloAptosInfantil] = useState(false)

  const [generos, setGeneros] = useState([])
  const [fetchState, setFetchState] = useState({ key: '', items: [], error: '' })

  const [selectedItem, setSelectedItem] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [autoPlayModal, setAutoPlayModal] = useState(false)
  const [modalSessionKey, setModalSessionKey] = useState(0)

  const esInfantil = perfilActivo?.es_infantil === '1'

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQuery(queryInput.trim())
    }, 250)
    return () => clearTimeout(id)
  }, [queryInput])

  useEffect(() => {
    if (!session?.token) return
    let cancelled = false

    apiFetch('/generos', { token: session.token })
      .then((data) => {
        if (!cancelled && Array.isArray(data)) {
          setGeneros(data)
        }
      })
      .catch(() => {
        // El selector permanece operativo con la opción "Todos los géneros"
      })

    return () => {
      cancelled = true
    }
  }, [session?.token])

  const queryKey = useMemo(() => {
    const params = new URLSearchParams()
    if (debouncedQuery) params.set('q', debouncedQuery)
    if (tipo) params.set('tipo', tipo)
    if (genero) params.set('genero', genero)
    if (perfilActivo?.id_perfil != null) {
      params.set('perfil', String(perfilActivo.id_perfil))
    }
    return params.toString()
  }, [debouncedQuery, tipo, genero, perfilActivo])

  useEffect(() => {
    if (!session?.token) return
    let cancelled = false

    apiFetch(`/catalogo${queryKey ? `?${queryKey}` : ''}`, { token: session.token })
      .then((data) => {
        if (!cancelled) {
          setFetchState({
            key: queryKey,
            items: Array.isArray(data) ? data : [],
            error: '',
          })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFetchState({ key: queryKey, items: [], error: err.message })
          notify(err.message, 'bad')
        }
      })

    return () => {
      cancelled = true
    }
  }, [session?.token, queryKey, notify])

  const loading = Boolean(session?.token && fetchState.key !== queryKey)
  const error = fetchState.key === queryKey ? fetchState.error : ''

  const visibleItems = useMemo(() => {
    const items = fetchState.key === queryKey ? fetchState.items : []
    if (esInfantil && soloAptosInfantil) {
      return items.filter((item) => !item.restringido)
    }
    return items
  }, [fetchState, queryKey, esInfantil, soloAptosInfantil])

  const heroItem = useMemo(() => {
    if (visibleItems.length === 0) return null
    return visibleItems.find((item) => !item.restringido) || visibleItems[0]
  }, [visibleItems])

  const hasActiveFilters = Boolean(queryInput || tipo || genero || (esInfantil && soloAptosInfantil))

  const resetFilters = () => {
    setQueryInput('')
    setDebouncedQuery('')
    setTipo('')
    setGenero('')
    setSoloAptosInfantil(false)
  }

  const openModal = (item, playImmediately = false) => {
    setSelectedItem(item)
    setAutoPlayModal(playImmediately)
    setModalSessionKey((k) => k + 1)
    setModalOpen(true)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="-mx-4 -my-6 min-h-[calc(100vh-3.75rem)] bg-[#0A0A0A] px-4 py-8 font-sans text-zinc-100 sm:-mx-6 sm:px-6">
        <h1 className="sr-only">Catálogo de Streamio</h1>

        <div className="mx-auto max-w-7xl space-y-8">
          {heroItem && (
            <HeroBanner
              key={heroItem.mongoId || String(heroItem.id)}
              item={heroItem}
              onPlay={(item) => openModal(item, true)}
              onSelect={(item) => openModal(item, false)}
            />
          )}

          <section aria-label="Filtros del catálogo" className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Tipo de contenido"
                className="flex flex-wrap items-center gap-1.5"
              >
                {TIPO_TABS.map((tab) => {
                  const active = tipo === tab.value
                  return (
                    <button
                      key={tab.value || 'all'}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTipo(tab.value)}
                      className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        active
                          ? 'bg-white text-black'
                          : 'glass-pill hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <search className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-zinc-400"
                    aria-hidden="true"
                  />
                  <Input
                    variant="glass"
                    type="search"
                    aria-label="Buscar por título"
                    placeholder="Buscar título..."
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <select
                  aria-label="Filtrar por género"
                  value={genero}
                  onChange={(e) => setGenero(e.target.value)}
                  className="glass-pill h-10 cursor-pointer rounded-full px-4 text-sm text-zinc-100 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/20"
                >
                  <option value="" className="bg-[#141414] text-zinc-100">
                    Todos los géneros
                  </option>
                  {generos.map((g) => (
                    <option key={g} value={g} className="bg-[#141414] text-zinc-100">
                      {g}
                    </option>
                  ))}
                </select>
              </search>
            </div>

            {esInfantil && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#141414] px-4 py-2.5 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-zinc-200" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-white">Modo Infantil activo</strong> — Se
                    aplicará control parental (clasificación L y 7+) al reproducir en este perfil.
                  </span>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-zinc-300">
                  <input
                    type="checkbox"
                    checked={soloAptosInfantil}
                    onChange={(e) => setSoloAptosInfantil(e.target.checked)}
                    className="h-4 w-4 accent-white"
                  />
                  Ocultar títulos restringidos
                </label>
              </div>
            )}
          </section>

          {loading ? (
            <div
              aria-busy="true"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            >
              {Array.from({ length: 12 }).map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="aspect-[2/3] animate-pulse rounded-xl border border-white/5 bg-[#141414]" />
                  <div className="h-3.5 w-3/4 animate-pulse rounded bg-white/10" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-white/5" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-950/30 p-6 text-sm text-red-200"
            >
              {error}
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#141414] p-12 text-center">
              <p className="text-base font-medium text-zinc-200">
                No se encontraron títulos con los filtros actuales
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Prueba limpiando el buscador o seleccionando otra categoría.
              </p>
              {hasActiveFilters && (
                <div className="mt-5">
                  <Button variant="secondary" size="sm" onClick={resetFilters}>
                    Limpiar filtros
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <section aria-label="Resultados del catálogo" className="space-y-4">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>
                  {visibleItems.length}{' '}
                  {visibleItems.length === 1 ? 'título disponible' : 'títulos disponibles'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {visibleItems.map((item, idx) => (
                  <CatalogoCard
                    key={item.mongoId || String(item.id)}
                    item={item}
                    index={idx}
                    onSelect={(selected) => openModal(selected, false)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <DetalleModal
          key={modalSessionKey}
          item={selectedItem}
          open={modalOpen}
          autoPlay={autoPlayModal}
          onOpenChange={setModalOpen}
        />
      </div>
    </MotionConfig>
  )
}
