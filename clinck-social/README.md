# Clinck Social

Campagna social semi-automatica e waiting list di **Clinck**. Copia separata del sistema di Five Stack.
Sta nella cartella `clinck-social/` del repository dell'app (l'app è in `../apple-pay-tracker/`). Il repository è pubblico: niente segreti qui.

- **Prima cosa da leggere**: [`docs/RICHIESTE_AD_ANDREA.md`](docs/RICHIESTE_AD_ANDREA.md)
- `docs/`: piano (`CLINCK_SOCIAL_PIANO.md`), temi del funnel in bozza (`FUNNEL_TEMI_BOZZA.md`), domande aperte (`DOMANDE.md`)
- `social/`: bot Telegram in chat privata, coda e pubblicazione (Python). Contesto in `social/CLAUDE.md`
- `video/`: progetto Remotion (base tecnica copiata da Five Stack, identità da rifare in Fase 3). `npm install` prima dell'uso
- `landing/`: landing page e informativa privacy per `clinck.it`, **non pubblicate**. Istruzioni in `landing/PUBBLICARE.md`

Prova a secco (nessuna connessione), dalla cartella `social/`:

    python -X utf8 -m pytest -q tests
    python -X utf8 -m clinck.daemon --dry-run --once
