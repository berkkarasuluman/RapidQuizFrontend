import { defineStore } from 'pinia'
import {
  fetchCategories,
  fetchGameChallenge,
  fetchLeaderboard,
  startGame,
  submitAnswer,
  submitScore,
} from '@/services/api'
import { solvePowChallenge } from '@/utils/pow'

export const useQuizStore = defineStore('quiz', {
  state: () => ({
    categories: [],
    categoriesLoading: false,
    categoriesError: null,

    sessionId: null,
    category: null,
    totalQuestions: 20,
    currentQuestion: null,
    questionNonce: null,
    pendingNextQuestion: null,
    pendingNextNonce: null,
    transitionDelayMs: 800,
    totalScore: 0,
    correctCount: 0,
    isCompleted: false,
    isSuspicious: false,
    lastAnswerResult: null,
    expiresInMs: 5000,
    scoreSubmitted: false,
    submittedResult: null,

    startingGame: false,
    submittingAnswer: false,
    submittingScore: false,
    gameError: null,

    leaderboardScope: 'global',
    leaderboardEntries: [],
    leaderboardLoading: false,
    leaderboardError: null,
  }),

  actions: {
    async loadCategories({ force = false } = {}) {
      if (this.categories.length > 0 && !force) {
        return this.categories
      }
      this.categoriesLoading = true
      this.categoriesError = null
      try {
        const data = await fetchCategories()
        this.categories = data.categories || []
        return this.categories
      } catch (err) {
        this.categoriesError = err.message || 'Kategoriler yüklenemedi.'
        throw err
      } finally {
        this.categoriesLoading = false
      }
    },

    async startCategoryGame(categorySlug) {
      this.resetGame()
      this.startingGame = true
      this.gameError = null
      try {
        const challenge = await fetchGameChallenge()
        const { powNonce } = await solvePowChallenge(
          challenge.challenge_token,
          challenge.difficulty ?? 3,
        )
        const data = await startGame({
          categorySlug,
          powToken: challenge.challenge_token,
          powNonce,
        })
        this.sessionId = data.session_id
        this.category = data.category
        this.totalQuestions = data.total_questions || 20
        this.currentQuestion = data.question
        this.questionNonce = data.question_nonce
        this.expiresInMs = data.expires_in_ms || 5000
        this.totalScore = 0
        this.correctCount = 0
        this.isCompleted = false
        this.isSuspicious = false
        return data
      } catch (err) {
        this.gameError = err.message || 'Oyun başlatılamadı.'
        throw err
      } finally {
        this.startingGame = false
      }
    },

    async answerCurrentQuestion(selectedOption) {
      if (!this.sessionId || !this.questionNonce) {
        throw new Error('Aktif oyun oturumu bulunamadı.')
      }
      this.submittingAnswer = true
      this.gameError = null
      try {
        const data = await submitAnswer({
          sessionId: this.sessionId,
          selectedOption,
          questionNonce: this.questionNonce,
        })
        this.totalScore = data.total_score
        this.correctCount = data.correct_count
        this.isCompleted = Boolean(data.is_completed)
        this.isSuspicious = Boolean(data.is_suspicious)
        this.transitionDelayMs = data.transition_delay_ms ?? 800
        this.pendingNextQuestion = data.next_question ?? null
        this.pendingNextNonce = data.next_question_nonce ?? null
        this.lastAnswerResult = {
          ...data,
          selected_option: selectedOption,
        }
        return data
      } catch (err) {
        this.gameError = err.message || 'Cevap gönderilemedi.'
        throw err
      } finally {
        this.submittingAnswer = false
      }
    },

    advanceToNextQuestion() {
      if (this.isCompleted || !this.pendingNextQuestion || !this.pendingNextNonce) {
        this.lastAnswerResult = null
        return false
      }
      this.currentQuestion = this.pendingNextQuestion
      this.questionNonce = this.pendingNextNonce
      this.pendingNextQuestion = null
      this.pendingNextNonce = null
      this.lastAnswerResult = null
      return true
    },

    async submitFinalScore(playerName) {
      if (!this.sessionId) {
        throw new Error('Kaydedilecek oyun oturumu bulunamadı.')
      }
      this.submittingScore = true
      try {
        const data = await submitScore({
          sessionId: this.sessionId,
          playerName,
        })
        this.scoreSubmitted = true
        this.submittedResult = data
        return data
      } finally {
        this.submittingScore = false
      }
    },

    async loadLeaderboard(categorySlug = '') {
      this.leaderboardLoading = true
      this.leaderboardError = null
      try {
        const data = await fetchLeaderboard(categorySlug)
        this.leaderboardScope = data.scope || 'global'
        this.leaderboardEntries = data.entries || []
        return data
      } catch (err) {
        this.leaderboardError = err.message || 'Skorboard yüklenemedi.'
        throw err
      } finally {
        this.leaderboardLoading = false
      }
    },

    resetGame() {
      this.sessionId = null
      this.category = null
      this.totalQuestions = 20
      this.currentQuestion = null
      this.questionNonce = null
      this.pendingNextQuestion = null
      this.pendingNextNonce = null
      this.transitionDelayMs = 800
      this.totalScore = 0
      this.correctCount = 0
      this.isCompleted = false
      this.isSuspicious = false
      this.lastAnswerResult = null
      this.expiresInMs = 5000
      this.scoreSubmitted = false
      this.submittedResult = null
      this.startingGame = false
      this.submittingAnswer = false
      this.submittingScore = false
      this.gameError = null
    },
  },
})
