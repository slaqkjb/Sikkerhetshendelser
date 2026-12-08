# Sikkerhetshendelser
iPhone-app som viser dagens cybersikkerhetshendelser.

- `hent-saker.js` – innhentingsjobb, kjøres av `.github/workflows/daglig.yml`
- `saker.json`, `arkiv/` – data appen leser
- `app/` – Expo-appen

## Kjøre appen

Raskest: lim inn `app/App.js` i [snack.expo.dev](https://snack.expo.dev) og åpne i Expo Go.

Lokalt (krever Node):

```bash
cd app
npm install
npx expo start
```
