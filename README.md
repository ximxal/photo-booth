# booth.

A photo booth in the browser. Walk into the booth, pick a look, take your shots and get a printed strip you can cut up, download, or pin to the wall by the booth.

Live: https://ximxal.github.io/photo-booth/

## Running it

No build step. Serve the folder and open it:

```
python3 -m http.server 8000
```

The camera only works over https or on localhost.

## Layout

- `index.html` – markup
- `css/style.css` – all styles
- `js/` – one file per part of the app, loaded in order from `index.html`
  - `config.js` – settings, filters and the photo styles
  - `ui.js` – text, screen switching, keyboard
  - `booth.js`, `wall.js` – the booth front and the photo wall
  - `strip.js` – drawing the final strip
  - `styles.js`, `camera.js` – picking a style and taking photos
  - `sound.js` – sounds made with Web Audio (no audio files)
  - `print.js`, `viewer.js`, `cut.js`, `tilt.js` – printing, viewing, cutting
  - `share.js` – QR / download / AirDrop
- `api/` – Vercel functions that store strips for the QR download

## Settings

At the top of `js/config.js`: `COUNTDOWN`, `UPLOAD_API` (set to `''` to turn off the QR), and the list of `STYLES`.

QR uploads need a Vercel Blob store connected to the project.
