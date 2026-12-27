import type { Lang } from '~/i18n/lang'

/** The kinds of recap, each with its own WhatsApp preview image. */
export type PreviewKind = 'expense' | 'round' | 'group'

/** The size of every image in public/og/, as Open Graph wants it said. */
export const PREVIEW_SIZE = { width: 1200, height: 630 } as const

/**
 * The preview image of a recap (public/og/), in the language the link was
 * shared in: the group reads it in the WhatsApp thread, not the reader.
 */
export function previewImagePath(kind: PreviewKind, lang: Lang): string {
  return `/og/${kind}-${lang}.jpg`
}
