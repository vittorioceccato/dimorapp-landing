// Scrive le parti della landing che vengono dalle storie e le pagine degli articoli, con un comando solo:
//
//     node strumenti/genera-articoli.mjs
//
// Dalla fonte unica strumenti/storie.mjs:
//   · in index.html riempie i blocchi dei due racconti (<!--RACCONTO-AFFITTO-->, <!--RACCONTO-IMMOBILI-->), la fila
//     dei nomi dei documenti (<!--TIPI-->), «Chi la usa» (<!--CHI-LA-USA-->, da strumenti/chi-la-usa.mjs: vuoto finché
//     non ci sono frasi vere) e il piè di pagina delle novità (<!--PIEDE-NOVITA-->); il resto della pagina non lo tocca;
//   · scrive novita.html (/novita, tutte le novità) e novita/<id>.html per ogni storia, con la testata e il piè di pagina presi da index.html così come sono
//     (fra <!--TESTATA--> e <!--/TESTATA-->, <!--PIEDE--> e <!--/PIEDE-->): un posto solo da cambiare.
// La landing resta statica: i file scritti si committano. Si rilancia quando cambia una storia.
// Nessuna dipendenza.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARTI, NOVITA_LANDING, PAGINA_NOVITA, PASSI, DATI, RACCONTI, TIPI_IN_FILA, ORDINE_NOVITA, ORIGINE, ISCRIZIONE, indirizzoArticolo, INDIRIZZO_NOVITA } from './storie.mjs';
import { CHI_LA_USA } from './chi-la-usa.mjs';
import { GUIDE, SEZIONE_GUIDE } from './guide.mjs';
import { APP, STORIE, ORDINE, etichettaDi, firmaDi, meseAnno, dataLunga } from './novita-landing.mjs';

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const percorso = (f) => path.join(RADICE, f);


const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const senzaPunto = (s) => s.replace(/\.$/, '');
const locandina = (id) => `/assets/novita/${id}.webp`;
const locandinaSocial = (id) => `/assets/novita/${id}.jpg`; // per og:image e i dati strutturati: il JPG lo leggono tutti
const video = (id) => `/assets/novita/${id}.mp4`;
const dominio = (u) => new URL(u).hostname.replace(/^www\./, '');

function sostituisci(testo, nome, contenuto) {
  const apre = `<!--${nome}-->`;
  const chiude = `<!--/${nome}-->`;
  const a = testo.indexOf(apre);
  const c = testo.indexOf(chiude);
  if (a < 0 || c < a) throw new Error(`Manca il blocco ${nome} in index.html`);
  return testo.slice(0, a + apre.length) + '\n' + contenuto + '\n' + testo.slice(c);
}
function estrai(testo, nome) {
  const apre = `<!--${nome}-->`;
  const chiude = `<!--/${nome}-->`;
  const a = testo.indexOf(apre);
  const c = testo.indexOf(chiude);
  if (a < 0 || c < a) throw new Error(`Manca il blocco ${nome} in index.html`);
  return testo.slice(a, c + chiude.length);
}

// ── Le parti di index.html ──
const storia = (id) => { const x = STORIE.find((s) => s.id === id); if (!x) throw new Error(`Storia ${id} non trovata (o non pubblicata)`); return x; };
const misure = (src) => (src.endsWith('.svg') ? 'width="800" height="500"' : src.startsWith('/assets/img/') ? 'width="1280" height="800"' : 'width="960" height="600"');

