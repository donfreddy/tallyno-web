<script setup lang="ts">
import { isRound, listsPaymentStatusByName } from '~/utils/summary-view'
import { PREVIEW_SIZE, previewImagePath } from '~/utils/preview'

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

// Open Graph is rendered on the server so WhatsApp reads it from the first HTML,
// in the language the link was shared in: the group reads the preview.
const link = useLinkLang(() => expense.value?.language)
const preview = computed(() => (round.value ? 'round' : 'expense'))
useSeoMeta({
  title: () => {
    if (!expense.value) return t.value.seo.recap
    return round.value
      ? t.value.expense.seoRound(expense.value.round!.roundNumber, expense.value.groupName)
      : expense.value.description
  },
  ogTitle: () => {
    if (!expense.value) return link.t.value.seo.recapTallyno
    return round.value
      ? link.t.value.expense.ogRound(expense.value.round!.roundNumber, expense.value.payerName)
      : link.t.value.expense.ogExpense(expense.value.description, link.amount(expense.value.totalAmount, expense.value.currency))
  },
  description: () => (expense.value ? t.value.expense.confirmedOf(progress.value.confirmed, progress.value.total, round.value) : ''),
  ogDescription: () => (expense.value ? link.t.value.expense.confirmedOf(progress.value.confirmed, progress.value.total, round.value) : ''),
  ogImage: () => (expense.value ? new URL(previewImagePath(preview.value, link.lang.value), siteUrl).href : undefined),
  ogImageWidth: () => (expense.value ? PREVIEW_SIZE.width : undefined),
  ogImageHeight: () => (expense.value ? PREVIEW_SIZE.height : undefined),
  ogImageAlt: () => (expense.value ? link.t.value.seo.previewAlt[preview.value] : undefined),
})
</script>

<template>
  <SummarySkeleton v-if="pending" />
  <SummaryState v-else-if="error || !expense" :status="error?.statusCode" />

  <div v-else class="space-y-6">
    <OpenInApp pos="recap" />
    <SummaryHeader :expense="expense" />

    <ProgressCard
      :progress="progress"
      :pending-amount="expense.pendingAmount"
      :currency="expense.currency"
      :round="round"
    />

    <ParticipantList v-if="showNames" :participants="expense.participants" :currency="expense.currency" />

    <NuxtLink :to="{ path: `/s/${token}/me`, query: route.query.lang ? { lang: route.query.lang } : {} }" data-track="my_share_click" data-pos="recap" class="surface tappable flex items-center justify-between gap-3 px-5 py-4 font-semibold">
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
