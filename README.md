# Fabio & Sonia — invito di matrimonio

Un sito statico, mobile-first, ispirato al linguaggio visivo dell’invito di riferimento: carta avorio, bordeaux, tipografia editoriale, apertura a busta e dettagli floreali. Non richiede framework o dipendenze da installare.

Il modulo RSVP permette di:

- confermare oppure declinare l’invito;
- indicare separatamente il numero di **adulti (oltre 10 anni)** e di **bambini (sotto 10 anni)**;
- compilare una scheda nominativa per ogni persona;
- specificare per ciascuno “nessuna”, “allergia”, “intolleranza” oppure entrambe, con il dettaglio necessario per il catering;
- registrare ogni risposta in un Google Sheet, una riga per invitato.

## Avvio locale

Il progetto è composto solo da file statici. Apri `index.html` con un server locale (ad esempio l’estensione “Live Server” di VS Code) per vedere l’invito.

Finché `rsvp-config.js` non contiene l’URL del servizio Google, il modulo resta intenzionalmente in modalità anteprima e **non** salva dati: evita che risposte reali vadano perse durante la preparazione.

## Struttura

```text
.
├── index.html                 # invito e modulo RSVP
├── styles.css                 # grafica responsive e animazioni
├── app.js                     # countdown, busta e logica del modulo
├── rsvp-config.js             # URL pubblico del backend (da configurare)
└── google-apps-script/
    └── Code.gs                # backend da incollare nel Foglio Google
```

## Collegare Google Sheets

La soluzione usa un piccolo **Google Apps Script collegato al foglio**: il sito invia un JSON all’URL `/exec` dello script e lo script aggiunge automaticamente le righe nel tab `RSVP`.

1. Crea un nuovo Foglio Google, ad esempio `Presenze matrimonio Fabio e Sonia`.
2. Nel foglio apri **Estensioni → Apps Script**.
3. Elimina il contenuto iniziale di `Code.gs` e incolla il contenuto di [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
4. Salva il progetto. Al primo invio Apps Script chiederà l’autorizzazione per modificare quel foglio: è normale, perché lo script è collegato proprio a quel documento.
5. In alto a destra seleziona **Distribuisci → Nuova distribuzione**. Come tipo, scegli **App web**.
6. Imposta **Esegui come: io** e come accesso scegli l’opzione pubblica disponibile nel tuo account (di solito “Chiunque” o “Chiunque disponga del link”). Questo consente agli invitati di inviare la risposta senza dover gestire l’accesso al foglio.
7. Premi **Distribuisci**, autorizza quando richiesto e copia l’URL dell’app web che termina con `/exec`. Non usare l’URL `/dev`: è utile solo agli editor dello script e non funziona per gli invitati.
8. Apri `rsvp-config.js` e incolla l’URL:

```js
window.RSVP_CONFIG = {
  endpoint: "https://script.google.com/macros/s/IL_TUO_ID/exec",
  eventName: "Matrimonio Fabio e Sonia",
};
```

9. Pubblica nuovamente il sito. Fai una prova dal modulo: nel foglio comparirà il tab `RSVP` con le intestazioni bordeaux e le risposte.

Google documenta la pubblicazione di una web app tramite **Distribuisci → Nuova distribuzione**, il comportamento di `doPost(e)` e la differenza fra URL `/dev` e `/exec` nella guida ufficiale [Web Apps di Apps Script](https://developers.google.com/apps-script/guides/web). Il backend restituisce JSON attraverso il [Content Service](https://developers.google.com/apps-script/guides/content).

### Come leggere il foglio

Una conferma con più persone genera una riga per ogni persona, così puoi filtrare facilmente:

- `Esito` per vedere conferme e rinunce;
- `Categoria invitato` per contare adulti e bambini;
- `Allergie / intolleranze` e `Dettaglio...` per consegnare al catering l’elenco preciso;
- `ID risposta` per raggruppare le persone della stessa risposta.

Una rinuncia genera comunque una riga: il foglio rimane quindi il registro completo degli invitati che hanno risposto.

## Privacy e sicurezza

Le allergie e le intolleranze sono dati personali delicati. Condividi il Foglio Google solo con le persone che devono organizzare l’evento o il catering, evita di renderlo pubblico e cancella/esporta i dati quando non servono più.

L’URL di una web app pubblica permette l’invio delle risposte, non l’accesso al Foglio. Tuttavia non è un’autenticazione: per un evento molto esposto pubblicamente è consigliabile aggiungere un controllo anti-spam (ad esempio Cloudflare Turnstile con una funzione server-side) o distribuire un link RSVP non indicizzato. Non inserire chiavi segrete in `rsvp-config.js`, perché è un file visibile nel browser.

## Personalizzazioni rapide

- Data e ora del conto alla rovescia: cambia `EVENT_DATE` in [`app.js`](app.js).
- Nomi, testi, luoghi e link Maps: sono tutti in [`index.html`](index.html).
- Colori e resa grafica: sono raggruppati nelle variabili all’inizio di [`styles.css`](styles.css).
- Numero massimo per tipologia: modifica `MAX_GUESTS_PER_TYPE` in `app.js` e il limite `max="12"` nei due contatori di `index.html`.

Per aggiornare il backend dopo modifiche a `Code.gs`, salva il codice e crea una **nuova versione** dalla distribuzione esistente; l’URL `/exec` resta lo stesso.
