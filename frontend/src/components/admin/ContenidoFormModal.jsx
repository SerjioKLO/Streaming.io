import { AlertCircle, Film, Layers, Plus, Trash2 } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { apiFetch } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog'
import Input from '../ui/Input'

const TIPOS = [
  { value: 'pelicula', label: 'Película' },
  { value: 'serie', label: 'Serie' },
  { value: 'documental', label: 'Documental' },
  { value: 'cortometraje', label: 'Cortometraje' },
]

const CLASIFICACIONES = ['L', '7+', '13+', '16+', '18+', 'TV-MA']

const CALIDADES = ['4K UHD', '4K IMAX Enhanced', '1080p Full HD', '720p HD']

function createEmptyEpisode(num = 1) {
  return {
    num,
    titulo: '',
    duracion_min: '',
    video_url: '',
  }
}

function createEmptySeason(numero = 1) {
  return {
    temporada: numero,
    anio: String(new Date().getFullYear()),
    episodios: [createEmptyEpisode(1)],
  }
}

function parseList(raw) {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function buildInitialState(initialItem) {
  if (!initialItem) {
    return {
      titulo: '',
      tipo: 'pelicula',
      anio_lanzamiento: String(new Date().getFullYear()),
      clasificacion: '13+',
      calidad_maxima: '4K UHD',
      productora: '',
      generosText: '',
      sinopsis: '',
      poster_url: '',
      backdrop_url: '',
      audioText: 'Español Latino, Inglés',
      subtitulosText: 'Español, Inglés',
      id_oracle: '',
      disponible: true,
      duracion_min: '',
      director: '',
      video_url: '',
      tematica: '',
      narrador: '',
      temporadas: [createEmptySeason(1)],
    }
  }

  const detalles = initialItem.detalles || {}
  const temporadasRaw = Array.isArray(detalles.temporadas) ? detalles.temporadas : []

  return {
    titulo: initialItem.titulo || '',
    tipo: initialItem.tipo || 'pelicula',
    anio_lanzamiento: initialItem.anio != null ? String(initialItem.anio) : '',
    clasificacion: initialItem.clasificacion || '13+',
    calidad_maxima: detalles.calidadMaxima || '4K UHD',
    productora: detalles.productora || '',
    generosText: Array.isArray(initialItem.generos) ? initialItem.generos.join(', ') : '',
    sinopsis: initialItem.sinopsis || '',
    poster_url: initialItem.posterUrl || '',
    backdrop_url: detalles.backdropUrl && detalles.backdropUrl !== initialItem.posterUrl ? detalles.backdropUrl : '',
    audioText: Array.isArray(detalles.idiomas?.audio) ? detalles.idiomas.audio.join(', ') : '',
    subtitulosText: Array.isArray(detalles.idiomas?.subtitulos) ? detalles.idiomas.subtitulos.join(', ') : '',
    id_oracle: initialItem.id != null ? String(initialItem.id) : '',
    disponible: initialItem.disponible !== false,
    duracion_min: detalles.duracionMin != null ? String(detalles.duracionMin) : '',
    director: detalles.director || '',
    video_url: detalles.videoUrl || '',
    tematica: detalles.tematica || '',
    narrador: detalles.narrador || '',
    temporadas:
      temporadasRaw.length > 0
        ? temporadasRaw.map((temp, tIdx) => ({
            temporada: temp.numero ?? tIdx + 1,
            anio: temp.anio != null ? String(temp.anio) : '',
            episodios:
              Array.isArray(temp.episodios) && temp.episodios.length > 0
                ? temp.episodios.map((ep, eIdx) => ({
                    num: ep.numero ?? eIdx + 1,
                    titulo: ep.titulo || '',
                    duracion_min: ep.duracionMin != null ? String(ep.duracionMin) : '',
                    video_url: ep.videoUrl || '',
                  }))
                : [createEmptyEpisode(1)],
          }))
        : [createEmptySeason(1)],
  }
}

/**
 * Modal de creación y edición polimórfica de contenidos en MongoDB (AdminController).
 */
export default function ContenidoFormModal({ open, onOpenChange, item, onSaved }) {
  const { session, notify } = useAuth()
  const isEditing = Boolean(item?.mongoId)

  const titleId = useId()
  const tituloInputId = useId()
  const tipoSelectId = useId()
  const anioInputId = useId()
  const clasifSelectId = useId()
  const calidadSelectId = useId()
  const productoraInputId = useId()
  const generosInputId = useId()
  const sinopsisInputId = useId()
  const posterInputId = useId()
  const backdropInputId = useId()
  const audioInputId = useId()
  const subtitulosInputId = useId()
  const idOracleInputId = useId()
  const duracionInputId = useId()
  const directorInputId = useId()
  const videoInputId = useId()
  const tematicaInputId = useId()
  const narradorInputId = useId()
  const formErrorId = useId()

  const tituloInputRef = useRef(null)

  const [form, setForm] = useState(() => buildInitialState(item))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (error) setError('')
  }

  const addSeason = () => {
    setForm((prev) => ({
      ...prev,
      temporadas: [...prev.temporadas, createEmptySeason(prev.temporadas.length + 1)],
    }))
  }

  const removeSeason = (sIdx) => {
    setForm((prev) => ({
      ...prev,
      temporadas: prev.temporadas
        .filter((_, idx) => idx !== sIdx)
        .map((temp, idx) => ({ ...temp, temporada: idx + 1 })),
    }))
  }

  const updateSeason = (sIdx, key, value) => {
    setForm((prev) => ({
      ...prev,
      temporadas: prev.temporadas.map((temp, idx) => (idx === sIdx ? { ...temp, [key]: value } : temp)),
    }))
  }

  const addEpisode = (sIdx) => {
    setForm((prev) => ({
      ...prev,
      temporadas: prev.temporadas.map((temp, idx) =>
        idx === sIdx
          ? {
              ...temp,
              episodios: [...temp.episodios, createEmptyEpisode(temp.episodios.length + 1)],
            }
          : temp,
      ),
    }))
  }

  const removeEpisode = (sIdx, eIdx) => {
    setForm((prev) => ({
      ...prev,
      temporadas: prev.temporadas.map((temp, idx) =>
        idx === sIdx
          ? {
              ...temp,
              episodios: temp.episodios
                .filter((_, epIdx) => epIdx !== eIdx)
                .map((ep, epIdx) => ({ ...ep, num: epIdx + 1 })),
            }
          : temp,
      ),
    }))
  }

  const updateEpisode = (sIdx, eIdx, key, value) => {
    setForm((prev) => ({
      ...prev,
      temporadas: prev.temporadas.map((temp, idx) =>
        idx === sIdx
          ? {
              ...temp,
              episodios: temp.episodios.map((ep, epIdx) => (epIdx === eIdx ? { ...ep, [key]: value } : ep)),
            }
          : temp,
      ),
    }))
  }

  const buildPayload = () => {
    const payload = {
      titulo: form.titulo.trim(),
      tipo: form.tipo,
      clasificacion: form.clasificacion,
      calidad_maxima: form.calidad_maxima,
      disponible: Boolean(form.disponible),
    }

    if (form.anio_lanzamiento.trim() !== '') {
      payload.anio_lanzamiento = Number(form.anio_lanzamiento)
    }
    if (form.productora.trim()) payload.productora = form.productora.trim()
    if (form.sinopsis.trim()) payload.sinopsis = form.sinopsis.trim()
    if (form.poster_url.trim()) payload.poster_url = form.poster_url.trim()
    if (form.backdrop_url.trim()) payload.backdrop_url = form.backdrop_url.trim()

    const generos = parseList(form.generosText)
    if (generos.length > 0) payload.generos = generos

    const audio = parseList(form.audioText)
    const subtitulos = parseList(form.subtitulosText)
    if (audio.length > 0 || subtitulos.length > 0) {
      payload.idiomas = { audio, subtitulos }
    }

    if (form.id_oracle.trim() !== '') {
      payload.id_oracle = Number(form.id_oracle)
    }

    if (form.tipo === 'serie') {
      payload.temporadas = form.temporadas.map((temp, sIdx) => ({
        temporada: Number(temp.temporada) || sIdx + 1,
        ...(temp.anio.trim() !== '' ? { anio: Number(temp.anio) } : {}),
        episodios: temp.episodios
          .filter((ep) => ep.titulo.trim() !== '' || ep.video_url.trim() !== '' || ep.duracion_min.trim() !== '')
          .map((ep, eIdx) => ({
            num: Number(ep.num) || eIdx + 1,
            titulo: ep.titulo.trim() || `Episodio ${eIdx + 1}`,
            ...(ep.duracion_min.trim() !== '' ? { duracion_min: Number(ep.duracion_min) } : {}),
            ...(ep.video_url.trim() ? { video_url: ep.video_url.trim() } : {}),
          })),
      }))
      if (form.director.trim()) payload.director = form.director.trim()
    } else if (form.tipo === 'documental') {
      if (form.duracion_min.trim() !== '') payload.duracion_min = Number(form.duracion_min)
      if (form.tematica.trim()) payload.tematica = form.tematica.trim()
      if (form.narrador.trim()) payload.narrador = form.narrador.trim()
      if (form.director.trim()) payload.director = form.director.trim()
      if (form.video_url.trim()) payload.video_url = form.video_url.trim()
    } else {
      if (form.duracion_min.trim() !== '') payload.duracion_min = Number(form.duracion_min)
      if (form.director.trim()) payload.director = form.director.trim()
      if (form.video_url.trim()) payload.video_url = form.video_url.trim()
    }

    return payload
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!session?.token) return

    if (!form.titulo.trim()) {
      setError('El título del contenido es obligatorio.')
      tituloInputRef.current?.focus()
      return
    }

    setError('')
    setSubmitting(true)

    try {
      const payload = buildPayload()
      if (isEditing) {
        await apiFetch(`/admin/contenidos/${encodeURIComponent(item.mongoId)}`, {
          method: 'PUT',
          token: session.token,
          body: payload,
        })
        notify(`"${payload.titulo}" actualizado en el catálogo`, 'ok')
      } else {
        await apiFetch('/admin/contenidos', {
          method: 'POST',
          token: session.token,
          body: payload,
        })
        notify(`"${payload.titulo}" publicado en el catálogo`, 'ok')
      }
      onSaved?.()
      onOpenChange(false)
    } catch (err) {
      setError(err.message)
      notify(err.message, 'bad')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} ariaLabelledBy={titleId}>
      <DialogContent>
        <div className="p-6 sm:p-8">
          <DialogHeader>
            <DialogTitle id={titleId}>
              {isEditing ? `Editar "${item.titulo}"` : 'Nuevo contenido en catálogo'}
            </DialogTitle>
            <DialogDescription>
              Completa la ficha técnica y los detalles según el formato del título.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} aria-labelledby={titleId} noValidate className="mt-6 space-y-6">
            {error && (
              <div
                id={formErrorId}
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor={tituloInputId} className="block text-sm font-medium text-zinc-200">
                  Título <span aria-hidden="true">*</span>
                </label>
                <Input
                  ref={tituloInputRef}
                  id={tituloInputId}
                  name="titulo"
                  required
                  autoFocus
                  placeholder="Ej. Dune: Parte Dos"
                  value={form.titulo}
                  onChange={(e) => updateField('titulo', e.target.value)}
                  aria-invalid={error ? 'true' : 'false'}
                  aria-describedby={error ? formErrorId : undefined}
                  className="bg-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={tipoSelectId} className="block text-xs font-medium text-zinc-300">
                  Tipo de contenido
                </label>
                <select
                  id={tipoSelectId}
                  name="tipo"
                  value={form.tipo}
                  onChange={(e) => updateField('tipo', e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 text-sm text-white focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                >
                  {TIPOS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor={anioInputId} className="block text-xs font-medium text-zinc-300">
                    Año
                  </label>
                  <Input
                    id={anioInputId}
                    name="anio_lanzamiento"
                    type="number"
                    min={1900}
                    max={2035}
                    value={form.anio_lanzamiento}
                    onChange={(e) => updateField('anio_lanzamiento', e.target.value)}
                    className="bg-[#0A0A0A]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor={clasifSelectId} className="block text-xs font-medium text-zinc-300">
                    Clasificación
                  </label>
                  <select
                    id={clasifSelectId}
                    name="clasificacion"
                    value={form.clasificacion}
                    onChange={(e) => updateField('clasificacion', e.target.value)}
                    className="h-10 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 text-sm text-white focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                  >
                    {CLASIFICACIONES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor={productoraInputId} className="block text-xs font-medium text-zinc-300">
                  Productora / Estudio
                </label>
                <Input
                  id={productoraInputId}
                  name="productora"
                  placeholder="Ej. A24, HBO, Studio Ghibli"
                  value={form.productora}
                  onChange={(e) => updateField('productora', e.target.value)}
                  className="bg-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={calidadSelectId} className="block text-xs font-medium text-zinc-300">
                  Calidad máxima
                </label>
                <select
                  id={calidadSelectId}
                  name="calidad_maxima"
                  value={form.calidad_maxima}
                  onChange={(e) => updateField('calidad_maxima', e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 text-sm text-white focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                >
                  {CALIDADES.map((cal) => (
                    <option key={cal} value={cal}>
                      {cal}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor={generosInputId} className="block text-xs font-medium text-zinc-300">
                  Géneros (separados por coma)
                </label>
                <Input
                  id={generosInputId}
                  name="generos"
                  placeholder="Ciencia Ficción, Drama, Aventura"
                  value={form.generosText}
                  onChange={(e) => updateField('generosText', e.target.value)}
                  className="bg-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={idOracleInputId} className="block text-xs font-medium text-zinc-300">
                  Código de catálogo (opcional)
                </label>
                <Input
                  id={idOracleInputId}
                  name="id_oracle"
                  type="number"
                  min={1}
                  placeholder="Ej. 51"
                  value={form.id_oracle}
                  onChange={(e) => updateField('id_oracle', e.target.value)}
                  className="bg-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor={sinopsisInputId} className="block text-xs font-medium text-zinc-300">
                  Sinopsis
                </label>
                <textarea
                  id={sinopsisInputId}
                  name="sinopsis"
                  rows={3}
                  placeholder="Descripción breve de la trama..."
                  value={form.sinopsis}
                  onChange={(e) => updateField('sinopsis', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15"
                />
              </div>
            </div>

            <fieldset className="space-y-4 rounded-xl border border-white/10 bg-[#0A0A0A] p-4">
              <legend className="flex items-center gap-1.5 px-1.5 text-xs font-medium uppercase tracking-wider text-zinc-300">
                {form.tipo === 'serie' ? (
                  <>
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    Campos de Serie (Temporadas y Episodios)
                  </>
                ) : (
                  <>
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    Campos específicos de {TIPOS.find((t) => t.value === form.tipo)?.label}
                  </>
                )}
              </legend>

              {form.tipo === 'serie' ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor={directorInputId} className="block text-xs font-medium text-zinc-300">
                      Creador / Director (opcional)
                    </label>
                    <Input
                      id={directorInputId}
                      name="director"
                      placeholder="Ej. Naohito Takahashi"
                      value={form.director}
                      onChange={(e) => updateField('director', e.target.value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-300">
                      Temporadas ({form.temporadas.length})
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={addSeason}
                      className="rounded-full"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Agregar temporada
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {form.temporadas.map((temp, sIdx) => (
                      <div
                        key={sIdx}
                        className="space-y-3 rounded-xl border border-white/10 bg-[#141414] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-white">
                              Temporada {temp.temporada}
                            </span>
                            <input
                              type="number"
                              aria-label={`Año temporada ${temp.temporada}`}
                              placeholder="Año"
                              value={temp.anio}
                              onChange={(e) => updateSeason(sIdx, 'anio', e.target.value)}
                              className="h-8 w-24 rounded-md border border-white/10 bg-[#0A0A0A] px-2.5 text-xs text-white focus:border-white/30 focus:outline-none"
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => addEpisode(sIdx)}
                              className="h-7 rounded-full px-2.5 text-xs"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                              Episodio
                            </Button>
                            {form.temporadas.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeSeason(sIdx)}
                                aria-label={`Eliminar temporada ${temp.temporada}`}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-red-500/20 bg-red-500/10 text-red-400 transition hover:bg-red-500/20 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          {temp.episodios.map((ep, eIdx) => (
                            <div
                              key={eIdx}
                              className="grid grid-cols-1 gap-2 rounded-lg border border-white/10 bg-[#0A0A0A] p-2.5 sm:grid-cols-12 sm:items-center"
                            >
                              <span className="font-mono text-xs text-zinc-400 sm:col-span-1">
                                E{ep.num}
                              </span>
                              <input
                                type="text"
                                aria-label={`Título episodio ${ep.num}`}
                                placeholder="Título del episodio"
                                value={ep.titulo}
                                onChange={(e) => updateEpisode(sIdx, eIdx, 'titulo', e.target.value)}
                                className="h-8 rounded-md border border-white/10 bg-[#141414] px-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none sm:col-span-5"
                              />
                              <input
                                type="number"
                                min={1}
                                aria-label={`Duración en minutos episodio ${ep.num}`}
                                placeholder="Min"
                                value={ep.duracion_min}
                                onChange={(e) => updateEpisode(sIdx, eIdx, 'duracion_min', e.target.value)}
                                className="h-8 rounded-md border border-white/10 bg-[#141414] px-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none sm:col-span-2"
                              />
                              <input
                                type="url"
                                aria-label={`Video URL episodio ${ep.num}`}
                                placeholder="https://..."
                                value={ep.video_url}
                                onChange={(e) => updateEpisode(sIdx, eIdx, 'video_url', e.target.value)}
                                className="h-8 rounded-md border border-white/10 bg-[#141414] px-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none sm:col-span-3"
                              />
                              <div className="flex justify-end sm:col-span-1">
                                {temp.episodios.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeEpisode(sIdx, eIdx)}
                                    aria-label={`Eliminar episodio ${ep.num}`}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor={duracionInputId} className="block text-xs font-medium text-zinc-300">
                      Duración (minutos)
                    </label>
                    <Input
                      id={duracionInputId}
                      name="duracion_min"
                      type="number"
                      min={1}
                      placeholder="Ej. 145"
                      value={form.duracion_min}
                      onChange={(e) => updateField('duracion_min', e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor={directorInputId} className="block text-xs font-medium text-zinc-300">
                      Director
                    </label>
                    <Input
                      id={directorInputId}
                      name="director"
                      placeholder="Ej. Denis Villeneuve"
                      value={form.director}
                      onChange={(e) => updateField('director', e.target.value)}
                    />
                  </div>

                  {form.tipo === 'documental' && (
                    <>
                      <div className="space-y-1.5">
                        <label htmlFor={tematicaInputId} className="block text-xs font-medium text-zinc-300">
                          Temática
                        </label>
                        <Input
                          id={tematicaInputId}
                          name="tematica"
                          placeholder="Ej. Naturaleza, Historia, Tecnología"
                          value={form.tematica}
                          onChange={(e) => updateField('tematica', e.target.value)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor={narradorInputId} className="block text-xs font-medium text-zinc-300">
                          Narrador
                        </label>
                        <Input
                          id={narradorInputId}
                          name="narrador"
                          placeholder="Ej. David Attenborough"
                          value={form.narrador}
                          onChange={(e) => updateField('narrador', e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor={videoInputId} className="block text-xs font-medium text-zinc-300">
                      URL de video
                    </label>
                    <Input
                      id={videoInputId}
                      name="video_url"
                      type="url"
                      placeholder="https://cdn.stream.com/..."
                      value={form.video_url}
                      onChange={(e) => updateField('video_url', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor={posterInputId} className="block text-xs font-medium text-zinc-300">
                  URL de póster (opcional)
                </label>
                <Input
                  id={posterInputId}
                  name="poster_url"
                  type="url"
                  placeholder="https://..."
                  value={form.poster_url}
                  onChange={(e) => updateField('poster_url', e.target.value)}
                  className="bg-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={backdropInputId} className="block text-xs font-medium text-zinc-300">
                  URL de backdrop (opcional)
                </label>
                <Input
                  id={backdropInputId}
                  name="backdrop_url"
                  type="url"
                  placeholder="https://..."
                  value={form.backdrop_url}
                  onChange={(e) => updateField('backdrop_url', e.target.value)}
                  className="bg-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={audioInputId} className="block text-xs font-medium text-zinc-300">
                  Pistas de audio (separadas por coma)
                </label>
                <Input
                  id={audioInputId}
                  name="audio"
                  value={form.audioText}
                  onChange={(e) => updateField('audioText', e.target.value)}
                  className="bg-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={subtitulosInputId} className="block text-xs font-medium text-zinc-300">
                  Subtítulos (separados por coma)
                </label>
                <Input
                  id={subtitulosInputId}
                  name="subtitulos"
                  value={form.subtitulosText}
                  onChange={(e) => updateField('subtitulosText', e.target.value)}
                  className="bg-[#0A0A0A]"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5 text-sm text-zinc-200">
              <input
                type="checkbox"
                name="disponible"
                checked={form.disponible}
                onChange={(e) => updateField('disponible', e.target.checked)}
                className="h-4 w-4 accent-white"
              />
              <span>Visible y disponible en el catálogo público</span>
            </label>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => onOpenChange(false)}
                className="rounded-full"
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={submitting}>
                {submitting
                  ? 'Guardando...'
                  : isEditing
                    ? 'Guardar cambios'
                    : 'Publicar título'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
