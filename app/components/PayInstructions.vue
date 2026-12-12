<script setup lang="ts">
import { dialablePhone, formatPhone } from '~/utils/summary-view'

/**
 * How to pay, without pretending to open Mobile Money apps: MTN MoMo and
 * Orange Money expose no public deep link, so we hand over what to type.
 */
const props = defineProps<{ payeeName: string; payeePhone: string; amount?: number; currency: string }>()
</script>

<template>
  <section class="surface px-5 pt-4 pb-5">
    <h2 class="text-lg font-bold">Payer {{ payeeName }}</h2>
    <p class="text-sm text-ink-2">Par MTN MoMo ou Orange Money, depuis ton téléphone.</p>
    <div class="mt-2 divide-y divide-line">
      <CopyField label="Numéro Mobile Money" :display="formatPhone(props.payeePhone)" :value="dialablePhone(props.payeePhone)" />
      <CopyField
        v-if="typeof amount === 'number'"
        label="Montant"
        :display="formatAmount(amount, currency)"
        :value="String(amount)"
      />
    </div>
    <p class="mt-3 flex items-start gap-2 rounded-xl bg-petrol-50 px-3 py-2.5 text-sm text-petrol-900">
      <AppIcon name="shield" :size="18" class="mt-0.5 shrink-0 text-petrol-600" />
      L'argent va directement à {{ payeeName }}. Tallyno ne le reçoit jamais.
    </p>
  </section>
</template>
