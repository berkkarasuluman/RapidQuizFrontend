<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Home,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-vue-next'

import { useQuizStore } from '@/stores/quizStore'
import BaseButton from '@/components/BaseButton.vue'
import TimerBar from '@/components/TimerBar.vue'

const props = defineProps({
  categorySlug: {
    type: String,
    required: true,
  },
})

const router = useRouter()
const quizStore = useQuizStore()

const OPTION_KEYS = ['A', 'B', 'C', 'D']
const KEY_MAP = {
  a: 'A',
  b: 'B',
  c: 'C',
  d: 'D',
  1: 'A',
  2: 'B',
  3: 'C',
  4: 'D',
}

const remainingMs = ref(5000)
const isLocked = ref(false)
const chosenOption = ref(null)
const localError = ref('')

let rafId = null
let transitionTimer = null
let questionStartPerf = 0
let activeRunId = 0

const categoryColor = computed(() => quizStore.category?.color_hex || '#6366F1')
const currentQuestion = computed(() => quizStore.currentQuestion)
const questionIndex = computed(() => currentQuestion.value?.question_index || 1)
const progressPercent = computed(() => {
  const total = quizStore.totalQuestions || 20
  return Math.min(100, Math.round((questionIndex.value / total) * 100))
})
const feedback = computed(() => quizStore.lastAnswerResult)

function stopTimer() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function clearTransitionTimer() {
  if (transitionTimer !== null) {
    clearTimeout(transitionTimer)
    transitionTimer = null
  }
}

function startTimer(runId) {
  stopTimer()
  const totalMs = quizStore.expiresInMs || 5000
  remainingMs.value = totalMs
  questionStartPerf = performance.now()

  const tick = () => {
    if (runId !== activeRunId || isLocked.value) {
      stopTimer()
      return
    }
    const elapsed = performance.now() - questionStartPerf
    const left = Math.max(0, totalMs - elapsed)
    remainingMs.value = left

    if (left <= 0) {
      stopTimer()
      handleSubmit(null)
      return
    }
    rafId = requestAnimationFrame(tick)
  }

  rafId = requestAnimationFrame(tick)
}

async function initGame() {
  const runId = ++activeRunId
  stopTimer()
  clearTransitionTimer()
  localError.value = ''
  chosenOption.value = null
  isLocked.value = true

  try {
    await quizStore.startCategoryGame(props.categorySlug)
    if (runId !== activeRunId) return
    isLocked.value = false
    startTimer(runId)
  } catch (err) {
    if (runId !== activeRunId) return
    localError.value = err?.message || 'Oyun başlatılamadı.'
  }
}

async function handleSubmit(option) {
  if (isLocked.value || !quizStore.sessionId || !quizStore.currentQuestion) {
    return
  }

  const runId = activeRunId
  isLocked.value = true
  chosenOption.value = option
  stopTimer()
  localError.value = ''

  try {
    const result = await quizStore.answerCurrentQuestion(option)
    if (runId !== activeRunId) return

    const delayMs = result.transition_delay_ms ?? quizStore.transitionDelayMs ?? 800
    transitionTimer = setTimeout(() => {
      if (runId !== activeRunId) return
      if (quizStore.isCompleted) {
        router.replace({ name: 'result' })
        return
      }
      const advanced = quizStore.advanceToNextQuestion()
      if (advanced) {
        chosenOption.value = null
        isLocked.value = false
        startTimer(runId)
      } else {
        router.replace({ name: 'result' })
      }
    }, delayMs)
  } catch (err) {
    if (runId !== activeRunId) return
    localError.value = err?.message || 'Cevap gönderilirken bir hata oluştu.'
  }
}

function getOptionClasses(key) {
  if (!feedback.value) {
    if (isLocked.value && chosenOption.value === key) {
      return 'border-indigo-500 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-200'
    }
    return 'border-slate-200 bg-white text-slate-900 hover:border-indigo-300 hover:bg-indigo-50/40 hover:-translate-y-0.5 hover:shadow-md'
  }

  const isCorrectKey = feedback.value.correct_option === key
  const isPickedWrong = feedback.value.selected_option === key && !feedback.value.is_correct

  if (isCorrectKey) {
    return 'border-[#22C55E] bg-emerald-50 text-emerald-950 ring-2 ring-[#22C55E]/30 shadow-md shadow-emerald-500/10'
  }
  if (isPickedWrong) {
    return 'border-[#EF4444] bg-red-50 text-red-950 ring-2 ring-[#EF4444]/30 animate-shake'
  }
  return 'border-slate-200/70 bg-slate-50/70 text-slate-400 opacity-70'
}

function getBadgeClasses(key) {
  if (!feedback.value) {
    if (isLocked.value && chosenOption.value === key) {
      return 'bg-indigo-600 text-white'
    }
    return 'bg-slate-100 text-slate-700 group-hover:bg-indigo-100 group-hover:text-indigo-700'
  }
  if (feedback.value.correct_option === key) {
    return 'bg-[#22C55E] text-white'
  }
  if (feedback.value.selected_option === key && !feedback.value.is_correct) {
    return 'bg-[#EF4444] text-white'
  }
  return 'bg-slate-200/80 text-slate-400'
}

function handleKeydown(event) {
  if (isLocked.value || !currentQuestion.value || event.repeat) return
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const mapped = KEY_MAP[event.key?.toLowerCase()]
  if (mapped) {
    event.preventDefault()
    handleSubmit(mapped)
  }
}

watch(
  () => props.categorySlug,
  () => {
    initGame()
  },
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  initGame()
})

