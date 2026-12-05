# Grenhopp – VR-spel för Quest 2 (WebXR)

Du rör dig bara med armarna. Skogen är en lobby med portaler till spelen:
- **Pippjakt** – fånga fem pippar så fort du kan.
- **Häcklabyrinten** – plocka alla glödbär, undvik taggisarna, ät körsbär för att jaga dem.
- **Fotosafari** – kameran i höger hand, sex fotouppdrag (pippar, fåglar, ormar och den gyllene pippen) med upp till tre stjärnor per bild. Bilderna hamnar på fotoväggen i lobbyn och i Fotoalbum på startsidan (klicka för att spara).
- **Världsresan** – tio kända platser att klättra på: Eiffeltornet, pyramiderna i Giza, Frihetsgudinnan, Big Ben och London Eye, Lutande tornet i Pisa, Colosseum, Kinesiska muren, Operahuset och Harbour Bridge i Sydney, Kristusstatyn i Rio och Taj Mahal. Ta vykort med kameran. Välj resmål på resetavlan; portalen bakom dig går hem till lobbyn.

Boosters (blåa klot med gula ringar) ger 8 sekunders fart.
Fiender: ormar i Pippjakt och dykande fåglar i båda spelen (slå undan fåglarna med handen, skjut dem med slangbellan). Antal ställs in på kontrollstationen.
Slangbellor (5–10 stenar): håll ihop händerna, dra ena handen bakåt och sikta, tryck avtryckaren eller A/B/X/Y.
Inne i ett spel syns bara portalen tillbaka till lobbyn.
Bakom startplatsen i lobbyn står en kontrollstation: kaststyrka, maxfart, vilohöjd, pippfart, taggisfart och ljud (sparas i headsetet).
Spelet ligger i `index.html` och resmålen i `resor.js` (three.js laddas från CDN). Kostnad: 0 kr.

## Spela på Quest 2 – alternativ A: GitHub Pages (enklast, ingen kabel)
1. Skapa ett gratis konto på github.com och ett publikt repo, t.ex. `grenhopp`.
2. Ladda upp `index.html` (Add file → Upload files).
3. Settings → Pages → Branch: `main` → Save.
4. Öppna `https://<ditt-användarnamn>.github.io/grenhopp/` i webbläsaren i Quest och tryck **Starta i VR**.

## Alternativ B: från datorn med USB-kabel
Kräver utvecklarläge på headsetet och `adb` (Android platform-tools, gratis).
```
cd grenhopp
python -m http.server 8000        # eller: npx serve -l 8000
adb reverse tcp:8000 tcp:8000
```
Öppna sedan `http://localhost:8000` i Quest-webbläsaren.
(WebXR kräver https eller localhost, därför används `adb reverse`.)

## Testa på datorn
Öppna sidan i Chrome/Edge → **Testa på datorn**. WASD går, musen tittar, mellanslag hoppar.

## Hur armrörelsen fungerar
Varje bildruta kollas om en hand är inne i marken/en låda. I så fall flyttas *kroppen*
i stället för handen (`physics()` i `index.html`). Hastigheten från de senaste
bildrutorna sparas, så när du släpper flyger du iväg.

Bra att skruva på: `MAXV` (maxfart), `GRAV`, multiplikatorn `1.15` (kast-styrka),
`fleeSpeed()` (hur snabba pipparna är).

## Texturer
Pyramidernas sten och ökensanden i `tex/` kommer från [Poly Haven](https://polyhaven.com) (CC0, fria att använda).
