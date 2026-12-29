// Genera una página por trago (trago/*.html) y el mapa del sitio.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { RECETAS, SABORES } from '../js/datos.js';
import { vasoTerminado } from '../js/dibujos.js';
import { cantidad, pasoConCantidades, conBotellas, enlaceWhatsApp, cambiosDe } from '../js/textos.js';

const SITIO = 'https://con-lo-que-hay-six.vercel.app';
const raiz = new URL('../', import.meta.url);
rmSync(new URL('trago/', raiz), { recursive: true, force: true });
mkdirSync(new URL('trago/', raiz));

for (const r of RECETAS) {
  const url = `${SITIO}/trago/${r.id}`, img = `${SITIO}/img/trago/${r.id}.png`;
  const desc = `${r.nombre}: ingredientes, cantidades y preparación paso a paso. ${r.bajada}`;
  const ing = r.ing.map(i => [i[0], i[1] ? cantidad(i) : 'a gusto']);
  const pasos = r.pasos.map(([t]) => pasoConCantidades(t, r));
  const parecidos = RECETAS.filter(x => x !== r)
    .map(x => [x, x.b.filter(b => r.b.includes(b)).length * 3 + (x.sabor === r.sabor) + (!x.b.length && !r.b.length) * 5])
    .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([x]) => x);
  const datos = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: r.nombre, description: r.bajada, image: [img], url,
    author: { '@type': 'Person', name: 'titojoa', url: 'https://www.instagram.com/joaquin.rg04/' },
    recipeCategory: 'Tragos', inLanguage: 'es-AR', recipeYield: r.rinde ? `${r.rinde} vasos` : '1 trago',
    recipeIngredient: ing.map(([n, c]) => c === 'a gusto' ? n : `${n}: ${c}`),
    recipeInstructions: pasos.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
  };
  writeFileSync(new URL(`trago/${r.id}.html`, raiz), `<!doctype html>
<html lang="es-AR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Cómo hacer ${r.nombre}: receta paso a paso</title>
  <meta name="description" content="${desc}">
  <meta name="theme-color" content="#5a1233">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="es_AR">
  <meta property="og:site_name" content="Con lo que hay">
  <meta property="og:title" content="${r.nombre}, paso a paso">
  <meta property="og:description" content="${r.bajada}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/img/icono-180.png">
  <link rel="stylesheet" href="/css/estilos.css">
  <script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="ficha">
  <header><a class="marca" href="/">Con lo que hay</a></header>
  <div class="escena ${r.sabor}"><div>${vasoTerminado(r)}</div></div>
  <main class="${r.sabor}">
    <h1>${r.nombre}</h1>
    <p>${r.bajada}</p>
    <p class="datos">${r.b.length ? SABORES[r.sabor] : 'Sin alcohol'}${r.rinde ? `. Rinde ${r.rinde} vasos` : ''}</p>
    <a class="boton" href="/#trago/${r.id}">Prepararlo paso a paso</a>
    <h2>Ingredientes</h2>
    <ul class="ing">${ing.map(([n, c]) => `<li><span>${n}</span><b>${c}</b></li>`).join('')}</ul>${cambiosDe(r).length ? `
    <ul class="cambios">${cambiosDe(r).map(c => `<li>${c}</li>`).join('')}</ul>` : ''}
    <h2>Preparación</h2>
    <ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>
    <div class="compartir"><a class="wa" href="${enlaceWhatsApp(`Mirá este trago: ${r.nombre} 🍹\n${url}`)}" target="_blank" rel="noopener">Compartir por WhatsApp</a></div>
    <h2>Otros tragos parecidos</h2>
    <ul class="tragos">${parecidos.map(x => `<li><a class="trago ${x.sabor}" href="/trago/${x.id}"><span class="vaso">${vasoTerminado(x)}</span><strong>${x.nombre}</strong><span class="con">${conBotellas(x)}</span></a></li>`).join('')}</ul>
    <a class="boton" href="/">Ver qué sale con mis botellas</a>
  </main>
  <footer>
    <p>Para mayores de 18 años. Bebé con moderación y, si tomaste, no manejes.</p>
    <p class="firma">Creado por <a href="https://www.instagram.com/joaquin.rg04/" target="_blank" rel="noopener">titojoa</a></p>
  </footer>
</body>
</html>
`);
}
const urls = [`${SITIO}/`, ...RECETAS.map(r => `${SITIO}/trago/${r.id}`)];
writeFileSync(new URL('sitemap.xml', raiz), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(new URL('robots.txt', raiz), `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}/sitemap.xml\n`);
console.log(`${RECETAS.length} páginas`);
