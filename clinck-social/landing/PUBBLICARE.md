# Pubblicare la landing su clinck.it

**Non è pubblicata.** Prima di farlo servono: endpoint della waiting list pronto (costante `WAITLIST_ENDPOINT_URL` nello script
di `index.html`), informativa rivista da un professionista, le 3 schermate in `img/`.

## Contenuto della cartella

| File | Cosa |
|---|---|
| `index.html` | la pagina (CSS e JS inclusi, nessuna risorsa esterna) |
| `privacy.html` | bozza dell'informativa privacy |
| `img/schermata-1.png` … `-3.png` | da aggiungere: schermate dell'app con **dati demo** (Home, elenco spese, spese divise) |
| `PUBBLICARE.md` | questo file (non serve online, ma non fa danni) |

La pagina è **statica**: prezzi e offerte sono scritti nel testo di `index.html`. Se cambiano, vanno cambiati lì e in
`social/config.json` → `pricing` (da cui il sistema social prende i numeri per i video: `python -X utf8 -m clinck prezzi`).

## Prova in locale

Si può aprire anche con doppio clic. Per provare i parametri `utm_*` ed `ep` conviene un server locale, da `landing/`:

```powershell
python -m http.server 8791 --bind 127.0.0.1
```

Poi apri `http://127.0.0.1:8791/?utm_source=test&utm_medium=test&utm_campaign=test&ep=E01`.
Finché l'endpoint è il segnaposto, il form non invia nulla e scrive i dati nella console del browser.

## Endpoint della waiting list (lo prepari tu)

`POST` JSON a `WAITLIST_ENDPOINT_URL`:

```json
{ "email": "nome@esempio.it", "bank": "Fineco" | null, "has_iphone": true, "consent": true,
  "utm_source": "instagram" | null, "utm_medium": "bio" | null, "utm_campaign": "waitlist" | null,
  "episode": "E03" | null, "offer": "monthly_2m" | "yearly" }
```

`offer` è l'offerta early bird scelta: `monthly_2m` = 2 mesi a 1,99 € poi 3,99 €; `yearly` = primo anno a 23,99 €.

Risposta attesa: `{"ok": true}` con stato HTTP 200. Qualsiasi altra risposta mostra un errore all'utente.
L'endpoint deve rispondere alle richieste `OPTIONS` (CORS) con `Access-Control-Allow-Origin: https://clinck.it`,
`Access-Control-Allow-Methods: POST` e `Access-Control-Allow-Headers: content-type`. Con una Edge Function di Supabase va
impostata con `verify_jwt = false` oppure la pagina deve mandare la chiave pubblica: oggi non la manda.

## Opzione A: Cloudflare Pages (consigliata: il DNS di clinck.it può stare su Cloudflare, gratis)

1. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Upload assets** (caricamento diretto, senza git).
2. Nome progetto `clinck`; carica il **contenuto** della cartella `landing/` (non la cartella stessa). Ottieni `clinck.pages.dev`.
3. Controlla `https://clinck.pages.dev`: prezzi giusti, form che risponde.
4. Nel progetto → **Custom domains** → **Set up a custom domain** → `clinck.it`, poi di nuovo per `www.clinck.it`.
   - Se il DNS di `clinck.it` è già su Cloudflare, i record li crea Cloudflare.
   - Se il DNS è presso il registrar: o sposti i nameserver su Cloudflare (Add site → piano Free → cambia i nameserver dal registrar),
     oppure crei un record `CNAME www → clinck.pages.dev`. L'apex `clinck.it` con CNAME funziona bene solo con DNS su Cloudflare.
5. Attendi il certificato HTTPS (minuti). Fatto quando `https://clinck.it` mostra la pagina col lucchetto.

## Opzione B: Netlify

1. Netlify → **Add new site** → **Deploy manually** → trascina la cartella `landing/`. Ottieni `qualcosa.netlify.app`.
2. **Domain management** → **Add a domain** → `clinck.it`.
3. Presso il registrar del DNS: record `A` per `clinck.it` → `75.2.60.5` (load balancer di Netlify, verifica il valore aggiornato nel
   pannello) e `CNAME www` → `qualcosa.netlify.app`. In alternativa usa Netlify DNS cambiando i nameserver.
4. **HTTPS** → **Verify DNS configuration** → **Provision certificate**.

## Dopo la pubblicazione

- Aggiorna la bio di Instagram e TikTok con i link della bozza dei temi (`docs/FUNNEL_TEMI_BOZZA.md`).
- Prova un'iscrizione vera con un tuo indirizzo e un link con `utm_*` ed `ep`: deve arrivare l'email di conferma e la riga nel database.
- Se aggiungi strumenti di analisi o pixel, l'informativa e il consenso cookie vanno aggiornati: oggi la pagina non ne usa.
