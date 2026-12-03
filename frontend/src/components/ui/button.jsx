const VARIANT_CLASSES = {
  primary: 'bg-white text-black hover:bg-white/90 active:scale-[0.98] focus-visible:ring-white/50',
  secondary:
    'border border-white/10 bg-[#141414] text-zinc-100 hover:bg-white/10 active:scale-[0.98] focus-visible:ring-white/30',
  glass: 'glass-button focus-visible:ring-white/50',
  ghost: 'glass-ghost focus-visible:opacity-100 focus-visible:ring-white/50',
}

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-6 text-sm',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md

  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium transition focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 ${variantCls} ${sizeCls} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
