import { pickLang } from '~/i18n/lang'

/**
 * Picks the language of the page on the server, before anything renders,
 * so the layout and the page agree; the browser gets it in the payload.
 */
export default defineNuxtPlugin(() => {
  const lang = useLang()
  if (import.meta.server) {
    const route = useRoute()
    lang.value = pickLang({
      query: route.query.lang,
      cookie: useCookie('lang').value,
      acceptLanguage: useRequestHeaders(['accept-language'])['accept-language'],
    })
  }
  useHead({ htmlAttrs: { lang } })
})
