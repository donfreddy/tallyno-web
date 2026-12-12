<script setup lang="ts">
import type { NuxtError } from '#app'

/** Unknown pages and crashes, in the site's own frame instead of Nuxt's default screen. */
const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: () => (notFound.value ? 'Page introuvable' : 'Erreur'),
  robots: 'noindex, nofollow',
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <StateMessage
        v-if="notFound"
        :code="404"
        title="Cette page n'existe pas"
        text="Vérifie que le lien reçu est complet, ou demande-le à nouveau au groupe."
      />
      <StateMessage
        v-else
        :code="error.statusCode"
        title="Quelque chose s'est mal passé"
        text="Nous n'arrivons pas à afficher cette page. Réessaie dans quelques minutes."
      />
    </NuxtLayout>
  </UApp>
</template>
