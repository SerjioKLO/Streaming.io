/**
 * Primitivas de tabla accesible con contenedor desplazable por teclado y estética oscura.
 */
export function TableContainer({ label, labelledBy, className = '', children }) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      aria-labelledby={labelledBy}
      className={`max-w-full overflow-x-auto rounded-xl border border-white/10 bg-[#141414] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${className}`}
    >
      {children}
    </div>
  )
}

export function Table({ className = '', children }) {
  return <table className={`w-full border-collapse text-left text-sm ${className}`}>{children}</table>
}

export function TableCaption({ id, className = '', children }) {
  return (
    <caption id={id} className={`sr-only ${className}`}>
      {children}
    </caption>
  )
}

export function TableHeader({ className = '', children }) {
  return (
    <thead className={`sticky top-0 z-10 border-b border-white/10 bg-[#18181b]/95 backdrop-blur-sm ${className}`}>
      {children}
    </thead>
  )
}

export function TableBody({ className = '', children }) {
  return <tbody className={`divide-y divide-white/10 ${className}`}>{children}</tbody>
}

export function TableRow({ className = '', children }) {
  return <tr className={`transition-colors hover:bg-white/[0.03] ${className}`}>{children}</tr>
}

export function TableHead({ scope = 'col', className = '', children }) {
  return (
    <th
      scope={scope}
      className={`whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-wider text-zinc-400 ${className}`}
    >
      {children}
    </th>
  )
}

export function TableCell({ className = '', children }) {
  return <td className={`px-4 py-3.5 text-sm text-zinc-200 ${className}`}>{children}</td>
}
