<script setup lang="ts">
import { firstName, whatsappMessageUrl } from '~/utils/summary-view'

/**
 * After the payment details: say it is paid, without leaving the page.
 * An expense's message goes to the number of the person who advanced it
 * (their Mobile Money number, maybe not on WhatsApp: the message can be
 * copied too). A round's number may be the treasurer's while the name is
 * the beneficiary's, so its message names no one and WhatsApp asks for
 * the chat.
 */
const props = defineProps<{
  payeeName: string
  payeePhone: string | null
  /** Already formatted with its currency; null when the page does not know it. */
  amount: string | null
  description: string
  round: { number: number; group: string } | null
}>()

const t = useT()
const copied = ref(false)
const payee = computed(() => firstName(props.payeeName))
const message = computed(() =>
  props.round
    ? t.value.tell.round(props.round.number, props.round.group, props.amount)
    : t.value.tell.expense(payee.value, props.description, props.amount),
)
const link = computed(() => whatsappMessageUrl(props.round ? null : props.payeePhone, message.value))

async function copyMessage() {
  try {
    await navigator.clipboard.writeText(message.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  }
  catch {
    // Clipboard blocked: the WhatsApp button still carries the message.
  }
}
</script>

<template>
  <section class="grid gap-2">
    <p class="text-ink-2">{{ round ? t.tell.questionRound : t.tell.question(payee) }}</p>
    <a
      :href="link"
      target="_blank"
      rel="noopener noreferrer"
      data-track="tell_payee_click"
      data-target="whatsapp"
      class="btn w-full bg-[#17803f] hover:bg-[#146c35] text-white"
    >
      <svg class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.5 5 5.2-1.4A9.9 9.9 0 1 0 12.04 2Zm5.8 14.1c-.25.7-1.45 1.33-2 1.38-.53.08-1.2.11-1.94-.12a17.6 17.6 0 0 1-1.75-.65c-3.08-1.33-5.1-4.44-5.25-4.65-.15-.2-1.25-1.66-1.25-3.17s.79-2.25 1.07-2.56c.28-.3.62-.38.82-.38h.6c.19 0 .45-.07.7.53.25.62.87 2.13.94 2.28.08.16.13.34.03.55-.1.2-.15.33-.3.5l-.46.54c-.15.15-.31.32-.13.62.17.3.78 1.29 1.68 2.09 1.16 1.03 2.13 1.35 2.43 1.5.3.16.48.13.66-.07.18-.21.76-.89.97-1.2.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.22.58.35.07.12.07.72-.18 1.42Z" />
      </svg>
      {{ round ? t.tell.buttonRound : t.tell.button(payee) }}
    </a>
    <button
      type="button"
      class="btn btn-quiet w-full"
      :class="copied && 'text-settled'"
      data-track="tell_payee_click"
      data-target="copy"
      @click="copyMessage"
    >
      <AppIcon :name="copied ? 'check' : 'copy'" :size="20" />
      <span aria-live="polite">{{ copied ? t.tell.copied : t.tell.copy }}</span>
    </button>
  </section>
</template>
