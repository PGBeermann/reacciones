/* Reacciones Químicas · Datos y cálculo químico.
   Masas atómicas abreviadas de la IUPAC (2021). Isótopos: masas en u y abundancias en %. */
'use strict';
const NA = 6.02214076e23;          // por mol, valor exacto del SI
const ELEM = {
  H:['hidrógeno',1.008], He:['helio',4.0026], Li:['litio',6.94], B:['boro',10.81], C:['carbono',12.011], N:['nitrógeno',14.007], O:['oxígeno',15.999], F:['flúor',18.998], Ne:['neón',20.180],
  Na:['sodio',22.990], Mg:['magnesio',24.305], Al:['aluminio',26.982], Si:['silicio',28.085], P:['fósforo',30.974], S:['azufre',32.06], Cl:['cloro',35.45], Ar:['argón',39.95], K:['potasio',39.098], Ca:['calcio',40.078],
  Ti:['titanio',47.867], Cr:['cromo',51.996], Mn:['manganeso',54.938], Fe:['hierro',55.845], Co:['cobalto',58.933], Ni:['níquel',58.693], Cu:['cobre',63.546], Zn:['zinc',65.38], Br:['bromo',79.904], Ag:['plata',107.87],
  In:['indio',114.82], Sn:['estaño',118.71], Sb:['antimonio',121.76], I:['yodo',126.90], Ba:['bario',137.33], Eu:['europio',151.96], W:['wolframio',183.84], Au:['oro',196.97], Hg:['mercurio',200.59], Pb:['plomo',207.2]
};
const ISO = {
  Li:[[6.0151,7.59],[7.0160,92.41]], B:[[10.0129,19.9],[11.0093,80.1]], N:[[14.0031,99.636],[15.0001,.364]], Ne:[[19.9924,90.48],[20.9938,.27],[21.9914,9.25]], Mg:[[23.9850,78.99],[24.9858,10.00],[25.9826,11.01]],
  Si:[[27.9769,92.223],[28.9765,4.685],[29.9738,3.092]], Cl:[[34.9689,75.76],[36.9659,24.24]], Cu:[[62.9296,69.15],[64.9278,30.85]], Br:[[78.9183,50.69],[80.9163,49.31]], Ag:[[106.9051,51.839],[108.9048,48.161]],
  In:[[112.9041,4.29],[114.9039,95.71]], Sb:[[120.9038,57.21],[122.9042,42.79]], Eu:[[150.9199,47.81],[152.9212,52.19]]
};
/* Nombres para la voz y los enunciados */
const NOM = {
  H2:'hidrógeno',O2:'oxígeno',N2:'nitrógeno',Cl2:'cloro',Br2:'bromo',P4:'fósforo blanco',H2O:'agua',H2O2:'peróxido de hidrógeno',CO2:'dióxido de carbono',CO:'monóxido de carbono',CH4:'metano',NH3:'amoníaco',SO2:'dióxido de azufre',SO3:'trióxido de azufre',NO:'monóxido de nitrógeno',NO2:'dióxido de nitrógeno',N2O4:'tetróxido de dinitrógeno',HCl:'cloruro de hidrógeno',H2S:'sulfuro de hidrógeno',
  C2H2:'acetileno',C2H4:'etileno',C2H6:'etano',C3H8:'propano',C4H10:'butano',C4H8:'buteno',C6H6:'benceno',C6H14:'hexano',C8H18:'octano',C10H8:'naftaleno',C10H16:'limoneno',C10H20O:'mentol',C8H8O3:'vainillina',C3H6O:'acetona',C2H4O2:'ácido acético',C2H4Cl2:'dicloroetano',C6H4Cl2:'diclorobenceno',C10H14N2:'nicotina',C6H8O6:'vitamina C',C4H8O2:'acetato de etilo',C3H8O:'alcohol isopropílico',C6H12:'ciclohexano',
  C2H5OH:'etanol',C2H6O:'etanol',CH3OH:'metanol',CH3COOH:'ácido acético',CH3COONa:'acetato de sodio',C6H12O6:'glucosa',C12H22O11:'sacarosa',C8H10N4O2:'cafeína',C9H8O4:'aspirina',C8H9NO2:'paracetamol',C13H18O2:'ibuprofeno',
  NaCl:'cloruro de sodio',KCl:'cloruro de potasio',KBr:'bromuro de potasio',KI:'yoduro de potasio',CaCl2:'cloruro de calcio',MgCl2:'cloruro de magnesio',AlCl3:'cloruro de aluminio',FeCl3:'cloruro de hierro tres',ZnCl2:'cloruro de zinc',AgCl:'cloruro de plata',BaCl2:'cloruro de bario',CoCl2:'cloruro de cobalto dos',TiCl4:'tetracloruro de titanio',NH4Cl:'cloruro de amonio',PbI2:'yoduro de plomo dos',
  CaO:'óxido de calcio',MgO:'óxido de magnesio',Na2O:'óxido de sodio',Al2O3:'óxido de aluminio',Fe2O3:'óxido de hierro tres',Fe3O4:'magnetita',Cr2O3:'óxido de cromo tres',CuO:'óxido de cobre dos',Cu2O:'óxido de cobre uno',HgO:'óxido de mercurio dos',WO3:'óxido de wolframio seis',P4O10:'decaóxido de tetrafósforo',
  LiOH:'hidróxido de litio',NaOH:'hidróxido de sodio',KOH:'hidróxido de potasio','Ca(OH)2':'hidróxido de calcio','Mg(OH)2':'hidróxido de magnesio','Al(OH)3':'hidróxido de aluminio','Fe(OH)3':'hidróxido de hierro tres',H2SO4:'ácido sulfúrico',HNO3:'ácido nítrico',H3PO4:'ácido fosfórico',
  Na2CO3:'carbonato de sodio',Li2CO3:'carbonato de litio',CaCO3:'carbonato de calcio',MgCO3:'carbonato de magnesio',FeCO3:'siderita',NaHCO3:'bicarbonato de sodio',Na2SO4:'sulfato de sodio',K2SO4:'sulfato de potasio',CaSO4:'sulfato de calcio',MgSO4:'sulfato de magnesio',NiSO4:'sulfato de níquel dos',BaSO4:'sulfato de bario','Al2(SO4)3':'sulfato de aluminio','Fe2(SO4)3':'sulfato de hierro tres',
  AgNO3:'nitrato de plata',NaNO3:'nitrato de sodio',KNO3:'nitrato de potasio','Ca(NO3)2':'nitrato de calcio','Pb(NO3)2':'nitrato de plomo dos',NH4NO3:'nitrato de amonio','(NH4)2SO4':'sulfato de amonio','CO(NH2)2':'urea',Na3PO4:'fosfato de sodio','Ca3(PO4)2':'fosfato de calcio',K2CrO4:'cromato de potasio',K2Cr2O7:'dicromato de potasio',KMnO4:'permanganato de potasio',NaClO:'hipoclorito de sodio',Na2C2O4:'oxalato de sodio',
  FeS2:'pirita',CuFeS2:'calcopirita',Cu2S:'calcosina',CuS:'covelina',Al4C3:'carburo de aluminio'
};
const nom = f => ELEM[f] ? ELEM[f][0] : NOM[f] || f;
const nomE = f => nom(f).replace(/ (uno|dos|tres|seis)$/, (_, n) => `(${{uno:'I',dos:'II',tres:'III',seis:'VI'}[n]})`);   // escrito

