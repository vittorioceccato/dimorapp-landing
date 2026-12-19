// Controllo della landing (veste nuova, 25/10/2026), con un comando solo e nessuna dipendenza:
//
//     node controlli/controllo.mjs
//
// Legge dal disco la pagina, gli articoli, gli stili e lo script, e verifica:
//   1. i file ci sono: le pagine degli articoli per ogni storia, i video e le locandine, i caratteri;
//   2. la veste: colori e misure stanno SOLO in assets/veste.css, coi valori dell'app (commit scritto in cima);
//      landing.css non scrive colori; nell'HTML gli unici colori sono quelli dei disegni delle case;
//   3. le storie: racconto, carte, piè di pagina e articoli coincidono con strumenti/storie.mjs (parola per parola),
//      e negli articoli pubblici non c'è l'azione dell'app né l'etichetta personale;
//   4. prezzi, prova e pacchetti coincidono con la tabella qui sotto; le domande frequenti sono dieci, nel loro ordine;
//   5. le risorse caricate vengono solo dal sito stesso (più lo script delle statistiche di Vercel, a quel percorso, e iubenda);
//      nessun altro script di terzi, il tag di Google solo dopo il consenso (sezione 12), nessun cookie scritto dallo script;
//   6. i collegamenti vanno solo all'app (login, termini, privacy), alle policy di iubenda, alle pagine e sezioni che esistono, al mailto
//      dell'assistenza e alle fonti degli articoli; ogni «Prova gratis» porta all'iscrizione di oggi;
//   7. Google: un titolo, una descrizione, una canonica per pagina; i dati strutturati si leggono; la mappa del sito ha
//      la landing e gli articoli e nient'altro; robots.txt la indica; vercel.json pulisce gli indirizzi;
//   8. le animazioni: si accendono solo senza «meno animazioni», e senza script la pagina è completa
//      (casa disegnata, immagini delle storie, numeri al loro valore); i video partono solo dallo script.
// Esce con 1 se un controllo fallisce, dopo averli stampati tutti.

import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORIE as TUTTE, PARTI, NOVITA_LANDING, PAGINA_NOVITA, PASSI, DATI, RACCONTI, ORDINE_NOVITA, TIPI_DOCUMENTI, TIPI_IN_FILA, ORIGINE, ISCRIZIONE, indirizzoArticolo, INDIRIZZO_NOVITA } from '../strumenti/storie.mjs';
import { CHI_LA_USA } from '../strumenti/chi-la-usa.mjs';
// Le storie pubblicate (nono giro, 15/12): quelle di storie.mjs più le note di versione dell'app che storie.mjs non ha,
// nell'ordine delle versioni. Le stesse che legge il generatore: strumenti/novita-landing.mjs.
import { STORIE, ORDINE, APP as NOTE_APP, firmaDi, etichettaDi } from '../strumenti/novita-landing.mjs';
import { GUIDE, SEZIONE_GUIDE } from '../strumenti/guide.mjs';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leggi = (f) => fs.readFileSync(path.join(RADICE, f), 'utf8');
const esiste = (f) => fs.existsSync(path.join(RADICE, f));

let falliti = 0, passati = 0;
function verifica(cond, nome, dettaglio) {
  if (cond) passati++; else { falliti++; console.log(`  ✗ ${nome}${dettaglio ? ' — ' + dettaglio : ''}`); }
}
const sezione = (t) => console.log(t);

