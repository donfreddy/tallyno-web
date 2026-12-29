<script setup lang="ts">
/**
 * Payment status with the app's colors: emerald when settled, amber while
 * pending. Sent and waiting for the payee's confirmation reads apart: it is
 * not to be asked again.
 */
defineProps<{ settled: boolean; sent?: boolean }>()
const t = useT()
</script>

<template>
  <span class="flex items-center gap-1.5 text-sm" :class="settled ? 'text-emerald-700' : 'text-amber-700'">
    <span class="size-2 rounded-full" :class="settled ? 'bg-settled' : 'bg-pending'" aria-hidden="true" />
    {{ settled ? t.common.confirmed : sent ? t.common.toConfirm : t.common.pending }}
  </span>
</template>
