import { ESTANTES, BOTELLAS, SABORES, RECETAS, botella } from './datos.js';
import { dibujarBotella, dibujarVaso, estadoEn, vasoTerminado } from './dibujos.js';

const $ = s => document.querySelector(s);
const CLAVE = 'con-lo-que-hay';
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

let guardadas = [];
try { guardadas = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { /* sin almacenamiento */ }
const tengo = new Set(guardadas.filter(id => botella(id)));
let sabor = '';
let verTodoCasi = false;

/* ---------- Estantería ---------- */
$('#estantes').innerHTML = ESTANTES.map(e => `
  <section class="estante">
    <h2>${e.titulo}</h2>
    <div class="fila">${e.botellas.map(b => `
      <button type="button" class="botella" data-id="${b.id}" aria-pressed="false">
        <span class="dibujo">${dibujarBotella(b)}</span>
        <span class="nombre">${b.nombre}</span>
      </button>`).join('')}</div>
  </section>`).join('');

$('#sabores').innerHTML = [['', 'Todos'], ...Object.entries(SABORES)].map(([id, t]) =>
  `<button type="button" class="sabor ${id}" data-sabor="${id}">${t}</button>`).join('');

/* ---------- Qué sale con lo que hay ---------- */
const cumple = req => req.split('|').some(id => tengo.has(id));
const faltantes = r => r.b.filter(req => !cumple(req));

function calcular() {
  const lista = RECETAS.filter(r => !sabor || r.sabor === sabor);
  if (!tengo.size) return { salen: lista, casi: [] };
  return {
    salen: lista.filter(r => !faltantes(r).length).sort((a, b) => b.b.length - a.b.length),
    casi: lista.filter(r => r.b.length > 1 && faltantes(r).length === 1),
  };
}

const ficha = r => `
  <li><a class="trago ${r.sabor}" href="#trago/${r.id}">
    <span class="vaso">${vasoTerminado(r)}</span>
    <strong>${r.nombre}</strong>
    <span class="con">${r.b.map(req => botella(req.split('|')[0])).map(b => b.id === 'ron' && r.b.includes('ron|rondorado') ? 'Ron' : b.nombre).join(', ')}</span>
  </a></li>`;

function pintar() {
  const { salen, casi } = calcular();
  document.querySelectorAll('.botella').forEach(b => b.setAttribute('aria-pressed', tengo.has(b.dataset.id)));
  document.querySelectorAll('.sabor').forEach(b => b.setAttribute('aria-pressed', b.dataset.sabor === sabor));

  $('#titulo-carta').textContent = !tengo.size ? 'Toda la carta'
    : salen.length ? `Te ${salen.length === 1 ? 'sale' : 'salen'} ${plural(salen.length, 'trago', 'tragos')}`
    : 'Todavía no sale ninguno';
  $('#bajada-carta').textContent = !tengo.size ? 'Marcá tus botellas arriba y dejamos solo los que podés hacer.'
    : salen.length ? 'Tocá uno para ver la receta paso a paso.'
    : sabor ? 'Probá con otro sabor o sumá una botella.' : 'Sumá otra botella para destrabar recetas.';
  $('#tragos').innerHTML = salen.map(ficha).join('');

  const visibles = verTodoCasi ? casi : casi.slice(0, 6);
  $('#casi').hidden = !casi.length;
  $('#lista-casi').innerHTML = visibles.map(r => {
    const f = botella(faltantes(r)[0].split('|')[0]);
    return `<li><a href="#trago/${r.id}"><span class="vaso">${vasoTerminado(r)}</span><strong>${r.nombre}</strong></a>
      <button type="button" data-sumar="${f.id}">Sumar ${f.nombre}</button></li>`;
  }).join('');
  $('#mas-casi').hidden = verTodoCasi || casi.length <= 6;
  $('#mas-casi').textContent = `Ver los ${casi.length}`;

  $('#barra').hidden = !tengo.size;
  $('#barra-texto').textContent = plural(tengo.size, 'botella', 'botellas');
  $('#barra-ver').textContent = salen.length ? `Ver ${plural(salen.length, 'trago', 'tragos')}` : 'Ver qué falta';
  document.body.classList.toggle('con-barra', tengo.size > 0);
}

function alternar(id, valor = !tengo.has(id)) {
  valor ? tengo.add(id) : tengo.delete(id);
  guardar();
}
function guardar() {
  verTodoCasi = false;
  try { localStorage.setItem(CLAVE, JSON.stringify([...tengo])); } catch { /* sin almacenamiento */ }
  pintar();
}

$('#estantes').addEventListener('click', e => {
  const b = e.target.closest('.botella');
  if (b) alternar(b.dataset.id);
});
$('#sabores').addEventListener('click', e => {
  const b = e.target.closest('.sabor');
  if (b) { sabor = b.dataset.sabor; verTodoCasi = false; pintar(); }
});
$('#lista-casi').addEventListener('click', e => {
  const b = e.target.closest('[data-sumar]');
  if (b) { alternar(b.dataset.sumar, true); $('#titulo-carta').focus({ preventScroll: true }); }
});
$('#mas-casi').addEventListener('click', () => { verTodoCasi = true; pintar(); });
$('#vaciar').addEventListener('click', () => { tengo.clear(); guardar(); });
$('#barra-ver').addEventListener('click', () => $('#carta').scrollIntoView());
$('#sorpresa').addEventListener('click', () => {
  const { salen } = calcular();
  const opciones = salen.length ? salen : RECETAS;
  location.hash = `trago/${opciones[Math.floor(Math.random() * opciones.length)].id}`;
});

/* ---------- Receta ---------- */
const dlg = $('#receta');
let actual = null, paso = 0, tandas = 1, desdeLaCarta = false;

const PLURAL = { rodaja: 'rodajas', tira: 'tiras', unidad: 'unidades', cda: 'cdas', cdita: 'cditas', gota: 'gotas', pizca: 'pizcas', vaso: 'vasos' };
function cantidad([, q, u]) {
  const t = q * tandas;
  if (u === 'ml' && t >= 1000) return `${(t / 1000).toLocaleString('es-AR')} l`;
  if (u === 'g' && t >= 1000) return `${(t / 1000).toLocaleString('es-AR')} kg`;
  return `${t} ${t > 1 && PLURAL[u] ? PLURAL[u] : u}`;
}
const conCantidades = txt => txt.replace(/\{(\d)\}/g, (_, i) => `<b>${cantidad(actual.ing[i])}</b>`);
const envase = () => actual.medida ? ['tanda', 'tandas'] : actual.vaso === 'jarra' ? ['jarra', 'jarras'] : ['trago', 'tragos'];

function pintarReceta() {
  const [uno, varios] = envase();
  const r = actual;
  dlg.className = `receta ${r.sabor}`;
  $('#r-nombre').textContent = r.nombre;
  $('#r-bajada').textContent = r.bajada;
  $('#r-datos').textContent = `${SABORES[r.sabor]}${r.rinde ? `. Rinde ${r.rinde * tandas} vasos` : ''}`;
  $('#r-tandas').innerHTML = [1, 2, 4].map(t =>
    `<button type="button" data-tandas="${t}" aria-pressed="${t === tandas}">${plural(t, uno, varios)}</button>`).join('');
  $('#r-ing').innerHTML = r.ing.map(i => `<li><span>${i[0]}</span>${i[1] ? `<b>${cantidad(i)}</b>` : '<b>a gusto</b>'}</li>`).join('');
  $('#r-total').hidden = tandas === 1;
  $('#r-total').textContent = `Las cantidades son el total para ${tandas} ${varios}. Repartilas en partes iguales.`;
  $('#r-pasos').innerHTML = r.pasos.map(([t], i) =>
    `<li><button type="button" data-paso="${i}">${conCantidades(t)}</button></li>`).join('');
  irAPaso(paso, false);
}

function irAPaso(i, animar = true) {
  const previo = estadoEn(actual, paso);
  const ahora = estadoEn(actual, i);
  const avanza = animar && i > paso;
  const mismo = (previo.r || '') === (ahora.r || '');
  const capasAntes = (previo.l || '').split(',').filter(Boolean);
  const capasAhora = (ahora.l || '').split(',').filter(Boolean);
  let iguales = 0;
  if (mismo) while (iguales < capasAhora.length && capasAhora[iguales] === capasAntes[iguales]) iguales++;
  $('#r-vaso').innerHTML = dibujarVaso(actual.vaso, ahora, actual.deco, avanza ? {
    previas: iguales, nuevo: { h: !!ahora.h && (!previo.h || !mismo), e: !previo.e, d: !previo.d },
  } : {});
  paso = i;
  const ultimo = paso === actual.pasos.length - 1;
  document.querySelectorAll('#r-pasos li').forEach((li, k) => {
    li.classList.toggle('hecho', k < paso);
    if (k === paso) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  $('#r-progreso').textContent = `Paso ${paso + 1} de ${actual.pasos.length}`;
  $('#r-atras').disabled = paso === 0;
  $('#r-siguiente').textContent = ultimo ? 'Listo, ¡salud!' : 'Siguiente paso';
  if (animar) document.querySelector('#r-pasos li[aria-current]').scrollIntoView({ block: 'center' });
}

$('#r-pasos').addEventListener('click', e => { const b = e.target.closest('[data-paso]'); if (b) irAPaso(+b.dataset.paso); });
$('#r-tandas').addEventListener('click', e => {
  const b = e.target.closest('[data-tandas]');
  if (b) { tandas = +b.dataset.tandas; pintarReceta(); $(`[data-tandas="${tandas}"]`).focus(); }
});
$('#r-atras').addEventListener('click', () => irAPaso(paso - 1));
$('#r-siguiente').addEventListener('click', () => paso === actual.pasos.length - 1 ? cerrar() : irAPaso(paso + 1));
$('#r-cerrar').addEventListener('click', cerrar);
dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
dlg.addEventListener('click', e => { if (e.target === dlg) cerrar(); });

function cerrar() {
  if (desdeLaCarta) history.back();
  else { history.replaceState(null, '', location.pathname + location.search); ruta(); }
}
function ruta() {
  const id = location.hash.match(/^#trago\/(.+)$/)?.[1];
  const r = RECETAS.find(x => x.id === id);
  if (!r) { if (dlg.open) dlg.close(); actual = null; desdeLaCarta = false; document.title = 'Con lo que hay: tragos con las botellas que tenés'; return; }
  actual = r; paso = 0; tandas = 1;
  document.title = `${r.nombre}, paso a paso`;
  pintarReceta();
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  $('#r-cuerpo').scrollTop = 0;
}
addEventListener('hashchange', () => { desdeLaCarta = true; ruta(); });

pintar();
ruta();
