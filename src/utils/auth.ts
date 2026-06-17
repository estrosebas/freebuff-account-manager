
import { unlinkSync, readFileSync, existsSync, writeFileSync, mkdirSync } from 'fs'
import { homedir } from 'os'
import { join } from 'path'

const CONFIG_DIR = join(homedir(), '.config', 'manicode')
const CREDENTIALS_PATH = join(CONFIG_DIR, 'credentials.json')
const ACCOUNTS_DIR = join(CONFIG_DIR, 'accounts')
const INDEX_PATH = join(ACCOUNTS_DIR, '_index.json')

export interface Credentials {
  id?: string
  name?: string
  email?: string
  authToken?: string
  fingerprintId?: string
  fingerprintHash?: string
}

export interface SavedAccount {
  file: string
  name: string
  email: string
  savedAt: string
  authToken: string
}

export function readCredentials(): Credentials | null {
  try {
    if (!existsSync(CREDENTIALS_PATH)) return null
    const raw = readFileSync(CREDENTIALS_PATH, 'utf-8')
    const data = JSON.parse(raw)
    return data.default ?? data
  } catch { return null }
}

export function writeCredentials(creds: Credentials): void {
  mkdirSync(CONFIG_DIR, { recursive: true })
  const data = {
    default: {
      id: creds.id ?? '',
      name: creds.name ?? '',
      email: creds.email ?? '',
      authToken: creds.authToken ?? '',
      fingerprintId: creds.fingerprintId ?? '',
      fingerprintHash: creds.fingerprintHash ?? '',
    },
  }
  writeFileSync(CREDENTIALS_PATH, JSON.stringify(data, null, 2), 'utf-8')
}

export function getSavedAccounts(): SavedAccount[] {
  try {
    mkdirSync(ACCOUNTS_DIR, { recursive: true })
    if (!existsSync(INDEX_PATH)) return []
    const idx = JSON.parse(readFileSync(INDEX_PATH, 'utf-8'))
    const accounts: SavedAccount[] = []
    for (const entry of (idx.accounts ?? [])) {
      const fp = join(ACCOUNTS_DIR, entry.file)
      if (!existsSync(fp)) continue
      const data = JSON.parse(readFileSync(fp, 'utf-8'))
      accounts.push({
        file: entry.file,
        name: data.name ?? '?',
        email: data.email ?? '?',
        savedAt: data.savedAt ?? '?',
        authToken: data.authToken ?? '',
      })
    }
    return accounts
  } catch { return [] }
}

export function extractAccount(label: string): Credentials | null {
  const creds = readCredentials()
  if (!creds) return null
  const now = new Date().toISOString().replace(/[:.]/g, '-')
  const safeEmail = (creds.email ?? 'unknown').replace('@', '_at_')
  const fn = `${safeEmail}_${now}.json`
  const data = { ...creds, savedAt: new Date().toISOString(), label }
  mkdirSync(ACCOUNTS_DIR, { recursive: true })
  writeFileSync(join(ACCOUNTS_DIR, fn), JSON.stringify(data, null, 2), 'utf-8')
  // Update index
  const idx = existsSync(INDEX_PATH)
    ? JSON.parse(readFileSync(INDEX_PATH, 'utf-8'))
    : { accounts: [] }
  idx.accounts.unshift({ file: fn, savedAt: data.savedAt })
  writeFileSync(INDEX_PATH, JSON.stringify(idx, null, 2), 'utf-8')
  return creds
}

export function restoreAccount(account: SavedAccount): boolean {
  try {
    const fp = join(ACCOUNTS_DIR, account.file)
    const data = JSON.parse(readFileSync(fp, 'utf-8'))
    writeCredentials(data)
    return true
  } catch { return false }
}

export function clearCredentials(): void {
  try {
    if (existsSync(CREDENTIALS_PATH)) {
      unlinkSync(CREDENTIALS_PATH)
    }
  } catch {}
}

export function renameAccount(account: SavedAccount, newName: string): boolean {
  try {
    const fp = join(ACCOUNTS_DIR, account.file)
    const data = JSON.parse(readFileSync(fp, 'utf-8'))
    data.name = newName
    writeFileSync(fp, JSON.stringify(data, null, 2), 'utf-8')
    return true
  } catch { return false }
}

export function deleteAccount(account: SavedAccount): boolean {
  try {
    const fp = join(ACCOUNTS_DIR, account.file)
    if (existsSync(fp)) { try { unlinkSync(fp) } catch {} }
    const idx = JSON.parse(readFileSync(INDEX_PATH, 'utf-8'))
    idx.accounts = idx.accounts.filter((e: any) => e.file !== account.file)
    writeFileSync(INDEX_PATH, JSON.stringify(idx, null, 2), 'utf-8')
    return true
  } catch { return false }
}

