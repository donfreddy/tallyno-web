<script setup lang="ts">
/**
 * A value with a copy button, for numbers people retype in their Mobile
 * Money app. [track] names the value in the copy_click event (never the
 * value itself).
 */
const props = defineProps<{ label: string; display: string; value: string; track?: string }>()

const copied = ref(false)
const t = useT()

async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  }
  catch {
    // Clipboard blocked (insecure context, old browser): the value stays visible.
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3.5">
    <div class="min-w-0">
      <p class="text-sm text-ink-2">{{ label }}</p>
      <p class="amount font-display text-xl font-bold tracking-tight">{{ display }}</p>
    </div>
    <button
      type="button"
      class="btn btn-sm btn-quiet shrink-0"
      :class="copied && 'text-settled'"
      :data-track="track ? 'copy_click' : undefined"
      data-pos="pay"
      :data-target="track"
      @click="copy"
    >
      <AppIcon :name="copied ? 'check' : 'copy'" :size="18" />
      <span aria-live="polite">{{ copied ? t.common.copied : t.common.copy }}</span>
    </button>
  </div>
</template>
