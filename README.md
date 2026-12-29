# Tallyno Web

Public recap pages for people who do not have the Tallyno app. When a group shares a recap on WhatsApp, the link opens
here: the expense or tontine round, who has paid, and how to pay the right person by Mobile Money.

Tallyno never holds money. These pages only read what the group recorded in the app.

## Routes

| Route | What it shows |
| --- | --- |
| `/s/:token` | One expense or one tontine round: progress, and names with amounts on DETAILED links |
| `/s/:token/me` | The viewer's own share, what is left to send, and where to send it (PRIVATE links ask "who are you" unless the link is personal) |
| `/g/:token` | A group's balances and the minimum transfers to settle it |
| `/` | Redirects to the marketing site |

Links expire after 7 days (HTTP 410). Visibility follows the token level set in the app:

- `SOCIAL`: counts only, never who has not paid (same rule as the WhatsApp text);
- `DETAILED`: every name, status and amount;
- `PRIVATE`: names only, for the picker (no status, no amount), then only the chosen person's share. A link sent to one
  person answers for them without asking.

tallyno-api filters by level itself (`public-summary.service.ts`). This app's server filters its answer again
(`server/utils/recap.ts`) before anything reaches the browser, SSR payload included, so an older or faulty API build
never shows more than the link allows. The page rules live in `app/utils/summary-view.ts`. Both are unit tested.

The name picked on a PRIVATE or DETAILED link is self-declared: anyone holding a group link can pick any name. The link
itself is the access control. The picker sends the member's id (`viewerId`), so two members with the same name stay
apart; a name that looks like a phone number is masked by the API (`Membre •••456`).

"My share" asks what is really left to send. A share already declared and waiting for confirmation reads "sent,
waiting" and is not asked again. On a split expense the amount is the net debt: the share, capped by what the group
balance leaves to send to the person who advanced it. On a tontine round with a treasurer, the pot goes to the
treasurer's number, never the beneficiary's, and the beneficiary is asked their contribution like everyone else.

The API answer is pinned by fixtures: tallyno-api's `public-summary.contract.spec.ts` writes them from the real service
(`UPDATE_CONTRACT=1`), they are copied to `tests/fixtures/api/public-summary/`, and `tests/contract.test.ts` checks the
copy matches tallyno-api's when that checkout sits next to this one, then runs every page rule on them.

## Languages

The pages speak French and English, in the reader's language: `?lang=` first, then a `lang` cookie, then the browser's `Accept-Language`, else French (`app/i18n/lang.ts`, picked on the server by `app/plugins/lang.ts`). The marketing site sets its `lang` cookie on tallyno.com only, so this site does not receive it today. The footer links to the other language with `?lang=` on the same page, keeping the name picked on "my share" (`langSwitchHref`).

The text to share again comes from the API in the language the link was sent in. So does the WhatsApp preview: Open Graph title, description and image (`public/og/`, one per kind of recap and language, `app/utils/preview.ts`) follow the link's `language`, not the reader's, since the group reads the preview. Links that fail keep `og-default.png`.

On Android, a valid page offers to open the same recap in the app (`OpenInApp.vue`, an intent link to the same path, with the download page as fallback).

Every text lives in `app/i18n/messages.ts`: French is the source and English must have the same shape, or it does not compile. Read texts with `useT()`, amounts and dates with `useFormat()`, marketing links with `useMarketingUrl()` (its English pages are under `/en/`). English follows the app's tone guide (`TALLYNO_TONE_EN.md` in tallyno-mobile).

## Stack

- Nuxt 4 (SSR, so WhatsApp reads the Open Graph tags from the first HTML), no component library: the pages only display and copy. Nuxt UI was dropped on 2026-12-27: on an emulated low-end phone in 3G, the first paint came 0.24 s sooner and the page answered taps 0.33 s sooner, with 64 KB less to download, for the same pixels
- Tailwind CSS 4 with the petrol palette shared with the mobile app and the marketing site
- DM Sans, self-hosted through Fontsource
- A Nitro proxy (`server/api`) to the NestJS public endpoints, so the browser never calls the API directly

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `NUXT_API_BASE` | `http://localhost:3000` | tallyno-api base URL (server side only) |
| `NUXT_PUBLIC_SITE_URL` | `https://app.tallyno.com` | Public origin of this app, for Open Graph URLs |
| `NUXT_PUBLIC_MARKETING_URL` | `https://tallyno.com` | Marketing site, target of `/` and of the install buttons |

## Development

```bash
pnpm install
pnpm dev          # http://localhost:3003
pnpm test         # unit tests (Vitest)
pnpm typecheck
pnpm build && node .output/server/index.mjs
```

Every response carries `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer`, `Cache-Control: private,
no-store` and `frame-ancestors 'none'`: recaps contain names and amounts, and the token in the URL is the only access
control. Upstream errors are mapped to 404, 410 or 502 without the API's URL or message.
