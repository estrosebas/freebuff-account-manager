// ─── Tipos de vistas ────────────────────────────────────────────
export type View = 'main' | 'extract' | 'restore' | 'quota' | 'delete' | 'labelInput' | 'list' | 'logout' | 'renameSelect' | 'renameInput' | 'renameConfirm'

// ─── Items del menu ─────────────────────────────────────────────
export interface MenuItem {
  readonly label: string
  readonly desc: string
}

export const MENU_ITEMS: readonly MenuItem[] = [
  { label: 'Extraer sesion actual', desc: 'Guarda la sesion activa de Freebuff con un nombre personalizado' },
  { label: 'Restaurar cuenta guardada', desc: 'Cambia a una cuenta previamente guardada' },
  { label: 'Ver cuentas guardadas', desc: 'Lista todas las cuentas que has guardado' },
  { label: 'Ver quota de API', desc: 'Muestra el uso de sesiones del dia por modelo' },
  { label: 'Renombrar cuenta guardada', desc: 'Cambia el nombre de una cuenta guardada' },
  { label: 'Cerrar sesion activa', desc: 'Limpia la sesion actual para iniciar sesion manualmente' },
  { label: 'Eliminar cuenta guardada', desc: 'Borra una cuenta guardada permanentemente' },
] as const

export const MENU_ACTIONS: readonly View[] = ['labelInput', 'restore', 'list', 'quota', 'renameSelect', 'logout', 'delete']

// ─── Helpers ────────────────────────────────────────────────────
export function formatSessionUnits(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}
