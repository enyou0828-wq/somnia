import {makeCtx, score, light} from './harness.mjs';
const API=makeCtx(); const {SEC}=API; const FS=5, N=SEC*FS;
// ---- 測試 1：自己做一條訊號，放入 6、8、9、11、14 秒的振幅下降（降到 20%，之後有恢復性大口吸氣）
function synth(durs, {recover=true, f=0.2}={}){
  const p=new Float32Array(N), s=new Float32Array(N); const truth=[]; let ph=0;
  durs.forEach((d,i)=>truth.push({s:1200+i*600, e:1200+i*600+d, d}));
  for(let i=0;i<N;i++){const t=i/FS; ph+=2*Math.PI*15/60/FS; let a=1;
    for(const e of truth){ const ed=Math.min(1,(t-e.s)/2,(e.e-t)/2); if(t>=e.s&&t<=e.e){a=1-(1-f)*ed;} else if(recover&&t>e.e&&t<e.e+8){a=1+0.6*Math.min(1,(t-e.e)/2,(e.e+8-t)/2);} }  // 2 秒漸變，和 App 模擬器一致
    p[i]=a*Math.sin(ph); s[i]=0.05;}
  return {p,s,truth};
}
const durs=[6,8,9,10,11,14];
for (const rule of ['v1','v2']){
  const sig=synth(durs), det=API.detect(sig,{rule});
  const got=durs.map((d,i)=>{const t=sig.truth[i];const e=det.evs.find(e=>e.s<t.e+5&&e.e>t.s-5);return `${d}s→${e?'標出('+Math.round(e.dur)+'s)':'沒標'}`});
  console.log(`[時長邊界 ${rule}]`, got.join('  '));
}
// 無恢復的 14 秒淺呼吸（降到 55%）：v2 應該不標
for (const rule of ['v1','v2']){
  const sig=synth([14,14,14],{recover:false,f:0.55}), det=API.detect(sig,{rule});
  console.log(`[無恢復淺呼吸 ${rule}] 3 段被標出 ${det.evs.length} 段`);
}
// ---- 測試 2：燈號邊界（真實 AHI 落在 3–18）
for (const rule of ['v1','v2']){
  let ok=0,n=0; const bad=[];
  for (const rate of [3,4,4.5,5.5,6,7,13,14,14.5,15.5,16,18]) for (let i=0;i<4;i++){
    const key='E'; API.SCEN[key]={...API.SCEN.B, rate, seed:9000+rate*100+i};
    const sig=API.generate(key), det=API.detect(sig,{rule});
    const ta=sig.truth.length/API.HOURS, da=det.evs.length/API.HOURS; n++;
    if(light(ta)===light(da)) ok++; else bad.push(`真${ta.toFixed(1)}/測${da.toFixed(1)}`);
  }
  console.log(`[燈號邊界 ${rule}] 一致 ${ok}/${n}`, bad.join(' '));
}
// ---- v2 剩下的誤判是什麼
let c={shallow:0,turn:0,other:0};
for (const k of ['A','B','C']) for (let i=0;i<10;i++){
  API.SCEN.X={...API.SCEN[k],seed:API.SCEN[k].seed*1000+i*7+1};
  const sig=API.generate('X'), det=API.detect(sig,{rule:'v2'}); const ov=(e,t)=>e.s<t.e+5&&e.e>t.s-5;
  for(const e of det.evs){ if(sig.truth.some(t=>ov(e,t)))continue;
    if(sig.shallow.some(z=>ov(e,z))) c.shallow++; else if(sig.turns.some(m=>m>=e.s-20&&m<=e.e+20)) c.turn++; else c.other++; }
}
console.log('[v2 剩餘誤判來源]',c);