// Un passo del racconto: una storia delle novità (col suo video, che landing.js crea solo quando serve, e il suo
// articolo) oppure un passo fermo (una schermata o un disegno, senza articolo). Sotto le storie che lo hanno, un dato
// vero con la fonte piccola.
function passo(p) {
  if (p.passo) {
    const x = PASSI[p.passo];
    if (!x) throw new Error(`Passo ${p.passo} non trovato`);
    // Un passo può avere un minivideo suo (quinto giro, 27/10): la sua locandina è l'immagine ferma.
    const video = x.video ? ` data-video="${x.video}"` : '';
    return `        <article class="storia" data-storia="${p.passo}" data-immagine="${x.immagine}"${video}>
          <figure class="storia-locandina"><img src="${x.immagine}" alt="" ${misure(x.immagine)} loading="lazy" decoding="async"></figure>
          <h3 class="storia-titolo">${esc(x.titolo)}</h3>
          <p>${esc(x.testo)}</p>
        </article>`;
  }
  const s = storia(p.storia);
  const d = DATI[s.id];
  const dato = d ? `
          <p class="storia-dato"><span class="storia-dato-testo">${esc(d.testo)}</span> <span class="storia-dato-fonte">Fonte: <a href="${esc(d.indirizzo)}" rel="noopener">${esc(d.fonte)}</a></span></p>` : '';
  return `        <article class="storia" data-storia="${s.id}">
          <figure class="storia-locandina"><img src="${locandina(s.id)}" alt="" width="960" height="600" loading="lazy" decoding="async"></figure>
          <h3 class="storia-titolo">${esc(s.titolo)}</h3>
          <p>${esc(p.testo ?? s.testo)}</p>${dato}
          <a class="collegamento" href="${indirizzoArticolo(s.id)}">${esc(PARTI.leggi)}</a>
        </article>`;
}
const racconto = (passi) => passi.map(passo).join('\n');

// Le storie pubblicate nell'ordine delle novità, dalla più recente (strumenti/novita-landing.mjs).
const NOVITA = ORDINE.map(storia);

// La fila dei nomi dei documenti: un elenco solo. Lo script lo raddoppia per farlo scorrere senza stacco; senza script
// (e con «meno animazioni») è fermo e va a capo.
const tipi = `        <ul class="tipi-fila" aria-label="Alcuni dei documenti che Dimora riconosce">
${TIPI_IN_FILA.map((n) => `          <li>${esc(n)}</li>`).join('\n')}
        </ul>`;

// «Chi la usa»: la sezione si scrive solo se ci sono frasi vere. Vuota, fra i due commenti non resta niente.
// Le stesse classi le usa assets/landing.js per la prova d'impaginazione (?prova=1): il controllo le confronta.
const voce = (v) => `      <figure class="voce-chi">
        <blockquote><p>${esc(v.frase)}</p></blockquote>
        <figcaption><span class="voce-chi-nome">${esc(v.nome)}</span>${v.chi ? ` <span class="voce-chi-chi">${esc(v.chi)}</span>` : ''}</figcaption>
      </figure>`;
const chiLaUsa = CHI_LA_USA.voci.length === 0 ? '' : `<section class="sezione chi-la-usa" id="chi-la-usa">
  <div class="contenitore">
    <div class="sezione-testa">
      <h2 class="titolo-sezione" data-entra>${esc(CHI_LA_USA.titolo)}</h2>
    </div>
    <div class="voci-chi">
${CHI_LA_USA.voci.map(voce).join('\n')}
    </div>
  </div>
</section>`;

// Una carta (in /novita e nelle pagine degli articoli, «le altre novità»).
// Dentro il blocco di una versione l'etichetta non si ripete (`conEtichetta` falso): la versione è già scritta sopra.
const carta = (s, livello = 3, conEtichetta = true) => `      <article class="carta">
        <div class="carta-media" data-video-carta="${video(s.id)}"><img class="carta-immagine" src="${locandina(s.id)}" alt="" width="960" height="600" loading="lazy" decoding="async"></div>
        <div class="carta-corpo">${conEtichetta ? `
          <span class="etichetta">${esc(etichettaDi(s))}</span>` : ''}
          <h${livello} class="carta-titolo"><a href="${indirizzoArticolo(s.id)}">${esc(s.titolo)}</a></h${livello}>
          <p>${esc(s.testo)}</p>
          <span class="carta-leggi" aria-hidden="true">${esc(PARTI.leggi)}</span>
        </div>
      </article>`;

