import type { Lang } from './lang'
import type { SummaryLevel } from '../types/summary'

/**
 * Every text of the recap pages. French is the source; English follows the
 * app's English tone guide (TALLYNO_TONE_EN.md in tallyno-mobile): "you",
 * contractions, no blame, British spelling, its glossary (round, pot,
 * contribution, summary). `Messages` is the French shape, so a text missing
 * in English does not compile.
 *
 * One message per sentence where the order of words can differ; a sentence
 * that wraps a highlighted value is split around it, at a place both
 * languages share.
 */
const fr = {
  seo: {
    title: 'Récap partagé',
    description: 'Le récap d\'une dépense ou d\'une tontine partagé avec Tallyno.',
    recap: 'Récap',
    recapTallyno: 'Récap Tallyno',
    notFound: 'Page introuvable',
    error: 'Erreur',
  },
  layout: {
    skipToContent: 'Aller au contenu',
    brandLabel: 'Tallyno, découvrir l\'app',
    installApp: 'Installer l\'app',
    custodyStrong: 'Tallyno ne détient ni ne transfère aucun fonds.',
    custodyRest: 'L\'argent passe directement entre vous, par Mobile Money ou en espèces.',
    footerNav: 'Liens Tallyno',
    discover: 'Découvrir Tallyno',
    terms: 'Conditions',
    privacy: 'Confidentialité',
    copyright: (year: number) => `© ${year} Tallyno, un produit Lehmora Labs.`,
  },
  common: {
    copy: 'Copier',
    copied: 'Copié',
    copyLink: 'Copier le lien',
    linkCopied: 'Lien copié',
    shareOnWhatsApp: 'Partager sur WhatsApp',
    sendToGroup: 'Envoyer dans le groupe',
    installFree: 'Installer Tallyno, c\'est gratuit',
    openInApp: 'Ouvrir dans l\'app Tallyno',
    errorCode: (code: number) => `Erreur ${code}`,
    loading: 'Chargement du récap',
    confirmed: 'Confirmé',
    pending: 'En attente',
  },
  errorPage: {
    notFoundTitle: 'Cette page n\'existe pas',
    notFoundText: 'Vérifie que le lien reçu est complet, ou demande-le à nouveau au groupe.',
    crashTitle: 'Quelque chose s\'est mal passé',
    crashText: 'Nous n\'arrivons pas à afficher cette page. Réessaie dans quelques minutes.',
  },
  state: {
    expiredTitle: 'Ce lien n\'est plus actif',
    expiredText:
      'Il a expiré (les liens de récap restent ouverts 7 jours) ou la personne qui l\'a envoyé l\'a désactivé. Demande un nouveau lien au groupe, ou retrouve tout dans l\'app.',
    notFoundTitle: 'Récap introuvable',
    notFoundText: 'Ce lien ne correspond à aucun récap. Vérifie qu\'il est complet, ou demande-le à nouveau au groupe.',
    unavailableTitle: 'Récap indisponible pour le moment',
    unavailableText: 'Nous n\'arrivons pas à charger ce récap. Réessaie dans quelques minutes.',
  },
  header: {
    round: (n: number) => `Tour ${n}`,
    receivedBy: 'Reçu par',
    payBefore: (date: string) => `à payer avant le ${date}.`,
    advancedBy: 'avancés par',
    onDate: (date: string) => `le ${date}.`,
    amended: (n: number) =>
      `${n === 1 ? 'Corrigée une fois' : `Corrigée ${n} fois`}. L'historique des corrections est dans l'app.`,
  },
  progress: {
    label: 'Avancement',
    contributionsConfirmed: 'Versements confirmés',
    paymentsConfirmed: 'Paiements confirmés',
    allSettled: 'Tout est réglé',
    of: (total: number) => `sur ${total}`,
    valueText: (confirmed: number, total: number) => `${confirmed} sur ${total}`,
    pending: (n: number) => `${n} en attente`,
    thatIs: ', soit ',
  },
  pay: {
    title: (name: string) => `Payer ${name}`,
    how: 'Par MTN MoMo ou Orange Money, depuis ton téléphone.',
    momoNumber: 'Numéro Mobile Money',
    amount: 'Montant',
    straightTo: (name: string) => `L'argent va directement à ${name}. Tallyno ne le reçoit jamais.`,
  },
  expense: {
    seoRound: (n: number, group: string) => `Tour ${n}, ${group}`,
    ogRound: (n: number, recipient: string) => `Tour ${n} : ${recipient} reçoit`,
    ogExpense: (description: string, amount: string) => `${description} : ${amount}`,
    confirmedOf: (confirmed: number, total: number, round: boolean) =>
      `${confirmed} sur ${total} ${round ? 'versements' : 'paiements'} confirmés`,
    shareTitle: 'Partager ce récap',
    installCta: 'Avec l\'app, tu déclares tes paiements et tu suis tous tes groupes.',
    /** The link to the personal page. A SOCIAL link carries no one's amount: it only promises how to pay. */
    payLink: (level: SummaryLevel, round: boolean): string => {
      if (level === 'SOCIAL') return round ? 'Comment payer mon versement' : 'Comment payer'
      return round ? 'Voir mon versement et comment payer' : 'Voir ma part et comment payer'
    },
  },
  me: {
    seoContribution: 'Mon versement',
    seoShare: 'Ma part',
    ogYourShare: (what: string) => `Ta part : ${what}`,
    ogRound: (n: number) => `tour ${n}`,
    ogGroup: (group: string) => `${group}, sur Tallyno`,
    unknownName: 'Ce nom ne fait pas partie de ce récap. Choisis le tien dans la liste.',
    whoAreYou: 'Qui es-tu ?',
    pickName: 'Choisis ton nom pour voir ta part.',
    lineTitle: (name: string, round: boolean) => `${name}, ${round ? 'ton versement pour ce tour' : 'ta part'}`,
    isPayer: 'Rien à payer : c\'est toi qui as avancé cette dépense.',
    settled: 'C\'est réglé : ton paiement est confirmé.',
    owes: (payer: string) => `Tu dois encore payer ${payer}.`,
    afterPayRound: (recipient: string) =>
      `Une fois payé, préviens ${recipient} ou l'organisateur de la tontine : ton paiement est confirmé dans Tallyno.`,
    afterPayExpense: (payer: string) => `Une fois payé, préviens ${payer} : c'est ${payer} qui confirme dans Tallyno.`,
    declareInApp: 'Avec l\'app, tu déclares ton paiement toi-même.',
    notMe: 'Ce n\'est pas moi',
    socialNote: (payer: string) =>
      `Ce lien montre l'avancement du groupe, pas la part de chacun. Ton montant est dans l'app Tallyno, ou demande ton lien personnel à ${payer}.`,
  },
  group: {
    seoTitle: (group: string) => `Bilan, ${group}`,
    seoFallback: 'Bilan',
    ogTitle: (group: string) => `Bilan du groupe ${group}`,
    ogDescription: (amount: string, members: number) =>
      `${amount} de dépenses, ${members} ${members > 1 ? 'membres' : 'membre'}`,
    eyebrow: 'Bilan du groupe',
    members: (n: number) => `${n} ${n > 1 ? 'membres' : 'membre'}`,
    inExpenses: 'de dépenses.',
    toBePaidBack: 'À recevoir',
    stillToPay: 'Doit encore payer',
    upToDate: 'À jour',
    settleTitle: 'Pour que tout le monde soit à jour',
    pays: 'paie',
    fewestTransfers: 'Le minimum de transferts pour solder le groupe.',
    everyoneSettled: 'Tout le monde est à jour.',
    socialNote: 'Ce lien montre les membres du groupe, pas les soldes. Les soldes de chacun sont dans l\'app Tallyno.',
    shareTitle: 'Partager ce bilan',
    installCta: 'Avec l\'app, tu ajoutes les dépenses et tu suis tous tes groupes.',
  },
}

