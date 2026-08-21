const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000'

async function predictWithML(input) {
  const response = await fetch(`${ML_SERVICE_URL}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw new Error(`ML service returned ${response.status}`)
  }

  const result = await response.json()

  if (!result.success) {
    throw new Error('ML prediction failed')
  }

  return result.data
}

module.exports = {
  predictWithML,
}