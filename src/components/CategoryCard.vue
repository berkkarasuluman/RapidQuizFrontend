<script setup>
import { computed } from 'vue'
import {
  ArrowRight,
  Brain,
  Calculator,
  Film,
  Globe,
  Sparkles,
  Star,
} from 'lucide-vue-next'

const props = defineProps({
  category: {
    type: Object,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select'])

const ICON_MAP = {
  brain: Brain,
  film: Film,
  star: Star,
  globe: Globe,
  calculator: Calculator,
}

const iconComponent = computed(() => ICON_MAP[props.category.icon] || Sparkles)

const accentStyle = computed(() => ({
  '--cat-color': props.category.color_hex || '#6366F1',
}))

function handleClick() {
  if (props.disabled || props.loading) return
  emit('select', props.category)
}
</script>

<template>
  <button
    type="button"
    :disabled="disabled || loading"
    :style="accentStyle"
    @click="handleClick"
    class="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cat-color)] focus-visible:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
  >
    <div
      class="absolute inset-x-0 top-0 h-1.5 transition-all duration-200 group-hover:h-2"
      :style="{ backgroundColor: category.color_hex || '#6366F1' }"
    />

    <div class="mb-5 flex items-center justify-between">
      <div
        class="flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
        :style="{
          backgroundColor: `${category.color_hex || '#6366F1'}1A`,
          color: category.color_hex || '#6366F1',
        }"
      >
        <component :is="iconComponent" class="h-7 w-7" :stroke-width="2.2" />
      </div>

      <span
        class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
      >
        {{ category.question_count || 40 }} soruluk havuz
      </span>
    </div>

    <h3 class="font-display text-xl font-bold text-slate-900">
      {{ category.name }}
    </h3>
    <p class="mt-1 text-sm text-slate-500">
      Rastgele 20 soru · Soru başı 5 saniye
    </p>

    <div
      class="mt-5 flex items-center gap-1.5 text-sm font-bold transition-transform duration-200 group-hover:translate-x-1"
      :style="{ color: category.color_hex || '#6366F1' }"
    >
      <span v-if="loading" class="inline-flex items-center gap-2">
        <span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        Hazırlanıyor...
      </span>
      <span v-else class="inline-flex items-center gap-1.5">
        Oyuna Başla
        <ArrowRight class="h-4 w-4" />
      </span>
    </div>
  </button>
</template>
