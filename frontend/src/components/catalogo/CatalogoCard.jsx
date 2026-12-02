import { Film, Lock } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

const TIPO_BADGE = {
  pelicula: 'Película',
  serie: 'Serie',
  documental: 'Documental',
  cortometraje: 'Corto',
}

/**
 * Tarjeta de póster minimalista para títulos del catálogo unificado.
 */
export default function CatalogoCard({ item, index = 0, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false)

  const showImage = Boolean(item.posterUrl) && !imgFailed
  const tipoBadge = TIPO_BADGE[item.tipo] || item.tipo

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.28), ease: 'easeOut' }}
      whileHover={{ scale: 1.03 }}
      className="group"
    >
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        className="flex w-full cursor-pointer flex-col rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#141414] transition-colors group-hover:border-white/25">
          {showImage ? (
            <img
              src={item.posterUrl}
              alt={item.titulo}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:brightness-110"
            />
          ) : (
            <div className="relative flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_55%),linear-gradient(180deg,#1b1b1e_0%,#141414_55%,#0A0A0A_100%)] p-4">
              <div className="flex items-center justify-between gap-2 text-zinc-400">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-widest text-zinc-400">
                  <Film className="h-3 w-3 text-zinc-500" aria-hidden="true" />
                  {tipoBadge}
                </span>
                {item.restringido && (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden="true" />
                )}
              </div>

              <div className="space-y-1.5">
                <p className="line-clamp-4 text-base font-semibold leading-snug tracking-tight text-zinc-100 group-hover:text-white">
                  {item.titulo}
                </p>
                {Array.isArray(item.generos) && item.generos.length > 0 && (
                  <p className="truncate text-[11px] text-zinc-500">
                    {item.generos.slice(0, 2).join(' · ')}
                  </p>
                )}
              </div>
            </div>
          )}

          {showImage && (item.clasificacion || item.anio) && (
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5">
              {item.clasificacion && (
                <span className="glass-pill rounded-full px-2 py-0.5 text-[10px] font-semibold text-white drop-shadow-sm">
                  {item.clasificacion}
                </span>
              )}
              {item.anio && (
                <span className="glass-pill rounded-full px-2 py-0.5 text-[10px] font-medium text-zinc-100 drop-shadow-sm">
                  {item.anio}
                </span>
              )}
            </div>
          )}

          {showImage && item.restringido && (
            <div
              title="Restringido para perfil infantil"
              className="glass-pill absolute top-2.5 right-2.5 z-10 rounded-full p-1.5 text-white"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-60 transition group-hover:opacity-80"
          />
        </div>

        <div className="mt-2.5 space-y-1 px-0.5">
          <h3 className="truncate text-sm font-medium text-zinc-100 group-hover:text-white">
            {item.titulo}
          </h3>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            {item.anio && <span>{item.anio}</span>}
            {item.anio && item.clasificacion && (
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
            )}
            {item.clasificacion && (
              <span className="rounded border border-white/10 px-1.5 py-0.5 text-[11px] text-zinc-300">
                {item.clasificacion}
              </span>
            )}
          </div>
        </div>
      </button>
    </motion.article>
  )
}