// Il consenso (2/11/2026), in cima alla testata di ogni pagina: prima lo stato di partenza, tutto negato, poi iubenda.
// iubenda è async: costa lo stesso, ma se il suo sito è giù la pagina non resta ferma ad aspettarlo.
// Il tag di Google non sta qui: lo carica assets/landing.js, e solo dopo «Accetta».
const CONSENSO = `<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
</script>
<script type="text/javascript" src="https://embeds.iubenda.com/widgets/174daf15-ffb6-44a7-95b9-717a8e59ce4f.js" async></script>`;

const piedeNovita = [...NOVITA.map((x) => `      <a href="${indirizzoArticolo(x.id)}">${esc(x.titolo)}</a>`), `      <a href="${INDIRIZZO_NOVITA}">Tutte le novità</a>`].join('\n');

// Il richiamo in cima alla home (nono giro, 15/12): l'ultimo aggiornamento con un articolo, verso il suo articolo.
const ultima = STORIE.find((x) => x.id === APP.find((a) => STORIE.some((s) => s.id === a.id))?.id) ?? NOVITA[0];
const ultimaNovita = `      <a class="ultima-novita" href="${indirizzoArticolo(ultima.id)}"><span class="ultima-novita-etichetta">Novità</span><span class="ultima-novita-titolo">${esc(ultima.titolo)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></a>`;

let indice = fs.readFileSync(percorso('index.html'), 'utf8');
indice = sostituisci(indice, 'ULTIMA-NOVITA', ultimaNovita);
indice = sostituisci(indice, 'RACCONTO-AFFITTO', racconto(RACCONTI.AFFITTO));
indice = sostituisci(indice, 'RACCONTO-IMMOBILI', racconto(RACCONTI.IMMOBILI));
indice = sostituisci(indice, 'TIPI', tipi);
indice = sostituisci(indice, 'CHI-LA-USA', chiLaUsa).replace('<!--CHI-LA-USA-->\n\n<!--/CHI-LA-USA-->', '<!--CHI-LA-USA-->\n<!--/CHI-LA-USA-->');
indice = sostituisci(indice, 'PIEDE-NOVITA', piedeNovita);
indice = sostituisci(indice, 'CONSENSO', CONSENSO);
fs.writeFileSync(percorso('index.html'), indice);

const TESTATA = estrai(indice, 'TESTATA');
const PIEDE = estrai(indice, 'PIEDE');

// ── Le pagine degli articoli ──
function pagina(s) {
  const a = s.articolo;
  const canonico = ORIGINE + indirizzoArticolo(s.id);
  const titoloPagina = `${senzaPunto(s.titolo)} | Novità di Dimora`;
  const immagine = ORIGINE + locandinaSocial(s.id);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: s.titolo,
    description: a.rigaSotto,
    image: [immagine],
    datePublished: s.uscita,
    dateModified: s.uscita,
    inLanguage: 'it',
    mainEntityOfPage: canonico,
    author: { '@type': 'Organization', name: 'Il team di Dimora', url: ORIGINE },
    publisher: { '@type': 'Organization', '@id': `${ORIGINE}/#organizzazione`, name: 'Dimora', logo: { '@type': 'ImageObject', url: `${ORIGINE}/favicon.svg` } },
  };
  const fonti = a.fonti.map((f) => {
    const link = f.indirizzi.map((u) => `<a href="${esc(u)}" rel="noopener">${esc(dominio(u))}</a>`).join(', ');
    return `          <li>${esc(f.titolo)}${link ? ` (${link})` : ''}</li>`;
  }).join('\n');
  const altre = NOVITA.filter((x) => x.id !== s.id).map((x) => carta(x, 3).replace(/^ {6}/gm, '        ')).join('\n');

  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${CONSENSO}
