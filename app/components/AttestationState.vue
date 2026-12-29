<script setup lang="ts">
/** Maps an API error status to what the person checking a paper needs to read. */
const props = defineProps<{ status?: number }>()

// Keep the HTTP status honest (404, 410, 502).
if (import.meta.server) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, props.status && props.status >= 400 ? props.status : 502)
}

const t = useT()
const message = computed(() => {
  const a = t.value.attestation
  if (props.status === 410) return { title: a.expiredTitle, text: a.expiredText }
  if (props.status === 404) return { title: a.notFoundTitle, text: a.notFoundText }
  return { title: a.unavailableTitle, text: a.unavailableText }
})
</script>

<template>
  <StateMessage :title="message.title" :text="message.text" />
</template>
