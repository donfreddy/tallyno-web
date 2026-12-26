<script setup lang="ts">
/** Full-page message for expired, unknown or unreachable links, and for unknown pages. */
defineProps<{ title: string; text: string; code?: number }>()
const t = useT()
const marketing = useMarketingUrl()
const installUrl = computed(() => withProvenance(marketing('download'), 'web'))
const homeUrl = computed(() => marketing('home'))
// On Android the app can be opened when installed; elsewhere this is only
// a download link, and says so.
const isAndroid = useIsAndroid()
const appUrl = computed(() => (isAndroid.value ? androidOpenAppUrl(installUrl.value) : installUrl.value))
const appLabel = computed(() => (isAndroid.value ? t.value.common.openInApp : t.value.layout.installApp))
</script>

<template>
  <section class="surface px-6 pt-10 pb-8 text-center">
    <BrandMark :size="48" class="mx-auto" />
    <p v-if="code" class="mt-5 font-display text-sm font-bold tracking-wide text-petrol-600 amount">{{ t.common.errorCode(code) }}</p>
    <h1 class="mt-2 text-3xl font-bold tracking-tight">{{ title }}</h1>
    <p class="mt-3 text-ink-2 max-w-sm mx-auto">{{ text }}</p>
    <div class="mt-7 grid gap-2 sm:flex sm:justify-center">
      <a :href="appUrl" rel="noopener" data-track="open_app_click" data-pos="broken_link" :data-target="isAndroid ? 'app' : 'download'" class="btn btn-primary">{{ appLabel }}</a>
      <a :href="homeUrl" rel="noopener" class="btn btn-quiet">{{ t.layout.discover }}</a>
    </div>
  </section>
</template>
