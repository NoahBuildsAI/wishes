/* Wishes – Partner-Konfiguration.
   Trage hier deine Partner-IDs ein, sobald du die Konten hast (siehe README.md).
   Solange die Felder leer sind, funktionieren alle Links normal, bringen aber keine Provision. */
window.GIFTMIND_CONFIG = {
  /* Amazon PartnerNet: Standard-Tracking-ID, z. B. 'wishes-21' */
  amazonTag: '',
  /* Optional: eigene Tracking-IDs pro Kanal (?src=tiktok in geteilten Links) */
  amazonTagsByChannel: {
    // wichteln: 'wishes-wichtel-21',
    // tiktok: 'wishes-tt-21',
    // pinterest: 'wishes-pin-21',
  },
  /* Awin: deine Publisher-ID (Zahl). Leer = direkte Links ohne Provision. */
  awinAffId: '',
  /* Awin-Händler-IDs (aus dem Awin-Händlerprofil) */
  awinMerchants: {
    jochenschweizer: 11717,
    thalia: 14452,
    // eventim: <Händler-ID>,  // optional: Ticket-Links mit Provision (sonst ohne „Anzeige“)
  },
  /* Kontaktadresse für Feedback */
  feedbackMail: '',
};
