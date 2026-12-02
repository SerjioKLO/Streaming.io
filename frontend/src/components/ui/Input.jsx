export function Input({ className = '', ...props }) {
  return (
    <input
      className={`h-10 w-full rounded-lg border border-white/10 bg-[#141414] px-3.5 text-sm text-white placeholder:text-zinc-500 transition focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/15 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}

export default Input
