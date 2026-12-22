<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertCircle,
  CheckCircle2,
  Home,
  RotateCcw,
  ShieldAlert,
  Trophy,
  XCircle,
} from 'lucide-vue-next'

import { useQuizStore } from '@/stores/quizStore'
import BaseButton from '@/components/BaseButton.vue'
import ConfettiBurst from '@/components/ConfettiBurst.vue'

const NAME_REGEX = /^[a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]+$/

const router = useRouter()
const quizStore = useQuizStore()

const playerName = ref('')
const formError = ref('')

const hasCompletedGame = computed(() => Boolean(quizStore.sessionId && quizStore.isCompleted))
const wrongCount = computed(() => Math.max(0, (quizStore.totalQuestions || 20) - quizStore.correctCount))
const accuracy = computed(() => {
  const total = quizStore.totalQuestions || 20
  return Math.round((quizStore.correctCount / total) * 100)
})
const showConfetti = computed(
  () => hasCompletedGame.value && !quizStore.isSuspicious && quizStore.totalScore > 0,
)
const categoryColor = computed(() => quizStore.category?.color_hex || '#6366F1')

function validateName(raw) {
  if (raw.includes('<') || raw.includes('>')) {
    return 'Takma ad HTML karakterleri içeremez.'
  }
  const cleaned = raw.trim().replace(/\s+/g, ' ')
  if (cleaned.length < 2 || cleaned.length > 24) {
    return 'Takma ad 2 ile 24 karakter arasında olmalıdır.'
  }
  if (!NAME_REGEX.test(cleaned)) {
    return 'Takma ad sadece harf, rakam, boşluk, "_" ve "-" içerebilir.'
  }
  return ''
}

async function handleSaveScore() {
  formError.value = ''
  const validationMessage = validateName(playerName.value)
  if (validationMessage) {
    formError.value = validationMessage
    return
  }

  try {
    await quizStore.submitFinalScore(playerName.value.trim().replace(/\s+/g, ' '))
  } catch (err) {
    formError.value = err?.message || 'Skor kaydedilemedi. Lütfen tekrar deneyin.'
  }
}

function playAgain() {
  const slug = quizStore.category?.slug
  quizStore.resetGame()
  if (slug) {
    router.push({ name: 'play', params: { categorySlug: slug } })
  } else {
    router.push('/')
  }
}

function goLeaderboard() {
  const slug = quizStore.category?.slug
  router.push(slug ? { name: 'leaderboard', query: { category: slug } } : { name: 'leaderboard' })
}
</script>

