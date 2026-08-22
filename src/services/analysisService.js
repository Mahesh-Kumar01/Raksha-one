import { post } from './api'

/**
 * Sends an incident to the Raksha One backend
 * for risk analysis.
 */
export async function analyzeIncident(input) {
  const payload = await post('/analysis', input)

  if (!payload?.success || !payload?.data) {
    throw new Error(
      payload?.message ||
        'The analysis server returned an invalid result.'
    )
  }

  return payload.data
}