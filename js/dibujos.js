// Todas las ilustraciones se generan en SVG, sin imágenes externas.
let n = 0;
const TINTA = '#3f0d26';

/* ---------- Botellas ---------- */
const FORMAS = {
  alta: ['M33 20V48C33 60 18 60 18 78V156Q18 164 26 164H54Q62 164 62 156V78C62 60 47 60 47 48V20Z', 12, [88, 58]],
  vino: ['M34 18V56C34 66 20 66 20 82V158Q20 164 26 164H54Q60 164 60 158V82C60 66 46 66 46 56V18Z', 10, [94, 52]],
  espumante: ['M34 16C34 60 16 74 16 100V156Q16 164 24 164H56Q64 164 64 156V100C64 74 46 60 46 16Z', 8, [104, 44]],
  cuadrada: ['M32 34V54H22Q12 54 12 64V156Q12 164 20 164H60Q68 164 68 156V64Q68 54 58 54H48V34Z', 24, [80, 62]],
  petisa: ['M33 46V68C10 74 8 98 8 120V140Q8 164 28 164H52Q72 164 72 140V120C72 98 70 74 47 68V46Z', 36, [94, 50]],
  porron: ['M34 48V78C34 92 24 92 24 106V158Q24 164 30 164H50Q56 164 56 158V106C56 92 46 92 46 78V48Z', 42, [108, 40]],
  conica: ['M34 26V48L16 150Q14 164 26 164H54Q66 164 64 150L46 48V26Z', 16, [98, 46]],
};

const MOTIVOS = {
  estrella: c => `<path d="M0-13 3.6-4.6 12.6-4 5.8 2 8 11 0 6-8 11-5.8 2-12.6-4-3.6-4.6Z" fill="${c}"/>`,
  rombo: c => `<path d="M0-14 11 0 0 14-11 0Z" fill="none" stroke="${c}" stroke-width="3"/><path d="M0-6 5 0 0 6-5 0Z" fill="${c}"/>`,
  naranja: c => `<circle r="11" fill="none" stroke="${c}" stroke-width="3"/><path d="M0-9V9M-8-4.5 8 4.5M-8 4.5 8-4.5" stroke="${c}" stroke-width="2"/>`,
  sol: c => `<circle r="6.5" fill="${c}"/><path d="M0-14V-9M0 14V9M-14 0H-9M14 0H9M-10-10-6.5-6.5M10 10 6.5 6.5M10-10 6.5-6.5M-10 10-6.5 6.5" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`,
  hoja: c => `<path d="M0 13C-14 4-9-9 0-14 9-9 14 4 0 13Z" fill="${c}"/><path d="M0 15V-6" stroke="#fff" stroke-width="1.6" opacity=".8"/>`,
  corona: c => `<path d="M-12 8V-7L-5 0 0-11 5 0 12-7V8Z" fill="${c}"/>`,
  ola: c => `<path d="M-13-5q6.500-7 13 0t13 0M-13 4q6.500-7 13 0t13 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
  agave: c => `<path d="M0 10-3-13 0-14 3-13ZM0 10-13-5-10-8ZM0 10 13-5 10-8ZM0 10-14 5-13 2ZM0 10 14 5 13 2Z" fill="${c}" stroke="${c}" stroke-linejoin="round" stroke-width="2"/>`,
  uvas: c => [[-7, -4], [0, -4], [7, -4], [-3.500, 2.500], [3.500, 2.500], [0, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.700" fill="${c}"/>`).join('') + `<path d="M0-7Q1-12 6-13" stroke="${c}" stroke-width="2" fill="none"/>`,
  cana: c => `<path d="M-6 13V-12M1 13V-14M8 13V-10" stroke="${c}" stroke-width="4"/><path d="M-9 0H-3M-2-4H4M5 3H11" stroke="#fff" stroke-width="1.500"/>`,
  manzana: c => `<path d="M0-6C-5-10-12-6-11 2-10 9-5 13 0 10 5 13 10 9 11 2 12-6 5-10 0-6Z" fill="${c}"/><path d="M0-6Q0-11 4-13" stroke="${c}" stroke-width="2" fill="none"/>`,
  espiga: c => `<path d="M0 14V-4" stroke="${c}" stroke-width="2"/>` + [-8, -2, 4].map(y => `<path d="M0 ${y + 4}Q-9 ${y + 2}-7 ${y - 5}-1 ${y - 3} 0 ${y + 4} 1 ${y - 3} 7 ${y - 5} 9 ${y + 2} 0 ${y + 4}Z" fill="${c}"/>`).join(''),
  cafe: c => `<ellipse rx="9" ry="12" fill="${c}" transform="rotate(25)"/><path d="M4-10Q-5-2 0 1T-4 10" stroke="#f0c65a" stroke-width="2" fill="none"/>`,
  almendra: c => `<path d="M0-14C11-3 9 12 0 12S-11-3 0-14Z" fill="${c}"/><path d="M-3 7V-1M3 7V-1" stroke="#fff" stroke-width="1.400" opacity=".7"/>`,
};

