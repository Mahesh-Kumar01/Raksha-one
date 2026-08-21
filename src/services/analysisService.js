const ANALYSIS_URL = 'http://localhost:5000/api/analysis'

/**
 * Application-level analysis entry point.
 * Sends the incident to the backend risk engine and returns the analysis payload.
 */
export async function analyzeIncident(input) {
  let response

  try {
    response = await fetch(ANALYSIS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    })
  } catch {
    throw new Error('Could not reach the analysis server. Make sure the backend is running on port 5000.')
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    throw new Error('The analysis server returned an invalid response.')
  }

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || `Analysis failed (${response.status}).`)
  }

  return payload.data
}
