import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ApiError,
  fetchCategories,
  fetchLeaderboard,
  startGame,
  submitAnswer,
  submitScore,
} from '../src/services/api.js'

function mockJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

describe('API service layer', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetches categories and sends X-Client-Fingerprint header', async () => {
    fetch.mockResolvedValueOnce(
      mockJsonResponse({
        success: true,
        data: { categories: [{ slug: 'matematik', name: 'Matematik' }] },
        error: null,
      }),
    )

    const data = await fetchCategories()
    expect(data.categories).toHaveLength(1)
    expect(fetch).toHaveBeenCalledTimes(1)

    const [url, options] = fetch.mock.calls[0]
    expect(url).toMatch(/\/categories\/$/)
    expect(options.headers['X-Client-Fingerprint']).toBeTruthy()
  })

  it('posts startGame, submitAnswer, submitScore payloads properly', async () => {
    fetch.mockResolvedValueOnce(
      mockJsonResponse({ success: true, data: { session_id: 's1' }, error: null }, 201),
    )
    await startGame({ categorySlug: 'matematik', powToken: 'tok', powNonce: '42' })
    expect(fetch.mock.calls[0][0]).toMatch(/\/games\/start\/$/)
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      category_slug: 'matematik',
      pow_token: 'tok',
      pow_nonce: '42',
    })

    fetch.mockResolvedValueOnce(
      mockJsonResponse({ success: true, data: { is_correct: true }, error: null }),
    )
    await submitAnswer({ sessionId: 's1', selectedOption: 'B', questionNonce: 'n1' })
    expect(fetch.mock.calls[1][0]).toMatch(/\/games\/s1\/answer\/$/)
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      selected_option: 'B',
      question_nonce: 'n1',
    })

    fetch.mockResolvedValueOnce(
      mockJsonResponse({ success: true, data: { global_rank: 1 }, error: null }, 201),
    )
    await submitScore({ sessionId: 's1', playerName: 'Efe' })
    expect(fetch.mock.calls[2][0]).toMatch(/\/games\/s1\/submit-score\/$/)
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({
      player_name: 'Efe',
    })
  })

  it('builds leaderboard URL with optional category query', async () => {
    fetch.mockResolvedValueOnce(
      mockJsonResponse({ success: true, data: { scope: 'global', entries: [] }, error: null }),
    )
    await fetchLeaderboard()
    expect(fetch.mock.calls[0][0]).toMatch(/\/leaderboard\/$/)

    fetch.mockResolvedValueOnce(
      mockJsonResponse({ success: true, data: { scope: 'ulkeler', entries: [] }, error: null }),
    )
    await fetchLeaderboard('ulkeler')
    expect(fetch.mock.calls[1][0]).toMatch(/\/leaderboard\/\?category=ulkeler$/)
  })

  it('throws ApiError with code and status on envelope error', async () => {
    fetch.mockResolvedValueOnce(
      mockJsonResponse(
        {
          success: false,
          data: null,
          error: { code: 'NAME_ALREADY_TAKEN', message: 'Bu takma ad daha önce kullanılmış.' },
        },
        409,
      ),
    )

    await expect(submitScore({ sessionId: 's1', playerName: 'Efe' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 409,
      code: 'NAME_ALREADY_TAKEN',
    })
    expect(ApiError).toBeDefined()
  })
})