<template>
  <section class="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
    <ConfettiBurst v-if="showConfetti" />

    <!-- Guard when accessed directly without a finished game -->
    <div
      v-if="!hasCompletedGame"
      class="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"
    >
      <Trophy class="mx-auto h-12 w-12 text-amber-500" />
      <h1 class="mt-4 font-display text-2xl font-extrabold text-slate-900">
        Tamamlanmış oyun bulunamadı
      </h1>
      <p class="mt-2 text-sm text-slate-600">
        Skorunu görmek ve skorboard'a kaydetmek için bir kategori seçip 20 soruyu tamamla.
      </p>
      <RouterLink to="/" class="mt-6 inline-block">
        <BaseButton variant="primary">Kategori Seç</BaseButton>
      </RouterLink>
    </div>

    <!-- Finished game summary -->
    <div
      v-else
      class="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/60"
    >
      <div
        class="h-2 w-full"
        :style="{ backgroundColor: categoryColor }"
      />

      <div class="p-6 text-center sm:p-8">
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold text-white"
          :style="{ backgroundColor: categoryColor }"
        >
          {{ quizStore.category?.name }}
        </span>

        <h1 class="mt-4 font-display text-3xl font-extrabold text-slate-900">
          Oyun Bitti!
        </h1>

        <div class="mt-5 rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-6 py-5 ring-1 ring-indigo-100">
          <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Toplam Skor
          </p>
          <p class="mt-1 font-display text-5xl font-extrabold tabular-nums text-slate-900">
            {{ quizStore.totalScore.toLocaleString('tr-TR') }}
          </p>
          <p class="mt-1 text-xs font-medium text-slate-500">
            4.000 puan üzerinden
          </p>
        </div>

        <div class="mt-5 grid grid-cols-3 gap-3">
          <div class="rounded-2xl bg-emerald-50 p-3.5 ring-1 ring-emerald-100">
            <CheckCircle2 class="mx-auto h-5 w-5 text-[#22C55E]" />
            <p class="mt-1 font-display text-xl font-extrabold text-emerald-900">
              {{ quizStore.correctCount }}
            </p>
            <p class="text-xs font-semibold text-emerald-700">Doğru</p>
          </div>
          <div class="rounded-2xl bg-red-50 p-3.5 ring-1 ring-red-100">
            <XCircle class="mx-auto h-5 w-5 text-[#EF4444]" />
            <p class="mt-1 font-display text-xl font-extrabold text-red-900">
              {{ wrongCount }}
            </p>
            <p class="text-xs font-semibold text-red-700">Yanlış/Süre</p>
          </div>
          <div class="rounded-2xl bg-indigo-50 p-3.5 ring-1 ring-indigo-100">
            <Trophy class="mx-auto h-5 w-5 text-indigo-600" />
            <p class="mt-1 font-display text-xl font-extrabold text-indigo-900">
              %{{ accuracy }}
            </p>
            <p class="text-xs font-semibold text-indigo-700">Başarı</p>
          </div>
        </div>

        <!-- State 1: Suspicious session -->
        <div
          v-if="quizStore.isSuspicious"
          class="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-left"
        >
          <div class="flex items-start gap-3">
            <ShieldAlert class="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            <div>
              <h2 class="font-display text-base font-bold text-amber-900">
                Skorboard'a Kaydedilemedi
              </h2>
              <p class="mt-1 text-sm text-amber-800">
                Olağandışı hızda cevaplar tespit edildiği için bu oturum güvenlik kuralları gereği skorboard'a eklenmedi. Normal hızda tekrar deneyebilirsin.
              </p>
            </div>
          </div>
        </div>

        <!-- State 2: Score saved successfully -->
        <div
          v-else-if="quizStore.scoreSubmitted && quizStore.submittedResult"
          class="animate-pop-in mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5"
        >
          <div class="flex items-center justify-center gap-2 text-emerald-700">
            <CheckCircle2 class="h-5 w-5" />
            <span class="font-display text-base font-bold">
              Skorun kaydedildi, {{ quizStore.submittedResult.entry?.player_name }}!
            </span>
          </div>

          <div class="mt-4 grid grid-cols-2 gap-3">
            <div class="rounded-xl bg-white p-3 shadow-sm ring-1 ring-emerald-100">
              <p class="text-xs font-semibold text-slate-500">Genel Sıralama</p>
              <p class="mt-0.5 font-display text-2xl font-extrabold text-indigo-600">
                #{{ quizStore.submittedResult.global_rank }}
              </p>
            </div>
            <div class="rounded-xl bg-white p-3 shadow-sm ring-1 ring-emerald-100">
              <p class="text-xs font-semibold text-slate-500">Kategori Sıralaması</p>
              <p class="mt-0.5 font-display text-2xl font-extrabold text-purple-600">
                #{{ quizStore.submittedResult.category_rank }}
              </p>
            </div>
          </div>
        </div>

        <!-- State 3: Nickname input form -->
        <form
          v-else
          class="mt-6 space-y-3 text-left"
          @submit.prevent="handleSaveScore"
        >
          <label for="player-name" class="block text-sm font-bold text-slate-700">
            Skorboard için takma adın
          </label>
          <input
            id="player-name"
            v-model="playerName"
            type="text"
            maxlength="24"
            autocomplete="nickname"
            placeholder="Örn: HızlıZihin"
            class="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-base font-semibold text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <p class="text-xs text-slate-500">
            2–24 karakter. Her takma ad skorboard'da yalnızca bir kez yer alabilir.
          </p>

          <div
            v-if="formError"
            class="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
          >
            <AlertCircle class="mt-0.5 h-4 w-4 shrink-0" />
            <span>{{ formError }}</span>
          </div>

          <BaseButton
            type="submit"
            variant="primary"
            size="lg"
            block
            :loading="quizStore.submittingScore"
          >
            Skoru Kaydet
          </BaseButton>
        </form>

        <!-- Navigation actions -->
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <BaseButton variant="secondary" @click="goLeaderboard">
            <Trophy class="h-4 w-4 text-amber-500" />
            Skorboard'da Gör
          </BaseButton>
          <BaseButton variant="secondary" @click="playAgain">
            <RotateCcw class="h-4 w-4" />
            Tekrar Oyna
          </BaseButton>
          <RouterLink to="/">
            <BaseButton variant="ghost">
              <Home class="h-4 w-4" />
              Ana Sayfa
            </BaseButton>
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
