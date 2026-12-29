import { botella } from './datos.js';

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
