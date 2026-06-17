import figlet from 'figlet'

// ─── Logo helper (genera ASCII art en tiempo real) ────────────
export function generateLogo(text: string, font: string = 'ANSI Shadow'): string[] {
  try {
    const art = figlet.textSync(text, { font })
    return art.split('\n').filter(l => l.length > 0)
  } catch {
    return [`--- ${text} ---`]
  }
}

export const FULL_LOGO = generateLogo('FB - SSwitcher')
export const COMPACT_LOGO = generateLogo('FB - SSwitcher', 'Small')
export const TEXT_LOGO = generateLogo('FB - SSwitcher', 'Standard')
