import { MARKETING_PATHS, type Lang } from '~/i18n/lang'
import { MESSAGES } from '~/i18n/messages'

/** The language of the page, picked once per request (plugins/lang.ts). */
export function useLang() {
  return useState<Lang>('lang', () => 'fr')
}

/** The texts of the page, in its language. */
export function useT() {
  const lang = useLang()
  return computed(() => MESSAGES[lang.value])
}

/** Amounts and dates written in the language of the page. */
export function useFormat() {
  const lang = useLang()
  return {
    amount: (amount: number, currency?: string) => formatAmount(amount, currency, lang.value),
    date: (iso: string) => formatDate(iso, lang.value),
    day: (iso: string) => formatDay(iso, lang.value),
  }
}

/** A page of the marketing site, in the language of the page. */
export function useMarketingUrl() {
  const lang = useLang()
  const { public: { marketingUrl } } = useRuntimeConfig()
  return (page: keyof (typeof MARKETING_PATHS)['fr']) => new URL(MARKETING_PATHS[lang.value][page], marketingUrl).href
}

/**
 * The language a link was shared in, its texts and its amounts: what the
 * group reads in the WhatsApp preview, whoever opens the page. The page's
 * language when the API does not say.
 */
export function useLinkLang(language: () => Lang | null | undefined) {
  const pageLang = useLang()
  const lang = computed<Lang>(() => language() ?? pageLang.value)
  return {
    lang,
    t: computed(() => MESSAGES[lang.value]),
    amount: (amount: number, currency?: string) => formatAmount(amount, currency, lang.value),
  }
}