export function dibujarBotella(b) {
  const [cuerpo, tapaY, [ey, eh]] = FORMAS[b.forma];
  const id = `bt${n++}`;
  const cy = ey + eh / 2;
  const cuello = b.lamina ? `<path d="M30 ${tapaY - 2}H50V62H30Z" fill="${b.tapa}" clip-path="url(#${id})"/>` : '';
  return `<svg viewBox="0 0 80 170" aria-hidden="true" focusable="false">
    <clipPath id="${id}"><path d="${cuerpo}"/></clipPath>
    <path d="${cuerpo}" fill="${b.vidrio}"/>${cuello}
    <g clip-path="url(#${id})">
      <rect x="0" y="${ey}" width="80" height="${eh}" fill="${b.etiqueta}"/>
      <path d="M0 ${ey + 4}H80M0 ${ey + eh - 4}H80" stroke="${b.tinta}" stroke-width="2"/>
      <rect x="54" y="0" width="40" height="170" fill="#1a0410" opacity=".14"/>
      <rect x="23" y="0" width="5" height="170" fill="#fff" opacity=".38"/>
    </g>
    <g transform="translate(40 ${cy}) scale(${eh < 46 ? .85 : 1})">${MOTIVOS[b.motivo](b.tinta)}</g>
    <path d="${cuerpo}" fill="none" stroke="${TINTA}" stroke-width="2.500" stroke-linejoin="round"/>
    <rect x="30" y="${tapaY - 4}" width="20" height="13" rx="3" fill="${b.tapa}" stroke="${TINTA}" stroke-width="2.500"/>
  </svg>`;
}

/* ---------- Vasos ---------- */
const LIQ = {
  fernet: '#2a1a12', cola: '#4a2114', rosso: '#93281f', campari: '#dc2434', aperol: '#f9742c', gancia: '#ecd06f',
  cynar: '#6e3220', hesperidina: '#dd9427', gin: '#d9edec', tonica: '#e2f2ee', blanco: '#eee79c', tinto: '#6d1431',
  espumante: '#f5e59b', whisky: '#c26a1f', rondorado: '#b9651d', tequila: '#f0dd9a', triplesec: '#f5b750', cafe: '#3b2016',
  amaretto: '#b9641f', cremaw: '#d9b489', crema: '#fdf3df', limon: '#f3ee9f', lima: '#cfe28a', naranja: '#fda62b',
  pomelo: '#fbd07a', tomate: '#cf3326', arandano: '#c22a55', granadina: '#c81836',
};
const color = c => LIQ[c] || c;

