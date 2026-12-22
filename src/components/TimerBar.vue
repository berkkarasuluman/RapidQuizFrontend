<script setup>
import { computed } from 'vue'
import { Clock } from 'lucide-vue-next'

const props = defineProps({
  remainingMs: {
    type: Number,
    required: true,
  },
  totalMs: {
    type: Number,
    default: 5000,
  },
  accentColor: {
    type: String,
    default: '#6366F1',
  },
})

const clampedMs = computed(() => Math.max(0, Math.min(props.totalMs, props.remainingMs)))

const percentage = computed(() => {
  if (props.totalMs <= 0) return 0
  return (clampedMs.value / props.totalMs) * 100
})

const formattedSeconds = computed(() => `${(clampedMs.value / 1000).toFixed(1)}s`)

const isWarning = computed(() => clampedMs.value < 2000 && clampedMs.value >= 1000)
const isCritical = computed(() => clampedMs.value < 1000)

const barColor = computed(() => {
  if (isCritical.value) return '#EF4444'
  if (isWarning.value) return '#F97316'
  return props.accentColor
})
</script>

<template>
  <div class="w-full">
    <div class="mb-2 flex items-center justify-between text-sm font-bold">
      <span
        class="inline-flex items-center gap-1.5 transition-colors duration-150"
        :style="{ color: isWarning || isCritical ? barColor : '#475569' }"
      >
        <Clock class="h-4 w-4" />
        Kalan Süre
      </span>
      <span
        class="font-display tabular-nums text-base font-extrabold transition-colors duration-150"
        :style="{ color: isWarning || isCritical ? barColor : '#0F172A' }"
      >
        {{ formattedSeconds }}
      </span>
    </div>

    <div class="h-3.5 w-full overflow-hidden rounded-full bg-slate-200/80 p-0.5">
      <div
        class="h-full rounded-full transition-[width,background-color] duration-75 ease-linear"
        :class="{ 'animate-timer-pulse': isWarning || isCritical }"
        :style="{
          width: `${percentage}%`,
          backgroundColor: barColor,
        }"
      />
    </div>
  </div>
</template>
