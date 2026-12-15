// I MINI VIDEO DELLA LANDING, nono giro (15/12/2026): rifatti tutti e otto con lo stesso metodo.
//
//   cd <copia-dell-app> && node <landing>/strumenti/video/gira-mini.cjs <uscita> [id...]
//
// Perché sono rifatti. I video di prima ritagliavano la pagina del computer (1280 px) e la ingrandivano: al telefono
// il testo era piccolo, le carte uscivano tagliate ai bordi, la barra laterale entrava a strisce e i passaggi fra due
// ritagli diversi mostravano due immagini sovrapposte. Adesso:
//  - l'app si fotografa larga 400 px, cioè com'è al telefono: ogni riga sta tutta dentro, nessun bordo tagliato;
//  - il video mostra sempre tutta la larghezza (400 px di pagina = 960 px di video): al telefono il testo è grande
//    quasi come nell'app vera;
//  - la camera scorre solo in verticale, con un movimento morbido; i tocchi si vedono (un cerchio che si allarga),
//    i numeri si scrivono una cifra alla volta, il punto che conta si accende con un riquadro arancione;
//  - un cambio di pagina passa dal colore di fondo (mai due schermate sovrapposte);
//  - l'ultimo fotogramma torna al primo dal colore di fondo: il giro ricomincia senza salti.
//
// Le scene e i dati sono quelli INVENTATI di prima (vedi COPIONE.md e strumenti/foto-app/LEGGIMI.md): la copia
// dell'app con le scene in app/auth/video-novita/ (scripts/novita-video, dati da prepara-mini) e in
// app/auth/foto-landing/ (strumenti/foto-app/scena), `next dev` acceso su 127.0.0.1:3292 con le sole variabili finte.
// Nessun dato vero, nessuna chiave. Servono Playwright col suo Chromium, sharp (dalla copia) e ffmpeg.
//
// Esce, per ogni video: <id>.mp4 (H.264, 960×600, 25 fotogrammi al secondo, muto) e <id>.webp (la locandina:
// il primo fotogramma, che è anche l'immagine di chi ha chiesto «meno animazioni»).
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { createRequire } = require('node:module');
const { chromium } = require('playwright');
const sharp = createRequire(path.join(process.cwd(), 'package.json'))('sharp');

