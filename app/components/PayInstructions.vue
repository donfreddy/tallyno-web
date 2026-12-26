<script setup lang="ts">
import { dialablePhone, formatPhone } from '~/utils/summary-view'

/**
 * How to pay, without pretending to open Mobile Money apps: MTN MoMo and
 * Orange Money expose no public deep link, so we hand over what to type.
 */
const props = defineProps<{ payeeName: string; payeePhone: string; amount?: number; currency: string }>()
const t = useT()
const format = useFormat()
</script>

<template>
  <section class="surface px-5 pt-4 pb-5">
    <h2 class="text-lg font-bold">{{ t.pay.title(payeeName) }}</h2>
    <p class="text-sm text-ink-2">{{ t.pay.how }}</p>
    <div class="mt-2 divide-y divide-line">
      <CopyField :label="t.pay.momoNumber" :display="formatPhone(props.payeePhone)" :value="dialablePhone(props.payeePhone)" track="number" />
      <CopyField
        v-if="typeof amount === 'number'"
        :label="t.pay.amount"
        :display="format.amount(amount, currency)"
        :value="String(amount)"
        track="amount"
      />
    </div>
    <p class="mt-3 flex items-start gap-2 rounded-xl bg-petrol-50 px-3 py-2.5 text-sm text-petrol-900">
      <AppIcon name="shield" :size="18" class="mt-0.5 shrink-0 text-petrol-600" />
      {{ t.pay.straightTo(payeeName) }}
    </p>
  </section>
</template>
