<script setup>
import { Trophy, Zap } from 'lucide-vue-next'
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
    <div class="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
      <RouterLink
        to="/"
        class="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-slate-900 transition-opacity hover:opacity-85"
      >
        <span
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white shadow-md shadow-indigo-500/25"
        >
          <Zap class="h-5 w-5 fill-current" />
        </span>
        <span>
          Rapid <span class="text-[#6366F1]">Quiz</span>
        </span>
      </RouterLink>

      <RouterLink
        to="/leaderboard"
        class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-600"
      >
        <Trophy class="h-4 w-4 text-amber-500" />
        Skorboard
      </RouterLink>
    </div>
  </header>
</template>
