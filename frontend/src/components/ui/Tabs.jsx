import { createContext, useContext, useId, useRef } from 'react'

const TabsContext = createContext(null)

/**
 * Pestañas accesibles con navegación por teclado (ArrowLeft/ArrowRight) e indicador visual claro.
 */
export function Tabs({ value, onValueChange, className = '', children }) {
  const baseId = useId()
  return (
    <TabsContext.Provider value={{ value, onValueChange, baseId }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabsList({ label, className = '', children }) {
  const listRef = useRef(null)

  const handleKeyDown = (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const list = listRef.current
    if (!list) return
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'))
    const idx = tabs.indexOf(document.activeElement)
    if (idx === -1 || tabs.length === 0) return

    event.preventDefault()
    const nextIdx =
      event.key === 'ArrowRight'
        ? (idx + 1) % tabs.length
        : (idx - 1 + tabs.length) % tabs.length
    tabs[nextIdx]?.focus()
    tabs[nextIdx]?.click()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className={`flex items-center gap-1 overflow-x-auto border-b border-white/10 ${className}`}
    >
      {children}
    </div>
  )
}

export function TabsTrigger({ value, className = '', children }) {
  const ctx = useContext(TabsContext)
  const selected = ctx?.value === value
  const tabId = `${ctx?.baseId}-tab-${value}`

  return (
    <button
      id={tabId}
      type="button"
      role="tab"
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => ctx?.onValueChange?.(value)}
      className={`relative shrink-0 cursor-pointer whitespace-nowrap px-4 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
        selected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
      } ${className}`}
    >
      {children}
      {selected && (
        <span
          aria-hidden="true"
          className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-white"
        />
      )}
    </button>
  )
}

export function TabsContent({ value, className = '', children }) {
  const ctx = useContext(TabsContext)
  const selected = ctx?.value === value
  const tabId = `${ctx?.baseId}-tab-${value}`

  if (!selected) return null

  return (
    <div role="tabpanel" aria-labelledby={tabId} tabIndex={0} className={`focus-visible:outline-none ${className}`}>
      {children}
    </div>
  )
}
