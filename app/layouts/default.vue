<script setup lang="ts">
const { public: { marketingUrl } } = useRuntimeConfig()
const installUrl = new URL('/telecharger/', marketingUrl).href
const termsUrl = new URL('/conditions/', marketingUrl).href
const privacyUrl = new URL('/confidentialite/', marketingUrl).href
const year = new Date().getFullYear()
</script>

<template>
  <div class="min-h-dvh flex flex-col">
    <a href="#main" class="skip-link">Aller au contenu</a>

    <!-- Same bar as the marketing site: translucent petrol, blurred, sticky. -->
    <header
      class="sticky top-0 z-50 border-b border-white/10 bg-petrol-900/92 backdrop-blur-md text-white [&_:focus-visible]:outline-petrol-300"
    >
      <div class="max-w-xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
        <a
          :href="marketingUrl"
          rel="noopener"
          class="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight"
          aria-label="Tallyno, découvrir l'app"
        >
          <BrandMark :size="30" tone="light" />
          Tallyno
        </a>
        <a :href="installUrl" rel="noopener" class="btn btn-sm bg-white text-petrol-900 hover:bg-petrol-50">
          Installer l'app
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
          <span><strong class="font-semibold">Tallyno ne détient ni ne transfère aucun fonds.</strong> L'argent passe
            directement entre vous, par Mobile Money ou en espèces.</span>
        </p>
        <nav aria-label="Liens Tallyno" class="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-semibold">
          <a :href="marketingUrl" rel="noopener" class="text-petrol-700 hover:text-petrol-900">Découvrir Tallyno</a>
          <a :href="termsUrl" rel="noopener" class="hover:text-ink">Conditions</a>
          <a :href="privacyUrl" rel="noopener" class="hover:text-ink">Confidentialité</a>
        </nav>
        <p class="mt-4 text-xs">© {{ year }} Tallyno, un produit Lehmora Labs.</p>
      </div>
    </footer>
  </div>
</template>