const entita = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const testo = (html) => entita(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const sp = (s) => String(s).replace(/\u00a0/g, ' '); // lo spazio che non va a capo (sesto giro) vale uno spazio nei confronti
const attributi = (html, nome) => [...html.matchAll(new RegExp(`\\s${nome}="([^"]*)"`, 'g'))].map((m) => entita(m[1]));

const HTML = leggi('index.html');
const VESTE = leggi('assets/veste.css');
const CSS = leggi('assets/landing.css');
const JS = leggi('assets/landing.js');
const ARTICOLI = Object.fromEntries(STORIE.map((s) => [s.id, esiste(`novita/${s.id}.html`) ? leggi(`novita/${s.id}.html`) : '']));
const ELENCO = esiste('novita.html') ? leggi('novita.html') : '';
const GUIDE_HTML = Object.fromEntries(GUIDE.map((g) => [g.id, esiste(`cosa-cambia/${g.id}.html`) ? leggi(`cosa-cambia/${g.id}.html`) : '']));
// Il check-up dell'affitto (bozza del 18/12/2026): una pagina a sé, fuori dalla mappa del sito finché la regia non dice sì.
const CHECK_UP = '/check-up/affitto';
const CHECK_UP_HTML = esiste('check-up/affitto.html') ? leggi('check-up/affitto.html') : '';
const PAGINE = { '/': HTML, [CHECK_UP]: CHECK_UP_HTML, [INDIRIZZO_NOVITA]: ELENCO, ...Object.fromEntries(STORIE.map((s) => [indirizzoArticolo(s.id), ARTICOLI[s.id]])), ...Object.fromEntries(GUIDE.map((g) => [SEZIONE_GUIDE.indirizzo(g.id), GUIDE_HTML[g.id]])) };

/* ---------- 1. I file ---------- */
sezione('1. I file');
for (const f of ['assets/veste.css', 'assets/landing.css', 'assets/landing.js', 'assets/fonts/fraunces-600-latin.woff2', 'assets/fonts/fraunces-600-latin-ext.woff2', 'assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2', 'assets/img/dimorino-cartelle.webp', 'assets/img/quaderno.jpg', 'favicon.svg', 'dimora-og-2026-10.jpg', 'robots.txt', 'sitemap.xml', 'vercel.json', 'novita.html', 'assets/img/app-computer-prima.webp']) verifica(esiste(f), `c'è ${f}`);
for (const s of STORIE) {
  verifica(!!ARTICOLI[s.id], `c'è la pagina novita/${s.id}.html`);
  for (const e of ['mp4', 'jpg', 'webp']) {
    const f = `assets/novita/${s.id}.${e}`;
    verifica(esiste(f), `c'è ${f}`);
    if (e === 'mp4' && esiste(f)) verifica(fs.statSync(path.join(RADICE, f)).size < 1_000_000, `${f} pesa meno di 1 MB`);
  }
}
for (const vecchio of ['assets/stile.css', 'assets/pagina.js']) verifica(!esiste(vecchio), `${vecchio} non c'è più`);

/* ---------- 2. La veste ---------- */
sezione('2. La veste');
verifica(/commit 8a568fa/.test(VESTE.slice(0, 600)), "veste.css dice in cima da quale commit dell'app viene");
// I valori della colonna nuova di app/globals.css (commit 8a568fa).
const COMPITI = {
  '--c-fondo': '#FAF3E3', '--c-scheda': '#FFFDF8', '--c-fondo-tenue': '#F6EEDC', '--c-riga': '#E0D2B6', '--c-bordo': '#E0D2B6',
  '--c-bordo-campo': '#8C8470', '--c-testo': '#27302A', '--c-secondario': '#40453C', '--c-etichetta': '#5A5E54',
  '--c-principale': '#20603D', '--c-principale-ombra': '#174A2F', '--c-su-scuro': '#FFFDF8', '--c-stato-fondo': '#E6EFE7',
  '--c-stato-testo': '#20603D', '--c-esito-fondo': '#E6EFE7', '--c-ritardo': '#8F1818', '--c-accento': '#CE7F33',
  '--c-avviso-fondo': '#FBE3C4', '--c-avviso-testo': '#6B3D0C',
  '--text-piccolo': '14px', '--text-minimo': '13px', '--text-sezione': '17px', '--radius-veste': '14px', '--m-corpo': '16px',
};
for (const [k, v] of Object.entries(COMPITI)) verifica(new RegExp(`${k}:\\s*${v}\\s*;`, 'i').test(VESTE), `veste.css: ${k} = ${v}`);
verifica(/@media \(min-width: 64rem\)\s*\{\s*:root\s*\{\s*--m-corpo:\s*15px/.test(VESTE), "il corpo è 15 px dal computer, come nell'app");
verifica(/font-family: 'Fraunces';\s*font-style: normal;\s*font-weight: 600;/.test(VESTE), 'Fraunces nel solo peso 600');
const cssSenzaCommenti = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
verifica(!/#[0-9a-f]{3,8}\b/i.test(cssSenzaCommenti), 'landing.css non scrive colori esadecimali', (cssSenzaCommenti.match(/#[0-9a-f]{3,8}\b/gi) || []).join(' '));
verifica(!/\brgba?\(|\bhsla?\(|\boklch\(/i.test(cssSenzaCommenti), 'landing.css non scrive colori rgb/hsl/oklch');
verifica(!/font-family:(?!\s*var\()/i.test(cssSenzaCommenti), 'landing.css usa solo i caratteri della veste');
// Gli script in linea si leggono davvero: un errore di sintassi nella testa spegne «vivo» e con lui ogni animazione
// (16/12, un commento andato a capo senza //).
for (const [p, h] of Object.entries(PAGINE)) {
  for (const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    let ok = true; try { new Function(m[1]); } catch { ok = false; }
    verifica(ok, `${p}: lo script in linea si legge senza errori`);
  }
}
for (const [p, h] of Object.entries(PAGINE)) {
  const colori = new Set((h.match(/#[0-9A-Fa-f]{6}\b/g) || []).map((c) => c.toUpperCase()));
  const ammessi = new Set(['#27302A', '#CE7F33', '#F6EEDC', '#FAF3E3']); // il tratto, la porta, il fondo dei disegni; il colore del tema
  verifica([...colori].every((c) => ammessi.has(c)), `${p}: nell'HTML solo i colori dei disegni delle case`, [...colori].filter((c) => !ammessi.has(c)).join(' '));
  verifica(!/\sstyle="[^"]*(color|background)/.test(h), `${p}: nessuno stile in linea con colori`);
}
// I disegni delle sezioni: la casa (Come funziona: il sorgente «casa» della regia, così com'è), l'appartamento (Se
// affitti) e la casa al mare (Seconda casa). Ognuno col suo tocco ambra, che si traccia per ultimo.
const disegnoDi = (id) => { const a = HTML.indexOf(`id="${id}"`); const b = HTML.indexOf('</section>', a); const t = HTML.slice(a, b); const i = t.indexOf('data-disegno'); return i < 0 ? '' : t.slice(i, t.indexOf('</svg>', i)); };
const casa = disegnoDi('come');
// Il suolo (sesto giro): dal centro della casa verso i due lati, oltre il riquadro, fino ai bordi dello schermo.
for (const d of ['M40 100V52q0-8 8-8h6', 'M72 50l34-26 34 26', 'M100 100V86a6 6 0 0 1 12 0v14z', 'M110 100H-590', 'M110 100H810']) verifica(casa.includes(`d="${d}"`), `la casa di Come funziona ha il tratto ${d}`);
verifica(/x="78" y="48" width="56" height="52"/.test(casa) && /x="134" y="58" width="40" height="42"/.test(casa), 'la casa di Come funziona ha i suoi due corpi');
for (const id of ['come', 'affitti', 'immobili']) {
  const d = disegnoDi(id);
  verifica(d.length > 0, `${id}: c'è il disegno della sezione`);
  verifica(/class="porta"[^>]*fill="#CE7F33"/.test(d), `${id}: il disegno ha il tocco ambra`);
  const i = [...d.matchAll(/--i:([\d.]+)/g)].map((m) => +m[1]);
  const porta = +((/class="porta"[^>]*--i:([\d.]+)/.exec(d) || [])[1] ?? -1);
  verifica(i.length > 3 && porta === Math.max(...i), `${id}: il tocco ambra si traccia per ultimo`);
}

/* ---------- 3. Le storie ---------- */
sezione('3. Le storie');
// L'ordine della pagina (ottavo giro, 11/11): apertura, fascicolo, come funziona, se affitti, per ogni immobile, le
// risposte, la storia del quaderno, (chi la usa), telefono, prezzi, sicurezza, domande, chiusura.
const ordinePagina = ['fascicolo', 'come', 'affitti', 'immobili', 'risposte', 'storia', 'prezzi', 'sicurezza', 'domande', 'inizia'].map((id) => HTML.indexOf(`id="${id}"`));
verifica(ordinePagina.every((x, i) => x > 0 && (i === 0 || x > ordinePagina[i - 1])), "l'ordine delle sezioni", ordinePagina.join(' '));
verifica(HTML.indexOf('class="telefono-sezione"') > HTML.indexOf('id="storia"') && HTML.indexOf('class="telefono-sezione"') < HTML.indexOf('id="prezzi"'), 'il riquadro del telefono fra la storia e i prezzi');
const testoPagina = testo(HTML);
verifica(!HTML.includes('id="numeri"') && !testoPagina.includes('Non sono conti da fare a mente'), "la sezione dei numeri non c'è più");
for (const via of ['Se hai una seconda casa', 'Ogni mese, qualcosa in meno', 'Ottobre 2026', 'Ci stiamo lavorando', 'Il canone, anche quando arriva a metà', 'Decide il commercialista', "L'affitto, dal contratto alla disdetta", 'più di 130', 'Più di 130']) verifica(!testoPagina.includes(via), `nella pagina non c'è più «${via}»`);
verifica(testoPagina.includes('Per ogni immobile che hai') && testoPagina.includes('Se affitti una casa'), 'i titoli delle due sezioni');
// I racconti
const racconti = {
  AFFITTO: HTML.slice(HTML.indexOf('<!--RACCONTO-AFFITTO-->'), HTML.indexOf('<!--/RACCONTO-AFFITTO-->')),
  IMMOBILI: HTML.slice(HTML.indexOf('<!--RACCONTO-IMMOBILI-->'), HTML.indexOf('<!--/RACCONTO-IMMOBILI-->')),
};
const racconto = Object.values(racconti).join('\n');
const idPasso = (p) => p.storia || p.passo;
for (const [nome, r] of Object.entries(racconti)) {
  verifica(JSON.stringify(attributi(r, 'data-storia')) === JSON.stringify(RACCONTI[nome].map(idPasso)), `il racconto ${nome}: ${RACCONTI[nome].map(idPasso).join(', ')}`, attributi(r, 'data-storia').join(', '));
}
verifica(HTML.indexOf('<!--RACCONTO-AFFITTO-->') > HTML.indexOf('id="affitti"') && HTML.indexOf('<!--RACCONTO-IMMOBILI-->') > HTML.indexOf('id="immobili"') && !HTML.includes('RACCONTO-COME') && !HTML.includes('racconto-singolo') && Object.keys(RACCONTI).join() === 'AFFITTO,IMMOBILI', 'ogni racconto sta nella sua sezione; «Come funziona» non ha più il blocco dell\'articolo in evidenza');
for (const p of Object.values(RACCONTI).flat()) {
  const blocco = racconto.slice(racconto.indexOf(`data-storia="${idPasso(p)}"`));
  const art = testo(blocco.slice(0, blocco.indexOf('</article>')));
  if (p.passo) {
    const x = PASSI[p.passo];
    verifica(art.includes(x.titolo) && art.includes(x.testo) && blocco.startsWith(`data-storia="${p.passo}" data-immagine="${x.immagine}"`) && esiste(x.immagine.slice(1)), `passo «${x.titolo}»: testo e schermata`);
  } else {
    const st = STORIE.find((x) => x.id === p.storia);
    verifica(!!st && art.includes(st.titolo) && art.includes(p.testo ?? st.testo) && blocco.slice(0, blocco.indexOf('</article>')).includes(`href="${indirizzoArticolo(st.id)}"`), `passo «${st?.titolo}»: testo e articolo`);
  }
}
verifica(!racconto.includes('canone-a-meta'), 'nessun racconto ha il canone a metà');
verifica(racconti.AFFITTO.includes('data-storia="pacchetto-commercialista"') && !racconti.AFFITTO.includes('/assets/novita/canone'), 'Se affitti: resta il video del commercialista, esce quello del canone');
for (const [id, d] of Object.entries(DATI)) {
  const blocco = racconti.IMMOBILI.slice(racconti.IMMOBILI.indexOf(`data-storia="${id}"`));
  const storia = blocco.slice(0, blocco.indexOf('</article>'));
  verifica(testo(storia).includes(sp(d.testo)) && storia.includes(`href="${d.indirizzo.replace(/&/g, '&amp;')}"`) && testo(storia).includes(d.fonte), `immobili: il dato «${d.testo.slice(0, 30)}…» con la sua fonte`);
}
verifica(DATI['imu-calcolata'].testo === 'Una spesa importante, ogni anno: in media €\u00a0977 di IMU per una seconda casa nei capoluoghi. Dimora la calcola e la mette a budget, così non ti coglie di sorpresa.' && DATI['imu-calcolata'].fonte.startsWith('UIL'), "i numeri (quinto giro): l'IMU media, fonte UIL");
verifica(DATI['rate-condominio'].testo === 'Più di 45 milioni di italiani hanno a che fare con bilanci, preventivi e rate del condominio.' && DATI['rate-condominio'].fonte.startsWith('Notariato con ANACI'), 'i numeri (quinto giro): il condominio, fonte Notariato con ANACI');
const scenaHtml = HTML.slice(HTML.indexOf('data-scena'), HTML.indexOf('</section>', HTML.indexOf('data-scena')));
const importiScena = [...scenaHtml.matchAll(/class="scadenza-importo">([^<]+)</g)].map((m) => m[1]);
verifica(importiScena.length === 3 && importiScena.every((x) => /^€&nbsp;\d+(,\d\d)?$/.test(x)) && ['€&nbsp;312', '€&nbsp;828,67'].every((x) => importiScena.includes(x)), "le scadenze di esempio: importi come nell'app («€ 312», «€ 828,67»), col simbolo che non va a capo");
// Il numero dei documenti: in evidenza, lo stesso in tutta la pagina e negli articoli
verifica(TIPI_DOCUMENTI === 120, 'il numero dei documenti è 120 (124 righe riconosciute su 136, la decina sotto)');
const numero = HTML.slice(HTML.indexOf('data-numero'), HTML.indexOf('</p>', HTML.indexOf('data-numero')));
verifica(HTML.indexOf('data-numero') > HTML.indexOf('id="come"') && HTML.indexOf('data-numero') < HTML.indexOf('data-passi'), 'il numero sta in Come funziona, sopra la casa');
verifica(numero.includes(`<span class="numero-cifra">${TIPI_DOCUMENTI}</span>`) && testo(numero).includes(`Più di ${TIPI_DOCUMENTI} tipi di documenti della casa, riconosciuti: dal rogito alla bolletta, dal contratto d'affitto al preventivo del condominio.`) && !HTML.includes('data-conta') && !JS.includes('data-conta') && !/contatore\s*=/.test(JS), 'il numero e la sua frase: fermo a 120, nessuno script lo fa contare');
for (const [pg, h] of Object.entries(PAGINE)) {
  const numeri = [...testo(h).matchAll(/più di (\d+|cento) tipi/gi)].map((m) => m[1]);
  verifica(numeri.every((n) => n === String(TIPI_DOCUMENTI)), `${pg}: «più di ${TIPI_DOCUMENTI} tipi» ovunque`, numeri.join(' '));
}
// Il commercialista e il CAF
for (const t of ['Tutto pronto per il commercialista o il CAF', 'Segni la spesa da portare al commercialista o al CAF', 'Al commercialista o al CAF, un pacchetto pronto.', 'i documenti da portare al commercialista o al CAF']) verifica(testoPagina.includes(t), `CAF: «${t}»`);
// I disegni grandi: la casa in Come funziona, l'appartamento in Se affitti
verifica(/class="casa-disegno" data-disegno[\s\S]{0,80}<svg class="casa-grande"/.test(HTML.slice(HTML.indexOf('id="come"'), HTML.indexOf('id="affitti"'))), 'Come funziona: la casa grande');
verifica(/class="disegno-grande" data-disegno[\s\S]{0,80}<svg class="casa-grande"/.test(HTML.slice(HTML.indexOf('id="affitti"'), HTML.indexOf('id="immobili"'))), "Se affitti: l'appartamento grande");
// L'apertura: come la landing di prima, nella veste nuova (le schermate dell'app con dati inventati).
const apertura = HTML.slice(HTML.indexOf('class="apertura"'), HTML.indexOf('id="come"'));
for (const t of ['Gestione di immobili e affitti', 'Le tue case e i tuoi affitti, sotto controllo.', 'Fotografi un documento: Dimora lo mette nella casa giusta, ne ricava i dati e si ricorda le scadenze. Un fascicolo per ogni casa, che si compila da solo.', 'Inizia la prova gratuita', 'Dal computer hai tutti gli immobili sotto gli occhi.', 'Dal telefono fotografi il documento e lo confermi.', 'Fai una foto o carica un PDF. Dimora compila per te.']) verifica(testo(apertura).includes(t), `apertura: «${t.slice(0, 40)}»`);
verifica(!testo(apertura).includes('Da una foto.'), 'apertura: il titolo senza «Da una foto.»');
for (const f of ['app-computer.webp', 'app-telefono.webp', 'foto-bolletta.webp']) verifica(apertura.includes(`src="/assets/img/${f}"`) && esiste(`assets/img/${f}`), `apertura: ${f}`);
// Dimorino in apertura è uno sfondo (Natale, 16/12/2026): un'immagine sola, scelta prima del disegno.
verifica(apertura.includes('<span class="dimorino-apertura" aria-hidden="true"></span>') && CSS.includes("background: url('/assets/img/dimorino-lettura.webp')") && CSS.includes("[data-natale] .dimorino-apertura {") && esiste('assets/img/dimorino-lettura.webp') && esiste('assets/img/natale-dimorino-lettura.webp'), 'apertura: Dimorino, con la sua immagine di Natale');
verifica(esiste('assets/img/natale-casa.svg') && esiste('assets/img/natale-palazzo.svg') && CSS.includes("[data-natale] .casa-disegno::after") && CSS.includes("url('/assets/img/natale-palazzo.svg')") && !/(^|\n)\.(casa-disegno|disegno-grande)::after/.test(CSS), 'Natale: le chicche nei disegni delle case, solo con data-natale');
// Il telefono e gli store
const telefono = testo(HTML.slice(HTML.indexOf('class="telefono-sezione"'), HTML.indexOf('id="prezzi"')));
for (const t of ['Pensata anche per il telefono', 'App Store · in arrivo', 'Google Play · in arrivo', 'Presto anche su App Store e Google Play.']) verifica(telefono.includes(t), `telefono: «${t}»`);
verifica(testoPagina.includes('Presto anche su App Store e Google Play. Entri con la tua mail'), 'le domande dicono ancora «Presto anche su App Store e Google Play»');
// Ottavo giro (11/11): novità e «In arrivo» fuori dalla pagina. Restano /novita e gli articoli, dal piè di pagina.
const testata = HTML.slice(HTML.indexOf('<!--TESTATA-->'), HTML.indexOf('<!--/TESTATA-->'));
const apertura0 = HTML.slice(HTML.indexOf('<!--ULTIMA-NOVITA-->'), HTML.indexOf('<!--/ULTIMA-NOVITA-->'));
verifica(!HTML.includes('id="novita"') && !HTML.includes('<!--NOVITA-->') && !HTML.includes('<!--IN-ARRIVO-->') && !HTML.includes('class="in-arrivo') && !HTML.includes('class="cresce') && !testoPagina.includes('Dimora cresce con te') && !testoPagina.includes('adeguamento ISTAT del canone, automatico'), 'nella pagina non ci sono più il blocco delle novità né «In arrivo»');
// Nono giro (15/12, Vitto): «Novità» torna nel menu, al computer e al telefono, e la home la richiama in cima.
verifica((testata.match(/<a href="\/novita">Novità<\/a>/g) || []).length === 2 && (testata.match(/<a href="\/#prezzi">Prezzi<\/a>/g) || []).length === 2, 'il menu ha la voce «Novità», al computer e al telefono');
verifica(new RegExp(`<a class="ultima-novita" href="${indirizzoArticolo(ORDINE[0])}">`).test(apertura0) && testo(apertura0).includes('Novità ' + sp(STORIE.find((x) => x.id === ORDINE[0]).titolo)), "in cima alla home il richiamo dell'ultima novità, verso il suo articolo");
verifica(!/href="\/#novita"/.test(Object.values(PAGINE).join('')), 'nessun collegamento porta più a /#novita');
verifica(!HTML.includes('class="aggiornamento') && !HTML.includes('<!--AGGIORNAMENTI-->') && !testoPagina.includes('Gli ultimi aggiornamenti'), "la fila degli aggiornamenti non c'è più");
// La pagina di tutte le novità
const elenco = ELENCO.slice(ELENCO.indexOf('<main'), ELENCO.indexOf('</main>'));
verifica(/<h1[^>]*>Le novità di Dimora<\/h1>/.test(elenco) && PAGINA_NOVITA.titolo === 'Le novità di Dimora', '/novita: il titolo');
const carteElenco = [...elenco.matchAll(/<h[23] class="carta-titolo"><a href="(\/novita\/[^"]+)">/g)].map((m) => m[1]);
verifica(JSON.stringify(carteElenco) === JSON.stringify(ORDINE.map(indirizzoArticolo)) && ORDINE.length === STORIE.length && STORIE.every((x) => ORDINE.includes(x.id)), '/novita: tutti gli articoli pubblicati, dal più recente', carteElenco.join(' '));
// Nono giro (15/12): le novità per aggiornamento, come le note di versione dell'app, e «Cosa cambia per chi ha casa».
const versioniElenco = [...elenco.matchAll(/<section class="versione"[\s\S]*?<\/section>/g)].map((m) => m[0]);
const nomiVersioni = [...new Set(NOTE_APP.map((x) => x.nomeVersione))];
verifica(versioniElenco.length === nomiVersioni.length && nomiVersioni.every((n, i) => testo(versioniElenco[i]).includes(n)), "/novita: un blocco per aggiornamento, dal più recente, come nell'app", String(versioniElenco.length));
verifica(NOTE_APP.every((x) => testo(elenco).includes(sp(x.titolo)) || STORIE.some((s) => s.id === x.id)), "/novita: ogni nota di versione dell'app c'è, col suo titolo");
verifica(testo(versioniElenco[0] || '').includes(PAGINA_NOVITA.ultimo) && versioniElenco.slice(1).every((v) => !testo(v).includes(PAGINA_NOVITA.ultimo)), "/novita: «Ultimo aggiornamento» solo sul primo");
verifica(elenco.indexOf('id="aggiornamenti"') > 0 && elenco.indexOf('id="cosa-cambia"') > elenco.indexOf('id="aggiornamenti"'), '/novita: prima gli aggiornamenti, poi «Cosa cambia per chi ha casa»');
verifica(GUIDE.every((g) => elenco.includes(`href="${SEZIONE_GUIDE.indirizzo(g.id)}"`)), "/novita: ogni guida di «Cosa cambia» ha la sua carta");
for (const g of GUIDE) {
  const h = GUIDE_HTML[g.id];
  verifica(!!h, `c'è la pagina cosa-cambia/${g.id}.html`);
  if (!h) continue;
  const corpo = testo(h.slice(h.indexOf('<main'), h.indexOf('</main>')));
  const attesi = [g.titolo, g.sotto, ...g.sezioni.flatMap((x) => [x.titolo, ...x.paragrafi, x.dimora].filter(Boolean)), ...g.fonti.map((f) => f.titolo)];
  const mancanti = attesi.filter((t) => !corpo.includes(sp(t)));
  verifica(mancanti.length === 0, `guida ${g.id}: tutti i testi, parola per parola`, mancanti.map((m) => m.slice(0, 50)).join(' | '));
  verifica(g.fonti.length > 0 && g.fonti.every((f) => f.indirizzi.every((u) => h.includes(`href="${u}"`))), `guida ${g.id}: ogni fonte col suo collegamento`);
  verifica(!/ti spetta|hai diritto|risparmi/i.test(corpo), `guida ${g.id}: niente «ti spetta», «hai diritto», «risparmi»`);
  verifica(h.includes('<!--TESTATA-->') && h.includes('<!--PIEDE-->') && h.includes(`href="${ISCRIZIONE}"`), `guida ${g.id}: testata, piè di pagina e iscrizione`);
}
verifica(ORDINE.every((id) => elenco.includes(`data-video-carta="/assets/novita/${id}.mp4"`)), '/novita: ogni carta col suo video piccolo');
for (const s of STORIE) {
  const h = ARTICOLI[s.id];
  if (!h) continue;
  const corpo = testo(h.slice(h.indexOf('<main'), h.indexOf('</main>')));
  const a = s.articolo;
  const chiusa = a.fonti.length ? PARTI.fonti : a.senzaFonti;
  verifica(a.fonti.length > 0 || /^Senza fonti: /.test(a.senzaFonti || ''), `articolo ${s.id}: le fonti, o la riga «Senza fonti»`);
  const attesi = [s.titolo, a.rigaSotto, PARTI.perche, ...a.perche, PARTI.passi, ...a.passi, PARTI.alComando, a.alComando, firmaDi(s), etichettaDi(s), chiusa, PARTI.azione, ...a.fonti.map((f) => f.titolo)];
  const mancanti = attesi.filter((t) => !corpo.includes(sp(t)));
  verifica(mancanti.length === 0, `articolo ${s.id}: tutti i testi, parola per parola`, mancanti.map((m) => m.slice(0, 50)).join(' | '));
  verifica(!/Nota interna/.test(corpo), `articolo ${s.id}: niente note interne della regia`);
  for (const f of a.fonti) for (const u of f.indirizzi) verifica(h.includes(`href="${u}"`), `articolo ${s.id}: la fonte ${new URL(u).hostname} ha il collegamento`);
  const ordine = [a.rigaSotto, PARTI.perche, PARTI.passi, PARTI.alComando, PARTI.azione, firmaDi(s), chiusa].map((t) => corpo.indexOf(t));
  verifica(ordine.every((x, i) => i === 0 || x > ordine[i - 1]), `articolo ${s.id}: le parti nel loro ordine`);
  for (const via of ['Guarda la tua IMU', 'Prepara il pacchetto', 'Carica un preventivo', 'Carica il preventivo', 'Vai agli incassi', 'saldo stimato']) verifica(!corpo.includes(via), `articolo ${s.id}: niente «${via}» dell'app`);
  verifica(h.includes(`href="${ISCRIZIONE}"`) && h.includes('data-evento="clic_inizia_prova"'), `articolo ${s.id}: «Prova Dimora gratis» porta all'iscrizione`);
  verifica(h.includes('<!--TESTATA-->') && h.includes('<!--PIEDE-->'), `articolo ${s.id}: testata e piè di pagina della landing`);
  verifica(h.includes(`data-src="/assets/novita/${s.id}.mp4"`) && h.includes(`src="/assets/novita/${s.id}.webp"`) && h.includes(`content="${ORIGINE}/assets/novita/${s.id}.jpg"`), `articolo ${s.id}: il suo video e la sua locandina`);
  verifica(/<video[^>]*\smuted\b[^>]*\splaysinline\b[^>]*\sautoplay\b/.test(h) && !/<video[^>]*\ssrc=/.test(h), `articolo ${s.id}: il video muto, in linea e in autoplay, e non si scarica senza lo script`);
  verifica(h.includes(`<a class="indietro" href="${INDIRIZZO_NOVITA}">`) && h.includes(`>${PAGINA_NOVITA.altre}</h2>`), `articolo ${s.id}: «Tutte le novità» porta a /novita`);
}
const piede = HTML.slice(HTML.indexOf('<!--PIEDE-NOVITA-->'), HTML.indexOf('<!--/PIEDE-NOVITA-->'));
verifica(STORIE.every((s) => piede.includes(`href="${indirizzoArticolo(s.id)}"`)) && piede.includes(`href="${INDIRIZZO_NOVITA}"`) && !piede.includes('canone-a-meta'), 'il piè di pagina porta a tutti gli articoli pubblicati e a /novita');
verifica(!esiste('novita/canone-a-meta.html'), 'la pagina del canone a metà non c\'è');

/* ---------- 4. Prezzi e domande (testi di oggi, corretti il 22/10) ---------- */
sezione('4. Prezzi e domande');
const PIANI = {
  'Dimora':      { anno: '59 €',  mese: '6,90 €',  immobili: 3,  letture: 20, gb: 5,  regalo: 20, risparmio: '23,80 €' },
  'Dimora Plus': { anno: '119 €', mese: '12,90 €', immobili: 10, letture: 40, gb: 10, regalo: 40, risparmio: '35,80 €' },
  'Dimora Max':  { anno: '219 €', mese: '22,90 €', immobili: 25, letture: 80, gb: 20, regalo: 80, risparmio: '55,80 €' },
};
const cent = (s) => { const m = /^(\d+)(?:,(\d{2}))? €$/.exec(s); return +m[1] * 100 + +(m[2] || 0); };
for (const [nome, p] of Object.entries(PIANI)) {
  const i = HTML.indexOf(`data-piano="${nome}"`);
  const scheda = testo(HTML.slice(i, HTML.indexOf('</article>', i)));
  for (const t of [p.anno, p.mese, `Fino a ${p.immobili} immobili`, `${p.letture} letture AI al mese`, `${p.gb} GB di archivio`, `${p.regalo} letture AI in più`, `Con l'annuale risparmi ${p.risparmio}`]) verifica(scheda.includes(t), `${nome}: «${t}»`);
  verifica(cent(p.mese) * 12 - cent(p.anno) === cent(p.risparmio), `${nome}: il risparmio è dodici mesi meno l'annuale`);
}
const risparmioMax = Math.max(...Object.values(PIANI).map((p) => (cent(p.mese) * 12 - cent(p.anno)) / (cent(p.mese) * 12)));
verifica(testo(HTML).includes(`risparmi fino al ${Math.floor(risparmioMax * 100)}%`), "l'interruttore dice il risparmio massimo, arrotondato per difetto");
verifica(testo(HTML).includes("30 giorni, 20 letture con l'AI e 1 GB di archivio, senza carta e senza addebiti automatici. Tutte le funzioni, senza limite di immobili."), 'la prova gratuita, parola per parola');
const faqLetture = (/<details class="domanda"><summary><h3>Come funzionano le letture AI\?<\/h3>[\s\S]*?<\/details>/.exec(HTML) || [''])[0];
const sezionePrezzi = testo(HTML.slice(HTML.indexOf('id="prezzi"'), HTML.indexOf('id="sicurezza"')));
verifica(testo(faqLetture).includes('Ti servono più letture? Ci sono i pacchetti aggiuntivi: 10 letture a 4,90 €, 20 a 7,90 €, 100 a 34,90 €. Valgono 12 mesi e si comprano con un piano attivo.') && (testoPagina.match(/pacchetti aggiuntivi/g) || []).length === 1 && !sezionePrezzi.includes('pacchetti'), 'i pacchetti: una volta sola, nella domanda «Come funzionano le letture AI?», fuori dalla sezione dei prezzi');
const DOMANDE = ['Per chi è pensata Dimora?', 'Non basta ChatGPT?', 'Che cosa succede alla fine della prova?', 'Quanto costa dopo la prova?', 'Come funzionano le letture AI?', 'Quali documenti legge?', 'Quanto può essere lungo un documento?', 'I miei documenti sono al sicuro?', 'Serve installare qualcosa?', 'Posso portare via i miei dati?'];
const domande = [...HTML.matchAll(/<details class="domanda"><summary><h3>([^<]+)<\/h3>/g)].map((m) => entita(m[1]));
verifica(JSON.stringify(domande) === JSON.stringify(DOMANDE), 'le dieci domande nel loro ordine', domande.join(' | '));
verifica(!/<details class="domanda" open/.test(HTML), 'le domande partono chiuse');
/* Quarto giro (26/10): i testi del comando, parola per parola. */
const domandeTesto = testo(HTML.slice(HTML.indexOf('id="domande"'), HTML.indexOf('</section>', HTML.indexOf('id="domande"'))));
verifica(domandeTesto.includes("Per chi è pensata Dimora? Per chi gestisce direttamente i propri immobili, soprattutto chi ne ha più di uno: la casa in cui vive, le seconde case, quelle che affitta, quelle di famiglia. Per capire se ti è utile c'è la prova gratuita."), 'domande: «Per chi è pensata Dimora?» del quarto giro');
verifica(domandeTesto.includes("Non basta ChatGPT? Un assistente può leggere un documento. Dimora tiene il fascicolo di ogni casa negli anni, ti avvisa da sola quando qualcosa scade e fa i conti con le regole italiane, come l'IMU del tuo Comune."), 'domande: «Non basta ChatGPT?» subito dopo');
verifica(!/FAQPage/.test(HTML), 'le domande non sono nei dati strutturati (niente FAQ da aggiornare)');
verifica(testo(apertura).includes('Contratti, canoni incassati e mesi che mancano') && !testoPagina.includes('incassi e pagamenti in ritardo'), 'apertura: «Contratti, canoni incassati e mesi che mancano»');
verifica(/<p class="apertura-motto">Archivia<span class="punto">\.<\/span> Compila<span class="punto">\.<\/span> Ricorda<span class="punto">\.<\/span> Fa i conti<span class="punto">\.<\/span><\/p>/.test(apertura) && CSS.includes('.apertura-motto .punto { color: var(--c-accento); }') && apertura.indexOf('apertura-motto') < apertura.indexOf('data-posizione="apertura"'), 'apertura: il motto prima del pulsante, coi punti in ambra');
verifica(/<p class="apertura-sicuro"><a href="#sicurezza"><svg[\s\S]*?<\/svg><span>I tuoi documenti in un archivio privato e cifrato\. Non li usiamo per addestrare modelli\.<\/span><\/a><\/p>/.test(apertura) && apertura.indexOf('apertura-sicuro') > apertura.indexOf('apertura-nota'), 'apertura: il lucchetto sotto la nota porta alla sezione');
const fascicolo = HTML.slice(HTML.indexOf('class="funzioni"'), HTML.indexOf('id="affitti"'));
const vociFascicolo = [...fascicolo.matchAll(/<h4>([^<]+)<\/h4>/g)].map((m) => m[1]);
verifica(testo(fascicolo).includes('Un fascicolo per ogni casa, che si compila da solo. Non una cartella di file: i documenti diventano dati in ordine. Rendite, canoni, rate, scadenze e spese di ogni casa, sempre aggiornati e collegati al documento da cui vengono.') && JSON.stringify(vociFascicolo) === JSON.stringify(['Le scadenze te le ricorda Dimora', 'Costi e rendimento, casa per casa', 'Tutto pronto per il commercialista o il CAF']) && !testoPagina.includes('Tre cose in meno'), 'il fascicolo: titolo, riga e le tre voci (scadenze, costi e rendimento, commercialista)', vociFascicolo.join(' | '));
const risposte = HTML.slice(HTML.indexOf('id="risposte"'), HTML.indexOf('</section>', HTML.indexOf('id="risposte"')));
const RISPOSTE = [
  ["Quanto mi è costata la casa al mare quest'anno?", 'Apri la scheda della casa: € 3.240 fra condominio, bollette e lavori, ogni spesa con il suo documento.'],
  ["Quanta IMU pago a dicembre sull'appartamento in affitto?", '€ 412,50. È già fra le scadenze, calcolata con le aliquote del tuo Comune.'],
  ["Entro quando devo dare la disdetta all'inquilino?", 'Entro il 30 dicembre 2026. È fra le scadenze, e Dimora te lo ricorda per tempo.'],
  ["Dov'è il rogito di casa mia?", 'Nei documenti della casa, insieme a visura, mutuo e polizza. Lo apri con un tocco.'],
  ['Quanto mi rende davvero l\'appartamento che affitto?', 'Dal contratto Dimora prepara i canoni di ogni mese. Tu confermi l\'incasso e lei li mette accanto alle spese della casa: vedi quanto ti resta, anno per anno.'],
];
verifica(HTML.indexOf('id="risposte"') > HTML.indexOf('id="immobili"') && HTML.indexOf('id="risposte"') < HTML.indexOf('id="storia"'), 'le risposte dopo «Per ogni immobile che hai», prima della storia');
verifica(testo(risposte).includes("Le risposte, senza cercare nei cassetti. Quello che oggi cerchi fra mail, estratti conto e cartelle, in Dimora lo trovi in un colpo d'occhio."), 'le risposte: titolo e riga');
verifica(RISPOSTE.every(([d, a]) => risposte.includes(`<dt>${d.replace(/&/g, '&amp;')}</dt><dd>${a.replace(/€ /g, '€&nbsp;')}</dd>`)) && (risposte.match(/<dt>/g) || []).length === 5, 'le risposte: le cinque righe, domanda e risposta (quinto giro)');
verifica(CSS.includes('.risposta dt { font-family: var(--font-titoli); font-weight: 600; font-style: italic;') && /@media \(min-width: 48rem\) \{ \.risposta \{ grid-template-columns/.test(CSS) && !/<video|data-video/.test(risposte), 'le risposte: domanda in corsivo, a fianco solo dal tablet, nessun video');
verifica(testoPagina.includes('Mia mamma segue da sola più di una casa, compresa quella di mia nonna: tiene tutto a mano, nel quaderno della foto, con una cura che rispetto. Io ho voluto togliere la fatica di rimettere insieme i pezzi.'), 'la storia: la frase nuova');
const sicurezza = HTML.slice(HTML.indexOf('id="sicurezza"'), HTML.indexOf('</section>', HTML.indexOf('id="sicurezza"')));
verifica(sicurezza.includes('<p class="sicurezza-evidenza">Rogiti, contratti ed estratti conto sono carte personali: le trattiamo così.</p>') && !sicurezza.includes('Ecco dove stanno'), 'sicurezza: la riga in evidenza');
const vociSicure = [...sicurezza.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
verifica(JSON.stringify(vociSicure) === JSON.stringify(['Dove stanno', 'Letti solo per te', 'Ogni documento al suo posto.', 'Li porti via quando vuoi']), 'sicurezza: la voce nuova fra «Letti solo per te» e «Li porti via quando vuoi»', vociSicure.join(' | '));
verifica(testo(sicurezza).includes('Ogni documento al suo posto. Ogni documento resta collegato alla sua casa e ai dati che ne sono stati ricavati. Se un dato manca, Dimora te lo chiede e non lo inventa.'), 'sicurezza: la frase di riserva (dalla scheda la fonte si vede solo per i dati catastali)');
verifica(!/Unione Europea|a prova di hacker|sicurezza bancaria|militare/i.test(testoPagina), 'sicurezza: nessuna frase non verificata (niente «Unione Europea», niente parole grosse)');

/* ---------- 5. Le risorse ---------- */
sezione('5. Le risorse');
const STATISTICHE = '/_vercel/insights/script.js';
// L'unico script di un altro sito scritto nelle pagine, allargato di proposito il 2/11 (il banner dei cookie).
const IUBENDA = 'https://embeds.iubenda.com/widgets/174daf15-ffb6-44a7-95b9-717a8e59ce4f.js';
// Lo stato di partenza del consenso: l'unico gtag( scritto nelle pagine, in testa, e controllato alla sezione 12.
const CONSENSO_PAGINA = /<script>\n  window\.dataLayer = window\.dataLayer \|\| \[\];\n  function gtag\(\) \{ dataLayer\.push\(arguments\); \}\n  gtag\('consent', 'default', \{ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' \}\);\n<\/script>\n/;
for (const [p, h] of Object.entries(PAGINE)) {
  const senzaLink = h.replace(/<a\s[^>]*>/g, '');
  const risorse = [...attributi(senzaLink, 'src'), ...attributi(senzaLink, 'data-src'), ...[...h.matchAll(/<link[^>]+href="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^https:\/\/dimorapp\.com\//.test(u))];
  const esterne = risorse.filter((u) => /^(https?:)?\/\//.test(u));
  verifica(esterne.length === 1 && esterne[0] === IUBENDA, `${p}: da un altro sito solo lo script di iubenda`, esterne.join(' '));
  const mancanti = risorse.filter((u) => u.startsWith('/') && u !== STATISTICHE).map((u) => u.slice(1)).filter((u) => !esiste(u));
  verifica(mancanti.length === 0, `${p}: ogni risorsa è un file del repository`, mancanti.join(' '));
  const script = [...h.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
  verifica(JSON.stringify(script) === JSON.stringify([IUBENDA, '/assets/landing.js', STATISTICHE]), `${p}: solo iubenda, landing.js e le statistiche di Vercel`, script.join(' '));
  verifica(!/googletagmanager|google-analytics|gtag\(|fbq\(|hotjar|clarity\.ms/i.test(h.replace(CONSENSO_PAGINA, '')), `${p}: nessun tag di terzi scritto nella pagina`);
}
verifica(!/document\.cookie|localStorage|sessionStorage/.test(JS), 'lo script non scrive cookie né memoria del browser');
verifica(!/\bfetch\(|XMLHttpRequest|sendBeacon/.test(JS), 'lo script non chiama nessun indirizzo');

/* ---------- 6. I collegamenti ---------- */
sezione('6. I collegamenti');
const FONTI = new Set([...STORIE, ...GUIDE.map((g) => ({ articolo: g }))].flatMap((s) => s.articolo.fonti.flatMap((f) => f.indirizzi)));
// Le fonti del check-up: quelle delle guide, più la legge 392/1978 (le spese del condominio a carico dell'inquilino).
FONTI.add('https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1978-07-27;392');
const APP = new Set([ISCRIZIONE, 'https://app.dimorapp.com/termini', 'https://app.dimorapp.com/privacy', 'https://www.iubenda.com/privacy-policy/83662325', 'https://www.iubenda.com/privacy-policy/83662325/cookie-policy']);
const SEZIONI = new Set([...HTML.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const [p, h] of Object.entries(PAGINE)) {
  const hrefs = [...h.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map((m) => entita(m[1]));
  const strani = hrefs.filter((u) => {
    if (APP.has(u) || FONTI.has(u) || u === 'mailto:assistenza@dimorapp.com' || u === '/' || u === INDIRIZZO_NOVITA) return false;
    if (u.startsWith('/#')) return !SEZIONI.has(u.slice(2));
    if (u.startsWith('#')) return !new RegExp(`\\sid="${u.slice(1)}"`).test(h);
    if (u.startsWith('/novita/')) return !STORIE.some((s) => indirizzoArticolo(s.id) === u);
    if (u.startsWith('/cosa-cambia/')) return !GUIDE.some((g) => SEZIONE_GUIDE.indirizzo(g.id) === u);
    if (u.startsWith(INDIRIZZO_NOVITA + '#')) return !new RegExp(`\\sid="${u.slice(INDIRIZZO_NOVITA.length + 1)}"`).test(ELENCO);
    return true;
  });
  verifica(strani.length === 0, `${p}: ogni collegamento va dove deve`, strani.join(' '));
  const prova = [...h.matchAll(/<a\s[^>]*>(Prova gratis|Prova Dimora gratis|Inizia la prova gratuita)<\/a>/g)].map((m) => m[0]);
  verifica(prova.length > 0 && prova.every((a) => a.includes(`href="${ISCRIZIONE}"`) && a.includes('data-evento="clic_inizia_prova"')), `${p}: ogni «Prova gratis» porta all'iscrizione di oggi, con il suo evento`);
  const eventi = [...h.matchAll(/data-evento="([^"]+)"\s+data-posizione="([^"]+)"/g)].map((m) => m[1] + '/' + m[2]);
  verifica(eventi.every((e) => /^(clic_inizia_prova|clic_accedi)\//.test(e)), `${p}: solo gli eventi clic_inizia_prova e clic_accedi`);
  verifica(new Set(eventi).size === eventi.length, `${p}: nessuna coppia evento e posizione ripetuta`);
}

/* ---------- 7. Google ---------- */
sezione('7. Google');
for (const [p, h] of Object.entries(PAGINE)) {
  const canoniche = [...h.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  verifica(canoniche.length === 1 && canoniche[0] === ORIGINE + p, `${p}: una canonica, ${ORIGINE + p}`, canoniche.join(' '));
  verifica((h.match(/<title>/g) || []).length === 1, `${p}: un titolo`);
  const descr = attributi(h.match(/<meta name="description"[^>]*>/)?.[0] || '', 'content')[0] || '';
  verifica(descr.length >= 50 && descr.length <= 170, `${p}: la descrizione fra 50 e 170 caratteri`, String(descr.length));
  verifica(/<meta property="og:image" content="https:\/\/dimorapp\.com\/[^"]+"/.test(h), `${p}: og:image con l'indirizzo intero`);
  verifica((h.match(/<h1[\s>]/g) || []).length === 1, `${p}: un titolo h1`);
  const ld = h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  let dati = null;
  try { dati = JSON.parse(ld[1]); } catch { /* sotto */ }
  verifica(!!dati, `${p}: i dati strutturati si leggono`);
  if (dati && p === INDIRIZZO_NOVITA) {
    verifica(dati['@type'] === 'CollectionPage' && dati.hasPart.length === STORIE.length + GUIDE.length && descr === PAGINA_NOVITA.descrizione, '/novita: CollectionPage con tutti gli articoli');
  } else if (dati && p === CHECK_UP) {
    verifica(dati['@type'] === 'WebPage' && dati.url === ORIGINE + p && dati.description === descr, `${p}: WebPage con indirizzo e descrizione`);
  } else if (dati && p.startsWith('/cosa-cambia/')) {
    const g = GUIDE.find((x) => SEZIONE_GUIDE.indirizzo(x.id) === p);
    verifica(dati['@type'] === 'Article' && dati.headline === g.titolo && dati.datePublished === g.pubblicata && dati.mainEntityOfPage === ORIGINE + p && dati.description === g.sotto, `${p}: Article con titolo, data, indirizzo e descrizione`);
  } else if (dati && p !== '/') {
    const s = STORIE.find((x) => indirizzoArticolo(x.id) === p);
    verifica(dati['@type'] === 'Article' && dati.headline === s.titolo && dati.datePublished === s.uscita && dati.mainEntityOfPage === ORIGINE + p, `${p}: Article con titolo, data e indirizzo`);
    verifica(dati.description === s.articolo.rigaSotto && descr === s.articolo.rigaSotto, `${p}: la descrizione è la riga sotto il titolo`);
  }
  if (dati && p === '/') {
    const app = dati['@graph'].find((x) => x['@type'] === 'SoftwareApplication');
    verifica(app && app.description === descr, '/: la descrizione dei dati strutturati è la meta description');
    verifica(!/"offers"|"price"|"aggregateRating"/.test(ld[1]), '/: nessun prezzo, offerta o valutazione nei dati strutturati');
  }
}
const voci = [...leggi('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
verifica(JSON.stringify(voci) === JSON.stringify([ORIGINE + '/', ORIGINE + INDIRIZZO_NOVITA, ...STORIE.map((s) => ORIGINE + indirizzoArticolo(s.id)), ...GUIDE.map((g) => ORIGINE + SEZIONE_GUIDE.indirizzo(g.id))]), "la mappa del sito: la landing, /novita, gli articoli e le guide, e nient'altro", voci.join(' '));
const altre = fs.readdirSync(RADICE).filter((f) => f.endsWith('.html') && f !== 'index.html' && f !== 'novita.html');
verifica(altre.length === 0, "nessun'altra pagina alla radice fuori dalla mappa", altre.join(' '));
verifica(/Sitemap: https:\/\/dimorapp\.com\/sitemap\.xml/.test(leggi('robots.txt')), 'robots.txt indica la mappa');
let vercel = {};
try { vercel = JSON.parse(leggi('vercel.json')); } catch { /* sotto */ }
verifica(vercel.cleanUrls === true && vercel.trailingSlash === false, 'vercel.json: indirizzi puliti (/index.html e /novita/x.html rimandano alla canonica)');
const intestazioni = JSON.stringify(vercel.headers || []);
verifica(intestazioni.includes('X-Robots-Tag') && intestazioni.includes('vercel'), 'vercel.json: gli indirizzi *.vercel.app non si indicizzano');
verifica(/^controlli$/m.test(leggi('.vercelignore')) && /^strumenti$/m.test(leggi('.vercelignore')), 'controlli e strumenti non si pubblicano');

/* ---------- 8. Le animazioni ---------- */
sezione('8. Le animazioni');
for (const [p, h] of Object.entries(PAGINE)) {
  const testa = h.slice(0, h.indexOf('</head>'));
  verifica(/prefers-reduced-motion: reduce\)'\)\.matches\) document\.documentElement\.classList\.add\('vivo'\)/.test(testa), `${p}: «vivo» si accende nella testa, solo senza «meno animazioni»`);
}
verifica(/@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none !important[\s\S]*transition: none !important/.test(CSS), 'con «meno animazioni» nessuna animazione e nessuna transizione');
const regoleAnimate = (cssSenzaCommenti.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').match(/[^{}]+\{[^{}]*\banimation:[^{}]*\}/g) || []).map((r) => r.trim());
const fuoriVivo = regoleAnimate.filter((r) => !/^\.vivo\b/.test(r) && !/animation: none/.test(r));
verifica(fuoriVivo.length === 0, 'ogni animazione sta dietro «vivo»', fuoriVivo.map((r) => r.slice(0, 60)).join(' | '));
verifica(CSS.includes('.racconto[data-pronto] .storia-locandina { display: none; }'), 'il racconto nasconde le immagini delle storie solo quando lo script ha preparato la finestra');
verifica((racconto.match(/class="storia-locandina"/g) || []).length === Object.values(RACCONTI).flat().length && numero.includes('>120<'), 'senza script ogni passo dei racconti ha la sua immagine ferma');
verifica(CSS.includes('.vivo [data-disegno][data-traccia] svg > * { stroke-dasharray: 1; stroke-dashoffset: 1; }') && !/\n\[data-disegno\]|\n\.casa-grande[^{]*\{[^}]*dash/.test(CSS) && !/stroke-dash/.test(HTML), 'senza script (o con «meno animazioni») i disegni sono già tracciati: il tratto si nasconde solo quando lo script li ha presi');
verifica(!/<video/.test(HTML), 'nella landing nessun video senza lo script (li crea lui, senza indirizzo finché non servono)');
verifica(JS.includes('if (c === scelto && !fermi)') && JS.includes('c.video.pause()') && JS.includes('return i === attiva && inVista && largo.matches ? 2 : 0;') && JS.includes('return !largo.matches && q >= 0.6 ? q : 0;'), 'gira un video solo alla volta: quello della storia sullo schermo (nella finestra da 768 px, sulla sua immagine sotto), o della carta più visibile');
verifica(["v.setAttribute('muted', '')", "v.setAttribute('playsinline', '')", "v.setAttribute('autoplay', '')", 'v.autoplay = true'].every((x) => JS.includes(x)), 'ogni video muto, in linea e in autoplay insieme');
verifica(JS.includes('p.catch(function () { pulsante(c); })') && JS.includes("b.className = 'video-avvia'") && JS.includes('if (risparmio && !c.voluto) pulsante(c)') && CSS.includes('.video-avvia {') && /\.schermo-video \{ opacity: 0;/.test(CSS), "se il telefono blocca la partenza resta l'immagine col pulsante ▶, mai un riquadro nero");
verifica(JS.includes("v.preload = 'none'"), 'i video del racconto non si scaricano prima del loro turno');
verifica(!/cursor:\s*(none|url)/.test(CSS), 'nessun cursore personalizzato');
verifica(JS.includes("document.querySelectorAll('[data-disegno]').forEach(function (d) { d.setAttribute('data-traccia', ''); o.observe(d); });") && !JS.includes('strokeDashoffset') && !JS.includes('var CORSA') && CSS.includes('.vivo [data-disegno][data-traccia][data-visto] svg > * { animation: traccia .42s ease-out both; animation-delay: calc(var(--i, 0) * 62ms); }'), 'i disegni si tracciano una volta sola quando entrano, il tocco ambra per ultimo: niente segue lo scorrimento');
// L'apertura: il portatile con la tastiera e la sequenza in tre tempi (terzo giro di Vitto, 25/10)
verifica(/class="portatile"[\s\S]*class="portatile-schermo"[\s\S]*<svg class="portatile-base"[\s\S]*class="tastiera-tasto"[\s\S]*class="tastiera-trackpad"/.test(apertura), 'apertura: il portatile ha lo schermo e, sotto, la base con la tastiera');
verifica(apertura.includes('data-sequenza') && ['class="fotocamera"', 'class="mirino"', 'class="lampo"', 'class="schermo-campi"', 'class="campi-vuoti"', 'class="schermo-prima"', 'class="schermo-dopo"', 'class="riga-nuova"', 'class="foto-carta"'].every((x) => apertura.includes(x)), 'apertura: la bolletta, la fotocamera col lampo, i quattro campi che si compilano e la scadenza nuova');
verifica(['fotocamera', 'mirino', 'lampo', 'campi-vuoti i', 'campi-vuoti b', 'schermo-prima', 'riga-nuova'].every((x) => CSS.includes(`.vivo [data-sequenza="gira"] .${x} { animation: seq-`)) && (CSS.match(/animation: seq-[a-z]+ 8s [a-z-]+ infinite both;/g) || []).length === 7 && /\n\.fotocamera \{[^}]*opacity: 0;/.test(CSS) && /\n\.portatile-schermo \.schermo-prima \{[^}]*opacity: 0;/.test(CSS) && /\n\.campi-vuoti i \{[^}]*transform: scaleX\(0\);/.test(CSS) && !/\n\.portatile-schermo \.schermo-dopo \{/.test(CSS), 'il ciclo dura 8 secondi e si ripete; fermo (senza «vivo») è il quadro completo: i campi compilati e la scadenza nuova');

// 9. Il quinto giro (27/10): le scene. Dall'ottavo giro (11/11) solo il fascicolo segue lo scorrimento.
sezione('9. Il quinto giro');
const ordine = ['class="apertura"', 'data-cassetto', 'data-casa-scena', 'data-tipi', 'data-passi', 'class="funzioni"', 'id="affitti"'].map((x) => HTML.indexOf(x));
verifica(ordine.every((x, i) => x > 0 && (i === 0 || x > ordine[i - 1])), "l'ordine: apertura, scena A, «Fotografi…» col numero e la casa, la fila dei nomi, i tre passi, il fascicolo, poi «Se affitti»", ordine.join(' '));
const scenaA = HTML.slice(HTML.indexOf('data-cassetto'), HTML.indexOf('</section>', HTML.indexOf('data-cassetto')));
verifica(['Oggi le carte sono ovunque: nella mail, nel cassetto, nei download.', 'Con Dimora ogni documento va nella sua casa.', 'E da ogni documento escono i dati che ti servono: canoni, rendite, scadenze.'].every((t, i) => scenaA.includes(`data-fase="${i + 1}">${t}</p>`)), 'scena A: i tre testi, parola per parola');
verifica(['Bolletta luce', "Contratto d'affitto", 'Rogito', 'F24', 'Fattura idraulico', 'Foto'].every((t) => scenaA.includes(`<span class="doc-tipo">${t}</span>`)) && (scenaA.match(/data-carta /g) || []).length === 6, 'scena A: le sei carte (bolletta, contratto, rogito, F24, fattura, foto)');
verifica(['nella mail', 'nel cassetto', 'nei download'].every((t) => scenaA.includes(`<span class="doc-dove">${t}</span>`)), 'scena A: i tre posti di oggi');
verifica(['Bilocale in via Mazzini', 'Casa al mare', 'Box'].every((t) => scenaA.includes(`<span class="cartella-nome">${t}</span>`)), 'scena A: le tre cartelle');
verifica(['Contratti', 'Catasto e rogito', 'Utenze', 'Condominio'].every((t) => scenaA.includes(`<span class="fa-gruppo-nome">${t}</span>`)), 'scena A: la cartella aperta, per tipo e per anno');
verifica(scenaA.includes('data-cartellino data-a="contratto">Canone €&nbsp;650</span>') && scenaA.includes('data-cartellino data-a="visura">Rendita catastale</span>') && /cartellino-scadenza" data-cartellino data-a="visura"><i class="cartellino-punto"><\/i>Prossima scadenza 16 dic<\/span>/.test(scenaA), "scena A: i tre cartellini, la scadenza col punto ambra per ultima (sesto giro: ognuno legato alla sua riga)");
verifica(CSS.includes('  .vivo .cassetto:not([data-quadri]) { height: 150vh; height: 150svh; padding: 0; }') && CSS.includes('  .vivo .cassetto:not([data-quadri]) .cassetto-fermo { position: sticky; top: 64px;') && !/\n\.vivo \.cassetto[^{]*\{[^}]*(height: \d+s?vh|position: sticky)/.test(CSS) && CSS.includes('.carta-doc, .cartella { opacity: 0; }'), 'scena A: ferma per una schermata e mezza, solo con «vivo» e solo da 768 px; senza, lo stato finale');
verifica(JS.includes("vicino('[data-cassetto]', 'cassetto'") && JS.includes('var p = Math.round(limita((64 + anticipo - r.top - scarto) / ((corsa > 0 ? corsa : 1) + anticipo - vh * 0.06)) * 1000) / 1000;') && JS.includes('return { fn: function () {\n      if (cambiaD && tela)'), 'scena A: lo scorrimento manda avanti la scena, e risalendo torna indietro (solo trasformazioni)');
verifica(!/casa-fermo/.test(CSS + HTML) && !/\.casa-scena[^{]*\{[^}]*(height:|position: sticky)/.test(CSS) && CSS.includes('stroke-width: 2.3; }') && !/\.disegno-grande \{[^}]*border/.test(CSS), 'la casa grande: senza riquadro, tratto più spesso, e non si ferma più sullo schermo');
verifica(JS.includes("parte('sequenza'") && /<div class="dispositivi" data-sequenza>/.test(apertura) && JS.includes("window.addEventListener('load', parti, { once: true });") && JS.includes("var gira = pronta && dentro && !fermi && !document.hidden;") && JS.includes("seq.setAttribute('data-sequenza', gira ? 'gira' : '')"), "il ciclo dell'apertura non è nella pagina: lo accende lo script dopo il caricamento, e lo spegne fuori dallo schermo");
verifica(/<img class="schermo-prima" data-src="\/assets\/img\/app-computer-prima\.webp"/.test(apertura) && /<img class="schermo-dopo" src="\/assets\/img\/app-computer\.webp"[^>]*fetchpriority="high"/.test(apertura) && JS.includes("prima.setAttribute('src', src);"), 'la schermata «prima» si scarica solo quando parte il ciclo; quella ferma ha la precedenza');
verifica(JS.includes("dopo('risposte'") && JS.includes("b.setAttribute('aria-expanded', String(aperta));") && JS.includes("b.setAttribute('aria-controls', dd.id);") && JS.includes('metti(i === 0, false);') && JS.includes('var SCRITTURA = 700;') && JS.includes("elenco.setAttribute('data-apri', '');") && !/<dd[^>]*hidden/.test(risposte) && !/<button/.test(risposte), 'le risposte: nella pagina tutte aperte; con lo script la prima aperta, le altre si aprono con un pulsante (clic, tocco, tastiera) e si scrivono in 0,7 secondi');
verifica(JS.includes('scritture.forEach(function (w) { parte(w[0], w[1]); });'), 'un giro per fotogramma in due tempi: prima le letture, poi le scritture');
verifica(['contratto-letto', 'carta-contratto', 'canoni-mese', 'bollette'].every((v) => esiste(`assets/video/${v}.mp4`) && esiste(`assets/video/${v}.webp`) && fs.statSync(path.join(RADICE, `assets/video/${v}.mp4`)).size < 1024 * 1024 && HTML.includes(`data-video="/assets/video/${v}.mp4"`)), 'Se affitti: tre minivideo nuovi (sotto 1 MB), con la locandina, che partono dallo script');
verifica(PASSI['affitto-chiaro'].titolo === 'Il tuo contratto, in una carta sola.' && PASSI['affitto-chiaro'].testo === 'Quando scade, entro quando dare la disdetta, regime fiscale e deposito: tutto nella scheda della casa.', 'Se affitti: la carta del contratto, parola per parola');
verifica(PASSI.canoni.titolo === 'I canoni, mese per mese.' && PASSI.canoni.testo === "Dal contratto Dimora prepara i canoni di ogni mese. Quando arriva il bonifico confermi l'incasso con un tocco, intero o in parte, e hai tutto sotto controllo.", 'Se affitti: i canoni, parola per parola');

// 10. Il sesto giro (27/10): fluidità, la scena del fascicolo, la larghezza, gli esempi coerenti, gli importi, i video
sezione('10. Il sesto giro');
verifica(JS.includes('var RITARDO = 0.24;') && JS.includes('lisciato += (y - lisciato) * (1 - Math.exp(-dt / RITARDO));') && JS.includes('Math.abs(y - lisciato) > vh * 1.5') && JS.includes('if (scarto !== 0) chiedi();'), 'le scene seguono lo scorrimento con un ritardo morbido (circa 0,7 secondi), un salto grande non si insegue');
verifica(JS.includes('cassetto(vh, scarto)') && JS.includes('return r(vh);') && !/apertura\(lisciato\)|scena\(vh, scarto\)|f\(vh, scarto\)/.test(JS) && (JS.match(/leggi\('/g) || []).length === 2, 'lo scorrimento muove una scena sola, il fascicolo (col ritardo morbido); dei racconti sceglie solo la schermata');
verifica(JS.includes("parte('rotella'") && JS.includes("matchMedia('(hover: hover) and (pointer: fine)')") && JS.includes("{ passive: false }") && JS.includes("Math.abs(dy) < 40 || Math.abs(dy - Math.round(dy)) > 0.01") && JS.includes("['keydown', 'mousedown', 'touchstart'].forEach(function (t) { window.addEventListener(t, lascia, { passive: true }); });") && JS.includes("document.addEventListener('click', lascia, true);") && JS.includes("window.addEventListener('hashchange', lascia);"), 'la rotellina scivola solo al computer con un puntatore preciso; touchpad, telefono, tastiera e ancore restano del browser');
verifica(!/cdn\.|gsap|lenis/i.test(JS) && !/<script[^>]+src="https?:/.test(HTML.replace(/<script[^>]*_vercel[^>]*>/g, '').replace(`<script type="text/javascript" src="${IUBENDA}" async></script>`, '')), 'nessuno script di terzi: il ritardo e la rotellina sono fatti a mano');
const cartaIn = (t) => (new RegExp(`data-in="([a-z]+)"><span class="doc-tipo">${t}</span>`).exec(scenaA) || [])[1];
verifica(cartaIn('Bolletta luce') === 'mare' && cartaIn('Foto') === 'mare' && cartaIn('Rogito') === 'box' && ["Contratto d'affitto", 'F24', 'Fattura idraulico'].every((t) => cartaIn(t) === 'mazzini'), 'scena A: la bolletta e la foto nella casa al mare, il rogito nel box, il resto in via Mazzini');
verifica(JS.includes('var g = 1 + 0.07 * gonfia[i];') && JS.includes("var rallenta = function (t) { return 1 - Math.pow(1 - t, 3); };") && JS.includes('7 * Math.sin(Math.PI * k)'), 'scena A: la cartella si gonfia quando la carta entra; le carte arrivano rallentando, con una rotazione che si raddrizza');
verifica(scenaA.includes('data-lega="contratto">Contratto d\'affitto · 2023</span>') && scenaA.includes('data-lega="visura">Visura catastale · 2025</span>') && (scenaA.match(/<path data-linea \/>/g) || []).length === 3 && CSS.includes('@container (min-width: 660px)'), 'scena A: i cartellini a fianco (palco largo) o sotto (palco stretto), ognuno con la linea verso la sua riga');
verifica(/\.apertura \{ padding: 20px 0 clamp\(24px, 3vw, 40px\); \}/.test(CSS), "niente spazio bianco grande fra l'apertura e la scena del fascicolo");
verifica(/\.contenitore-articolo \{ max-width: calc\((\d+)px[^}]*\}\n(?:\/\*[^\n]*\*\/\n)?\.contenitore-video \{ max-width: calc\(\1px/.test(CSS), 'il video degli articoli sta nella colonna del testo, non più largo');
verifica(CSS.includes('.finestra-articolo { max-width: 560px; }'), 'il video degli articoli al computer non supera 560 px: le scritte non sovrastano il titolo');
verifica(VESTE.includes('--larghezza: 1344px;') && VESTE.includes('--riga-max: 30em;') && CSS.includes('.articolo-passi li, .articolo-fonti li { max-width: var(--riga-max); }') && CSS.includes('main p, main dd { max-width: var(--riga-max); }'), 'la colonna a 1280 di contenuto; i paragrafi non oltre circa 68 caratteri per riga');
verifica(CSS.includes('.cassetto-palco { margin-left: 0; margin-right: calc(-1 * ((100vw - min(100vw, var(--larghezza))) / 2 + var(--margine))); }') && CSS.includes('.casa-scena { position: relative; margin-inline: calc(50% - 50vw); padding: 0 calc(50vw - 50%);'), 'la scena del fascicolo e la casa grande usano tutta la larghezza dello schermo');
const corpoIndex = HTML.slice(HTML.indexOf('<body'));
const pagine = [corpoIndex, ...Object.values(ARTICOLI).map((h) => h.slice(h.indexOf('<body')))];
verifica(pagine.every((h) => !/€ \d/.test(h) && !/\d euro\b/.test(h)), 'gli importi non vanno a capo: fra «€» e la cifra (e fra la cifra ed «euro») uno spazio che non va a capo');
verifica(DATI['imu-calcolata'].testo.includes('€\u00a0977'), "«€ 977»: il simbolo e la cifra sulla stessa riga");
const novita = STORIE.map((s) => s.id);
verifica(novita.every((v) => ['mp4', 'jpg', 'webp'].every((e) => esiste(`assets/novita/${v}.${e}`)) && fs.statSync(path.join(RADICE, `assets/novita/${v}.mp4`)).size < 1024 * 1024), 'i video delle novità, con le due locandine, sotto 1 MB');
// Nono giro (15/12): i minivideo si girano a larghezza di telefono, inquadratura intera, con gira-mini.cjs.
const GIRA = esiste('strumenti/video/gira-mini.cjs') ? leggi('strumenti/video/gira-mini.cjs') : '';
verifica(GIRA.includes("'#CE7F33'") || GIRA.includes('#CE7F33'), 'i minivideo si rigirano nella veste nuova con gira-mini.cjs (segni arancio)');
verifica([...novita, 'contratto-letto', 'carta-contratto', 'canoni-mese', 'bollette'].every((v) => GIRA.includes(`'${v}'(f)`) || GIRA.includes(`async ${v}(f)`)), 'gira-mini.cjs sa girare ogni minivideo della landing');

// 11. Il settimo giro (28/10): «meno animazioni» col racconto, il portatile grigio, i contatori, via Mazzini, l'avvio pigro
sezione('11. Il settimo giro');
verifica(JS.includes("parte('quadri'") && JS.includes('var quadri = [0, 0.45, 1].map(') && JS.includes("sezione.setAttribute('data-quadri', '');") && CSS.includes('.cassetto[data-quadri] [data-quadro="2"] .cartella {') && CSS.includes('.cassetto[data-quadri] .cassetto-quadro + .cassetto-quadro {'), '«meno animazioni»: la scena del fascicolo in tre quadri fermi, ognuno col suo testo');
verifica(!/\[data-quadri\](?!\))[^{]*\{[^}]*(position: sticky|animation|transition)/.test(CSS), '«meno animazioni»: nei quadri niente si ferma e niente si muove');
verifica(VESTE.includes('--c-alluminio: #C9CBCF;') && VESTE.includes('--c-alluminio-ombra: #A7AAB0;') && CSS.includes('.tastiera-piano { fill: var(--c-alluminio);') && CSS.includes('.tastiera-tasto { fill: var(--c-alluminio-tasto);') && CSS.includes('border: 7px solid var(--c-cornice-schermo);') && !/\.tastiera-[a-z]+ \{[^}]*var\(--c-(riga|fondo-tenue)\)/.test(CSS), 'il portatile è grigio alluminio, col bordo dello schermo scuro');
const contaCartella = (k) => (scenaA.match(new RegExp(`data-in="${k}"`, 'g')) || []).length;
const scrittoIn = (k) => (new RegExp(`data-cartella="${k}"[^]*?<span class="cartella-conta" data-documenti>([^<]+)</span>`).exec(scenaA) || [])[1];
verifica([['mazzini', '3 documenti'], ['mare', '2 documenti'], ['box', '1 documento']].every(([k, t]) => scrittoIn(k) === t && t.startsWith(String(contaCartella(k)) + ' ')) && JS.includes("function quanti(n) { return n === 1 ? '1 documento' : n + ' documenti'; }") && JS.includes('if (k >= 0.83) entrate[c.f]++;'), 'ogni cartella conta i suoi documenti: sale di uno a ogni carta che entra, scende risalendo');
verifica(pagine.every((h) => !/via Roma/.test(h)) && !/via Roma/.test(leggi('strumenti/storie.mjs')) && scenaA.includes('<span class="fa-titolo">Bilocale in via Mazzini</span>'), 'la scena allineata agli esempi dei video: «Bilocale in via Mazzini», nessun «via Roma» nei testi');
verifica(JS.includes('function vicino(sel, nome, fn)') && JS.includes("vicino('[data-scena]', 'scena'") && !JS.includes('(function prossima() {') && JS.includes("['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (t) { window.addEventListener(t, primoGesto, { passive: true }); });") && JS.includes('pieno(); subito();'), "le scene e il loro script partono solo quando servono: al primo gesto o avvicinandosi; un salto a un'ancora prepara tutto prima");

// 12. Il banner dei cookie e il tag di Google (2/11): il piano è docs/consenso-google-ads.md nel repository dell'app
sezione('12. Il consenso');
for (const [p, h] of Object.entries(PAGINE)) {
  const testa = h.slice(0, h.indexOf('</head>'));
  const primi = [...testa.matchAll(/<script[^>]*>/g)].slice(0, 2).map((m) => m[0]);
  verifica(CONSENSO_PAGINA.test(testa) && primi[0] === '<script>' && primi[1] === `<script type="text/javascript" src="${IUBENDA}" async>` && testa.indexOf('<script') === testa.search(CONSENSO_PAGINA), `${p}: in cima alla testata il consenso di partenza negato, subito dopo iubenda, asincrono`);
  verifica(!/<title|<link rel="stylesheet"/.test(testa.slice(0, testa.indexOf(IUBENDA))), `${p}: iubenda sta prima del titolo e degli stili`);
  verifica(!/granted/.test(h), `${p}: nella pagina nessun consenso concesso in partenza`);
  const piede = h.slice(h.indexOf('<footer'));
  verifica(piede.includes('<a href="https://www.iubenda.com/privacy-policy/83662325" target="_blank" rel="noopener noreferrer">Privacy</a>') && piede.includes('<a href="https://www.iubenda.com/privacy-policy/83662325/cookie-policy" target="_blank" rel="noopener noreferrer">Cookie</a>') && piede.includes('<a href="https://www.iubenda.com/privacy-policy/83662325/cookie-policy" data-preferenze-cookie>Preferenze cookie</a>'), `${p}: nel piè Privacy, Cookie e Preferenze cookie`);
}
verifica(!/cookie_domain/.test(JS) && !/['"]conversion['"]|send_to/.test(JS), 'il tag non cambia il dominio dei cookie e la landing non manda conversioni');
verifica((JS.match(/googletagmanager/g) || []).length === 1 && (JS.match(/createElement\('script'\)/g) || []).length === 1, 'lo script carica un solo script di terzi, il tag di Google');
// Le regole si eseguono: il blocco del consenso di landing.js gira con una finestra finta e si conta che cosa sarebbe partito.
const aConsenso = JS.indexOf('/* Il consenso (2/11/2026)');
const bloccoConsenso = JS.slice(aConsenso, JS.indexOf('\n})();', aConsenso) + 6);
function provaConsenso(hostname, search, voci, prima = []) {
  const dl = prima.slice(), creati = [], comandi = [], messaggi = [], ascolti = {};
  const con = { info: (...a) => messaggi.push(a.join(' ')) };
  vm.runInNewContext(bloccoConsenso, {
    window: { dataLayer: dl, gtag: (...a) => comandi.push(a), console: con }, console: con, location: { hostname, search }, URLSearchParams, URL, setTimeout,
    performance: { getEntriesByType: () => [] },
    document: { addEventListener: (t, f) => { ascolti[t] = f; }, createElement: () => { const e = {}; creati.push(e); return e; }, head: { appendChild() {} } },
  });
  voci.forEach((v) => dl.push(v));
  return { creati, comandi, messaggi, ascolti };
}
const SI = ['consent', 'update', { ad_storage: 'granted' }], NO = ['consent', 'update', { ad_storage: 'denied' }];
const TAG = 'https://www.googletagmanager.com/gtag/js?id=AW-18536196284';
let e = provaConsenso('dimorapp.com', '', []);
verifica(e.creati.length === 0 && e.comandi.length === 0, 'prima della scelta niente tag e nessun comando a Google');
e = provaConsenso('dimorapp.com', '', [NO]);
verifica(e.creati.length === 0 && e.comandi.length === 0, 'dopo «Rifiuta» niente');
e = provaConsenso('dimorapp.com', '', [SI, SI]);
verifica(e.creati.length === 1 && e.creati[0].src === TAG && e.comandi.length === 2 && e.comandi[0][0] === 'js' && JSON.stringify(e.comandi[1]) === JSON.stringify(['config', 'AW-18536196284', { send_page_view: false }]), 'dopo «Accetta» il tag, una volta sola, con send_page_view false');
e = provaConsenso('dimorapp.com', '', [], [['consent', 'default', { ad_storage: 'denied' }], SI]);
verifica(e.creati.length === 1, 'una scelta già riletta da iubenda prima dello script conta');
e = provaConsenso('dimorapp.com', '', [], [['consent', 'default', { ad_storage: 'granted' }]]);
verifica(e.creati.length === 0, 'il consenso di partenza non vale come scelta');
e = provaConsenso('dimorapp-landing-abc.vercel.app', '', [SI]);
verifica(e.creati.length === 0 && e.comandi.length === 0 && e.messaggi.length === 0, 'su una Preview il tag non parte mai, nemmeno dopo «Accetta»');
e = provaConsenso('dimorapp.com', '?prova_consenso=1', [SI]);
verifica(e.creati.length === 0 && e.comandi.length === 0 && e.messaggi.some((m) => m.includes('[prova consenso]') && m.includes('Avrei caricato') && m.includes(TAG)), 'con ?prova_consenso=1 scrive che cosa avrebbe fatto e non lo fa, anche su dimorapp.com');
e = provaConsenso('dimorapp-landing-abc.vercel.app', '?prova_consenso=1', [NO]);
verifica(e.messaggi.some((m) => m.includes('consenso pubblicitario negato')) && !e.messaggi.some((m) => m.includes('Avrei caricato')), 'la prova dice anche «Rifiuta», e lì non avrebbe caricato niente');
verifica(typeof provaConsenso('dimorapp.com', '', []).ascolti.click === 'function' && JS.includes('api.openPreferences();') && JS.includes('Le preferenze non si aprono adesso. Riprova fra poco.'), '«Preferenze cookie» riapre il pannello, o lo dice con una frase sola');

// 13. I piani (11/11): blocchi allineati fra i tre riquadri, le frasi sotto in un blocco solo
sezione('13. I piani');
verifica(CSS.includes(".piano { display: grid; grid-row: span 6; grid-template-rows: subgrid; gap: 12px; align-content: start; }") && CSS.includes("[data-periodo='mese'] .piano { grid-row: span 4; }") && (HTML.match(/<article class="piano[ "]/g) || []).length === 3, "i blocchi dei tre piani stanno sulle stesse righe (subgrid), con l'annuale e col mensile");
verifica(CSS.includes('.funzione { display: grid; grid-row: span 3; grid-template-rows: subgrid; row-gap: 0; align-content: start; }'), 'anche nelle funzioni del fascicolo icona, titolo e frase stanno sulle stesse righe');
verifica(HTML.includes('<div class="piani-note">\n      <p>Nessun addebito automatico: alla fine della prova scegli tu se abbonarti.</p>\n    </div>') && CSS.includes('justify-items: center; text-align: center; font-size: var(--text-minimo);'), 'sotto i piani la frase sugli addebiti, centrata e piccola');
verifica(Object.values(PAGINE).every((h) => !/possono ancora cambiare/.test(h)), 'nessuna pagina dice più che piani e prezzi possono ancora cambiare');

// 14. L'ottavo giro (11/11): ritmo e animazioni. Un'animazione parte quando la sezione entra, dura meno di un secondo,
// poi resta ferma; legata allo scorrimento resta una scena sola, il fascicolo, da 768 px.
sezione("14. L'ottavo giro");
verifica(!/data-parole/.test(HTML + JS + CSS) && !/\.parola\b/.test(CSS) && !JS.includes("className = 'parola'") && (HTML.match(/ data-entra>/g) || []).length >= 9, 'nessun titolo compare parola per parola: entrano interi (data-entra)');
verifica(CSS.includes('.vivo [data-attesa] { opacity: 0; translate: 0 14px; }') && CSS.includes('.vivo [data-attesa][data-visto] { opacity: 1; translate: none; transition: opacity .45s ease, translate .55s cubic-bezier(.2, .7, .2, 1); transition-delay: calc(var(--k, 0) * 70ms); }') && !/data-attesa/.test(HTML) && JS.includes("if (v.isIntersecting || (r.height > 0 && r.top < vh)) return;") && JS.includes('entra(el, Math.min(k, 4));'), "le entrate: aspetta solo quello che sta sotto lo schermo (lo decide lo script, mai la pagina), entra una volta in meno di un secondo");
// Le durate, lette dal foglio di stile: nessuna animazione d'entrata arriva a un secondo (ritardo più durata).
const secondi = (s) => (s.endsWith('ms') ? parseFloat(s) / 1000 : parseFloat(s));
const entrataCasa = 7.6 * 0.062 + 0.42, portaCasa = 7.6 * 0.062 + 0.2 + 0.3;
const iMax = Math.max(...[...HTML.matchAll(/--i:([\d.]+)/g)].map((m) => +m[1]));
verifica(iMax === 7.6 && entrataCasa < 1 && portaCasa < 1 && CSS.includes('animation-delay: calc(var(--i, 0) * 62ms), calc(var(--i, 0) * 62ms + .2s);'), `i disegni si tracciano in meno di un secondo (il più lungo: ${Math.max(entrataCasa, portaCasa).toFixed(2)} s)`);
const scenaFoglio = [...cssSenzaCommenti.matchAll(/\.vivo \.scena\[data-gioca\]\[data-visto\][^{]*\{ animation(?:-delay)?: ([^;]+);/g)].map((m) => m[1]);
verifica(scenaFoglio.length === 5 && CSS.includes('.vivo .scena[data-gioca][data-visto] .scadenza:nth-of-type(4) { animation-delay: .7s; }') && CSS.includes('animation: scadenza-esce .3s ease .5s both;') && 0.7 + 0.3 <= 1 && CSS.includes('.vivo [data-passi][data-visto] .passo:nth-child(3) .passo-num { animation-delay: .6s; }') && !/--foglio|--r1|--casa/.test(CSS + JS) && JS.includes("el.setAttribute('data-gioca', '');"), 'il foglio nella casa e i tre passi: una volta sola quando la scena entra, un secondo in tutto, niente segue lo scorrimento');
const entrataApertura = [...cssSenzaCommenti.matchAll(/\n\.vivo \.(?:titolo-apertura|portatile-schermo|telefono|foto-carta img|dimorino-apertura)[^{]*\{[^}]*animation: [a-z-]+ ([\d.]+m?s) [^;]*?(?:\) |ease )([\d.]+m?s)?/g)].map((m) => secondi(m[1]) + (m[2] ? secondi(m[2]) : 0));
verifica(entrataApertura.length >= 4 && entrataApertura.every((s) => s < 1) && !/@keyframes sale/.test(CSS) && !/\.titolo-apertura \.riga > span/.test(CSS), `l'apertura entra intera (il titolo non sale riga per riga) e in meno di un secondo (${entrataApertura.map((s) => s.toFixed(2)).join(', ')})`);
verifica(!/--p-apertura/.test(CSS) && !/var apertura = null/.test(JS), "l'apertura non si muove più con lo scorrimento");
// Il fascicolo: una schermata e mezza, i tre testi sempre pieni.
verifica(CSS.includes('.vivo .cassetto[data-segue] .cassetto-testo { grid-area: 1 / 1; align-self: center; visibility: hidden; }') && CSS.includes('.vivo .cassetto[data-segue] .cassetto-testo[data-attivo] { visibility: visible; animation: stacco .22s cubic-bezier(.2, .7, .2, 1); }') && CSS.includes('@keyframes stacco { from { translate: 0 10px; } }') && !/testi\[j\]\.style\.opacity/.test(JS) && JS.includes("var f = p < 0.12 ? 0 : p < 0.58 ? 1 : 2;"), 'fascicolo: i tre testi sempre a opacità piena, uno alla volta, con uno stacco');
verifica(JS.includes("var largo = window.matchMedia('(min-width: 48rem)');") && JS.includes('if (!largo.matches) { faiQuadri(); return; }') && CSS.includes('@media (max-width: 47.99rem) { .cassetto-palco { height: 600px; } }') && JS.includes("Array.prototype.forEach.call(sezione.querySelectorAll('.cassetto-quadro'), function (q) { entra(q); });"), 'sotto i 768 px nessuna scena legata allo scorrimento: i tre quadri fermi, con entrate semplici');
const stickyStretti = [...cssSenzaCommenti.matchAll(/position: sticky/g)].length;
verifica(stickyStretti === 4 && /@media \(min-width: 48rem\) \{\n  \.racconto\[data-pronto\] \.storia-locandina \{ display: none; \}/.test(CSS) && !/\n\.racconto\[data-pronto\]/.test(cssSenzaCommenti) && !/--entrata/.test(CSS + JS), 'sotto i 768 px niente resta fermo sullo schermo, tranne la testata: la finestra dei racconti c\'è solo da 768 px, e non entra più seguendo lo scorrimento', String(stickyStretti));
// La fila dei nomi
const fila = HTML.slice(HTML.indexOf('<!--TIPI-->'), HTML.indexOf('<!--/TIPI-->'));
const nomiFila = [...fila.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => entita(m[1]));
verifica(JSON.stringify(nomiFila) === JSON.stringify(TIPI_IN_FILA) && TIPI_IN_FILA.length >= 20 && new Set(TIPI_IN_FILA).size === TIPI_IN_FILA.length && HTML.indexOf('<!--TIPI-->') > HTML.indexOf('data-numero') && fila.includes('aria-label="Alcuni dei documenti che Dimora riconosce"'), `la fila dei nomi sotto il numero: ${TIPI_IN_FILA.length} nomi, quelli di strumenti/storie.mjs (dal catalogo dell'app)`);
verifica(CSS.includes('.vivo .tipi[data-gira] .tipi-fila { animation: scorre var(--durata, 120s) linear infinite; }') && CSS.includes('.vivo .tipi[data-gira]:hover .tipi-fila, .vivo .tipi[data-gira]:focus-within .tipi-fila, .vivo .tipi[data-gira][data-pausa] .tipi-fila { animation-play-state: paused; }') && /\n\.tipi-fila \{[^}]*flex-wrap: wrap;/.test(CSS) && JS.includes("c.setAttribute('aria-hidden', 'true');") && JS.includes('var VELOCITA_FILA = 36;'), 'la fila scorre piano e senza stacco, si ferma al passaggio del mouse; senza «vivo» è ferma e va a capo');
// I testi spostati o tolti (punti 9, 11, 12)
verifica(testo(apertura).includes('30 giorni gratis, senza carta.') && !testo(apertura).includes('20 letture') && !testo(apertura).includes('120'), "sotto il pulsante dell'apertura: «30 giorni gratis, senza carta.»; i 120 tipi fuori dalle spunte");
const quante = (t) => testoPagina.split(t).length - 1;
verifica(quante('Più di 120 tipi') === 2 && testo(numero).includes('Più di 120 tipi') && testo(HTML.slice(HTML.indexOf('id="domande"'))).includes('Più di 120 tipi di documenti della casa: bollette'), 'i 120 tipi si dicono due volte: nella sezione del numero e nella domanda «Quali documenti legge?»', String(quante('Più di 120 tipi')));
verifica(quante('aliquote ufficiali del tuo Comune') === 0 && testo(fascicolo).includes('IMU, condominio, polizze, rinnovi: le tiene in ordine') && testo(fascicolo).includes("Spese e documenti dell'anno, pronti da consegnare.") && quante('riepilogo in CSV e PDF, originali in un file ZIP') === 1, "nelle funzioni l'IMU resta una parola dell'elenco e il commercialista una riga; il pacchetto per esteso solo in «Se affitti»");
verifica(/<article class="piano piano-evidenza" data-piano="Dimora">\n        <h4 class="piano-nome">Dimora <span class="piano-inizio">Per iniziare<\/span><\/h4>/.test(HTML) && (HTML.match(/piano-evidenza/g) || []).length === 1 && CSS.includes('.piano-evidenza { border: 2px solid var(--c-principale); padding: 23px; }') && (HTML.match(/<span class="piano-lettura">un documento fino a 10 pagine è una lettura<\/span>/g) || []).length === 3, 'i prezzi: «Dimora» in evidenza (bordo verde, «Per iniziare»); in ogni piano «un documento fino a 10 pagine è una lettura»');
// «Chi la usa»
const chi = HTML.slice(HTML.indexOf('<!--CHI-LA-USA-->') + 17, HTML.indexOf('<!--/CHI-LA-USA-->'));
verifica(HTML.indexOf('<!--CHI-LA-USA-->') > HTML.indexOf('id="storia"') && HTML.indexOf('<!--/CHI-LA-USA-->') < HTML.indexOf('class="telefono-sezione"') && Array.isArray(CHI_LA_USA.voci), '«Chi la usa» sta fra la storia del quaderno e i prezzi');
if (CHI_LA_USA.voci.length === 0) verifica(chi.trim() === '' && !HTML.includes('id="chi-la-usa"') && !HTML.includes('voce-chi'), '«Chi la usa»: il file di dati è vuoto, nella pagina non c\'è niente e non resta spazio');
else verifica(CHI_LA_USA.voci.every((x) => x.frase && x.nome && testo(chi).includes(sp(x.frase)) && testo(chi).includes(sp(x.nome))) && (chi.match(/class="voce-chi"/g) || []).length === CHI_LA_USA.voci.length, '«Chi la usa»: le frasi del file di dati, parola per parola, e nessun\'altra');
verifica(!/finta|finto/i.test(Object.values(PAGINE).join('')) && JS.includes("if (!new URLSearchParams(location.search).has('prova') || host === 'dimorapp.com' || host === 'www.dimorapp.com') return;") && JS.includes('Prova di impaginazione: le frasi qui sotto sono finte.') && (JS.match(/Frase finta numero/g) || []).length === 3 && JS.includes('Nome finto') && ['voce-chi', 'voce-chi-nome', 'voce-chi-chi', 'voci-chi'].every((c) => JS.includes(`class="${c}"`) && CSS.includes(`.${c}`)), 'nessuna frase inventata nelle pagine: le frasi finte, dichiarate tali, le mostra solo lo script con ?prova=1, e mai su dimorapp.com');

// 15. I colori e gli stacchi (aggiunta del 12/11): due sezioni verdi, i due toni di panna alternati, i contrasti, l'ambra.
sezione('15. Colori e stacchi');
const colore = (nome) => (new RegExp(`${nome}:\\s*(#[0-9A-Fa-f]{6})`).exec(VESTE) || [])[1];
const luce = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrasto = (a, b) => { const x = luce(colore(a)), y = luce(colore(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
verifica(CSS.includes('.sicurezza, .finale {\n  background: var(--c-principale); color: var(--c-fondo);\n  --c-testo: var(--c-fondo); --c-secondario: var(--c-fondo); --c-etichetta: var(--c-fondo);\n}') && CSS.includes(':is(.sicurezza, .finale) :focus-visible { outline-color: var(--c-fondo); }') && CSS.includes('.sicura-icona { color: var(--c-fondo); }') && CSS.includes('.sicurezza-nota a { color: var(--c-fondo);') && !/\.finale-riquadro \{[^}]*background/.test(CSS) && /<a class="btn btn-chiaro btn-grande"[^>]*data-posizione="chiusura"/.test(HTML) && CSS.includes('.btn-chiaro { background: var(--c-scheda); color: var(--c-principale);'), 'la sicurezza e la chiusura hanno il fondo verde del marchio, testi, icone e collegamenti nel panna della pagina; il pulsante della chiusura è chiaro col testo verde');
verifica(contrasto('--c-fondo', '--c-principale') >= 4.5 && contrasto('--c-principale', '--c-scheda') >= 4.5, `sul verde il panna si legge (${contrasto('--c-fondo', '--c-principale').toFixed(2)} a 1), e il verde sul pulsante chiaro pure (${contrasto('--c-principale', '--c-scheda').toFixed(2)} a 1)`);
// I due toni: l'ordine delle sezioni chiare, e due vicine mai uguali.
const TENUI = ['cassetto', 'affitti', 'risposte', 'chi-la-usa', 'telefono-sezione', 'prezzi', 'piede'];
verifica(CSS.includes(`.${TENUI.join(', .')} { background: var(--c-fondo-tenue); --c-contro: var(--c-fondo); }`) && CSS.includes('.chi-la-usa ~ .telefono-sezione, .chi-la-usa ~ .prezzi { background: var(--c-fondo); --c-contro: var(--c-fondo-tenue); }') && CSS.includes('body { --c-contro: var(--c-fondo-tenue); }'), 'i due toni di panna, dichiarati in un posto solo');
const sezioni = [...HTML.matchAll(/<(?:section|footer) class="([^"]+)"/g)].map((m) => m[1].split(' '));
const haChi = sezioni.some((c) => c.includes('chi-la-usa'));
const tono = (c) => (c.includes('sicurezza') || c.includes('finale') ? 'verde' : c.some((x) => TENUI.includes(x)) ? (haChi && (c.includes('telefono-sezione') || c.includes('prezzi')) ? 'fondo' : 'tenue') : 'fondo');
const toni = sezioni.map(tono);
// Telefono e prezzi sono un blocco solo (il riquadro del telefono apre i prezzi): hanno lo stesso tono di proposito.
const vicineUguali = toni.map((t, i) => (i > 0 && t === toni[i - 1] && !(sezioni[i].includes('prezzi') && sezioni[i - 1].includes('telefono-sezione')) ? sezioni[i].join('.') : null)).filter(Boolean);
verifica(sezioni.length >= 12 && vicineUguali.length === 0, `due sezioni vicine non hanno mai lo stesso fondo (${toni.join(', ')})`, vicineUguali.join(' '));
verifica(!/\n\.(lettera|sicurezza|casa-scena) \{[^}]*background: var\(--c-fondo-tenue\)/.test(CSS) && CSS.includes('background: var(--c-contro); overflow: hidden; }') && /\.interruttore \{[^}]*background: var\(--c-contro\);/.test(CSS), 'i riquadri neutri sul fondo usano il tono opposto a quello della loro sezione');
const CARTE = ['funzione', 'piano', 'domanda', 'riquadro-telefono', 'commercialista', 'voce-chi'];
verifica(VESTE.includes('--ombra-carta: 0 1px 2px rgb(74 52 16 / 0.10), 0 8px 18px -10px rgb(74 52 16 / 0.22);') && CARTE.every((c) => new RegExp(`\\.${c} \\{[^}]*background: var\\(--c-scheda\\);[^}]*border: 1px solid var\\(--c-riga\\);[^}]*box-shadow: var\\(--ombra-carta\\);`).test(CSS)), 'le carte hanno il fondo della scheda, il bordo e un\'ombra che si vede sui due toni', CARTE.filter((c) => !new RegExp(`\\.${c} \\{[^}]*box-shadow: var\\(--ombra-carta\\);`).test(CSS)).join(' '));
// I contrasti: ogni colore di testo sui fondi dove sta, coi valori della veste.
const PAIA = [['--c-testo', '--c-fondo'], ['--c-testo', '--c-fondo-tenue'], ['--c-testo', '--c-scheda'], ['--c-secondario', '--c-fondo'], ['--c-secondario', '--c-fondo-tenue'], ['--c-secondario', '--c-scheda'], ['--c-secondario', '--c-esito-fondo'], ['--c-etichetta', '--c-fondo'], ['--c-etichetta', '--c-fondo-tenue'], ['--c-etichetta', '--c-scheda'], ['--c-principale', '--c-fondo'], ['--c-principale', '--c-fondo-tenue'], ['--c-principale', '--c-scheda'], ['--c-stato-testo', '--c-stato-fondo'], ['--c-su-scuro', '--c-principale'], ['--c-fondo', '--c-principale']];
const bassi = PAIA.map(([a, b]) => [a, b, contrasto(a, b)]).filter((x) => !(x[2] >= 4.5));
verifica(bassi.length === 0, 'ogni colore di testo arriva almeno a 4,5 a 1 sui fondi dove sta', bassi.map((x) => `${x[0]} su ${x[1]}: ${x[2].toFixed(2)}`).join(' | '));
const piccoliChiari = [...cssSenzaCommenti.matchAll(/\n([^{}\n]+)\{[^}]*font-size: var\(--text-(?:minimo|piccolo)\)[^}]*color: var\(--c-etichetta\)|\n([^{}\n]+)\{[^}]*color: var\(--c-etichetta\)[^}]*font-size: var\(--text-(?:minimo|piccolo)\)/g)].map((m) => (m[1] || m[2]).trim());
verifica(piccoliChiari.length === 0, 'i testi piccoli non usano il colore più chiaro: sono scuriti verso il testo principale', piccoliChiari.join(' | '));
// L'ambra: un compito solo.
const ambra = [...cssSenzaCommenti.matchAll(/\n([^{}\n]+)\{[^}]*var\(--c-accento\)/g)].map((m) => m[1].trim());
verifica(JSON.stringify(ambra) === JSON.stringify(['.apertura-motto .punto', '.riga-nuova', '.campi-vuoti b', '.cartellino', '.cartellino-punto']), "l'ambra segna solo la cosa da guardare: i punti del motto, la scadenza nuova, i campi che si compilano, i cartellini", ambra.join(' | '));
verifica(!/--c-avviso-(fondo|testo)/.test(cssSenzaCommenti) && CSS.includes('.bollino { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--c-principale);') && CSS.includes('border-left: 3px solid var(--c-principale);'), "dove l'ambra era decorazione ora c'è il verde: il bollino della fotocamera, la riga del dato, le etichette dei piani");
verifica(Object.values(PAGINE).every((h) => [...h.matchAll(/fill="#CE7F33"/g)].length >= 2 && !/stroke="#CE7F33"/.test(h)) && (HTML.match(/class="porta"[^>]*fill="#CE7F33"/g) || []).length === 3, "nell'HTML l'ambra è solo la porta: quella delle case a linea e quella del marchio");

/* ---------- 16. Il check-up dell'affitto (bozza del 18/12/2026) ---------- */
sezione("16. Il check-up dell'affitto");
{
  const h = CHECK_UP_HTML;
  const t = testo(h);
  // I testi della scheda «Le quattro mosse» (mossa 1), parola per parola.
  for (const f of ["Quanto stai lasciando sul tavolo col tuo affitto?", 'Cinque domande, un minuto. Non ti chiedo nomi né documenti.', '1. Quanto è il canone al mese?', '2. Quando è partito il contratto?', '3. Che contratto è?', '4. Hai scelto la cedolare secca?', '5. La casa è in un condominio?', 'Fammi vedere', 'Tienilo in Dimora: 14 giorni gratis'])
    verifica(t.includes(f), `check-up: «${f}»`);
  for (const f of ['4+4', '3+2 concordato', 'Transitorio', 'Non lo so']) verifica(h.includes(`<span>${f}</span>`), `check-up: la scelta «${f}»`);
  verifica(!leggi('sitemap.xml').includes('check-up'), 'check-up: fuori dalla mappa del sito (bozza)');
  verifica(/data-istat-variazione="(-?\d+(\.\d+)?)" data-istat-mese="([a-z]+ \d{4})"/.test(h), "check-up: l'indice ISTAT scritto una volta, con il suo mese");
  const [, varPag, , mesePag] = h.match(/data-istat-variazione="(-?\d+(\.\d+)?)" data-istat-mese="([a-z]+ \d{4})"/) || [];
  verifica(t.includes(`${mesePag}, ${String(varPag).startsWith('-') ? '' : '+'}${String(varPag).replace('.', ',')}%`), "check-up: le fonti dicono lo stesso indice e lo stesso mese della pagina");
  // Le regole si eseguono: il blocco del check-up gira con una finestra finta, senza la pagina.
  const a = JS.indexOf("/* Il check-up dell'affitto");
  const blocco = JS.slice(a, JS.indexOf('\n})();', a) + 6);
  const finestra = {};
  vm.runInNewContext(blocco, { window: finestra, document: { querySelector: () => null } });
  const cu = finestra.dimoraCheckUp || {};
  verifica(typeof cu.risultato === 'function', 'check-up: la regola si carica senza la pagina');
  if (typeof cu.risultato === 'function') {
    const D = { variazione: 3.4, meseIndice: 'agosto 2026', oggi: { anno: 2026, mese: 12 } };
    const R = (x) => cu.risultato({ canone: 700, mese: 10, anno: 2023, tipo: '4+4', cedolare: 'no', condominio: 'no', ...x }, D);
    const NB = '\u00a0';
    // Il numero della scheda: € 700, +3,4% → € 23,80 al mese, € 285,60 → «€ 286» l'anno al 100%; € 214 al 75%.
    let e = R({});
    verifica(e.righe[0].cifra === `fra €${NB}214 e €${NB}286 l’anno` && e.righe[0].testi[0].includes(`da €${NB}700,00 a €${NB}723,80 al mese`), "check-up: 4+4 senza cedolare, la forbice 75%-100% e il canone a € 723,80 (il numero della scheda)", JSON.stringify(e.righe[0]));
    verifica(e.righe[0].testi.some((x) => x.includes('il prossimo è ottobre 2027') && x.includes('mai gli anni passati')), "check-up: l'anniversario che viene, e mai arretrati");
    verifica(e.righe[0].fonte === 'Indice ISTAT FOI senza tabacchi, agosto 2026: +3,4% in un anno. All’anniversario conta l’indice di allora.', "check-up: la fonte dell'indice nella riga");
    e = R({ tipo: '3+2' });
    verifica(e.righe[0].cifra === `fino a €${NB}214 l’anno` && e.righe[0].fonte.includes('16 gennaio 2017') && e.righe.some((x) => x.titolo === 'Canone concordato: meno tasse' && x.fonte.includes('commi 6 e 760')), 'check-up: concordato al massimo il 75%, e la riga di cedolare al 10% e IMU ridotta, con le fonti');
    e = R({ cedolare: 'si' });
    verifica(e.righe.every((x) => !x.cifra) && e.righe[0].titolo === 'Con la cedolare il canone non si aggiorna' && e.righe[0].testi[1].includes('raccomandata'), 'check-up: con la cedolare nessuna cifra ISTAT, e la domanda sulla rinuncia');
    verifica(e.aPosto && e.date.length === 3 && e.fonteDate, 'check-up: senza niente da chiedere «Sei a posto», con le tre date e la loro fonte');
    e = R({ cedolare: 'si', condominio: 'si' });
    verifica(!e.aPosto && e.righe.some((x) => x.titolo === 'Spese del condominio' && x.fonte === 'Legge 392/1978, articolo 9.' && x.testi.some((y) => y.includes('Non so ancora quanto'))), 'check-up: col condominio la riga delle spese, senza una cifra inventata');
    e = R({ cedolare: 'non_so' });
    verifica(e.righe[0].cifra && e.righe[0].testi.some((x) => x.includes('questa cifra non vale')), 'check-up: «Non lo so» sulla cedolare, la cifra con la sua condizione');
    verifica(R({ cedolare: 'si' }).date.some((x) => x.startsWith('30 giugno e 30 novembre: la cedolare secca')), 'check-up: con la cedolare, la data della cedolare');
    e = cu.risultato({ canone: 700, mese: 10, anno: 2023, tipo: '4+4', cedolare: 'no', condominio: 'no' }, { ...D, variazione: 0 });
    verifica(e.aPosto && !e.date.some((x) => x.includes('cedolare')) && e.date.some((x) => x.includes('IRPEF')), 'check-up: senza la cedolare, le tre date non nominano la cedolare', JSON.stringify(e.date));
    e = R({ tipo: '3+2' });
    verifica(e.righe[0].testi[0].includes(`da €${NB}700,00 a €${NB}717,85 al mese`), 'check-up: concordato, il canone al 75% (€ 717,85)', e.righe[0].testi[0]);
    verifica(R({ mese: 3, anno: 2026 }).righe[0].testi.some((x) => x.includes('il prossimo è marzo 2027')), "check-up: un mese già passato quest'anno, l'anniversario è l'anno dopo");
    e = R({ tipo: 'transitorio', mese: 3, anno: 2022 });
    verifica(e.righe.every((x) => !x.cifra) && e.righe[0].titolo === 'Contratto transitorio' && e.righe[0].fonte.includes('431/1998'), 'check-up: transitorio partito da più di 18 mesi, nessuna cifra');
    verifica(/if \(esito\.errore\) \{[\s\S]*?uscita\.hidden = true;[\s\S]*?azione\.hidden = true;[\s\S]*?return;/.test(blocco), "check-up: con un errore il risultato di prima si nasconde");
    e = R({ tipo: 'transitorio', mese: 10, anno: 2025 });
    verifica(e.righe[0].testi.some((x) => x.includes('solo se il contratto lo prevede')), 'check-up: transitorio, solo se il contratto lo prevede');
    verifica(cu.risultato({ canone: 700, mese: 10, anno: 2023, tipo: '4+4', cedolare: 'no', condominio: 'no' }, { ...D, variazione: -0.2 }).righe[0].cifra === null, "check-up: con l'indice sceso nessuna cifra");
    verifica(R({ mese: 12, anno: 2026 }).righe[0].testi.some((x) => x.includes('il prossimo è dicembre 2027')) && R({ mese: 12, anno: 2025 }).righe[0].testi.some((x) => x.includes('il prossimo è questo mese')), "check-up: l'anniversario non cade mai prima di un anno dal contratto");
    verifica(R({ mese: 1, anno: 2027 }).errore && R({ canone: null }).errore.includes('1.250,50') && R({ tipo: '' }).errore === 'Manca una risposta alla domanda 3.', 'check-up: un dato che manca o non torna si chiede, una frase sola');
    const leggiI = cu.leggiImporto;
    verifica(JSON.stringify(['700', '1.250', '1.250,50', '700,5', '700.50', '€ 700', '', 'abc', '1,234,5', '0'].map(leggiI)) === JSON.stringify([700, 1250, 1250.5, 700.5, 700.5, 700, null, null, null, null]), "check-up: il canone si legge all'italiana, e quello che non si legge resta vuoto");
    const tutti = [R({}), R({ tipo: '3+2' }), R({ cedolare: 'si' }), R({ condominio: 'si' }), R({ tipo: 'transitorio', anno: 2022 }), R({ canone: null }), R({ tipo: '' })].flatMap((x) => [x.errore || '', x.fonteDate || '', ...(x.date || []), ...(x.righe || []).flatMap((y) => [y.titolo, y.cifra || '', y.fonte, ...y.testi])]);
    verifica(tutti.every((x) => !/ti spetta|hai diritto|—|garantit/i.test(x)), 'check-up: mai «ti spetta», nessun trattino lungo');
  }
}

console.log(`\n${passati} controlli passati, ${falliti} falliti.`);
process.exit(falliti ? 1 : 0);
