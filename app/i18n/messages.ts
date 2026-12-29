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
    /** What the WhatsApp preview image shows (public/og/). */
    previewAlt: {
      expense: 'Récap Tallyno : qui a payé, qui doit encore.',
      round: 'Récap Tallyno : qui a versé pour ce tour.',
      group: 'Récap Tallyno : le bilan du groupe, qui doit combien à qui.',
    },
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
    /** The other language, written in itself. */
    otherLang: 'English',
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
    haveApp: 'Tu as déjà Tallyno\u00a0?',
    openInAppShort: 'Ouvrir dans l\'app',
    errorCode: (code: number) => `Erreur ${code}`,
    loading: 'Chargement du récap',
    confirmed: 'Confirmé',
    pending: 'En attente',
    toConfirm: 'À confirmer',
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
    /** With a treasurer: the shares go to them, never to the beneficiary. */
    titleTreasurer: (name: string) => `Remettre au trésorier, ${name}`,
    momoNumber: 'Numéro Mobile Money',
    /** The next accounts of the same person. */
    otherNumber: 'Ou ce numéro',
    accountName: (name: string) => `Au nom de ${name}`,
    amount: 'Montant',
    /** The réunion's rule, the words of the round's WhatsApp text. */
    withFees: 'Envoie avec les frais de retrait.',
    straightTo: (name: string) => `L'argent va directement à ${name}. Tallyno ne le reçoit jamais.`,
    viaTreasurer: 'Le trésorier remet le pot au bénéficiaire. Tallyno ne reçoit jamais l\'argent.',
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
    owesTreasurer: (treasurer: string) => `À remettre au trésorier, ${treasurer}.`,
    /** Sent and waiting for the payee: no payment details, nothing to do. */
    sent: (payee: string) => `C'est envoyé : ${payee} doit encore le confirmer. Rien d'autre à faire.`,
    /** A split share the group's balance lowers: the big amount is what is left. */
    netNote: (share: string) => `Ta part de la dépense est de ${share}. Ce que tu as avancé dans le groupe est déjà déduit.`,
    loading: 'Chargement de ta part',
    notMe: 'Ce n\'est pas moi',
    socialNote: (payer: string) =>
      `Ce lien montre l'avancement du groupe, pas ta part. Demande ton montant à ${payer}, ou installe Tallyno pour le voir.`,
    /** Once the person owes: the next payment, declared without waiting for anyone. */
    installCtaOwes: 'La prochaine fois, déclare ton paiement toi-même, sans attendre personne.',
  },
  /**
   * Telling the payee, right under the payment details, on their own
   * number: the person who advanced an expense, a round's beneficiary, or
   * with a treasurer the treasurer. A round's message names no one, the
   * same words whoever receives it.
   */
  tell: {
    question: (payee: string) => `C'est payé ? Dis-le à ${payee} : c'est ${payee} qui confirme.`,
    questionRound: 'C\'est envoyé ? Dis-le sur WhatsApp : ton versement sera confirmé dans Tallyno.',
    button: (payee: string) => `Prévenir ${payee} sur WhatsApp`,
    copy: 'Copier le message',
    copied: 'Message copié',
    expense: (payee: string, description: string, amount: string | null) =>
      `Bonjour ${payee}, j'ai payé ma part${amount ? ` de ${amount}` : ''} pour « ${description} ». Tu peux confirmer dans Tallyno ?`,
    round: (round: number, group: string, amount: string | null) =>
      `Bonjour, j'ai envoyé mon versement${amount ? ` de ${amount}` : ''} pour le tour ${round} de « ${group} ». Tu peux confirmer dans Tallyno ?`,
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
  /**
   * The page a paper attestation is checked on (/a/:code). Its reader is
   * often outside the tontine (a landlord, another tontine, a lender): the
   * sentences state, and speak to nobody in particular. Any member prints
   * their own attestation, so the page never says the bureau attests: it
   * says what Tallyno recorded, and sends the reader to the signatures.
   */
  attestation: {
    seoTitle: 'Attestation enregistrée dans Tallyno',
    seoFallback: 'Vérifier une attestation',
    seoDescription: 'Vérifier une attestation de régularité émise avec Tallyno.',
    verified: 'Document enregistré dans Tallyno',
    verifiedText:
      'Ce document a été produit avec Tallyno, à partir des comptes de la tontine. Le numéro, les noms et les chiffres ci-dessous doivent être les mêmes que sur le papier.',
    title: 'Attestation de régularité',
    number: (code: string) => `N° ${code}`,
    intro: (group: string, member: string, since: string) =>
      `D'après les comptes de la tontine « ${group} » tenus dans Tallyno, ${member} en est membre depuis le ${since}.`,
    introNoDate: (group: string, member: string) =>
      `D'après les comptes de la tontine « ${group} » tenus dans Tallyno, ${member} en est membre.`,
    cyclesTitle: 'Ses cotisations, cycle par cycle',
    cycle: (n: number) => `Cycle ${n}`,
    period: (start: string, end: string) => `Du ${start} au ${end}`,
    periodRunning: (start: string) => `Depuis le ${start}, en cours`,
    due: 'Cotisations',
    onTime: 'À l\'heure',
    late: 'En retard',
    missed: 'Manquées',
    pending: 'À confirmer',
    owed: 'Cotisations dues le jour de l\'attestation',
    nothingOwed: 'Aucune',
    unconfirmed: 'dont déclarées, à confirmer par le bureau',
    finesOwed: 'Amendes non réglées',
    noFine: 'Aucune',
    bureau: 'Signataires prévus',
    signedNote:
      'L\'accord du bureau, c\'est sa signature sur le papier. Cette page ne la remplace pas : elle montre ce que Tallyno a enregistré.',
    issuedOn: (day: string) => `Émise le ${day}`,
    validUntil: (day: string) => `Vérifiable jusqu\'au ${day}`,
    snapshotNote:
      'Ces chiffres sont ceux du jour où l\'attestation a été faite. Ce qui a été payé ou dû depuis n\'y figure pas : une attestation récente le dira.',
    factsNote:
      'Une cotisation compte une fois confirmée par le bureau ; elle est à l\'heure quand elle a été déclarée au plus tard le jour du tour. Une cotisation ou une amende déclarée payée reste due tant qu\'elle n\'est pas confirmée. Ce document reprend ce qui est enregistré ; il ne juge personne.',
    installCta: 'Tallyno tient les comptes de la tontine : qui a cotisé, qui doit, et le papier qui le prouve.',
    notFoundTitle: 'Attestation introuvable',
    notFoundText:
      'Aucune attestation ne porte ce numéro. Relis-le sur le papier, caractère par caractère. S\'il est juste, ce document ne peut pas être vérifié : mieux vaut en demander un récent.',
    expiredTitle: 'Cette attestation a plus d\'un an',
    expiredText: 'Une attestation se vérifie pendant un an. Mieux vaut en demander une récente.',
    unavailableTitle: 'Vérification indisponible pour le moment',
    unavailableText: 'Nous n\'arrivons pas à retrouver cette attestation. Réessaie dans quelques minutes.',
  },
}

