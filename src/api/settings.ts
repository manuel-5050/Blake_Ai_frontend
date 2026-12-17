import { http } from '../lib/http'
import { USE_MOCK } from '../lib/config'
import { withDelay } from '../lib/delay'
import type { GlobalSettings } from '../types/api'

export type SettingsPatch = Partial<
  Pick<
    GlobalSettings,
    'monthly_spending_limit_usd' | 'alert_on_failure' | 'alert_on_budget_pause' | 'alert_on_ready'
  >
>

// In mock mode the settings live in memory until the page is reloaded.
const mockState: GlobalSettings = {
  id: 1,
  monthly_spending_limit_usd: '20.00',
  gemini_model: 'gemini-3.5-flash-lite',
  active_gemini_model: 'openai/gpt-oss-120b',
  alert_on_failure: true,
  alert_on_budget_pause: true,
  alert_on_ready: false,
  current_month_spend_usd: '1.35',
  remaining_monthly_budget_usd: '18.65',
  configured_keys: {
    LLM_API_KEY: true,
    ELEVENLABS_API_KEY: true,
    PIXABAY_API_KEY: true,
    YOUTUBE_API_KEY: true,
    TELEGRAM_BOT_TOKEN: false,
  },
  updated_at: '2026-12-16T10:00:00Z',
}

export async function fetchSettings(): Promise<GlobalSettings> {
  if (USE_MOCK) return withDelay(mockState)
  const { data } = await http.get<GlobalSettings>('/settings/')
  return data
}

export async function updateSettings(patch: SettingsPatch): Promise<GlobalSettings> {
  if (USE_MOCK) {
    await withDelay(null, 400)
    Object.assign(mockState, patch)
    if (patch.monthly_spending_limit_usd !== undefined) {
      const left = Number(patch.monthly_spending_limit_usd) - Number(mockState.current_month_spend_usd)
      mockState.remaining_monthly_budget_usd = Math.max(0, left).toFixed(2)
    }
    return structuredClone(mockState)
  }
  const { data } = await http.patch<GlobalSettings>('/settings/', patch)
  return data
}
