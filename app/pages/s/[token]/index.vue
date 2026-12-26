<script setup lang="ts">
import { isRound, listsPaymentStatusByName } from '~/utils/summary-view'

const route = useRoute()
const token = route.params.token as string
const { getExpenseSummary } = useSummary()
const { public: { siteUrl } } = useRuntimeConfig()
const t = useT()
const format = useFormat()

const { data: expense, pending, error } = await useAsyncData(`expense-${token}`, () => getExpenseSummary(token))

const linkLevel = useLinkLevel()
watchEffect(() => {
  linkLevel.value = expense.value?.level ?? null
})

const round = computed(() => (expense.value ? isRound(expense.value) : false))
const progress = computed(() => expense.value?.progress ?? { confirmed: 0, pending: 0, total: 0 })
const showNames = computed(() => (expense.value ? listsPaymentStatusByName(expense.value.level) : false))
const payLink = computed(() => (expense.value ? t.value.expense.payLink(expense.value.level, round.value) : ''))
const shareUrl = computed(() => expense.value?.shareUrl ?? new URL(`/s/${token}`, siteUrl).href)

// Open Graph is rendered on the server so WhatsApp reads it from the first HTML.
useSeoMeta({
  title: () => {
    if (!expense.value) return t.value.seo.recap
    return round.value
      ? t.value.expense.seoRound(expense.value.round!.roundNumber, expense.value.groupName)
      : expense.value.description
  },
  ogTitle: () => {
    if (!expense.value) return t.value.seo.recapTallyno
    return round.value
      ? t.value.expense.ogRound(expense.value.round!.roundNumber, expense.value.payerName)
      : t.value.expense.ogExpense(expense.value.description, format.amount(expense.value.totalAmount, expense.value.currency))
  },
  description: () => (expense.value ? t.value.expense.confirmedOf(progress.value.confirmed, progress.value.total, round.value) : ''),
  ogDescription: () => (expense.value ? t.value.expense.confirmedOf(progress.value.confirmed, progress.value.total, round.value) : ''),
})
</script>

<template>
  <SummarySkeleton v-if="pending" />
  <SummaryState v-else-if="error || !expense" :status="error?.statusCode" />

  <div v-else class="space-y-6">
    <SummaryHeader :expense="expense" />

    <ProgressCard
      :progress="progress"
      :pending-amount="expense.pendingAmount"
      :currency="expense.currency"
      :round="round"
    />

    <ParticipantList v-if="showNames" :participants="expense.participants" :currency="expense.currency" />

    <NuxtLink :to="`/s/${token}/me`" data-track="my_share_click" data-pos="recap" class="surface tappable flex items-center justify-between gap-3 px-5 py-4 font-semibold">
      {{ payLink }}
      <AppIcon name="chevron" :size="20" class="shrink-0 text-petrol-600" />
    </NuxtLink>

    <!-- A personal link is for one person: nothing to send to the group. -->
    <section v-if="expense.shareText && !expense.personal">
      <h2 class="mb-3 text-lg font-bold">{{ t.expense.shareTitle }}</h2>
      <ShareSummary :share-url="shareUrl" :share-text="expense.shareText" :label="t.common.sendToGroup" />
    </section>

    <InstallCta :text="t.expense.installCta" />
  </div>
</template>
