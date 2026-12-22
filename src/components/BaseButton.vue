<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'secondary', 'ghost', 'danger'].includes(v),
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v),
  },
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  block: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: 'button',
  },
})

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'bg-white text-slate-800 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 shadow-sm'
    case 'ghost':
      return 'bg-transparent text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/70'
    case 'danger':
      return 'bg-red-500 text-white hover:bg-red-600 shadow-md shadow-red-500/20'
    default:
      return 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-105 shadow-lg shadow-indigo-500/25'
  }
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'px-3.5 py-2 text-sm rounded-xl gap-1.5'
    case 'lg':
      return 'px-7 py-3.5 text-base font-bold rounded-2xl gap-2.5'
    default:
      return 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2'
  }
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
      'active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100',
      variantClasses,
      sizeClasses,
      block ? 'w-full' : '',
    ]"
  >
    <span
      v-if="loading"
      class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
