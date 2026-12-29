import { ESTANTES, BOTELLAS, SABORES, RECETAS, VERANO, BRINDIS, botella } from './datos.js';
import { dibujarBotella, dibujarVaso, estadoEn, vasoTerminado, tieneGas, adornoSuelto } from './dibujos.js';
import { cantidad, pasoConCantidades, conBotellas, enlaceWhatsApp, cambiosDe } from './textos.js';
import { listaDeCompras } from './compras.js';

const $ = s => document.querySelector(s);
const CLAVE = 'con-lo-que-hay';
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

const leer = (clave, porDefecto) => { try { return JSON.parse(localStorage.getItem(clave)) ?? porDefecto; } catch { return porDefecto; } };
const anotar = (clave, valor) => { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin almacenamiento */ } };
const receta = id => RECETAS.find(r => r.id === id);
const misBotellas = () => [].concat(leer(CLAVE, [])).filter(id => botella(id));
const tengo = new Set(misBotellas());
const favoritos = new Set([].concat(leer(`${CLAVE}-favoritos`, [])).filter(receta));
let directo = false;

// La juntada: cuánta gente y cuántos vasos de cada trago
const entre = (n, min, max) => Math.min(max, Math.max(min, Math.round(n) || min));
const juntada = { gente: 6, tragos: new Map(), marcadas: new Set() };
function cargarJuntada({ gente, tragos, marcadas } = {}) {
  juntada.gente = entre(gente || 6, 1, 60);
  juntada.tragos = new Map((Array.isArray(tragos) ? tragos : []).filter(t => receta(t?.[0])).slice(0, 12).map(([id, n]) => [id, entre(n, 1, 200)]));
  juntada.marcadas = new Set(Array.isArray(marcadas) ? marcadas : []);
}
cargarJuntada(leer(`${CLAVE}-juntada`, {}));

// Links compartidos: ?barra=gin,campari o ?juntada=6;negroni:6,mojito:4
const enLink = new URLSearchParams(location.search);
let prestada = false;
if (enLink.has('barra')) {
  const ids = enLink.get('barra').split(',').filter(id => botella(id));
  if (ids.length) { prestada = true; tengo.clear(); ids.forEach(id => tengo.add(id)); }
}
let abrirJuntada = false;
if (enLink.has('juntada')) {
  const [gente, tragos = ''] = enLink.get('juntada').split(';');
  cargarJuntada({ gente, tragos: tragos.split(',').map(t => t.split(':')) });
  abrirJuntada = true;
}
if (prestada || abrirJuntada) history.replaceState(null, '', location.pathname + (abrirJuntada ? '#juntada' : location.hash));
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

$('#sabores').innerHTML = [['', 'Todos'], ['verano', 'De verano'], ...Object.entries(SABORES), ['cero', 'Sin alcohol'], ['guardados', 'Guardados']].map(([id, t]) =>
  `<button type="button" class="sabor ${id}" data-sabor="${id}">${t}</button>`).join('')
  + '<button type="button" class="sabor" data-directo>Sin coctelera ni licuadora</button>';

/* ---------- Qué sale con lo que hay ---------- */
const cumple = req => req.split('|').some(id => tengo.has(id));
const faltantes = r => r.b.filter(req => !cumple(req));

function calcular() {
  const lista = RECETAS.filter(r => (!sabor || (sabor === 'verano' ? r.verano : sabor === 'cero' ? !r.b.length : sabor === 'guardados' ? favoritos.has(r.id) : r.sabor === sabor))
    && (!directo || r.directo)
    && llano(`${r.nombre} ${r.ing.map(i => i[0]).join(' ')}`).includes(llano(busqueda.trim())));
  if (!tengo.size) return { salen: lista, casi: [] };
  // Los sin alcohol salen siempre: se suman solo si los buscan
  const pideCero = sabor === 'cero' || sabor === 'guardados' || busqueda.trim();
  return {
    salen: lista.filter(r => (r.b.length || pideCero) && !faltantes(r).length).sort((a, b) => b.b.length - a.b.length),
    casi: lista.filter(r => r.b.length > 1 && faltantes(r).length === 1),
  };
}

