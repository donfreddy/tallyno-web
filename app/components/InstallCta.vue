<script setup lang="ts">
defineProps<{ text: string }>()
const t = useT()
const marketing = useMarketingUrl()
const installUrl = computed(() => withProvenance(marketing('download'), 'web'))
</script>

<template>
  <!-- The marketing site's closing band, in miniature: petrol, white tile, one action. -->
  <aside class="rounded-[1.25rem] bg-petrol-900 text-white p-5 sm:p-6">
    <div class="flex items-start gap-3.5">
      <BrandMark :size="40" tone="light" />
      <p class="flex-1 text-petrol-50">{{ text }}</p>
    </div>
    <a :href="installUrl" rel="noopener" data-track="store_click" data-pos="recap" data-target="download" class="btn mt-4 w-full bg-white text-petrol-900 hover:bg-petrol-50">
      {{ t.common.installFree }}
    </a>
  </aside>
</template>
