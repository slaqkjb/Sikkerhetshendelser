# Dagens sikkerhetshendelser

iPhone-app som viser dagens cybersikkerhetshendelser som kort. Eier: Kenneth (GitHub: slaqkjb). Språk i app, kode og kommunikasjon: norsk bokmål.

## Arkitektur

1. **Innhentingsjobb** (`hent-saker.js`, Node 24, ingen pakker): henter RSS-kilder, sender artiklene til Claude API, og skriver `saker.json` pluss `arkiv/ÅÅÅÅ-MM-DD.json` og `arkiv/index.json`.
2. **Tidsplan** (`.github/workflows/daglig.yml`): kjører jobben én gang om dagen kl. 07:00 norsk tid (to UTC-tidspunkter, jobben hopper over det som ikke er 07:00 i Norge) og committer resultatet. Kan også startes manuelt (workflow_dispatch).
3. **App** (`app/`, Expo SDK 58 / React Native, kun innebygde komponenter): all appkode ligger i `app/App.js`, som leser JSON fra `https://raw.githubusercontent.com/slaqkjb/Sikkerhetshendelser/main/`. Testes i Expo Snack / Expo Go ved å lime inn `app/App.js`. `app.json` har bundle-ID `no.slaqkjb.sikkerhetshendelser`, `eas.json` har profilene `preview` og `production`.

4. **TestFlight-bygg** (`.github/workflows/testflight.yml`, startes manuelt): bygger appen med EAS og sender den til TestFlight. Alle konto-ID-er og nøkler ligger som GitHub-secrets (se toppen av filen) og settes inn i `app.json`/`eas.json` bare under kjøringen. Eieren har ikke administratorrettigheter på PC-en, så bygging skjer på GitHub, ikke lokalt.

Innhentingsjobben bruker ingen npm-pakker og kjøres fra roten. `node_modules` finnes bare i `app/`.

## Dataformat (saker.json)

```json
{
  "dato": "2026-12-08",
  "oppdatert": "ISO-tidspunkt",
  "saker": [
    {
      "id": "2026-12-08-1",
      "tittel": "", "sammendrag": "", "tekst": "", "betydning": "",
      "kategori": "helse|finans|offentlig|teknologi|industri|energi|transport|handel|utdanning|annet",
      "alvorlighet": "kritisk|hoy|middels",
      "status": "bekreftet|ubekreftet",
      "norge": true,
      "kilder": [{ "navn": "", "url": "" }]
    }
  ]
}
```

Endres formatet, må både `hent-saker.js` og `app/App.js` oppdateres.

## Viktige valg

- API-nøkkelen ligger som GitHub-secret `ANTHROPIC_API_KEY`. Den skal aldri inn i kode, app eller logg.
- Modell: `claude-sonnet-5-5` (kan overstyres med miljøvariabelen `MODELL`). Modellen støtter ikke tvunget `tool_choice`, derfor brukes `auto` med reserveløsning som leser JSON fra tekst.
- Kildelenker hentes fra RSS-artiklene via `kildenumre`, aldri fra modellens tekst. Saker uten gyldig kilde forkastes.
- Artikkeltekst fra RSS er upålitelig inndata og behandles som data, ikke instrukser.
- Appen viser egne sammendrag og lenker til kildene. Den gjengir ikke artiklene.
- Repoet er offentlig fordi appen leser JSON-filen uten innlogging.

## Status

Fungerer: innhenting, arkiv, Norge-merking, appen i Expo Go med ekte saker. Appen er et Expo-prosjekt i `app/`.

## Gjenstår

- Apple Developer Program er godkjent. Gjenstår: GitHub-secrets for TestFlight-bygget, første bygg med EAS og distribusjon via TestFlight, senere App Store.
- Push-varsler (krever eget bygg, ikke Expo Go).
- Flere norske kilder. Datatilsynet, Kode24 og Computerworld har ingen RSS-strøm som virker (sjekket 9.12.2026). NRK og E24 virker, men gir mye støy. Ransomware.live er valgt bort fordi den bygger på angripernes egne påstander.
- Vurdere privat repo for koden og eget offentlig repo kun for JSON-dataene.
- Følge med på API-kostnad per kjøring.
