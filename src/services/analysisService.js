import { post } from './api'
import { analyzeOffline } from './offlineEngine'

/**
 * Sends an incident to the Raksha One backend
 * for risk analysis.
 *
 * If the backend is unavailable, automatically
 * falls back to the local offline risk engine.
 */
export async function analyzeIncident(input) {
  try {
    const payload = await post('/analysis', input)

    if (!payload?.success || !payload?.data) {
      throw new Error(
        payload?.message ||
          'The analysis server returned an invalid result.'
      )
    }

    return {
      ...payload.data,
      mode: 'online',
      source: 'backend',
      offline: false,
    }
  } catch (error) {
    console.warn(
      'Backend analysis unavailable. Switching to offline mode.',
      error
    )

    return analyzeOffline(input)
  }
}