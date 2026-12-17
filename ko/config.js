// ─────────────────────────────────────────────────────────────
//  munu. kø — innstillinger. Endre her, last opp på nytt, ferdig.
// ─────────────────────────────────────────────────────────────
window.KO_CONFIG = {
  // Kanalnavnet kiosken og TV-en bruker for å snakke sammen.
  // Fungerer som et passord: hold det hemmelig og unikt.
  topic: 'munu-ko-d1ed0b811ab9',

  // Juletema (lysslynge og snø): 'auto' = 1. desember–6. januar, 'jul' = alltid, 'off' = aldri.
  theme: 'auto',

  // Teamene som sitter sammen. Rekkefølgen her er rekkefølgen på TV-en.
  teams: [
    { id: 'psq',   name: 'PSQ',            desc: 'Spesialistsupport og kundesaker' },
    { id: 'foh',   name: 'Front of House', desc: 'Kasse, betaling og hardware' },
    { id: 'guest', name: 'Team Guest',     desc: 'Kiosk, nettbestilling og QR, Wolt og Foodora' },
  ],

  // Steg 1: Hva gjelder det? Området bestemmer hvilket team som anbefales.
  // recommend: [] betyr at alle team passer like godt.
  areas: [
    { id: 'kundesak', name: 'Kundesak eller feil hos kunde', hint: 'Noe som ikke virker hos en kunde, eskalering fra Helpdesk', icon: '△', recommend: ['psq'] },
    { id: 'kasse',    name: 'Kasse og betaling',             hint: 'POS, mPOS, terminaler, skrivere, kassaoppsett',             icon: '▭', recommend: ['foh'] },
    { id: 'kiosk',    name: 'Kiosk',                         hint: 'Munu Kiosk, oppsett, design, hardware',                    icon: '▯', recommend: ['guest'] },
    { id: 'nett',     name: 'Nettbestilling og QR',          hint: 'Webshop, Munu Order, Takeaway',                            icon: '◎', recommend: ['guest'] },
    { id: 'wolt',     name: 'Wolt og Foodora',               hint: 'Integrasjoner mot leveringsapper',                         icon: '↯', recommend: ['guest'] },
    { id: 'annet',    name: 'Noe annet',                     hint: 'Usikker? Velg denne',                                      icon: '…', recommend: [] },
  ],

  // Steg 3: Hva slags prat er det? Vises som etikett på storskjermen.
  types: [
    { id: 'teknisk', name: 'Teknisk',       icon: '⚙︎' },
    { id: 'salg',    name: 'Salg',          icon: '↗' },
    { id: 'losning', name: 'Løsning',       icon: '◆' },
    { id: 'problem', name: 'Problem',       icon: '!' },
    { id: 'morsomt', name: 'Morsomme ting', icon: '☺' },
    { id: 'sporsmal',name: 'Spørsmål',      icon: '?' },
  ],

  when: ['Nå', 'Innen 15 min', 'Innen 1 time', 'Etter lunsj', 'I løpet av dagen'],
  durations: ['2 min', '5 min', '15 min', '30 min', '1 time'],
};