<script>
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  try { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('vivo'); } catch (e) {}
</script>
<title>${esc(titoloPagina)}</title>
<meta name="description" content="${esc(a.rigaSotto)}">
<link rel="canonical" href="${canonico}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="theme-color" content="#FAF3E3">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Dimora">
<meta property="og:locale" content="it_IT">
<meta property="og:url" content="${canonico}">
<meta property="og:title" content="${esc(s.titolo)}">
<meta property="og:description" content="${esc(a.rigaSotto)}">
<meta property="og:image" content="${immagine}">
<meta property="og:image:width" content="960">
<meta property="og:image:height" content="600">
<meta property="og:image:type" content="image/jpeg">
<meta property="article:published_time" content="${s.uscita}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(s.titolo)}">
<meta name="twitter:description" content="${esc(a.rigaSotto)}">
<meta name="twitter:image" content="${immagine}">
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/fraunces-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/veste.css">
<link rel="stylesheet" href="/assets/landing.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body class="pagina-articolo">
<a class="salta" href="#contenuto">Vai al contenuto</a>

${TESTATA}

<main id="contenuto">
  <article class="articolo" data-articolo="${s.id}">
    <div class="contenitore contenitore-articolo">
      <a class="indietro" href="${INDIRIZZO_NOVITA}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Tutte le novità</a>
      <span class="etichetta">${esc(etichettaDi(s))}</span>
      <h1 class="articolo-titolo">${esc(s.titolo)}</h1>
      <p class="articolo-sotto">${esc(a.rigaSotto)}</p>
    </div>
    <div class="contenitore contenitore-video">
      <figure class="finestra finestra-articolo" aria-hidden="true">
        <div class="finestra-barra"><span class="finestra-punti"><i></i><i></i><i></i></span><span class="finestra-indirizzo">app.dimorapp.com</span></div>
        <div class="finestra-schermo">
          <img class="schermo-locandina" src="${locandina(s.id)}" alt="" width="960" height="600" decoding="async" fetchpriority="high">
          <video class="schermo-video" data-video-articolo data-src="${video(s.id)}" width="960" height="600" muted loop playsinline autoplay preload="none" disablepictureinpicture></video>
        </div>
      </figure>
    </div>
    <div class="contenitore contenitore-articolo articolo-corpo">
      <h2>${esc(PARTI.perche)}</h2>
${a.perche.map((p) => `      <p>${esc(p)}</p>`).join('\n')}
      <h2>${esc(PARTI.passi)}</h2>
      <ol class="articolo-passi">
${a.passi.map((p) => `        <li>${esc(p)}</li>`).join('\n')}
      </ol>
      <h2>${esc(PARTI.alComando)}</h2>
      <p>${esc(a.alComando)}</p>
      <div class="articolo-azione">
        <a class="btn btn-principale btn-grande" href="${ISCRIZIONE}" data-evento="clic_inizia_prova" data-posizione="articolo_${s.id.replace(/-/g, '_')}">${esc(PARTI.azione)}</a>
        <p class="apertura-nota">Senza carta e senza addebiti automatici.</p>
      </div>
      <p class="articolo-firma">${esc(firmaDi(s))}</p>
${a.fonti.length ? `      <section class="articolo-fonti" aria-labelledby="fonti-titolo">
        <h2 id="fonti-titolo">${esc(PARTI.fonti)}</h2>
        <ul>
${fonti}
        </ul>
      </section>` : `      <p class="articolo-fonti articolo-senza-fonti">${esc(a.senzaFonti)}</p>`}
    </div>
  </article>

  <section class="sezione altre-novita" aria-labelledby="altre-titolo">
    <div class="contenitore">
      <h2 class="titolo-sezione" id="altre-titolo">${esc(PAGINA_NOVITA.altre)}</h2>
      <div class="carte">
${altre}
      </div>
    </div>
  </section>
</main>

${PIEDE}

<script src="/assets/landing.js" defer></script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
}

