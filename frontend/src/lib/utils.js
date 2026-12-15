export { cn } from "cn"

const CLASIFICACIONES_INFANTILES = new Set(['L', 'TP', '7+', '+7', 'TE', 'G'])

/**
 * Determina si un contenido es apto para un perfil infantil segun su marca
 * de restriccion (Oracle) y su clasificacion de edad (MongoDB/Oracle).
 */
export function esAptoInfantil(item) {
  if (!item || item.restringido) return false
  const clasif = String(item.clasificacion ?? '').trim().toUpperCase()
  if (!clasif) return true
  return CLASIFICACIONES_INFANTILES.has(clasif)
}
