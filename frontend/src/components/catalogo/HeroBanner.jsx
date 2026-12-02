import { Info, Lock, Play, Star } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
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
 * Hero banner cinematográfico para destacar un título del catálogo unificado.
 */
export default function HeroBanner({ item, onPlay, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false)

  if (!item) return null

  const imageUrl = item.detalles?.backdropUrl || item.posterUrl
  const showImage = Boolean(imageUrl) && !imgFailed
  const tipoLabel = TIPO_LABELS[item.tipo] || item.tipo || 'Título'
  const generos = Array.isArray(item.generos) ? item.generos.slice(0, 3).join(' · ') : ''
  const durationText = getHeroDurationText(item)

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      aria-label="Título destacado"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#141414]"
    >
      <div className="relative flex min-h-[21rem] flex-col justify-end sm:min-h-[26rem]">
        {showImage ? (
          <img
            src={imageUrl}
            alt=""
            fetchPriority="high"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(255,255,255,0.09),transparent_55%),radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.04),transparent_45%),linear-gradient(135deg,#18181b_0%,#0e0e10_45%,#0A0A0A_100%)]"
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 via-[#0A0A0A]/45 to-transparent"
        />

        <div className="relative z-10 max-w-2xl space-y-4 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-zinc-200">
            <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-white">
              {tipoLabel}
            </span>
            {item.anio && <span>{item.anio}</span>}
            {item.clasificacion && (
              <span className="glass-pill rounded-full px-2 py-0.5 text-[11px] text-white">
                {item.clasificacion}
              </span>
            )}
            {durationText && <span className="text-zinc-200">{durationText}</span>}
            {item.nota != null && (
              <span className="inline-flex items-center gap-1 text-white">
                <Star className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
                {item.nota}
              </span>
            )}
            {item.restringido && (
              <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-zinc-100">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Restringido
              </span>
            )}
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            {item.titulo}
          </h2>

          {item.sinopsis && (
            <p className="line-clamp-2 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {item.sinopsis}
            </p>
          )}

          {generos && <p className="text-xs tracking-wide text-zinc-400">{generos}</p>}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="primary"
              size="lg"
              onClick={() => onPlay?.(item)}
              className="rounded-full"
            >
              <Play className="h-4 w-4 fill-black" aria-hidden="true" />
              Reproducir
            </Button>
            <Button
              variant="glass"
              size="lg"
              onClick={() => onSelect?.(item)}
              className="rounded-full"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
              Más información
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
