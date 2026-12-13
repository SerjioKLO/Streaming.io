import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Film,
  Layers,
  Lock,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  User,
  Volume2,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { apiFetch } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { esAptoInfantil } from '../../lib/utils'
import Button from '../ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog'

const EMPTY_DOC = {}

const TIPO_LABELS = {
  pelicula: 'Película',
  serie: 'Serie',
  documental: 'Documental',
  cortometraje: 'Cortometraje',
}

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function buildPolymorphicFields(doc) {
  const detalles = doc.detalles || EMPTY_DOC
  const tipo = doc.tipo || ''
  const fields = []

  if (tipo === 'serie' || (Array.isArray(detalles.temporadas) && detalles.temporadas.length > 0)) {
    const temporadas = detalles.totalTemporadas ?? detalles.temporadas?.length ?? 0
    const episodios = detalles.totalEpisodios ?? 0
    fields.push({
      key: 'temporadas',
      label: 'Estructura de serie',
      value: `${temporadas} ${temporadas === 1 ? 'temporada' : 'temporadas'}${
        episodios > 0 ? ` · ${episodios} ${episodios === 1 ? 'episodio' : 'episodios'}` : ''
      }`,
      icon: Layers,
    })
  }

  if (tipo === 'documental') {
    if (detalles.tematica) {
      fields.push({
        key: 'tematica',
        label: 'Temática',
        value: detalles.tematica,
        icon: Sparkles,
      })
    }
    if (detalles.narrador) {
      fields.push({
        key: 'narrador',
        label: 'Narrador',
        value: detalles.narrador,
        icon: Mic,
      })
    }
  }

  if (detalles.duracionMin != null) {
    fields.push({
      key: 'duracion',
      label: tipo === 'serie' ? 'Duración promedio' : 'Duración',
      value: `${detalles.duracionMin} min`,
      icon: Clock,
    })
  }

  if (detalles.director) {
    fields.push({
      key: 'director',
      label: 'Dirección',
      value: detalles.director,
      icon: User,
    })
  }

  if (detalles.productora) {
    fields.push({
      key: 'productora',
      label: 'Productora',
      value: detalles.productora,
      icon: Film,
    })
  }

  return fields
}

function requestPlayback({ token, idPerfil, idContenido }) {
  return apiFetch('/reproducir', {
    method: 'POST',
    token,
    body: {
      perfil: idPerfil,
      id: idContenido,
    },
  })
}

/**
 * Modal de detalle polimórfico unificado y reproducción validada en Oracle.
 */
