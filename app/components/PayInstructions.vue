<script setup lang="ts">
import type { PayeeAccount } from '~/types/summary'
import { dialablePhone, formatPhone } from '~/utils/summary-view'

/**
 * How to pay, without pretending to open Mobile Money apps: MTN MoMo and
 * Orange Money expose no public deep link, so we hand over what to type.
 * Every account the payee gave, the name the operator shows before the
 * transfer, and the réunion's fee rule, as the round's WhatsApp text says.
 */
const props = defineProps<{
  payee: { name: string; role: 'PAYER' | 'BENEFICIARY' | 'TREASURER'; accounts: PayeeAccount[]; sendWithFees: boolean }
  amount?: number
  currency: string
}>()
const t = useT()
const format = useFormat()
const treasurer = computed(() => props.payee.role === 'TREASURER')
</script>

<template>
  <section class="surface px-5 pt-4 pb-5">
    <h2 class="text-lg font-bold">{{ treasurer ? t.pay.titleTreasurer(payee.name) : t.pay.title(payee.name) }}</h2>
    <p class="text-sm text-ink-2">{{ t.pay.how }}</p>
    <div class="mt-2 divide-y divide-line">
      <div v-for="(account, i) in payee.accounts" :key="account.number">
        <CopyField
          :label="i === 0 ? t.pay.momoNumber : t.pay.otherNumber"
          :display="formatPhone(account.number)"
          :value="dialablePhone(account.number)"
          track="number"
        />
        <p v-if="account.accountName" class="-mt-1 pb-2 text-sm text-ink-2">{{ t.pay.accountName(account.accountName) }}</p>
      </div>
      <CopyField
        v-if="typeof amount === 'number'"
        :label="t.pay.amount"
        :display="format.amount(amount, currency)"
        :value="String(amount)"
        track="amount"
      />
    </div>
    <p v-if="payee.sendWithFees" class="mt-3 text-sm font-semibold">{{ t.pay.withFees }}</p>
    <p class="mt-3 flex items-start gap-2 rounded-xl bg-petrol-50 px-3 py-2.5 text-sm text-petrol-900">
      <AppIcon name="shield" :size="18" class="mt-0.5 shrink-0 text-petrol-600" />
      {{ treasurer ? t.pay.viaTreasurer : t.pay.straightTo(payee.name) }}
    </p>
  </section>
</template>
