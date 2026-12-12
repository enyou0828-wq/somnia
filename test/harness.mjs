// 從 index.html 取出「產生訊號＋偵測＋統計」的程式碼，在 Node 裡批次測試
import fs from 'node:fs'; import vm from 'node:vm';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const js = html.split('<script>')[1];
const core = js.slice(js.indexOf('/* ===== 參數'), js.indexOf('/* ===== 狀態'));
export function makeCtx(){
  const ctx = {Math, Float32Array, Uint8Array, String, console};
  vm.createContext(ctx);
  vm.runInContext(core + '\n;globalThis.API={SCEN,generate,detect,summary,HOURS,SEC};', ctx);
  return ctx.API;
}
// 事件對照：前後 5 秒內重疊就算對到
export function score(sig, det){
  const tr=sig.truth, evs=det.evs;
  const ov=(e,t)=>e.s<t.e+5&&e.e>t.s-5;
  const hit=tr.filter(t=>evs.some(e=>ov(e,t)));
  const tp=evs.filter(e=>tr.some(t=>ov(e,t))).length;
  const fpMove=evs.filter(e=>!tr.some(t=>ov(e,t))&&(e.fromMove||det.moveStarts.some(m=>m>=e.s-15&&m<=e.e+15))).length;
  const missedHyp=tr.filter(t=>!t.apnea&&!evs.some(e=>ov(e,t)));
  return {truth:tr.length, det:evs.length, tp, fp:evs.length-tp, fpMove, hit:hit.length, missedHyp};
}
export const light = ahi => ahi<5?'g':ahi<15?'y':'r';
