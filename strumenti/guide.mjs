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
    id: 'luce-fine-tutele-graduali',
    titolo: 'Luce: il 31 marzo 2027 finisce il Servizio a tutele graduali',
    sotto: "Per chi ha ancora la luce nel servizio arrivato dopo la maggior tutela, anche nelle case affittate con il contratto della luce a suo nome.",
    pubblicata: '2026-12-15',
    aggiornata: '2026-12-15',
    sezioni: [
      {
        titolo: 'Chi riguarda',
        paragrafi: [
          "Nel Servizio a tutele graduali ci sono le famiglie non vulnerabili che non avevano scelto un contratto del mercato libero quando è finita la maggior tutela. Dal 1° aprile 2027 il servizio non c'è più.",
          "Riguarda chi è intestatario del contratto della luce. Se in una casa affittata il contratto è ancora a tuo nome, le comunicazioni e la scelta sono tue, non dell'inquilino.",
        ],
      },
      {
        titolo: 'Che cosa succede se non scegli',
        paragrafi: [
          "Chi entro il 31 marzo 2027 non sceglie un'offerta passa in automatico a un'offerta del mercato libero dello stesso venditore: quella con la spesa annua stimata più bassa fra quelle disponibili a dicembre 2026.",
          "La fornitura non si interrompe e non serve firmare un nuovo contratto. Le condizioni valgono almeno 12 mesi e si può cambiare senza costi di recesso anticipato.",
          "I clienti vulnerabili che non scelgono passano invece alla Maggior Tutela. Chi non è già stato riconosciuto come vulnerabile può dichiararlo con il modulo allegato alle bollette da settembre 2026.",
        ],
      },
      {
        titolo: 'Che cosa guardare in bolletta',
        paragrafi: [
          "Da dicembre 2026 la bolletta riporta in sintesi le condizioni dell'offerta che verrebbe applicata. Da gennaio a marzo 2027 arriva un promemoria con il codice dell'offerta.",
          "Con quel codice puoi confrontarla con le altre sul Portale Offerte di ARERA, il sito gratuito dell'Autorità per l'energia.",
        ],
        dimora: 'Se carichi le bollette in Dimora, restano ordinate casa per casa e le ritrovi quando devi confrontare un\'offerta.',
      },
    ],
    nota: "Queste sono le regole generali. Per dubbi sul tuo contratto puoi chiamare il numero verde di ARERA per i consumatori, 800 166 654.",
    fonti: [
      {
        titolo: "ARERA, comunicato stampa del 12 ottobre 2026: le comunicazioni in bolletta sulla fine del Servizio a tutele graduali il 31 marzo 2027",
        indirizzi: ['https://www.arera.it/comunicati-stampa/dettaglio/elettricita-prime-comunicazioni-arera-in-bolletta-per-spiegare-cosa-fare-con-la-fine-del-servizio-a-tutele-graduali-il-31-marzo-2027'],
      },
      {
        titolo: 'ARERA, per il consumatore: clienti vulnerabili e Servizio a tutele graduali',
        indirizzi: ['https://www.arera.it/consumatori/clienti-vulnerabili-e-servizio-tutele-graduali-1'],
      },
      {
        titolo: 'Portale Offerte di ARERA',
        indirizzi: ['https://www.ilportaleofferte.it/'],
      },
    ],
  },
  {
    id: 'affitti-brevi-due-appartamenti',
    titolo: 'Affitti brevi: dal 2026 il regime vale fino a due appartamenti',
    sotto: 'Per chi affitta per pochi giorni, anche con Airbnb o Booking, senza partita IVA.',
    pubblicata: '2026-12-15',
    aggiornata: '2026-12-15',
    sezioni: [
      {
        titolo: "Che cos'è una locazione breve",
        paragrafi: [
          "È l'affitto di un'abitazione per non più di 30 giorni, fatto da una persona fisica fuori da un'attività d'impresa. Valgono anche i servizi di biancheria e pulizia, le singole stanze e la sublocazione.",
        ],
      },
      {
        titolo: "Dal terzo appartamento è un'impresa",
        paragrafi: [
          "Dal 1° gennaio 2026 il regime delle locazioni brevi, cedolare secca compresa, vale per non più di due appartamenti nell'anno. Prima il limite era quattro.",
          "Oltre i due, la legge presume un'attività d'impresa: servono partita IVA, regole fiscali diverse e, di solito, una segnalazione al Comune. La legge non prevede un periodo di passaggio.",
        ],
      },
      {
        titolo: 'Cedolare secca: 21% su un appartamento, 26% sull\'altro',
        paragrafi: [
          "Con la cedolare secca l'aliquota è il 26%. Scende al 21% per i canoni di un solo appartamento, che scegli tu nella dichiarazione dei redditi. Si paga sul canone intero, senza riduzioni.",
          "Se l'incasso passa da un portale o da un'agenzia, di solito trattengono il 21% come acconto e ti danno la certificazione da usare in dichiarazione.",
        ],
      },
      {
        titolo: 'Le regole che restano',
        paragrafi: [
          "Ogni appartamento ha bisogno del codice identificativo nazionale (CIN), da esporre fuori dall'edificio e da scrivere in ogni annuncio, e dei rilevatori di gas e di monossido di carbonio e degli estintori.",
          "Gli ospiti si comunicano alla Questura entro 24 ore dall'arrivo.",
        ],
        dimora: "In Dimora carichi il file delle prenotazioni di Airbnb o Booking: i soggiorni diventano incassi e costi della casa, con commissioni e pulizie.",
      },
    ],
    nota: 'Queste sono le regole generali. Per il tuo caso, con le sue eccezioni e le regole del tuo Comune, vale il parere del commercialista o del CAF.',
    fonti: [
      {
        titolo: "Legge 30 dicembre 2025, n. 199 (legge di bilancio 2026), articolo 1, comma 17: il limite scende a due appartamenti",
        indirizzi: ['https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2025-12-30;199'],
      },
      {
        titolo: "Legge 30 dicembre 2020, n. 178, articolo 1, comma 595: oltre il limite l'attività si presume d'impresa",
        indirizzi: ['https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2020-12-30;178'],
      },
      {
        titolo: "Decreto legge 24 aprile 2017, n. 50, articolo 4: locazioni brevi, cedolare secca e ritenuta degli intermediari",
        indirizzi: ['https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2017-04-24;50~art4'],
      },
      {
        titolo: "Agenzia delle Entrate, Locazioni brevi: la disciplina fiscale e le regole per gli intermediari (aprile 2026)",
        indirizzi: ['https://www.agenziaentrate.gov.it/portale/locazioni-brevi-la-disciplina-fiscale-e-le-regole-per-gli-intermediari'],
      },
      {
        titolo: 'Decreto legge 18 ottobre 2023, n. 145, articolo 13-ter: CIN e dispositivi di sicurezza',
        indirizzi: ['https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2023-10-18;145~art13ter'],
      },
      {
        titolo: "Regione Emilia-Romagna, lettera ai Comuni del 28 gennaio 2026 sul numero massimo di appartamenti (pubblicata dal Comune di Rimini)",
        indirizzi: ['https://www.comune.rimini.it/system/files/2026-01/circolare_numero_massimo_appartamenti.pdf'],
      },
    ],
  },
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