/* Reacciones. e: ecuación balanceada · nv: nivel para balancear (0: solo en cálculos) · c: situación para los cálculos */
const REAC = [
  {e:'2Na + Cl2 > 2NaCl', nv:1, c:'El sodio metálico arde en cloro gaseoso y deja sal de mesa.'},
  {e:'2Ca + O2 > 2CaO', nv:1}, {e:'H2 + Cl2 > 2HCl', nv:1}, {e:'2K + Br2 > 2KBr', nv:1}, {e:'Na2O + H2O > 2NaOH', nv:1}, {e:'P4 + 5O2 > P4O10', nv:1},
  {e:'4Al + 3O2 > 2Al2O3', nv:1, c:'El aluminio se cubre de una capa de óxido que lo protege.'},
  {e:'2SO2 + O2 > 2SO3', nv:1, c:'Un paso clave en la fabricación de ácido sulfúrico es oxidar el dióxido de azufre.'},
  {e:'2HgO > 2Hg + O2', nv:1}, {e:'2Li + 2H2O > 2LiOH + H2', nv:1},
  {e:'Zn + 2HCl > ZnCl2 + H2', nv:1, c:'En el laboratorio se obtiene hidrógeno al tratar zinc con ácido clorhídrico.'},
  {e:'2Fe + 3Cl2 > 2FeCl3', nv:1, c:'El cloruro de hierro(III) se usa para grabar circuitos y se prepara desde sus elementos.'},
  {e:'2H2O > 2H2 + O2', nv:0, c:'La electrólisis separa el agua en sus elementos y produce hidrógeno verde.'},
  {e:'CaO + H2O > Ca(OH)2', nv:0, c:'En la construcción, la cal viva se apaga con agua para obtener cal hidratada.'},
  {e:'2C2H6 + 7O2 > 4CO2 + 6H2O', nv:2, c:'El etano acompaña al metano en el gas natural y arde por completo en oxígeno.'},
  {e:'C2H5OH + 3O2 > 2CO2 + 3H2O', nv:2, c:'El etanol de caña se mezcla con gasolina y arde en el motor.'},
  {e:'2Fe2O3 + 3C > 4Fe + 3CO2', nv:2, c:'El carbono arranca el oxígeno a un mineral de hierro y deja el metal libre.'},
  {e:'Mg(OH)2 + 2HCl > MgCl2 + 2H2O', nv:2, c:'La leche de magnesia neutraliza el ácido clorhídrico del estómago.'},
  {e:'2Al + 6HCl > 2AlCl3 + 3H2', nv:2, c:'El papel de aluminio se disuelve en ácido clorhídrico y burbujea hidrógeno.'},
  {e:'2AgNO3 + CaCl2 > 2AgCl + Ca(NO3)2', nv:2}, {e:'Na2CO3 + 2HCl > 2NaCl + H2O + CO2', nv:2, c:'El carbonato de sodio burbujea cuando recibe ácido clorhídrico.'},
  {e:'Pb(NO3)2 + 2KI > PbI2 + 2KNO3', nv:2, c:'Dos disoluciones incoloras se mezclan y aparece un sólido amarillo, la llamada lluvia de oro.'},
  {e:'2H2S + 3O2 > 2SO2 + 2H2O', nv:2}, {e:'2LiOH + CO2 > Li2CO3 + H2O', nv:2, c:'En las naves espaciales, el hidróxido de litio retira el dióxido de carbono que exhala la tripulación.'},
  {e:'CO + 2H2 > CH3OH', nv:2, c:'El metanol industrial se obtiene de monóxido de carbono e hidrógeno.'},
  {e:'WO3 + 3H2 > W + 3H2O', nv:2, c:'El wolframio de los filamentos se obtiene al reducir su óxido con hidrógeno.'},
  {e:'TiCl4 + 2Mg > Ti + 2MgCl2', nv:2, c:'El titanio de las prótesis se obtiene al reducir su cloruro con magnesio.'},
  {e:'2Al2O3 > 4Al + 3O2', nv:0, c:'El aluminio se obtiene por electrólisis del óxido purificado de la bauxita.'},
  {e:'NaHCO3 + CH3COOH > CH3COONa + H2O + CO2', nv:0, c:'El bicarbonato burbujea al mezclarlo con el ácido acético del vinagre.'},
  {e:'CuO + H2 > Cu + H2O', nv:0, c:'Una corriente de hidrógeno caliente convierte el óxido negro en cobre brillante.'},
  {e:'BaCl2 + Na2SO4 > BaSO4 + 2NaCl', nv:0, c:'El sulfato de bario de las radiografías precipita al mezclar dos disoluciones.'},
  {e:'CH3COOH + C2H5OH > C4H8O2 + H2O', nv:0, c:'El acetato de etilo, un disolvente de esmaltes, se forma a partir de un ácido y un alcohol.'},
  {e:'6CO2 + 6H2O > C6H12O6 + 6O2', nv:3, c:'La fotosíntesis construye glucosa con la energía de la luz.'},
  {e:'2C8H18 + 25O2 > 16CO2 + 18H2O', nv:3, c:'El octano representa bien a la gasolina cuando arde por completo.'},
  {e:'4FeS2 + 11O2 > 2Fe2O3 + 8SO2', nv:3, c:'La pirita se tuesta en aire para aprovechar su azufre.'},
  {e:'2Al(OH)3 + 3H2SO4 > Al2(SO4)3 + 6H2O', nv:3, c:'El sulfato de aluminio de las potabilizadoras se prepara con ácido sulfúrico.'},
  {e:'Ca3(PO4)2 + 3H2SO4 > 3CaSO4 + 2H3PO4', nv:3, c:'La roca fosfórica se trata con ácido sulfúrico para fabricar fertilizantes.'},
  {e:'Fe2(SO4)3 + 6NaOH > 2Fe(OH)3 + 3Na2SO4', nv:3, c:'Al añadir sosa a una sal de hierro(III) aparece un sólido color ladrillo.'},
  {e:'3NO2 + H2O > 2HNO3 + NO', nv:3}, {e:'3CaCl2 + 2Na3PO4 > Ca3(PO4)2 + 6NaCl', nv:3}, {e:'Al4C3 + 12H2O > 4Al(OH)3 + 3CH4', nv:3}, {e:'2C6H14 + 19O2 > 12CO2 + 14H2O', nv:3}
];
const parteEc = t => t.split(' + ').map(x => { const m = x.match(/^(\d*)(.+)$/); return [+(m[1]||1), m[2]]; });
REAC.forEach(q => { const [a,b] = q.e.split(' > '); q.r = parteEc(a); q.p = parteEc(b); });
const reac = e => { const [a,b] = e.split(' > '); return REAC.find(q => q.e === e) || {e, r:parteEc(a), p:parteEc(b)}; };

