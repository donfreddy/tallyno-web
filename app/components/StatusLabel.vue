<script setup lang="ts">
/** Payment status with the app's colors: emerald when settled, amber while pending. */
defineProps<{ settled: boolean }>()
const t = useT()
</script>

<template>
  <span class="flex items-center gap-1.5 text-sm" :class="settled ? 'text-emerald-700' : 'text-amber-700'">
    <span class="size-2 rounded-full" :class="settled ? 'bg-settled' : 'bg-pending'" aria-hidden="true" />
    {{ settled ? t.common.confirmed : t.common.pending }}
  </span>
</template>
