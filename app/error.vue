<script setup lang="ts">
import type { NuxtError } from '#app'

/** Unknown pages and crashes, in the site's own frame instead of Nuxt's default screen. */
const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)
const t = useT()

useSeoMeta({
  title: () => (notFound.value ? t.value.seo.notFound : t.value.seo.error),
  robots: 'noindex, nofollow',
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <StateMessage
        v-if="notFound"
        :code="404"
        :title="t.errorPage.notFoundTitle"
        :text="t.errorPage.notFoundText"
      />
      <StateMessage
        v-else
        :code="error.statusCode"
        :title="t.errorPage.crashTitle"
        :text="t.errorPage.crashText"
      />
    </NuxtLayout>
  </UApp>
</template>
