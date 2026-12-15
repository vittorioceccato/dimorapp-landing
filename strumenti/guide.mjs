// «COSA CAMBIA PER CHI HA CASA» (nono giro, 15/12/2026) — gli articoli brevi su regole e date della casa, con le fonti.
// Una fonte sola per la sezione in /novita e per le pagine /cosa-cambia/<id> (le scrive strumenti/genera-articoli.mjs).
//
// Le regole di scrittura (Vitto, 15/12: «niente slogan da cioccolatino», ogni promessa vera):
//  · ogni frase su una regola ha la sua fonte nell'elenco in fondo, ufficiale dove si può (legge, Agenzia, ISTAT);
//  · «di solito» o «in genere» quando la regola ha eccezioni, mai una cifra o una data senza dire a che cosa vale;
//  · la riga «Con Dimora» dice solo quello che l'app fa oggi (controllato sul codice e sulla storia del build);
//  · nessun «ti spetta», nessuna conclusione per il lettore: il caso suo lo valuta il professionista.
// Un articolo nuovo va in cima. Quando una regola cambia, si corregge il testo e si aggiorna `aggiornata`.

export const SEZIONE_GUIDE = {
  titolo: 'Cosa cambia per chi ha casa',
  sotto: 'Le regole e le date che contano per chi possiede una casa o la affitta, in breve e con le fonti.',
  etichetta: 'Da sapere',
  indirizzo: (id) => `/cosa-cambia/${id}`,
};

export const GUIDE = [
  {
    id: 'date-fisse-casa',
    titolo: 'Le date fisse di chi ha una casa',
    sotto: "IMU, contratto d'affitto, cedolare secca e aggiornamento ISTAT: le scadenze che tornano ogni anno.",
    pubblicata: '2026-12-15',
    aggiornata: '2026-12-15',
    sezioni: [
      {
        titolo: 'IMU: 16 giugno e 16 dicembre',
        paragrafi: [
          "L'IMU si paga in due rate: l'acconto entro il 16 giugno e il saldo entro il 16 dicembre. La casa in cui vivi non la paga, salvo le case di categoria A/1, A/8 e A/9. La pagano la seconda casa e le pertinenze oltre la prima per ciascuna categoria (C/2 cantine, C/6 box, C/7 tettoie).",
          "Le aliquote le decide ogni Comune. Contano quelle pubblicate sul sito del Dipartimento delle Finanze entro il 28 ottobre: se il Comune non le pubblica in tempo, valgono quelle dell'anno prima.",
        ],
        dimora: 'Dimora stima acconto e saldo con il prospetto delle aliquote del tuo Comune, con la delibera da cui vengono, e con un tocco li mette fra le scadenze.',
      },
      {
        titolo: "Contratto d'affitto: 30 giorni",
        paragrafi: [
          "Un contratto d'affitto si registra all'Agenzia delle Entrate entro 30 giorni dalla firma.",
          "Senza cedolare secca, negli anni successivi l'imposta di registro (in genere il 2% del canone dell'anno) si paga entro 30 giorni dalla scadenza dell'annualità precedente.",
          "Con la cedolare secca non si pagano l'imposta di registro e l'imposta di bollo sul contratto: la cedolare le sostituisce, insieme all'IRPEF e alle addizionali sul canone.",
        ],
        dimora: 'Dal contratto Dimora prepara le scadenze che contano: registrazione, cedolare, disdetta e fine del contratto.',
      },
      {
        titolo: "Aggiornamento ISTAT: all'anniversario, se il contratto lo prevede",
        paragrafi: [
          "Se il contratto lo prevede, all'anniversario il canone si può aggiornare con la variazione dell'indice ISTAT dei prezzi per le famiglie di operai e impiegati (FOI), nella misura scritta nel contratto. Nei contratti a canone concordato la misura non supera il 75% della variazione.",
          "Con la cedolare secca l'aggiornamento è sospeso per legge per tutta la durata dell'opzione, anche se il contratto lo prevede.",
          "Dai dati di gennaio 2026 l'ISTAT pubblica l'indice con base 2025. Per confrontare un mese del 2025 con uno del 2026 si usa il coefficiente di raccordo fra le due basi: 1,214.",
        ],
        dimora: "Dimora segue l'indice ufficiale e all'anniversario ti propone il canone aggiornato, con l'indice, i mesi e la fonte. Il canone non cambia da solo: decidi tu.",
        collegamento: { testo: "L'adeguamento ISTAT in Dimora", indirizzo: '/novita/istat-automatico' },
      },
    ],
    nota: 'Queste sono le regole generali. Per il tuo caso, con le sue eccezioni, vale il parere del commercialista o del CAF.',
    fonti: [
      {
        titolo: 'Legge 27 dicembre 2019, n. 160, articolo 1, commi 738-783 (IMU): esenzione della casa principale e pertinenze (commi 740-741), scadenze delle rate (comma 762), pubblicazione delle aliquote entro il 28 ottobre (comma 767)',
        indirizzi: ['https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2019-12-27;160'],
      },
      {
        titolo: 'Comune di Verona, informativa IMU 2026: acconto entro il 16 giugno, saldo entro il 16 dicembre',
        indirizzi: ['https://www.comune.verona.it/content/download/9377/198937/file/IMU_informativa_2026.pdf'],
      },
      {
        titolo: "Agenzia delle Entrate, guida agli affitti (aggiornata al 30 settembre 2022): registrazione, annualità successive, cedolare secca",
        indirizzi: ['https://agenziaentrate.gov.it/portale/documents/20143/3015794/GUIDA%2BAFFITTI%2B17%2BOTTOBRE%2BINTERNET%2B%281%29.pdf'],
      },
      {
        titolo: "Decreto legislativo 14 marzo 2011, n. 23, articolo 3, comma 11: con la cedolare secca l'aggiornamento del canone è sospeso",
        indirizzi: ['https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2011-03-14;23'],
      },
      {
        titolo: 'Decreto del Ministero delle Infrastrutture e dei Trasporti del 16 gennaio 2017, articolo 1, comma 9 (canone concordato: aggiornamento non superiore al 75% della variazione ISTAT), Gazzetta Ufficiale n. 62 del 15 marzo 2017',
        indirizzi: ['https://ance.it/wp-content/uploads/archive/28004-DM%2016-01-2017.pdf'],
      },
      {
        titolo: 'ISTAT, le nuove serie in base 2025 e i coefficienti di raccordo (gennaio 2026)',
        indirizzi: ['https://www.istat.it/wp-content/uploads/2026/01/NM_variazioni_coefficienti_2026.pdf'],
      },
    ],
  },
];
