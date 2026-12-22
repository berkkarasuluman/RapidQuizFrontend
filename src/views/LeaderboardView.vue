<script setup>
import BaseButton from '@/components/BaseButton.vue'
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
    <div class="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 class="font-display text-2xl font-extrabold text-slate-900">
        Skorboard
      </h1>
      <p class="mt-2 text-sm text-slate-600">
        Faz 5'te Genel Top 10 ve 5 kategori sekmesi burada gösterilecek.
      </p>
      <RouterLink to="/" class="mt-6 inline-block">
        <BaseButton variant="secondary">Ana Sayfaya Dön</BaseButton>
      </RouterLink>
    </div>
  </section>
</template>
