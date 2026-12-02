import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'

/**
 * Modal accesible basado en <dialog> nativo con soporte de cierre por Esc y clic exterior.
 */
export function Dialog({ open, onOpenChange, ariaLabelledBy, ariaLabel, children }) {
  const dialogRef = useRef(null)
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const isOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect()
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      onClose={() => onOpenChange?.(false)}
      onPointerDown={(e) => {
        if (dialogRef.current) {
          pressedOutsideRef.current = isOutside(e, dialogRef.current)
        }
      }}
      onPointerUp={(e) => {
        if (
          !('closedBy' in HTMLDialogElement.prototype) &&
          dialogRef.current &&
          pressedOutsideRef.current &&
          isOutside(e, dialogRef.current)
        ) {
          dialogRef.current.close()
        }
        pressedOutsideRef.current = false
      }}
      className="m-auto w-[min(94vw,56rem)] max-h-[90vh] overflow-visible bg-transparent p-0 font-sans text-white backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      {open && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#141414] shadow-2xl"
        >
          <button
            type="button"
            onClick={() => onOpenChange?.(false)}
            aria-label="Cerrar detalle"
            className="absolute top-4 right-4 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-zinc-300 backdrop-blur-md transition hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          {children}
        </motion.div>
      )}
    </dialog>
  )
}

export function DialogContent({ className = '', children }) {
  return <div className={`w-full ${className}`}>{children}</div>
}

export function DialogHeader({ className = '', children }) {
  return <div className={`space-y-1.5 ${className}`}>{children}</div>
}

export function DialogTitle({ id, className = '', children }) {
  return (
    <h1 id={id} className={`text-2xl font-semibold tracking-tight text-white sm:text-3xl ${className}`}>
      {children}
    </h1>
  )
}

export function DialogDescription({ className = '', children }) {
  return <p className={`text-sm leading-relaxed text-zinc-400 ${className}`}>{children}</p>
}
