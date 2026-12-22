<script setup lang="ts">
import type { ExpenseRecap } from '~/types/summary'

const props = defineProps<{ expense: ExpenseRecap }>()

const round = computed(() => props.expense.round)
const t = useT()
const format = useFormat()
const total = computed(() => format.amount(props.expense.totalAmount, props.expense.currency))
</script>

<template>
  <header>
    <p class="text-sm font-semibold text-petrol-700">{{ expense.groupName }}</p>

    <template v-if="round">
      <h1 class="mt-1 text-4xl font-bold tracking-tight">{{ t.header.round(round.roundNumber) }}</h1>
      <p class="mt-2 text-ink-2">
        {{ t.header.receivedBy }} <strong class="font-semibold text-ink">{{ expense.payerName }}</strong>,
        {{ t.header.payBefore(format.date(round.dueDate)) }}
      </p>
    </template>

    <template v-else>
      <h1 class="mt-1 text-4xl font-bold tracking-tight">{{ expense.description }}</h1>
      <p class="mt-2 text-ink-2">
        <span class="amount font-semibold text-ink">{{ total }}</span>,
        {{ t.header.advancedBy }} <strong class="font-semibold text-ink">{{ expense.payerName }}</strong>
        {{ t.header.onDate(format.date(expense.date)) }}
      </p>
    </template>

    <p v-if="expense.amendmentCount > 0" class="mt-2 text-sm text-ink-2">
      {{ t.header.amended(expense.amendmentCount) }}
    </p>
  </header>
</template>
