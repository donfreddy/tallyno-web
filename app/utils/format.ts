import { INTL_LOCALE, type Lang } from '../i18n/lang'

/**
 * An amount as the app writes it: no decimals, the currency after the
 * number in both languages ("6 400 FCFA", "6,400 FCFA").
 */
export function formatAmount(amount: number, currency = 'XAF', lang: Lang = 'fr'): string {
  const locale = INTL_LOCALE[lang]
  if (lang === 'fr') {
    return new Intl.NumberFormat(locale, { currency, style: 'currency', maximumFractionDigits: 0 }).format(amount)
  }
  // en-GB puts the symbol first ("FCFA 6,400"): the app keeps it after.
  const symbol = new Intl.NumberFormat(locale, { currency, style: 'currency' })
    .formatToParts(0)
    .find(p => p.type === 'currency')?.value ?? currency
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount)
  return `${number}\u00A0${symbol}`
}

export function formatDate(isoString: string, lang: Lang = 'fr'): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    // Due dates are Cameroon dates: a UTC server would print the day before.
    timeZone: 'Africa/Douala',
  }).format(new Date(isoString))
}

/**
 * A full date, year included: "29 décembre 2026", "29 December 2026".
 * French writes the first of the month "1er", as the paper does: the two
 * are read side by side.
 */
export function formatDay(isoString: string, lang: Lang = 'fr'): string {
  const day = new Intl.DateTimeFormat(INTL_LOCALE[lang], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Douala',
  }).format(new Date(isoString))
  return lang === 'fr' ? day.replace(/^1 /, '1er ') : day
}

export function getInitials(name: string): string {
  return name.split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2)
}
