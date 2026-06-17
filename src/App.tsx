import { useState, useEffect, useCallback, useMemo } from 'react'
import { useKeyboard } from '@opentui/react'
import { useTerminalBreakpoints } from './hooks/use-terminal-breakpoints'
import { TextAttributes } from '@opentui/core'
import figlet from 'figlet'
import { readCredentials, getSavedAccounts, extractAccount, restoreAccount, deleteAccount, clearCredentials, renameAccount } from './utils/auth'
import { fetchQuota } from './utils/api'
import type { SavedAccount } from './utils/auth'
import { theme } from './theme'

// ─── Types ──────────────────────────────────────────────────────
type View = 'main' | 'extract' | 'restore' | 'quota' | 'delete' | 'labelInput' | 'list' | 'logout' | 'renameSelect' | 'renameInput' | 'renameConfirm'

// ─── Helpers ────────────────────────────────────────────────────
function formatSessionUnits(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

// ─── Sub-components ─────────────────────────────────────────────

function SelectAccountsScreen({
  accounts,
  cursor,
  onAccountClick,
  title,
}: {
  accounts: SavedAccount[]
  cursor: number
  onAccountClick: (acc: SavedAccount) => void
  title: string
}) {
  return (
    <box flexDirection="column" padding={2}>
      <text attributes={TextAttributes.BOLD} fg={theme.foreground}>
        {title}
      </text>
      <box marginTop={1} flexDirection="column">
        {accounts.length === 0 ? (
          <text fg={theme.muted}>No hay cuentas guardadas</text>
        ) : (
          accounts.map((acc, i) => (
            <text
              key={acc.file}
              fg={i === cursor ? theme.primary : theme.foreground}
              attributes={i === cursor ? TextAttributes.BOLD : undefined}
              onMouseDown={() => onAccountClick(acc)}
            >
              {i === cursor ? '\u276F ' : '  '}
              {acc.name || acc.email}
            </text>
          ))
        )}
      </box>
      <text fg={theme.muted} marginTop={1}>
        {'\u2191\u2193'} navegar · Enter seleccionar · Esc volver
      </text>
    </box>
  )
}

function QuotaView({
  quotaData,
  loading,
  onBack,
}: {
  quotaData: { label: string; data: { recentCount: number; limit: number } | { blocked: true } }[]
  loading: boolean
  onBack: () => void
}) {
  if (loading) {
    return (
      <box flexDirection="column" padding={2}>
        <text fg={theme.muted}>Cargando quota de API...</text>
      </box>
    )
  }
  return (
    <box flexDirection="column" padding={2}>
      <text attributes={TextAttributes.BOLD} fg={theme.foreground}>
        Quota de API por modelo
      </text>
      <box marginTop={1} flexDirection="column">
        {quotaData.length === 0 ? (
          <text fg={theme.muted}>No se pudo obtener informacion de quota</text>
        ) : (
          quotaData.map((q, i) => (
            <text key={i} marginTop={i > 0 ? 1 : 0} fg={theme.foreground}>
              {'blocked' in q.data ? (
                <span fg={theme.error}>{q.label}: Bloqueado</span>
              ) : (
                <span>
                  {q.label}:{' '}
                  <span
                    fg={
                      q.data.recentCount >= q.data.limit
                        ? theme.error
                        : q.data.recentCount > q.data.limit * 0.8
                          ? theme.warning
                          : theme.success
                    }
                  >
                    {formatSessionUnits(q.data.recentCount)} de {q.data.limit} sesiones
                  </span>
                </span>
              )}
            </text>
          ))
        )}
      </box>
      <text onMouseDown={onBack} fg={theme.muted} marginTop={1}>
        Enter, Esc o click para volver
      </text>
    </box>
  )
}

function AccountsListView({
  accounts,
  onBack,
}: {
  accounts: SavedAccount[]
  onBack: () => void
}) {
  return (
    <box flexDirection="column" padding={2}>
      <text attributes={TextAttributes.BOLD} fg={theme.foreground}>
        Cuentas guardadas ({accounts.length})
      </text>
      <box marginTop={1} flexDirection="column">
        {accounts.length === 0 ? (
          <text fg={theme.muted}>No hay cuentas guardadas aun. Usa la opcion Extraer para guardar la sesion actual.</text>
        ) : (
          accounts.map((acc, i) => (
            <box key={acc.file} border marginTop={i > 0 ? 1 : 0}>
              <text fg={theme.foreground}>
                <span attributes={TextAttributes.BOLD}>{acc.name || 'Sin nombre'}</span>
                {'\n'}
                <span fg={theme.muted}>{acc.email}</span>
                {'\n'}
                <span fg={theme.muted}>Guardada: {acc.savedAt}</span>
              </text>
            </box>
          ))
        )}
      </box>
      <text onMouseDown={onBack} fg={theme.muted} marginTop={1}>
        Enter, Esc o click para volver
      </text>
    </box>
  )
}

// ─── Menu options ───────────────────────────────────────────────
const MENU_ITEMS = [
  { label: 'Extraer sesion actual', desc: 'Guarda la sesion activa de Freebuff con un nombre personalizado' },
  { label: 'Restaurar cuenta guardada', desc: 'Cambia a una cuenta previamente guardada' },
  { label: 'Ver cuentas guardadas', desc: 'Lista todas las cuentas que has guardado' },
  { label: 'Ver quota de API', desc: 'Muestra el uso de sesiones del dia por modelo' },
  { label: 'Renombrar cuenta guardada', desc: 'Cambia el nombre de una cuenta guardada' },
  { label: 'Cerrar sesion activa', desc: 'Limpia la sesion actual para iniciar sesion manualmente' },
  { label: 'Eliminar cuenta guardada', desc: 'Borra una cuenta guardada permanentemente' },
] as const

const MENU_ACTIONS: View[] = ['labelInput', 'restore', 'list', 'quota', 'renameSelect', 'logout', 'delete']

// ─── App ────────────────────────────────────────────────────────
// ─── Logo helper (genera ASCII art en tiempo real) ────────────
function generateLogo(text: string, font: string = 'ANSI Shadow'): string[] {
  try {
    const art = figlet.textSync(text, { font })
    return art.split('\n').filter(l => l.length > 0)
  } catch {
    return [`--- ${text} ---`]
  }
}

const FULL_LOGO = generateLogo('FB - SSwitcher')
const COMPACT_LOGO = generateLogo('FB - SSwitcher', 'Small')
const TEXT_LOGO = generateLogo('FB - SSwitcher', 'Standard')

export function App() {
  const [view, setView] = useState<View>('main')
  const [activeEmail, setActiveEmail] = useState<string | null>(null)
  const [savedCount, setSavedCount] = useState(0)
  const [accounts, setAccounts] = useState<SavedAccount[]>([])
  const [quotaData, setQuotaData] = useState<
    { label: string; data: { recentCount: number; limit: number } | { blocked: true } }[]
  >([])
  const [quotaLoading, setQuotaLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [menuCursor, setMenuCursor] = useState(0)
  const [inputText, setInputText] = useState('')
  const [selectCursor, setSelectCursor] = useState(0)
  const [renameTarget, setRenameTarget] = useState<SavedAccount | null>(null)
  const { isLarge, isMedium, isVerySmall, isNarrow } = useTerminalBreakpoints()

  // Filtrar opciones del menu segun estado
  const hiddenActions = useMemo(() => {
    const hidden = new Set<string>()
    if (!activeEmail) {
      hidden.add('labelInput')
      hidden.add('logout')
    }
    if (savedCount === 0) {
      hidden.add('restore')
      hidden.add('renameSelect')
      hidden.add('delete')
    }
    return hidden
  }, [activeEmail, savedCount])

  const visibleItems = useMemo(() =>
    MENU_ITEMS.filter((_, i) => !hiddenActions.has(MENU_ACTIONS[i])),
    [hiddenActions]
  )
  const visibleActions = useMemo(() =>
    MENU_ACTIONS.filter(a => !hiddenActions.has(a)),
    [hiddenActions]
  )

  const goMain = useCallback(() => {
    setView('main'); setStatusMsg(''); setInputText(''); setSelectCursor(0); setMenuCursor(0); setRenameTarget(null)
  }, [])
  const setViewAndClear = useCallback((v: View) => {
    setView(v); setStatusMsg(''); setInputText(''); setSelectCursor(0); setMenuCursor(0); setRenameTarget(null)
  }, [])

  const refresh = useCallback(() => {
    const creds = readCredentials()
    setActiveEmail(creds?.email ?? null)
    const saved = getSavedAccounts()
    setSavedCount(saved.length)
    setAccounts(saved)
  }, [])

  useEffect(() => { refresh() }, [refresh])

  // ── Quota fetch ──
  useEffect(() => {
    if (view !== 'quota') return
    setQuotaLoading(true)
    const creds = readCredentials()
    const tokens: string[] = []
    if (creds?.authToken) tokens.push(creds.authToken)
    accounts.forEach((a) => { if (a.authToken) tokens.push(a.authToken) })
    async function load() {
      const results: { label: string; data: any }[] = []
      for (const token of tokens) {
        const q = await fetchQuota(token)
        if (q) {
          for (const [model, info] of Object.entries(q)) {
            results.push({ label: model, data: info })
          }
        }
      }
      setQuotaData(results)
      setQuotaLoading(false)
    }
    load()
  }, [view, accounts])

  // ── Action handlers ──
  const doExtract = useCallback(
    (label: string) => {
      const result = extractAccount(label)
      setStatusMsg(result ? `Cuenta "${label}" guardada exitosamente` : 'Error: No hay ninguna sesion activa para guardar')
      refresh()
      goMain()
    },
    [refresh],
  )

  const doRestore = useCallback(
    (acc: SavedAccount) => {
      restoreAccount(acc)
      setStatusMsg(`Sesion restaurada: ${acc.name || acc.email}`)
      refresh()
      goMain()
    },
    [refresh],
  )

  const doDelete = useCallback(
    (acc: SavedAccount) => {
      deleteAccount(acc)
      setStatusMsg(`Cuenta eliminada: ${acc.name || acc.email}`)
      refresh()
      goMain()
    },
    [refresh],
  )

  const doLogout = useCallback(() => {
    clearCredentials()
    setStatusMsg('Sesion cerrada exitosamente. Ahora puedes iniciar sesion manualmente en Freebuff.')
    refresh()
    goMain()
  }, [refresh])

  const doRename = useCallback((newName: string) => {
    if (!renameTarget) return
    renameAccount(renameTarget, newName)
    setStatusMsg(`Cuenta renombrada a "${newName}"`)
    refresh()
    goMain()
  }, [renameTarget, refresh])

  // ── Single keyboard handler ──
  useKeyboard((key: { name: string }) => {
    // MAIN view
    if (view === 'main') {
      if (key.name === 'up') { setMenuCursor((c) => Math.max(0, c - 1)); return }
      if (key.name === 'down') { setMenuCursor((c) => Math.min(visibleItems.length - 1, c + 1)); return }
      if (key.name === 'enter' || key.name === 'return') {
        setViewAndClear(visibleActions[menuCursor])
        return
      }
      if (key.name === 'escape' || key.name === 'q') { process.exit(0); return }
      return
    }

    // RENAME SELECT view
    if (view === 'renameSelect') {
      if (key.name === 'enter' || key.name === 'return') {
        if (accounts.length === 0 || selectCursor >= accounts.length) return
        setRenameTarget(accounts[selectCursor])
        setViewAndClear('renameInput')
        return
      }
      if (key.name === 'escape') { goMain(); return }
      if (key.name === 'up') { setSelectCursor((c) => Math.max(0, c - 1)); return }
      if (key.name === 'down') { setSelectCursor((c) => Math.min(accounts.length - 1, c + 1)); return }
      return
    }

    // RENAME INPUT view - Enter va a confirmacion
    if (view === 'renameInput') {
      if (key.name === 'enter' || key.name === 'return') {
        if (inputText.trim()) setView('renameConfirm')
        return
      }
      if (key.name === 'escape') { goMain(); return }
      if (key.name === 'backspace') { setInputText((v) => v.slice(0, -1)); return }
      if (key.name && key.name.length === 1) { setInputText((v) => v + key.name); return }
      return
    }

    // RENAME CONFIRM view
    if (view === 'renameConfirm') {
      if (key.name === 'enter' || key.name === 'return') {
        doRename(inputText.trim())
        return
      }
      if (key.name === 'escape') { setView('renameInput'); return }
      return
    }

    // LABEL INPUT view
    if (view === 'labelInput') {
      if (key.name === 'enter' || key.name === 'return') {
        doExtract(inputText.trim() || 'sin-nombre')
        return
      }
      if (key.name === 'escape') { goMain(); return }
      if (key.name === 'backspace') { setInputText((v) => v.slice(0, -1)); return }
      if (key.name && key.name.length === 1) { setInputText((v) => v + key.name); return }
      return
    }

    // RESTORE / DELETE views
    if (view === 'restore' || view === 'delete') {
      if (key.name === 'enter' || key.name === 'return') {
        if (accounts.length === 0 || selectCursor >= accounts.length) return
        const acc = accounts[selectCursor]
        if (view === 'restore') doRestore(acc)
        else doDelete(acc)
        return
      }
      if (key.name === 'escape') { goMain(); return }
      if (key.name === 'up') { setSelectCursor((c) => Math.max(0, c - 1)); return }
      if (key.name === 'down') { setSelectCursor((c) => Math.min(accounts.length - 1, c + 1)); return }
      return
    }

    // QUOTA view
    if (view === 'quota') {
      if (key.name === 'enter' || key.name === 'return' || key.name === 'escape') { goMain(); return }
      return
    }

    // LIST view
    if (view === 'list') {
      if (key.name === 'enter' || key.name === 'return' || key.name === 'escape') { goMain(); return }
      return
    }

    // LOGOUT view - accion inmediata, solo confirmacion
    if (view === 'logout') {
      if (key.name === 'enter' || key.name === 'return') { doLogout(); return }
      if (key.name === 'escape' || key.name === 'q') { goMain(); return }
      return
    }
  })

  // ── Render views ──

  if (view === 'labelInput') {
    return (
      <box flexDirection="column" padding={2}>
        <text attributes={TextAttributes.BOLD} fg={theme.foreground}>
          Extraer sesion actual
        </text>
        <text fg={theme.muted} marginTop={1}>
          Escribe un nombre para identificar esta cuenta y presiona Enter para guardarla.
        </text>
        <box marginTop={1} border>
          <text fg={theme.primary}>{inputText || 'Escribe el nombre aqui...'}</text>
        </box>
        <text fg={theme.muted} marginTop={1}>
          Enter para guardar · Esc para cancelar
        </text>
      </box>
    )
  }

  if (view === 'restore') {
    return (
      <SelectAccountsScreen
        accounts={accounts}
        cursor={selectCursor}
        onAccountClick={doRestore}
        title="Selecciona una cuenta para restaurar:"
      />
    )
  }

  if (view === 'delete') {
    return (
      <SelectAccountsScreen
        accounts={accounts}
        cursor={selectCursor}
        onAccountClick={doDelete}
        title="Selecciona una cuenta para eliminar:"
      />
    )
  }

  if (view === 'list') {
    return <AccountsListView accounts={accounts} onBack={goMain} />
  }

  if (view === 'quota') {
    return <QuotaView quotaData={quotaData} loading={quotaLoading} onBack={goMain} />
  }

  if (view === 'renameSelect') {
    return (
      <SelectAccountsScreen
        accounts={accounts}
        cursor={selectCursor}
        onAccountClick={(acc) => { setRenameTarget(acc); setViewAndClear('renameInput') }}
        title="Selecciona una cuenta para renombrar:"
      />
    )
  }

  if (view === 'renameInput') {
    return (
      <box flexDirection="column" padding={2}>
        <text attributes={TextAttributes.BOLD} fg={theme.foreground}>
          Renombrar cuenta: {renameTarget?.name || renameTarget?.email}
        </text>
        <text fg={theme.muted} marginTop={1}>
          Escribe el nuevo nombre y presiona Enter.
        </text>
        <box marginTop={1} border>
          <text fg={theme.primary}>{inputText || 'Nuevo nombre...'}</text>
        </box>
        <text fg={theme.muted} marginTop={1}>
          Enter para continuar · Esc para cancelar
        </text>
      </box>
    )
  }

  if (view === 'renameConfirm') {
    return (
      <box flexDirection="column" padding={2}>
        <text attributes={TextAttributes.BOLD} fg={theme.foreground}>
          {'\u270F'} Renombrar cuenta
        </text>
        <text fg={theme.muted} marginTop={1}>
          Nombre actual: <span fg={theme.foreground}>{renameTarget?.name || renameTarget?.email}</span>
        </text>
        <text fg={theme.muted}>
          Nuevo nombre: <span fg={theme.primary}>{inputText}</span>
        </text>
        <text fg={theme.warning} marginTop={1}>
          {'\u2192'} Enter para confirmar
        </text>
        <text fg={theme.muted}>
          {'\u2190'} Esc para volver atras
        </text>
      </box>
    )
  }

  if (view === 'logout') {
    return (
      <box flexDirection="column" padding={2}>
        <text attributes={TextAttributes.BOLD} fg={theme.foreground}>
          {'\u26A0'} Cerrar sesion activa
        </text>
        <text fg={theme.muted} marginTop={1}>
          Se eliminara la sesion actual de Freebuff de la aplicacion.
        </text>
        <text fg={theme.muted}>
          Podras iniciar sesion manualmente para extraer una nueva cuenta.
        </text>
        <text fg={theme.warning} marginTop={1}>
          {'\u2192'} Presiona Enter para confirmar
        </text>
        <text fg={theme.muted}>
          {'\u2190'} Esc para cancelar
        </text>
      </box>
    )
  }

  // ── Main View ──
  return (
    <box flexDirection="column">
      {/* Logo banner - responsive segun terminal */}
      {!isVerySmall && (
        <box flexDirection="column" paddingLeft={2} paddingRight={2} style={{ alignItems: 'center' }}>
          {(isLarge ? FULL_LOGO : isMedium ? COMPACT_LOGO : TEXT_LOGO).map((line, i) => (
            <text key={i} wrapMode="none" fg={theme.primary}>
              {line}
            </text>
          ))}
          {isLarge && (
            <text fg={theme.muted} marginTop={1}>
              Gestiona multiples cuentas de Freebuff desde tu terminal
            </text>
          )}
        </box>
      )}

      {/* Session status */}
      <box border padding={1} marginLeft={2} marginRight={2} marginBottom={1}>
        {activeEmail ? (
          <text fg={theme.success}>
            {'\u25CF'} Sesion activa: {activeEmail}
          </text>
        ) : (
          <text fg={theme.warning}>{'\u25CB'} Sin sesion activa</text>
        )}
        <text fg={theme.muted} marginTop={1}>
          {savedCount} cuenta(s) guardada(s) en total
        </text>
      </box>

      {/* Status message */}
      {statusMsg ? (
        <text fg={theme.primary} paddingLeft={2} marginBottom={1}>
          {'\u2713'} {statusMsg}
        </text>
      ) : null}

      {/* Menu items with cursor */}
      <box flexDirection="column" paddingLeft={2} paddingRight={2}>
        <text attributes={TextAttributes.BOLD} fg={theme.foreground} marginBottom={1}>
          Menu de opciones:
        </text>

        {visibleItems.map((item, i) => (
          <box key={i} flexDirection="column" marginTop={i > 0 ? 1 : 0}>
            <text
              onMouseDown={() => { setViewAndClear(visibleActions[i]) }}
              fg={i === menuCursor ? theme.primary : theme.foreground}
              attributes={i === menuCursor ? TextAttributes.BOLD : undefined}
            >
              {i === menuCursor ? '\u276F ' : '  '}
              {item.label}
            </text>
            {i === menuCursor && !isNarrow ? (
              <text fg={theme.muted} paddingLeft={3}>
                {item.desc}
              </text>
            ) : null}
          </box>
        ))}
      </box>

      {/* Footer */}
      <text fg={theme.muted} paddingLeft={2} marginTop={isVerySmall ? 0 : 1}>
        {'\u2191\u2193'} Navegar · Enter seleccionar · Esc/q Salir
      </text>
    </box>
  )
}
