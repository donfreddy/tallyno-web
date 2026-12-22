<script setup lang="ts">
/** Maps an API error status to the message the visitor needs. */
const props = defineProps<{ status?: number }>()

// Keep the HTTP status honest for crawlers and link previews (410, 404, 502...).
if (import.meta.server) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, props.status && props.status >= 400 ? props.status : 502)
}

const t = useT()
const message = computed(() => {
  const s = t.value.state
  // Expired after 7 days, or turned off by the person who sent it.
  if (props.status === 410) return { title: s.expiredTitle, text: s.expiredText }
  if (props.status === 404) return { title: s.notFoundTitle, text: s.notFoundText }
  return { title: s.unavailableTitle, text: s.unavailableText }
})
</script>

<template>
  <StateMessage :title="message.title" :text="message.text" />
</template>
