# Hello Kitty Health Tracker

Een mobile-first Progressive Web App waarmee je gezondheidsmomenten bijhoudt.
De app gebruikt alleen HTML, CSS en JavaScript en werkt daardoor als statische
website op GitHub Pages.

## Live website

De website hoort na deployment hier te staan:

<https://lynchy29.github.io/hello-kitty-day-tracker-/>

Let op: `github.com/Lynchy29/...` is de repository en toont altijd bestanden en
de README. `lynchy29.github.io/...` is de echte website.

## Functies

- gezondheidsgegevens toevoegen met datum, categorie, omschrijving en waarde;
- gegevens bewaren in LocalStorage;
- filteren per dag, week en maand;
- één item verwijderen of alles resetten;
- dashboard met berekende statistieken en een categorievisualisatie;
- Nederlandse en Engelse teksten uit losse JSON-bestanden;
- installeerbaar via `manifest.json`;
- offline bruikbaar via `service-worker.js`;
- responsive mobile-first ontwerp.

## Lokaal starten

Er zijn geen externe npm-packages nodig.

```bash
npm start
```

Open daarna <http://localhost:3000>.

## GitHub Pages

De workflow in `.github/workflows/pages.yml` publiceert de PWA na iedere push
naar `main`.

1. Push de wijzigingen naar `main`.
2. Open **Settings → Pages** in de GitHub-repository.
3. Kies bij **Build and deployment → Source** voor **GitHub Actions**.
4. Controleer onder **Actions** of `Deploy GitHub Pages` groen is.

Omdat ook `index.html` in de repository-root staat, werkt de site eveneens
wanneer Pages tijdelijk op **Deploy from a branch → main → /(root)** staat.
