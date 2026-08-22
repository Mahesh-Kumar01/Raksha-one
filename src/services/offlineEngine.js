import { analyzeRisk } from './riskEngine'

/**
 * Offline disaster risk analysis.
 *
 * Runs completely inside the browser.
 * Does not require the Node.js backend or Python ML service.
 */
export function analyzeOffline(input) {
  const result = analyzeRisk(input)

  return {
    ...result,
    mode: 'offline',
    source: 'local-rule-engine',
    offline: true,
    analyzedAt: new Date().toISOString(),
  }
}
