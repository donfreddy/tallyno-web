<script setup lang="ts">
/** The Tallyno T tile (assets/brand/tallyno-mark.svg in tallyno-mobile), as on the marketing site. */
withDefaults(defineProps<{ size?: number; tone?: 'brand' | 'light' }>(), { size: 28, tone: 'brand' })
</script>

<template>
  <svg
    class="shrink-0"
    :width="size"
    :height="size"
    viewBox="0 0 1024 1024"
    aria-hidden="true"
  >
    <rect width="1024" height="1024" rx="230" :class="tone === 'light' ? 'fill-white' : 'fill-petrol-600'" />
    <g :class="tone === 'light' ? 'fill-petrol-700' : 'fill-white'">
      <path d="M261 197H535A28 28 0 0 1 563 225V826H470A45 45 0 0 1 425 781V306H288A27 27 0 0 1 261 279Z" />
      <path d="M599 197H735A27 27 0 0 1 762 224V306H599Z" />
    </g>
  </svg>
</template>
