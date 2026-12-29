import { botella } from './datos.js';

// Reemplazos para cuando falta algo
export const CAMBIOS = [
  [/^(jugo de )?lima$/i, '¿No tenés lima? Usá limón y un poco menos de cantidad.'],
  [/^almíbar$/i, 'Almíbar casero: mezclá la misma cantidad de azúcar y agua caliente, y dejalo enfriar.'],
  [/^ginger beer$/i, '¿No conseguís ginger beer? El ginger ale va bien, solo que es más dulce.'],
  [/^crema de coco$/i, '¿No hay crema de coco? Usá leche de coco con una cucharada de azúcar.'],
  [/^clara de huevo/i, 'Sin clara también sale: solo pierde la espuma.'],
  [/^bitter/i, '¿Sin bitter? Hacelo igual: queda más simple y un poco más dulce.'],
  [/^almíbar de almendras$/i, '¿No tenés almíbar de almendras? Usá amaretto o almíbar común.'],
  [/^pulpa de maracuyá/i, 'La pulpa de maracuyá congelada también sirve.'],
];
export const cambiosDe = r => CAMBIOS.filter(([re]) => r.ing.some(i => re.test(i[0]))).map(c => c[1]).slice(0, 2);

export const PLURAL = { rodaja: 'rodajas', tira: 'tiras', unidad: 'unidades', cda: 'cdas', cdita: 'cditas', gota: 'gotas', pizca: 'pizcas', vaso: 'vasos', gajo: 'gajos', ramito: 'ramitos' };
export function cantidad([, q, u], tandas = 1) {
  const t = q * tandas;
  if (u === 'ml' && t >= 1000) return `${(t / 1000).toLocaleString('es-AR')} l`;
  if (u === 'g' && t >= 1000) return `${(t / 1000).toLocaleString('es-AR')} kg`;
  if (t === .5) return `½ ${u}`;
  return `${t} ${t > 1 && PLURAL[u] ? PLURAL[u] : u}`;
}
export const pasoConCantidades = (texto, r, tandas = 1, marca = c => c) =>
  texto.replace(/\{(\d)\}/g, (_, i) => marca(cantidad(r.ing[i], tandas)));
export const conBotellas = r => r.b.map(req => {
  const a = req.split('|');
  return a.includes('rondorado') ? 'Ron' : a.map(id => botella(id).nombre).join(' o ');
}).join(', ') || 'Sin alcohol';
export const enlaceWhatsApp = texto => `https://wa.me/?text=${encodeURIComponent(texto)}`;
