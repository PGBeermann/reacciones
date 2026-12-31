/* Reacciones Químicas · Explicación hablada.
   1) habla(html): convierte el contenido químico en español hablado (números, unidades, fórmulas, fracciones).
   2) Voz: reproduce la voz neuronal del servidor (/voz) y, si no hay conexión, la voz en español del dispositivo. */
'use strict';
const _U = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
const _D = ['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];
const _C = ['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
const apocope = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
function entero(n){
  if (n < 30) return _U[n];
  if (n < 100) return _D[Math.floor(n/10)] + (n%10 ? ' y ' + _U[n%10] : '');
  if (n === 100) return 'cien';
  if (n < 1000) return _C[Math.floor(n/100)] + (n%100 ? ' ' + entero(n%100) : '');
  if (n < 1e6){ const m = Math.floor(n/1000), r = n%1000; return (m === 1 ? 'mil' : apocope(entero(m)) + ' mil') + (r ? ' ' + entero(r) : ''); }
  return String(n).split('').map(d => _U[+d]).join(' ');
}
function numeroHablado(t){
  const [a, b] = t.replace(/ /g,'').split('.'); let s = entero(+a);
  if (b){ const c = b.match(/^0*/)[0].length, r = b.slice(c); s += ' punto' + ' cero'.repeat(c) + (r ? ' ' + (r.length <= 3 ? entero(+r) : r.split('').map(d => _U[+d]).join(' ')) : ''); }
  return s;
}
const apo = n => (n.split('.')[1]||'').replace(/^0*/,'').length > 3 ? numeroHablado(n) : apocope(numeroHablado(n));
const LETRA = {H:'hache',C:'ce',N:'ene',O:'o',F:'efe',P:'pe',S:'ese',K:'ka',I:'i',l:'ele',a:'a',u:'u',e:'e',g:'ge',r:'erre',i:'i',n:'ene',b:'be',A:'a',B:'be',L:'ele',M:'eme',Z:'zeta'};
function formulaHablada(f){           // f sin etiquetas, p. ej. Ca(OH)2
  if (NOM[f]) return NOM[f];
  return (f.match(/[A-Z][a-z]?|\d+|\(|\)/g) || []).map(x => /\d/.test(x) ? entero(+x) : ELEM[x] ? ELEM[x][0] : '').join(' ').replace(/ +/g,' ');
}
/* [singular, plural] */
const UN = {'g/mol':['gramo por mol','gramos por mol'],'L/mol':['litro por mol','litros por mol'],'g²/mol':['gramo cuadrado por mol','gramos cuadrados por mol'],'mol²/g':['mol cuadrado por gramo','moles cuadrados por gramo'],
  mmHg:['milímetro de mercurio','milímetros de mercurio'],kPa:['kilopascal','kilopascales'],atm:['atmósfera','atmósferas'],mol:['mol','moles'],mg:['miligramo','miligramos'],kg:['kilogramo','kilogramos'],t:['tonelada','toneladas'],'g/mL':['gramo por mililitro','gramos por mililitro'],mL:['mililitro','mililitros'],
  'km²':['kilómetro cuadrado','kilómetros cuadrados'],km:['kilómetro','kilómetros'],'cm³':['centímetro cúbico','centímetros cúbicos'],'m³':['metro cúbico','metros cúbicos'],'m²':['metro cuadrado','metros cuadrados'],'°C':['grado Celsius','grados Celsius'],
  pm:['picómetro','picómetros'],'kJ/mol':['kilojulio por mol','kilojulios por mol'],cm:['centímetro','centímetros'],g:['gramo','gramos'],L:['litro','litros'],K:['kelvin','kelvin'],m:['metro','metros'],u:['unidad de masa atómica','unidades de masa atómica']};
const _UL = Object.keys(UN).sort((a,b) => b.length-a.length).map(u => u.replace('/','\\/')).join('|');
const reNumU = new RegExp(`(\\d[\\d.]*) ?(${_UL})(?![\\wáéíóúñ²³/])`, 'g');
const reU = new RegExp(`(?<![\\wáéíóúñ²³/])(g\\/mol|L\\/mol|g²\\/mol|mol²\\/g|mmHg|kPa|atm|mg|kg|mL|g|L|°C)(?![\\wáéíóúñ²³/])`, 'g');
const rePot = new RegExp(`( ?× )?10<sup>(−?)(\\d+)</sup>(?: (${_UL})(?![\\wáéíóúñ²³/]))?`, 'g');
const SUBV = {s:'ese',p:'pe',d:'de',f:'efe'};
const VAR = {n:'ene',Z:'zeta',x:'equis',M:'masa molar',k:'ka'};
function habla(h){
  h = h.replace(/<span class="(?:nu|io)[^"]*" data-v="([^"]*)">.*?<!--nu-->/g,'$1').replace(/α/g,'alfa').replace(/β/g,'beta').replace(/γ/g,'gamma').replace(/ ?→ ?/g,' pasa a ').replace(/\u00a0/g,' ').replace(/&nbsp;/g,' ')
    .replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, ' $1, entre $2 ')
    .replace(/L·atm\/\(mol·K\)/g,'litros atmósfera por mol kelvin')
    .replace(/(?:<i>)?N(?:<\/i>)?<sub>A<\/sub>/g,'el número de Avogadro')
    .replace(/mol<sup>−1<\/sup>/g,'por mol')
    .replace(/Na<sup>\+<\/sup>/g,'sodio').replace(/Cl<sup>−<\/sup>/g,'cloruro')
    .replace(/<i>M<\/i>\((.*?)\)(?= ?=)/g,'la masa molar de $1')
    .replace(rePot, (_, x, s, n, u) => `${x ? ' por ' : ''}diez a la ${s ? 'menos ' : ''}${entero(+n)}${u ? ' ' + UN[u][1] : ''}`)
    .replace(/<i>(.*?)<\/i>/g, (_, v) => VAR[v] || v)
    .replace(/<sub>(\d+)<\/sub>/g,'$1').replace(/<\/?(s|b|sup|sub|i)>/g,'')
    .replace(/<\/?(li|p|br|div|h4|span)[^>]*>/g,'. ').replace(/<[^>]+>/g,' ');
  // Fórmulas: dos o más elementos, o con subíndice; los símbolos sueltos solo tras «de», «al» o «por»
  h = h.replace(/(?<![\wáéíóúñ])(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+(?:·\d(?:[A-Z][a-z]?\d*)+)?(?![\wáéíóúñ])/g, (f, i, t) => {
    let c; try { c = composicion(f); } catch(e){ return f; }
    const compuesta = /\d/.test(f) || Object.keys(c).length > 1;
    if (compuesta) return formulaHablada(f);
    return f !== 'Si' && /(?:\bde|\bal|\bpor|\bpara|\bcon|\d) $/.test(t.slice(0,i)) && !/\d K$/.test(t.slice(0,i)+f) ? ELEM[f][0] : f;
  });
  h = h.replace(/\bPV = nRT\b/g,'pe ve igual a ene erre te').replace(/\bPV\b/g,'pe ve').replace(/\bnRT\b/g,'ene erre te').replace(/\bDespeja V\b/g,'Despeja el volumen').replace(/\bDespeja n\b/g,'Despeja el número de moles')
    .replace(/\bIUPAC\b/g,'yupac').replace(/\b(bloques?|subniveles|subnivel|orbitales|electrones) ([spdf])\b/g,(_,a,l) => a+' '+SUBV[l]).replace(/\b([spdf])(?= (?:tiene|se llena|admite))/g,(_,l) => SUBV[l]).replace(/\bADN\b/g,'a de ene').replace(/ y ([spdf])\b(?=[.,;:?])/g,(_,l) => ' y '+SUBV[l])
    .replace(/(\d)\(([\d.]+)\)/g,'$1 por $2').replace(/(\d{1,3}) (\d{3})(?!\d)/g,'$1$2')
    .replace(reNumU, (_, n, u) => `${+n === 1 && !n.includes('.') ? 'un' + (u === 'atm' || u === 'u' ? 'a' : '') : '#' + n} ${UN[u][+n === 1 && !n.includes('.') ? 0 : 1]}`)
    .replace(reU, (_, u) => UN[u][1])
    .replace(/\b1 (?=molécula|unidad|partícula)/g,'una ').replace(/\b1 (?=átomo|protón|neutrón|electrón|enlace|núcleo|día|año)/g,'un ').replace(/\b1 (?=vida|hora|parte|cara)/g,'una ')
    .replace(/#(\d+(?:\.\d+)?)/g, (_, n) => apo(n))
    .replace(/\d+(?:\.\d+)?(?= (?:átomo|protón|protones|neutrón|neutrones|electrón|electrones|núcleo|día|año|isótopo))/g, n => apo(n))
    .replace(/\d+(?:\.\d+)?/g, n => numeroHablado(n))
    .replace(/ ?× ?/g,' por ').replace(/ ?÷ ?/g,' entre ').replace(/ ?= ?/g,' es igual a ').replace(/ ?\+ ?/g,' más ').replace(/−/g,' menos ').replace(/ ?\/ ?/g,' entre ').replace(/ ?%/g,' por ciento')
    .replace(/([a-záéíóúñ])-(?=[a-z])/g,'$1 ').replace(/[«»"]/g,'').replace(/ ?\(/g,', ').replace(/\)/g,', ').replace(/(?<![\wáéíóúñ])de el\b/g,'del').replace(/(?<![\wáéíóúñ])a el\b/g,'al')
    .replace(/\s+/g,' ').replace(/\b(?!(?:tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien)\b)([a-záéíóúñ]{4,}), \1\b/g,'$1').replace(/ ([,.;:?!])/g,'$1').replace(/,(?:\s*,)+/g,',').replace(/([,;:])(?=[.?!])/g,'').replace(/([.?!:;])(?:\s*[.,])+/g,'$1').replace(/^[\s.,]+/,'').trim().replace(/(^|[.?!] )([a-záéíóúñ])/g, (_, a, b) => a+b.toUpperCase());
  return h;
}
/* Divide en frases cortas para que la voz empiece pronto */
function frases(t, max = 190){
  const o = []; let a = '';
  for (const f of t.match(/[^.?!]+(?:[.?!]+|$)/g) || []){ if (a && (a+f).length > max){ o.push(a.trim()); a = ''; } a += f; }
  if (a.trim()) o.push(a.trim()); return o;
}

const Voz = {
  turno:0, fuente:null, activa:false, sinServidor:0, memoria:new Map(), alCambiar:null,
  /* pasos: [{h: html o texto, el: elemento que se resalta}] */
  async di(pasos, espera = 0){
    this.para(); const mio = ++this.turno, cola = [];
    for (const p of pasos) for (const t of frases(habla(p.h))) cola.push({t, el:p.el});
    if (!cola.length || !Sonido.iniciar()) return;
    this.estado(true); this.audio(cola[0].t);
    if (espera) await new Promise(r => setTimeout(r, espera));
    for (let i = 0; i < cola.length && mio === this.turno; i++){
      const c = cola[i], pr = this.audio(c.t); if (cola[i+1]) this.audio(cola[i+1].t);
      const b = await pr; if (mio !== this.turno) return;
      if (c.el && c.el.isConnected && !c.el.classList.contains('leyendo')){ this.marca(c.el); }
      if (b) await this.suena(b); else if (!await this.dispositivo(c.t)) { if (mio === this.turno && i === 0) aviso('No hay voz disponible. Revisa la conexión.'); break; }
    }
    if (mio === this.turno) this.para();
  },
  marca(el){ $$('.leyendo').forEach(x => x.classList.remove('leyendo')); if (el){ el.classList.add('leyendo'); el.scrollIntoView({block:'nearest', behavior:REDUCE?'auto':'smooth'}); } },
  audio(t){
    if (this.memoria.has(t)) return this.memoria.get(t);
    if (!/^https?:$/.test(location.protocol) || Date.now() < this.sinServidor) return Promise.resolve(null);
    const c = new AbortController(), r = setTimeout(() => c.abort(), 9000);
    const p = fetch('voz?v=2&t=' + encodeURIComponent(t), {signal:c.signal}).then(x => { if (!x.ok || !/audio/.test(x.headers.get('content-type')||'')) throw 0; return x.arrayBuffer(); }).then(b => new Promise((ok, no) => Sonido.ctx.decodeAudioData(b, ok, no)))
      .catch(() => { this.memoria.delete(t); this.sinServidor = Date.now() + 15000; return null; }).finally(() => clearTimeout(r));
    this.memoria.set(t, p); if (this.memoria.size > 40) this.memoria.delete(this.memoria.keys().next().value); return p;
  },
  suena(b){ return new Promise(ok => { const f = Sonido.ctx.createBufferSource(), g = Sonido.ctx.createGain(); g.gain.value = 1.15; f.buffer = b; f.connect(g).connect(Sonido.ctx.destination); f.onended = ok; this.fuente = f; f.start(); }); },
  vozLocal(){ const v = ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(x => /^es/i.test(x.lang)) : []; const n = x => (/natural|neural|premium|enhanced|google/i.test(x.name) ? 10 : 0) + ({'es-pa':6,'es-us':5,'es-mx':5,'es-419':5}[x.lang.toLowerCase().replace('_','-')] || 0); return v.sort((a,b) => n(b)-n(a))[0]; },
  dispositivo(t){ return new Promise(ok => { const v = this.vozLocal(); if (!v) return ok(false); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .97; this.u = u; const mio = this.turno; const tope = setTimeout(() => ok(true), 4000 + t.length*130); u.onend = () => { clearTimeout(tope); ok(true); }; u.onerror = () => { clearTimeout(tope); ok(mio !== this.turno); }; speechSynthesis.speak(u); }); },
  para(){ this.turno++; if (this.fuente){ const f = this.fuente; this.fuente = null; try { f.stop(); } catch(e){} } if ('speechSynthesis' in window) speechSynthesis.cancel(); this.marca(null); this.estado(false); },
  estado(a){ this.activa = a; if (this.alCambiar) this.alCambiar(a); }
};
if (typeof module !== 'undefined') Object.assign(globalThis, {habla, frases, numeroHablado});
else if ('speechSynthesis' in window) speechSynthesis.getVoices();   // algunos navegadores cargan la lista en diferido
