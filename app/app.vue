<script setup lang="ts">
const { public: { siteUrl } } = useRuntimeConfig()
const t = useT()

useSeoMeta({
  title: () => t.value.seo.title,
  description: () => t.value.seo.description,
  ogImage: new URL('/og-default.png', siteUrl).href,
  ogSiteName: 'Tallyno',
  robots: 'noindex, nofollow',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
