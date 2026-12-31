/* Reacciones Químicas · Motor de animación en canvas: esferas sombreadas, perspectiva, reacciones, espectrómetro y laboratorio. */
'use strict';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CPK = {H:['#F2F5FB',.36],O:['#E4202C',.56],N:['#2B57E8',.58],C:['#414654',.6],Cl:['#2FAE4B',.76],S:['#EDB90F',.74],Ne:['#FF6B3D',.6],Na:['#8E5BE8',.8],Cu:['#D9793F',.75],Pb:['#7B8494',.85],I:['#7A2FB0',.85],A:['#2F6BFF',.7],B:['#E4202C',.7],D:['#8E3FD0',.7],G:['#1FA35B',.7]};
const mez = (h, k) => { const n = parseInt(h.slice(1),16); return `rgb(${[n>>16,n>>8&255,n&255].map(v => Math.round(k < 0 ? v*(1+k) : v+(255-v)*k)).join(',')})`; };
/* Degradados para las esferas de los dibujos SVG */
const GRADS = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries({H:'H',O:'O',N:'N',C:'C',Cl:'Cl',S:'S',A:'A',B:'B',C_:'G',D:'D'}).map(([k,c]) => { const h = CPK[c][0], id = k === 'C_' ? 'gVerde' : 'g'+k; return `<radialGradient id="${id}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="${mez(h,.8)}"/><stop offset=".3" stop-color="${mez(h,.2)}"/><stop offset=".7" stop-color="${h}"/><stop offset="1" stop-color="${mez(h,-.5)}"/></radialGradient>`; }).join('')}</defs></svg>`;

const _spr = new Map();
function esfera(el, r){                      // imagen de una esfera, guardada para reutilizarla
  const R = Math.max(3, Math.round(r)), k = el+R; if (_spr.has(k)) return _spr.get(k);
  const c = document.createElement('canvas'), s = c.width = c.height = R*2+4, x = c.getContext('2d'), m = s/2, col = (CPK[el]||['#9AA3B2'])[0];
  let g = x.createRadialGradient(m-R*.34, m-R*.42, R*.05, m, m, R*1.04);
  g.addColorStop(0, mez(col,.78)); g.addColorStop(.22, mez(col,.3)); g.addColorStop(.58, col); g.addColorStop(.86, mez(col,-.42)); g.addColorStop(1, mez(col,-.62));
  x.fillStyle = g; x.beginPath(); x.arc(m,m,R,0,6.2832); x.fill();
  x.save(); x.clip(); g = x.createRadialGradient(m-R*.25, m-R*.3, R*.72, m, m, R*1.12); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.72,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(255,255,255,.34)'); x.fillStyle = g; x.fillRect(0,0,s,s);
  g = x.createRadialGradient(m-R*.36, m-R*.46, 0, m-R*.36, m-R*.46, R*.34); g.addColorStop(0,'rgba(255,255,255,.95)'); g.addColorStop(.35,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,s,s); x.restore();
  if (_spr.size > 500) _spr.clear(); _spr.set(k, c); return c;
}
/* Geometría aproximada en ångströms: átomos y enlaces */
const G3 = {
  H2:[[['H',-.42,0,0],['H',.42,0,0]],[[0,1,1]]], O2:[[['O',-.66,0,0],['O',.66,0,0]],[[0,1,2]]], N2:[[['N',-.62,0,0],['N',.62,0,0]],[[0,1,3]]], Cl2:[[['Cl',-.95,0,0],['Cl',.95,0,0]],[[0,1,1]]],
  H2O:[[['O',0,-.15,0],['H',-.82,.48,0],['H',.82,.48,0]],[[0,1,1],[0,2,1]]], CO2:[[['C',0,0,0],['O',-1.25,0,0],['O',1.25,0,0]],[[0,1,2],[0,2,2]]], CO:[[['C',-.62,0,0],['O',.62,0,0]],[[0,1,3]]], HCl:[[['Cl',-.25,0,0],['H',1.05,0,0]],[[0,1,1]]],
  CH4:[[['C',0,0,0],['H',.66,.66,.66],['H',-.66,-.66,.66],['H',-.66,.66,-.66],['H',.66,-.66,-.66]],[[0,1,1],[0,2,1],[0,3,1],[0,4,1]]], NH3:[[['N',0,-.18,0],['H',.95,.25,0],['H',-.47,.25,.82],['H',-.47,.25,-.82]],[[0,1,1],[0,2,1],[0,3,1]]],
  SO2:[[['S',0,-.25,0],['O',-1.25,.5,0],['O',1.25,.5,0]],[[0,1,2],[0,2,2]]], SO3:[[['S',0,0,0],['O',0,-1.42,0],['O',-1.23,.71,0],['O',1.23,.71,0]],[[0,1,2],[0,2,2],[0,3,2]]],
  C2H5OH:[[['C',-1.28,.24,0],['C',0,-.52,0],['O',1.18,.3,0],['H',1.95,-.25,0],['H',-2.14,-.42,0],['H',-1.32,.88,.88],['H',-1.32,.88,-.88],['H',.05,-1.16,.88],['H',.05,-1.16,-.88]],[[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1],[0,6,1],[1,7,1],[1,8,1]]],
  C3H8:[[['C',-1.28,.35,0],['C',0,-.5,0],['C',1.28,.35,0],['H',-2.14,-.32,0],['H',-1.32,1,.88],['H',-1.32,1,-.88],['H',2.14,-.32,0],['H',1.32,1,.88],['H',1.32,1,-.88],['H',0,-1.14,.88],['H',0,-1.14,-.88]],[[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1],[2,6,1],[2,7,1],[2,8,1],[1,9,1],[1,10,1]]],
  Ne:[[['Ne',0,0,0]],[]]
};
const giro = ([x,y,z], a, b) => { const c = Math.cos(a), s = Math.sin(a), X = x*c+z*s, Z = -x*s+z*c, d = Math.cos(b), e = Math.sin(b); return [X, y*d-Z*e, y*e+Z*d]; };
const suave = k => k <= 0 ? 0 : k >= 1 ? 1 : k*k*(3-2*k);
/* Bucle de dibujo que se detiene solo cuando el canvas sale de la pantalla */
function bucle(cv, f){
  let vivo = true, ant = 0, t = 0; const L = h => { if (!vivo || !cv.isConnected) return; const dt = Math.min(.05, ant ? (h-ant)/1000 : .016); ant = h; t += dt;
    const d = Math.min(2, devicePixelRatio||1), W = cv.clientWidth, H = cv.clientHeight; if (W){ if (cv.width !== Math.round(W*d) || cv.height !== Math.round(H*d)){ cv.width = Math.round(W*d); cv.height = Math.round(H*d); } const c = cv.getContext('2d'); c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,W,H); f(c, W, H, t, dt, d); } requestAnimationFrame(L); };
  requestAnimationFrame(L); return () => { vivo = false; };
}
/* Dibuja átomos y enlaces ordenados por profundidad. at: [{e,p:[x,y,z],a}] · en: [{i,j,o,a}] */
function pinta(c, d, at, en, esc, cx, cy, F = 16){
  const q = at.map(a => { const k = F/(F-a.p[2]); return {x:cx+a.p[0]*esc*k, y:cy+a.p[1]*esc*k, z:a.p[2], r:(CPK[a.e]||['',.7])[1]*esc*k, e:a.e, a:a.a ?? 1}; }), L = [];
  for (const b of en){ if (b.a <= .02) continue; const A = q[b.i], B = q[b.j]; L.push([Math.min(A.z,B.z)-.01, () => { const dx = B.x-A.x, dy = B.y-A.y, l = Math.hypot(dx,dy)||1, nx = -dy/l, ny = dx/l, w = esc*(b.o > 1 ? .13 : .2), n = b.o; for (let k = 0; k < n; k++){ const s = (k-(n-1)/2)*esc*.27; for (const [col,g] of [['#5D6474',1],['#A9B1C0',.62],['#F3F5FA',.22]]){ c.globalAlpha = b.a; c.strokeStyle = col; c.lineWidth = w*g; c.lineCap = 'round'; const o = g < 1 ? -w*.14 : 0; c.beginPath(); c.moveTo(A.x+nx*(s+o),A.y+ny*(s+o)); c.lineTo(B.x+nx*(s+o),B.y+ny*(s+o)); c.stroke(); } } }]); }
  for (const a of q) L.push([a.z, () => { const im = esfera(a.e, a.r*d); c.globalAlpha = a.a; c.drawImage(im, a.x-a.r-2/d, a.y-a.r-2/d, a.r*2+4/d, a.r*2+4/d); }]);
  L.sort((x,y) => x[0]-y[0]).forEach(x => x[1]()); c.globalAlpha = 1;
}
const sombra = (c, x, y, r, a = .16) => { const g = c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(20,22,50,${a})`); g.addColorStop(1,'rgba(20,22,50,0)'); c.save(); c.translate(0,y); c.scale(1,.26); c.translate(0,-y); c.fillStyle = g; c.fillRect(x-r,y-r,r*2,r*2); c.restore(); };
const brillo = (c, x, y, r, a, col = '255,214,64') => { if (a <= 0) return; const g = c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(255,255,255,${a})`); g.addColorStop(.3,`rgba(${col},${a*.75})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle = g; c.fillRect(x-r,y-r,r*2,r*2); };

