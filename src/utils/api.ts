import { request as httpsRequest } from 'https'

const API_BASE = 'https://codebuff.com/api/v1/freebuff/session'

export interface QuotaInfo {
  recentCount: number
  limit: number
}

export interface QuotaResult {
  [model: string]: QuotaInfo | { blocked: true }
}

export function fetchQuota(authToken: string): Promise<QuotaResult | null> {
  return new Promise((resolve) => {
    if (!authToken) { resolve(null); return }
    const url = new URL(API_BASE)
    const req = httpsRequest({
      hostname: url.hostname,
      path: url.pathname,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'User-Agent': 'freebuff-account-manager/1.0',
        'Accept': 'application/json',
      },
      timeout: 8000,
    }, (res) => {
      let data = ''
      res.on('data', (chunk) => data += chunk)
      res.on('end', () => {
        try {
          if (res.statusCode === 200) {
            const d = JSON.parse(data)
            const rlm = d.rateLimitsByModel ?? d.session?.rateLimitsByModel
            if (rlm) {
              const result: QuotaResult = {}
              for (const [m, v] of Object.entries(rlm)) {
                const info = v as any
                if (info && typeof info === 'object') {
                  result[m] = { recentCount: info.recentCount ?? 0, limit: info.limit ?? 5 }
                }
              }
              resolve(Object.keys(result).length > 0 ? result : null)
              return
            }
            const rl = d.rateLimit
            if (rl) {
              resolve({ [rl.model ?? 'default']: { recentCount: rl.recentCount ?? 0, limit: rl.limit ?? 5 } })
              return
            }
            resolve(null)
          } else if (res.statusCode === 403) {
            resolve({ blocked: { blocked: true } })
          } else {
            resolve(null)
          }
        } catch { resolve(null) }
      })
    })
    req.on('error', () => resolve(null))
    req.on('timeout', () => { req.destroy(); resolve(null) })
    req.end()
  })
}