export type Messages = typeof fr

const en: Messages = {
  seo: {
    title: 'Shared summary',
    description: 'The summary of an expense or a tontine, shared with Tallyno.',
    recap: 'Summary',
    recapTallyno: 'Tallyno summary',
    notFound: 'Page not found',
    error: 'Error',
  },
  layout: {
    skipToContent: 'Skip to content',
    brandLabel: 'Tallyno, discover the app',
    installApp: 'Get the app',
    custodyStrong: 'Tallyno never holds or moves any money.',
    custodyRest: 'The money goes straight between you, by Mobile Money or in cash.',
    footerNav: 'Tallyno links',
    discover: 'Discover Tallyno',
    terms: 'Terms',
    privacy: 'Privacy',
    copyright: year => `© ${year} Tallyno, a Lehmora Labs product.`,
  },
  common: {
    copy: 'Copy',
    copied: 'Copied',
    copyLink: 'Copy the link',
    linkCopied: 'Link copied',
    shareOnWhatsApp: 'Share on WhatsApp',
    sendToGroup: 'Send to the group',
    installFree: 'Get Tallyno, it\'s free',
    openInApp: 'Open in the Tallyno app',
    errorCode: code => `Error ${code}`,
    loading: 'Loading the summary',
    confirmed: 'Confirmed',
    pending: 'Pending',
  },
  errorPage: {
    notFoundTitle: 'This page doesn\'t exist',
    notFoundText: 'Check that the link you got is complete, or ask the group for it again.',
    crashTitle: 'Something went wrong',
    crashText: 'We can\'t show this page right now. Try again in a few minutes.',
  },
  state: {
    expiredTitle: 'This link is no longer active',
    expiredText:
      'It has expired (summary links stay open for 7 days) or the person who sent it turned it off. Ask the group for a new link, or find everything in the app.',
    notFoundTitle: 'Summary not found',
    notFoundText: 'This link doesn\'t match any summary. Check that it\'s complete, or ask the group for it again.',
    unavailableTitle: 'Summary unavailable right now',
    unavailableText: 'We can\'t load this summary. Try again in a few minutes.',
  },
  header: {
    round: n => `Round ${n}`,
    receivedBy: 'Received by',
    payBefore: date => `to pay by ${date}.`,
    advancedBy: 'paid by',
    onDate: date => `on ${date}.`,
    amended: n =>
      `${n === 1 ? 'Corrected once' : `Corrected ${n} times`}. The history of corrections is in the app.`,
  },
  progress: {
    label: 'Progress',
    contributionsConfirmed: 'Contributions confirmed',
    paymentsConfirmed: 'Payments confirmed',
    allSettled: 'All settled',
    of: total => `of ${total}`,
    valueText: (confirmed, total) => `${confirmed} of ${total}`,
    pending: n => `${n} pending`,
    thatIs: ', that\'s ',
  },
  pay: {
    title: name => `Pay ${name}`,
    how: 'With MTN MoMo or Orange Money, from your phone.',
    momoNumber: 'Mobile Money number',
    amount: 'Amount',
    straightTo: name => `The money goes straight to ${name}. Tallyno never receives it.`,
  },
  expense: {
    seoRound: (n, group) => `Round ${n}, ${group}`,
    ogRound: (n, recipient) => `Round ${n}: ${recipient} gets the pot`,
    ogExpense: (description, amount) => `${description}: ${amount}`,
    confirmedOf: (confirmed, total, round) => `${confirmed} of ${total} ${round ? 'contributions' : 'payments'} confirmed`,
    shareTitle: 'Share this summary',
    installCta: 'With the app, you say when you\'ve paid and follow all your groups.',
    payLink: (level, round) => {
      if (level === 'SOCIAL') return round ? 'How to pay my contribution' : 'How to pay'
      return round ? 'See my contribution and how to pay' : 'See my share and how to pay'
    },
  },
  me: {
    seoContribution: 'My contribution',
    seoShare: 'My share',
    ogYourShare: what => `Your share: ${what}`,
    ogRound: n => `round ${n}`,
    ogGroup: group => `${group}, on Tallyno`,
    unknownName: 'This name isn\'t part of this summary. Pick yours from the list.',
    whoAreYou: 'Who are you?',
    pickName: 'Pick your name to see your share.',
    lineTitle: (name, round) => `${name}, ${round ? 'your contribution for this round' : 'your share'}`,
    isPayer: 'Nothing to pay: you paid for this expense.',
    settled: 'All settled: your payment is confirmed.',
    owes: payer => `You still have to pay ${payer}.`,
    afterPayRound: recipient =>
      `Once you've paid, tell ${recipient} or the organiser of the tontine: your payment gets confirmed in Tallyno.`,
    afterPayExpense: payer => `Once you've paid, tell ${payer}: ${payer} confirms it in Tallyno.`,
    declareInApp: 'With the app, you say you\'ve paid yourself.',
    notMe: 'That\'s not me',
    socialNote: payer =>
      `This link shows how the group is doing, not each person's share. Your amount is in the Tallyno app, or ask ${payer} for your personal link.`,
  },
  group: {
    seoTitle: group => `Summary, ${group}`,
    seoFallback: 'Summary',
    ogTitle: group => `Summary of the group ${group}`,
    ogDescription: (amount, members) => `${amount} in expenses, ${members} ${members === 1 ? 'member' : 'members'}`,
    eyebrow: 'Group summary',
    members: n => `${n} ${n === 1 ? 'member' : 'members'}`,
    inExpenses: 'in expenses.',
    toBePaidBack: 'To be paid back',
    stillToPay: 'Still to pay',
    upToDate: 'Up to date',
    settleTitle: 'To get everyone up to date',
    pays: 'pays',
    fewestTransfers: 'The fewest transfers to settle the group.',
    everyoneSettled: 'Everyone is up to date.',
    socialNote: 'This link shows the members of the group, not the balances. Everyone\'s balance is in the Tallyno app.',
    shareTitle: 'Share this summary',
    installCta: 'With the app, you add expenses and follow all your groups.',
  },
}

export const MESSAGES: Record<Lang, Messages> = { fr, en }
