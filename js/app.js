/* Reacciones Químicas · Aplicación: navegación, laboratorio, práctica, juego, retos, avance y salida. */
'use strict';
const $ = (q, r=document) => r.querySelector(q), $$ = (q, r=document) => [...r.querySelectorAll(q)];
const vista = $('#vista'), capa = $('#capa');
const IC = {
  atras:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  sig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  son:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>',
  mudo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  sal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9.5"/></svg>',
  av:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 13h4v7H4zM10 8h4v12h-4zM16 4h4v16h-4z"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/></svg>'
};
/* ---------- Datos guardados en el teléfono ---------- */
const VACIO = () => ({v:1, son:true, nombre:'', pts:0, voz:true, racha:0, mejor:0, lec:{}, retos:{}, mis:{}, med:{}, jue:0, ac:{masa:[0,0],mol:[0,0],porc:[0,0],form:[0,0],ecua:[0,0],cant:[0,0],limi:[0,0]}, rec:[], cfg:{g:'mixto',n:1}, txt:{}});
let D = VACIO();
try { const g = JSON.parse(localStorage.getItem('reacciones')); if (g && g.v === 1) D = Object.assign(D, g); } catch(e){}
const guarda = () => { try { localStorage.setItem('reacciones', JSON.stringify(D)); } catch(e){} };
Sonido.activo = D.son;
const esc = t => t.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const MED = {
  lec1:['Primer tema','Termina un tema'], lecT:['Tutorial completo','Termina los catorce temas'], r5:['Racha de 5','Cinco aciertos seguidos al primer intento'], r10:['Racha de 10','Diez aciertos seguidos al primer intento'],
  perf:['Ronda perfecta','Todo al primer intento'], av:['Nivel avanzado','Termina una ronda avanzada'], crit:['Mente crítica','Diez retos resueltos'], jue:['Balance exprés','Ocho ecuaciones en un juego'], lab:['Sin sobrantes','Agota los dos reactivos en el laboratorio']
};
function medalla(k){ if (D.med[k]) return; D.med[k] = 1; guarda(); setTimeout(() => { aviso(`Nueva medalla: ${MED[k][0]}`, true); Sonido.toca('logro'); confeti(); }, 700); }
let tAv; function aviso(t, l){ clearTimeout(tAv); $('#aviso').innerHTML = `<div class="${l?'l':''}">${t}</div>`; tAv = setTimeout(() => $('#aviso').innerHTML = '', 3000); }
function confeti(){
  if (REDUCE) return; const c = document.createElement('canvas'); c.className = 'conf'; $('#app').append(c); const E = ['H','O','N','C','Cl','S','Na','Cu'], P = Array.from({length:44}, () => ({a:(Math.random()-.5)*9, b:-Math.random()*12-3, e:az(E), r:6+Math.random()*9})); let n = 0;
  const p = bucle(c, (x,W,H,t,dt,d) => { for (const q of P){ q.x ??= W/2+(Math.random()-.5)*70; q.y ??= H*.42; q.x += q.a; q.y += q.b; q.b += .32; x.drawImage(esfera(q.e,q.r*d), q.x-q.r, q.y-q.r, q.r*2, q.r*2); } if (++n > 120){ p(); c.remove(); } });
}

/* ---------- Explicación hablada ---------- */
const IC_VOZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>', IC_ALTO = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
const barraVoz = () => `<div class="voz"><button class="vz" type="button"></button><label><input type="checkbox" class="va" ${D.voz?'checked':''}> Siempre con voz</label></div>`;
function explica(pasos){
  const b = $('.vz'), pinta = a => { if (b.isConnected) b.innerHTML = a ? IC_ALTO + 'Detener' : IC_VOZ + 'Escuchar'; };
  Voz.para(); Voz.alCambiar = pinta; pinta(false);
  b.onclick = () => Voz.activa ? Voz.para() : Voz.di(pasos);
  $('.va').onchange = e => { D.voz = e.target.checked; guarda(); if (!D.voz) Voz.para(); };
  if (D.voz && D.son) Voz.di(pasos, 750);
}
/* ---------- Navegación ---------- */
let limpia = null, atras = null, vigia = null;
function monta(html, volver){
  Voz.alCambiar = null; Voz.para();
  if (limpia){ limpia(); limpia = null; } cierra(true); teclado = null; $$('.conf').forEach(c => c.remove()); vista.innerHTML = nb(html); atras = volver || null;
  const c = $('.cuerpo'); if (c) c.scrollTop = 0; vista.focus({preventScroll:true});
  const v = $('[data-atras]'); if (v) v.onclick = regresa;
  vigila();
}
function regresa(){ Sonido.toca('volver'); if (!capa.hidden) return cierra(); (atras || inicio)(); }
/* El botón Atrás de Android vuelve a la pantalla anterior sin llenar el historial, para que «Salir» pueda cerrar la app. */
function vigila(){ if (!('CloseWatcher' in window)) return; const hace = !capa.hidden || atras; if (hace && !vigia){ try { vigia = new CloseWatcher(); vigia.onclose = () => { vigia = null; regresa(); vigila(); }; } catch(e){ vigia = null; } } else if (!hace && vigia){ const w = vigia; vigia = null; w.onclose = null; w.destroy(); } }
const cab = (t, ex='') => `<header class="cab"><button class="bt" data-atras aria-label="Volver">${IC.atras}</button><h2>${t}</h2>${ex}</header>`;
const btSon = () => `<button class="bt" data-son aria-label="${D.son?'Silenciar':'Activar sonido'}">${D.son?IC.son:IC.mudo}</button>`;
let foco;
function hoja(t, html){ foco = document.activeElement; capa.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" aria-label="${t}"><div class="hc"><h3>${t}</h3><button class="x" data-x aria-label="Cerrar">×</button></div>${nb(html)}</div>`; capa.hidden = false; vista.inert = true; $('[data-x]').onclick = () => { Sonido.toca('volver'); cierra(); }; $('[data-x]').focus({preventScroll:true}); vigila(); return $('.hoja'); }
function cierra(m){ if (capa.hidden) return; capa.hidden = true; capa.innerHTML = ''; vista.inert = false; teclaHoja = null; if (!m){ if (foco && foco.isConnected) foco.focus({preventScroll:true}); vigila(); } }
capa.addEventListener('click', e => { if (e.target === capa) cierra(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-son]'); if (!b) return; D.son = Sonido.activo = !D.son; guarda(); if (!D.son) Voz.para(); Sonido.toca('toque'); b.innerHTML = D.son ? IC.son : IC.mudo; b.setAttribute('aria-label', D.son ? 'Silenciar' : 'Activar sonido'); });
let teclado = null, teclaHoja = null;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !('CloseWatcher' in window)) { if (!capa.hidden || atras) regresa(); return; } if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const f = teclaHoja || (capa.hidden && teclado); if (f && f(e.key)) e.preventDefault(); });