const [OUT, ...SCELTI] = process.argv.slice(2);
if (!OUT) throw new Error('uso: node gira-mini.cjs <uscita> [id...]');
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:3292';
const LARGO = 400, D = 2.4, W = 960, H = 600, VISTA = H / D, FPS = 25;
const ARANCIO = '#CE7F33';
const dormi = (ms) => new Promise((r) => setTimeout(r, ms));
const morbido = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ── La pagina ────────────────────────────────────────────────────────────────────────────────────────
let browser;
async function apri(indirizzo, pronto) {
  const p = await browser.newPage({ viewport: { width: LARGO, height: 800 }, deviceScaleFactor: D, isMobile: true, hasTouch: true, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  await p.goto(BASE + indirizzo, { timeout: 180000 });
  await p.waitForSelector(pronto, { timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);
  // Niente cursore che lampeggia, niente transizioni a metà nella fotografia, niente segno di sviluppo di Next.js.
  await p.addStyleTag({ content: '*{caret-color:transparent!important;transition:none!important;animation:none!important} nextjs-portal{display:none!important} input[type=date][data-vuota]::-webkit-datetime-edit{opacity:0}' });
  await dormi(1200);
  return p;
}
// Le scene del caricamento (scripts/novita-video/scena dell'app) hanno ancora i colori della veste vecchia scritti a mano:
// qui si portano nella veste nuova, coi colori dell'app (nono giro, 15/12: Vitto vedeva «la grafica del vecchio sito»).
async function vesteNuova(p) {
  await p.addStyleTag({ content: [
    '.bg-\\[\\#F2F5F0\\]{background:var(--c-fondo)!important}',
    '.bg-white{background:var(--c-scheda)!important}',
    '.border-\\[\\#CFDACE\\]{border-color:var(--c-riga)!important}',
    '.text-\\[\\#1C3A2E\\]{color:var(--c-testo)!important}',
    '.text-\\[\\#55655B\\]{color:var(--c-etichetta)!important}',
  ].join('') });
  await dormi(300);
}
// La barra dei comandi che al telefono resta attaccata in basso (sticky bottom-0) si porta in fondo al suo blocco:
// nel video la pagina è fotografata tutta d'un pezzo, e la barra finirebbe sopra i campi.
async function barraInFondo(p, testoBottone) {
  await p.evaluate((t) => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes(t) && x.getBoundingClientRect().width > 0);
    let a = b; while (a && getComputedStyle(a).position !== 'sticky') a = a.parentElement;
    if (!a) throw new Error('barra non trovata: ' + t);
    a.style.position = 'static'; a.parentElement.appendChild(a);
    // «Lascia in sospeso» e «Scarta» restano sotto la barra, come nell'app.
    const sotto = [...document.querySelectorAll('div,p')].filter((e) => e.textContent.includes('Lascia in sospeso') && !e.contains(a))
      .sort((x, y) => x.textContent.length - y.textContent.length)[0];
    if (sotto) { let s = sotto; while (s.parentElement && !s.parentElement.contains(a)) s = s.parentElement; a.after(s); }
  }, testoBottone);
}
// La fotografia di tutta la pagina (la finestra alta quanto la pagina), già in pixel grezzi RGB.
async function foto(p) {
  // Un campo data vuoto: il browser senza finestra scrive «dd/mm/yyyy» in inglese; nell'app vera c'è il segnaposto
  // nella lingua del telefono. Si lascia il campo vuoto, senza segnaposto.
  await p.evaluate(() => document.querySelectorAll('input[type=date]').forEach((i) => { if (i.value) delete i.dataset.vuota; else i.dataset.vuota = ''; }));
  const alto = await p.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
  await p.setViewportSize({ width: LARGO, height: Math.max(alto, Math.ceil(VISTA)) });
  await dormi(400);
  const png = await p.screenshot({ type: 'png' });
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== W) throw new Error('larghezza inattesa ' + info.width);
  return { raw: data, alto: info.height / D };
}
// Il rettangolo (pixel CSS della pagina) del primo elemento visibile che `cerca` trova: un'espressione JS.
async function rett(p, cerca) {
  const r = await p.evaluate((c) => {
    const el = (0, eval)(c); if (!el) return null;
    const b = el.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height };
  }, cerca);
  if (!r) throw new Error('non trovo: ' + cerca);
  return r;
}
const conTesto = (testo, tag = '*') => `[...document.querySelectorAll('${tag}')].filter((e) => e.getBoundingClientRect().width > 0 && e.textContent.includes(${JSON.stringify(testo)})).sort((a, b) => a.textContent.length - b.textContent.length)[0]`;
const campoConValore = (v) => `[...document.querySelectorAll('input,select')].find((e) => e.getBoundingClientRect().width > 0 && (e.tagName === 'SELECT' ? e.selectedOptions[0]?.textContent : e.value) === ${JSON.stringify(v)})`;
// La carta (larga almeno 300 px) che contiene un testo: una riga intera dell'elenco, non solo il titolo.
const cartaDi = (testo) => `[...document.querySelectorAll('li,div,article')].filter((e) => e.getBoundingClientRect().width >= 300 && e.textContent.includes(${JSON.stringify(testo)})).sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height)[0]`;
const unisci = (...r) => { const x = Math.min(...r.map((a) => a.x)), y = Math.min(...r.map((a) => a.y)); return { x, y, w: Math.max(...r.map((a) => a.x + a.w)) - x, h: Math.max(...r.map((a) => a.y + a.h)) - y }; };