// forma interior, tope y fondo del líquido, detalles por detrás, punto del borde para la decoración
const pie = (y, w = 34) => `<path d="M100 ${y}V232" stroke="${TINTA}" stroke-width="5"/><path d="M${100 - w} 238Q100 224 ${100 + w} 238Z" fill="#fff" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>`;
const cascara = (c, linea) => `<path d="M12 104H188C188 206 150 244 100 244S12 206 12 104Z" fill="${c}" stroke="${TINTA}" stroke-width="4.500" stroke-linejoin="round"/><path d="M24 150Q22 124 20 108M176 150Q178 124 180 108M44 206 34 188M156 206 166 188M100 243V230M72 238 76 224M128 238 124 224" stroke="${linea}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const VASOS = {
  largo: ['M56 34H144L136 232Q136 240 128 240H72Q64 240 64 232Z', 34, 236, '', [142, 40]],
  corto: ['M42 112H158L150 230Q149 240 139 240H61Q51 240 50 230Z', 112, 236, '', [154, 116]],
  copa: ['M28 62H172C170 122 140 152 100 152S30 122 28 62Z', 62, 152, pie(152), [160, 66]],
  copon: ['M50 40H150C166 112 150 162 100 162S34 112 50 40Z', 40, 162, pie(162), [150, 48]],
  flauta: ['M74 26H126C132 110 124 162 100 164 76 162 68 110 74 26Z', 26, 164, pie(164, 28), [126, 34]],
  chopp: ['M46 56H138V228Q138 240 126 240H58Q46 240 46 228Z', 56, 236, `<path d="M138 92H158Q174 92 174 108V176Q174 192 158 192H138" fill="none" stroke="${TINTA}" stroke-width="15"/><path d="M138 92H158Q174 92 174 108V176Q174 192 158 192H138" fill="none" stroke="#fff" stroke-width="7"/>`, [134, 62]],
  jarra: ['M36 44 52 50H146L152 226Q152 240 138 240H60Q46 240 46 226Z', 50, 236, `<path d="M148 84H164Q180 84 180 100V164Q180 182 162 182H150" fill="none" stroke="${TINTA}" stroke-width="15"/><path d="M148 84H164Q180 84 180 100V164Q180 182 162 182H150" fill="none" stroke="#fff" stroke-width="7"/>`, [140, 56]],
  viajero: ['M58 44 64 40 74 46 86 40 98 46 112 40 126 46 136 40 142 44V222Q142 238 130 240 120 240 116 230 108 240 100 240 92 240 84 230 80 240 70 240 58 238 58 222Z', 44, 236, '', [140, 50]],
  melon: ['M30 104H170C170 186 140 226 100 226S30 186 30 104Z', 104, 226, cascara('#f2c14b', '#d99a1c'), [146, 100]],
  sandia: ['M26 104H174C174 188 142 228 100 228S26 188 26 104Z', 104, 228, cascara('#2f8a4c', '#1d6337'), [150, 100]],
  coctelera: ['M50 82H150L138 230Q137 240 128 240H72Q63 240 62 230Z', 82, 236, '', [0, 0]],
};

const citrico = (c, claro) => `<circle r="23" fill="${c}" stroke="${TINTA}" stroke-width="3"/><circle r="18" fill="#fffbe8"/>` +
  [0, 60, 120, 180, 240, 300].map(a => `<path d="M0-2.500 6.500-14Q0-18-6.500-14Z" fill="${claro}" transform="rotate(${a})"/>`).join('');
const hojaMenta = (x, y, a, e = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${e})"><path d="M0 0C-13-8-11-24 0-32 11-24 13-8 0 0Z" fill="#3f9c55" stroke="${TINTA}" stroke-width="2.500"/><path d="M0-3V-24" stroke="#bfe6b0" stroke-width="1.800"/></g>`;
const DECO = {
  frutilla: () => `<path d="M-15-8C-15 8-4 20 0 22 4 20 15 8 15-8Q0-16-15-8Z" fill="#e8304a" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M-12-9-5-4 0-11 5-4 12-9 6-17H-6Z" fill="#3f9c55" stroke="${TINTA}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-6 3v3M5 3v3M0 10v3" stroke="#ffd9a0" stroke-width="2.500" stroke-linecap="round"/>`,
  sandia: () => `<path d="M-26-10A27 27 0 0 0 26-10Z" fill="#2f8a4c" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round" transform="rotate(-28)"/><path d="M-19-10A20 20 0 0 0 19-10Z" fill="#f2505f" stroke="#fff" stroke-width="2.500" transform="rotate(-28)"/><path d="M-6-3v3M5-7v3M3 4v2" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>`,
  maracuya: () => `<circle r="19" fill="#8a3a6a" stroke="${TINTA}" stroke-width="3"/><circle r="14" fill="#fbf0d0"/><circle r="11" fill="#f9b120"/><path d="M-4-4v2M4-5v2M0 1v2M-5 4v2M6 3v2" stroke="${TINTA}" stroke-width="3.500" stroke-linecap="round"/>`,
  pepino: () => `<circle r="19" fill="#4b9a4a" stroke="${TINTA}" stroke-width="3"/><circle r="15" fill="#dff2c2"/><path d="M0-9v4M8-4 4-2M8 5 4 3M0 9V5M-8 5-4 3M-8-4-4-2" stroke="#9cc878" stroke-width="3" stroke-linecap="round"/>`,
  durazno: () => `<path d="M-22 8C-20-16 16-22 22-2 12-8-8-4-22 8Z" fill="#fb9d56" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M-14 0C-6-12 8-14 16-8" stroke="#e2603a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  sombrilla: () => `<path d="M10 44-6-10" stroke="#a87032" stroke-width="3.500" stroke-linecap="round"/><g transform="rotate(-17 -6 -10)"><path d="M-34-6Q-28-34-6-36 16-34 22-6L13-11 4-6-6-11-15-6-25-11Z" fill="#ff5d73" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M-15-6Q-14-28-6-36 2-28 4-6L-6-11Z" fill="#ffd34d" stroke="${TINTA}" stroke-width="2.500" stroke-linejoin="round"/></g>`,
  sorbete: () => `<path d="M4 34-10-34-26-40" fill="none" stroke="${TINTA}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 34-10-34-26-40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 34-10-34-26-40" fill="none" stroke="#ff5d73" stroke-width="6" stroke-dasharray="6 8"/>`,
  naranja: () => citrico('#f58a1f', '#fdb04a'), limon: () => citrico('#f2cf2f', '#f8e472'),
  lima: () => citrico('#5fae3c', '#a9d86a'), pomelo: () => citrico('#f3a43b', '#f58a7c'),
  menta: () => hojaMenta(-12, 6, -38) + hojaMenta(-6, 6, 34) + hojaMenta(-9, 4, 0, 1.150),
  piel: () => `<path d="M-14 22C10 18-16 4 2-2S-8-22 12-24" fill="none" stroke="${TINTA}" stroke-width="12" stroke-linecap="round"/><path d="M-14 22C10 18-16 4 2-2S-8-22 12-24" fill="none" stroke="#f5d13a" stroke-width="7" stroke-linecap="round"/>`,
  cereza: () => `<path d="M-14 6Q-10-20 10-30" fill="none" stroke="#3f7a35" stroke-width="3.500" stroke-linecap="round"/><circle cx="-14" cy="12" r="12" fill="#c5162e" stroke="${TINTA}" stroke-width="3"/><circle cx="-18" cy="8" r="3" fill="#fff" opacity=".7"/>`,
  aceituna: () => `<path d="M-62 54 22-26" stroke="#a87032" stroke-width="4" stroke-linecap="round"/><ellipse cx="-28" cy="22" rx="14" ry="11" transform="rotate(-44 -28 22)" fill="#8fa83a" stroke="${TINTA}" stroke-width="3"/><circle cx="-20" cy="14" r="4" fill="#d3322f"/>`,
  anana: () => `<path d="M-24 20 0-24 24 20Q0 34-24 20Z" fill="#f8cf3c" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="M-10 2 8 22M10 2-8 22" stroke="#d99a1c" stroke-width="2.500"/>`,
};