// Gli aggiornamenti in /novita, come le note di versione dell'app: un blocco per versione, dalla più recente. Le storie
// con l'articolo sono carte col video; le altre una riga con titolo e testo.
function versioni() {
  const gruppi = [];
  for (const x of APP) {
    const g = gruppi.find((v) => v.versione === x.versione);
    if (g) g.storie.push(x); else gruppi.push({ versione: x.versione, nome: x.nomeVersione, data: x.data, dataLunga: x.dataLunga, storie: [x] });
  }
  return gruppi.map((g, i) => {
    const conArticolo = g.storie.filter((x) => STORIE.some((s) => s.id === x.id));
    const senza = g.storie.filter((x) => !conArticolo.includes(x));
    const carte = conArticolo.length ? `
        <div class="carte">
${conArticolo.map((x) => carta(storia(x.id), 3, false).replace(/^ {6}/gm, '          ')).join('\n')}
        </div>` : '';
    const righe = senza.length ? `
        <ul class="note-versione">
${senza.map((x) => `          <li><h3>${esc(x.titolo)}</h3><p>${esc(x.testo)}</p></li>`).join('\n')}
        </ul>` : '';
    return `      <section class="versione" aria-labelledby="v-${g.versione.replace(/\./g, '-')}">
        <header class="versione-testa">
          <h3 class="versione-nome" id="v-${g.versione.replace(/\./g, '-')}">${esc(g.nome)}</h3>
          <time class="versione-data" datetime="${g.data}">${esc(g.dataLunga)}</time>${i === 0 ? `
          <span class="etichetta">${esc(PAGINA_NOVITA.ultimo)}</span>` : ''}
        </header>${carte}${righe}
      </section>`;
  }).join('\n');
}

// Una carta di «Cosa cambia per chi ha casa» (in /novita e in fondo agli articoli brevi): senza immagine, il testo è tutto.
const cartaGuida = (g, livello = 3) => `        <article class="carta carta-guida">
          <div class="carta-corpo">
            <span class="etichetta">${esc(SEZIONE_GUIDE.etichetta)} · ${esc(dataLunga(g.aggiornata))}</span>
            <h${livello} class="carta-titolo"><a href="${SEZIONE_GUIDE.indirizzo(g.id)}">${esc(g.titolo)}</a></h${livello}>
            <p>${esc(g.sotto)}</p>
            <span class="carta-leggi" aria-hidden="true">${esc(PARTI.leggi)}</span>
          </div>
        </article>`;

// ── La pagina di tutte le novità (/novita): la stessa testa e lo stesso piè di pagina della landing ──
function paginaNovita() {
  const canonico = ORIGINE + INDIRIZZO_NOVITA;
  const titoloPagina = `${PAGINA_NOVITA.titolo} | Dimora`;
  const immagine = ORIGINE + locandinaSocial(NOVITA[0].id);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: PAGINA_NOVITA.titolo,
    description: PAGINA_NOVITA.descrizione,
    url: canonico,
    inLanguage: 'it',
    publisher: { '@type': 'Organization', '@id': `${ORIGINE}/#organizzazione`, name: 'Dimora' },
    hasPart: [
      ...NOVITA.map((x) => ({ '@type': 'Article', headline: x.titolo, url: ORIGINE + indirizzoArticolo(x.id), datePublished: x.uscita })),
      ...GUIDE.map((g) => ({ '@type': 'Article', headline: g.titolo, url: ORIGINE + SEZIONE_GUIDE.indirizzo(g.id), datePublished: g.pubblicata })),
    ],
  };
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${CONSENSO}
<script>
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  try { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('vivo'); } catch (e) {}
</script>
<title>${esc(titoloPagina)}</title>
<meta name="description" content="${esc(PAGINA_NOVITA.descrizione)}">
<link rel="canonical" href="${canonico}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="theme-color" content="#FAF3E3">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Dimora">
<meta property="og:locale" content="it_IT">
<meta property="og:url" content="${canonico}">
<meta property="og:title" content="${esc(PAGINA_NOVITA.titolo)}">
<meta property="og:description" content="${esc(PAGINA_NOVITA.descrizione)}">
<meta property="og:image" content="${immagine}">
<meta property="og:image:width" content="960">
<meta property="og:image:height" content="600">
<meta property="og:image:type" content="image/jpeg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(PAGINA_NOVITA.titolo)}">
<meta name="twitter:description" content="${esc(PAGINA_NOVITA.descrizione)}">
<meta name="twitter:image" content="${immagine}">
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/fraunces-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/veste.css">
<link rel="stylesheet" href="/assets/landing.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body class="pagina-articolo pagina-novita">
<a class="salta" href="#contenuto">Vai al contenuto</a>

