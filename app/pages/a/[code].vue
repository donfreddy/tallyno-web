<script setup lang="ts">
import type { PublicAttestation } from '~/types/attestation'

/**
 * Where a paper attestation is checked: the number printed on it (or its
 * QR code) opens what Tallyno recorded that day, to compare with the
 * paper. Nothing here is live, and nothing else of the group is shown.
 *
 * Any member prints their own attestation: the page says the document is
 * recorded, never that the bureau attests. The bureau's word is its
 * signature on the paper.
 */
const route = useRoute()
const code = route.params.code as string
const t = useT()
const format = useFormat()

const { data: attestation, pending, error } = await useAsyncData(`attestation-${code}`, () =>
  $fetch<PublicAttestation>(`/api/attestations/${encodeURIComponent(code)}`))

const stats = (c: PublicAttestation['cycles'][number]) => [
  { label: t.value.attestation.due, value: c.due },
  { label: t.value.attestation.onTime, value: c.onTime },
  { label: t.value.attestation.late, value: c.late },
  { label: t.value.attestation.missed, value: c.missed },
  // Declared, waiting for the treasurer: said only when something waits.
  ...(c.pending > 0 ? [{ label: t.value.attestation.pending, value: c.pending }] : []),
]

// No name in the title: it ends up in the history of a shared computer.
// Nor in the preview of the link, which says what the page is for.
useSeoMeta({
  title: () => (attestation.value ? t.value.attestation.seoTitle : t.value.attestation.seoFallback),
  description: () => t.value.attestation.seoDescription,
  ogDescription: () => t.value.attestation.seoDescription,
})
</script>

<template>
  <SummarySkeleton v-if="pending" />
  <AttestationState v-else-if="error || !attestation" :status="error?.statusCode" />

  <div v-else class="space-y-6">
    <section class="flex items-start gap-3 rounded-[1.25rem] border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
      <AppIcon name="check" :size="24" class="mt-0.5 shrink-0 text-settled" />
      <div>
        <h2 class="font-bold">{{ t.attestation.verified }}</h2>
        <p class="mt-1 text-sm">{{ t.attestation.verifiedText }}</p>
      </div>
    </section>

    <header>
      <p class="text-sm font-semibold text-petrol-700">{{ t.attestation.title }}</p>
      <h1 class="mt-1 text-4xl font-bold tracking-tight">{{ attestation.memberName }}</h1>
      <p class="mt-2 text-ink-2">{{ attestation.groupName }}</p>
      <p class="amount mt-3 inline-block rounded-lg bg-petrol-50 px-3 py-1.5 font-display text-lg font-bold tracking-wide text-petrol-900">
        {{ t.attestation.number(formatAttestationCode(attestation.code)) }}
      </p>
    </header>

    <p>
      {{ attestation.since
        ? t.attestation.intro(attestation.groupName, attestation.memberName, format.day(attestation.since))
        : t.attestation.introNoDate(attestation.groupName, attestation.memberName) }}
    </p>

    <section v-if="attestation.cycles.length">
      <h2 class="mb-3 text-lg font-bold">{{ t.attestation.cyclesTitle }}</h2>
      <ul class="surface divide-y divide-line">
        <li v-for="c in attestation.cycles" :key="c.cycleNumber" class="px-4 py-4">
          <p class="font-semibold">{{ t.attestation.cycle(c.cycleNumber) }}</p>
          <p class="text-sm text-ink-2">
            {{ c.end ? t.attestation.period(format.day(c.start), format.day(c.end)) : t.attestation.periodRunning(format.day(c.start)) }}
          </p>
          <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            <div v-for="s in stats(c)" :key="s.label">
              <dt class="text-xs text-ink-2">{{ s.label }}</dt>
              <dd class="amount font-display text-xl font-bold">{{ s.value }}</dd>
            </div>
          </dl>
        </li>
      </ul>
    </section>

    <dl class="surface divide-y divide-line">
      <div class="flex items-baseline justify-between gap-3 px-4 py-3.5">
        <dt class="text-ink-2">{{ t.attestation.owed }}</dt>
        <dd class="amount shrink-0 font-semibold">
          {{ attestation.owed > 0 ? format.amount(attestation.owed, attestation.currency) : t.attestation.nothingOwed }}
        </dd>
      </div>
      <div v-if="attestation.unconfirmed > 0" class="flex items-baseline justify-between gap-3 px-4 py-3.5">
        <dt class="text-ink-2">{{ t.attestation.unconfirmed }}</dt>
        <dd class="amount shrink-0 font-semibold">{{ format.amount(attestation.unconfirmed, attestation.currency) }}</dd>
      </div>
      <div class="flex items-baseline justify-between gap-3 px-4 py-3.5">
        <dt class="text-ink-2">{{ t.attestation.finesOwed }}</dt>
        <dd class="amount shrink-0 font-semibold">
          {{ attestation.finesOwed > 0 ? format.amount(attestation.finesOwed, attestation.currency) : t.attestation.noFine }}
        </dd>
      </div>
      <div v-if="attestation.bureau.length" class="flex items-baseline justify-between gap-3 px-4 py-3.5">
        <dt class="shrink-0 text-ink-2">{{ t.attestation.bureau }}</dt>
        <dd class="text-right font-semibold">{{ attestation.bureau.join(', ') }}</dd>
      </div>
    </dl>

    <div class="space-y-2 text-sm text-ink-2">
      <p class="font-semibold text-ink">
        {{ t.attestation.issuedOn(format.day(attestation.issuedAt)) }} • {{ t.attestation.validUntil(format.day(attestation.validUntil)) }}
      </p>
      <p class="text-ink">{{ t.attestation.signedNote }}</p>
      <p>{{ t.attestation.snapshotNote }}</p>
      <p>{{ t.attestation.factsNote }}</p>
    </div>

    <InstallCta :text="t.attestation.installCta" />
  </div>
</template>
