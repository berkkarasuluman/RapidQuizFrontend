<script setup>
import BaseButton from '@/components/BaseButton.vue'

defineProps({
  categorySlug: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <section class="mx-auto max-w-2xl px-4 py-14 text-center sm:px-6">
    <div class="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 class="font-display text-2xl font-extrabold text-slate-900">
        Oyun Ekranı Hazırlanıyor
      </h1>
      <p class="mt-2 text-sm text-slate-600">
        Kategori: <strong>{{ categorySlug }}</strong> — Faz 5'te canlı soru akışı ve 5 saniyelik geri sayım buraya bağlanacak.
      </p>
      <RouterLink to="/" class="mt-6 inline-block">
        <BaseButton variant="secondary">Ana Sayfaya Dön</BaseButton>
      </RouterLink>
    </div>
  </section>
</template>
