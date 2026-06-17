// Tema Freebuff - Colores exactos del CLI original
export const theme = {
  background: '#11111b',
  surface: '#1e1e2e',
  foreground: '#cdd6f4',
  muted: '#6c7086',
  primary: '#89b4fa',
  secondary: '#f59e0b',
  border: '#313244',
  error: '#ef4444',
  success: '#22c55e',
  info: '#3b82f6',
  warning: '#f59e0b',
  link: '#89b4fa',
  hover: '#45475a',
} as const

export type Theme = typeof theme