export type Messages = typeof fr

const en: Messages = {
  seo: {
    title: 'Shared summary',
    description: 'The summary of an expense or a njangi, shared with Tallyno.',
    recap: 'Summary',
    recapTallyno: 'Tallyno summary',
    previewAlt: {
      expense: 'Tallyno summary: who paid, who still owes.',
      round: 'Tallyno summary: who has paid in this round.',
      group: 'Tallyno summary: the group balance, who owes how much to whom.',
    },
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
    otherLang: 'Français',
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
    haveApp: 'Already have Tallyno?',
    openInAppShort: 'Open in the app',
    errorCode: code => `Error ${code}`,
    loading: 'Loading the summary',
    confirmed: 'Confirmed',
    pending: 'Pending',
    toConfirm: 'To be confirmed',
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
    titleTreasurer: name => `Hand it to the treasurer, ${name}`,
    momoNumber: 'Mobile Money number',
    otherNumber: 'Or this number',
    accountName: name => `In the name of ${name}`,
    amount: 'Amount',
    withFees: 'Send with the withdrawal fee.',
    straightTo: name => `The money goes straight to ${name}. Tallyno never receives it.`,
    viaTreasurer: 'The treasurer hands the pot to the beneficiary. Tallyno never receives the money.',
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
    owesTreasurer: treasurer => `To hand to the treasurer, ${treasurer}.`,
    sent: payee => `Sent: ${payee} still has to confirm it. Nothing else to do.`,
    netNote: share => `Your share of the expense is ${share}. What you've advanced in the group is already taken off.`,
    loading: 'Loading your share',
    notMe: 'That\'s not me',
    socialNote: payer =>
      `This link shows how the group is doing, not your share. Ask ${payer} for your amount, or get Tallyno to see it.`,
    installCtaOwes: 'Next time, say you\'ve paid yourself, without waiting for anyone.',
  },
  tell: {
    question: payee => `Paid? Tell ${payee}: ${payee} confirms it.`,
    questionRound: 'Sent? Say so on WhatsApp: your contribution gets confirmed in Tallyno.',
    button: payee => `Tell ${payee} on WhatsApp`,
    copy: 'Copy the message',
    copied: 'Message copied',
    expense: (payee, description, amount) =>
      `Hi ${payee}, I've paid my share${amount ? ` of ${amount}` : ''} for "${description}". Can you confirm it in Tallyno?`,
    round: (round, group, amount) =>
      `Hi, I've sent my contribution${amount ? ` of ${amount}` : ''} for round ${round} of "${group}". Can you confirm it in Tallyno?`,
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
  attestation: {
    seoTitle: 'Certificate recorded in Tallyno',
    seoFallback: 'Check a certificate',
    seoDescription: 'Check a certificate of good standing issued with Tallyno.',
    verified: 'Document recorded in Tallyno',
    verifiedText:
      'This document was produced with Tallyno, from the njangi\'s accounts. The number, the names and the figures below must be the same as on the paper.',
    title: 'Certificate of good standing',
    number: code => `No. ${code}`,
    intro: (group, member, since) =>
      `According to the accounts of the njangi "${group}" kept in Tallyno, ${member} has been a member since ${since}.`,
    introNoDate: (group, member) =>
      `According to the accounts of the njangi "${group}" kept in Tallyno, ${member} is a member.`,
    cyclesTitle: 'Their contributions, cycle by cycle',
    cycle: n => `Cycle ${n}`,
    period: (start, end) => `${start} to ${end}`,
    periodRunning: start => `Since ${start}, in progress`,
    due: 'Contributions',
    onTime: 'On time',
    late: 'Late',
    missed: 'Missed',
    pending: 'To confirm',
    owed: 'Contributions owed the day it was issued',
    nothingOwed: 'None',
    unconfirmed: 'of which declared, awaiting the committee\'s confirmation',
    finesOwed: 'Fines not settled',
    noFine: 'None',
    bureau: 'Expected signatories',
    signedNote:
      'The committee\'s agreement is its signature on the paper. This page doesn\'t replace it: it shows what Tallyno recorded.',
    issuedOn: day => `Issued on ${day}`,
    validUntil: day => `Can be checked until ${day}`,
    snapshotNote:
      'These are the figures of the day the certificate was made. What was paid or owed since isn\'t in it: a recent certificate will say.',
    factsNote:
      'A contribution counts once the committee has confirmed it; it is on time when it was declared on the round day at the latest. A contribution or a fine declared paid is still owed until it is confirmed. This document lists what is recorded; it judges no one.',
    installCta: 'Tallyno keeps the njangi\'s books: who contributed, who owes, and the paper that proves it.',
    notFoundTitle: 'Certificate not found',
    notFoundText:
      'No certificate bears this number. Read it again on the paper, character by character. If it\'s right, this document can\'t be checked: better ask for a recent one.',
    expiredTitle: 'This certificate is over a year old',
    expiredText: 'A certificate can be checked for a year. Better ask for a recent one.',
    unavailableTitle: 'Checking isn\'t available right now',
    unavailableText: 'We can\'t find this certificate at the moment. Try again in a few minutes.',
  },
}

export const MESSAGES: Record<Lang, Messages> = { fr, en }
