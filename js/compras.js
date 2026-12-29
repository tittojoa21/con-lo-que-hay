// Convierte los ingredientes de varias recetas en una sola lista de compras.
import { BOTELLAS, RECETAS } from './datos.js';

const DOSIS = { cdita: 4, cditas: 4, cda: 12, cdas: 12 }; // gramos de azúcar
const PARTE = { rodaja: 1 / 8, rodajas: 1 / 8, gajos: 1 / 8, tira: 1 / 6 }; // de una fruta
const fruta = (uno, varios, porMl) => (q, u) => ({ uno, varios, en: 'u', q: u === 'ml' ? q / porMl : q * (PARTE[u] || 1) });
const liquido = nombre => q => ({ nombre, en: 'ml', q: q || 30 });
const peso = (nombre, porUnidad = 1) => (q, u) => ({ nombre, en: 'g', q: u === 'g' ? q : q * porUnidad });
const poco = nombre => () => ({ nombre, en: '', q: 0 });

const REGLAS = [
  [/^hielo/i, () => null],
  [/^sal( |$)/i, poco('Sal')],
  [/^azúcar/i, (q, u) => ({ nombre: 'Azúcar', en: 'g', q: q ? q * DOSIS[u] : 30 })],
  [/^jugo de lima o|^jugo de limón|^limón$|^piel de limón/i, fruta('limón', 'limones', 40)],
  [/^jugo de lima|^lima$/i, fruta('lima', 'limas', 25)],
  [/^jugo de naranja|^naranja$|^piel de naranja/i, fruta('naranja', 'naranjas', 80)],
  [/^pomelo$/i, fruta('pomelo', 'pomelos', 150)],
  [/^pulpa de maracuyá|^maracuyá/i, fruta('maracuyá', 'maracuyás', 20)],
  [/^ananá$/i, fruta('ananá', 'ananás', 400)],
  [/^pepino/i, (q) => ({ uno: 'pepino', varios: 'pepinos', en: 'u', q: q / 20 })],
  [/^melón/i, fruta('melón', 'melones', 1)],
  [/^durazno maduro|^duraznos?$/i, (q, u) => ({ uno: 'durazno', varios: 'duraznos', en: 'u', q: u === 'g' ? q / 130 : q * (PARTE[u] || 1) })],
  [/^frutillas?( congeladas)?$/i, peso('Frutillas', 15)],
  [/^sandía|^jugo de sandía/i, (q, u) => ({ nombre: 'Sandía', en: 'g', q: u === 'unidad' ? q * 5000 : u === 'ml' ? q * 2 : q * 1.5 })],
  [/^durazno, manzana|^manzana o durazno/i, peso('Fruta de estación', 150)],
  [/^menta/i, (q, u) => ({ nombre: 'Menta', en: 'atado', q: (u === 'ramito' ? 8 : q) / 40 })],
  [/^albahaca/i, q => ({ nombre: 'Albahaca', en: 'atado', q: q / 40 })],
  [/^(jugo o )?gaseosa de pomelo/i, liquido('Gaseosa de pomelo')],
  [/^gaseosa lima/i, liquido('Gaseosa lima-limón')],
  [/^(agua o )?soda/i, liquido('Soda')],
  [/^coca/i, liquido('Coca')],
  [/^ginger beer/i, liquido('Ginger beer')],
  [/^ginger ale/i, liquido('Ginger ale')],
  [/^granos|^café /i, poco('Café')],
  [/^almíbar$/i, liquido('Almíbar (mitad agua, mitad azúcar)')],
  [/^clara/i, q => ({ nombre: 'Clara de huevo pasteurizada', en: 'ml', q: q * 15 })],
  [/^cereza/i, q => ({ uno: 'cereza', varios: 'cerezas', en: 'u', q })],
  [/^aceituna/i, q => ({ uno: 'aceituna', varios: 'aceitunas', en: 'u', q })],
  [/^bitter/i, poco('Bitter de angostura')],
  [/^salsa inglesa/i, poco('Salsa inglesa')],
  [/^tabasco/i, poco('Tabasco')],
  [/^jengibre/i, poco('Jengibre')],
  [/^romero/i, poco('Romero (opcional)')],
];
const ALCOHOL = [
  [/^espumante/i, 'espumante'], [/^vino blanco/i, 'blanco'], [/^vino tinto/i, 'tinto'], [/^cerveza/i, 'cerveza'], [/^sidra/i, 'sidra'],
  [/^vodka o ron|^ron blanco o vodka/i, 'vodka|ron'], [/^ron$/i, 'ron|rondorado'], [/^whisky/i, 'whisky'],
];

