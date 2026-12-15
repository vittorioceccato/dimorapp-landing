// LE NOVITÀ DELLA LANDING (nono giro, 15/12/2026): le storie di strumenti/storie.mjs più le note di versione dell'app.
// Un modulo solo per chi scrive le pagine (strumenti/genera-articoli.mjs) e per chi le controlla (controlli/controllo.mjs).
//
// strumenti/novita-app.json è l'uscita di `npm run novita:json` nel repository dell'app (fonte: lib/novita.ts), copiata
// qui così com'è: versioni, date, titoli e testi delle storie che vanno anche sulla landing. Non si scrive a mano: si
// rigenera nell'app e si ricopia. Le storie che storie.mjs ha già tengono i loro testi (quelli approvati da Vitto il
// 23-25/10); dall'app prendono solo versione e data. Quelle che storie.mjs non ha (dal 15/12: l'ISTAT) prendono tutto
// dall'app.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORIE as TUTTE, ORDINE_NOVITA, NOVITA_LANDING, PARTI } from './storie.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
export const APP = JSON.parse(fs.readFileSync(path.join(QUI, 'novita-app.json'), 'utf8')).storie;
export const app = (id) => APP.find((x) => x.id === id);

// Gli importi non vanno a capo: fra «€» e la cifra, e fra la cifra ed «euro», uno spazio che non va a capo (come in storie.mjs).
const unisci = (t) => (typeof t === 'string' ? t.replace(/€ (?=\d)/g, '€\u00a0').replace(/(\d) euro\b/g, '$1\u00a0euro') : t);
const unisciTutto = (x) => (Array.isArray(x) ? x.map(unisciTutto) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, unisciTutto(v)])) : unisci(x));

// Le storie pubblicate, con l'articolo (una con `pubblica: false` resta nella fonte, ma non ha né passo né articolo).
export const STORIE = [
  ...TUTTE.filter((s) => s.pubblica !== false).map((s) => ({ ...s, uscita: app(s.id)?.data ?? s.uscita })),
  ...APP.filter((x) => x.articolo && !TUTTE.some((s) => s.id === x.id))
    .map((x) => ({ id: x.id, uscita: x.data, titolo: unisci(x.titolo), testo: unisci(x.testo), carta: true, articolo: { ...unisciTutto(x.articolo), fonti: x.articolo.fonti } })),
];

// L'ordine delle novità, dalla più recente: quello delle note di versione, poi ORDINE_NOVITA per quelle che l'app non
// elenca, poi le altre.
const ordine = [...APP.map((x) => x.id), ...ORDINE_NOVITA].filter((id, i, a) => a.indexOf(id) === i && STORIE.some((s) => s.id === id));
export const ORDINE = [...ordine, ...STORIE.filter((x) => !ordine.includes(x.id)).map((x) => x.id)];

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const meseAnno = (iso) => `${MESI[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
export const dataLunga = (iso) => `${Number(iso.slice(8, 10))} ${meseAnno(iso)}`;

// L'etichetta di una novità: la sua versione e il giorno («Dimora 0.9.61 · 15 dicembre 2026»); senza, quella di prima.
export const etichettaDi = (s) => { const x = app(s.id); return x ? `${x.nomeVersione} · ${x.dataLunga}` : NOVITA_LANDING.etichetta; };
// La firma dell'articolo: il team e il mese dell'uscita.
export const firmaDi = (s) => (s.uscita ? `Il team di Dimora · ${meseAnno(s.uscita)}` : PARTI.firma);
