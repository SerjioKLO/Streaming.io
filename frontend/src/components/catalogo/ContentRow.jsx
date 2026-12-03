import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import CatalogoCard from './CatalogoCard'

/**
 * Fila de carrusel horizontal desplazable con controles circulares Liquid Glass.
 */
export default function ContentRow({ title, items = [], onSelect }) {
  const headingId = useId()
  const trackRef = useRef(null)
  const prevBtnRef = useRef(null)
  const nextBtnRef = useRef(null)

  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const syncScrollControls = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    const leftOk = el.scrollLeft > 8
    const rightOk = maxScroll > 8 && el.scrollLeft < maxScroll - 8

    if (!leftOk && document.activeElement === prevBtnRef.current && rightOk) {
      nextBtnRef.current?.focus()
    } else if (!rightOk && document.activeElement === nextBtnRef.current && leftOk) {
      prevBtnRef.current?.focus()
    }

    setCanScrollLeft(leftOk)
    setCanScrollRight(rightOk)
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    const rafId = requestAnimationFrame(syncScrollControls)
    el.addEventListener('scroll', syncScrollControls, { passive: true })

    let observer = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncScrollControls)
      observer.observe(el)
    } else {
      window.addEventListener('resize', syncScrollControls)
    }

    return () => {
      cancelAnimationFrame(rafId)
      el.removeEventListener('scroll', syncScrollControls)
      if (observer) {
        observer.disconnect()
      } else {
        window.removeEventListener('resize', syncScrollControls)
      }
    }
  }, [items, syncScrollControls])

  if (!Array.isArray(items) || items.length === 0) return null

  const scrollByViewport = (direction) => {
    const el = trackRef.current
    if (!el) return
    const distance = Math.max(260, Math.round(el.clientWidth * 0.78))
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({
      left: direction * distance,
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }

  return (
    <section
      aria-labelledby={headingId}
      aria-roledescription="carousel"
      className="group/row relative space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h2 id={headingId} className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
          <span className="text-xs font-medium text-zinc-500">{items.length}</span>
        </div>

        <div className="flex items-center gap-2 opacity-0 transition-opacity duration-300 group-hover/row:opacity-100 group-focus-within/row:opacity-100">
          <button
            ref={prevBtnRef}
            type="button"
            disabled={!canScrollLeft}
            onClick={() => scrollByViewport(-1)}
            aria-label={`Desplazar ${title} hacia la izquierda`}
            className="glass-button inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full disabled:pointer-events-none disabled:opacity-25 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            ref={nextBtnRef}
            type="button"
            disabled={!canScrollRight}
            onClick={() => scrollByViewport(1)}
            aria-label={`Desplazar ${title} hacia la derecha`}
            className="glass-button inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full disabled:pointer-events-none disabled:opacity-25 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label={`Títulos de ${title}`}
        className="scrollbar-none -my-3 flex snap-x snap-proximity gap-4 overflow-x-auto overscroll-x-contain px-0.5 py-3 touch-pan-x focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-2xl"
      >
        {items.map((item, idx) => (
          <div
            key={item.mongoId || String(item.id)}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} de ${items.length}`}
            className="w-[155px] shrink-0 snap-start sm:w-[180px] md:w-[200px]"
          >
            <CatalogoCard item={item} index={idx} onSelect={onSelect} />
          </div>
        ))}
      </div>
    </section>
  )
}
