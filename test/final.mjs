// 正式測試：3 情境 × 每情境 N 晚，v1 vs v2，翻身過濾開/關；結果寫進 test/results.json
import fs from 'node:fs'; import {makeCtx, score, light} from './harness.mjs';
const API=makeCtx(); const NIGHTS=+(process.env.NIGHTS||20); const base={A:API.SCEN.A,B:API.SCEN.B,C:API.SCEN.C};
const out={nights:NIGHTS*3, date:new Date().toISOString().slice(0,10), main:{}, border:{}};
for (const rule of ['v1','v2']) for (const fm of [true,false]){
  const a={truth:0,det:0,tp:0,hit:0,fpMove:0,lightOK:0,n:0,ahiErr:0};
  for (const k of ['A','B','C']) for (let i=0;i<NIGHTS;i++){
    API.SCEN.T={...base[k],seed:base[k].seed*1000+i*7+1};
    const sig=API.generate('T'), det=API.detect(sig,{rule,filterMove:fm}), s=score(sig,det);
    const ta=s.truth/API.HOURS, da=s.det/API.HOURS;
    a.n++;a.truth+=s.truth;a.det+=s.det;a.tp+=s.tp;a.hit+=s.hit;a.fpMove+=s.fpMove;a.lightOK+=light(ta)===light(da)?1:0;a.ahiErr+=Math.abs(da-ta);
  }
  out.main[rule+(fm?'_filter':'_nofilter')]={sens:+(a.hit/a.truth*100).toFixed(1),ppv:+(a.tp/a.det*100).toFixed(1),fp:a.det-a.tp,fpMove:a.fpMove,light:`${a.lightOK}/${a.n}`,ahiErr:+(a.ahiErr/a.n).toFixed(2),truth:a.truth,det:a.det};
}
for (const rule of ['v1','v2']){ let ok=0,n=0,flag=0,bad=0;
  for (const rate of [3,4,4.5,5.5,6,7,13,14,14.5,15.5,16,18]) for (let i=0;i<4;i++){
    API.SCEN.T={...base.B,rate,seed:9000+rate*100+i}; const sig=API.generate('T'), det=API.detect(sig,{rule});
    const ta=sig.truth.length/API.HOURS, da=det.evs.length/API.HOURS; n++;
    if(light(ta)===light(da)) ok++; else { bad++; if(Math.abs(da-5)<1||Math.abs(da-15)<1) flag++; }
  }
  out.border[rule]={ok,n,bad,flagged:flag};
}
fs.writeFileSync(new URL('./results.json',import.meta.url),JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
