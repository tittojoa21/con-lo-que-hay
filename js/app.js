import { ESTANTES, BOTELLAS, SABORES, RECETAS, VERANO, BRINDIS, botella } from './datos.js';
import { dibujarBotella, dibujarVaso, estadoEn, vasoTerminado, tieneGas, adornoSuelto } from './dibujos.js';
import { cantidad, pasoConCantidades, conBotellas, enlaceWhatsApp } from './textos.js';

const $ = s => document.querySelector(s);
const CLAVE = 'con-lo-que-hay';
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

let guardadas = [];
try { guardadas = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { /* sin almacenamiento */ }
const tengo = new Set(guardadas.filter(id => botella(id)));
let sabor = '';
let verTodoCasi = false;
let verTodos = false;
let busqueda = '';
const TANDA = 24;
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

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

$('#sabores').innerHTML = [['', 'Todos'], ['verano', 'De verano'], ...Object.entries(SABORES), ['cero', 'Sin alcohol']].map(([id, t]) =>
  `<button type="button" class="sabor ${id}" data-sabor="${id}">${t}</button>`).join('');

/* ---------- Qué sale con lo que hay ---------- */
const cumple = req => req.split('|').some(id => tengo.has(id));
const faltantes = r => r.b.filter(req => !cumple(req));

function calcular() {
  const lista = RECETAS.filter(r => (!sabor || (sabor === 'verano' ? r.verano : sabor === 'cero' ? !r.b.length : r.sabor === sabor))
    && llano(`${r.nombre} ${r.ing.map(i => i[0]).join(' ')}`).includes(llano(busqueda.trim())));
  if (!tengo.size) return { salen: lista, casi: [] };
  // Los sin alcohol salen siempre: se suman solo si los buscan
  const pideCero = sabor === 'cero' || busqueda.trim();
  return {
    salen: lista.filter(r => (r.b.length || pideCero) && !faltantes(r).length).sort((a, b) => b.b.length - a.b.length),
    casi: lista.filter(r => r.b.length > 1 && faltantes(r).length === 1),
  };
}

const ficha = r => `
  <li><a class="trago ${r.sabor}" href="trago/${r.id}" data-trago="${r.id}">
    <span class="vaso">${vasoTerminado(r)}</span>
    <strong>${r.nombre}</strong>
    <span class="con">${conBotellas(r)}</span>
  </a></li>`;

function pintar() {
  const { salen, casi } = calcular();
  document.querySelectorAll('.botella').forEach(b => b.setAttribute('aria-pressed', tengo.has(b.dataset.id)));
  document.querySelectorAll('.sabor').forEach(b => b.setAttribute('aria-pressed', b.dataset.sabor === sabor));

  $('#titulo-carta').textContent = !salen.length && busqueda ? 'No hay tragos con esa búsqueda'
    : !tengo.size ? 'Toda la carta'
    : salen.length ? `Te ${salen.length === 1 ? 'sale' : 'salen'} ${plural(salen.length, 'trago', 'tragos')}`
    : 'Todavía no sale ninguno';
  $('#bajada-carta').textContent = !salen.length && busqueda ? 'Probá con otra palabra, otro sabor o más botellas.'
    : !tengo.size ? 'Marcá tus botellas arriba y dejamos solo los que podés hacer.'
    : salen.length ? 'Tocá uno para ver la receta paso a paso.'
    : sabor ? 'Probá con otro sabor o sumá una botella.' : 'Sumá otra botella para destrabar recetas.';
  const corte = verTodos ? salen.length : TANDA;
  $('#tragos').innerHTML = salen.slice(0, corte).map(ficha).join('');
  $('#mas-tragos').hidden = salen.length <= corte;
  $('#mas-tragos').textContent = `Ver los ${salen.length} tragos`;

  const visibles = verTodoCasi ? casi : casi.slice(0, 6);
  $('#casi').hidden = !casi.length;
  $('#lista-casi').innerHTML = visibles.map(r => {
    const f = botella(faltantes(r)[0].split('|')[0]);
    return `<li><a href="trago/${r.id}" data-trago="${r.id}"><span class="vaso">${vasoTerminado(r)}</span><strong>${r.nombre}</strong></a>
      <button type="button" data-sumar="${f.id}">Sumar ${f.nombre}</button></li>`;
  }).join('');
  $('#mas-casi').hidden = verTodoCasi || casi.length <= 6;
  $('#mas-casi').textContent = `Ver los ${casi.length}`;

  // En las tiras, los que ya salen con tus botellas van primero
  const sale = r => tengo.size > 0 && r.b.length > 0 && !faltantes(r).length;
  const tira = ids => ids.map(id => RECETAS.find(r => r.id === id)).sort((a, b) => sale(b) - sale(a)).map(r => `
    <li><a class="flota" href="trago/${r.id}" data-trago="${r.id}"><span class="vaso">${vasoTerminado(r)}</span><strong>${r.nombre}</strong>
      <span class="con">${sale(r) ? '<b>Te sale</b>' : conBotellas(r)}</span></a></li>`).join('');
  $('#lista-verano').innerHTML = tira(VERANO);
  $('#lista-brindis').innerHTML = tira(BRINDIS);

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
  verTodoCasi = false; verTodos = false;
  try { localStorage.setItem(CLAVE, JSON.stringify([...tengo])); } catch { /* sin almacenamiento */ }
  pintar();
}

$('#estantes').addEventListener('click', e => {
  const b = e.target.closest('.botella');
  if (!b) return;
  alternar(b.dataset.id);
  if (tengo.has(b.dataset.id)) {
    b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
  }
});
$('#sabores').addEventListener('click', e => {
  const b = e.target.closest('.sabor');
  if (b) { sabor = b.dataset.sabor; verTodos = false; verTodoCasi = false; pintar(); }
});
$('#lista-casi').addEventListener('click', e => {
  const b = e.target.closest('[data-sumar]');
  if (b) { alternar(b.dataset.sumar, true); $('#titulo-carta').focus({ preventScroll: true }); }
});
$('#buscar').addEventListener('input', e => { busqueda = e.target.value; verTodos = false; pintar(); });
$('#mas-tragos').addEventListener('click', () => {
  verTodos = true; pintar();
  $(`#tragos li:nth-child(${TANDA + 1}) a`).focus();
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

const conCantidades = txt => pasoConCantidades(txt, actual, 1, c => `<b>${c}</b>`);
const ENVASES = { melon: ['melón', 'melones'], sandia: ['sandía', 'sandías'], viajero: ['viajero', 'viajeros'], tanda: ['tanda', 'tandas'] };
const envase = () => actual.medida ? ENVASES[actual.medida] : actual.vaso === 'jarra' ? ['jarra', 'jarras'] : ['trago', 'tragos'];

// Cómo se llama el recipiente donde va cada trago: "cada copa", "cada vaso"
const recipiente = () => actual.medida === 'tanda' || !['largo', 'corto', 'copa', 'copon', 'flauta', 'chopp'].includes(actual.vaso)
  ? envase()[0] : { largo: 'vaso', corto: 'vaso', chopp: 'chopp' }[actual.vaso] || 'copa';

function pintarReceta() {
  const [uno, varios] = envase();
  const r = actual;
  dlg.className = `receta ${r.sabor}`;
  $('#r-nombre').textContent = r.nombre;
  $('#r-bajada').textContent = r.bajada;
  $('#r-datos').textContent = `${SABORES[r.sabor]}${r.rinde ? `. Rinde ${r.rinde * tandas} vasos` : ''}`;
  $('#r-tandas').innerHTML = [1, 2, 4].map(t =>
    `<button type="button" data-tandas="${t}" aria-pressed="${t === tandas}">${plural(t, uno, varios)}</button>`).join('');
  const varias = tandas > 1, cada = recipiente();
  $('#r-ing').classList.toggle('doble', varias);
  $('#r-ing').innerHTML = (varias ? `<li class="titulos"><span>Ingrediente</span><span>Por ${cada}</span><b>Total</b></li>` : '')
    + r.ing.map(i => `<li><span>${i[0]}</span>${varias ? `<span>${i[1] ? cantidad(i) : ''}</span>` : ''}<b>${i[1] ? cantidad(i, tandas) : 'a gusto'}</b></li>`).join('');
  $('#r-total').hidden = !varias;
  $('#r-total').textContent = `Las medidas de los pasos son para 1 ${cada}. Repetilos ${tandas} veces, una por cada ${cada}.`;
  $('#r-cartel').hidden = !varias;
  $('#r-cartel').textContent = `Medidas para 1 ${cada}`;
  $('#r-pasos').innerHTML = r.pasos.map(([t], i) =>
    `<li><button type="button" data-paso="${i}">${conCantidades(t)}</button></li>`).join('');
  const lista = r.ing.map(i => `• ${i[0]}${i[1] ? `: ${cantidad(i, tandas)}` : ''}`).join('\n');
  const link = `${location.origin}/trago/${r.id}`;
  $('#r-compartir').href = enlaceWhatsApp(`Mirá este trago: ${r.nombre} 🍹\n${link}`);
  $('#r-lista').href = enlaceWhatsApp(`Lista para ${r.nombre} (${plural(tandas, uno, varios)}):\n${lista}\n\nReceta: ${link}`);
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
  $('#r-vaso').innerHTML = dibujarVaso(actual.vaso, ahora, actual.deco, { gas: tieneGas(actual), ...(avanza ? {
    previas: iguales, nuevo: { h: !!ahora.h && (!previo.h || !mismo), e: !previo.e, d: !previo.d, f: !previo.f },
  } : {}) });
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
$('#r-siguiente').addEventListener('click', () => paso === actual.pasos.length - 1 ? brindar() : irAPaso(paso + 1));
$('#r-cerrar').addEventListener('click', cerrar);
dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
dlg.addEventListener('click', e => { if (e.target === dlg) cerrar(); });

/* Al terminar: lluvia de frutas y ¡salud! */
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
let brindando = 0;
function brindar() {
  if (brindando) return;
  if (calmo.matches) return cerrar();
  const frutas = ['naranja', 'lima', 'limon', 'frutilla', 'menta', 'pomelo', 'cereza'];
  const capa = document.createElement('div');
  capa.className = 'brindis';
  capa.innerHTML = '<strong>¡Salud!</strong>' + Array.from({ length: 26 }, (_, i) =>
    `<i style="left:${(i * 37) % 100}%;--d:${(i % 9) * .07}s;--g:${(i % 2 ? 1 : -1) * (120 + i * 11)}deg;width:${38 + (i % 4) * 12}px">${adornoSuelto(frutas[i % frutas.length])}</i>`).join('');
  dlg.append(capa);
  brindando = setTimeout(() => { terminarBrindis(); cerrar(); }, 1900);
}
function terminarBrindis() { clearTimeout(brindando); brindando = 0; dlg.querySelector('.brindis')?.remove(); }

/* La pantalla no se apaga mientras seguís una receta */
let vigilia = null;
async function pantallaEncendida(si) {
  try {
    if (si && !vigilia && document.visibilityState === 'visible') {
      vigilia = await navigator.wakeLock?.request('screen') ?? null;
      vigilia?.addEventListener('release', () => { vigilia = null; });
      if (!dlg.open) pantallaEncendida(false);
    } else if (!si) await vigilia?.release();
  } catch { /* el navegador no lo permite */ }
}
document.addEventListener('visibilitychange', () => { if (dlg.open) pantallaEncendida(true); });

function cerrar() {
  if (desdeLaCarta) history.back();
  else { history.replaceState(null, '', location.pathname + location.search); ruta(); }
}
function ruta() {
  terminarBrindis();
  const id = location.hash.match(/^#trago\/(.+)$/)?.[1];
  const r = RECETAS.find(x => x.id === id);
  if (!r) { if (dlg.open) dlg.close(); pantallaEncendida(false); actual = null; desdeLaCarta = false; document.title = 'Con lo que hay: tragos con las botellas que tenés'; return; }
  actual = r; paso = 0; tandas = 1;
  document.title = `${r.nombre}, paso a paso`;
  pintarReceta();
  if (!dlg.open) dlg.showModal();
  pantallaEncendida(true);
  dlg.scrollTop = 0;
  $('#r-cuerpo').scrollTop = 0;
}
// Los links llevan a la página propia del trago; acá se abren en el momento
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-trago]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  location.hash = `trago/${a.dataset.trago}`;
});
addEventListener('hashchange', () => { desdeLaCarta = true; ruta(); });

/* ---------- Portada ---------- */
{ // Según la fecha, la portada invita a brindar o a refrescarse
  const hoy = new Date(), mes = hoy.getMonth(), dia = hoy.getDate();
  const fiestas = (mes === 11 && dia >= 8) || (mes === 0 && dia === 1);
  if (!fiestas) { $('#atajo').href = '#verano'; $('#atajo').textContent = 'Ver tragos de verano'; }
  $('#compartir-pagina').href = enlaceWhatsApp(`Marcás las botellas que tenés en casa y te dice qué tragos podés hacer 🍹\n${location.origin}`);
}
$('#mostrador').innerHTML = ['mojito', 'fernet-con-coca', 'daiquiri-frutilla', 'aperol-spritz', 'tequila-sunrise'].map(id => {
  const r = RECETAS.find(x => x.id === id);
  return `<a href="trago/${id}" data-trago="${id}" aria-label="${r.nombre}">${vasoTerminado(r)}</a>`;
}).join('');
const LUCES = ['#ffd34d', '#ff6f61', '#7fd6c2', '#ff9ec4'];
$('#guirnalda').innerHTML = `<svg viewBox="0 0 1200 70" preserveAspectRatio="xMidYMin slice">
  <path d="M-20 10Q90 60 200 14Q300 60 400 14Q500 60 600 14Q700 60 800 14Q900 60 1000 14Q1110 60 1220 10" fill="none" stroke="#8a2a55" stroke-width="3"/>
  ${Array.from({ length: 17 }, (_, i) => `<g class="luz" style="--d:${(i * .37) % 2.200}s" data-x="${20 + i * 72}"><circle r="8" fill="${LUCES[i % 4]}"/><rect x="-4" y="-13" width="8" height="7" fill="#8a2a55"/></g>`).join('')}</svg>`;
{ // cada lamparita cuelga del cable
  const cable = $('#guirnalda path'), largo = cable.getTotalLength();
  document.querySelectorAll('.luz').forEach((g, i, t) => {
    const p = cable.getPointAtLength(largo * (i + .5) / t.length);
    g.setAttribute('transform', `translate(${p.x} ${p.y + 13})`);
  });
}

pintar();
ruta();
