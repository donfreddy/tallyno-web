<script setup lang="ts">
import { amountDue, findMe, isRound, myPartState, payeeOf } from '~/utils/summary-view'
import { PREVIEW_SIZE, previewImagePath } from '~/utils/preview'

const route = useRoute()
const token = route.params.token as string
const { getExpenseSummary } = useSummary()
const t = useT()
const format = useFormat()

// The viewer picks their row; it travels as ?viewerId= (two members can
// share a name). Links shared before carry ?viewerName=, still read. The
// server answers an unknown viewer with the list again and viewerNotFound,
// never with an error.
const queryText = (key: string) => {
  const v = route.query[key]
  return typeof v === 'string' && v ? v : null
}
const viewerId = computed(() => queryText('viewerId'))
const viewerName = computed(() => queryText('viewerName'))

const { data: expense, status, error } = await useAsyncData(
  `expense-me-${token}`,
  () => getExpenseSummary(token, { id: viewerId.value, name: viewerName.value }),
  { watch: [viewerId, viewerName] },
)

const linkLevel = useLinkLevel()
watchEffect(() => {
  linkLevel.value = expense.value?.level ?? null
})

// While the answer for a new pick is on its way, the data on screen is the
// previous one: never judge the new pick by it.
const loading = computed(() => status.value === 'pending')
const round = computed(() => (expense.value ? isRound(expense.value) : false))
const me = computed(() => (expense.value ? findMe(expense.value, { id: viewerId.value, name: viewerName.value }) : null))
const payee = computed(() => (expense.value ? payeeOf(expense.value) : null))
const state = computed(() =>
  expense.value
    ? myPartState({
        level: expense.value.level,
        viewerName: viewerId.value ?? viewerName.value,
        viewerNotFound: expense.value.viewerNotFound,
        me: me.value,
        payerName: expense.value.payerName,
        personal: expense.value.personal === true,
      })
    : null,
)
const asking = computed(() => state.value === 'pick-name' || state.value === 'unknown-name' || (loading.value && !!expense.value))
const due = computed(() => (me.value ? amountDue(me.value) : undefined))
// A split share the group's balance lowers: say the share was more.
const lowered = computed(() =>
  !!me.value && typeof me.value.due === 'number' && typeof me.value.amount === 'number' && me.value.due < me.value.amount,
)
const shown = computed(() => (state.value === 'owes' || state.value === 'sent' ? due.value : me.value?.amount) ?? 0)

// The language travels with the pick, so a reload or a shared URL keeps it.
const lang = useLang()

// Move focus to the answer once it has arrived, so keyboard and screen
// reader users are not left on a button that no longer exists.
const answer = ref<HTMLElement | null>(null)
const picked = ref(false)
async function pick(id: string) {
  picked.value = true
  await navigateTo({ query: { viewerId: id, ...(route.query.lang ? { lang: lang.value } : {}) } })
}
watch(status, async (now) => {
  if (now !== 'success' || !picked.value) return
  picked.value = false
  await nextTick()
  answer.value?.focus()
})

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

    <!-- Who are you? Kept on screen, inert, while a pick is loading. -->
    <section v-if="asking" :aria-busy="loading">
      <p v-if="state === 'unknown-name' && !loading" role="alert" class="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
        {{ t.me.unknownName }}
      </p>
      <h2 class="text-2xl font-bold">{{ t.me.whoAreYou }}</h2>
      <p class="mt-1 text-ink-2" aria-live="polite">{{ loading ? t.me.loading : t.me.pickName }}</p>
      <!-- One column that never grows past the screen: a long name is cut. -->
      <ul class="mt-3 grid grid-cols-1 gap-2" :class="loading && 'opacity-60'">
        <li v-for="p in expense.participants" :key="p.id" class="min-w-0">
          <button
            type="button"
            class="surface tappable w-full flex items-center gap-3 px-4 py-3 text-left font-semibold"
            :disabled="loading"
            @click="pick(p.id)"
          >
            <MemberAvatar :name="p.name" />
            <span class="flex-1 min-w-0 truncate">{{ p.name }}</span>
            <AppIcon name="chevron" :size="20" class="shrink-0 text-petrol-600" />
          </button>
        </li>
      </ul>
    </section>

    <!-- What I owe -->
    <template v-else-if="(state === 'owes' || state === 'sent' || state === 'settled' || state === 'is-payer') && me && payee">
      <section
        ref="answer"
        tabindex="-1"
        class="rounded-[1.25rem] p-5 sm:p-6 outline-none"
        :class="state === 'owes' ? 'bg-petrol-900 text-white' : 'bg-emerald-50 border border-emerald-200 text-emerald-900'"
      >
        <h2 class="text-sm" :class="state === 'owes' ? 'text-petrol-200' : 'text-emerald-800'">
          {{ t.me.lineTitle(me.name, round) }}
        </h2>
        <p class="mt-1 amount font-display text-5xl font-bold tracking-tight">{{ format.amount(shown, expense.currency) }}</p>
        <p class="mt-2" :class="state === 'owes' ? 'text-petrol-100' : ''">
          <template v-if="state === 'is-payer'">{{ t.me.isPayer }}</template>
          <template v-else-if="state === 'settled'">{{ t.me.settled }}</template>
          <template v-else-if="state === 'sent'">{{ t.me.sent(payee.name) }}</template>
          <template v-else-if="payee.role === 'TREASURER'">{{ t.me.owesTreasurer(payee.name) }}</template>
          <template v-else>{{ t.me.owes(payee.name) }}</template>
        </p>
        <p v-if="lowered && (state === 'owes' || state === 'sent')" class="mt-2 text-sm" :class="state === 'owes' ? 'text-petrol-200' : 'text-emerald-800'">
          {{ t.me.netNote(format.amount(me.amount ?? 0, expense.currency)) }}
        </p>
      </section>

      <template v-if="state === 'owes'">
        <PayInstructions
          v-if="payee.accounts.length"
          :payee="payee"
          :amount="due"
          :currency="expense.currency"
        />
        <TellPayee
          v-if="payee.accounts.length"
          :payee-name="payee.name"
          :payee-phone="payee.accounts[0]!.number"
          :amount="due != null ? format.amount(due, expense.currency) : null"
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
    <template v-else-if="payee">
      <ProgressCard :progress="expense.progress" :pending-amount="null" :currency="expense.currency" :round="round" />
      <PayInstructions
        v-if="payee.accounts.length && expense.progress.pending > 0"
        :payee="payee"
        :currency="expense.currency"
      />
      <p class="text-sm text-ink-2">
        {{ t.me.socialNote(payee.name) }}
      </p>
    </template>

    <InstallCta :text="state === 'owes' ? t.me.installCtaOwes : t.expense.installCta" />
  </div>
</template>
