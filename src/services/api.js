const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(endpoint, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })
  } catch {
    throw new Error(
      'Could not reach the Raksha One backend. Make sure the backend is running.'
    )
  }

  let payload = null

  try {
    payload = await response.json()
  } catch {
    throw new Error(
      'The backend returned an invalid response.'
    )
  }

  if (!response.ok) {
    throw new Error(
      payload?.message ||
        `Request failed with status ${response.status}.`
    )
  }

  return payload
}

export async function post(endpoint, data) {
  return request(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function get(endpoint) {
  return request(endpoint, {
    method: 'GET',
  })
}

export { API_BASE_URL }