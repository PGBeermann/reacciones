/* Reacciones Químicas · Piezas compartidas: contadores para balancear, balanza, barras y chips. */
'use strict';
const chips = (id, L, s) => `<div class="chips" id="${id}">${L.map(([k,t]) => `<button data-k="${k}" aria-pressed="${k === s}">${t}</button>`).join('')}</div>`;
const alChip = (id, f) => $$(`#${id} button`).forEach(b => b.onclick = () => { Sonido.toca('tecla'); $$(`#${id} button`).forEach(x => x.setAttribute('aria-pressed', x === b)); f(b.dataset.k); });
const desl = (id, t, a, b, v, s = 1) => `<label class="desl"><span><em>${t}</em><output id="${id}o"></output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`;
/* Balanza digital */
function balanza(cont, lect, id = 'bal', alto = 168){
  const y = alto-60; return `<svg class="balanza" viewBox="0 0 280 ${alto}" role="img" aria-label="Balanza"><g id="${id}c">${cont}</g><ellipse cx="140" cy="${y+3}" rx="94" ry="9" fill="#8E98B5"/><ellipse cx="140" cy="${y}" rx="94" ry="9" fill="#DDE3F1"/><rect x="126" y="${y+9}" width="28" height="11" fill="#8E98B5"/><path d="M46 ${y+18}h188l14 34a6 6 0 0 1-6 8H38a6 6 0 0 1-6-8z" fill="#2A2E5E"/><rect x="70" y="${y+25}" width="140" height="28" rx="5" fill="#0F1230"/><text id="${id}l" x="140" y="${y+45}" text-anchor="middle" class="lcd">${lect}</text></svg>`;
}
const bolaS = (e, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${e})"/>`;
/* Barra apilada de composición */
const COLE = {H:'#9FB0D6',O:'#E4202C',N:'#2B57E8',C:'#414654',Ca:'#1FA35B',Na:'#8E5BE8',Cl:'#2FAE4B',S:'#EDB90F',K:'#8E3FD0',P:'#E87A10',Fe:'#B4532A',Al:'#7D8AA6'};
const barraC = f => { const c = composicion(f); return `<div class="bcomp">${Object.keys(c).map(e => { const p = c[e]*ELEM[e][1]/masaMolar(f)*100; return `<div style="flex:${p.toFixed(2)};background:${COLE[e]||'#2A2E5E'}"></div>`; }).join('')}</div><div class="bley">${Object.keys(c).map(e => `<span><i style="background:${COLE[e]||'#2A2E5E'}"></i>${ELEM[e][0]} <b>${num(c[e]*ELEM[e][1]/masaMolar(f)*100)} %</b></span>`).join('')}</div>`; };
/* Contadores. st.modo 'coef': coeficientes de una ecuación, con recuento de átomos · 'sub': subíndices de una fórmula */
function contadores(host, st, al = () => {}){
  const coef = st.modo === 'coef', L = coef ? [...st.q.r, ...st.q.p].map(x => fx(x[1])) : st.el, v = L.map(() => 1), nr = coef ? st.q.r.length : 0; let quieto = false;
  const cel = (t, i) => `<div class="ct"><span class="cf0">${t}</span><div class="cn"><button data-i="${i}" data-d="-1" aria-label="Menos">−</button><b data-n="${i}">1</b><button data-i="${i}" data-d="1" aria-label="Más">+</button></div></div>`;
  host.innerHTML = coef ? `<div class="cts">${L.slice(0,nr).map(cel).join('<i class="mas">+</i>')}</div><div class="baja">${FLE}</div><div class="cts">${L.slice(nr).map((t,i) => cel(t,i+nr)).join('<i class="mas">+</i>')}</div><div class="cta"></div>` : `<div class="cts sub${L.length === 4 ? ' s4' : L.length === 2 ? ' s2' : ''}">${L.map(cel).join('')}</div><div class="cfm"></div>`;
  const u = () => { $$('[data-n]', host).forEach(b => b.textContent = v[+b.dataset.n]);
    if (coef){ const a = cuentaLado(st.q.r, v), b = cuentaLado(st.q.p, v.slice(nr)); $('.cta', host).innerHTML = Object.keys(a).map(e => `<span class="${a[e] === b[e] ? 'ig' : ''}"><b>${e}</b>${a[e]} ${a[e] === b[e] ? '=' : a[e] > b[e] ? '&gt;' : '&lt;'} ${b[e]}</span>`).join(''); }
    else $('.cfm', host).innerHTML = L.map((e,i) => e+(v[i] > 1 ? `<sub>${v[i]}</sub>` : '')).join('');
    al(v); };
  let rep; const fin = () => { clearTimeout(rep); clearInterval(rep); };
  const mv = b => { if (quieto || !b.isConnected) return fin(); const i = +b.dataset.i, n = Math.max(1, Math.min(30, v[i]+ +b.dataset.d)); if (n === v[i]) return; v[i] = n; Sonido.toca('tecla'); u(); };
  $$('[data-d]', host).forEach(b => { b.onpointerdown = () => { mv(b); fin(); rep = setTimeout(() => { rep = setInterval(() => mv(b), 110); }, 420); }; b.onpointerup = b.onpointerleave = b.onpointercancel = fin; b.onclick = e => { if (e.detail === 0) mv(b); }; });
  u(); return {v, fija(x){ quieto = true; if (x) x.forEach((n,i) => v[i] = n); u(); host.classList.add('fijo'); }};
}