export function compra([nombre, q, u]) {
  const alcohol = ALCOHOL.find(([re]) => re.test(nombre))?.[1] || BOTELLAS.find(b => b.nombre === nombre)?.id;
  if (alcohol) {
    const opciones = alcohol.split('|');
    return { nombre: opciones.map(id => BOTELLAS.find(b => b.id === id).nombre).join(' o '), en: 'botella', q, opciones };
  }
  const regla = REGLAS.find(([re]) => re.test(nombre));
  if (regla) return regla[1](q, u);
  const limpio = nombre.replace(/ (bien fr[ií][ao]|fr[ií][ao]|líquida|colado)$/i, '');
  return u === 'ml' ? { nombre: limpio, en: 'ml', q } : u === 'g' ? { nombre: limpio, en: 'g', q } : { nombre: limpio, en: '', q: 0 };
}

const redondear = (q, paso) => Math.ceil(q / paso - 1e-6) * paso;
const num = n => n.toLocaleString('es-AR', { maximumFractionDigits: 2 });
const litros = ml => ml >= 1000 ? `${num(ml / 1000)} l` : `${num(ml)} ml`;
function texto(x) {
  if (x.en === 'botella') {
    const n = Math.ceil(x.q / (x.opciones[0] === 'cerveza' ? 1000 : 750) - 1e-6);
    return `${litros(redondear(x.q, 5))} (${n} ${n === 1 ? 'botella' : 'botellas'})`;
  }
  if (x.en === 'ml') return litros(redondear(x.q, x.q < 200 ? 10 : 250));
  if (x.en === 'g') { const g = redondear(x.q, x.q < 1000 ? 50 : 500); return g >= 1000 ? `${num(g / 1000)} kg` : `${g} g`; }
  if (x.en === 'atado') { const n = Math.ceil(x.q - 1e-6); return `${n} ${n === 1 ? 'atado' : 'atados'}`; }
  if (x.en === 'u') return String(Math.ceil(x.q - 1e-6));
  return 'un poco';
}

/** tragos: [[id, vasos]]. Devuelve [{ nombre, cantidad, opciones }], primero las botellas. */
export function listaDeCompras(tragos) {
  const suma = new Map();
  let conHielo = 0;
  for (const [id, vasos] of tragos) {
    const r = RECETAS.find(x => x.id === id);
    const veces = r.rinde ? Math.ceil(vasos / r.rinde) : vasos;
    if (r.ing.some(([n]) => /^hielo/i.test(n))) conHielo += vasos;
    for (const i of r.ing) {
      const c = compra(i);
      if (!c) continue;
      const clave = c.nombre || c.uno;
      const previo = suma.get(clave);
      if (previo) previo.q += c.q * veces; else suma.set(clave, { ...c, q: c.q * veces });
    }
  }
  const mayuscula = t => t[0].toUpperCase() + t.slice(1);
  const lista = [...suma.values()].map(x => ({
    nombre: x.nombre || mayuscula(Math.ceil(x.q - 1e-6) === 1 ? x.uno : x.varios), cantidad: texto(x), opciones: x.opciones,
  }));
  if (conHielo) lista.push({ nombre: 'Hielo', cantidad: `${Math.ceil(conHielo * .25)} kg` });
  return lista.sort((a, b) => !!b.opciones - !!a.opciones);
}