/* Molécula que gira y se puede mover con el dedo */
function escMol(cv, f0){
  let f = f0, a = .4, b = .25, va = .6, tk = null; const m = e => { if (!tk) return; a += (e.clientX-tk[0])*.012; b += (e.clientY-tk[1])*.012; tk = [e.clientX,e.clientY]; }; cv.style.touchAction = 'pan-y';
  cv.onpointerdown = e => { tk = [e.clientX,e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = m; cv.onpointerup = cv.onpointercancel = () => { tk = null; };
  const p = bucle(cv, (c,W,H,t,dt,d) => { if (!tk && !REDUCE) a += va*dt; const [A,E] = G3[f], ext = Math.max(...A.map(x => Math.hypot(x[1],x[2],x[3])+CPK[x[0]][1])), esc = Math.min(W,H)*.42/ext; sombra(c,W/2,H*.93,esc*ext*.9); pinta(c,d,A.map(x => ({e:x[0], p:giro(x.slice(1),a,b)})),E.map(([i,j,o]) => ({i,j,o,a:1})),esc,W/2,H*.48); });
  p.cambia = g => { f = g; }; return p;
}

/* Reacción: cada átomo de los reactivos viaja hasta su lugar en los productos */
const SITIO = {1:[[0,0,0]],2:[[-1,-.1,.2],[1,.1,-.2]],3:[[-1.05,-.45,.3],[1.05,-.4,0],[0,.62,-.3]],4:[[-1.1,-.55,.3],[1.1,-.5,0],[-1,.6,-.2],[1.05,.58,.2]]};
function escReac(cv, q, {auto = true, suena = () => {}, alFin = () => {}, k = 1} = {}){
  const arma = L => { const m = L.flatMap(([n,f]) => Array(n).fill(f)); return m.map((f,i) => ({f, s:SITIO[m.length][i], a0:i*1.9+.3, b0:i*1.1, w:(i%2 ? -1 : 1)*(.5+i*.12)})); }; let R, P, atR, enR, enP, dst, T, mar, chis;
  const pos = (m, at, t, c) => { const [x,y,z] = giro(at.slice(1), m.a0+t*m.w, m.b0+Math.sin(t*.7+m.b0)*.35); return [m.s[0]*c*3.1+x, m.s[1]*c*2.7+y+Math.sin(t*1.1+m.a0)*.12, m.s[2]*2*c+z]; };
  function pon(nq){ q = nq; R = arma(q.r); P = arma(q.p); atR = R.flatMap(m => G3[m.f][0].map(a => [m,a])); const atP = P.flatMap(m => G3[m.f][0].map(a => [m,a])); let o = 0; enR = R.flatMap(m => { const b = G3[m.f][1].map(([i,j,n]) => ({i:i+o,j:j+o,o:n})); o += G3[m.f][0].length; return b; }); o = 0; const eP = P.flatMap(m => { const b = G3[m.f][1].map(([i,j,n]) => [i+o,j+o,n]); o += G3[m.f][0].length; return b; });
    const lib = atR.map((x,i) => ({i, e:x[1][0], p:pos(x[0],x[1],3.6,.4)})), as = atP.map(([m,a]) => { const w = pos(m,a,3.6,.4); let best = -1, bd = 1e9; lib.forEach((l,k) => { if (l.e !== a[0]) return; const D = Math.hypot(l.p[0]-w[0],l.p[1]-w[1],l.p[2]-w[2]); if (D < bd){ bd = D; best = k; } }); return lib.splice(best,1)[0].i; });
    dst = []; as.forEach((i,k) => dst[i] = atP[k]); enP = eP.map(([i,j,n]) => ({i:as[i],j:as[j],o:n})); T = 0; mar = false; chis = []; }
  pon(q); let ok = auto;
  const p = bucle(cv, (c,W,H,t,dt,d) => {
    if (ok || T < 2.2) T += dt; const cx = W/2, cy = H*.5, nm = Math.max(R.length,P.length), esc = Math.min(W/(nm > 1 ? 9.6 : 7), H/(nm > 2 ? 6 : 5))*k, s = suave((T-3.3)/1.3), cc = 1-.62*suave((T-2.2)/1.1)+.62*suave((T-4.3)/1.1), al = auto ? Math.min(1, T/.4, Math.max(0,(9.2-T)/.4)) : 1;
    if (T > 3.35 && !mar){ mar = true; suena(); for (let i = 0; i < 26; i++){ const a = Math.random()*6.283, v = 40+Math.random()*130; chis.push([cx,cy,Math.cos(a)*v,Math.sin(a)*v,.5+Math.random()*.5]); } }
    const g = T > 3 && T < 4.8 ? Math.sin(suave((T-3)/1.8)*Math.PI) : 0; brillo(c,cx,cy,Math.min(W,H)*.52,g*.85);
    const at = atR.map(([m,a],i) => { const A = pos(m,a,T,cc), [n,b] = dst[i], B = pos(n,b,T,cc), u = Math.sin(s*Math.PI)*.5; return {e:a[0], a:al, p:[A[0]+(B[0]-A[0])*s, A[1]+(B[1]-A[1])*s-u, A[2]+(B[2]-A[2])*s+u]}; });
    for (const L of [s < .5 ? R : P]) for (const m of L) sombra(c, cx+m.s[0]*cc*3.1*esc, H*.95, esc*1.7, .12*al);
    pinta(c,d,at,[...enR.map(b => ({...b, a:Math.max(0,1-s*2.6)*al})), ...enP.map(b => ({...b, a:Math.max(0,(s-.62)/.38)*al}))],esc,cx,cy);
    chis = chis.filter(z => (z[4] -= dt) > 0); for (const z of chis){ z[0] += z[2]*dt; z[1] += z[3]*dt; z[2] *= .96; z[3] *= .96; c.fillStyle = `rgba(255,190,30,${Math.min(1,z[4]*2)})`; c.beginPath(); c.arc(z[0],z[1],1+z[4]*2.4,0,6.283); c.fill(); }
    if (T > 9.2 && auto) alFin(p); else if (!auto && T > 5.6 && ok !== 2){ ok = 2; alFin(p); }
  });
  p.pon = pon; p.reacciona = () => { if (T > 5) pon(q); T = Math.max(T,2.2); ok = true; }; p.lista = () => { pon(q); ok = false; }; return p;
}

/* Espectrómetro de masas */
function escEsp(cv, iso0, {suena = () => {}} = {}){
  let iso, I = [], n, sig, cu; const COL = ['#E4202C','#2B57E8','#1FA35B','#8E3FD0','#E87A10'];
  const p = bucle(cv, (c,W,H,t,dt,d) => {
    const y0 = 50, xm = W*.40, yd = H*.66, base = H-20, rm = W*.15, rM = Math.min(W*.54, yd-y0+8), m0 = Math.min(...iso.map(x => x[0])), m1 = Math.max(...iso.map(x => x[0])), ra = m => rm+22+(rM-rm-44)*(iso.length < 2 ? .5 : (Math.sqrt(m)-Math.sqrt(m0))/(Math.sqrt(m1)-Math.sqrt(m0)));
    // cámara de vacío
    c.lineJoin = 'round'; c.fillStyle = '#E3E8F4'; c.strokeStyle = '#8E98B5'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(12,y0-15); c.lineTo(xm,y0-15); c.arc(xm,y0+rM-15,rM,-Math.PI/2,0); c.lineTo(xm+rM,yd); c.lineTo(xm+rm,yd); c.lineTo(xm+rm,y0+rm+15); c.arc(xm,y0+rm+15,rm,0,-Math.PI/2,true); c.lineTo(12,y0+15); c.closePath(); c.fill(); c.stroke();
    // imán
    c.save(); c.beginPath(); c.moveTo(xm,y0-24); c.arc(xm,y0+rM-15,rM+9,-Math.PI/2,-.12); c.lineTo(xm+rm-8,y0+rM*.55); c.arc(xm,y0+rm+15,rm-8,-.1,-Math.PI/2,true); c.closePath(); const g = c.createLinearGradient(xm,y0,W,y0+rM); g.addColorStop(0,'rgba(43,87,232,.30)'); g.addColorStop(1,'rgba(43,87,232,.12)'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(43,87,232,.55)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    c.font = '700 12.5px "Bricolage Grotesque",sans-serif'; c.fillStyle = '#1D3AA8'; c.textAlign = 'center'; c.fillText('imán', xm+W*.075, y0+rm+W*.085);
    // haz de electrones y placas
    const xe = W*.13; c.fillStyle = '#565F7A'; c.fillRect(xe-9,y0-30,18,10); c.fillRect(xe-9,y0+20,18,10); const hz = c.createLinearGradient(xe-6,0,xe+6,0); hz.addColorStop(0,'rgba(255,170,0,0)'); hz.addColorStop(.5,`rgba(255,170,0,${.65+.25*Math.sin(t*20)})`); hz.addColorStop(1,'rgba(255,170,0,0)'); c.fillStyle = hz; c.fillRect(xe-7,y0-20,14,40);
    for (const [k,s] of [[.21,'+'],[.29,'−']]){ c.fillStyle = s === '+' ? '#E4202C' : '#2B57E8'; c.fillRect(W*k-2.5,y0-14,5,10); c.fillRect(W*k-2.5,y0+4,5,10); c.fillStyle = '#1B1F3B'; c.fillText(s, W*k, y0-19); }
    c.fillStyle = '#1B1F3B'; c.fillText('electrones', Math.max(36,xe), y0+45); c.fillText('placas', W*.25, y0+30);
    c.fillStyle = '#565F7A'; c.fillRect(xm+rm-2,yd,rM-rm+4,6); c.textAlign = 'right'; c.fillStyle = '#1B1F3B'; c.fillText('detector', xm+rm-8, yd+7);
    // iones
    sig -= dt; if (sig <= 0){ sig = .11; let r = Math.random()*iso.reduce((a,x) => a+x[1],0), k = 0; while (k < iso.length-1 && (r -= iso[k][1]) > 0) k++; I.push({k, s:0, j:(Math.random()-.5)*7}); }
    for (const z of I){ const r = ra(iso[z.k][0]), l1 = xm-14, l2 = r*Math.PI/2, v = z.s < W*.21-14 ? 80 : 190, ant = z.s; z.s += v*dt*(W/340); const w = s => s < l1 ? [14+s, y0+z.j] : s < l1+l2 ? [xm+Math.sin((s-l1)/r)*(r-z.j*.4), y0+r-Math.cos((s-l1)/r)*(r-z.j)] : [xm+r-z.j*.4, y0+r+(s-l1-l2)]; const [x,y] = w(z.s); z.y = y; const ion = 14+z.s > xe;
      if (ion){ const [u,q] = w(Math.max(0,z.s-16)); c.strokeStyle = COL[z.k]; c.globalAlpha = .35; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(u,q); c.lineTo(x,y); c.stroke(); c.globalAlpha = 1; } const R = 4.4; c.fillStyle = ion ? COL[z.k] : '#8E98B5'; c.beginPath(); c.arc(x,y,R,0,6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x-1.4,y-1.5,1.3,0,6.283); c.fill();
      if (y >= yd-2){ z.f = 1; n++; if (n%6 === 0) suena(); } }
    I = I.filter(z => !z.f); const av = Math.min(1, n/70), mx = Math.max(...iso.map(x => x[1])), hB = base-yd-26;
    c.strokeStyle = '#1B1F3B'; c.lineWidth = 2; c.beginPath(); c.moveTo(W*.42,base); c.lineTo(W-6,base); c.stroke(); c.textAlign = 'center';
    iso.forEach(([m,a],k) => { const x = xm+ra(m), h = Math.max(n ? 1.5 : 0, a/mx*hB*av); c.fillStyle = COL[k]; c.fillRect(x-6,base-h,12,h); c.fillStyle = '#1B1F3B'; c.font = '800 13px "Bricolage Grotesque",sans-serif'; c.fillText(m, x, base+15); if (av > .25) c.fillText(a.toFixed(a < 1 ? 2 : 0)+' %', x, base-h-5); });
    c.textAlign = 'left'; c.font = '700 13px "Bricolage Grotesque",sans-serif'; c.fillText('Espectro', 12, base-hB*.62); c.font = '500 12.5px "Bricolage Grotesque",sans-serif'; c.fillText('masa entre carga', 12, base-hB*.62+17);
  });
  p.pon = x => { iso = x.map(([m,a]) => [Math.round(m),a]); I = []; n = REDUCE ? 70 : 0; sig = 0; }; p.pon(iso0); return p;
}

/* Análisis por combustión: horno y dos trampas */
function escComb(cv, {co2 = 3.41, h2o = 1.396, alFin = () => {}} = {}){
  let V = [], Fl = [], s1 = 0, nA = 0, nC = 0, fin = false; const TOT = 26, TX = '#1B1F3B';
  const p = bucle(cv, (c,W,H,t,dt,d) => {
    const y = H*.40, xh = W*.24, xA = W*.56, xB = W*.84, r = 15, F = (s,w) => c.font = `${w||700} ${s}px "Bricolage Grotesque",sans-serif`;
    c.fillStyle = 'rgba(180,196,228,.35)'; c.strokeStyle = '#8E98B5'; c.lineWidth = 2; c.beginPath(); c.roundRect(8,y-r,W-16,r*2,r); c.fill(); c.stroke();
    // trampas
    for (const [x,col,q,to] of [[xA,'#2F6BFF',nA,'H₂O'],[xB,'#1FA35B',nC,'CO₂']]){ c.fillStyle = 'rgba(255,255,255,.85)'; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x-26,y-30,52,60,9); c.fill(); c.stroke(); c.save(); c.clip(); for (let i = 0; i < 80; i++){ const u = Math.abs(Math.sin(i*12.9898)*43758.5)%1*52, v = Math.abs(Math.sin(i*78.233)*12543.1)%1*60; c.globalAlpha = i/80 < q/TOT ? .95 : .22; c.fillStyle = col; c.beginPath(); c.arc(x-26+u,y-30+v,3.6,0,6.283); c.fill(); } c.restore(); c.globalAlpha = 1; }
    // muestra y llama
    c.fillStyle = '#565F7A'; c.beginPath(); c.moveTo(xh-20,y+1); c.lineTo(xh+20,y+1); c.lineTo(xh+13,y+11); c.lineTo(xh-13,y+11); c.closePath(); c.fill(); const qd = Math.max(0,1-(nA+nC)/(TOT*2)); c.fillStyle = '#FFF3C4'; c.beginPath(); c.ellipse(xh,y+1,14*Math.sqrt(qd),7*qd,0,Math.PI,0); c.fill();
    c.fillStyle = '#565F7A'; c.fillRect(xh-6,H*.76,12,H*.1); c.fillRect(xh-20,H*.86,40,7);
    if (!fin){ const yb = H*.765, fl = (w, h, col, f) => { const v = Math.sin(t*f)*3+Math.sin(t*f*1.7+1)*2, k = h*(1+.09*Math.sin(t*f*1.3)); const g = c.createLinearGradient(0,yb,0,yb-k); col.forEach((x,i) => g.addColorStop(i/(col.length-1), x)); c.fillStyle = g; c.beginPath(); c.moveTo(xh-w*.42,yb); c.bezierCurveTo(xh-w*1.25,yb-k*.38, xh-w*.35+v,yb-k*.62, xh+v*1.4,yb-k); c.bezierCurveTo(xh+w*.35+v,yb-k*.62, xh+w*1.25,yb-k*.38, xh+w*.42,yb); c.closePath(); c.fill(); }, al = yb-y-13; brillo(c,xh,yb-al*.55,al*.95,.5,'255,160,30'); fl(15,al,['rgba(60,110,255,.75)','rgba(255,140,20,.92)','rgba(255,90,10,.75)','rgba(255,70,0,.1)'],11); fl(10,al*.72,['rgba(90,140,255,.9)','rgba(255,205,60,.95)','rgba(255,225,120,.5)'],13); fl(6,al*.36,['rgba(40,90,255,.95)','rgba(140,190,255,.9)'],17); }
    // oxígeno entra, agua y CO2 salen
    s1 -= dt; if (s1 <= 0 && !fin){ s1 = .17; V.push({f:'O2',x:10,g:Math.random()*6}); if (V.filter(z => z.f !== 'O2').length+nA+nC < TOT*2) V.push({f:(V.k = (V.k||0)+1) && Math.random() < .5 ? 'H2O' : 'CO2', x:xh+4, g:Math.random()*6}); }
    for (const z of V){ z.x += dt*W*.17; z.g += dt*2; if (z.f === 'O2' && z.x > xh-8) z.f = null; if (z.f === 'H2O' && z.x > xA-18){ z.f = null; if (nA < TOT) nA++; } if (z.f === 'CO2' && z.x > xB-18){ z.f = null; if (nC < TOT) nC++; } if (z.f && !(z.f === 'CO2' && Math.abs(z.x-xA) < 28)){ const [A,E] = G3[z.f]; pinta(c,d,A.map(a => ({e:a[0], p:giro(a.slice(1),z.g,z.g*.6)})),E.map(([i,j,o]) => ({i,j,o,a:1})),6.3,z.x,y+Math.sin(z.g*2)*4); } }
    V = Object.assign(V.filter(z => z.f), {k:V.k}); if (nA >= TOT && nC >= TOT && !fin){ fin = true; alFin(); }
    c.fillStyle = TX; c.textAlign = 'center'; F(13.5); c.fillText('horno', xh, H*.98); c.textAlign = 'left'; c.fillText('O₂', 10, y-23); c.textAlign = 'center'; c.fillText('atrapa H₂O', xA, y+50); c.fillText('atrapa CO₂', xB-2, y+50); F(18,800); c.fillStyle = '#1D3AA8'; c.fillText('+'+(h2o*nA/TOT).toFixed(2)+' g', xA, y+75); c.fillStyle = '#0B6B3A'; c.fillText('+'+(co2*nC/TOT).toFixed(2)+' g', xB-2, y+75);
  });
  p.otra = () => { V = []; nA = nC = 0; fin = false; }; if (REDUCE){ nA = nC = TOT; } return p;
}

/* Laboratorio: caja con moléculas que se mueven y reaccionan según la ecuación */
class Lab {
  constructor(cv, o){ Object.assign(this, {q:null, caja:true, alCambiar(){}, alFin(){}, suena(){}, zoom:7.6, vel:1}, o); this.M = []; this.fl = []; this.ev = []; this.para = bucle(cv, (c,W,H,t,dt,d) => this.dib(c,W,H,t,dt,d)); this.bx = 7; this.by = 5; this.bz = 2.2; }
  nueva(f, p){ const v = () => (Math.random()-.5)*3.4*this.vel; return {f, p:p || [(Math.random()*2-1)*(this.bx-1.3), (Math.random()*2-1)*(this.by-1.3), (Math.random()*2-1)*this.bz], v:[v(),v(),v()*.5], a:Math.random()*6, b:Math.random()*6, w:(Math.random()-.5)*3, k:0}; }
  pon(cu){ for (const f in cu){ let L = this.M.filter(m => m.f === f); while (L.length > cu[f]){ const m = L.pop(); this.M.splice(this.M.indexOf(m),1); } for (let i = L.length; i < cu[f]; i++) this.M.push(this.nueva(f)); } this.M = this.M.filter(m => m.f in cu); }
  cuenta(f){ return this.M.filter(m => m.f === f).length; }
  reacciona(){ if (this.ev.length) return 0; const n = Math.min(...this.q.r.map(([a,f]) => Math.floor(this.cuenta(f)/a))); for (let i = 0; i < n; i++) this.ev.push({t:.15+i*Math.min(.75, 6/n), et:0}); this.fin = n > 0; if (!n) this.alFin(); return n; }
  dib(c,W,H,t,dt,d){
    const esc = W/2/this.zoom, cx = W/2, cy = H/2; this.bx = this.zoom-.3; this.by = H/2/esc-.3;
    if (this.caja){ const F = 16, k = F/(F+this.bz+1.6), x0 = 3, y0 = 3, w = W-6, h = H-6, ix = cx-w/2*k, iy = cy-h/2*k, iw = w*k, ih = h*k, P = (a,col) => { c.fillStyle = col; c.beginPath(); a.forEach((q,i) => c[i?'lineTo':'moveTo'](q[0],q[1])); c.closePath(); c.fill(); }; P([[ix,iy],[ix+iw,iy],[ix+iw,iy+ih],[ix,iy+ih]],'#F7F9FE'); P([[x0,y0],[x0+w,y0],[ix+iw,iy],[ix,iy]],'#FFFFFF'); P([[x0,y0+h],[x0+w,y0+h],[ix+iw,iy+ih],[ix,iy+ih]],'#D5DCEE'); P([[x0,y0],[ix,iy],[ix,iy+ih],[x0,y0+h]],'#E8EDF8'); P([[x0+w,y0],[ix+iw,iy],[ix+iw,iy+ih],[x0+w,y0+h]],'#E1E7F5'); }
    for (const e of this.ev){ e.t -= dt; if (e.t > 0) continue; if (!e.et){ e.et = 1; e.c = [(Math.random()*2-1)*this.bx*.55,(Math.random()*2-1)*this.by*.5,0]; e.m = this.q.r.flatMap(([a,f]) => this.M.filter(m => m.f === f && !m.e).sort((x,y) => Math.hypot(x.p[0]-e.c[0],x.p[1]-e.c[1])-Math.hypot(y.p[0]-e.c[0],y.p[1]-e.c[1])).slice(0,a)); e.m.forEach((m,i) => { m.e = e; m.o = m.p.slice(); m.an = i/e.m.length*6.283; }); e.u = 0; }
      e.u += dt/(REDUCE ? .05 : .7); const s = suave(e.u); e.m.forEach(m => { const R = 1.15*(1-s*.35); [0,1,2].forEach(i => { const g = e.c[i]+[Math.cos(m.an+e.u*3)*R,Math.sin(m.an+e.u*3)*R,0][i]; m.p[i] = m.o[i]+(g-m.o[i])*s; }); m.w = 6*s; });
      if (e.u >= 1){ e.f = 1; this.M = this.M.filter(m => m.e !== e); const pr = this.q.p.flatMap(([a,f]) => Array(a).fill(f)); pr.forEach((f,i) => { const a = i/pr.length*6.283+Math.random(), m = this.nueva(f,[e.c[0]+Math.cos(a)*.9,e.c[1]+Math.sin(a)*.9,e.c[2]]); m.v = [Math.cos(a)*4.5*this.vel,Math.sin(a)*4.5*this.vel,(Math.random()-.5)*2]; m.k = 1; this.M.push(m); }); this.fl.push({c:e.c, t:1}); this.suena(); this.alCambiar(); } }
    const an = this.ev.length; this.ev = this.ev.filter(e => !e.f); if (an && !this.ev.length && this.fin){ this.fin = false; this.alFin(); }
    for (const f of this.fl){ f.t -= dt*1.8; const k = 16/(16-f.c[2]); brillo(c,cx+f.c[0]*esc*k,cy+f.c[1]*esc*k,esc*(2+3*(1-f.t)),Math.max(0,f.t)*.95); } this.fl = this.fl.filter(f => f.t > 0);
    const at = [], en = []; for (const m of this.M){ m.k = Math.min(1,m.k+dt*3); if (!m.e){ const B = [this.bx-1.1,this.by-1.1,this.bz]; if (!REDUCE) for (let i = 0; i < 3; i++){ m.p[i] += m.v[i]*dt; if (m.p[i] > B[i]){ m.p[i] = B[i]; m.v[i] = -Math.abs(m.v[i]); } if (m.p[i] < -B[i]){ m.p[i] = -B[i]; m.v[i] = Math.abs(m.v[i]); } } const s = Math.hypot(...m.v); if (s > 2.6*this.vel) m.v = m.v.map(x => x*(1-dt)); }
      if (!REDUCE){ m.a += m.w*dt; m.b += m.w*.4*dt; } if (this.caja) sombra(c, cx+m.p[0]*esc, H-9, esc*1.2, .1); const o = at.length, [A,E] = G3[m.f]; A.forEach(a => { const g = giro(a.slice(1),m.a,m.b); at.push({e:a[0], a:m.k, p:[m.p[0]+g[0],m.p[1]+g[1],m.p[2]+g[2]]}); }); E.forEach(([i,j,n]) => en.push({i:i+o,j:j+o,o:n,a:m.k})); }
    pinta(c,d,at,en,esc,cx,cy);
  }
}

/* Lluvia de oro: el yoduro de plomo(II) se forma al caer las gotas y se deposita */
function escPrec(cv){
  let C = [], g = [], s = 12, sig = 0;
  return bucle(cv, (c,W,H,t,dt) => {
    const w = Math.min(W*.56,210), x0 = W/2-w/2, x1 = W/2+w/2, top = H*.26, liq = H*.38, b = H-14, px = W/2;
    // gotero
    c.fillStyle = '#C22F3A'; c.beginPath(); c.roundRect(px-10,-14,20,26,8); c.fill(); c.fillStyle = 'rgba(190,205,235,.75)'; c.beginPath(); c.moveTo(px-6,12); c.lineTo(px+6,12); c.lineTo(px+2.5,H*.17); c.lineTo(px-2.5,H*.17); c.closePath(); c.fill();
    c.fillStyle = 'rgba(150,190,240,.28)'; c.beginPath(); c.roundRect(x0,liq,w,b-liq,[0,0,14,14]); c.fill(); c.fillStyle = 'rgba(150,190,240,.45)'; c.beginPath(); c.ellipse(px,liq,w/2,7,0,0,6.283); c.fill();
    sig -= dt; if (sig <= 0){ sig = .62; g.push([H*.18,20]); } for (const z of g){ z[1] += 620*dt; z[0] += z[1]*dt; c.fillStyle = '#9CC2F2'; c.beginPath(); c.moveTo(px,z[0]-8); c.quadraticCurveTo(px+6,z[0]+1,px,z[0]+4); c.quadraticCurveTo(px-6,z[0]+1,px,z[0]-8); c.fill(); if (z[0] > liq){ z.f = 1; for (let i = 0; i < 16; i++) C.push({x:px+(Math.random()-.5)*22, y:liq+4+Math.random()*12, vx:(Math.random()-.5)*110, vy:20+Math.random()*30, r:1.6+Math.random()*2.6, a:Math.random()*6, w:2+Math.random()*5}); } } g = g.filter(z => !z.f);
    const fon = x => b-3-s*Math.exp(-(((x-px)/(w*.34))**2)); for (const z of C){ z.vx = z.vx*(1-dt*1.3)+Math.sin(t*1.4+z.y*.05)*9*dt; z.vy += (24-z.vy)*dt; z.x += z.vx*dt; z.y += z.vy*dt; z.a += z.w*dt; if (z.x < x0+5){ z.x = x0+5; z.vx *= -.6; } if (z.x > x1-5){ z.x = x1-5; z.vx *= -.6; } if (z.y > fon(z.x)){ z.f = 1; s = Math.min(H*.17, s+.028); } const l = Math.abs(Math.sin(z.a)); c.save(); c.translate(z.x,z.y); c.rotate(z.a*.5); c.scale(1,.35+.65*l); c.fillStyle = `rgb(${225+30*l|0},${150+75*l|0},${10+120*l*l|0})`; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i*1.047)*z.r,Math.sin(i*1.047)*z.r); c.fill(); c.restore(); } C = C.filter(z => !z.f);
    c.fillStyle = '#EFAF0C'; c.beginPath(); c.moveTo(x0+4,b-2); for (let x = x0+4; x <= x1-4; x += 4) c.lineTo(x, Math.min(b-2, fon(x)+1)); c.lineTo(x1-4,b-2); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,236,150,.8)'; for (let i = 0; i < 26; i++){ const x = x0+10+(i*47%(w-20)), y = fon(x)+4+(i*7%9); if (y < b-3 && Math.sin(t*3+i*2) > .3) c.fillRect(x,y,2,2); }
    c.strokeStyle = 'rgba(100,118,160,.85)'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0-6,top-3); c.quadraticCurveTo(x0,top,x0,top+8); c.lineTo(x0,b-12); c.quadraticCurveTo(x0,b+2,x0+14,b+2); c.lineTo(x1-14,b+2); c.quadraticCurveTo(x1,b+2,x1,b-12); c.lineTo(x1,top+8); c.quadraticCurveTo(x1,top,x1+6,top-3); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0+9,top+16); c.lineTo(x0+9,b-26); c.stroke();
  });
}