${TESTATA}

<main id="contenuto">
  <section class="sezione elenco-novita" aria-labelledby="novita-titolo">
    <div class="contenitore">
      <div class="sezione-testa">
        <h1 class="titolo-sezione" id="novita-titolo">${esc(PAGINA_NOVITA.titolo)}</h1>
        <p class="sezione-sotto">${esc(PAGINA_NOVITA.sotto)}</p>
        <nav class="novita-indice" aria-label="In questa pagina"><a href="#aggiornamenti">${esc(PAGINA_NOVITA.aggiornamenti)}</a><a href="#cosa-cambia">${esc(SEZIONE_GUIDE.titolo)}</a></nav>
      </div>
      <h2 class="titolo-blocco" id="aggiornamenti">${esc(PAGINA_NOVITA.aggiornamenti)}</h2>
${versioni()}
    </div>
  </section>

  <section class="sezione elenco-guide" id="cosa-cambia" aria-labelledby="guide-titolo">
    <div class="contenitore">
      <div class="sezione-testa">
        <h2 class="titolo-sezione" id="guide-titolo">${esc(SEZIONE_GUIDE.titolo)}</h2>
        <p class="sezione-sotto">${esc(SEZIONE_GUIDE.sotto)}</p>
      </div>
      <div class="carte">
${GUIDE.map((g) => cartaGuida(g, 3)).join('\n')}
      </div>
    </div>
  </section>
</main>

${PIEDE}

<script src="/assets/landing.js" defer></script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
}

// ── Un articolo breve di «Cosa cambia per chi ha casa» (/cosa-cambia/<id>): niente video, il testo con le fonti ──
function paginaGuida(g) {
  const canonico = ORIGINE + SEZIONE_GUIDE.indirizzo(g.id);
  const titoloPagina = `${g.titolo} | Dimora`;
  const immagine = `${ORIGINE}/dimora-og-2026-10.jpg`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.titolo,
    description: g.sotto,
    datePublished: g.pubblicata,
    dateModified: g.aggiornata,
    inLanguage: 'it',
    mainEntityOfPage: canonico,
    author: { '@type': 'Organization', name: 'Il team di Dimora', url: ORIGINE },
    publisher: { '@type': 'Organization', '@id': `${ORIGINE}/#organizzazione`, name: 'Dimora', logo: { '@type': 'ImageObject', url: `${ORIGINE}/favicon.svg` } },
  };
  const fonti = g.fonti.map((f) => {
    const link = f.indirizzi.map((u) => `<a href="${esc(u)}" rel="noopener">${esc(dominio(u))}</a>`).join(', ');
    return `          <li>${esc(f.titolo)}${link ? ` (${link})` : ''}</li>`;
  }).join('\n');
  const sezioni = g.sezioni.map((x) => `      <h2>${esc(x.titolo)}</h2>
${x.paragrafi.map((t) => `      <p>${esc(t)}</p>`).join('\n')}
      <p class="guida-dimora"><span class="guida-dimora-chi">Con Dimora</span> ${esc(x.dimora)}${x.collegamento ? ` <a href="${x.collegamento.indirizzo}">${esc(x.collegamento.testo)}</a>` : ''}</p>`).join('\n');
  const altre = GUIDE.filter((x) => x.id !== g.id);
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${CONSENSO}
<script>
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  try { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('vivo'); } catch (e) {}
</script>
<title>${esc(titoloPagina)}</title>
<meta name="description" content="${esc(g.sotto)}">
<link rel="canonical" href="${canonico}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta name="theme-color" content="#FAF3E3">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Dimora">
<meta property="og:locale" content="it_IT">
<meta property="og:url" content="${canonico}">
<meta property="og:title" content="${esc(g.titolo)}">
<meta property="og:description" content="${esc(g.sotto)}">
<meta property="og:image" content="${immagine}">
<meta property="article:published_time" content="${g.pubblicata}">
<meta property="article:modified_time" content="${g.aggiornata}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(g.titolo)}">
<meta name="twitter:description" content="${esc(g.sotto)}">
<meta name="twitter:image" content="${immagine}">
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/fraunces-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/veste.css">
<link rel="stylesheet" href="/assets/landing.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body class="pagina-articolo pagina-guida">
<a class="salta" href="#contenuto">Vai al contenuto</a>