// ── Il montaggio: una camera che scorre su fotografie ferme, con tocchi e riquadri disegnati sopra ───────────
class Film {
  constructor(id) { this.id = id; this.quadri = []; this.stato = null; this.y = 0; this.evid = []; this.tocco = null; }
  limita(y) { return Math.max(0, Math.min(this.stato.alto - VISTA, y)); }
  inizia(stato, y) { this.stato = stato; this.y = this.limita(y); this.metti(); }
  // Un fotogramma: la striscia della fotografia alla quota y, con i disegni del momento.
  metti(mescola) {
    const { stato } = this;
    const riga = Math.round(this.y * D);
    const buf = Buffer.from(stato.raw.subarray(riga * W * 3, (riga + H) * W * 3));
    this.quadri.push({ buf, y: this.y, evid: this.evid.map((e) => ({ ...e })), tocco: this.tocco && { ...this.tocco }, mescola });
    for (const e of this.evid) e.a = Math.min(1, e.a + 1 / (0.35 * FPS));
  }
  resta(s) { for (let i = 0; i < Math.round(s * FPS); i++) this.metti(); }
  scorri(y, s) {
    const da = this.y, a = this.limita(y), n = Math.round(s * FPS);
    for (let i = 1; i <= n; i++) { this.y = da + (a - da) * morbido(i / n); this.metti(); }
  }
  // Porta un rettangolo nella vista, con un margine sopra.
  mostra(r, s, sopra = 24) { this.scorri(r.y - sopra, s); }
  evidenzia(r) { this.evid.push({ r, a: 0 }); }
  spegni() { this.evid = []; }
  // Un tocco: il dito arriva, preme (il cerchio si allarga), se ne va. Dopo, `poi` (un altro stato) in dissolvenza breve.
  tocca(r, poi) {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, n = Math.round(0.75 * FPS);
    for (let i = 0; i < n; i++) { const t = i / (n - 1); this.tocco = { x: cx, y: cy, t }; this.metti(); if (poi && i === Math.round(n * 0.45)) { this.cambia(poi, 0); } }
    this.tocco = null;
  }
  // Lo stesso posto, un altro stato della pagina (un campo che si apre, una cifra scritta): stessa camera.
  cambia(stato, s = 0.2) {
    const prima = this.quadri[this.quadri.length - 1];
    this.stato = stato; this.y = this.limita(this.y);
    const n = Math.round(s * FPS);
    for (let i = 1; i <= n; i++) { this.metti({ con: prima.buf, t: 1 - i / (n + 1) }); }
  }
  // Un'altra pagina: si passa dal colore di fondo, mai due schermate sovrapposte.
  stacca(stato, y) {
    const n = Math.round(0.18 * FPS);
    const ultimo = this.quadri[this.quadri.length - 1];
    for (let i = 1; i <= n; i++) this.quadri.push({ ...ultimo, fondo: i / n });
    this.spegni(); this.stato = stato; this.y = this.limita(y);
    const k = this.quadri.length; this.metti();
    const primo = this.quadri[k];
    this.quadri.pop();
    for (let i = n; i >= 1; i--) this.quadri.push({ ...primo, fondo: i / (n + 1) });
    this.metti();
  }
  // Fine: l'ultimo fotogramma passa dal fondo e torna al primo (il giro ricomincia senza salti).
  chiudi() {
    const n = Math.round(0.2 * FPS);
    const ultimo = this.quadri[this.quadri.length - 1], primo = this.quadri[0];
    for (let i = 1; i <= n; i++) this.quadri.push({ ...ultimo, fondo: i / n });
    for (let i = n - 1; i >= 1; i--) this.quadri.push({ ...primo, fondo: i / n });
  }
}

