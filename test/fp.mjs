import {makeCtx} from './harness.mjs';
const API=makeCtx(); const cnt={shallow:0,other:0,durShallow:[]};
for (const k of ['A','B','C']) for (let i=0;i<10;i++){
  const key=k+i; API.SCEN[key]={...API.SCEN[k],seed:API.SCEN[k].seed*1000+i*7+1};
  const sig=API.generate(key), det=API.detect(sig,{filterMove:true});
  const ov=(e,t)=>e.s<t.e+5&&e.e>t.s-5;
  for (const e of det.evs){ if(sig.truth.some(t=>ov(e,t))) continue;
    if(sig.shallow.some(z=>ov(e,z))){cnt.shallow++;} else {cnt.other++; if(cnt.other<4) console.log('其他誤判',k,i,e.s.toFixed(0),e.dur,e.ratio.toFixed(2));}
  }
}
console.log(cnt);
