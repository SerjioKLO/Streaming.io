import { Film, Lock, Play } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

const TIPO_BADGE = {
  pelicula: 'Película',
  serie: 'Serie',
  documental: 'Documental',
  cortometraje: 'Corto',
}

/**
 * Tarjeta de póster nivel Apple TV+ con elevación suave, degradado en hover y póster tipográfico de respaldo.
 */
export default function CatalogoCard({ item, index = 0, onSelect, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false)

  const showImage = Boolean(item.posterUrl) && !imgFailed
  const tipoBadge = TIPO_BADGE[item.tipo] || item.tipo
  const metaParts = [item.anio, item.clasificacion].filter(Boolean)

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.24), ease: 'easeOut' }}
      whileHover={{ y: -6, scale: 1.03 }}
      className={`group ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        aria-label={`Ver detalles de ${item.titulo}`}
        className="flex w-full cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-2xl"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141414] transition-all duration-300 group-hover:border-white/25 group-hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.85)]">
          {showImage ? (
            <img
              src={item.posterUrl}
              alt={item.titulo}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105 group-hover:brightness-90"
            />
          ) : (
            <div className="relative flex h-full w-full flex-col items-center justify-between bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.10),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.05),transparent_50%),linear-gradient(180deg,#1c1c20_0%,#141414_55%,#0A0A0A_100%)] p-4 text-center">
              <div className="flex w-full items-center justify-start">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-widest text-zinc-400">
                  <Film className="h-3 w-3 text-zinc-500" aria-hidden="true" />
                  {tipoBadge}
                </span>
              </div>

              <div className="my-auto space-y-2 px-1">
                <p className="line-clamp-4 text-base font-semibold leading-snug tracking-tight text-white">
                  {item.titulo}
                </p>
                {Array.isArray(item.generos) && item.generos.length > 0 && (
                  <p className="line-clamp-1 text-[11px] text-zinc-400">
                    {item.generos.slice(0, 2).join(' · ')}
                  </p>
                )}
              </div>

              <div className="h-4" aria-hidden="true" />
            </div>
          )}

          {/* Badges flotantes sobre la imagen (clasificación / año / restricción) */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 z-10 flex items-start justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
              {item.clasificacion && (
                <span className="glass-pill rounded-full px-2 py-0.5 text-[10px] font-semibold text-white">
                  {item.clasificacion}
                </span>
              )}
              {item.anio && (
                <span className="glass-pill rounded-full px-2 py-0.5 text-[10px] font-medium text-zinc-100">
                  {item.anio}
                </span>
              )}
            </div>

            {item.restringido && (
              <span
                title="Restringido para perfil infantil"
                className="glass-pill shrink-0 rounded-full p-1.5 text-white opacity-70 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
              </span>
            )}
          </div>

          {/* Degradado inferior en hover con Play circular .glass-button y metadatos */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/35 to-transparent p-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
          >
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                {metaParts.length > 0 && (
                  <p className="truncate text-[11px] font-medium text-zinc-200">
                    {metaParts.join(' · ')}
                  </p>
                )}
                <p className="truncate text-xs text-zinc-400">{tipoBadge}</p>
              </div>
              <span className="glass-button inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
                <Play className="ml-0.5 h-4 w-4 fill-white text-white" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-2.5 space-y-0.5 px-1">
          <h3 className="truncate text-sm font-medium tracking-tight text-zinc-100 transition-colors group-hover:text-white">
            {item.titulo}
          </h3>
          {metaParts.length > 0 && (
            <p className="truncate text-xs text-zinc-400">{metaParts.join(' · ')}</p>
          )}
        </div>
      </button>
    </motion.article>
  )
}
