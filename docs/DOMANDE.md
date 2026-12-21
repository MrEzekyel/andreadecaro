# Domande aperte e ipotesi prese

Per ognuna: la domanda, l'ipotesi con cui sono andato avanti (la più prudente) e cosa cambia se la risposta è diversa.

1. **Prezzi: quali valgono?** `apple-pay-tracker/CLAUDE.md` dice «2 mesi gratis, poi 1,99 €/mese o 15 €/anno», deciso e «non più da discutere».
   Il prompt della campagna dice 4 €/mese e 48 €/anno.
   *Ipotesi*: valgono quelli del prompt, che è più recente. Sono tutti in `landing/offerta.json`: se cambiano, si cambia solo lì.
   *Da decidere anche*: i 2 mesi gratis restano? Oggi la landing non li cita.

2. **Durata dello sconto early bird** (`EARLY_BIRD_DURATION` = `TBD`). Per sempre, 12 mesi, il primo anno?
   *Ipotesi*: finché è `TBD` la landing non scrive nessuna durata e la FAQ dice che verrà comunicata via email prima del lancio.
   Va decisa **prima di pubblicare**: chi si iscrive deve sapere per quanto vale lo sconto.

3. **Posti limitati?** Il prompt dice «lo sconto e i posti si citano solo se veri».
   *Ipotesi*: nessun limite di posti (`early_bird_seats: null`), quindi la pagina non parla di posti.

4. **Cosa dire dell'automazione.** Oggi l'app traccia in automatico i pagamenti Apple Pay con i Comandi rapidi di iOS, e `MARKETING.md`
   dell'app usa «niente collegamento bancario» come messaggio principale. Il prompt chiede di non spiegare come funziona l'automatico
   perché dipende da un contratto non ancora firmato.
   *Ipotesi*: ovunque solo «tracciamento automatico delle spese». Non cito né Apple Pay né le banche, né in positivo né in negativo.
   *Da chiarire*: si può dire «solo iPhone»? Oggi la landing chiede «usi iPhone?» e la FAQ dice che al lancio l'app è per iPhone.

5. **Campo «banca principale» nel form**: serve per capire quali banche collegare in futuro?
   *Ipotesi*: sì, ma il testo del campo non lo promette. Etichetta: «Qual è la tua banca principale?», facoltativo nel testo dell'informativa
   ma obbligatorio nel form? Il prompt lo elenca senza dire se è obbligatorio. *Ipotesi*: facoltativo (meno attrito, meno dati).

6. **Prezzi in un file unico**: la Fase 1 chiede un'unica configurazione con anche i prezzi, la Fase 4 chiede che la pagina li legga
   da un file. La pagina sarà pubblica, la configurazione social contiene gli ID degli account Composio.
   *Ipotesi*: i prezzi stanno solo in `landing/offerta.json` (pubblicabile); `social/config.json` lo indica con `pricing_file`
   e il codice social lo legge da lì. Un solo posto per i prezzi, niente dati interni sul sito.

7. **Storie in pubblicazione automatica**: in Fivestack, se nessuno decide, la storia esce da sola.
   *Ipotesi*: in Clinck no (`stories_autopublish: false`): con contenuti finanziari niente esce senza un sì.

8. **Git**: la cartella di Fivestack non è sotto git, quindi non c'era un branch da creare.
   *Ipotesi*: ho inizializzato un repository git **locale** in `ClinckSocial` (nessun remoto) per fare un commit per fase.

9. **Video Remotion**: ho copiato `video/src` come base tecnica (render, modello delle storie), ma l'identità è quella di R6.
   *Ipotesi*: non si tocca finché i temi non sono approvati; in Fase 3 si crea l'identità Clinck dal design system dell'app.
   La musica NCS non è copiata: per Clinck serve una fonte nuova (vedi richieste).

10. **Sezione «da verificare» nell'app**: il prompt cita «i pagamenti da verificare» come idea MOFU. Nell'app esistono il controllo di fine
    mese (`MonthCheck`, «ti è sfuggito qualcosa?») e il recupero delle spese non arrivate (`RecoverSheet`).
    *Ipotesi*: l'episodio mostra il controllo di fine mese. Da confermare guardando l'app.