const ficha = r => `
  <li><a class="trago ${r.sabor}" href="trago/${r.id}" data-trago="${r.id}">
    ${favoritos.has(r.id) ? '<svg class="corazon" viewBox="0 0 24 24" role="img" aria-label="Guardado"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13Z"/></svg>' : ''}
    <span class="vaso">${vasoTerminado(r)}</span>
    <strong>${r.nombre}</strong>
    <span class="con">${conBotellas(r)}</span>
  </a></li>`;

function pintar() {
  const { salen, casi } = calcular();
  document.querySelectorAll('.botella').forEach(b => b.setAttribute('aria-pressed', tengo.has(b.dataset.id)));
  document.querySelectorAll('.sabor').forEach(b => b.setAttribute('aria-pressed', 'directo' in b.dataset ? directo : b.dataset.sabor === sabor));
  $('.sabor.guardados').hidden = !favoritos.size && sabor !== 'guardados';
  $('#prestada').hidden = !prestada;
  $('#sumar-mias').hidden = !misBotellas().length;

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

  $('#compartir-barra').hidden = !tengo.size;
  $('#compartir-barra').href = enlaceWhatsApp(`Esto es lo que tengo en casa. ¿Qué tomamos? 🍹\n${location.origin}/?barra=${[...tengo].join(',')}`);
  $('#barra').hidden = !tengo.size && !juntada.tragos.size;
  $('#barra-botellas').hidden = $('#barra-ver').hidden = !tengo.size;
  $('#barra-juntada').hidden = !juntada.tragos.size;
  $('#barra-juntada').textContent = `Juntada (${juntada.tragos.size})`;
  $('#barra-texto').textContent = plural(tengo.size, 'botella', 'botellas');
  $('#barra-ver').textContent = salen.length ? `Ver ${plural(salen.length, 'trago', 'tragos')}` : 'Ver qué falta';
  document.body.classList.toggle('con-barra', !$('#barra').hidden);
}

function alternar(id, valor = !tengo.has(id)) {
  valor ? tengo.add(id) : tengo.delete(id);
  guardar();
}
function guardar() {
  verTodoCasi = false; verTodos = false;
  if (!prestada) anotar(CLAVE, [...tengo]);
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
  if (b && 'directo' in b.dataset) { directo = !directo; verTodos = false; pintar(); return; }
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
$('#sumar-mias').addEventListener('click', () => { misBotellas().forEach(id => tengo.add(id)); prestada = false; guardar(); });
$('#volver-mia').addEventListener('click', () => { tengo.clear(); misBotellas().forEach(id => tengo.add(id)); prestada = false; guardar(); });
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
const envase = (r = actual) => r.medida ? ENVASES[r.medida] : r.vaso === 'jarra' ? ['jarra', 'jarras'] : ['trago', 'tragos'];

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
  $('#r-cambios').innerHTML = cambiosDe(r).map(c => `<li>${c}</li>`).join('');
  pintarGuardados();
  $('#r-pasos').innerHTML = r.pasos.map(([t], i) =>
    `<li><button type="button" data-paso="${i}">${conCantidades(t)}</button></li>`).join('');
  const lista = r.ing.map(i => `• ${i[0]}${i[1] ? `: ${cantidad(i, tandas)}` : ''}`).join('\n');
  const link = `${location.origin}/trago/${r.id}`;
  $('#r-compartir').href = enlaceWhatsApp(`Mirá este trago: ${r.nombre} 🍹\n${link}`);
  $('#r-lista').href = enlaceWhatsApp(`Lista para ${r.nombre} (${plural(tandas, uno, varios)}):\n${lista}\n\nReceta: ${link}`);
  irAPaso(paso, false);
}

