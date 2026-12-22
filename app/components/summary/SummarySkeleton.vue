<script setup lang="ts">
const t = useT()
</script>

<template>
  <!-- Shaped like the recap it stands for: header, progress band, list. -->
  <div class="motion-safe:animate-pulse space-y-6" aria-busy="true" :aria-label="t.common.loading">
    <div class="space-y-3">
      <div class="h-4 w-32 rounded-full bg-line" />
      <div class="h-9 w-60 rounded-lg bg-line" />
      <div class="h-4 w-72 max-w-full rounded-full bg-line" />
    </div>
    <div class="h-36 rounded-[1.25rem] bg-petrol-900/90" />
    <div class="surface divide-y divide-line">
      <div v-for="i in 3" :key="i" class="flex items-center gap-3 px-4 py-3.5">
        <div class="size-10 rounded-full bg-line" />
        <div class="flex-1 space-y-2">
          <div class="h-3.5 w-32 rounded-full bg-line" />
          <div class="h-3 w-20 rounded-full bg-line" />
        </div>
      </div>
    </div>
  </div>
</template>
