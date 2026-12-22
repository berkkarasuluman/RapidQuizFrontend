<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle, Medal, Play, Trophy } from 'lucide-vue-next'

import { useQuizStore } from '@/stores/quizStore'
import BaseButton from '@/components/BaseButton.vue'

const route = useRoute()
const router = useRouter()
const quizStore = useQuizStore()

const activeTab = ref(
  typeof route.query.category === 'string' && route.query.category ? route.query.category : 'global',
)

const tabs = computed(() => [
  { slug: 'global', name: 'Genel Top 10', color_hex: '#6366F1' },
  ...quizStore.categories.map((cat) => ({
    slug: cat.slug,
    name: cat.name,
    color_hex: cat.color_hex,
  })),
])

const myPlayerName = computed(
  () => quizStore.submittedResult?.entry?.player_name?.toLowerCase() || '',
)

function loadActiveTab() {
  const categorySlug = activeTab.value === 'global' ? '' : activeTab.value
  quizStore.loadLeaderboard(categorySlug).catch(() => {})
}

function selectTab(slug) {
  if (activeTab.value === slug) return
  activeTab.value = slug
  router.replace(slug === 'global' ? { name: 'leaderboard' } : { name: 'leaderboard', query: { category: slug } })
}

function getRankStyle(rank) {
  if (rank === 1) return 'border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50/60'
  if (rank === 2) return 'border-slate-300/90 bg-gradient-to-r from-slate-100 to-slate-50/60'
  if (rank === 3) return 'border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50/40'
  return 'border-slate-200/80 bg-white'
}

function getRankIconColor(rank) {
  if (rank === 1) return 'text-amber-500'
  if (rank === 2) return 'text-slate-500'
  if (rank === 3) return 'text-orange-600'
  return 'text-slate-400'
}

function isCurrentPlayer(name) {
  return Boolean(myPlayerName.value && name?.toLowerCase() === myPlayerName.value)
}

function playSelectedCategory() {
  if (activeTab.value !== 'global') {
    router.push({ name: 'play', params: { categorySlug: activeTab.value } })
  } else {
    router.push('/')
  }
}

watch(
  () => route.query.category,
  (val) => {
    const next = typeof val === 'string' && val ? val : 'global'
    if (next !== activeTab.value) {
      activeTab.value = next
    }
  },
)

watch(activeTab, () => {
  loadActiveTab()
})

onMounted(() => {
  quizStore.loadCategories().catch(() => {})
  loadActiveTab()
})
</script>

<template>
  <section class="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
    <div class="text-center">
      <div
        class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25"
      >
        <Trophy class="h-7 w-7" />
      </div>
      <h1 class="mt-4 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
        Skorboard
      </h1>
      <p class="mt-2 text-sm text-slate-600 sm:text-base">
        En hızlı ve en yüksek skorlu ilk 10 yarışmacı
      </p>
    </div>

    <!-- Category tabs -->
    <div class="mt-8 flex gap-2 overflow-x-auto pb-2">
      <button
        v-for="tab in tabs"
        :key="tab.slug"
        type="button"
        @click="selectTab(tab.slug)"
        :style="activeTab === tab.slug ? { backgroundColor: tab.color_hex } : undefined"
        :class="[
          'shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-all cursor-pointer',
          activeTab === tab.slug
            ? 'text-white shadow-md'
            : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600',
        ]"
      >
        {{ tab.name }}
      </button>
    </div>

    <!-- Loading skeleton -->
    <div v-if="quizStore.leaderboardLoading" class="mt-6 space-y-3">
      <div
        v-for="n in 5"
        :key="n"
        class="h-16 animate-pulse rounded-2xl border border-slate-200 bg-white"
      />
    </div>

    <!-- Error state -->
    <div
      v-else-if="quizStore.leaderboardError"
      class="mt-6 rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm"
    >
      <AlertCircle class="mx-auto h-10 w-10 text-red-500" />
      <p class="mt-3 font-display text-lg font-bold text-slate-900">
        Skorboard yüklenemedi
      </p>
      <p class="mt-1 text-sm text-slate-600">{{ quizStore.leaderboardError }}</p>
      <BaseButton class="mt-5" variant="primary" @click="loadActiveTab">
        Tekrar Dene
      </BaseButton>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="quizStore.leaderboardEntries.length === 0"
      class="mt-6 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm"
    >
      <Trophy class="mx-auto h-12 w-12 text-slate-300" />
      <h2 class="mt-4 font-display text-xl font-bold text-slate-900">
        Henüz kayıtlı skor yok
      </h2>
      <p class="mt-1.5 text-sm text-slate-500">
        Bu kategoride ilk rekoru kırmaya ne dersin?
      </p>
      <BaseButton class="mt-6" variant="primary" @click="playSelectedCategory">
        <Play class="h-4 w-4" />
        Hemen Oyna
      </BaseButton>
    </div>

    <!-- Leaderboard entries -->
    <div v-else class="mt-6 space-y-2.5">
      <div
        v-for="entry in quizStore.leaderboardEntries"
        :key="`${entry.rank}-${entry.player_name}`"
        :class="[
          'flex items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-sm transition-all sm:gap-4 sm:px-5',
          getRankStyle(entry.rank),
          isCurrentPlayer(entry.player_name) ? 'ring-2 ring-indigo-400' : '',
        ]"
      >
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 shadow-xs">
          <Trophy v-if="entry.rank === 1" class="h-5 w-5" :class="getRankIconColor(entry.rank)" />
          <Medal v-else-if="entry.rank <= 3" class="h-5 w-5" :class="getRankIconColor(entry.rank)" />
          <span v-else class="font-display text-sm font-extrabold text-slate-500">
            #{{ entry.rank }}
          </span>
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="truncate font-display text-base font-extrabold text-slate-900">
              {{ entry.player_name }}
            </span>
            <span
              v-if="isCurrentPlayer(entry.player_name)"
              class="rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white"
            >
              Sen
            </span>
            <span
              v-if="activeTab === 'global'"
              class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600"
            >
              {{ entry.category_name }}
            </span>
          </div>
          <p class="mt-0.5 text-xs font-medium text-slate-500">
            {{ entry.correct_count }} / 20 doğru
          </p>
        </div>

        <div class="text-right">
          <p class="font-display text-lg font-extrabold tabular-nums text-slate-900 sm:text-xl">
            {{ entry.score.toLocaleString('tr-TR') }}
          </p>
          <p class="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            puan
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
