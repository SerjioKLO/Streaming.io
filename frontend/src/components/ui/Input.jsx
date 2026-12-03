import { Search, X } from 'lucide-react'
import { useRef } from 'react'

const INPUT_VARIANTS = {
  default: 'rounded-lg border border-white/10 bg-[#141414] placeholder:text-zinc-500',
  glass:
    'rounded-full border border-transparent bg-transparent text-white placeholder:text-zinc-500 focus:placeholder:text-zinc-400 hover:bg-white/10 hover:border-white/20 hover:backdrop-blur-xl hover:backdrop-saturate-150 focus:bg-white/12 focus:backdrop-blur-xl focus:backdrop-saturate-150 focus:border-white/30 focus:shadow-[0_4px_20px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)]',
}

export function Input({ variant = 'default', className = '', ...props }) {
  const variantCls = INPUT_VARIANTS[variant] || INPUT_VARIANTS.default

  return (
    <input
      className={`h-10 w-full px-3.5 text-sm text-white transition focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15 disabled:cursor-not-allowed disabled:opacity-50 ${variantCls} ${className}`}
      {...props}
    />
  )
}

/**
 * Campo de búsqueda Ghost-to-Glass con lupa, efecto Liquid Glass al enfocar y botón limpiar condicional.
 */
export function SearchInput({
  value,
  onChange,
  onClear,
  clearLabel = 'Limpiar búsqueda',
  className = '',
  ...props
}) {
  const inputRef = useRef(null)
  const hasValue = Boolean(value)

  return (
    <div
      className={`group/search relative flex h-10 w-full items-center rounded-full border border-transparent bg-transparent text-white/65 transition-all duration-300 ease-out hover:border-white/20 hover:bg-white/10 hover:backdrop-blur-xl hover:backdrop-saturate-150 focus-within:border-white/30 focus-within:bg-white/12 focus-within:shadow-[0_4px_20px_rgba(0,0,0,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)] focus-within:backdrop-blur-xl focus-within:backdrop-saturate-150 ${className}`}
    >
      <Search
        className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover/search:text-zinc-200 group-focus-within/search:text-white"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={onChange}
        className={`h-full min-w-0 flex-1 bg-transparent pl-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:placeholder:text-zinc-400 [&::-webkit-search-cancel-button]:appearance-none ${
          hasValue ? 'pr-1' : 'pr-3.5'
        }`}
        {...props}
      />
      {hasValue && (
        <button
          type="button"
          onClick={() => {
            onClear?.()
            inputRef.current?.focus()
          }}
          aria-label={clearLabel}
          className="glass-ghost mr-1.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export default Input
