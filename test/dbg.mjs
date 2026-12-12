import {makeCtx} from './harness.mjs';
const API=makeCtx(); const {SEC}=API; const FS=5,N=SEC*FS;
const durs=[6,8,9,10,11,14];
const p=new Float32Array(N), s=new Float32Array(N); const truth=[]; let ph=0;
durs.forEach((d,i)=>truth.push({s:1200+i*600,e:1200+i*600+d}));
for(let i=0;i<N;i++){const t=i/FS; ph+=2*Math.PI*15/60/FS; let a=1;
  for(const e of truth){ if(t>=e.s&&t<=e.e)a=0.2; else if(t>e.e&&t<e.e+8)a=1.6; } p[i]=a*Math.sin(ph); s[i]=0.05;}
const det=API.detect({p,s,truth},{rule:'v2'});
for(const t of truth){ const row=[]; for(let k=t.s-6;k<t.e+12;k++) row.push((det.env[k]/det.base[k]).toFixed(2)); console.log(t.e-t.s, row.join(' '));}
console.log('evs',det.evs.map(e=>[e.s,e.e,e.dur]),'noRec',det.noRecovery.map(e=>[e.s,e.e]));
