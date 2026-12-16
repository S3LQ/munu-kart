# munu. kø

Køsystem for kontoret: kiosken (Elo) og storskjermen (TV) snakker sammen i sanntid. Rene statiske filer, kjører på GitHub Pages.

- **Kiosk:** `https://<bruker>.github.io/<repo>/kiosk.html`
- **TV:** `https://<bruker>.github.io/<repo>/tv.html`

## Publisere på GitHub Pages
1. Lag et nytt repo på github.com (f.eks. `munu-ko`).
2. Trykk **Add file → Upload files**, dra inn alle filene og mappene herfra, og trykk **Commit changes**.
3. Gå til **Settings → Pages**. Under *Branch* velger du `main` og `/ (root)`, og trykker **Save**.
4. Etter et minutt eller to er siden oppe på adressene over.

> Pages på private repoer krever betalt GitHub-plan. Er repoet offentlig, kan hvem som helst se koden, også kanalnavnet i `config.js`.

## Slik snakker kiosk og TV sammen
Hver handling (ny i kø, start, ferdig) sendes som en melding til en kanal på [ntfy.sh](https://ntfy.sh), en gratis meldingstjeneste uten konto. Alle skjermer leser de samme meldingene og viser samme kø. Meldinger lagres i 12 timer, og køen nullstilles hver natt.

- Kanalnavnet (`topic` i `config.js`) fungerer som passord. Bytt det hvis det lekker.
- Ikke skriv sensitiv kundeinfo i stikkord. Kanalen er ikke kryptert.
- Vil dere teste uten å røre den ekte køen, legg til `?rom=test123` på begge lenkene.

## Endre teams, kategorier og anbefalinger
Alt ligger i `config.js`. Endre, last opp filen på nytt, og last siden på nytt på skjermene.

## Kiosk og TV
- **Elo:** åpne kiosk-lenken i Chrome og lås den med EloView (Kiosk mode / Single app med URL).
- **TV-PC:** åpne TV-lenken i Chrome i fullskjerm (F11), eller start Chrome med `--kiosk <lenke>`. TV-siden laster seg selv på nytt kl. 04 hver natt.
