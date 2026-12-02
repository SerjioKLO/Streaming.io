const API_BASE_URL = 'http://localhost:8080/api'

/**
 * Cliente HTTP para consumir la API REST de Streamio.
 */
export async function apiFetch(endpoint, { method = 'GET', body, token } = {}) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const headers = {}

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const options = { method, headers }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, options)
  const raw = await response.text()
  let data = {}

  if (raw) {
    try {
      data = JSON.parse(raw)
    } catch {
      data = { error: raw }
    }
  }

  if (!response.ok) {
    throw new Error(data.error || 'Error HTTP')
  }

  return data
}