/* ---------- Inicio ---------- */
const PASEO = [['2H2 + O2 > 2H2O','Síntesis del agua'],['CH4 + 2O2 > CO2 + 2H2O','Combustión del metano'],['N2 + 3H2 > 2NH3','Síntesis del amoníaco'],['H2 + Cl2 > 2HCl','Cloruro de hidrógeno']]; let hi = 0, instala = null;
const MARCA = '<span class="mr">Reacciones Químicas</span><b>Estequiometría</b>';
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instala = e; const b = $('#ins'); if (b) b.hidden = false; });
addEventListener('appinstalled', () => { instala = null; const b = $('#ins'); if (b) b.hidden = true; });
function inicio(){
  monta(`<div class="inicio"><div class="barra">${btSon()}<button class="bt" id="av" aria-label="Mi avance">${IC.av}</button><button class="bt" id="inf" aria-label="Créditos y referencias">${IC.info}</button><button class="bt" id="ins" ${instala?'':'hidden'}>Instalar</button><span class="sep"></span><button class="bt" id="salir">${IC.sal}Salir</button></div>
  <h1 class="marca">${MARCA}</h1>
  <button class="heroe" id="her" aria-label="Entrar al laboratorio"><canvas id="hc" aria-hidden="true"></canvas><span id="hl"></span><span class="exp">Entrar al laboratorio</span></button>
  <nav class="menu"><button class="m1" data-v="tut">Tutorial<small>Catorce temas ilustrados</small></button><button class="m2" data-v="pra">Practicar<small>Problemas al azar</small></button><button class="m3" data-v="ret">Piensa<small>Retos para razonar</small></button><button class="m4" data-v="jue">Juega<small>Balancea contra el reloj</small></button></nav>
  <p class="pie">Dr. Pedro González Beermann-Unachi</p></div>`);
  const q = () => reac(PASEO[hi][0]), ver = () => { const e = $('#hl'); if (e) e.innerHTML = `${ecu(q())}<small>${PASEO[hi][1]}</small>`; }; ver();
  limpia = escReac($('#hc'), q(), {alFin:p => { hi = (hi+1)%PASEO.length; p.pon(q()); ver(); }});
  $('#her').onclick = () => { Sonido.toca('toque'); laboratorio(); };
  const V = {tut:tutorial, pra:practica, ret:retos, jue:juego}; $$('.menu button').forEach(b => b.onclick = () => { Sonido.toca('toque'); V[b.dataset.v](); });
  $('#av').onclick = () => { Sonido.toca('toque'); avance(); }; $('#inf').onclick = () => { Sonido.toca('toque'); info(); }; $('#salir').onclick = salir;
  $('#ins').onclick = async () => { if (!instala) return; instala.prompt(); await instala.userChoice; instala = null; const b = $('#ins'); if (b) b.hidden = true; };
}
/* ---------- Laboratorio del reactivo limitante ---------- */
const LABS = ['2H2 + O2 > 2H2O','N2 + 3H2 > 2NH3','CH4 + 2O2 > CO2 + 2H2O','H2 + Cl2 > 2HCl','2CO + O2 > 2CO2'];
function laboratorio(k0){
  let k = k0 ?? 0, q = reac(LABS[k]), ini = {}, est = 0, pre = null;
  monta(cab('Laboratorio', btSon()) + `<div class="cuerpo lab"><div class="chips tiraC" id="lq">${LABS.map((e,i) => `<button data-k="${i}" aria-pressed="${i === k}">${lista(reac(e).r.map(x => fx(x[1])))}</button>`).join('')}</div><canvas class="esc" id="lc"></canvas><div class="ecs" id="le"></div><div id="ln"></div><div id="lp"></div><table class="tvm lt" id="lt"></table></div><footer class="pieb"><button class="pri" id="lr">Reaccionar</button></footer>`, inicio);
  const tab = () => { const F = [...q.r, ...q.p]; $('#lt').innerHTML = `<tr><th>mol</th>${F.map(x => `<th>${fx(x[1])}</th>`).join('')}</tr><tr><td>Inicio</td>${F.map(x => `<td>${ini[x[1]]||0}</td>`).join('')}</tr><tr><td>Cambio</td>${F.map(x => { const c = L.cuenta(x[1])-(ini[x[1]]||0); return `<td>${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(c)}</td>`; }).join('')}</tr><tr><td>En la caja</td>${F.map(x => `<td>${L.cuenta(x[1])}</td>`).join('')}</tr>`; };
  const L = new Lab($('#lc'), {q, zoom:8.6, suena:() => { Sonido.toca('reac'); vibra(15); }, alCambiar:() => tab(), alFin:() => cierraL()}); limpia = L.para;
  const pon = () => { L.M = []; L.pon(Object.fromEntries([...q.r, ...q.p].map(x => [x[1], ini[x[1]]||0]))); tab(); };
  function carga(){ est = 0; pre = null; $('#le').innerHTML = ecu(q); const [[a,A],[b,B]] = q.r; ini = {[A]:a*2+(a === 1 ? 2 : 1), [B]:b*2};
    $('#ln').innerHTML = `<div class="dosn">${[A,B].map(f => `<div class="nn"><span>${fx(f)}</span><button data-f="${f}" data-d="-1" aria-label="Quitar">−</button><b data-m="${f}">${ini[f]}</b><button data-f="${f}" data-d="1" aria-label="Agregar">+</button></div>`).join('')}</div>`;
    $$('[data-f]').forEach(z => z.onclick = () => { if (est) return; const f = z.dataset.f, n = Math.max(0, Math.min(9, ini[f]+ +z.dataset.d)); if (n === ini[f]) return; ini[f] = n; $(`[data-m="${f}"]`).textContent = n; Sonido.toca('tecla'); L.pon({...ini, ...Object.fromEntries(q.p.map(x => [x[1],0]))}); tab(); });
    $('#lp').innerHTML = `<p class="lect">Predice: ¿cuál se acabará primero?</p><div class="chips cen" id="lx">${[A,B].map(f => `<button data-k="${f}" aria-pressed="false">${fx(f)}</button>`).join('')}<button data-k="=" aria-pressed="false">Los dos</button></div>`; alChip('lx', v => { pre = v; $('#lr').disabled = false; }); $('#lr').textContent = 'Reaccionar'; $('#lr').disabled = true; pon(); }
  function cierraL(){ if (!$('#lp')) return; est = 2; tab(); const [[a,A],[b,B]] = q.r, x = ini[A]/a, y = ini[B]/b, s = f => L.cuenta(f), ok = pre === '=' ? !s(A) && !s(B) : pre === A ? x < y : y < x, n = Math.floor(Math.min(x,y)), z = !s(A) && !s(B), lim = x < y ? A : B, exc = x < y ? B : A;
    const m = !n ? `No hubo reacción: hacen falta al menos ${a} de ${fx(A)} y ${b} de ${fx(B)}.` : z ? `Se agotaron los dos. Es la proporción exacta de la ecuación: ${a} a ${b}.` : `La reacción ocurrió ${n === 1 ? 'una vez' : n+' veces'}. Limita ${fx(lim)}${s(lim) ? `, aunque queda ${s(lim)} sin pareja suficiente` : ', que se agotó'}, y ${s(exc) === 1 ? 'sobra' : 'sobran'} ${s(exc)} de ${fx(exc)}.`;
    $('#lp').innerHTML = `<div class="fb ${n ? ok ? 'b' : 'm' : 'i'}"><b class="t">${n ? ok ? 'Predicción correcta' : 'Tu predicción no se cumplió' : 'Nada que reaccionar'}</b>${m}</div>${barraVoz()}`; Sonido.toca(n ? ok ? 'bien' : 'mal' : 'volver'); if (n && ok && z){ medalla('lab'); } if (n && ok){ D.pts += 2; guarda(); } explica([{h:(n ? ok ? 'Predicción correcta. ' : 'Tu predicción no se cumplió. ' : '')+m, el:$('#lp .fb')}]); $('#lr').textContent = 'Otra mezcla'; $('#lr').disabled = false; $('#lp').scrollIntoView({block:'nearest',behavior:REDUCE?'auto':'smooth'}); }
  $('#lr').onclick = () => { if (est === 2){ Sonido.toca('toque'); Voz.para(); return carga(); } est = 1; Sonido.toca('paso'); $('#lr').disabled = true; $$('#lx button, .nn button').forEach(b => b.disabled = true); $('.cuerpo').scrollTo({top:0,behavior:REDUCE?'auto':'smooth'}); L.reacciona(); };
  alChip('lq', v => { k = +v; q = L.q = reac(LABS[k]); L.ev = []; L.fl = []; Voz.para(); carga(); }); carga();
}
/* ---------- Salir ---------- */
function salir(){
  Sonido.toca('toque');
  const h = hoja('¿Salir de la aplicación?', `<p>Tu avance queda guardado en este dispositivo.</p><div class="dosb"><button class="sec" id="no">Seguir aquí</button><button class="pri" id="si">Salir</button></div>`);
  $('#no', h).className = 'sec'; $('#no', h).style.cssText = 'background:none;color:var(--perm);border-radius:26px'; $('#si', h).style.cssText = 'background:var(--oro);color:var(--tinta);border-radius:26px';
  $('#no', h).onclick = () => cierra();
  $('#si', h).onclick = () => { Sonido.toca('adios'); guarda();
    monta(`<div class="adios"><h1 class="marca">${MARCA}</h1><p>Hasta pronto. Tu avance quedó guardado.</p><p id="cm" hidden>Ya puedes cerrar esta ventana.</p><button class="pri" style="flex:none" id="ot" hidden>Volver a entrar</button></div>`);
    setTimeout(() => { Sonido.silencio(); window.close(); setTimeout(() => { if ($('#cm')){ $('#cm').hidden = $('#ot').hidden = false; $('#ot').onclick = () => { Sonido.toca('toque'); inicio(); }; } }, 350); }, 750); };
}
/* ---------- Tutorial ---------- */
function tutorial(){
  const h = LECCIONES.filter(l => D.lec[l.id]).length;
  monta(cab('Tutorial', btSon()) + `<div class="cuerpo"><h3>De los átomos a la reacción</h3><p>${h ? `Llevas ${h} de ${LECCIONES.length} temas.` : 'Sigue el orden si es tu primera vez.'}</p><div>${LECCIONES.map((l,i) => `<button class="lec ${D.lec[l.id]?'ok':''}" data-i="${i}"><i>${D.lec[l.id]?'✓':i+1}</i><b>${l.t}</b><span>${l.d}</span></button>`).join('')}</div></div>`, inicio);
  $$('.lec').forEach(b => b.onclick = () => { Sonido.toca('toque'); leccion(+b.dataset.i, 0); });
}
function leccion(i, j){
  const L = LECCIONES[i], P = L.p[j], fin = j === L.p.length-1;
  monta(cab(L.t, btSon()) + `<div class="prog"><i style="width:${(j+1)/L.p.length*100}%"></i></div><div class="cuerpo"><h3>${P.t}</h3>${P.q ? `<p class="enun">${P.q.p}</p><div class="ops">${P.q.o.map((o,k) => `<button data-k="${k}">${o}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>` : barraVoz() + P.h}</div><footer class="pieb">${j ? '<button class="sec" id="an">Anterior</button>' : ''}<button class="pri" id="sg" ${P.q?'disabled':''}>${fin ? (LECCIONES[i+1] ? 'Siguiente tema' : 'Ir a practicar') : 'Continuar'}</button></footer>`, tutorial);
  if (P.m){ const f = P.m(vista); if (typeof f === 'function') limpia = f; }
  if (P.v) explica([{h:P.v}]);
  if (j) $('#an').onclick = () => { Sonido.toca('volver'); leccion(i, j-1); };
  $('#sg').onclick = () => { Sonido.toca('paso'); fin ? (LECCIONES[i+1] ? leccion(i+1, 0) : practica()) : leccion(i, j+1); };
  if (P.q) $$('.ops button').forEach(b => b.onclick = () => { const k = +b.dataset.k, ok = k === P.q.c;
    $$('.ops button').forEach((x,q) => { x.disabled = true; if (q === P.q.c) x.className = 'si'; else if (q === k) x.className = 'no'; });
    Sonido.toca(ok?'bien':'mal'); vibra(ok?30:[40,40,40]); $('#fb').innerHTML = `<div class="fb ${ok?'b':'m'}"><b class="t">${ok?'Correcto':'No es esa'}</b>${nb(P.q.e)}</div>${barraVoz()}`; $('#fb').scrollIntoView({block:'end',behavior:REDUCE?'auto':'smooth'}); explica([{h:(ok ? 'Correcto. ' : `No es esa. La respuesta correcta es: ${P.q.o[P.q.c]}. `) + P.q.e, el:$('#fb .fb')}]); $('#sg').disabled = false;
    if (!D.lec[L.id]){ D.lec[L.id] = 1; D.pts += 10; guarda(); medalla('lec1'); if (LECCIONES.every(l => D.lec[l.id])) medalla('lecT'); } });
}
/* ---------- Práctica ---------- */
function practica(){
  const c = D.cfg;
  monta(cab('Practicar', btSon()) + `<div class="cuerpo"><h4>¿Qué quieres practicar?</h4><div class="gr-op" id="g">${Object.keys(GRUPOS).map(k => `<button data-k="${k}" aria-pressed="${c.g===k}"><b>${GRUPOS[k].t}</b><span>${GRUPOS[k].d}</span></button>`).join('')}</div><h4>Nivel</h4><div class="gr-op" id="n">${[1,2,3].map(k => `<button data-k="${k}" aria-pressed="${c.n===k}"><b>${NIVELES[k].t}</b><span>${NIVELES[k].d}</span></button>`).join('')}</div></div><footer class="pieb"><button class="pri" id="em">Empezar ronda de 8</button></footer>`, inicio);
  const el = (id, f) => $$(`#${id} button`).forEach(b => b.onclick = () => { Sonido.toca('tecla'); $$(`#${id} button`).forEach(x => x.setAttribute('aria-pressed', x===b)); f(b.dataset.k); guarda(); });
  el('g', k => c.g = k); el('n', k => c.n = +k); $('#em').onclick = () => { Sonido.toca('toque'); ronda(new Ronda(c.g, c.n, 8, D.rec), {ok:0, pts:0, fallos:[]}); };
}
function ronda(R, T){
  if (R.i >= R.total) return resultado(R, T);
  const p = R.siguiente(); D.rec = R.rec; guarda(); const g = grupoDe(p.tipo);
  let man = '', intentos = 0, pista = false, cerrado = false, elegida = null;
  monta(cab(R.grupo === 'mixto' ? GRUPOS[g].t : NOMT[p.tipo], btSon()) + `<div class="prog"><i style="width:${(R.i-1)/R.total*100}%"></i></div><div class="cuerpo"><div class="meta"><span>Problema ${R.i} de ${R.total}</span><span>${T.pts} puntos</span></div>${p.vis ? `<div class="vis">${p.vis}</div>` : ''}<div class="prob">${p.texto}</div>${p.dato ? `<div class="dato">${p.dato}</div>` : ''}${p.st ? '<div id="tp"></div>' : ''}${p.ops ? `<div class="ops${p.cajas ? ' ocaj' : ''}" id="po">${p.ops.map((o,i) => `<button data-i="${i}">${o.t}</button>`).join('')}</div>` : ''}<div id="ps"></div><div id="fb" aria-live="polite"></div></div><div class="muelle" id="mu"></div>`, () => {
    const h = hoja('¿Dejar la ronda?', `<p>Los puntos que ya ganaste se conservan.</p><button class="pri ancho" id="dj">Dejar la ronda</button>`); $('#dj', h).onclick = () => { Sonido.toca('volver'); practica(); }; });
  const mu = $('#mu'), tira = `<div class="tira">${p.pista ? '<button id="pi">Pista</button>' : ''}${p.st && p.st.modo === 'coef' || p.cajas ? '' : '<button id="ca">Calculadora</button><button id="ma">Masas</button>'}<button id="so">Ver solución</button></div>`;
  let K = null;
  if (p.st){ K = contadores($('#tp'), p.st, () => { const b = $('#cm'); if (b) b.disabled = false; }); mu.innerHTML = tira + '<button class="pri ancho" id="cm">Comprobar</button>';
    $('#cm').onclick = () => { intentos++; const r = evaluaSt(p.st, K.v); if (r.ok) return termina(true); Sonido.toca('mal'); vibra([40,40,40]); if (intentos === 1) T.fallos.push({t:NOMT[p.tipo], m:r.m}); D.racha = 0; guarda(); $('#fb').innerHTML = `<div class="fb m"><b class="t">Todavía no</b>${nb(r.m)}</div>${barraVoz()}`; $('#fb').scrollIntoView({block:'nearest',behavior:REDUCE?'auto':'smooth'}); explica([{h:r.m, el:$('#fb .fb')}]); $('#cm').disabled = true; if (intentos >= 2) $('#so').style.background = 'var(--oro)'; }; }
  else if (p.ops){ mu.innerHTML = tira + '<button class="pri ancho" id="cm" disabled>Comprobar</button>'; $$('#po button').forEach(b => b.onclick = () => { elegida = +b.dataset.i; Sonido.toca('tecla'); $$('#po button').forEach(x => x.classList.toggle('sel', x === b)); $('#cm').disabled = false; }); $('#cm').onclick = () => { intentos++; termina(!!p.ops[elegida].ok); }; }
  else { mu.innerHTML = `<div class="resp" id="rs"><span class="v" id="rv" aria-live="polite"></span><span class="u">${p.uh || p.unidad}</span></div>${tira}<div class="tec">${(p.exp ? ['7','8','9','<','4','5','6','EXP','1','2','3','±','0','.'] : ['7','8','9','<','4','5','6','.','1','2','3','0']).map(k => `<button data-t="${k}" class="${/^\d|\.$/.test(k)?'':'f'}" ${k==='<'?'aria-label="Borrar"':k==='±'?'aria-label="Cambiar el signo del exponente"':k==='EXP'?'aria-label="Potencia de diez"':''}>${k==='<'?'⌫':k==='EXP'?'×10<sup>n</sup>':k}</button>`).join('')}${p.exp ? '<button class="ir" id="cm">Comprobar</button></div>' : '</div><button class="pri ancho" id="cm" style="margin-top:7px">Comprobar</button>'}`;
    $$('[data-t]', mu).forEach(b => b.onclick = () => tecla(b.dataset.t)); $('#cm').onclick = comprueba; if ($('#ca')) $('#ca').onclick = () => { Sonido.toca('toque'); calculadora(v => { man = p.exp || v < 1e-4 || v >= 1e9 ? v.toExponential(3).replace('e+','E').replace('e','E') : String(+v.toPrecision(6)); pinta(); }); };
    teclado = k => { const m = {Backspace:'<', ',':'.'}[k] || k; if (k === 'Enter'){ comprueba(); return true; } if (/^[\d.<]$/.test(m)){ tecla(m); return true; } if (p.exp && /^e$/i.test(k)){ tecla('EXP'); return true; } if (p.exp && k === '-'){ tecla('±'); return true; } }; }
  if ($('#pi')) $('#pi').onclick = e => { pista = true; Sonido.toca('paso'); e.currentTarget.disabled = true; $('#ps').innerHTML = `<div class="fb i"><b class="t">Pista</b>${nb(p.pista)}</div>`; $('#ps').scrollIntoView({block:'nearest',behavior:REDUCE?'auto':'smooth'}); };
  if ($('#ma')) $('#ma').onclick = () => { Sonido.toca('toque'); tablaHoja(); }; $('#so').onclick = () => { Sonido.toca('toque'); termina(false, true); };
  const pinta = () => { const v = $('#rv'); if (v) v.innerHTML = verN(man); };
  function tecla(k){ if (cerrado) return; Sonido.toca('tecla'); const [b, e] = man.split('E'), x = e !== undefined;
    if (k === '<') man = man.slice(0, /E-$/.test(man) ? -2 : -1); else if (k === 'EXP'){ if (/\d/.test(b) && !x) man += 'E'; } else if (k === '±'){ if (x) man = b+'E'+(e[0] === '-' ? e.slice(1) : '-'+e); else aviso('Primero toca la tecla de potencia de diez'); } else if (k === '.'){ if (!x && !man.includes('.')) man = (man||'0')+'.'; } else if (x){ if (e.replace('-','').length < 2) man += k; } else if (man.length < 9) man = man === '0' ? k : man+k; pinta(); }
  function comprueba(){
    const x = +man; if (!man || /E-?$/.test(man) || !(x > 0)){ const r = $('#rs'); r.classList.remove('agita'); void r.offsetWidth; r.classList.add('agita'); aviso(/E-?$/.test(man) ? 'Falta el exponente' : 'Escribe un número mayor que cero'); return; }
    intentos++; const r = evaluar(p, x); if (r.ok) return termina(true);
    Sonido.toca('mal'); vibra([40,40,40]); if (intentos === 1) T.fallos.push({t:NOMT[p.tipo], m:r.m}); D.racha = 0; guarda();
    $('#fb').innerHTML = `<div class="fb m"><b class="t">Revisa: ${verN(man)} ${p.uh || p.unidad}</b>${nb(r.m)}</div>${barraVoz()}`; $('#fb').scrollIntoView({block:'end',behavior:REDUCE?'auto':'smooth'}); explica([{h:'Revisa tu respuesta. ' + r.m, el:$('#fb .fb')}]); man = ''; pinta(); if (intentos >= 2) $('#so').style.background = 'var(--oro)';
  }
  function termina(ok, visto){
    cerrado = true; teclado = null; const primero = ok && intentos === 1, o = p.ops && elegida !== null && !visto ? p.ops[elegida] : null; D.ac[g][1]++; let pts = 0;
    if (ok){ pts = (intentos === 1 ? 10 : intentos === 2 ? 6 : 3) - (pista ? 2 : 0); if (primero){ D.ac[g][0]++; T.ok++; D.racha++; D.mejor = Math.max(D.mejor, D.racha); } T.pts += pts; D.pts += pts; Sonido.toca('bien'); vibra(35); }
    else { D.racha = 0; if (o){ Sonido.toca('mal'); vibra([40,40,40]); } if (p.ops || !intentos) T.fallos.push({t:NOMT[p.tipo], m: visto && !intentos ? 'Viste la solución sin intentarlo.' : o && o.m || p.pasos.at(-1).h}); }
    if (K) K.fija(ok ? null : p.st.sol);
    guarda(); if (D.racha >= 5) medalla('r5'); if (D.racha >= 10) medalla('r10');
    if (p.ops) $$('#po button').forEach((b,i) => { b.disabled = true; b.className = p.ops[i].ok ? 'si' : i === elegida ? 'no' : ''; });
    const R_ = p.st ? '' : p.ops ? p.ops.find(x => x.ok).t : `${p.rt || num(p.resp, 3)} ${p.uh || p.unidad}`.trim(), tit = ok ? `Correcto, +${pts} puntos` : o ? 'No es esa' : p.ops || p.st ? 'La respuesta está marcada' : 'La respuesta es ' + R_;
    $('#ps').innerHTML = ''; $('#fb').innerHTML = `<div class="fb ${ok?'b':o?'m':'i'}"><b class="t">${nb(tit)}</b>${o && !ok && o.m ? nb(o.m) : ''}</div>${barraVoz()}<h4 style="margin:16px 0 10px">${p.pasos.length > 1 ? 'Solución paso a paso' : 'Por qué'}</h4><ol class="pasos sol${p.pasos.length > 1 ? '' : ' uno'}">${p.pasos.map((s,i) => `<li style="animation-delay:${.15+i*.3}s"><b>${s.t}</b><span>${nb(s.h)}</span></li>`).join('')}</ol>`;
    mu.innerHTML = `<button class="pri ancho" id="sg">${R.i < R.total ? 'Siguiente problema' : 'Ver resultado'}</button>`; $('#sg').onclick = () => { Sonido.toca('paso'); ronda(R, T); }; $('#fb').scrollIntoView({block:p.ops || p.st ? 'nearest' : 'start',behavior:REDUCE?'auto':'smooth'}); teclado = k => k === 'Enter' && ($('#sg').click(), true); vista.focus({preventScroll:true});
    const li = $$('.sol li'); explica([{h:(ok ? 'Correcto. ' : o ? `No es esa. ${o.m || ''} ` : p.ops || p.st ? '' : `La respuesta es ${R_}. `) + (p.pasos.length > 1 ? 'Veamos la solución.' : ''), el:$('#fb .fb')}, ...p.pasos.map((s,i) => ({h:s.v, el:li[i]}))].filter(x => x.h.trim()));
  }
}
function resultado(R, T){
  if (T.ok === R.total) medalla('perf'); if (R.nivel === 3) medalla('av');
  const msj = T.ok === R.total ? 'Todo al primer intento' : T.ok >= 6 ? 'Muy buen dominio' : T.ok >= 3 ? 'Vas por buen camino' : 'Vale la pena repasar el tutorial', vis = new Set(), F = T.fallos.filter(f => !vis.has(f.m) && vis.add(f.m)).slice(0,4);
  monta(cab('Resultado de la ronda') + `<div class="cuerpo"><p class="gran">${T.ok}/${R.total}</p><h3>${msj}</h3><p>Aciertos al primer intento en ${GRUPOS[R.grupo].t.toLowerCase()}, nivel ${NIVELES[R.nivel].t.toLowerCase()}. Ganaste ${T.pts} puntos.</p>${F.length ? `<h4>En qué fijarte la próxima vez</h4>${F.map(f => `<p class="ojo"><b>${f.t}.</b> ${f.m}</p>`).join('')}` : ''}${T.ok === R.total && R.nivel < 3 ? `<p class="ojo">Ya puedes probar el nivel ${NIVELES[R.nivel+1].t.toLowerCase()}.</p>` : ''}<button class="sec ancho" id="co">Compartir resultado</button></div><footer class="pieb"><button class="sec" id="in">Inicio</button><button class="pri" id="ot">Otra ronda</button></footer>`, practica);
  Sonido.toca('logro'); if (T.ok >= 6) confeti();
  $('#in').onclick = () => { Sonido.toca('volver'); inicio(); }; $('#ot').onclick = () => { Sonido.toca('toque'); ronda(new Ronda(R.grupo, R.nivel, R.total, D.rec), {ok:0, pts:0, fallos:[]}); };
  $('#co').onclick = () => comparte(`Reacciones Químicas, ronda de práctica${D.nombre?`\nEstudiante: ${D.nombre}`:''}\nTema: ${GRUPOS[R.grupo].t}, nivel ${NIVELES[R.nivel].t.toLowerCase()}\nAciertos al primer intento: ${T.ok} de ${R.total}\nFecha: ${new Date().toLocaleString('es-PA')}`);
}
const verN = m => { const [b, e] = m.split('E'); return e === undefined ? b : `${b}\u00a0×\u00a010<sup>${e.replace('-','−')}<i class="cur"></i></sup>`; };
async function comparte(t){ Sonido.toca('toque'); try { if (navigator.share) await navigator.share({title:'Reacciones Químicas', text:t}); else { await navigator.clipboard.writeText(t); aviso('Resultado copiado. Pégalo donde quieras enviarlo.'); } } catch(e){ if (e.name !== 'AbortError') aviso('Este navegador no permitió compartir. Toma una captura de pantalla.'); } }
function tablaHoja(){ hoja('Masas atómicas', `<div class="ta">${Object.keys(ELEM).map(e => `<div><b>${e}</b><span>${am(e)}</span><small>${ELEM[e][0]}</small></div>`).join('')}</div><p style="font-size:14.5px">En u por átomo o en g/mol. Valores abreviados de la IUPAC.</p>`); }
/* Calculadora con precedencia, paréntesis y notación científica (sin eval) */
function calcula(t){
  let i = 0; const s = t.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
  const E = () => { let a = T(); while (s[i] === '+' || s[i] === '-') a = s[i++] === '+' ? a + T() : a - T(); return a; };
  const T = () => { let a = F(); for (;;){ if (s[i] === '*'){ i++; a *= F(); } else if (s[i] === '/'){ i++; a /= F(); } else if (s[i] === '('){ a *= F(); } else return a; } };
  const F = () => { if (s[i] === '-'){ i++; return -F(); } if (s[i] === '('){ i++; const a = E(); if (s[i] === ')') i++; return a; } const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(E-?\d+)?/); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const r = E(); if (i < s.length || !isFinite(r)) throw 0; return r;
}
const verC = v => { const s = String(+v.toPrecision(7)); return /e/.test(s) ? s.replace(/e\+?(-?)(\d+)/, (_, m, n) => ` × 10<sup>${m ? '−' : ''}${n}</sup>`) : s; };
let calcT = '';
function calculadora(usa){
  const h = hoja('Calculadora', `<div class="pant"><div id="ct"></div><b id="cr"></b></div><div class="tec c5">${['7','8','9','÷','<','4','5','6','×','(','1','2','3','−',')','0','.','EXP','+','C'].map(k => `<button data-c="${k}" class="${/^\d|\.$/.test(k)?'':'f'}" ${k==='<'?'aria-label="Borrar"':''}>${k==='<'?'⌫':k}</button>`).join('')}</div><p style="font-size:14.5px">Escribe la operación completa. EXP significa «por diez a la»: 6.022 EXP 23.</p><button class="pri ancho" id="us">Usar este resultado</button>`);
  let val = null; const v = () => { $('#ct').innerHTML = calcT.replace(/E/g,' EXP '); try { val = calcT ? calcula(calcT) : null; $('#cr').innerHTML = val === null ? '' : val === 0 ? '0' : verC(val); } catch(e){ val = null; $('#cr').innerHTML = ''; } $('#us').disabled = !(val > 0); };
  const t = k => { Sonido.toca('tecla'); if (k === 'C') calcT = ''; else if (k === '<') calcT = calcT.slice(0,-1); else if (k === 'EXP'){ if (/\d$/.test(calcT) && !/E-?\d*$/.test(calcT)) calcT += 'E'; } else if (k === '−' && /E$/.test(calcT)) calcT += '-'; else if (calcT.length < 60) calcT += k; v(); };
  $$('[data-c]', h).forEach(b => b.onclick = () => t(b.dataset.c)); $('#us').onclick = () => { const x = val; Sonido.toca('paso'); cierra(); usa(x); };
  teclaHoja = k => { const m = {'*':'×','/':'÷','-':'−',Backspace:'<',e:'EXP',E:'EXP',',':'.'}[k] || k; if (/^[\d.()+×÷−<]$|^EXP$/.test(m)){ t(m); return true; } if (k === 'Enter' && val > 0){ $('#us').click(); return true; } }; v();
}
/* ---------- Pensamiento crítico ---------- */
const TK = {dos:'Decide y justifica', error:'Encuentra el error', abierta:'Argumenta'};
function retos(){
  const n = RETOS.filter(r => D.retos[r.id]).length;
  monta(cab('Piensa', btSon()) + `<div class="cuerpo"><h3>Aquí no basta con recordar</h3><p>Decide, justifica y detecta errores. ${n ? `Has resuelto ${n} de ${RETOS.length}.` : ''}</p>${['dos','error','abierta'].map(k => `<h4>${TK[k]}</h4><div class="ops">${RETOS.filter(r => r.k === k).map(r => `<button data-r="${r.id}" class="${D.retos[r.id]?'sel':''}"><b>${r.t}</b>${D.retos[r.id] ? ' <span style="color:var(--perm)">✓</span>' : ''}</button>`).join('')}</div>`).join('')}</div>`, inicio);
  $$('[data-r]').forEach(b => b.onclick = () => { Sonido.toca('toque'); reto(RETOS.findIndex(r => r.id === b.dataset.r)); });
}
function reto(i){
  const r = RETOS[i], sg = RETOS[i+1];
  const logra = () => { if (!D.retos[r.id]){ D.retos[r.id] = 1; D.pts += 15; } guarda(); if (Object.keys(D.retos).length >= 10) medalla('crit'); };
  const cierre = (c, t) => { $('#fb').innerHTML = `<div class="fb ${c}"><b class="t">${t}</b>${nb(r.e)}</div>${barraVoz()}`; $('#sg').disabled = false; $('#sg').textContent = sg ? 'Siguiente reto' : 'Volver a los retos'; $('#sg').onclick = () => { Sonido.toca('paso'); sg ? reto(i+1) : retos(); }; $('#fb').scrollIntoView({block:'start',behavior:REDUCE?'auto':'smooth'}); explica([{h:t + '. ' + r.e, el:$('#fb .fb')}]); };
  const cuerpo = r.k === 'abierta' ? `<textarea class="campo" id="tx" maxlength="900" placeholder="Escribe tu razonamiento" aria-label="Tu razonamiento">${esc(D.txt[r.id]||'')}</textarea>` :
    r.k === 'error' ? `<div class="ops lin" id="o1">${r.l.map((o,k) => `<button data-k="${k}">${o}</button>`).join('')}</div>` : `<div class="ops" id="o1">${r.o.map((o,k) => `<button data-k="${k}">${o}</button>`).join('')}</div><div id="jz"></div>`;
  monta(cab(TK[r.k], btSon()) + `<div class="cuerpo"><h3>${r.t}</h3>${r.il ? `<div class="ilu">${r.il()}</div>` : ''}<p class="enun">${r.p}</p>${cuerpo}<div id="fb" aria-live="polite"></div></div><footer class="pieb"><button class="pri" id="sg" disabled>${r.k === 'abierta' ? 'Comparar mi respuesta' : r.k === 'error' ? 'Comprobar' : 'Comprobar ambas'}</button></footer>`, retos);
  let a = null, b = null; const elige = (id, f) => $$(`#${id} button`).forEach(x => x.onclick = () => { Sonido.toca('tecla'); $$(`#${id} button`).forEach(y => y.classList.toggle('sel', y === x)); f(+x.dataset.k); });
  const marca = (id, c, e) => $$(`#${id} button`).forEach((x,k) => { x.disabled = true; x.className = k === c ? 'si' : k === e ? 'no' : ''; });
  if (r.k === 'error'){ elige('o1', k => { a = k; $('#sg').disabled = false; }); $('#sg').onclick = () => { const ok = a === r.c; marca('o1', r.c, a); Sonido.toca(ok?'bien':'mal'); if (ok) logra(); cierre(ok?'b':'m', ok ? 'Lo encontraste' : 'El error está en otra línea'); }; }
  else if (r.k === 'dos'){
    elige('o1', k => { a = k; if (!$('#o2')){ $('#jz').innerHTML = `<h4 style="margin:16px 0 9px">¿Por qué?</h4><div class="ops" id="o2">${r.r.map((o,k) => `<button data-k="${k}">${nb(o)}</button>`).join('')}</div>`; $('#jz').scrollIntoView({block:'nearest',behavior:REDUCE?'auto':'smooth'}); elige('o2', q => { b = q; $('#sg').disabled = false; }); } });
    $('#sg').onclick = () => { const x = a === r.c, y = b === r.rc; marca('o1', r.c, a); marca('o2', r.rc, b); Sonido.toca(x&&y?'bien':'mal'); if (x && y) logra(); cierre(x&&y?'b':x||y?'i':'m', x && y ? 'Respuesta y razón correctas' : x ? 'Acertaste, pero por otra razón' : y ? 'La razón es buena, pero no lleva a esa respuesta' : 'Ni la respuesta ni la razón'); };
  } else {
    const tx = $('#tx'), u = () => { D.txt[r.id] = tx.value; $('#sg').disabled = tx.value.trim().length < 40; $('#fb').innerHTML = $('#sg').disabled ? '<p style="color:var(--suave)">Escribe al menos un par de oraciones para poder comparar.</p>' : ''; }; tx.oninput = u; u();
    $('#sg').onclick = () => { guarda(); Sonido.toca('paso'); tx.oninput = null; tx.readOnly = true; tx.blur();
      cierre('i', 'Una respuesta posible'); $('#fb').insertAdjacentHTML('beforeend', `<h4 style="margin-top:16px">Sé honesto: ¿qué incluiste tú?</h4><ul class="crit">${r.g.map(g => `<li><label><input type="checkbox"><span>${g}</span></label></li>`).join('')}</ul><p id="nc">Marca lo que aparece en tu texto.</p>`);
      const cs = $$('.crit input'); cs.forEach(c => c.onchange = () => { const n = cs.filter(x => x.checked).length; Sonido.toca('tecla'); $('#nc').textContent = `${n} de ${cs.length} ideas. ${n === cs.length ? 'Argumento completo.' : 'Piensa cómo agregarías lo que falta.'}`; }); logra(); };
  }
}
/* ---------- Juego: balancear contra el reloj ---------- */
function juego(){
  monta(cab('Juega', btSon()) + `<div class="cuerpo"><h3>Balancea contra el reloj</h3><p>Tienes <b>90 segundos</b>. Ajusta los coeficientes y la ecuación avanza sola cuando queda balanceada.</p><p>Cada acierto suma 5 segundos. Las ecuaciones se vuelven más difíciles. Saltar una cuesta 5 segundos.</p><p class="gran">${D.jue}</p><p>es tu mejor marca.</p></div><footer class="pieb"><button class="pri" id="em">Empezar</button></footer>`, inicio);
  $('#em').onclick = () => { Sonido.toca('logro'); partida(); };
}
function partida(){
  let n = 0, t = 90, act, fin = false, K; const falt = [], N = [1,2,3].map(k => baraja(REAC.filter(q => q.nv === k)));
  monta(cab('Juega', btSon()) + `<div class="prog"><i id="ti" style="width:100%"></i></div><div class="cuerpo jue"><div class="meta"><span id="ts"></span><span id="ns"></span></div><div id="ej"></div><p class="lect" id="je" aria-live="polite"></p></div><footer class="pieb"><button class="sec ancho" id="sa">Saltar, menos 5 segundos</button></footer>`, juego);
  const u = () => { $('#ts').textContent = `${Math.max(0,Math.ceil(t))} s`; $('#ns').textContent = `${n} ${n === 1 ? 'ecuación' : 'ecuaciones'}`; $('#ti').style.width = Math.min(100, Math.max(0,t/90*100))+'%'; };
  const nueva = () => { const k = n < 4 ? 0 : n < 8 ? 1 : 2; act = N[k].pop() || az(REAC.filter(q => q.nv === k+1)); $('#ej').innerHTML = ''; const h = document.createElement('div'); $('#ej').append(h); const st = {modo:'coef', q:act, sol:[...act.r, ...act.p].map(x => x[0])}; let ya = false, listo = false; K = contadores(h, st, v => { if (!listo || ya || fin) return; const r = evaluaSt(st, v); $('#je').textContent = /más pequeños/.test(r.m||'') ? 'Balanceada, pero usa números más pequeños.' : ''; if (r.ok){ ya = true; n++; t += 5; Sonido.toca('bien'); vibra(25); u(); setTimeout(() => { K.fija(); setTimeout(() => { if (!fin && $('#ej')) nueva(); }, 520); }, 0); } }); listo = true; };
  $('#sa').onclick = () => { if (fin) return; t -= 5; falt.push(act); Sonido.toca('volver'); u(); nueva(); };
  let ant = performance.now(); const r = setInterval(() => { const h = performance.now(); if (document.hidden || !capa.hidden){ ant = h; return; } const p = Math.ceil(t); t -= (h-ant)/1000; ant = h; u(); if (t <= 5 && Math.ceil(t) !== p && t > 0) Sonido.toca('tecla'); if (t <= 0){ fin = true; clearInterval(r); falt.push(act); acaba(); } }, 100); limpia = () => clearInterval(r);
  const acaba = () => { const rec = n > D.jue; if (rec) D.jue = n; D.pts += n*3; guarda(); if (n >= 8) medalla('jue'); const f = [...new Set(falt)].slice(-4);
    monta(cab('Tiempo') + `<div class="cuerpo"><p class="gran">${n}</p><h3>${rec && n ? 'Nueva mejor marca' : n >= 6 ? 'Muy buen ritmo' : 'La práctica da velocidad'}</h3><p>${n === 1 ? '1 ecuación balanceada' : n+' ecuaciones balanceadas'}. Tu mejor marca es ${D.jue}. Ganaste ${n*3} puntos.</p>${f.length ? `<h4>Las que quedaron pendientes</h4>${f.map(q => `<div class="ecs">${ecu(q)}</div>`).join('')}` : ''}<button class="sec ancho" id="co">Compartir resultado</button></div><footer class="pieb"><button class="sec" id="in">Inicio</button><button class="pri" id="ot">Otra vez</button></footer>`, juego);
    Sonido.toca('logro'); if (rec && n) confeti(); $('#in').onclick = () => { Sonido.toca('volver'); inicio(); }; $('#ot').onclick = () => { Sonido.toca('toque'); partida(); }; $('#co').onclick = () => comparte(`Reacciones Químicas, balanceo contrarreloj${D.nombre?`\nEstudiante: ${D.nombre}`:''}\nEcuaciones balanceadas: ${n}\nMejor marca: ${D.jue}\nFecha: ${new Date().toLocaleString('es-PA')}`); };
  nueva(); u();
}
/* ---------- Avance ---------- */
function avance(){
  const pc = ([a,b]) => b ? Math.round(a/b*100) : 0, G = Object.keys(D.ac);
  monta(cab('Mi avance', btSon()) + `<div class="cuerpo"><p class="gran">${D.pts}</p><p>puntos. Mejor racha: ${D.mejor}. Contrarreloj: ${D.jue}. Temas: ${Object.keys(D.lec).length} de ${LECCIONES.length}. Retos: ${Object.keys(D.retos).length} de ${RETOS.length}.</p><label><b>Tu nombre</b> (aparece al compartir)<input class="campo" id="nm" maxlength="60" autocomplete="off" value="${esc(D.nombre)}"></label><h4>Aciertos al primer intento</h4><div class="bar">${G.map(k => `<div><span>${GRUPOS[k].t}</span><span>${D.ac[k][1] ? `${pc(D.ac[k])} % de ${D.ac[k][1]}` : 'Sin practicar'}</span></div><i><u style="width:${pc(D.ac[k])}%"></u></i>`).join('')}</div><h4>Medallas</h4><div class="med">${Object.keys(MED).map(k => `<div class="${D.med[k]?'on':''}"><b>${MED[k][0]}</b>${D.med[k] ? 'Conseguida' : MED[k][1]}</div>`).join('')}</div><button class="sec ancho" id="co">Compartir mi avance</button><button class="ancho" style="min-height:48px;color:var(--mal);font-weight:700" id="bo">Borrar mi avance</button></div>`, inicio);
  $('#nm').onchange = e => { D.nombre = e.target.value.trim(); guarda(); };
  $('#co').onclick = () => { D.nombre = $('#nm').value.trim(); guarda(); comparte(`Reacciones Químicas, avance${D.nombre?`\nEstudiante: ${D.nombre}`:''}\nPuntos: ${D.pts}\nTemas: ${Object.keys(D.lec).length} de ${LECCIONES.length}\nRetos de pensamiento crítico: ${Object.keys(D.retos).length} de ${RETOS.length}\n${G.map(k => `${GRUPOS[k].t}: ${D.ac[k][1] ? `${pc(D.ac[k])} % al primer intento (${D.ac[k][1]} problemas)` : 'sin practicar'}`).join('\n')}\nFecha: ${new Date().toLocaleString('es-PA')}`); };
  $('#bo').onclick = () => { const h = hoja('¿Borrar todo tu avance?', `<p>Se pierden puntos, medallas, temas y textos escritos. No se puede deshacer.</p><button class="pri ancho" id="bs">Borrar mi avance</button>`); $('#bs', h).onclick = () => { const son = D.son; D = VACIO(); D.son = son; guarda(); Sonido.toca('volver'); avance(); aviso('Avance borrado'); }; };
}
function info(){
  const doi = d => `<a href="https://doi.org/${d}" target="_blank" rel="noopener">doi.org/${d}</a>`;
  monta(cab('Créditos y referencias') + `<div class="cuerpo"><h3>Reacciones Químicas: Estequiometría</h3><p><b>Autor:</b> Dr. Pedro González Beermann<br>Universidad Autónoma de Chiriquí, Panamá, 2026<br>Versión 1.0.0</p><h4>Sobre los datos</h4><p>Masas atómicas abreviadas de la IUPAC. Las respuestas aceptan una diferencia del 2 %, salvo en los promedios, que piden más precisión. Los problemas se generan al azar con datos propios. Las animaciones no están a escala, y en el espectrómetro la separación de los isótopos está exagerada.</p><h4>Referencias</h4><ul class="refs">
  <li>Prohaska, T., Irrgeher, J., Benefield, J. y otros (2022). Standard atomic weights of the elements 2021 (IUPAC Technical Report). <i>Pure and Applied Chemistry, 94</i>(5), 573–600. ${doi('10.1515/pac-2019-0603')}</li>
  <li>Meija, J., Coplen, T. B., Berglund, M. y otros (2016). Isotopic compositions of the elements 2013 (IUPAC Technical Report). <i>Pure and Applied Chemistry, 88</i>(3), 293–306. ${doi('10.1515/pac-2015-0503')}</li>
  <li>Marquardt, R., Meija, J., Mester, Z. y otros (2018). Definition of the mole (IUPAC Recommendation 2017). <i>Pure and Applied Chemistry, 90</i>(1), 175–180. ${doi('10.1515/pac-2017-0106')}</li>
  <li>Nurrenbern, S. C. y Pickering, M. (1987). Concept learning versus problem solving: Is there a difference? <i>Journal of Chemical Education, 64</i>(6), 508–510. ${doi('10.1021/ed064p508')}</li>
  <li>Johnstone, A. H. (1991). Why is science difficult to learn? Things are seldom what they seem. <i>Journal of Computer Assisted Learning, 7</i>(2), 75–83. ${doi('10.1111/j.1365-2729.1991.tb00230.x')}</li>
  <li>Furió, C., Azcona, R. y Guisasola, J. (2002). The learning and teaching of the concepts «amount of substance» and «mole»: a review of the literature. <i>Chemistry Education Research and Practice, 3</i>(3), 277–292. ${doi('10.1039/B2RP90023H')}</li></ul><p style="font-size:14.5px">Tipografía Bricolage Grotesque, licencia SIL OFL 1.1. Voz sintética generada con Piper, modelo es_MX-claude-high, licencia Apache 2.0; sin conexión se usa la voz del dispositivo. Tu avance queda en este dispositivo. Para crear el audio solo se envía al servidor el texto de la explicación.</p></div>`, inicio);
}
/* ---------- Presentación: hidrógeno y oxígeno forman agua ---------- */
function presentacion(){
  const sp = $('#splash'), q = reac('2H2 + O2 > 2H2O'), L = new Lab($('#spc'), {q, caja:false, zoom:8.2, vel:1.25}); L.by = 13; L.pon({H2:10,O2:5,H2O:0}); setTimeout(() => L.reacciona(), REDUCE ? 0 : 900);
  let ya = false; const sale = g => { if (ya) return; ya = true; if (g === true) Sonido.toca('inicio'); sp.classList.add('fuera'); setTimeout(() => { L.para(); sp.remove(); }, 480); };
  sp.onclick = () => sale(true); setTimeout(sale, 4600);
}
document.addEventListener('visibilitychange', () => { if (document.hidden){ Voz.para(); Sonido.silencio(); } });
document.body.insertAdjacentHTML('afterbegin', GRADS());
inicio(); presentacion();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
