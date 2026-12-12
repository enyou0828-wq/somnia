import {makeCtx, score, light} from './harness.mjs';
const API = makeCtx();
const base = {A:API.SCEN.A, B:API.SCEN.B, C:API.SCEN.C};
const SEEDS = +(process.env.SEEDS||10);
const rows=[]; const agg={};
const RULES=(process.env.RULES||'v1,v2').split(',');
for (const rule of RULES) for (const fm of [true,false]){
  for (const k of ['A','B','C']){
    for (let i=0;i<SEEDS;i++){
      const key=k+i; API.SCEN[key]={...base[k], seed: base[k].seed*1000+i*7+1};
      const sig=API.generate(key); const det=API.detect(sig,{filterMove:fm,rule});
      const s=score(sig,det);
      const trueAhi=s.truth/API.HOURS, detAhi=det.evs.length/API.HOURS;
      const a=agg[rule+'|'+fm+'|'+k]??={n:0,truth:0,det:0,tp:0,fp:0,fpMove:0,hit:0,lightOK:0,ahiErr:0,missF:[]};
      a.n++; a.truth+=s.truth; a.det+=s.det; a.tp+=s.tp; a.fp+=s.fp; a.fpMove+=s.fpMove; a.hit+=s.hit;
      a.lightOK+= light(trueAhi)===light(detAhi)?1:0; a.ahiErr+=Math.abs(detAhi-trueAhi);
      s.missedHyp.forEach(t=>a.missF.push(t.f));
      delete API.SCEN[key];
    }
  }
}
console.log('翻身過濾 情境 晚數 | 埋入 偵測 | 敏感度 PPV | 翻身誤判 | 燈號一致 | AHI平均誤差 | 漏抓的減弱事件 f 平均');
for (const [k,a] of Object.entries(agg)){
  const mf=a.missF.length?(a.missF.reduce((x,y)=>x+y,0)/a.missF.length).toFixed(2):'-';
  const [r,f,sc]=k.split('|');
  console.log(`${r} ${f==='true'?'開':'關'} ${sc} ${a.n} | ${a.truth} ${a.det} | ${(a.hit/a.truth*100).toFixed(1)}% ${(a.tp/a.det*100).toFixed(1)}% | ${a.fpMove} | ${a.lightOK}/${a.n} | ${(a.ahiErr/a.n).toFixed(2)} | ${mf} (${a.missF.length})`);
}
