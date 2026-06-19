# Hello Kitty Day Tracker

De webapp staat in `public/views`. Het bestand `index.js` serveert die map lokaal
via Express. GitHub Pages publiceert dezelfde map automatisch via de workflow in
`.github/workflows/pages.yml`.

## Lokaal starten

```bash
npm install
npm start
```

Open daarna <http://localhost:3000>.

Voor automatisch herladen tijdens het ontwikkelen:

```bash
npm run dev
```

## Publiceren met GitHub Pages

1. Push de wijzigingen naar de `main` branch.
2. Open op GitHub **Settings → Pages**.
3. Kies bij **Source** voor **GitHub Actions**.
4. De workflow **Deploy GitHub Pages** publiceert de app.

Voor deze repository wordt de website vervolgens beschikbaar op:

<https://lynchy29.github.io/hello-kitty-day-tracker-/>

GitHub Pages voert geen Node.js of Express uit. `index.js` is daarom bedoeld voor
lokaal gebruik of een Node-host; GitHub Pages gebruikt rechtstreeks de statische
bestanden uit `public/views`.
