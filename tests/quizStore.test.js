import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('@/services/api', () => ({
  fetchCategories: vi.fn(),
  fetchGameChallenge: vi.fn(),
  startGame: vi.fn(),
  submitAnswer: vi.fn(),
  submitScore: vi.fn(),
  fetchLeaderboard: vi.fn(),
}))

vi.mock('@/utils/pow', () => ({
  solvePowChallenge: vi.fn(),
}))

import {
  fetchGameChallenge,
  startGame,
  submitAnswer,
  submitScore,
} from '@/services/api'
import { solvePowChallenge } from '@/utils/pow'
import { useQuizStore } from '@/stores/quizStore'

describe('useQuizStore gameplay actions', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('runs challenge -> PoW -> startGame and populates session state', async () => {
    fetchGameChallenge.mockResolvedValueOnce({ challenge_token: 'tok', difficulty: 3 })
    solvePowChallenge.mockResolvedValueOnce({ powNonce: '123', attempts: 124, durationMs: 40 })
    startGame.mockResolvedValueOnce({
      session_id: 'sess-1',
      category: { slug: 'matematik', name: 'Matematik', color_hex: '#06B6D4' },
      total_questions: 20,
      question_nonce: 'nonce-1',
      question: { question_index: 1, text: '2 + 2?', options: { A: '3', B: '4', C: '5', D: '6' } },
      expires_in_ms: 5000,
    })

    const store = useQuizStore()
    await store.startCategoryGame('matematik')

    expect(solvePowChallenge).toHaveBeenCalledWith('tok', 3)
    expect(startGame).toHaveBeenCalledWith({
      categorySlug: 'matematik',
      powToken: 'tok',
      powNonce: '123',
    })
    expect(store.sessionId).toBe('sess-1')
    expect(store.questionNonce).toBe('nonce-1')
    expect(store.currentQuestion.text).toBe('2 + 2?')
  })

  it('keeps currentQuestion during reveal and advances on advanceToNextQuestion', async () => {
    const store = useQuizStore()
    store.sessionId = 'sess-1'
    store.questionNonce = 'nonce-1'
    store.currentQuestion = { question_index: 1, text: 'Q1', options: {} }

    submitAnswer.mockResolvedValueOnce({
      is_correct: true,
      timed_out: false,
      correct_option: 'B',
      earned_points: 180,
      total_score: 180,
      correct_count: 1,
      is_completed: false,
      is_suspicious: false,
      transition_delay_ms: 800,
      next_question_nonce: 'nonce-2',
      next_question: { question_index: 2, text: 'Q2', options: {} },
    })

    await store.answerCurrentQuestion('B')
    expect(store.currentQuestion.text).toBe('Q1')
    expect(store.totalScore).toBe(180)
    expect(store.lastAnswerResult.correct_option).toBe('B')

    const advanced = store.advanceToNextQuestion()
    expect(advanced).toBe(true)
    expect(store.currentQuestion.text).toBe('Q2')
    expect(store.questionNonce).toBe('nonce-2')
    expect(store.lastAnswerResult).toBeNull()
  })

  it('marks session completed on Q20 and submits final score', async () => {
    const store = useQuizStore()
    store.sessionId = 'sess-1'
    store.questionNonce = 'nonce-20'
    store.currentQuestion = { question_index: 20, text: 'Q20', options: {} }

    submitAnswer.mockResolvedValueOnce({
      is_correct: true,
      timed_out: false,
      correct_option: 'A',
      earned_points: 150,
      total_score: 3000,
      correct_count: 18,
      is_completed: true,
      is_suspicious: false,
      transition_delay_ms: 800,
      next_question_nonce: null,
      next_question: null,
    })

    await store.answerCurrentQuestion('A')
    expect(store.isCompleted).toBe(true)
    expect(store.advanceToNextQuestion()).toBe(false)

    submitScore.mockResolvedValueOnce({
      entry: { player_name: 'Efe', score: 3000 },
      global_rank: 1,
      category_rank: 1,
    })
    await store.submitFinalScore('Efe')
    expect(store.scoreSubmitted).toBe(true)
    expect(store.submittedResult.global_rank).toBe(1)
  })
})
