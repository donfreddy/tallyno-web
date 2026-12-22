<script setup lang="ts">
import type { RecapProgress as Progress } from '~/types/summary'

/** Group progress without names: safe for links shared to the whole group. */
const props = defineProps<{
  progress: Progress
  pendingAmount: number | null
  currency: string
  /** Tontine rounds count payments into the pot ("versements"), expenses count payments. */
  round?: boolean
}>()

const t = useT()
const format = useFormat()
const ratio = computed(() => (props.progress.total ? props.progress.confirmed / props.progress.total : 0))
const done = computed(() => props.progress.total > 0 && props.progress.pending === 0)
const label = computed(() => (props.round ? t.value.progress.contributionsConfirmed : t.value.progress.paymentsConfirmed))
</script>

<template>
  <section class="rounded-[1.25rem] bg-petrol-900 text-white p-5 sm:p-6" :aria-label="t.progress.label">
    <p class="flex items-center gap-2 text-sm text-petrol-200">
      <AppIcon v-if="done" name="check" :size="18" class="text-emerald-300" />
      {{ done ? t.progress.allSettled : label }}
    </p>
    <p class="mt-1 font-display text-4xl font-bold tracking-tight amount">
      {{ progress.confirmed }} <span class="text-petrol-300 text-2xl font-semibold">{{ t.progress.of(progress.total) }}</span>
    </p>
    <div
      class="mt-4 h-2 rounded-full bg-petrol-700 overflow-hidden"
      role="progressbar"
      :aria-label="label"
      :aria-valuenow="progress.confirmed"
      aria-valuemin="0"
      :aria-valuemax="Math.max(progress.total, 1)"
      :aria-valuetext="t.progress.valueText(progress.confirmed, progress.total)"
    >
      <!-- Scaled, not sized: the fill grows on the GPU, once, on first paint. -->
      <div
        class="progress-fill h-full origin-left rounded-full"
        :class="done ? 'bg-emerald-300' : 'bg-petrol-300'"
        :style="{ transform: `scaleX(${ratio})` }"
      />
    </div>
    <p v-if="!done" class="mt-3 text-sm text-petrol-100">
      {{ t.progress.pending(progress.pending) }}<template v-if="pendingAmount !== null">{{ t.progress.thatIs }}<span class="amount font-semibold text-white">{{ format.amount(pendingAmount, currency) }}</span></template>
    </p>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .progress-fill {
    animation: fill-in 900ms var(--ease-brand) 150ms both;
  }
}

@keyframes fill-in {
  from {
    transform: scaleX(0);
  }
}
</style>
