<script setup>
const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4', '#22C55E']

const pieces = Array.from({ length: 48 }, (_, index) => {
  const left = (index * 37) % 100
  const width = 6 + (index % 5) * 2
  const height = 10 + (index % 4) * 3
  const drift = ((index % 2 === 0 ? 1 : -1) * (25 + (index * 19) % 110))
  const spin = (index % 2 === 0 ? 1 : -1) * (360 + (index * 67) % 540)
  const delay = ((index * 13) % 70) / 100
  const duration = 2.1 + ((index * 17) % 14) / 10
  return {
    id: index,
    style: {
      left: `${left}%`,
      width: `${width}px`,
      height: `${height}px`,
      backgroundColor: COLORS[index % COLORS.length],
      '--drift': `${drift}px`,
      '--spin': `${spin}deg`,
      '--delay': `${delay}s`,
      '--duration': `${duration}s`,
    },
  }
})
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
    <span
      v-for="piece in pieces"
      :key="piece.id"
      class="confetti-piece"
      :style="piece.style"
    />
  </div>
</template>