// I disegni sopra un fotogramma (riquadri e tocco), in SVG, in pixel del video.
function svgSopra(q) {
  const parti = [];
  for (const { r, a } of q.evid) {
    if (a <= 0) continue;
    const pad = 6, x = (r.x - pad) * D, y = (r.y - pad - q.y) * D, w = (r.w + 2 * pad) * D, h = (r.h + 2 * pad) * D;
    const al = morbido(Math.min(1, a));
    parti.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${10 * D}" fill="${ARANCIO}" fill-opacity="${0.10 * al}" stroke="${ARANCIO}" stroke-opacity="${al}" stroke-width="${2.2 * D}"/>`);
  }
  if (q.tocco) {
    const { x, y, t } = q.tocco; const cx = x * D, cy = (y - q.y) * D;
    // Il dito: entra (0-0.3), preme (0.3-0.55), esce (0.55-1). L'onda parte alla pressione.
    const dentro = Math.min(1, t / 0.3), fuori = t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1;
    const premi = t > 0.3 && t < 0.55 ? 0.86 : 1;
    const r = 15 * D * (0.85 + 0.15 * morbido(dentro)) * premi;
    if (t > 0.3) { const o = Math.min(1, (t - 0.3) / 0.7); parti.push(`<circle cx="${cx}" cy="${cy}" r="${(16 + 30 * morbido(o)) * D}" fill="#ffffff" fill-opacity="${0.35 * (1 - o)}" stroke="#27302A" stroke-opacity="${0.25 * (1 - o)}" stroke-width="${1.5 * D}"/>`); }
    parti.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#27302A" fill-opacity="${0.28 * dentro * fuori}" stroke="#ffffff" stroke-opacity="${0.9 * dentro * fuori}" stroke-width="${2 * D}"/>`);
  }
  return parti.length ? Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${parti.join('')}</svg>`) : null;
}

async function monta(film) {
  const mp4 = path.join(OUT, film.id + '.mp4');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.0',
    '-movflags', '+faststart', '-an', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fondo = film.fondo;
  let primo = null;
  for (const q of film.quadri) {
    let buf = q.buf;
    if (q.mescola) { const b = Buffer.alloc(buf.length), { con, t } = q.mescola; for (let i = 0; i < buf.length; i++) b[i] = buf[i] * (1 - t) + con[i] * t; buf = b; }
    const sopra = svgSopra(q);
    if (sopra) buf = await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: sopra }]).removeAlpha().raw().toBuffer();
    if (q.fondo) { const b = Buffer.alloc(buf.length), t = morbido(q.fondo); for (let i = 0; i < buf.length; i++) b[i] = buf[i] * (1 - t) + fondo[i % 3] * t; buf = b; }
    if (!primo) primo = buf;
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((ok, ko) => ff.on('close', (c) => (c === 0 ? ok() : ko(new Error('ffmpeg ' + c)))));
  await sharp(primo, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(path.join(OUT, film.id + '.webp'));
  const peso = fs.statSync(mp4).size;
  console.log(`${film.id}: ${(film.quadri.length / FPS).toFixed(1)} s, ${(peso / 1024).toFixed(0)} KB`);
}

// ── Gli otto video ───────────────────────────────────────────────────────────────────────────────────
const VIDEO = {
  // Se affitti, 1: il contratto letto, i campi già compilati, il bottone che crea le scadenze.
  async 'contratto-letto'(f) {
    const p = await apri('/auth/foto-landing?vista=contratto', '[data-pronto="si"]');
    await barraInFondo(p, 'Salva il contratto');
    const s = await foto(p);
    const testa = await rett(p, conTesto('Dati del contratto', 'div'));
    const tipo = unisci(await rett(p, conTesto('letto dal documento', 'span')), await rett(p, campoConValore('4+4 (residenziale)')));
    const canone = await rett(p, campoConValore('650'));
    const inquilino = await rett(p, campoConValore('Giulia Conti'));
    const durata = unisci(await rett(p, campoConValore('2023-07-01')), await rett(p, campoConValore('2027-06-30')));
    const decorrenza = await rett(p, campoConValore('2023-07-01'));
    const dec = decorrenza.y + decorrenza.h + 14 - VISTA;
    const salva = await rett(p, conTesto('Salva il contratto e crea le scadenze', 'button'));
    await p.close();
    // Il primo fotogramma (la locandina) finisce sotto la riga delle date: nessuna riga tagliata a metà.
    f.inizia(s, Math.min(testa.y - 8, dec));
    f.resta(0.5); f.evidenzia(tipo); f.resta(1.1);
    f.spegni(); f.scorri(durata.y - 30, 0.9); f.evidenzia(durata); f.evidenzia(canone); f.resta(1.2);
    f.spegni(); f.scorri(inquilino.y - 60, 0.6); f.evidenzia(inquilino); f.resta(0.9);
    f.spegni(); f.scorri(salva.y - 110, 1.4); f.resta(0.3); f.tocca(salva); f.evidenzia(salva); f.resta(1.6);
    f.chiudi();
  },
  // Se affitti, 2: la carta del contratto nella scheda della casa, e la riga della disdetta.
  async 'carta-contratto'(f) {
    const p = await apri('/auth/foto-landing/affitto', '[data-pronto="si"]');
    const s = await foto(p);
    const disdetta = await rett(p, conTesto('Disdetta entro', 'p'));
    const mese = await rett(p, conTesto('Ottobre:', 'p'));
    const deposito = await rett(p, conTesto('Deposito:', '*'));
    const carta = await rett(p, '[...document.querySelectorAll("[data-inquadra=carta-affitto]")][0]');
    await p.close();
    f.inizia(s, 0);
    f.resta(1.0); f.scorri(carta.y - 50, 1.0); f.evidenzia(disdetta); f.resta(1.6);
    f.spegni(); f.scorri(mese.y - 40, 1.1); f.evidenzia(mese); f.resta(1.0);
    f.spegni(); f.evidenzia(unisci(deposito, { ...deposito, x: carta.x + 12, w: carta.w - 24 })); f.resta(1.6);
    f.chiudi();
  },
  // Se affitti, 3: «Segna incassati», si scrive 400, la rata dice quanto manca.
  async 'canoni-mese'(f) {
    const p = await apri('/auth/foto-landing/affitto?stato=da_incassare', '[data-pronto="si"]');
    const prima = await foto(p);
    const bott = await rett(p, conTesto('Segna incassat', 'button'));
    const mese = await rett(p, conTesto('Ottobre:', 'p'));
    await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => /Segna incassat/.test(b.textContent)).click());
    await p.waitForSelector('[data-inquadra="carta-affitto"] input');
    await p.evaluate(() => { const c = document.querySelector('[data-inquadra="carta-affitto"] input'); c.focus(); c.select(); });
    const cifre = [];
    // Il campo parte con l'importo intero proposto: si cancella e si scrive 400, una cifra alla volta.
    await p.keyboard.press('Backspace'); cifre.push(await foto(p));
    for (const c of '400') { await p.keyboard.type(c); await dormi(250); cifre.push(await foto(p)); }
    const campo = await rett(p, '[...document.querySelectorAll("[data-inquadra=carta-affitto] input")][0]');
    const registra = await rett(p, `[...document.querySelectorAll('[data-inquadra=carta-affitto] button')].filter((b) => b.getBoundingClientRect().width > 0 && b.className.includes('bg-principale'))[0]`);
    await p.close();
    const q = await apri('/auth/foto-landing/affitto?stato=parziale', '[data-pronto="si"]');
    const dopo = await foto(q);
    const riga = await rett(q, conTesto('ricevuti', 'p'));
    const resto = await rett(q, conTesto('il resto', 'button'));
    await q.close();
    f.inizia(prima, mese.y - 150);
    f.resta(0.9); f.tocca(bott, cifre[0]); f.resta(0.3);
    f.scorri(campo.y - 70, 0.5);
    for (const c of cifre.slice(1)) { f.cambia(c, 0); f.resta(0.22); }
    f.evidenzia(campo); f.resta(0.9); f.spegni();
    f.scorri(registra.y - 140, 0.5); f.tocca(registra);
    f.stacca(dopo, riga.y - 150); f.evidenzia(riga); f.resta(0.6); f.evidenzia(resto); f.resta(2.0);
    f.chiudi();
  },
  // I tuoi immobili: l'IMU della seconda casa, il saldo, e da dove viene l'aliquota.
  async 'imu-calcolata'(f) {
    const p = await apri('/auth/video-novita?scena=imu', '[data-scena="imu"][data-montata="si"]');
    await dormi(800);
    await p.evaluate(() => window.__rilascia && window.__rilascia());
    await p.waitForFunction(() => /Saldo/.test(document.querySelector('[data-inquadra="sezione-imu"]')?.textContent ?? ''));
    await dormi(600);
    const stima = await foto(p);
    const anno = await rett(p, conTesto('IMU dell', '*'));
    const saldo = await rett(p, conTesto('Saldo (16 dicembre)', '*'));
    const cercaMostra = `[...document.querySelectorAll('[data-inquadra=sezione-imu] *')].filter((e) => e.childElementCount === 0 && e.textContent.trim() === 'Mostra')[0]`;
    const mostra = await rett(p, cercaMostra);
    await p.evaluate((c) => (0, eval)(c).click(), cercaMostra);
    await dormi(800);
    const aperta = await foto(p);
    const fonte = await rett(p, conTesto('Fonte:', 'p'));
    await p.close();
    f.inizia(stima, saldo.y + saldo.h + 18 - VISTA);
    // Il primo fotogramma è già la stima (è anche la locandina): poi si guarda il saldo e da dove viene l'aliquota.
    f.resta(0.8); f.evidenzia(unisci(anno, saldo)); f.resta(1.6); f.spegni();
    f.scorri(mostra.y - 150, 0.8); f.tocca(mostra, aperta); f.resta(0.2);
    f.scorri(fonte.y - 50, 1.0); f.evidenzia(fonte); f.resta(2.4);
    f.chiudi();
  },
  // I tuoi immobili: il preventivo del condominio, la tua quota, le tre rate fra le scadenze.
  async 'rate-condominio'(f) {
    const p = await apri('/auth/video-novita?scena=preventivo', '[data-scena="preventivo"][data-montata="si"]');
    await p.waitForFunction(() => /Crea 3 rate/.test(document.body.textContent ?? ''), null, { timeout: 90000 });
    await dormi(1500);
    await barraInFondo(p, 'Crea 3 rate');
    const s = await foto(p);
    const unita = unisci(await rett(p, conTesto('La tua unità', 'p,label,span,div')), await rett(p, `[...document.querySelectorAll('select')].find((e) => e.getBoundingClientRect().width > 0 && (e.selectedOptions[0]?.textContent ?? '').includes('Int. 7'))`));
    const quota = await rett(p, `[...document.querySelectorAll('input')].filter((e) => e.getBoundingClientRect().width > 0 && /^410/.test(e.value)).map((e) => e.closest('ol,ul,div.space-y-2,div'))[0]?.parentElement`);
    const crea = await rett(p, conTesto('Crea 3 rate', 'button'));
    await p.close();
    const q = await apri('/auth/video-novita?scena=scadenze', '[data-scena="scadenze"][data-montata="si"]');
    const sc = await foto(q);
    const r1 = await rett(q, cartaDi('Rata condominio 1/3'));
    const r3 = await rett(q, cartaDi('Rata condominio 3/3'));
    await q.close();
    f.inizia(s, unita.y - 30);
    f.resta(0.5); f.evidenzia(unita); f.resta(1.2); f.spegni();
    f.scorri(quota.y - 30, 0.8); f.evidenzia(quota); f.resta(1.4); f.spegni();
    f.scorri(crea.y - 100, 1.1); f.tocca(crea);
    f.stacca(sc, 0); f.resta(0.5); f.evidenzia(r1); f.resta(0.5);
    f.scorri(r3.y + r3.h - VISTA + 20, 1.6); f.evidenzia(r3); f.resta(1.6);
    f.chiudi();
  },
  // Al commercialista: i documenti trovati, quello che manca, il pacchetto.
  async 'pacchetto-commercialista'(f) {
    const p = await apri('/auth/video-novita?scena=commercialista', '[data-scena="commercialista"][data-montata="si"]');
    await p.waitForSelector('[data-gruppo="interessi_mutuo"] [data-non-trovo]');
    const s = await foto(p);
    const gruppo = await rett(p, 'document.querySelector("[data-gruppo=interessi_mutuo]")');
    const trovati = await rett(p, 'document.querySelector("[data-gruppo=interessi_mutuo] ul")');
    const nonTrovo = await rett(p, 'document.querySelector("[data-gruppo=interessi_mutuo] [data-non-trovo]")');
    const prepara = await rett(p, 'document.querySelector("[data-prepara]")');
    const trovato = await rett(p, conTesto('ho trovato', 'p'));
    await p.evaluate(() => document.querySelector('[data-prepara]').click());
    await p.waitForFunction(() => [...document.querySelectorAll('[role=status]')].some((e) => /pacchetto|scaricat/i.test(e.textContent ?? '')), null, { timeout: 60000 });
    await dormi(500);
    const dopo = await foto(p);
    const fatto = await rett(p, `[...document.querySelectorAll('[role=status]')].find((e) => /pacchetto|scaricat/i.test(e.textContent ?? ''))`);
    await p.close();
    f.inizia(s, trovato.y - 14);
    f.resta(0.9); f.scorri(gruppo.y - 12, 1.0); f.evidenzia(trovati); f.resta(1.0); f.spegni();
    f.scorri(nonTrovo.y - 70, 0.6); f.evidenzia(nonTrovo); f.resta(1.6); f.spegni();
    f.scorri(prepara.y - 120, 1.3); f.tocca(prepara, dopo); f.evidenzia(fatto); f.resta(2.0);
    f.chiudi();
  },
  // I bonus: la voce dei lavori della caldaia e che cosa controllare prima di pagare.
  async 'bonus-casa'(f) {
    const p = await apri('/auth/video-novita?scena=caldaia', '[data-scena="caldaia"][data-montata="si"]');
    await p.waitForSelector('[data-avviso="pagamento_non_trovato"]');
    const s = await foto(p);
    const importo = await rett(p, conTesto('Importo:', 'div'));
    const titoloBonus = await rett(p, conTesto('Bonus ristrutturazione', 'p,h3,h4,div'));
    const avviso = await rett(p, 'document.querySelector("[data-avviso=pagamento_non_trovato]")');
    const enea = await rett(p, conTesto('ricevuta ENEA', 'p,li,div'));
    await p.close();
    f.inizia(s, 0);
    f.resta(0.7); f.evidenzia(importo); f.resta(1.0); f.spegni();
    f.scorri(titoloBonus.y - 20, 1.1); f.evidenzia(avviso); f.resta(2.0); f.spegni();
    f.scorri(enea.y - 60, 0.8); f.evidenzia(enea); f.resta(1.8);
    f.chiudi();
  },
  // Carichi: tre foto diventano un documento; se l'avevi già caricato, Dimora te lo dice.
  async 'carichi-al-resto'(f) {
    const p = await apri('/auth/video-novita?scena=pagine', '[data-scena="pagine"][data-montata="si"]');
    await vesteNuova(p);
    await p.waitForFunction(() => document.querySelectorAll('[data-inquadra="pagine"] li img').length >= 3
      && [...document.querySelectorAll('[data-inquadra="pagine"] li img')].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 90000 });
    await dormi(800);
    await barraInFondo(p, 'Leggi il documento');
    const s = await foto(p);
    const titolo = await rett(p, conTesto('Le pagine del documento', 'h2,h3,p,div'));
    const totale = await rett(p, conTesto('In tutto:', 'p'));
    const leggi = await rett(p, conTesto('Leggi il documento', 'button'));
    await p.close();
    const q = await apri('/auth/video-novita?scena=stesso-file', '[data-scena="stesso-file"][data-montata="si"]');
    await vesteNuova(q);
    await q.waitForSelector('[data-domanda-stesso-file]');
    const st = await foto(q);
    const frase = await rett(q, 'document.querySelector("[data-domanda-stesso-file] p")');
    const riprendi = await rett(q, conTesto('Riprendi quello', '*'));
    await q.close();
    f.inizia(s, titolo.y - 16);
    f.resta(0.8); f.scorri(totale.y - 120, 2.0); f.evidenzia(totale); f.resta(1.0); f.spegni();
    f.scorri(leggi.y - 120, 0.6); f.tocca(leggi);
    f.stacca(st, frase.y - 28); f.resta(0.3); f.evidenzia(frase); f.resta(1.2); f.evidenzia(riprendi); f.resta(1.6);
    f.chiudi();
  },
  // I tuoi immobili: la bolletta letta (fornitore, importo, scadenza) e il promemoria fra le scadenze.
  async bollette(f) {
    const p = await apri('/auth/foto-landing?vista=bolletta', '[data-pronto="si"]');
    await dormi(1000);
    await barraInFondo(p, 'Registra la spesa');
    const s = await foto(p);
    const fornitore = unisci(await rett(p, conTesto('Fornitore', 'label,p,span,div')), await rett(p, campoConValore('Casa Serena Luce')));
    const importo = await rett(p, `[...document.querySelectorAll('input')].find((e) => e.getBoundingClientRect().width > 0 && /^96[.,]48$/.test(e.value))`);
    const scadenza = await rett(p, campoConValore('2026-10-26'));
    const registra = await rett(p, conTesto('Registra la spesa', 'button'));
    const titolo = await rett(p, campoConValore('Bolletta luce agosto-settembre 2026'));
    await p.close();
    const q = await apri('/auth/foto-landing?vista=scadenze', '[data-pronto="si"]');
    const sc = await foto(q);
    const riga = await rett(q, cartaDi('Bolletta luce'));
    await q.close();
    f.inizia(s, titolo.y - 40);
    f.resta(0.6); f.evidenzia(fornitore); f.resta(0.5); f.evidenzia(importo); f.resta(1.0); f.spegni();
    f.scorri(scadenza.y - 90, 0.8); f.evidenzia(scadenza); f.resta(1.2); f.spegni();
    f.scorri(registra.y - 110, 1.2); f.tocca(registra);
    f.stacca(sc, riga.y - 90); f.evidenzia(riga); f.resta(2.2);
    f.chiudi();
  },
  // L'adeguamento ISTAT (0.9.61): la clausola del contratto si conferma una volta, poi Dimora propone il canone aggiornato
  // con l'indice, i mesi e la fonte. La scena è quella del ramo delle Novità dell'app (scena/istat), coi numeri veri
  // dell'ISTAT registrati per i banchi (agosto 2026 su agosto 2025, +3,4%).
  async 'istat-automatico'(f) {
    const apriTutto = (p) => p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true }));
    const bottone = (t) => `[...document.querySelectorAll('[data-inquadra=istat] button')].find((b) => b.textContent.trim() === ${JSON.stringify(t)})`;
    const p = await apri('/auth/video-novita/istat?stato=da_confermare', '[data-scena="istat"][data-montata="si"]');
    await apriTutto(p); await dormi(600);
    const s0 = await foto(p);
    const domanda = await rett(p, conTesto('Il contratto prevede', 'p,div,span'));
    const b75 = await rett(p, bottone('75%'));
    await p.evaluate((c) => (0, eval)(c).click(), bottone('75%')); await dormi(400);
    const s1 = await foto(p);
    const mese = await rett(p, bottone('Due mesi prima dell’anniversario'));
    await p.evaluate((c) => (0, eval)(c).click(), bottone('Due mesi prima dell’anniversario')); await dormi(400);
    const s2 = await foto(p);
    const conferma = await rett(p, bottone('Conferma la clausola'));
    await p.close();
    const q = await apri('/auth/video-novita/istat?stato=pronta', '[data-scena="istat"][data-montata="si"]');
    await apriTutto(q); await dormi(600);
    const pronta = await foto(q);
    const clausola = await rett(q, conTesto('Clausola ISTAT del contratto', 'p,div'));
    const proposta = await rett(q, conTesto('Canone proposto', 'p'));
    const nonCambia = await rett(q, conTesto('Il canone non cambia da solo', 'p'));
    await q.close();
    f.inizia(s0, domanda.y - 16);
    f.resta(0.9); f.scorri(b75.y - 110, 0.6); f.tocca(b75, s1); f.resta(0.3);
    f.scorri(mese.y - 120, 0.7); f.tocca(mese, s2); f.resta(0.2);
    f.scorri(conferma.y - 150, 0.5); f.tocca(conferma);
    f.stacca(pronta, clausola.y - 14); f.resta(0.4); f.evidenzia(proposta); f.resta(1.6); f.spegni();
    f.scorri(nonCambia.y + nonCambia.h + 60 - VISTA, 0.8); f.evidenzia(nonCambia); f.resta(1.8);
    f.chiudi();
  },
  // Soldi della casa (0.9.67): la carta in Home con «Possibili € X», poi la pagina con le voci della casa, ognuna con la
  // sua cifra e la sua fonte. La scena è quella dell'app (scena/soldi): regole vere, dati inventati (il bilocale di Laura,
  // 4+4 a € 800, l'indice ISTAT vero registrato per i banchi).
  async 'soldi-della-casa'(f) {
    const p = await apri('/auth/video-novita/soldi?vista=home', '[data-scena="soldi"][data-montata="si"]');
    const home = await foto(p);
    const carta = await rett(p, '[...document.querySelectorAll("[data-inquadra=carta-soldi]")][0]');
    await p.close();
    const q = await apri('/auth/video-novita/soldi?vista=pagina', '[data-scena="soldi"][data-montata="si"]');
    const pagina = await foto(q);
    const testata = await rett(q, '[...document.querySelectorAll("[data-inquadra=testata-soldi]")][0]');
    const spese = await rett(q, '[...document.querySelectorAll("[data-voce=conguaglio_inquilino]")][0]');
    const istat = await rett(q, '[...document.querySelectorAll("[data-voce=istat_da_chiedere]")][0]');
    await q.close();
    f.inizia(home, carta.y - 40);
    f.resta(0.6); f.evidenzia(carta); f.resta(1.4); f.spegni(); f.tocca(carta);
    f.stacca(pagina, testata.y - 16); f.resta(1.2);
    f.scorri(spese.y - 30, 0.9); f.evidenzia(spese); f.resta(1.6); f.spegni();
    f.scorri(istat.y - 30, 0.9); f.evidenzia(istat); f.resta(2.0);
    f.chiudi();
  },
};

(async () => {
  // La lingua del browser decide il formato dei campi data (gg/mm/aaaa): italiano, come per chi usa Dimora.
  browser = await chromium.launch({ args: ['--lang=it-IT'], env: { ...process.env, LANG: 'it_IT.UTF-8', LANGUAGE: 'it' } });
  try {
    for (const id of SCELTI.length ? SCELTI : Object.keys(VIDEO)) {
      const f = new Film(id);
      await VIDEO[id](f);
      // Il colore di fondo dei passaggi: il primo pixel in alto a sinistra della prima fotografia (il fondo dell'app).
      const b = f.quadri[0].buf; f.fondo = [b[0], b[1], b[2]];
      await monta(f);
    }
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
