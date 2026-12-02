const INPUT_VARIANTS = {
  default: 'rounded-lg border border-white/10 bg-[#141414] placeholder:text-zinc-500',
  glass: 'glass-pill rounded-full placeholder:text-zinc-400',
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

export default Input
