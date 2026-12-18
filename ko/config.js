// ─────────────────────────────────────────────────────────────
//  munu. kø — settings. Change them here, publish, done.
// ─────────────────────────────────────────────────────────────
window.KO_CONFIG = {
  // The ntfy.sh topic the kiosk and the TVs talk through.
  // It works as a password: keep it secret and unique.
  topic: 'munu-ko-d1ed0b811ab9',

  // Christmas theme (lights and snow): 'auto' = 1 December–6 January, 'jul' = always, 'off' = never.
  theme: 'auto',

  // The teams that sit together. This order is the order on the TV.
  teams: [
    { id: 'psq',   name: 'PSQ',            desc: 'Spesialistsupport og kundesaker' },
    { id: 'foh',   name: 'Front of House', desc: 'Kasse, betaling og hardware' },
    { id: 'guest', name: 'Team Guest',     desc: 'Kiosk, nettbestilling og QR, Wolt og Foodora' },
  ],

  // Step 1: what is it about? The area decides which team is recommended.
  // recommend: [] means every team fits equally well.
  areas: [
    { id: 'kundesak', short: 'Kundesak', name: 'Kundesak eller feil hos kunde', hint: 'Noe som ikke virker hos en kunde, eskalering fra Helpdesk', icon: '△', recommend: ['psq'] },
    { id: 'kasse',    short: 'Kasse', name: 'Kasse og betaling',             hint: 'POS, mPOS, terminaler, skrivere, kassaoppsett',             icon: '▭', recommend: ['foh'] },
    { id: 'kiosk',    short: 'Kiosk', name: 'Kiosk',                         hint: 'Munu Kiosk, oppsett, design, hardware',                    icon: '▯', recommend: ['guest'] },
    { id: 'nett',     short: 'Nettbestilling', name: 'Nettbestilling og QR',          hint: 'Webshop, Munu Order, Takeaway',                            icon: '◎', recommend: ['guest'] },
    { id: 'wolt',     short: 'Wolt/Foodora', name: 'Wolt og Foodora',               hint: 'Integrasjoner mot leveringsapper',                         icon: '↯', recommend: ['guest'] },
    { id: 'annet',    short: 'Annet', name: 'Noe annet',                     hint: 'Usikker? Velg denne',                                      icon: '…', recommend: [] },
  ],

  // No longer asked on the kiosk (only the area is). Kept so older sign-ups still show their tag.
  types: [
    { id: 'teknisk', name: 'Teknisk',       icon: '⚙︎' },
    { id: 'salg',    name: 'Salg',          icon: '↗' },
    { id: 'problem', name: 'Problem',       icon: '!' },
    { id: 'morsomt', name: 'Morsomme ting', icon: '☺' },
    { id: 'sporsmal',name: 'Spørsmål',      icon: '?' },
  ],

  when: ['Nå', 'Innen 15 min', 'Innen 1 time', 'Etter lunsj', 'I løpet av dagen'],
  durations: ['2 min', '5 min', '15 min', '30 min', '1 time'],

  // Sign-ups that nobody starts or closes disappear from every screen after this many minutes.
  staleAfterMin: 120,
};
