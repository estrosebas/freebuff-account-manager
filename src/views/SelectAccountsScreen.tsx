import type { SavedAccount } from '../utils/auth'
import { TextAttributes } from '@opentui/core'
import { theme } from '../theme'

interface Props {
  accounts: SavedAccount[]
  cursor: number
  onAccountClick: (acc: SavedAccount) => void
  title: string
}

export function SelectAccountsScreen({ accounts, cursor, onAccountClick, title }: Props) {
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