${TESTATA}

<main id="contenuto">
  <article class="articolo" data-guida="${g.id}">
    <div class="contenitore contenitore-articolo">
      <a class="indietro" href="${INDIRIZZO_NOVITA}#cosa-cambia"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${esc(SEZIONE_GUIDE.titolo)}</a>
      <span class="etichetta">${esc(SEZIONE_GUIDE.etichetta)} · aggiornato il ${esc(dataLunga(g.aggiornata))}</span>
      <h1 class="articolo-titolo">${esc(g.titolo)}</h1>
      <p class="articolo-sotto">${esc(g.sotto)}</p>
    </div>
    <div class="contenitore contenitore-articolo articolo-corpo">
${sezioni}
      <p class="guida-nota">${esc(g.nota)}</p>
      <div class="articolo-azione">
        <a class="btn btn-principale btn-grande" href="${ISCRIZIONE}" data-evento="clic_inizia_prova" data-posizione="guida_${g.id.replace(/-/g, '_')}">${esc(PARTI.azione)}</a>
      </div>
      <p class="articolo-firma">Il team di Dimora · ${esc(meseAnno(g.pubblicata))}</p>
      <section class="articolo-fonti" aria-labelledby="fonti-titolo">
        <h2 id="fonti-titolo">${esc(PARTI.fonti)}</h2>
        <ul>
${fonti}
        </ul>
      </section>
    </div>
  </article>

  <section class="sezione altre-novita" aria-labelledby="altre-titolo">
    <div class="contenitore">
      <h2 class="titolo-sezione" id="altre-titolo">${esc(altre.length ? SEZIONE_GUIDE.titolo : PAGINA_NOVITA.titolo)}</h2>
      <div class="carte">
${altre.length ? altre.map((x) => cartaGuida(x, 3)).join('\n') : NOVITA.slice(0, 3).map((x) => carta(x, 3).replace(/^ {6}/gm, '        ')).join('\n')}
      </div>
    </div>
  </section>
</main>

${PIEDE}

<script src="/assets/landing.js" defer></script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
}

fs.mkdirSync(percorso('cosa-cambia'), { recursive: true });
for (const g of GUIDE) fs.writeFileSync(percorso(`cosa-cambia/${g.id}.html`), paginaGuida(g));
fs.mkdirSync(percorso('novita'), { recursive: true });
fs.writeFileSync(percorso('novita.html'), paginaNovita());
for (const s of STORIE) fs.writeFileSync(percorso(`novita/${s.id}.html`), pagina(s));

// ── La mappa del sito: la landing e gli articoli ──
const oggi = new Date().toISOString().slice(0, 10);
const mappa = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${ORIGINE}/</loc>
    <lastmod>${oggi}</lastmod>
  </url>
  <url>
    <loc>${ORIGINE}${INDIRIZZO_NOVITA}</loc>
    <lastmod>${oggi}</lastmod>
  </url>
${STORIE.map((s) => `  <url>
    <loc>${ORIGINE}${indirizzoArticolo(s.id)}</loc>
    <lastmod>${oggi}</lastmod>
  </url>`).join('\n')}
${GUIDE.map((g) => `  <url>
    <loc>${ORIGINE}${SEZIONE_GUIDE.indirizzo(g.id)}</loc>
    <lastmod>${g.aggiornata}</lastmod>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(percorso('sitemap.xml'), mappa);

console.log(`Scritti: index.html (racconti ${RACCONTI.AFFITTO.length}+${RACCONTI.IMMOBILI.length}, ${TIPI_IN_FILA.length} nomi nella fila, ${CHI_LA_USA.voci.length} frasi in «Chi la usa»), novita.html (${NOVITA.length} novità), ${STORIE.length} articoli, ${GUIDE.length} in «${SEZIONE_GUIDE.titolo}», sitemap.xml`);