/* Composición a partir de la fórmula; admite paréntesis e hidratos. */
function composicion(f){
  const tot = {};
  for (const parte of f.split('·')){
    const m0 = parte.match(/^(\d+)(.*)$/);
    const mult = m0 ? +m0[1] : 1, s = m0 ? m0[2] : parte;
    const pila = [{}]; let i = 0;
    const num = () => { let t=''; while (/\d/.test(s[i]||'')) t += s[i++]; return t ? +t : 1; };
    while (i < s.length){
      if (s[i] === '('){ pila.push({}); i++; }
      else if (s[i] === ')'){ i++; const k = num(), g = pila.pop(), d = pila[pila.length-1]; for (const e in g) d[e] = (d[e]||0) + g[e]*k; }
      else { let e = s[i++]; while (/[a-z]/.test(s[i]||'')) e += s[i++]; if (!ELEM[e]) throw Error('Elemento desconocido: '+e); const k = num(), d = pila[pila.length-1]; d[e] = (d[e]||0) + k; }
    }
    for (const e in pila[0]) tot[e] = (tot[e]||0) + pila[0][e]*mult;
  }
  return tot;
}
/* Los decimales se redondean a los que sostienen las masas abreviadas. */
function masaMolar(f){ let m = 0; const c = composicion(f); for (const e in c) m += c[e]*ELEM[e][1]; return Math.round(m*1000)/1000; }
const esElemento = f => Object.keys(composicion(f)).length === 1;