function pintarGuardados() {
  const fav = favoritos.has(actual.id), va = juntada.tragos.has(actual.id);
  $('#r-fav').setAttribute('aria-pressed', fav);
  $('#r-fav span').textContent = fav ? 'Guardado' : 'Guardar';
  $('#r-juntada').setAttribute('aria-pressed', va);
  $('#r-juntada').textContent = va ? 'En la juntada' : 'Sumar a la juntada';
}
$('#r-fav').addEventListener('click', () => {
  favoritos.has(actual.id) ? favoritos.delete(actual.id) : favoritos.add(actual.id);
  anotar(`${CLAVE}-favoritos`, [...favoritos]);
  pintarGuardados(); pintar();
});
$('#r-juntada').addEventListener('click', () => {
  juntada.tragos.has(actual.id) ? juntada.tragos.delete(actual.id) : juntada.tragos.set(actual.id, juntada.gente);
  guardarJuntada(); pintarGuardados();
});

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
/* ---------- Juntada ---------- */
const jdlg = $('#juntada');
function guardarJuntada() {
  anotar(`${CLAVE}-juntada`, { gente: juntada.gente, tragos: [...juntada.tragos], marcadas: [...juntada.marcadas] });
  pintar();
  if (jdlg.open) pintarJuntada();
}
const contador = (n, que, dato) => `<div class="contador"><button type="button" ${dato}="-1" aria-label="Menos ${que}"${n <= 1 ? ' disabled' : ''}>−</button><output>${n}</output><button type="button" ${dato}="1" aria-label="Más ${que}">+</button></div>`;

