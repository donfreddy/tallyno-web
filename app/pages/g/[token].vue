<script setup lang="ts">
import { PREVIEW_SIZE, previewImagePath } from '~/utils/preview'

const route = useRoute()
const token = route.params.token as string
const { getGroupSummary } = useSummary()
const { public: { siteUrl } } = useRuntimeConfig()
const t = useT()
const format = useFormat()

const { data: group, pending, error } = await useAsyncData(`group-${token}`, () => getGroupSummary(token))

const linkLevel = useLinkLevel()
watchEffect(() => {
  linkLevel.value = group.value?.level ?? null
})

// SOCIAL hides balances: the API omits them, the page says so instead of showing zeros.
const showBalances = computed(() => (group.value?.level ?? 'SOCIAL') !== 'SOCIAL')
const shareUrl = computed(() => group.value?.shareUrl ?? new URL(`/g/${token}`, siteUrl).href)

function balanceLabel(balance: number) {
  if (balance > 0) return t.value.group.toBePaidBack
  if (balance < 0) return t.value.group.stillToPay
  return t.value.group.upToDate
}

// The preview speaks the language the link was shared in (see the recap page).
const link = useLinkLang(() => group.value?.language)
useSeoMeta({
  title: () => (group.value ? t.value.group.seoTitle(group.value.groupName) : t.value.group.seoFallback),
  ogTitle: () => (group.value ? link.t.value.group.ogTitle(group.value.groupName) : link.t.value.seo.recapTallyno),
  ogDescription: () =>
    group.value
      ? link.t.value.group.ogDescription(link.amount(group.value.totalExpenses, group.value.currency), group.value.memberCount)
      : '',
  ogImage: () => (group.value ? new URL(previewImagePath('group', link.lang.value), siteUrl).href : undefined),
  ogImageWidth: () => (group.value ? PREVIEW_SIZE.width : undefined),
  ogImageHeight: () => (group.value ? PREVIEW_SIZE.height : undefined),
  ogImageAlt: () => (group.value ? link.t.value.seo.previewAlt.group : undefined),
})
</script>

<template>
  <SummarySkeleton v-if="pending" />
  <SummaryState v-else-if="error || !group" :status="error?.statusCode" />

  <div v-else class="space-y-6">
    <OpenInApp pos="group" />
    <header>
      <p class="text-sm font-semibold text-petrol-700">{{ t.group.eyebrow }}</p>
      <h1 class="mt-1 text-4xl font-bold tracking-tight">{{ group.groupName }}</h1>
      <p class="mt-2 text-ink-2">
        {{ t.group.members(group.memberCount) }},
        <span class="amount font-semibold text-ink">{{ format.amount(group.totalExpenses, group.currency) }}</span>
        {{ t.group.inExpenses }}
      </p>
    </header>

    <section v-if="showBalances && group.simplifiedDebts.length" class="rounded-[1.25rem] bg-petrol-900 text-white p-5 sm:p-6">
      <h2 class="text-sm text-petrol-200">{{ t.group.settleTitle }}</h2>
      <ul class="mt-3 space-y-2.5">
        <li v-for="(d, i) in group.simplifiedDebts" :key="i" class="flex items-baseline justify-between gap-3 border-t border-white/10 pt-2.5 first:border-0 first:pt-0">
          <span class="min-w-0">
            <strong>{{ d.fromName }}</strong> <span class="text-petrol-200">{{ t.group.pays }}</span> <strong>{{ d.toName }}</strong>
          </span>
          <span class="amount font-display text-lg font-bold">{{ format.amount(d.amount, group.currency) }}</span>
        </li>
      </ul>
      <p class="mt-4 text-sm text-petrol-200">{{ t.group.fewestTransfers }}</p>
    </section>

    <section v-else-if="showBalances" class="flex items-center gap-2.5 rounded-[1.25rem] bg-emerald-50 border border-emerald-200 p-5 text-emerald-900">
      <AppIcon name="check" :size="22" class="shrink-0 text-settled" />
      <p class="font-semibold">{{ t.group.everyoneSettled }}</p>
    </section>

    <ul class="surface divide-y divide-line">
      <li v-for="m in group.members" :key="m.id" class="flex items-center gap-3 px-4 py-3.5">
        <MemberAvatar :name="m.name" />
        <span class="flex-1 min-w-0">
          <span class="block font-semibold truncate">{{ m.name }}</span>
          <span v-if="showBalances && typeof m.balance === 'number'" class="block text-sm text-ink-2">
            {{ balanceLabel(m.balance) }}
          </span>
        </span>
        <span
          v-if="showBalances && typeof m.balance === 'number' && m.balance !== 0"
          class="amount font-semibold"
          :class="m.balance > 0 ? 'text-emerald-700' : 'text-ink'"
        >
          {{ m.balance > 0 ? '+' : '' }}{{ format.amount(m.balance, group.currency) }}
        </span>
      </li>
    </ul>

    <p v-if="!showBalances" class="text-sm text-ink-2">
      {{ t.group.socialNote }}
    </p>

    <section v-if="group.shareText">
      <h2 class="mb-3 text-lg font-bold">{{ t.group.shareTitle }}</h2>
      <ShareSummary :share-url="shareUrl" :share-text="group.shareText" :label="t.common.sendToGroup" />
    </section>

    <InstallCta :text="t.group.installCta" />
  </div>
</template>