/* ---------- Formato ---------- */
const am = e => ({Ne:'20.180', Na:'22.990', I:'126.90', B:'10.81'}[e] || String(ELEM[e][1]));  // conserva los ceros significativos
/* Espacio duro entre número y unidad, y en la notación científica */
const nb = h => h.replace(/(\d) (°C|g|mol|L|atm|K|u|kPa|mmHg|mL|kg|mg|km|m|cm)(?![\wáéíóúñ])/g, '$1\u00a0$2').replace(/ × 10<sup>/g, '\u00a0×\u00a010<sup>');
const fx = f => f.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
function num(x, sig = 3){
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-2){
    const [m, e] = x.toExponential(sig-1).split('e');
    return `${m}\u00a0×\u00a010<sup>${(+e < 0 ? '−' : '') + Math.abs(+e)}</sup>`;
  }
  const p = x.toPrecision(sig);
  return p.includes('e') ? String(Math.round(+p)) : p;
}
const mm = f => { if (ELEM[f]) return am(f); const m = masaMolar(f); return m >= 100 ? m.toFixed(2) : m.toFixed(3); };
const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const tach = u => `<s>${u}</s>`;
const sumaMM = f => { const c = composicion(f); return Object.keys(c).map(e => c[e] > 1 ? `${c[e]} × ${am(e)}` : am(e)).join(' + '); };
const az = a => a[Math.floor(Math.random()*a.length)];
const baraja = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

const ta = (f, e) => composicion(f)[e] || 0;
const FLE = '<svg class="fle" viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7h29M24 1.5L31 7l-7 5.5"/></svg>';
const lado = L => L.map(([c,f]) => `<span class="tm">${c > 1 ? `<b>${c}</b>` : ''}${fx(f)}</span>`).join(' + ');
const ecu = (q, c = 1) => `<div class="ecu">${lado(c ? q.r : q.r.map(x => [1,x[1]]))} ${FLE} ${lado(c ? q.p : q.p.map(x => [1,x[1]]))}</div>`;
const mcd = (a, b) => b ? mcd(b, a%b) : a;
const cuentaLado = (L, v) => { const t = {}; L.forEach(([,f], i) => { const c = composicion(f); for (const e in c) t[e] = (t[e]||0) + c[e]*v[i]; }); return t; };
const lista = a => a.length < 2 ? a.join('') : a.slice(0,-1).join(', ') + (/^h?i[^ae]/i.test(a.at(-1).replace(/<[^>]+>/g,'')) ? ' e ' : ' y ') + a.at(-1);
const may = t => t.charAt(0).toUpperCase() + t.slice(1);
if (typeof module !== 'undefined') Object.assign(globalThis, {NA,ELEM,ISO,NOM,nom,nomE,REAC,reac,composicion,masaMolar,am,nb,fx,num,mm,fr,tach,sumaMM,az,baraja,ta,FLE,lado,ecu,mcd,cuentaLado,lista,may});
