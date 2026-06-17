#!/usr/bin/env node
import { execSync } from 'child_process'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const { version } = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf-8'))

const RESET = '\x1b[0m'
const RED = '\x1b[31m'
const GREEN = '\x1b[32m'
const YELLOW = '\x1b[33m'
const CYAN = '\x1b[36m'
const BOLD = '\x1b[1m'
const DIM = '\x1b[2m'

function hasBun() {
  try {
    execSync('bun --version', { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function hasPnpm() {
  try {
    execSync('pnpm --version', { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function installBun() {
  const usePnpm = hasPnpm()
  const cmd = usePnpm ? 'pnpm' : 'npm'
  const args = usePnpm ? ['add', '-g', 'bun'] : ['install', '-g', 'bun']
  const label = `${cmd} ${args.join(' ')}`

  console.log('')
  console.log(`${YELLOW}⚡ Bun no encontrado. Instalando automaticamente...${RESET}`)
  console.log(`${DIM}   Ejecutando: ${label}${RESET}`)
  console.log('')

  try {
    execSync(`${cmd} ${args.join(' ')}`, {
      stdio: 'inherit',
      timeout: 120_000,
    })

    console.log('')
    console.log(`${GREEN}${BOLD}✓ Bun instalado correctamente.${RESET}`)

    if (hasBun()) {
      console.log(`${GREEN}✓ freebuff-account-manager listo. Ejecuta: ${BOLD}fbacc${RESET}`)
    } else {
      console.log(`${YELLOW}⚠ Bun instalado pero no esta en el PATH actual.${RESET}`)
      console.log(`  ${DIM}Abre una nueva terminal y ejecuta: fbacc${RESET}`)
    }
  } catch {
    console.log('')
    console.log(`${RED}${BOLD}✗ Error al instalar Bun automaticamente.${RESET}`)
    console.log('')
    console.log(`  ${YELLOW}Instala Bun manualmente:${RESET}`)
    console.log(`    ${CYAN}${BOLD}curl -fsSL https://bun.sh/install | bash${RESET}`)
    console.log(`    ${CYAN}${BOLD}powershell -c \"irm bun.sh/install.ps1 | iex\"${RESET}`)
    console.log(`    ${CYAN}${BOLD}npm install -g bun${RESET}`)
    console.log('')
    console.log(`${DIM}Mas info: https://bun.sh${RESET}`)
    console.log('')
    console.log(`${YELLOW}Despues de instalar Bun, ejecuta:${RESET}`)
    console.log(`  ${BOLD}fbacc${RESET}`)
  }
}

// ── Main ──
console.log('')
console.log(`${BOLD}freebuff-account-manager${RESET} ${DIM}v${version}${RESET}`)

if (hasBun()) {
  console.log(`${GREEN}✓${RESET} ${DIM}Bun detectado.${RESET}`)
} else {
  installBun()
}

console.log('')
