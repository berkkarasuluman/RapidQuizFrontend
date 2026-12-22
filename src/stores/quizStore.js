import { defineStore } from 'pinia'
import { fetchCategories, fetchLeaderboard } from '@/services/api'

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
    totalScore: 0,
    correctCount: 0,
    isCompleted: false,
    isSuspicious: false,
    lastAnswerResult: null,
    expiresInMs: 5000,
    scoreSubmitted: false,
    submittedResult: null,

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
      this.totalScore = 0
      this.correctCount = 0
      this.isCompleted = false
      this.isSuspicious = false
      this.lastAnswerResult = null
      this.expiresInMs = 5000
      this.scoreSubmitted = false
      this.submittedResult = null
    },
  },
})