export default function DetalleModal({ item, open, autoPlay = false, onOpenChange }) {
  const { session, perfilActivo, notify } = useAuth()
  const titleId = useId()

  const [detalleState, setDetalleState] = useState({ key: null, data: null, error: '' })
  const [imgFailed, setImgFailed] = useState(false)
  const [playingRequest, setPlayingRequest] = useState(false)
  const [playError, setPlayError] = useState('')
  const [reproduciendo, setReproduciendo] = useState(false)
  const [paused, setPaused] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [temporadaIdx, setTemporadaIdx] = useState(0)
  const [episodioActivo, setEpisodioActivo] = useState(null)

  const autoPlayTriggeredRef = useRef(false)
  const lookupKey = item?.mongoId || (item?.id != null ? String(item.id) : null)
  const detalle = detalleState.key === lookupKey ? detalleState.data : null
  const detalleError = detalleState.key === lookupKey ? detalleState.error : ''
  const loadingDetalle = Boolean(open && lookupKey && detalleState.key !== lookupKey)
  const doc = detalle ?? item ?? EMPTY_DOC
  const detalles = doc.detalles ?? EMPTY_DOC

  const playTitle = async (episodio = null) => {
    if (!perfilActivo?.id_perfil || !session?.token) return
    setPlayError('')

    if (perfilActivo?.es_infantil === '1' && !esAptoInfantil(doc)) {
      const msg = `Control parental: este perfil infantil no puede reproducir contenido con clasificación ${doc.clasificacion || 'restringida'}.`
      setReproduciendo(false)
      setPlayError(msg)
      notify(msg, 'bad')
      return
    }

    setPlayingRequest(true)

    try {
      const res = await requestPlayback({
        token: session.token,
        idPerfil: perfilActivo.id_perfil,
        idContenido: doc.id ?? null,
      })
      setEpisodioActivo(episodio)
      setElapsedSec(0)
      setReproduciendo(true)
      setPaused(false)
      notify(res.mensaje || 'Reproducción registrada correctamente', 'ok')
    } catch (err) {
      setReproduciendo(false)
      setPlayError(err.message)
      notify(err.message, 'bad')
    } finally {
      setPlayingRequest(false)
    }
  }

  useEffect(() => {
    if (!open || !lookupKey || !session?.token) return

    let cancelled = false
    autoPlayTriggeredRef.current = false
    const perfilQuery =
      perfilActivo?.id_perfil != null ? `?perfil=${encodeURIComponent(perfilActivo.id_perfil)}` : ''

    apiFetch(`/contenido/${lookupKey}${perfilQuery}`, { token: session.token })
      .then((data) => {
        if (cancelled) return
        setDetalleState({ key: lookupKey, data, error: '' })
        if (autoPlay && !autoPlayTriggeredRef.current && perfilActivo?.id_perfil) {
          autoPlayTriggeredRef.current = true
          setPlayError('')
          setPlayingRequest(true)
          requestPlayback({
            token: session.token,
            idPerfil: perfilActivo.id_perfil,
            idContenido: data?.id ?? null,
          })
            .then((res) => {
              if (cancelled) return
              setEpisodioActivo(null)
              setElapsedSec(0)
              setReproduciendo(true)
              setPaused(false)
              notify(res.mensaje || 'Reproducción registrada correctamente', 'ok')
            })
            .catch((err) => {
              if (cancelled) return
              setReproduciendo(false)
              setPlayError(err.message)
              notify(err.message, 'bad')
            })
            .finally(() => {
              if (!cancelled) {
                setPlayingRequest(false)
              }
            })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDetalleState({ key: lookupKey, data: null, error: err.message })
        }
      })

    return () => {
      cancelled = true
    }
  }, [open, lookupKey, session?.token, autoPlay, perfilActivo?.id_perfil, notify])

  const targetMinutes = episodioActivo?.duracionMin ?? detalles.duracionMin ?? 90
  const targetSeconds = Math.max(60, Number(targetMinutes) * 60)

  useEffect(() => {
    if (!reproduciendo || paused) return
    const timer = setInterval(() => {
      setElapsedSec((prev) => (prev + 1 >= targetSeconds ? targetSeconds : prev + 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [reproduciendo, paused, targetSeconds])

  const temporadas = Array.isArray(detalles.temporadas) ? detalles.temporadas : []
  const temporadaActual = temporadas[temporadaIdx] || null
  const episodios = Array.isArray(temporadaActual?.episodios) ? temporadaActual.episodios : []
  const reparto = Array.isArray(detalles.reparto) ? detalles.reparto : []
  const generos = Array.isArray(doc.generos) ? doc.generos : []
  const audioList = Array.isArray(detalles.idiomas?.audio) ? detalles.idiomas.audio : []
  const subList = Array.isArray(detalles.idiomas?.subtitulos) ? detalles.idiomas.subtitulos : []

  const polymorphicFields = useMemo(() => buildPolymorphicFields(doc), [doc])

  const backdropUrl = detalles.backdropUrl || doc.posterUrl
  const showBackdrop = Boolean(backdropUrl) && !imgFailed
  const progressPct = Math.min(100, Math.max(4, Math.round((elapsedSec / targetSeconds) * 100)))
  const activeVideoUrl = episodioActivo?.videoUrl || detalles.videoUrl

  return (
    <Dialog open={open} onOpenChange={onOpenChange} ariaLabelledBy={titleId}>
      <DialogContent>
        <div className="relative flex aspect-video min-h-[16rem] max-h-[26rem] w-full flex-col justify-end overflow-hidden border-b border-white/10 bg-gradient-to-b from-zinc-900/90 to-[#141414] p-6 sm:p-8">
          {showBackdrop && (
            <>
              <img
                src={backdropUrl}
                alt=""
                fetchPriority="low"
                onError={() => setImgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/60 to-black/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141414]/85 via-[#141414]/35 to-transparent"
              />
            </>
          )}

          <div className="relative z-10">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2 pr-10 text-xs font-medium text-zinc-300">
                <span className="glass-pill rounded-full px-2.5 py-0.5 uppercase tracking-wider text-white">
                  {TIPO_LABELS[doc.tipo] || doc.tipo || 'Contenido'}
                </span>
                {doc.anio && <span>{doc.anio}</span>}
                {doc.clasificacion && (
                  <span className="glass-pill rounded-full px-2 py-0.5 text-white">
                    {doc.clasificacion}
                  </span>
                )}
                {doc.nota != null && (
                  <span className="inline-flex items-center gap-1 text-white">
                    <Star className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
                    {doc.nota}
                  </span>
                )}
                {detalles.calidadMaxima && (
                  <span className="glass-pill rounded-full px-2 py-0.5 text-zinc-100">
                    {detalles.calidadMaxima}
                  </span>
                )}
                {doc.restringido && (
                  <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-zinc-100">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Bloqueado para perfil infantil
                  </span>
                )}
              </div>

              <DialogTitle id={titleId}>{doc.titulo || 'Cargando título...'}</DialogTitle>

              {generos.length > 0 && <DialogDescription>{generos.join(' · ')}</DialogDescription>}
            </DialogHeader>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                disabled={loadingDetalle || playingRequest}
                onClick={() => playTitle()}
                className="rounded-full"
              >
                <Play className="h-4 w-4 fill-black" aria-hidden="true" />
                {playingRequest ? 'Preparando reproducción...' : 'Reproducir ahora'}
              </Button>

              {doc.id == null && !loadingDetalle && (
                <span className="text-xs text-zinc-400">
                  Vista previa de catálogo (reproducción no disponible)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {playError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-500/35 bg-red-950/50 p-4 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <div>
                <p className="font-medium text-red-100">Contenido restringido</p>
                <p className="mt-0.5 text-red-200/90">{playError}</p>
              </div>
            </div>
          )}

          {reproduciendo && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="overflow-hidden rounded-2xl border border-white/15 bg-[#0A0A0A] shadow-2xl"
            >
              <div className="relative flex aspect-video flex-col justify-between overflow-hidden p-5 sm:p-6">
                {showBackdrop && (
                  <img
                    src={backdropUrl}
                    alt=""
                    className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-2xl"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_65%)]"
                />

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-200">
                  <span className="glass-pill inline-flex items-center gap-1.5 rounded-full border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Reproducción autorizada · {perfilActivo?.nombre_perfil}
                  </span>
                  <div className="flex items-center gap-2">
                    {detalles.calidadMaxima && (
                      <span className="glass-pill rounded-full px-2.5 py-0.5 font-mono text-[11px] text-zinc-100">
                        {detalles.calidadMaxima}
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative z-10 space-y-1.5 text-center">
                  <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-400">
                    {paused ? 'En pausa' : 'En reproducción'}
                  </p>
                  <p className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    {doc.titulo}
                    {episodioActivo
                      ? ` — Ep. ${episodioActivo.numero}: ${episodioActivo.titulo}`
                      : ''}
                  </p>
                  {activeVideoUrl && (
                    <p className="mx-auto max-w-md truncate font-mono text-[11px] text-zinc-500">
                      {activeVideoUrl}
                    </p>
                  )}
                </div>

                <div className="relative z-10 space-y-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                      className="h-full rounded-full bg-white"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaused((p) => !p)}
                        className="glass-ghost inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                      >
                        {paused ? (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            Reanudar
                          </>
                        ) : (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            Pausar
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setElapsedSec(0)
                          setPaused(false)
                        }}
                        aria-label="Reiniciar reproducción"
                        className="glass-ghost inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="font-mono text-xs text-zinc-300 tabular-nums">
                        {formatClock(elapsedSec)} / {formatClock(targetSeconds)}
                      </span>
                    </div>

                    <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-zinc-200">
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {audioList[0] || 'Audio original'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {loadingDetalle ? (
            <div className="space-y-3" aria-busy="true">
              <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-full animate-pulse rounded bg-white/10" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-white/5" />
            </div>
          ) : detalleError ? (
            <p role="alert" className="text-sm text-red-300">
              {detalleError}
            </p>
          ) : (
            <>
              {doc.sinopsis && (
                <p className="text-sm leading-relaxed text-zinc-300">{doc.sinopsis}</p>
              )}

              {polymorphicFields.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {polymorphicFields.map((field) => {
                    const Icon = field.icon
                    return (
                      <div
                        key={field.key}
                        className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5"
                      >
                        <p className="flex items-center gap-1.5 text-xs text-zinc-400">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          {field.label}
                        </p>
                        <p className="mt-1 text-sm font-medium text-zinc-100">{field.value}</p>
                      </div>
                    )
                  })}
                </div>
              )}

              {temporadas.length > 0 && (
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0A0A0A] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-white">Episodios</h2>
                    <div
                      role="group"
                      aria-label="Seleccionar temporada"
                      className="flex flex-wrap gap-1.5"
                    >
                      {temporadas.map((temp, idx) => {
                        const isSelected = idx === temporadaIdx
                        return (
                          <button
                            key={temp.numero ?? idx}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setTemporadaIdx(idx)}
                            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                              isSelected
                                ? 'glass-pill bg-white/15 text-white border-white/20'
                                : 'glass-ghost'
                            }`}
                          >
                            Temporada {temp.numero ?? idx + 1}
                            {temp.anio ? ` (${temp.anio})` : ''}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {episodios.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      Esta temporada aún no tiene episodios registrados.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/10">
                      {episodios.map((ep, epIdx) => (
                        <li
                          key={ep.numero ?? epIdx}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
                        >
                          <div className="min-w-0">
                            <span className="font-mono text-xs text-zinc-500">
                              E{String(ep.numero ?? epIdx + 1).padStart(2, '0')}
                            </span>{' '}
                            <span className="font-medium text-zinc-100">{ep.titulo}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {ep.duracionMin != null && (
                              <span className="text-xs text-zinc-400">{ep.duracionMin} min</span>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={playingRequest}
                              onClick={() => playTitle(ep)}
                              className="rounded-full"
                            >
                              <Play className="h-3 w-3" aria-hidden="true" />
                              Ver
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {(audioList.length > 0 || subList.length > 0 || reparto.length > 0) && (
                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                  {(audioList.length > 0 || subList.length > 0) && (
                    <div className="space-y-2 text-xs">
                      <h2 className="font-semibold uppercase tracking-wider text-zinc-400">
                        Idiomas
                      </h2>
                      {audioList.length > 0 && (
                        <p className="text-zinc-300">
                          <span className="text-zinc-500">Audio:</span> {audioList.join(', ')}
                        </p>
                      )}
                      {subList.length > 0 && (
                        <p className="text-zinc-300">
                          <span className="text-zinc-500">Subtítulos:</span> {subList.join(', ')}
                        </p>
                      )}
                    </div>
                  )}

                  {reparto.length > 0 && (
                    <div className="space-y-2 text-xs">
                      <h2 className="font-semibold uppercase tracking-wider text-zinc-400">
                        Reparto y equipo
                      </h2>
                      <ul className="space-y-1 text-zinc-300">
                        {reparto.slice(0, 6).map((r, idx) => (
                          <li key={idx}>
                            <span className="text-zinc-100">{r.nombre}</span>
                            {r.rol ? ` · ${r.rol}` : ''}
                            {r.personaje ? ` (${r.personaje})` : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