function pintarJuntada() {
  const { gente, tragos, marcadas } = juntada;
  $('#j-gente').innerHTML = contador(gente, 'personas', 'data-j-gente');
  $('#j-tragos').innerHTML = [...tragos].map(([id, n]) => {
    const r = receta(id), veces = r.rinde && Math.ceil(n / r.rinde);
    const [uno, varios] = r.rinde ? envase(r) : [];
    return `<li data-id="${id}"><a href="trago/${id}" data-trago="${id}"><span class="vaso">${vasoTerminado(r)}</span><span><strong>${r.nombre}</strong>${veces ? `<small>${plural(veces, uno, varios)}</small>` : ''}</span></a>
      <div class="j-cant">${contador(n, `vasos de ${r.nombre}`, 'data-j-vasos')}<small>${n === 1 ? 'vaso' : 'vasos'}</small></div>
      <button type="button" class="j-sacar" data-j-sacar aria-label="Sacar ${r.nombre}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18"/></svg></button></li>`;
  }).join('') || '<li class="vacio">Todavía no elegiste ninguno. Empezá por una de estas ideas.</li>';

  $('#j-cero').hidden = !tragos.size || [...tragos.keys()].some(id => !receta(id).b.length);
  const sale = r => tengo.size > 0 && r.b.length > 0 && !faltantes(r).length;
  $('#j-ideas').innerHTML = [...new Set([...RECETAS.filter(r => favoritos.has(r.id)), ...RECETAS.filter(sale), ...[...BRINDIS, ...VERANO].map(receta)])]
    .filter(r => !tragos.has(r.id)).slice(0, 14)
    .map(r => `<li><button type="button" data-j-sumar="${r.id}" aria-label="Sumar ${r.nombre}"><span class="vaso">${vasoTerminado(r)}</span><strong>${r.nombre}</strong></button></li>`).join('');

  const lista = listaDeCompras([...tragos]);
  const yaTengo = x => x.opciones?.some(id => tengo.has(id));
  const falta = lista.filter(x => !yaTengo(x)), hay = lista.filter(yaTengo);
  $('#j-compras').hidden = !tragos.size;
  $('#j-lista').innerHTML = falta.map(x => `<li><label><input type="checkbox" value="${x.nombre}"${marcadas.has(x.nombre) ? ' checked' : ''}><span>${x.nombre}</span><b>${x.cantidad}</b></label></li>`).join('');
  $('#j-tengo').hidden = !hay.length;
  $('#j-lista-tengo').innerHTML = hay.map(x => `<li><span>${x.nombre}</span><b>${x.cantidad}</b></li>`).join('');

  const menu = [...tragos].map(([id, n]) => `• ${receta(id).nombre} (${plural(n, 'vaso', 'vasos')})`).join('\n');
  const link = `${location.origin}/?juntada=${gente};${[...tragos].map(t => t.join(':')).join(',')}`;
  $('#j-mandar').href = enlaceWhatsApp(`Compras para la juntada (${plural(gente, 'persona', 'personas')}):\n${falta.map(x => `• ${x.nombre}: ${x.cantidad}`).join('\n')}`
    + (hay.length ? `\n\nYa hay:\n${hay.map(x => `• ${x.nombre}: ${x.cantidad}`).join('\n')}` : '') + `\n\nRecetas: ${link}`);
  $('#j-invitar').href = enlaceWhatsApp(`El menú de la juntada 🍹\n${menu}\n\nRecetas: ${link}`);
}
jdlg.addEventListener('click', e => {
  if (e.target === jdlg) return cerrar();
  const b = e.target.closest('button');
  if (!b) return;
  const id = b.closest('li')?.dataset.id;
  let foco = '';
  if (b.dataset.jGente) {
    juntada.gente = entre(juntada.gente + +b.dataset.jGente, 1, 60);
    juntada.tragos.forEach((_, k) => juntada.tragos.set(k, juntada.gente));
    foco = `[data-j-gente="${b.dataset.jGente}"]`;
  } else if (b.dataset.jVasos) {
    juntada.tragos.set(id, entre(juntada.tragos.get(id) + +b.dataset.jVasos, 1, 200));
    foco = `[data-id="${id}"] [data-j-vasos="${b.dataset.jVasos}"]`;
  } else if ('jSacar' in b.dataset) { juntada.tragos.delete(id); foco = '#j-titulo'; }
  else if (b.dataset.jSumar) { juntada.tragos.set(b.dataset.jSumar, juntada.gente); foco = `#j-tragos [data-id="${b.dataset.jSumar}"] [data-j-vasos="1"]`; }
  else if (b.id === 'j-vaciar') { cargarJuntada({ gente: juntada.gente }); foco = '#j-titulo'; }
  else return;
  const corrido = $('#j-ideas').scrollLeft;
  guardarJuntada();
  $('#j-ideas').scrollLeft = corrido;
  jdlg.querySelector(foco)?.focus({ preventScroll: true });
});
$('#j-lista').addEventListener('change', e => {
  juntada.marcadas[e.target.checked ? 'add' : 'delete'](e.target.value);
  anotar(`${CLAVE}-juntada`, { gente: juntada.gente, tragos: [...juntada.tragos], marcadas: [...juntada.marcadas] });
});
$('#j-cerrar').addEventListener('click', cerrar);
jdlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });

function ruta() {
  terminarBrindis();
  const enJuntada = location.hash === '#juntada';
  if (enJuntada && !jdlg.open) { pintarJuntada(); jdlg.showModal(); jdlg.querySelector('.j-cuerpo').scrollTop = 0; }
  if (!enJuntada && jdlg.open) jdlg.close();
  const id = location.hash.match(/^#trago\/(.+)$/)?.[1];
  const r = RECETAS.find(x => x.id === id);
  if (!r) { if (dlg.open) dlg.close(); pantallaEncendida(false); actual = null; if (!enJuntada) desdeLaCarta = false; document.title = enJuntada ? 'Armá la juntada' : 'Con lo que hay: tragos con las botellas que tenés'; return; }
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

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js');
