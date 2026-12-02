const MOTOR_STYLES = {
  ORACLE: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
  MONGODB: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
  'HÍBRIDO': 'border-violet-500/35 bg-violet-500/10 text-violet-300',
}

/**
 * Barra técnica discreta que indica el motor y objeto de base de datos ejecutado en la vista.
 */
export function DbBadge({ motor = 'ORACLE', objeto, detalle }) {
  const key = motor?.toUpperCase() || 'ORACLE'
  const badgeStyle = MOTOR_STYLES[key] || MOTOR_STYLES.ORACLE

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-[#12101b]/80 px-3 py-2 text-xs text-zinc-300">
      <span
        className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider ${badgeStyle}`}
      >
        {key}
      </span>
      {objeto && <code className="font-mono text-zinc-100">{objeto}</code>}
      {detalle && (
        <>
          <span className="text-zinc-600" aria-hidden="true">
            •
          </span>
          <span className="text-zinc-400">{detalle}</span>
        </>
      )}
    </div>
  )
}

export default DbBadge
