# Me & Te 💗

Album fotografico interattivo, protetto da PIN, pensato per il telefono.

## Struttura
- `index.html` – pagina unica (lucchetto → busta → album)
- `js/data.js` – **tutti i testi**: capitoli, didascalie, gif, lettera finale. Modifica qui.
- `js/app.js` – logica (percorso animato, pile di foto da swipare, regalo, passaporto, cuore)
- `css/style.css` – stile
- `img/`, `video/`, `gif/` – foto ottimizzate (senza dati GPS), video e gif
- `qr/qr-code.png` – QR da stampare (`qr/qr-code.svg` versione vettoriale)

## Cambiare il PIN
In `js/data.js` c'è solo l'hash del PIN. Per calcolarne uno nuovo:

```
node -e "let s='me&te:'+process.argv[1],h=0x811c9dc5;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,0x01000193)>>>0}console.log(h.toString(36))" 1234
```

## QR code
Punta a `https://me-te-nadal.vercel.app`. Se Vercel assegna un dominio diverso:

```
python tools/make_qr.py https://il-tuo-dominio.vercel.app
```

## Pubblicare
Su Vercel: *Add New → Project → importa il repo*, nessuna build (sito statico).
