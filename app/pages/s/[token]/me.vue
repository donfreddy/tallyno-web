<script setup lang="ts">
import { findMe, isRound, myPartState } from '~/utils/summary-view'
import { PREVIEW_SIZE, previewImagePath } from '~/utils/preview'

const route = useRoute()
const token = route.params.token as string
const { getExpenseSummary } = useSummary()
const t = useT()
const format = useFormat()

// The viewer picks their name; it travels as ?viewerName=. The server answers
// an unknown name with the list again and viewerNotFound, never with an error.
const viewerName = computed(() => {
  const v = route.query.viewerName
  return typeof v === 'string' && v ? v : null
})

const { data: expense, status, error } = await useAsyncData(
  `expense-me-${token}`,
  () => getExpenseSummary(token, viewerName.value),
  { watch: [viewerName] },
)

const linkLevel = useLinkLevel()
watchEffect(() => {
  linkLevel.value = expense.value?.level ?? null
})

const round = computed(() => (expense.value ? isRound(expense.value) : false))
const me = computed(() => (expense.value ? findMe(expense.value) : null))
const state = computed(() =>
  expense.value
    ? myPartState({
        level: expense.value.level,
        viewerName: viewerName.value,
        viewerNotFound: expense.value.viewerNotFound,
        me: me.value,
        payerName: expense.value.payerName,
        personal: expense.value.personal === true,
      })
    : null,
)

// The language travels with the name, so a reload or a shared URL keeps it.
const lang = useLang()

// Move focus to the answer after a name is picked, so keyboard and screen
// reader users are not left on a button that no longer exists.
const answer = ref<HTMLElement | null>(null)
async function pick(name: string) {
  await navigateTo({ query: { viewerName: name, ...(route.query.lang ? { lang: lang.value } : {}) } })
  await nextTick()
  answer.value?.focus()
}

// The preview speaks the language the link was shared in (see the recap page).
const { public: { siteUrl } } = useRuntimeConfig()
const link = useLinkLang(() => expense.value?.language)
const preview = computed(() => (round.value ? 'round' : 'expense'))
useSeoMeta({
  title: () => (round.value ? t.value.me.seoContribution : t.value.me.seoShare),
  ogTitle: () =>
    expense.value
      ? link.t.value.me.ogYourShare(round.value ? link.t.value.me.ogRound(expense.value.round!.roundNumber) : expense.value.description)
      : link.t.value.seo.recapTallyno,
  ogDescription: () => (expense.value ? link.t.value.me.ogGroup(expense.value.groupName) : ''),
  ogImage: () => (expense.value ? new URL(previewImagePath(preview.value, link.lang.value), siteUrl).href : undefined),
  ogImageWidth: () => (expense.value ? PREVIEW_SIZE.width : undefined),
  ogImageHeight: () => (expense.value ? PREVIEW_SIZE.height : undefined),
  ogImageAlt: () => (expense.value ? link.t.value.seo.previewAlt[preview.value] : undefined),
})
</script>

<template>
  <SummarySkeleton v-if="status === 'pending' && !expense" />
  <SummaryState v-else-if="error || !expense" :status="error?.statusCode" />

  <div v-else class="space-y-6">
    <OpenInApp pos="my_share" />
    <SummaryHeader :expense="expense" />

    <!-- Who are you? -->
    <section v-if="state === 'pick-name' || state === 'unknown-name'">
      <p v-if="state === 'unknown-name'" role="alert" class="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
        {{ t.me.unknownName }}
      </p>
      <h2 class="text-2xl font-bold">{{ t.me.whoAreYou }}</h2>
      <p class="mt-1 text-ink-2">{{ t.me.pickName }}</p>
      <!-- One column that never grows past the screen: a long name is cut. -->
      <ul class="mt-3 grid grid-cols-1 gap-2">
        <li v-for="p in expense.participants" :key="p.id" class="min-w-0">
          <button
            type="button"
            class="surface tappable w-full flex items-center gap-3 px-4 py-3 text-left font-semibold"
            @click="pick(p.name)"
          >
            <MemberAvatar :name="p.name" />
            <span class="flex-1 min-w-0 truncate">{{ p.name }}</span>
            <AppIcon name="chevron" :size="20" class="shrink-0 text-petrol-600" />
          </button>
        </li>
      </ul>
    </section>

    <!-- What I owe -->
    <template v-else-if="(state === 'owes' || state === 'settled' || state === 'is-payer') && me">
      <section
        ref="answer"
        tabindex="-1"
        class="rounded-[1.25rem] p-5 sm:p-6 outline-none"
        :class="state === 'owes' ? 'bg-petrol-900 text-white' : 'bg-emerald-50 border border-emerald-200 text-emerald-900'"
      >
        <h2 class="text-sm" :class="state === 'owes' ? 'text-petrol-200' : 'text-emerald-800'">
          {{ t.me.lineTitle(me.name, round) }}
        </h2>
        <p class="mt-1 amount font-display text-5xl font-bold tracking-tight">{{ format.amount(me.amount ?? 0, expense.currency) }}</p>
        <p class="mt-2" :class="state === 'owes' ? 'text-petrol-100' : ''">
          <template v-if="state === 'is-payer'">{{ t.me.isPayer }}</template>
          <template v-else-if="state === 'settled'">{{ t.me.settled }}</template>
          <template v-else>{{ t.me.owes(expense.payerName) }}</template>
        </p>
      </section>

      <template v-if="state === 'owes'">
        <PayInstructions
          v-if="expense.payeePhone"
          :payee-name="expense.payerName"
          :payee-phone="expense.payeePhone"
          :amount="me.amount"
          :currency="expense.currency"
        />
        <TellPayee
          v-if="expense.payeePhone"
          :payee-name="expense.payerName"
          :payee-phone="expense.payeePhone"
          :amount="me.amount != null ? format.amount(me.amount, expense.currency) : null"
          :description="expense.description"
          :round="round ? { number: expense.round!.roundNumber, group: expense.groupName } : null"
        />
      </template>

      <p v-if="!expense.personal" class="text-sm">
        <NuxtLink :to="{ query: route.query.lang ? { lang: lang } : {} }" class="font-semibold text-petrol-700 underline decoration-petrol-700/35 decoration-[1.5px] underline-offset-[0.22em] hover:decoration-current">
          {{ t.me.notMe }}
        </NuxtLink>
      </p>
    </template>

    <!-- SOCIAL link: no individual amount, but the payee and the progress are known -->
    <template v-else>
      <ProgressCard :progress="expense.progress" :pending-amount="null" :currency="expense.currency" :round="round" />
      <PayInstructions
        v-if="expense.payeePhone && expense.progress.pending > 0"
        :payee-name="expense.payerName"
        :payee-phone="expense.payeePhone"
        :currency="expense.currency"
      />
      <p class="text-sm text-ink-2">
        {{ t.me.socialNote(expense.payerName) }}
      </p>
    </template>

    <InstallCta :text="state === 'owes' ? t.me.installCtaOwes : t.expense.installCta" />
  </div>
</template>
