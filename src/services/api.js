import { getClientFingerprint } from '@/utils/fingerprint'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN_ERROR', details = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function request(path, { method = 'GET', body = undefined } = {}) {
  const headers = {
    Accept: 'application/json',
    'X-Client-Fingerprint': getClientFingerprint(),
  }

  const fetchOptions = {
    method,
    headers,
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    fetchOptions.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, fetchOptions)
  } catch {
    throw new ApiError('Sunucuya bağlanılamadı. Lütfen bağlantınızı kontrol edin.', {
      status: 0,
      code: 'NETWORK_ERROR',
    })
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    throw new ApiError('Sunucudan geçersiz yanıt alındı.', {
      status: response.status,
      code: 'INVALID_RESPONSE',
    })
  }

  if (!response.ok || !payload?.success) {
    const err = payload?.error || {}
    throw new ApiError(err.message || 'Bir hata oluştu.', {
      status: response.status,
      code: err.code || 'REQUEST_FAILED',
      details: err.details ?? null,
    })
  }

  return payload.data
}

export function checkHealth() {
  return request('/health/')
}

export function fetchCategories() {
  return request('/categories/')
}

export function fetchGameChallenge() {
  return request('/games/challenge/')
}

export function startGame({ categorySlug, powToken, powNonce }) {
  return request('/games/start/', {
    method: 'POST',
    body: {
      category_slug: categorySlug,
      pow_token: powToken,
      pow_nonce: powNonce,
    },
  })
}

export function submitAnswer({ sessionId, selectedOption, questionNonce }) {
  return request(`/games/${sessionId}/answer/`, {
    method: 'POST',
    body: {
      selected_option: selectedOption,
      question_nonce: questionNonce,
    },
  })
}

export function submitScore({ sessionId, playerName }) {
  return request(`/games/${sessionId}/submit-score/`, {
    method: 'POST',
    body: {
      player_name: playerName,
    },
  })
}

export function fetchLeaderboard(categorySlug = '') {
  const query = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : ''
  return request(`/leaderboard/${query}`)
}
