import { TextAttributes } from '@opentui/core'
import type { SavedAccount } from '../utils/auth'
import { theme } from '../theme'

interface Props {
  accounts: SavedAccount[]
  onBack: () => void
}

export function AccountsListView({ accounts, onBack }: Props) {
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
