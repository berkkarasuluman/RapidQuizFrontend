<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Sparkles, Trophy, Zap } from 'lucide-vue-next'

import { useQuizStore } from '@/stores/quizStore'
import BaseButton from '@/components/BaseButton.vue'
import CategoryCard from '@/components/CategoryCard.vue'

const router = useRouter()
const quizStore = useQuizStore()

onMounted(() => {
  quizStore.loadCategories().catch(() => {})
})

function handleSelectCategory(category) {
  quizStore.resetGame()
  router.push({ name: 'play', params: { categorySlug: category.slug } })
}
</script>

<template>
  <section class="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
    <div class="mx-auto max-w-2xl text-center">
      <div
        class="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-bold tracking-wide text-indigo-700"
      >
        <Sparkles class="h-3.5 w-3.5" />
        5 saniyelik soru yarışması · Üyelik yok
      </div>

      <h1
        class="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl"
      >
        Hızlı Düşün,
        <span class="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
          Zirveye Çık!
        </span>
      </h1>

      <p class="mt-4 text-base text-slate-600 sm:text-lg">
        5 farklı kategoriden birini seç, rastgele gelen 20 soruyu
        <strong>5 saniye</strong> içinde yanıtla ve hız bonusuyla skorboard'da yerini al.
      </p>

      <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
        <span class="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/80">
          <Zap class="h-4 w-4 text-amber-500" />
          Maksimum 4000 puan
        </span>
        <BaseButton variant="secondary" size="sm" @click="router.push('/leaderboard')">
          <Trophy class="h-4 w-4 text-amber-500" />
          Skorboard'u Gör
        </BaseButton>
      </div>

      <div class="mx-auto mt-7 grid max-w-xl grid-cols-3 gap-2 text-xs font-semibold text-slate-600 sm:gap-3">
        <div class="rounded-2xl border border-slate-200/80 bg-white/80 px-3 py-2.5 shadow-sm">
          <span class="font-display text-indigo-600">1.</span> Kategori Seç
        </div>
        <div class="rounded-2xl border border-slate-200/80 bg-white/80 px-3 py-2.5 shadow-sm">
          <span class="font-display text-indigo-600">2.</span> 20 Soru × 5 sn
        </div>
        <div class="rounded-2xl border border-slate-200/80 bg-white/80 px-3 py-2.5 shadow-sm">
          <span class="font-display text-indigo-600">3.</span> Hız Bonusu Kazan
        </div>
      </div>
    </div>

    <div class="mt-12">
      <div
        v-if="quizStore.categoriesLoading"
        class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div
          v-for="n in 5"
          :key="n"
          class="h-48 animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
        >
          <div class="mb-5 h-14 w-14 rounded-2xl bg-slate-200" />
          <div class="h-6 w-36 rounded-lg bg-slate-200" />
          <div class="mt-2 h-4 w-48 rounded-lg bg-slate-100" />
        </div>
      </div>

      <div
        v-else-if="quizStore.categoriesError"
        class="mx-auto max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm"
      >
        <p class="font-display text-lg font-bold text-slate-900">
          Kategoriler yüklenemedi
        </p>
        <p class="mt-2 text-sm text-slate-600">
          {{ quizStore.categoriesError }}
        </p>
        <BaseButton
          class="mt-5"
          variant="primary"
          @click="quizStore.loadCategories({ force: true })"
        >
          Tekrar Dene
        </BaseButton>
      </div>

      <div
        v-else
        class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <CategoryCard
          v-for="category in quizStore.categories"
          :key="category.slug"
          :category="category"
          @select="handleSelectCategory"
        />
      </div>
    </div>
  </section>
</template>