const CUBOS = [[-26, 0, -12], [16, -4, 14], [-6, -30, 8], [28, -36, -10], [-32, -42, 18], [4, -64, -8], [-22, -86, 12], [24, -92, -14], [-2, -118, 10], [-26, -140, -10], [22, -146, 8]];

/** e: estado del dibujo. previas: cuántas capas ya estaban servidas (no se animan). */
export function dibujarVaso(vaso, e, deco, { previas = 99, nuevo = {}, gas = false } = {}) {
  const tipo = e.r || vaso;
  const [forma, tope, fondo, detras, [dx, dy]] = VASOS[tipo];
  const id = `vs${n++}`;
  const alto = fondo - tope;
  const capas = (e.l || '').split(',').filter(Boolean).map(s => s.split(':'));
  let y = fondo + 6;
  const liquidos = capas.map(([c, h], i) => {
    const hh = alto * h + (i ? 0 : 6);
    y -= hh;
    return `<rect class="${i >= previas ? 'sube' : ''}" x="20" y="${y.toFixed(1)}" width="160" height="${(hh + .6).toFixed(1)}" fill="${color(c)}"/>`;
  }).join('');
  const nivel = y;
  const espuma = e.e ? `<g class="${nuevo.e ? 'aparece' : ''}"><rect x="20" y="${nivel - alto * e.e}" width="160" height="${alto * e.e + 1}" fill="#fbeed8"/>${[38, 62, 84, 108, 130, 156].map((x, i) => `<circle cx="${x}" cy="${nivel - alto * e.e + (i % 2) * 3}" r="${9 + i % 3}" fill="#fbeed8"/>`).join('')}</g>` : '';
  const brillo = capas.length ? `<path d="M20 ${nivel}H180" stroke="#fff" stroke-width="3" opacity=".45"/>` : '';

  const cima = capas.length ? color(capas.at(-1)[0]) : '';
  const copete = e.f && !e.r ? `<g class="${nuevo.f ? 'aparece' : ''}"><path d="M${dx - 104 + 6} ${tope + 4}Q${dx - 96} ${tope - 18} 82 ${tope - 15} 100 ${tope - 36} 120 ${tope - 15} ${dx} ${tope - 18} ${dx - 2} ${tope + 4}Z" fill="${cima}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/></g>` : '';
  const burbujas = gas && !e.r && capas.length ? `<g class="burbujas">${[72, 90, 104, 122, 82, 114, 97].map((x, i) =>
    `<circle cx="${x}" cy="${fondo - 8}" r="${2 + i % 3}" style="--sube:${(nivel - fondo + 14).toFixed(0)}px;--d:${(i * .43).toFixed(2)}s;--t:${2.100 + (i % 3) * .6}s"/>`).join('')}</g>` : '';
  let hielo = '';
  if (e.h) {
    const hasta = e.h === 2 ? tope + alto * .1 : tope + alto * .08;
    const lado = e.h === 2 ? 17 : 29;
    const pos = e.h === 2
      ? Array.from({ length: 60 }, (_, i) => [-50 + (i % 6) * 20 + (Math.floor(i / 6) % 2) * 9, -Math.floor(i / 6) * 18, (i * 47) % 90])
      : CUBOS;
    hielo = pos.filter(([, py]) => fondo - 18 + py > hasta).map(([px, py, a]) =>
      `<rect x="${-lado / 2}" y="${-lado / 2}" width="${lado}" height="${lado}" rx="5" transform="translate(${100 + px} ${fondo - 18 + py}) rotate(${a})" fill="#fff" fill-opacity=".42" stroke="#fff" stroke-opacity=".9" stroke-width="2.200"/>`).join('');
    hielo = `<g class="${nuevo.h ? 'cae' : ''}">${hielo}</g>`;
  }
  const enFondo = !e.r && e.a ? {
    lima: [[78, -14, 20], [108, -12, -30], [126, -26, 60]].map(([x, yy, a]) => `<path d="M-15 0A15 15 0 0 0 15 0Z" fill="#a9d86a" stroke="#4a9632" stroke-width="4" transform="translate(${x} ${fondo + yy}) rotate(${a})"/>`).join(''),
    menta: hojaMenta(82, fondo - 4, -50, .8) + hojaMenta(104, fondo - 2, 12, .8) + hojaMenta(118, fondo - 6, 58, .8),
    fruta: [['#f58a1f', 68, 16], ['#e23b4a', 94, 14], ['#f8cf3c', 120, 18], ['#f7a98a', 138, 38], ['#e23b4a', 72, 44], ['#f58a1f', 106, 42]].map(([c, x, yy]) => `<circle cx="${x}" cy="${fondo - yy}" r="13" fill="${c}" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>`).join(''),
  }[e.a] : '';

  const borde = e.borde && !e.r ? `<path d="M${tipo === 'copa' ? '26 62H174' : '44 56H140'}" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M${tipo === 'copa' ? '26 62H174' : '44 56H140'}" stroke="#d9cfe0" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 9"/>` : '';
  let adorno = '';
  if (e.d && !e.r && deco) {
    adorno = deco === 'cafe'
      ? [[-14, 2], [2, -4], [16, 3]].map(([x, yy], i) => `<ellipse cx="${100 + x}" cy="${nivel - alto * (e.e || 0) + yy}" rx="8" ry="5" transform="rotate(${i * 40 - 40} ${100 + x} ${nivel - alto * (e.e || 0) + yy})" fill="#4a2616" stroke="${TINTA}" stroke-width="2"/>`).join('')
      : deco.split(' ').map((q, i) => `<g transform="translate(${i ? 200 - dx : dx} ${q === 'sombrilla' ? Math.max(dy - 12, 42) : dy})">${DECO[q]()}</g>`).join('');
    adorno = `<g class="${nuevo.d ? 'aparece' : ''}">${adorno}</g>`;
  }
  const tapa = tipo === 'coctelera' && e.s
    ? `<path d="M50 82 62 44H138L150 82Z" fill="#b9c3cc" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/><rect x="78" y="20" width="44" height="25" rx="7" fill="#dfe5ea" stroke="${TINTA}" stroke-width="4"/>` : '';
  const abierta = /^(corto|largo|copa|copon|flauta|chopp|jarra|coctelera)$/.test(tipo);

  return `<svg viewBox="0 -24 200 274" aria-hidden="true" focusable="false"><g class="${e.s ? 'batiendo' : ''}">
    <clipPath id="${id}"><path d="${forma}"/></clipPath>
    ${detras}<path d="${forma}" fill="#fff" fill-opacity=".55"/>
    <g clip-path="url(#${id})">${liquidos}${enFondo}${brillo}${hielo}${burbujas}${espuma}
      <path d="M${tipo === 'copa' ? 52 : tipo === 'flauta' ? 84 : 66} ${tope}V${fondo}" stroke="#fff" stroke-width="7" opacity=".4"/></g>
    <path d="${forma}" fill="none" stroke="${TINTA}" stroke-width="${abierta ? 4.500 : 4}" stroke-linejoin="round"/>
    ${copete}${borde}${tapa}${adorno}</g></svg>`;
}

/** Suma los cambios de cada paso hasta el indicado. */
export function estadoEn(receta, paso) {
  return receta.pasos.slice(0, paso + 1).reduce((acc, [, cambio]) => ({ ...acc, ...cambio }), {});
}
export const tieneGas = receta => receta.ing.some(([i]) => /coca|t.nica|soda|gaseosa|ginger|espumante|cerveza|sidra/i.test(i));
const listos = new Map(); // cada vaso terminado se dibuja una sola vez
export function vasoTerminado(receta) {
  if (!listos.has(receta.id)) listos.set(receta.id, dibujarVaso(receta.vaso, estadoEn(receta, receta.pasos.length - 1), receta.deco, { gas: tieneGas(receta) }));
  return listos.get(receta.id);
}
export const adornoSuelto = q => `<svg viewBox="-30 -30 60 60" aria-hidden="true">${DECO[q]()}</svg>`;
