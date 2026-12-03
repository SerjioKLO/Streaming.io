import { Info, Lock, Play, Star } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import Button from '../ui/button'

const TIPO_LABELS = {
  pelicula: 'Película',
  serie: 'Serie',
  documental: 'Documental',
  cortometraje: 'Cortometraje',
}

function getHeroDurationText(item) {
  const detalles = item?.detalles
  if (!detalles) return null

  if (item.tipo === 'serie' && detalles.totalTemporadas > 0) {
    const seasonLabel = `${detalles.totalTemporadas} ${
      detalles.totalTemporadas === 1 ? 'temporada' : 'temporadas'
    }`
    return detalles.totalEpisodios > 0
      ? `${seasonLabel} · ${detalles.totalEpisodios} ep.`
      : seasonLabel
  }

  if (detalles.duracionMin != null) {
    return `${detalles.duracionMin} min`
  }

  return null
}

/**
 * Hero banner cinematográfico a pantalla completa con rotación de destacados y resplandor ambiental.
 */
export default function HeroBanner({ items = [], item = null, onPlay, onSelect }) {
  const featured = useMemo(() => {
    if (Array.isArray(items) && items.length > 0) {
      return items.slice(0, 4)
    }
    return item ? [item] : []
  }, [items, item])

  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [failedImages, setFailedImages] = useState({})

  useEffect(() => {
    if (featured.length <= 1 || paused) return
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length)
    }, 7000)
    return () => clearInterval(id)
  }, [featured.length, paused])

  if (featured.length === 0) return null

  const safeIndex = activeIndex % featured.length
  const current = featured[safeIndex]
  const currentKey = current.mongoId || String(current.id || safeIndex)

  const imageUrl = current.detalles?.backdropUrl || current.posterUrl
  const showImage = Boolean(imageUrl) && !failedImages[currentKey]
  const tipoLabel = TIPO_LABELS[current.tipo] || current.tipo || 'Título'
  const generos = Array.isArray(current.generos) ? current.generos.slice(0, 3).join(' · ') : ''
  const durationText = getHeroDurationText(current)

  return (
    <section
      aria-label="Títulos destacados"
      aria-roledescription={featured.length > 1 ? 'carousel' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="group relative w-full overflow-hidden bg-[#0A0A0A]"
    >
      {/* Resplandor ambiental contenido y difuminado hacia #0A0A0A sin cortes */}
      {showImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full scale-110 object-cover opacity-25 blur-3xl transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/40" />
        </div>
      )}

      <div className="relative flex min-h-[75vh] w-full flex-col justify-end overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentKey}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            {showImage ? (
              <img
                src={imageUrl}
                alt=""
                fetchPriority="high"
                onError={() =>
                  setFailedImages((prev) => ({
                    ...prev,
                    [currentKey]: true,
                  }))
                }
                className="h-full w-full object-cover opacity-70"
              />
            ) : (
              <div
                aria-hidden="true"
                className="h-full w-full bg-[radial-gradient(ellipse_at_75%_20%,rgba(255,255,255,0.10),transparent_55%),radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.05),transparent_45%),linear-gradient(135deg,#18181b_0%,#0e0e10_45%,#0A0A0A_100%)]"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/50 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A0A0A] to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 via-[#0A0A0A]/40 to-transparent"
            />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-28 pb-12 sm:px-6 sm:pb-16 lg:flex-row lg:items-end lg:justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentKey}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="max-w-2xl space-y-4"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-zinc-200">
                <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-white">
                  {tipoLabel}
                </span>
                {current.anio && <span>{current.anio}</span>}
                {current.clasificacion && (
                  <span className="glass-pill rounded-full px-2 py-0.5 text-[11px] text-white">
                    {current.clasificacion}
                  </span>
                )}
                {durationText && <span className="text-zinc-200">{durationText}</span>}
                {current.nota != null && (
                  <span className="inline-flex items-center gap-1 text-white">
                    <Star className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
                    {current.nota}
                  </span>
                )}
                {current.restringido && (
                  <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-zinc-100">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Restringido
                  </span>
                )}
              </div>

              <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {current.titulo}
              </h2>

              {current.sinopsis && (
                <p className="line-clamp-2 max-w-xl text-sm leading-relaxed text-zinc-200 sm:text-base">
                  {current.sinopsis}
                </p>
              )}

              {generos && <p className="text-xs tracking-wide text-zinc-400">{generos}</p>}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => onPlay?.(current)}
                  className="rounded-full"
                >
                  <Play className="h-4 w-4 fill-black" aria-hidden="true" />
                  Reproducir
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => onSelect?.(current)}
                  className="rounded-full"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                  Más información
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          {featured.length > 1 && (
            <nav
              aria-label="Seleccionar título destacado"
              className="glass-button flex items-center gap-1 self-start rounded-full px-3 py-1.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 lg:self-end"
            >
              {featured.map((feat, idx) => {
                const isSelected = idx === safeIndex
                return (
                  <button
                    key={feat.mongoId || String(feat.id || idx)}
                    type="button"
                    aria-label={`Destacado ${idx + 1} de ${featured.length}: ${feat.titulo}`}
                    aria-current={isSelected ? 'true' : undefined}
                    onClick={() => setActiveIndex(idx)}
                    className="flex min-h-6 cursor-pointer items-center justify-center rounded-full px-1 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isSelected ? 'w-7 bg-white' : 'w-2 bg-white/35 hover:bg-white/65'
                      }`}
                    />
                  </button>
                )
              })}
            </nav>
          )}
        </div>
      </div>
    </section>
  )
}