onUnmounted(() => {
  activeRunId += 1
  stopTimer()
  clearTransitionTimer()
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
    <!-- Loading state while PoW + start request run -->
    <div
      v-if="quizStore.startingGame"
      class="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm"
    >
      <div
        class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"
      >
        <span class="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
      <h2 class="mt-5 font-display text-2xl font-extrabold text-slate-900">
        Oyun Hazırlanıyor...
      </h2>
      <p class="mt-2 text-sm text-slate-500">
        Rastgele 20 soru seçiliyor ve güvenlik doğrulaması yapılıyor.
      </p>
    </div>

    <!-- Error state -->
    <div
      v-else-if="localError && !currentQuestion"
      class="mx-auto max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm"
    >
      <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
        <AlertCircle class="h-7 w-7" />
      </div>
      <h2 class="mt-4 font-display text-xl font-bold text-slate-900">
        Oyun Başlatılamadı
      </h2>
      <p class="mt-2 text-sm text-slate-600">
        {{ localError }}
      </p>
      <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
        <BaseButton variant="primary" @click="initGame">
          <RotateCcw class="h-4 w-4" />
          Tekrar Dene
        </BaseButton>
        <RouterLink to="/">
          <BaseButton variant="secondary">
            <Home class="h-4 w-4" />
            Ana Sayfa
          </BaseButton>
        </RouterLink>
      </div>
    </div>

    <!-- Active game screen -->
    <div v-else-if="currentQuestion" class="space-y-5">
      <!-- Top info bar: Category, Question Progress, Score -->
      <div class="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <span
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-white shadow-sm"
            :style="{ backgroundColor: categoryColor }"
          >
            <Sparkles class="h-3.5 w-3.5" />
            {{ quizStore.category?.name }}
          </span>

          <span class="font-display text-sm font-extrabold text-slate-700">
            Soru <span class="text-slate-900">{{ questionIndex }}</span> / {{ quizStore.totalQuestions }}
          </span>

          <div class="relative flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-1.5">
            <Zap class="h-4 w-4 text-amber-500" />
            <span class="font-display tabular-nums text-base font-extrabold text-slate-900">
              {{ quizStore.totalScore.toLocaleString('tr-TR') }}
            </span>
            <span
              v-if="feedback && feedback.earned_points > 0"
              class="animate-pop-in absolute -right-1 -top-5 rounded-full bg-[#22C55E] px-2 py-0.5 text-xs font-extrabold text-white shadow-sm"
            >
              +{{ feedback.earned_points }}
            </span>
          </div>
        </div>

        <div class="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            class="h-full rounded-full transition-all duration-300"
            :style="{
              width: `${progressPercent}%`,
              backgroundColor: categoryColor,
            }"
          />
        </div>

        <div class="mt-4">
          <TimerBar
            :remaining-ms="remainingMs"
            :total-ms="quizStore.expiresInMs"
            :accent-color="categoryColor"
          />
        </div>
      </div>

      <!-- Inline error if answer request failed -->
      <div
        v-if="localError"
        class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
      >
        <span>{{ localError }}</span>
        <BaseButton size="sm" variant="secondary" @click="initGame">
          Yeniden Başlat
        </BaseButton>
      </div>

      <!-- Question card -->
      <div class="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-md shadow-slate-200/50 sm:p-8">
        <h2
          class="font-display text-center text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl"
        >
          {{ currentQuestion.text }}
        </h2>

        <!-- Feedback pill during 800ms reveal -->
        <div class="mt-4 flex min-h-8 items-center justify-center">
          <div
            v-if="feedback && feedback.is_correct"
            class="animate-pop-in inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1 text-sm font-bold text-emerald-700"
          >
            <CheckCircle2 class="h-4 w-4" />
            Doğru! +{{ feedback.earned_points }} puan
          </div>
          <div
            v-else-if="feedback && feedback.timed_out"
            class="animate-pop-in inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-4 py-1 text-sm font-bold text-orange-700"
          >
            <Clock class="h-4 w-4" />
            Süre Doldu!
          </div>
          <div
            v-else-if="feedback && !feedback.is_correct"
            class="animate-pop-in inline-flex items-center gap-1.5 rounded-full bg-red-100 px-4 py-1 text-sm font-bold text-red-700"
          >
            <XCircle class="h-4 w-4" />
            Yanlış Cevap
          </div>
          <span v-else class="text-xs font-medium text-slate-400">
            Klavyeden A-D veya 1-4 tuşlarını da kullanabilirsin
          </span>
        </div>

        <!-- 4 Option buttons -->
        <div class="mt-5 grid gap-3.5 sm:grid-cols-2">
          <button
            v-for="key in OPTION_KEYS"
            :key="key"
            type="button"
            :disabled="isLocked"
            @click="handleSubmit(key)"
            :class="[
              'group flex w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-4 text-left font-semibold transition-all duration-150 cursor-pointer',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
              'disabled:cursor-default',
              getOptionClasses(key),
            ]"
          >
            <span
              :class="[
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold transition-colors duration-150',
                getBadgeClasses(key),
              ]"
            >
              {{ key }}
            </span>

            <span class="flex-1 text-base leading-snug">
              {{ currentQuestion.options?.[key] }}
            </span>

            <CheckCircle2
              v-if="feedback && feedback.correct_option === key"
              class="h-5 w-5 shrink-0 text-[#22C55E]"
            />
            <XCircle
              v-else-if="feedback && feedback.selected_option === key && !feedback.is_correct"
              class="h-5 w-5 shrink-0 text-[#EF4444]"
            />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
