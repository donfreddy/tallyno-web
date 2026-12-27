<script setup lang="ts">
/**
 * For a reader who already has the app: open this recap in it, on the same
 * expense, round or group. Android only, the one platform with the app; the
 * download page takes over when it is not installed.
 */
defineProps<{ pos: 'recap' | 'my_share' | 'group' }>()
const t = useT()
const isAndroid = useIsAndroid()
const route = useRoute()
const marketing = useMarketingUrl()
const { public: { siteUrl } } = useRuntimeConfig()
const href = computed(() =>
  androidOpenLinkUrl(new URL(route.path, siteUrl).href, withProvenance(marketing('download'), 'web')),
)
</script>

<template>
  <a
    v-if="isAndroid"
    :href="href"
    rel="noopener"
    data-track="open_app_click"
    :data-pos="pos"
    data-target="app"
    class="surface tappable flex items-center justify-between gap-3 px-4 py-3 text-sm"
  >
    <span class="min-w-0">
      <span class="text-ink-2">{{ t.common.haveApp }}</span>
      {{ ' ' }}
      <strong class="whitespace-nowrap font-semibold text-petrol-700">{{ t.common.openInAppShort }}</strong>
    </span>
    <AppIcon name="chevron" :size="18" class="shrink-0 text-petrol-600" />
  </a>
</template>
