import { TextAttributes } from '@opentui/core'
import { formatSessionUnits } from '../menu'
import { theme } from '../theme'

interface QuotaEntry {
  label: string
  data: { recentCount: number; limit: number } | { blocked: true }
}

interface Props {
  quotaData: QuotaEntry[]
  loading: boolean
  onBack: () => void
}

export function QuotaView({ quotaData, loading, onBack }: Props) {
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
