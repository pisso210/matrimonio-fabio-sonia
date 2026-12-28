# Fabio & Sonia — restyling sito matrimonio

Questa cartella contiene una nuova veste grafica per il sito, mantenendo la logica RSVP esistente.

## File

- `index.html` — struttura e contenuti del sito.
- `styles.css` — grafica, responsive e animazioni CSS.
- `app.js` — logica RSVP originale: non modificarla durante il restyling.
- `rsvp-config.js` — URL del Google Apps Script già fornito.
- `site-effects.js` — pulsante audio e piccoli effetti indipendenti dall'RSVP.
- `code.gs` — backend Google Apps Script di riferimento.

## Come inserire le foto

Crea/usa la cartella `assets` e inserisci i file con questi nomi (oppure modifica il relativo `src` in `index.html`):

| File | Dove appare |
|---|---|
| `rose-garland.png` | Ghirlanda floreale in apertura, hero e footer |
| `sigillo-fs.png` | Sigillo sulla busta e nel footer |
| `foto-sposi-hero.jpg` | Foto principale sotto i nomi |
| `foto-storia.jpg` | Foto nella sezione “La strada che ci ha uniti” |
| `chiesa.jpg` | Foto della chiesa |
| `castello.jpg` | Foto del Castello di Montaldo |
| `passione-auto.jpg` | Foto della vostra passione per le auto |

I punti in cui aggiungere le immagini sono anche segnalati con commenti `<!-- FOTO ... -->` direttamente nell'HTML. Se un'immagine non è ancora presente, il sito mostra un riquadro segnaposto.

## Come aggiungere la musica

1. Inserisci il file MP3 nella cartella `assets`.
2. Chiamalo `musica-matrimonio.mp3` oppure cambia il percorso nell'elemento `<audio>` in fondo a `index.html`.
3. Il pulsante “Musica” compare solo quando il browser riconosce il file audio.
4. La riproduzione parte solo dopo il clic dell'utente, perché i browser bloccano normalmente l'audio automatico.

Il punto è segnalato nel file `index.html` con il commento `<!-- AUDIO ... -->`.

## RSVP: cosa è stato mantenuto

La sezione RSVP conserva:
- scelta “Con gioia, ci saremo” / “non potremo esserci”;
- referente, email e telefono;
- conteggio separato adulti e bambini;
- generazione dei campi nominativi per ogni adulto/bambino;
- fascia d'età e allergie/intolleranze per ogni invitato;
- messaggio facoltativo;
- invio al Google Apps Script e registrazione su Google Sheets.

**Importante:** non rinominare gli ID `rsvpForm`, `guestStep`, `adultCount`, `childCount`, `guests`, `guestTotal`, `formMessage`, né i nomi dei campi del modulo. Non rimuovere `app.js` o `rsvp-config.js`.

Il file `code.gs` è il backend Apps Script. Se il servizio è già pubblicato e funzionante, non serve ripubblicarlo per cambiare solo HTML/CSS. L'endpoint in `rsvp-config.js` è stato mantenuto come fornito.

## Anteprima locale

Apri la cartella con VS Code e avvia un server locale (per esempio l'estensione Live Server). Non è consigliato aprire direttamente `index.html` con doppio clic quando vuoi provare l'invio RSVP: usa un server locale e fai un test reale del modulo prima di pubblicare.

## Nota sulla replica estetica

La nuova grafica riprende la palette crema/bordeaux, la tipografia serif, le decorazioni floreali, i riquadri fotografici, le sezioni editoriali e il footer scuro del sito di riferimento. Le foto personali e la traccia audio sono predisposte come segnaposto, da sostituire con i vostri file.


## Copertina iniziale
La schermata di apertura usa `assets/cover-reference.jpg`, ricavata dallo screenshot fornito del sito di riferimento (senza il badge Netlify). Il pulsante a schermo intero ha `id="cover"`; `app.js` ascolta il click, nasconde la copertina e mostra la partecipazione. Per sostituire l'immagine in futuro, mantenere lo stesso nome file oppure aggiornare `background-image` in `styles.css`.
