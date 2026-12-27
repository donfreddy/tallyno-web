<script setup lang="ts">
import { langSwitchHref, otherLang } from '~/i18n/lang'

const t = useT()
const marketing = useMarketingUrl()
const homeUrl = computed(() => marketing('home'))
const installUrl = computed(() => withProvenance(marketing('download'), 'web'))
const termsUrl = computed(() => marketing('terms'))
const privacyUrl = computed(() => marketing('privacy'))
const year = new Date().getFullYear()

// The other language: a full load with ?lang=, which plugins/lang.ts reads
// first. No cookie: the choice lasts while the reader moves between the
// recap and their share, which is all a recap needs.
const lang = useLang()
const route = useRoute()
const switchTo = computed(() => otherLang(lang.value))
const switchUrl = computed(() => langSwitchHref(route.path, route.query, switchTo.value))
</script>

<template>
  <div class="min-h-dvh flex flex-col">
    <a href="#main" class="skip-link">{{ t.layout.skipToContent }}</a>

    <!-- Same bar as the marketing site: translucent petrol, blurred, sticky. -->
    <header
      class="sticky top-0 z-50 border-b border-white/10 bg-petrol-900/92 backdrop-blur-md text-white [&_:focus-visible]:outline-petrol-300"
    >
      <div class="max-w-xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
        <a
          :href="homeUrl"
          rel="noopener"
          class="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight"
          :aria-label="t.layout.brandLabel"
        >
          <BrandMark :size="30" tone="light" />
          Tallyno
        </a>
        <a :href="installUrl" rel="noopener" data-track="cta_click" data-pos="header" data-target="download" class="btn btn-sm bg-white text-petrol-900 hover:bg-petrol-50">
          {{ t.layout.installApp }}
        </a>
      </div>
    </header>

    <main id="main" tabindex="-1" class="flex-1 w-full max-w-xl mx-auto px-5 pt-8 pb-16 outline-none">
      <slot />
    </main>

    <footer class="border-t border-line bg-white">
      <div class="max-w-xl mx-auto px-5 pt-8 pb-10 text-sm text-ink-2">
        <p class="flex items-start gap-2.5 text-ink">
          <AppIcon name="shield" :size="20" class="shrink-0 text-petrol-600" />
          <span><strong class="font-semibold">{{ t.layout.custodyStrong }}</strong> {{ t.layout.custodyRest }}</span>
        </p>
        <nav :aria-label="t.layout.footerNav" class="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-semibold">
          <a :href="homeUrl" rel="noopener" class="text-petrol-700 hover:text-petrol-900">{{ t.layout.discover }}</a>
          <a :href="termsUrl" rel="noopener" class="hover:text-ink">{{ t.layout.terms }}</a>
          <a :href="privacyUrl" rel="noopener" class="hover:text-ink">{{ t.layout.privacy }}</a>
          <a :href="switchUrl" :hreflang="switchTo" :lang="switchTo" data-track="lang_switch" data-pos="footer" :data-target="switchTo" class="hover:text-ink">{{ t.layout.otherLang }}</a>
        </nav>
        <p class="mt-4 text-xs">{{ t.layout.copyright(year) }}</p>
      </div>
    </footer>
  </div>
</template>
