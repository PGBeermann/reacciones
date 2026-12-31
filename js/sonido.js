/* Reacciones Químicas · Efectos de sonido sintetizados con Web Audio (sin archivos externos). */
'use strict';
const Sonido = {
  ctx:null, activo:true,
  iniciar(){ if (!this.ctx){ const C = window.AudioContext||window.webkitAudioContext; if (!C) return false; this.ctx = new C(); this.sal = this.ctx.createGain(); this.sal.gain.value=.55; this.sal.connect(this.ctx.destination); } if (this.ctx.state==='suspended') this.ctx.resume(); return true; },
  nota(f, t=0, d=.15, tipo='sine', g=.3, f2){
    const c=this.ctx, o=c.createOscillator(), a=c.createGain(), i=c.currentTime+t;
    o.type=tipo; o.frequency.setValueAtTime(f,i); if (f2) o.frequency.exponentialRampToValueAtTime(f2,i+d);
    a.gain.setValueAtTime(0.0001,i); a.gain.exponentialRampToValueAtTime(g,i+.008); a.gain.exponentialRampToValueAtTime(.0001,i+d);
    o.connect(a).connect(this.sal); o.start(i); o.stop(i+d+.02);
  },
  /* Ruido filtrado: el soplo de una llama que se enciende */
  soplo(d=.3, g=.4){ const c=this.ctx, n=c.sampleRate*d|0, b=c.createBuffer(1,n,c.sampleRate), x=b.getChannelData(0); for (let i=0;i<n;i++) x[i]=(Math.random()*2-1)*Math.pow(1-i/n,2); const s=c.createBufferSource(), f=c.createBiquadFilter(), a=c.createGain(); s.buffer=b; f.type='bandpass'; f.frequency.setValueAtTime(1800,c.currentTime); f.frequency.exponentialRampToValueAtTime(240,c.currentTime+d); f.Q.value=.7; a.gain.value=g; s.connect(f).connect(a).connect(this.sal); s.start(); },
  toca(n){
    if (!this.activo || !this.iniciar()) return;
    const N = this.nota.bind(this);
    const O = {
      tecla(){ N(660,0,.045,'triangle',.16); },
      toque(){ N(420,0,.08,'sine',.28,640); },
      volver(){ N(520,0,.09,'sine',.22,330); },
      paso(){ N(523,0,.1,'sine',.2); N(784,.05,.14,'sine',.18); },
      pesar(){ N(150,0,.16,'sine',.5,80); N(900,.05,.05,'triangle',.08); },
      bien(){ [659,831,988,1319].forEach((f,i)=>N(f,i*.075,.28,'triangle',.24)); },
      mal(){ N(233,0,.18,'triangle',.3,208); N(185,.14,.28,'triangle',.28,165); },
      logro(){ [523,659,784,1047,1319,1568].forEach((f,i)=>N(f,i*.09,.4,'triangle',.22)); N(262,.1,.8,'sine',.2); },
      roce(){ const h = performance.now(); if (h-(this.u||0) > 45){ this.u = h; N(880,0,.025,'triangle',.07); } },
      ion(){ N(1400,0,.05,'sine',.07,900); },
      reac(){ this.soplo(.34,.5); N(130,0,.4,'sine',.45,48); [1175,1568,2093].forEach((f,i) => N(f,.07+i*.05,.32,'sine',.09)); },
      geiger(){ for (let i=0;i<9;i++) N(1800+Math.random()*900, Math.random()*.5, .025, 'square', .12); },
      inicio(){ [392,494,587,784,988].forEach((f,i)=>N(f,i*.13,.7,'sine',.16)); },
      adios(){ [784,659,523,392].forEach((f,i)=>N(f,i*.12,.35,'sine',.2)); }
    }; O.soplo = (d,g) => this.soplo(d,g); O.u = this.u; if (O[n]) O[n](); this.u = O.u;
  },
  silencio(){ if (this.ctx) this.ctx.suspend(); }
};
const vibra = p => { try { if (Sonido.activo && navigator.vibrate) navigator.vibrate(p); } catch(e){} };
