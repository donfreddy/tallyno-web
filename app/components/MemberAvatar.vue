<script setup lang="ts">
/** Initials in a circle, like the app's avatars. Decorative: the name sits beside it. */
defineProps<{ name: string }>()
</script>

<template>
  <span
    class="size-10 shrink-0 grid place-items-center rounded-full bg-petrol-50 text-petrol-800 font-display text-sm font-bold"
    aria-hidden="true"
  >
    {{ getInitials(name) }}
  </span>
</template>
