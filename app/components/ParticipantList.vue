<script setup lang="ts">
import type { RecapParticipant } from '~/types/summary'

/** Names with their status and amount: DETAILED links only. */
defineProps<{ participants: RecapParticipant[]; currency: string }>()
const format = useFormat()
</script>

<template>
  <ul class="surface divide-y divide-line">
    <li v-for="p in participants" :key="p.id" class="flex items-center gap-3 px-4 py-3.5">
      <MemberAvatar :name="p.name" />
      <span class="flex-1 min-w-0">
        <span class="block font-semibold truncate">{{ p.name }}</span>
        <StatusLabel :settled="p.settled === true" :sent="p.sent === true" />
      </span>
      <span v-if="typeof p.amount === 'number'" class="amount font-semibold">
        {{ format.amount(p.amount, currency) }}
      </span>
    </li>
  </ul>
</template>
