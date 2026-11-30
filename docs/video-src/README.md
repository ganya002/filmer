# Installasjonsvideoen

Kilden til den stumme motion-graphic-videoen `docs/installasjon.mp4`.

Krever Google Chrome, Node.js, `ffmpeg` og `npm install`.

```bash
cd docs/video-src
npm install
# Forhåndsvisning av nøkkelruter:
node render.mjs --stills
# Plakat:
node render.mjs --poster
# Alle bilder (30 fps, 114 s) og koding:
CHROME=/usr/bin/google-chrome-stable WORKERS=4 node render.mjs
# Deretter ffmpeg som i package.json-scriptet encode, med frames-mappen som input.
```

Åpne `src/index.html?preview=1` i Chrome for å spille av tidslinjen. `?t=36.5` hopper til et tidspunkt.

Ikke commit `node_modules`, `frames/` eller `stills/`.
