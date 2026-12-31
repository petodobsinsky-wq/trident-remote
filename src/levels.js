// ---------- Level match ----------
// Listens to the pedal's USB audio (or any other input), measures how loud each preset is (K-weighted, ITU-R BS.1770) and sets three things
// to what the board shows: the loudness of the preset (LEVEL of the amp or PATCH LEVEL), what the boost adds (its own LEVEL) and, if wanted,
// how much an effect may add when it is switched on (LEVEL or MIX of the effect). Only those bytes are stored.
const LM_WIN=1.5, LM_MIN=-58, LM_RISE=10;
function lmBiquads(fs){ // the two K-weighting filters for any sample rate
  let K=Math.tan(Math.PI*1681.974450955533/fs), Q=0.7071752369554196, Vh=Math.pow(10,3.999843853973347/20), Vb=Math.pow(Vh,0.4996667741545416), a0=1+K/Q+K*K;
  const s=[(Vh+Vb*K/Q+K*K)/a0, 2*(K*K-Vh)/a0, (Vh-Vb*K/Q+K*K)/a0, 2*(K*K-1)/a0, (1-K/Q+K*K)/a0];
  K=Math.tan(Math.PI*38.13547087602444/fs); Q=0.5003270373238773; a0=1+K/Q+K*K;
  return [s, [1,-2,1, 2*(K*K-1)/a0, (1-K/Q+K*K)/a0]];
}
const lmDb = e => -0.691+10*Math.log10(Math.max(e,1e-12));
// Finds a strum in the stream and measures the 1.5 s after it. push() returns {db,peak} once per strum, otherwise null.
class LmMeter {
  constructor(fs){ this.f=lmBiquads(fs); this.hop=Math.round(fs/100); this.st=[]; this.n=0; this.e=0; this.pk=0; this.hist=[]; this.cap=null; this.armed=false; this.live=-120; this.need=Math.round(LM_WIN*100); }
  arm(){ this.armed=true; this.cap=null; this.hist=[]; }
  disarm(){ this.armed=false; this.cap=null; }
  push(chs){
    let res=null; const N=chs[0].length;
    while (this.st.length<chs.length) this.st.push([0,0,0,0]);
    for (let i=0;i<N;i++){
      for (let c=0;c<chs.length;c++){
        const x=chs[c][i], z=this.st[c], [A,B]=this.f; if (Math.abs(x)>this.pk) this.pk=Math.abs(x);
        const y=A[0]*x+z[0]; z[0]=A[1]*x-A[3]*y+z[1]; z[1]=A[2]*x-A[4]*y;
        const w=B[0]*y+z[2]; z[2]=B[1]*y-B[3]*w+z[3]; z[3]=B[2]*y-B[4]*w;
        this.e+=w*w;
      }
      if (++this.n===this.hop){ const r=this.tick(this.e/this.hop, this.pk); if (r) res=r; this.n=0; this.e=0; this.pk=0; }
    }
    return res;
  }
  tick(e, pk){
    const h=this.hist; h.push(e); if (h.length>40) h.shift();
    const avg=(a,b)=>{ const s=h.slice(a,b); return s.reduce((x,y)=>x+y,0)/Math.max(1,s.length); };
    this.live=lmDb(avg(-10));
    if (!this.armed) return null;
    if (this.cap){
      this.cap.s+=e; this.cap.k++; this.cap.pk=Math.max(this.cap.pk,pk);
      if (this.cap.k<this.need) return null;
      const r={db:lmDb(this.cap.s/this.cap.k), peak:this.cap.pk}; this.cap=null; this.hist=[]; return r;
    }
    if (h.length<20) return null; // needs 0.2 s of what was there before the strum
    const now=lmDb(avg(-2)), before=lmDb(avg(0,-6));
    if (now>LM_MIN && now-before>LM_RISE) this.cap={s:avg(-2)*2,k:2,pk};
    return null;
  }
}
// The knob is not marked in dB, so start with "twice the number = +6 dB" and correct it with every new measurement.
// LEVEL of the NAM amps is marked in dB: 0.4 dB per step.
function lmLevelFor(pts, want, nam){
  const p=[...pts].sort((a,b)=>Math.abs(a.db-want)-Math.abs(b.db-want)), a=p[0]; let s=1;
  if (nam) return Math.max(1,Math.min(100,Math.round(a.v+(want-a.db)/.4)));
  const b=p.find(q=>Math.abs(20*Math.log10(q.v/a.v))>1.5);
  if (b) s=Math.max(.4,Math.min(3,(b.db-a.db)/(20*Math.log10(b.v/a.v)) || 1));
  return Math.max(1,Math.min(100,Math.round(a.v*Math.pow(10,(want-a.db)/(20*s)))));
}
const lmMaxDb = (pts, nam) => { const a=pts.reduce((x,y)=>y.v>x.v?y:x); return a.db+(nam ? (100-a.v)*.4 : 20*Math.log10(100/a.v)); };
const lmMedian = a => { const s=[...a].sort((x,y)=>x-y), m=s.length>>1; return s.length%2 ? s[m] : (s[m-1]+s[m])/2; };
// ---------- Goals: what the board shows, remembered in this browser ----------
const LM_FXB=["FX","MOD","DLY","RVB"], LM_LO=-3, LM_HI=9, LM_KEY="tr-levels";
const lg={lead:1, bst:2, bstOn:true, fx:1, fxOn:false, par:"amp", ref:-1, n:3, reamp:false, sel:null, leads:{}, own:{}, ownB:{}, snd:{}};
try { const o=JSON.parse(localStorage.getItem(LM_KEY)||"{}"); for (const k in lg) if (o[k]!==undefined && (lg[k]===null || typeof o[k]===typeof lg[k])) lg[k]=o[k]; } catch(e){}
const lgSave=()=>{ try { localStorage.setItem(LM_KEY,JSON.stringify(lg)); } catch(e){} };
let lm={busy:false, stop:false, skip:null, msg:"", devs:null, dev:"", rows:[], target:null, stage:"pick", now:null, count:0, total:0, pick:false, more:false,
  ctx:null, stream:null, meter:null, onHit:null, di:null, rec:null, get reamp(){ return lg.reamp; }, get n(){ return lg.n; }};
const lmPar=()=>lg.par==="patch"?"PATCH LEVEL":"AMP LEVEL", lmSigned=v=>(v>0?"+":v<0?"−":"")+Math.abs(v), lm1=v=>(v>=0?"+":"−")+Math.abs(v).toFixed(1);
const lmOff=r=>lg.own[r.slot]!==undefined ? lg.own[r.slot] : lg.leads[r.slot] ? lg.lead : 0; // dB above the common loudness
const lmSnd=r=>lg.snd[r.slot]!==undefined ? !!lg.snd[r.slot] : !!r.boost;                    // the drive belongs to the sound of the preset, it is no boost
const lmBst=r=>lg.bstOn && !lmSnd(r) ? (lg.ownB[r.slot]!==undefined ? lg.ownB[r.slot] : lg.bst) : null; // dB the boost adds, null = leave it
const lmTol=()=>lg.reamp ? .3 : .7;
// Common loudness: the chosen preset or the middle of all, but not more than the quietest one can reach with its LEVEL at 100.
function lmTarget(rows, ref){
  const R=rows.filter(r=>r.pts.length); if (!R.length) return null;
  const f=R.find(r=>r.slot===ref); if (f) return f.pts[0].db-lmOff(f);
  return Math.min(lmMedian(R.map(r=>r.pts[0].db-lmOff(r))), ...R.map(r=>lmMaxDb(r.pts,r.nam)-lmOff(r)));
}
function lmRefresh(){ const o=document.querySelector(".pedal[data-id='LEVELS']"); if (o) o.replaceWith(renderLevels()); }
function lmSay(t){ lm.msg=t; const m=document.getElementById("lmMsg"); if (m) m.textContent=t; }
// iOS refuses audio input while the page's audio session is set to playback only (MIDIWeb seems to set it so), so ask for both directions first.
function lmSession(){
  const a=navigator.audioSession; if (!a) return;
  try { const was=a.type; if (was!=="play-and-record") a.type="play-and-record"; diag("Audio session: "+was+" → "+a.type); } catch(e){ diag("Audio session: "+e.message); }
}
async function lmDevices(){
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ toast("✗ This browser gives the page no audio input. Update MIDIWeb, or use Chrome or Edge on a computer.","bad"); return; }
  try {
    lmSession(); const s=await navigator.mediaDevices.getUserMedia({audio:true}); s.getTracks().forEach(t=>t.stop());
    lm.devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audioinput" && d.deviceId!=="default" && d.deviceId!=="communications");
    const t=lm.devs.find(d=>/trident|nme-?5|nux/i.test(d.label)); if (!lm.devs.some(d=>d.deviceId===lm.dev)) lm.dev=(t||lm.devs[0]||{deviceId:""}).deviceId;
    diag("Audio inputs: "+(lm.devs.map(d=>d.label).join(", ")||"none"));
  } catch(e){ toast("✗ Audio input: "+e.message,"bad"); diag("Audio input: "+e.message); }
  lmRefresh();
}
async function lmOpen(){
  lmClose();
  // The browser's voice processing would level the signal by itself, so it must be off.
  lmSession(); lm.stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:lm.dev?{exact:lm.dev}:undefined, echoCancellation:false, noiseSuppression:false, autoGainControl:false, channelCount:{ideal:2}}});
  const tr=lm.stream.getAudioTracks()[0], g=tr.getSettings ? tr.getSettings() : {};
  if (g.autoGainControl===true || g.noiseSuppression===true) throw new Error("the browser keeps its automatic volume on for this input");
  tr.onended=()=>{ lm.stop=true; if (lm.skip) lm.skip("audio input disconnected"); };
  lm.ctx=new AudioContext(); await lm.ctx.resume(); lm.meter=new LmMeter(lm.ctx.sampleRate);
  const src=lm.ctx.createMediaStreamSource(lm.stream), sp=lm.ctx.createScriptProcessor(1024,2,1);
  sp.onaudioprocess=ev=>{
    const b=ev.inputBuffer, chs=[]; for (let c=0;c<b.numberOfChannels;c++) chs.push(b.getChannelData(c));
    if (lm.rec) lm.rec.push(Float32Array.from(chs[0]));
    const r=lm.meter.push(chs); if (r && lm.onHit) lm.onHit(r);
    const now=Date.now(); if (now-(lm.tv||0)>90){ lm.tv=now; const m=document.getElementById("lmBar"); if (m) m.style.width=Math.max(0,Math.min(100,(lm.meter.live+60)/60*100))+"%"; }
  };
  src.connect(sp); sp.connect(lm.ctx.destination); lm.node=sp; // the node's output stays silent
  diag("Listening: "+tr.label+", "+lm.ctx.sampleRate+" Hz");
}
function lmClose(){
  if (lm.node) lm.node.onaudioprocess=null; if (lm.stream) lm.stream.getTracks().forEach(t=>{ t.onended=null; t.stop(); });
  if (lm.ctx) lm.ctx.close().catch(()=>{}); if (lm.play) lm.play.close().catch(()=>{});
  lm.node=lm.stream=lm.ctx=lm.meter=lm.play=null; lm.rec=null;
}
function lmHit(timeout){ // waits for one strum; rejects on Stop, resolves null on Skip
  return new Promise((res,rej)=>{
    let t=null; const done=()=>{ clearTimeout(t); lm.onHit=null; lm.skip=null; if (lm.meter) lm.meter.disarm(); };
    lm.onHit=r=>{ done(); res(r); };
    lm.skip=why=>{ done(); why==="skip" ? res(null) : rej(new Error(why||"stopped")); };
    if (timeout) t=setTimeout(()=>{ done(); rej(new Error("no sound came back from the pedal"+(lm.sys ? " – choose the Trident as the audio output in Control Center, or turn the automatic mode off and strum" : ""))); }, timeout);
    lm.meter.arm();
  });
}
async function lmRun(fn){
  if (lm.busy || !output) return;
  if (lp && (lp.play || lp.rec || lp.pend || (lp.on && !lp.start))){ toast("✗ Stop the looper and the drums first, they would be measured too","bad"); return; }
  const home=curSlot; lm.busy=true; lm.stop=false; lm.pick=false; lmRefresh(); const top=document.querySelector(".pedal[data-id='LEVELS']"); if (top) (top.closest(".tbox")||top).scrollIntoView({block:"start",behavior:"smooth"});
  const tails=tpOk() && tp.v30 && tp.tails; if (tails) tpSend(12,0); // an old reverb ringing on would be measured with the next preset
  try { await lmOpen(); await fn(); }
  catch(e){ if (e.message!=="stopped") toast("✗ Level match: "+e.message,"bad"); diag("Level match: "+e.message); lmSay(e.message==="stopped"?"Stopped.":"Stopped: "+e.message); }
  await lmReampEnd(); // also after a stop or an error while the chord was being recorded
  if (tails && output){ tpSend(12,1); tpSend(0); }
  lm.rows.forEach(r=>r.now=false); lm.now=null; lmClose(); lm.onHit=lm.skip=null; lm.busy=false;
  if (output){ output.send([0xC0,home]); scheduleRead(300); } // back to the stored sound
  lmRefresh();
}
// ---------- Measuring one state of a preset ----------
const lmCtl=(id,b)=>{ const m=modelOf(id,blockStateFrom(id,b).model); return m && ["LEVEL","D.LEVEL","VOLUME","OUTPUT","MIX"].map(l=>m.controls.find(c=>c.label===l)).find(Boolean); };
function lmRow(slot, b){
  const s=blockStateFrom("AMP",b), m=modelOf("AMP",s.model), patch=lg.par==="patch", ctl=patch ? DATA.patchLevel : m && m.controls.find(c=>c.label==="LEVEL"), o=DATA.exp.off, ex=EXP_MODULES[b[o]];
  const r={slot, name:presetName(b), data:b.slice(0,182), ctl, amp:s.enabled?(m?m.name:"?"):"amp off", boost:blockStateFrom("BST",b).enabled, nam:!patch && !!m && m.nam!==undefined, v0:ctl?b[ctl.off]:0,
    pts:[], adj:{}, fx:{}, cache:{}, why:""};
  if (!patch && !s.enabled) r.why="amp is off"; else if (!ctl) r.why="unknown amp"; else if (!r.v0) r.why=lmPar()+" is 0";
  if (ex && (ex[0]==="VOLUME" || (ex[0]==="AMP" && ex[1][b[o+1]]==="LEVEL"))) r.exp=true;
  return r;
}
const lmState=(r,en)=>{ const o={}; for (const id of ["BST",...LM_FXB]) o[id]=blockStateFrom(id,r.data).enabled; if (!lmSnd(r)) o.BST=false; return Object.assign(o,en); }; // stored state, a boost is off
function lmSet(r, c, v){ if (v===r.data[c.off]) delete r.adj[c.off]; else r.adj[c.off]={row:c.row,v,label:c.label||"PATCH LEVEL"}; }
async function lmGo(r, st){ // selects the preset, switches its blocks and turns the knobs in the edit buffer
  for (let k=0;k<3;k++){
    if (lm.stop) throw new Error("stopped"); if (!output) throw new Error("pedal disconnected");
    await waitIdle(); output.send([0xC0,r.slot]); await sleep(350); await waitIdle();
    if (await readSlot()!==r.slot) continue;
    for (const o in r.adj){ output.send([0xB0,ccFor(r.adj[o].row),r.adj[o].v&0x7F]); await sleep(15); }
    for (const id in st) if (blockStateFrom(id,r.data).enabled!==st[id]){ output.send([0xB0,ccFor(DATA.blocks[id].enableRow),st[id]?127:0]); await sleep(15); }
    await sleep(120); await waitIdle(); const b=(await request(CMD.CURRENT)).slice(7,-1);
    if (Object.keys(r.adj).every(o=>b[o]===r.adj[o].v) && Object.keys(st).every(id=>blockStateFrom(id,b).enabled===st[id])){ await sleep(250); return; }
  }
  throw new Error("the pedal did not take the settings for preset "+sn(r.slot));
}
async function lmMeasure(r, st, text){ // loudness in dB, null = skipped
  const key=JSON.stringify([st,r.adj]); if (r.cache[key]!==undefined) return r.cache[key];
  await lmGo(r, st); const n=lm.reamp ? 1 : lm.n, got=[]; lm.now=r.slot; lmRefresh();
  while (got.length<n){
    lmSay(sn(r.slot)+" "+r.name+" · "+text+(lm.reamp ? "" : " – strum"+(n>1?" "+(got.length+1)+" of "+n:"")+", then mute"));
    const p=lmHit(lm.reamp?6000:0); p.catch(()=>{}); if (lm.reamp){ await sleep(350); lmPlay(); }
    const h=await p; if (!h) return null;
    if (await readSlot()!==r.slot) throw new Error("the preset was changed on the pedal");
    if (h.peak>=.999) r.clip=true; got.push(h.db); if (lm.reamp) await sleep(900);
  }
  const db=lmMedian(got); r.spread=Math.max(r.spread||0,Math.max(...got)-Math.min(...got)); lm.count++; lmProgress();
  diag("Levels "+sn(r.slot)+" "+text+": "+db.toFixed(1)+" LUFS "+JSON.stringify(r.adj)); return r.cache[key]=db;
}
function lmEstimate(rows){ // how many measurements a run takes, roughly
  let n=0; for (const r of rows){ if (r.why) continue; n+=2; if (lg.fxOn) n+=LM_FXB.length+1; if (lmBst(r)!==null) n+=2; } return n;
}
// ---------- The three goals ----------
async function lmFx(r){ // an effect that adds too much gets a lower LEVEL; none is ever turned up
  for (const id of LM_FXB){
    const st=on=>lmState(r,{[id]:on}), nm=BLOCK_NAME[id]||id, off=await lmMeasure(r,st(false),nm+" off"); if (off===null) return; const on=await lmMeasure(r,st(true),nm+" on"); if (on===null) return;
    const c=lmCtl(id,r.data), f=r.fx[id]={was:on-off, now:on-off, v0:c?r.data[c.off]:0}; f.v=f.v0;
    if (f.now<=lg.fx+.3) continue; if (!c){ f.no=true; continue; }
    const pts=[{v:f.v0,db:f.now}];
    for (let k=0;k<3;k++){
      const v=Math.min(lmLevelFor(pts,lg.fx,false), Math.min(...pts.map(q=>q.v))-1); if (v<1 || v>=pts[0].v && k) break;
      lmSet(r,c,v); const a=await lmMeasure(r,st(true),nm+" at "+c.label+" "+v); if (a===null) break; const b=await lmMeasure(r,st(false),nm+" off"); if (b===null) break;
      pts.unshift({v,db:a-b}); if (a-b<=lg.fx+.3) break;
    }
    const best=pts.find(q=>q.db<=lg.fx+.3)||pts.reduce((x,y)=>y.db<x.db?y:x); f.v=best.v; f.now=best.db; lmSet(r,c,best.v);
  }
}
async function lmLevel(r){
  const want=lm.target+lmOff(r), pts=[]; let v=r.v||r.v0;
  for (let k=0;k<4;k++){
    lmSet(r,r.ctl,v); const db=await lmMeasure(r,lmState(r),lmPar()+" "+v); if (db===null) break; pts.unshift({v,db});
    if (Math.abs(db-want)<=lmTol()) break; const nv=lmLevelFor(pts,want,r.nam); if (pts.some(q=>q.v===nv)) break; v=nv;
  }
  if (!pts.length) return; const best=pts.reduce((a,b)=>Math.abs(b.db-want)<Math.abs(a.db-want)?b:a); r.v=best.v; r.db=best.db; lmSet(r,r.ctl,best.v); r.short=want-best.db>1 && best.v>=100;
}
async function lmBoost(r){
  const add=lmBst(r); r.bst=null; if (add===null || r.db===undefined) return; const c=lmCtl("BST",r.data); if (!c) return;
  const pts=[]; let v=r.adj[c.off]?r.adj[c.off].v:r.data[c.off];
  for (let k=0;k<4;k++){
    lmSet(r,c,Math.max(1,v)); const db=await lmMeasure(r,lmState(r,{BST:true}),"boost at "+c.label+" "+v); if (db===null) break; pts.unshift({v,db:db-r.db});
    if (Math.abs(pts[0].db-add)<=lmTol()) break; const nv=lmLevelFor(pts,add,false); if (pts.some(q=>q.v===nv)) break; v=nv;
  }
  if (!pts.length) return; const best=pts.reduce((a,b)=>Math.abs(b.db-add)<Math.abs(a.db-add)?b:a);
  r.bst={v0:r.data[c.off],v:best.v,was:pts[pts.length-1].db,now:best.db,want:add,label:c.label}; lmSet(r,c,Math.max(1,best.v));
}
async function lmBegin(){ // first pass: how loud every preset is now
  await lmLoad(); const bad=lm.rows.filter(r=>r.why).length; lm.rows=lm.rows.map(r=>lmRow(r.slot,r.data)); lm.target=null; lm.stage="measure"; lm.count=0; lm.total=lmEstimate(lm.rows); if (bad===lm.rows.length) throw new Error("none of these presets can be measured");
  if (lm.reamp) await lmReampPrepare();
  for (const r of lm.rows) if (!r.why){ const db=await lmMeasure(r,lmState(r),"as it is now"); if (db===null) r.why="skipped"; else { r.pts=[{v:r.v0,db}]; } }
  lmPlan(); lm.stage="plan"; lm.now=null; lmSay("Measured. The rings show where each preset is now.");
}
function lmPlan(){ const R=lm.rows.filter(r=>!r.why && r.pts.length); lm.target=lmTarget(R,lg.ref); for (const r of R){ r.v=lmLevelFor(r.pts,lm.target+lmOff(r),r.nam); r.done=false; r.bst=null; } }
async function lmAdjust(){ // second pass: effects first, because they change the loudness of the preset, then the preset, then its boost
  lm.stage="adjust"; if (lm.reamp && !lm.play) await lmReampPrepare();
  for (const r of lm.rows){ if (r.why || !r.pts.length) continue; r.adj={}; r.fx={}; if (lg.fxOn) await lmFx(r); await lmLevel(r); await lmBoost(r); r.done=true; lmRefresh(); }
  lm.stage="ready"; lm.now=null; lmSay("Done. Nothing is stored yet.");
}
const lmStart=()=>lmRun(async()=>{ await lmBegin(); if (lm.reamp) await lmAdjust(); }), lmTune=()=>lmRun(lmAdjust);
async function lmLoad(){ // reads the chosen presets, so that the board knows their names and which of them are stored with the drive on
  for (const s of lmSel()){
    const o=lm.rows.find(r=>r.slot===s); if (o && lm.stage==="pick" && !lm.busy) continue;
    await waitIdle(); const b=(await request(CMD.PRESET, OP_READ, [s,0,0,0,0,0,0,0], 1500)).slice(7,-1); if (b.length<182) throw new Error("preset "+sn(s)+" cannot be read");
    lm.rows=lm.rows.filter(r=>r.slot!==s).concat(lmRow(s,b));
  }
  lm.rows=lm.rows.filter(r=>lmSel().includes(r.slot)).sort((a,b)=>a.slot-b.slot);
}
const lmSel=()=>{ if (!lg.sel || !lg.sel.length){ const b=curSlot-curSlot%3; lg.sel=[b,b+1,b+2]; } return lg.sel.filter(i=>i<slotCount).sort((a,b)=>a-b); };
let lmLoading=false;
async function lmFill(){ // fills missing rows in the background
  if (lmLoading || lm.busy || !output || lm.stage!=="pick" || openId!=="LEVELS" || lmSel().every(s=>lm.rows.some(r=>r.slot===s))) return; lmLoading=true;
  try { await lmLoad(); } catch(e){ diag("Levels: "+e.message); } lmLoading=false; if (!lm.busy) lmRefresh();
}
const lmChanges=r=>Object.keys(r.adj||{}).filter(o=>r.adj[o].v!==r.data[o]);
async function lmSave(btn){
  if (lm.busy || backupBusy || !output) return; const L=lm.rows.filter(r=>r.done && lmChanges(r).length); if (!L.length){ toast("Nothing to change","ok"); return; }
  lm.busy=true; let ok=0; const bad=[];
  try {
    const presets=await readAllPresets(n=>{ btn.textContent="Backing up "+n+" / "+slotCount+"…"; });
    const b={format:"trident-remote-backup",version:1,created:new Date().toISOString(),device:"NUX NME-5",presets};
    storeBackup(b); if (!loadStoredBackups().some(x=>x.created===b.created)) await exportBackup(b);
    for (const r of L){
      btn.textContent="Saving "+sn(r.slot)+"…"; const d=bytesOf(presets[r.slot].data);
      if (d.some((x,i)=>x!==r.data[i])){ bad.push(sn(r.slot)); diag("Levels "+sn(r.slot)+": the stored preset changed since it was measured, not saved"); continue; }
      for (const o of lmChanges(r)) d[o]=r.adj[o].v;
      if (await writePreset(r.slot,d)){ ok++; r.data=d; r.saved=true; } else bad.push(sn(r.slot));
    }
    toast(bad.length?"✗ Not saved: "+bad.join(", "):"✓ Saved in "+ok+(ok===1?" preset":" presets"), bad.length?"bad":"ok");
    lmSay(bad.length?"Not saved: "+bad.join(", "):"Saved. A backup of the presets from before is in the PRESETS card.");
  } catch(e){ toast("✗ Save failed: "+e.message,"bad"); diag("Levels save: "+e.message); }
  lm.busy=false; if (output){ output.send([0xC0,curSlot]); scheduleRead(300); } refreshBackupCard(); lmRefresh();
}
// ---------- Automatic run: one recorded chord is played through every preset (USB routing REAMP) ----------
function lmPlay(){ const s=lm.play.createBufferSource(), b=lm.play.createBuffer(1,lm.di.d.length,lm.di.fs); b.copyToChannel(lm.di.d,0); s.buffer=b; s.connect(lm.play.destination); s.start(); }
async function lmRoute(m){ if (!await writeGlobalSet({8:(gset[8]&0xF0)|m},"Routing = "+["NORMAL","DRY OUT","REAMP"][m])) throw new Error("the pedal did not change the USB routing"); }
async function lmReampPrepare(){
  if (!gset) await readGlobal(); if (!gset) throw new Error("the USB routing cannot be read");
  lm.home=gset[8]&0x0F;
  const outs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audiooutput"), o=outs.find(d=>/trident|nme-?5|nux/i.test(d.label) && d.deviceId!=="default" && d.deviceId!=="communications");
  // iPhone and iPad let no page choose the output: the system itself plays into the connected USB device, so there the page just plays.
  lm.sys=!!navigator.audioSession && !(o && AudioContext.prototype.setSinkId);
  if (!lm.sys){ if (!o) throw new Error("the Trident is not among the audio outputs"); if (!AudioContext.prototype.setSinkId) throw new Error("this browser cannot play into the Trident"); }
  diag("Playing into: "+(lm.sys ? "the output chosen by the system" : o.label)+" (outputs: "+(outs.map(d=>d.label).join(", ")||"none listed")+")");
  if (!lm.di){
    await lmRoute(1); await sleep(400); lm.rec=[]; lmSay("Recording the chord – strum once and let it ring for 2 seconds");
    const h=await lmHit(0); await sleep(500); const parts=lm.rec, fs=lm.ctx.sampleRate; lm.rec=null; if (!h) throw new Error("stopped");
    const all=new Float32Array(parts.reduce((n,p)=>n+p.length,0)); let k=0; for (const p of parts){ all.set(p,k); k+=p.length; }
    const d=all.slice(Math.max(0,all.length-Math.round(fs*2.3))), f=Math.round(fs*.03); for (let i=0;i<f;i++){ d[i]*=i/f; d[d.length-1-i]*=i/f; }
    if (h.peak>=.999) throw new Error("the chord clips – turn RECORDING LEVEL down"); lm.di={d,fs};
  }
  await lmRoute(2); lm.play=new AudioContext({sampleRate:lm.di.fs}); if (!lm.sys) await lm.play.setSinkId(o.deviceId); await lm.play.resume(); await sleep(400);
}
async function lmReampEnd(){ if (lm.home===undefined) return; const h=lm.home; lm.home=undefined; lm.rec=null; if (output && gset && (gset[8]&0x0F)!==h) await lmRoute(h).catch(e=>toast("✗ Set the USB routing back by hand (Pedal settings)","bad")); }

// ---------- Card: goals, board, run ----------
function lmProgress(){ const p=document.getElementById("lmProg"); if (p) p.style.width=Math.min(100,lm.count/Math.max(1,lm.total)*100)+"%"; }
function lmChanged(meas){ lgSave(); if (meas){ lm.stage="pick"; lm.target=null; lm.msg=""; lm.rows=lm.rows.map(r=>lmRow(r.slot,r.data)); } else if (lm.rows.some(r=>r.pts.length)){ lmPlan(); lm.stage="plan"; lm.msg="Goals changed. Adjust once more."; } lmRefresh(); }
// Small pictures of the goals: bars are presets, the line is the common loudness
function lmIcon(k){
  const bar=(x,h,c)=>`<rect x="${x}" y="${40-h}" width="9" height="${h}" rx="2" fill="${c}"/>`, A="#8fd3a8", L="#ffc26b", R="#ff7a5c";
  const g={eq:[0,1,2,3].map(i=>bar(6+15*i,22,A)).join(""), lead:[0,1,2,3].map(i=>i===2?bar(6+15*i,32,L):bar(6+15*i,22,A)).join("")+`<text x="40.5" y="7" font-size="9" text-anchor="middle" fill="${L}">★</text>`,
    bst:[0,1,2,3].map(i=>bar(6+15*i,22,A)+`<rect x="${6+15*i}" y="9" width="9" height="8" rx="2" fill="${R}"/>`).join(""),
    fx:`<path d="M4 18H16V11H27V18H39V14H50V18H62" fill="none" stroke="${A}" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 10H62" stroke="${R}" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M4 40V18M62 40V18" stroke="${A}" stroke-width="1" opacity=".4"/>`}[k];
  return `<svg viewBox="0 0 66 42" aria-hidden="true">${g}${k==="fx"?"":'<path d="M2 18H64" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 3"/>'}</svg>`;
}
function lmGoal(k, title, text, val, min, max, set, on, toggle){
  const c=el("div",{class:"lmgoal "+k+(on===false?" off":"")}), ic=el("div",{class:"lmic"}); ic.innerHTML=lmIcon(k);
  const h=el("div",{class:"lmgt"},el("b",{},title),el("span",{},text)); c.append(ic,h);
  if (val!==null){
    const v=el("b",{class:"lmgv"},"+"+val+" dB"), b=(t,d,a)=>{ const x=el("button",{type:"button","aria-label":title+": "+a},t); x.disabled=lm.busy||on===false||val+d<min||val+d>max; x.onclick=()=>set(val+d); return x; };
    c.append(el("div",{class:"lmst"},b("−",-1,"less"),v,b("+",1,"more")));
  }
  if (toggle){ const w=el("label",{class:"sw"}), i=el("input",{type:"checkbox","aria-label":title}); i.checked=on; i.disabled=lm.busy; i.onchange=()=>toggle(i.checked); w.append(i,el("span")); c.append(w); }
  return c;
}
const lmX=db=>(Math.max(LM_LO,Math.min(LM_HI,db))-LM_LO)/(LM_HI-LM_LO)*100;
function lmPuck(cls, label, name, db, lo, hi, commit){ // draggable point on the ruler, also with the arrow keys
  const p=el("button",{type:"button",class:"lmpuck "+cls,role:"slider","aria-label":name,"aria-valuemin":lo,"aria-valuemax":hi,"aria-valuenow":db,"aria-valuetext":lmSigned(db)+" dB",style:"left:"+lmX(db)+"%"},label);
  if (lm.busy){ p.disabled=true; return p; }
  let v=db, moved=false; const at=e=>{ const q=p.parentNode.getBoundingClientRect(); return Math.max(lo,Math.min(hi,Math.round((e.clientX-q.left)/q.width*(LM_HI-LM_LO)+LM_LO))); };
  p.onpointerdown=e=>{ e.preventDefault(); p.focus(); p.setPointerCapture(e.pointerId); moved=false; p.classList.add("drag"); };
  p.onpointermove=e=>{ if (!p.classList.contains("drag")) return; const n=at(e); if (n!==v){ v=n; moved=true; p.style.left=lmX(v)+"%"; p.dispatchEvent(new CustomEvent("lmmove",{detail:v})); } };
  p.onpointerup=p.onpointercancel=()=>{ p.classList.remove("drag"); if (moved) commit(v); };
  p.onkeydown=e=>{ const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]; if (!d) return; e.preventDefault(); const n=Math.max(lo,Math.min(hi,v+d)); if (n!==v){ lm.focus=[name]; commit(n); } };
  return p;
}
function lmLane(slot){
  const r=lm.rows.find(x=>x.slot===slot)||{slot,name:names[slot]||"",pts:[],adj:{},fx:{}}, off=lmOff(r), add=lmBst(r), tot=off+(add||0), wasLead=!!lg.leads[slot];
  const L=el("div",{class:"lmlane"+(lm.now===slot?" now":"")+(r.why?" out":"")}), star=el("button",{type:"button",class:"lmstar"+(wasLead?" on":""),"aria-pressed":wasLead,"aria-label":"Lead preset "+sn(slot),title:"Lead preset: louder than the others"},"★");
  star.disabled=lm.busy; star.onclick=()=>{ if (wasLead) delete lg.leads[slot]; else lg.leads[slot]=1; delete lg.own[slot]; lmChanged(); };
  const h=el("div",{class:"lmh"},star,el("b",{},sn(slot)),el("span",{class:"lmn"},r.name||names[slot]||"—"));
  if (r.data && lg.bstOn){ const s=lmSnd(r), b=el("button",{type:"button",class:"lmmode"+(s?"":" on"),title:s?"The drive belongs to this sound and stays as it is. Tap to use it as a boost.":"The drive is a boost for this preset. Tap if it belongs to the sound."},s?"⚡ part of the sound":"⚡ boost"); b.disabled=lm.busy; b.onclick=()=>{ lg.snd[slot]=s?0:1; delete lg.ownB[slot]; lmChanged(true); }; h.append(b); }
  L.append(h);
  const t=el("div",{class:"lmtrack"}); for (let d=LM_LO;d<=LM_HI;d++) t.append(el("i",{class:d?"":"z",style:"left:"+lmX(d)+"%"}));
  if (r.why){ t.append(el("span",{class:"lmwhy"},r.why)); L.append(t); return L; }
  const arrow=el("em",{class:"lmarr",style:`left:${lmX(off)}%;width:${lmX(tot)-lmX(off)}%`}); if (add) t.append(arrow);
  if (lm.target!==null && r.pts.length){
    const ring=(db,c,n)=>{ const k=el("span",{class:"lmring "+c+(db<LM_LO?" lo":db>LM_HI?" hi":""),style:"left:"+lmX(db)+"%",title:n+" "+lm1(db)+" dB"}); t.append(k); };
    if (!r.done) ring(r.pts[0].db-lm.target,"","now"); else { ring(r.db-lm.target,"ok","measured"); if (r.bst) ring(r.db+r.bst.now-lm.target,"ok b","with the boost"); }
  }
  const main=lmPuck("p",lmSigned(off),"Loudness of "+sn(slot),off,LM_LO,6,v=>{ if (v===(wasLead?lg.lead:0)) delete lg.own[slot]; else lg.own[slot]=v; lmChanged(); }); t.append(main);
  if (add!==null){
    const b=lmPuck("b","+"+add,"Boost of "+sn(slot),tot,off,Math.min(LM_HI,off+6),v=>{ const n=v-off; if (n===lg.bst) delete lg.ownB[slot]; else lg.ownB[slot]=n; lmChanged(); });
    b.addEventListener("lmmove",e=>{ const n=e.detail-off; b.textContent="+"+n; arrow.style.width=lmX(e.detail)-lmX(off)+"%"; }); t.append(b);
    main.addEventListener("lmmove",e=>{ main.textContent=lmSigned(e.detail); b.style.left=lmX(e.detail+add)+"%"; arrow.style.left=lmX(e.detail)+"%"; });
  } else main.addEventListener("lmmove",e=>{ main.textContent=lmSigned(e.detail); });
  L.append(t);
  // what was found and what will change
  const c=el("div",{class:"lmc"}), chip=(txt,k)=>c.append(el("span",{class:"lmchip"+(k?" "+k:"")},txt)), miss=.8;
  if (r.done){
    const e=r.db-(lm.target+off); chip((r.v!==r.v0?lmPar()+" "+r.v0+" → "+r.v:"loudness fits"), Math.abs(e)>miss?"w":r.v!==r.v0?"c":"k"); if (Math.abs(e)>miss) chip(lm1(e)+" dB off"+(r.short?", "+lmPar()+" is at 100":""),"w");
    for (const id of LM_FXB){ const f=r.fx[id]; if (!f) continue; if (f.v!==f.v0) chip(id+" "+lm1(f.was)+" → "+lm1(f.now)+" dB ("+f.v0+" → "+f.v+")",f.now>lg.fx+.5?"w":"c"); else if (f.no) chip(id+" "+lm1(f.was)+" dB, it has no level knob","w"); else chip(id+" "+lm1(f.was)+" dB",f.now>lg.fx+.5?"w":"k"); }
    if (r.bst){ const b=r.bst, d=b.now-b.want; chip("BST "+lm1(b.now)+" dB"+(b.v!==b.v0?" ("+b.label+" "+b.v0+" → "+b.v+")":""), Math.abs(d)>miss?"w":b.v!==b.v0?"c":"k"); if (d<-miss && b.v>=100) chip("the amp is already saturated – more is not possible with the boost","w"); }
    if (r.saved && !lmChanges(r).length) chip("✓ saved","k");
  } else if (lm.target!==null && r.pts.length) chip("now "+lm1(r.pts[0].db-lm.target)+" dB");
  if (r.data && !r.done && !lmSnd(r) && r.boost && lg.bstOn) chip("stored with the drive on, so it starts boosted");
  if (r.clip) chip("the recording clips – turn RECORDING LEVEL down","w"); if (r.spread>3 && !lg.reamp) chip("strums differ by "+r.spread.toFixed(0)+" dB","w");
  if (c.childNodes.length) L.append(c); return L;
}
function renderLevels(){
  const p=pedalShell("LEVELS","LEVELS",["#23402f","#15281d"],true,[el("div",{class:"mname"},"Loudness of presets")]); p.querySelector(".led").style.visibility="hidden";
  const body=el("div",{class:"pb lmcard"}), btn=(t,f,c)=>{ const b=el("button",{type:"button",class:"lmbig "+(c||"")},t); b.onclick=f; return b; }, sec=t=>el("div",{class:"lmsec"},t);
  if (openId!=="LEVELS"){ p.append(body); return p; }
  const sel=lmSel(); lmFill();
  // while it runs, the instruction stays on top and the goals step aside
  if (lm.busy){
    const st=el("button",{type:"button"},"Stop"), sk=el("button",{type:"button"},"Skip"); sk.onclick=()=>{ if (lm.skip) lm.skip("skip"); }; st.onclick=()=>{ lm.stop=true; if (lm.skip) lm.skip("stopped"); };
    body.append(el("div",{class:"lmrun"},el("div",{id:"lmMsg",role:"status"},lm.msg),el("div",{class:"lmmeter"},el("div",{id:"lmBar"})),el("div",{class:"lmprog"},el("div",{id:"lmProg"})),el("div",{class:"lmrow"},...(lg.reamp?[]:[sk]),st)));
    requestAnimationFrame(lmProgress);
  }
  // 1 goals
  if (!lm.busy) body.append(sec("WHAT YOU WANT"));
  const upd=(k,v)=>{ lg[k]=v; lmChanged(); }, ref=lg.ref>=0&&sel.includes(lg.ref);
  if (!lm.busy) body.append(el("div",{class:"lmgoals"},
    lmGoal("eq","Equal",ref?"All presets as loud as "+sn(lg.ref):"All presets equally loud",null),
    lmGoal("lead","Lead ★","Presets with a star stand out",lg.lead,1,6,v=>upd("lead",v)),
    lmGoal("bst","Boost ⚡","BST lifts any preset by",lg.bst,1,6,v=>upd("bst",v),lg.bstOn,v=>upd("bstOn",v)),
    lmGoal("fx","Effects","FX MOD DLY RVB add at most",lg.fx,0,4,v=>upd("fx",v),lg.fxOn,v=>upd("fxOn",v))));
  // 2 board
  const pk=el("button",{type:"button",class:"lmlink"},lm.pick?"Done":"Choose presets"); pk.disabled=lm.busy; pk.onclick=()=>{ lm.pick=!lm.pick; lmRefresh(); };
  body.append(el("div",{class:"lmbar"},sec("YOUR PRESETS · "+sel.length),pk));
  if (lm.pick){
    const g=el("div",{class:"lmpick"}), all=(t,f)=>{ const b=el("button",{type:"button"},t); b.onclick=()=>{ lg.sel=f(); lmChanged(true); }; return b; }, N=[...Array(slotCount).keys()], b0=curSlot-curSlot%3;
    for (let b=0;b<slotCount/3;b++){ const w=el("div",{class:"lmbank"},el("small",{},String(b+1).padStart(2,"0"))); for (let i=0;i<3;i++){ const s=3*b+i, on=sel.includes(s), x=el("button",{type:"button",class:on?"on":"","aria-pressed":on,title:slotLabel(s),"aria-label":slotLabel(s)},"ABC"[i]); x.onclick=()=>{ lg.sel=on?sel.filter(q=>q!==s):[...sel,s]; if (!lg.sel.length) lg.sel=[s]; lmChanged(true); }; w.append(x); } g.append(w); }
    g.onscroll=()=>{ lm.sy=g.scrollTop; }; requestAnimationFrame(()=>{ g.scrollTop=lm.sy||0; });
    body.append(el("div",{class:"lmall"},all("This bank",()=>[b0,b0+1,b0+2]),all("Two banks",()=>N.slice(b0,b0+6)),all("All with a name",()=>{ const q=N.filter(i=>names[i]); return q.length?q:N; })),g);
  }
  const board=el("div",{class:"lmboard"}), sc=el("div",{class:"lmscale"}); for (let d=LM_LO;d<=LM_HI;d+=1) sc.append(el("span",{style:"left:"+lmX(d)+"%",class:d?"":"z"},d%3?"":lmSigned(d)+(d===LM_HI?" dB":""))); board.append(sc); sel.forEach(s=>board.append(lmLane(s))); body.append(board);
  const ex=lm.rows.filter(r=>r.exp && sel.includes(r.slot)); if (ex.length) body.append(el("div",{class:"note"},"The EXP pedal changes the volume in "+(ex.length===sel.length?"these presets":ex.map(r=>sn(r.slot)).join(", "))+". Leave it fully forward while measuring."));
  body.append(el("div",{class:"lmkey"},el("span",{},el("i",{class:"p"}),"loudness of the preset"),...(lg.bstOn?[el("span",{},el("i",{class:"b"}),"with the boost")]:[]),el("span",{},el("i",{class:"r"}),lm.stage==="ready"||lm.stage==="adjust"?"measured":"now"),el("span",{class:"t"},"Drag the points to change a single preset.")));
  if (lm.busy){ p.append(body); return p; }
  // 3 run
  const rows=sel.map(s=>lm.rows.find(r=>r.slot===s)||{slot:s}), n=lmEstimate(rows), has=lm.rows.filter(r=>r.pts.length && !r.why), L=has.filter(r=>r.done && lmChanges(r).length);
  if (lm.msg) body.append(el("div",{id:"lmMsg",role:"status",class:"lmmsg"},lm.msg));
  if (lm.stage==="ready" || (lm.stage==="plan" && has.some(r=>r.done))){
    if (L.length){ const k=L.reduce((a,r)=>a+lmChanges(r).length,0), s=confirmButton("Save "+k+(k===1?" change":" changes")+" in "+L.length+(L.length===1?" preset":" presets"),"Tap again: overwrite "+L.map(r=>sn(r.slot)).slice(0,6).join(", ")+(L.length>6?"…":""),()=>lmSave(s)); s.classList.add("lmbig"); body.append(s,el("div",{class:"note"},"All presets are backed up on this device first.")); }
    else if (lm.stage==="ready") body.append(el("div",{class:"note"},"Everything already fits, nothing to save."));
  }
  if (lm.stage==="plan"){ body.append(btn("Adjust "+has.length+(has.length===1?" preset":" presets"),lmTune,"pri")); }
  body.append(sec(has.length?"MEASURE AGAIN":"MEASURE"));
  const way=(v,ic,t,x)=>{ const b=el("button",{type:"button",class:"lmway"+(lg.reamp===v?" on":""),"aria-pressed":lg.reamp===v},el("span",{class:"i"},ic),el("b",{},t),el("span",{},x)); b.onclick=()=>{ lg.reamp=v; lgSave(); lmRefresh(); }; return b; };
  const min=Math.max(1,Math.round(n*(lg.reamp?4.5:lg.n*3.5+2)/60));
  body.append(el("div",{class:"lmways"}, way(true,"🔁","The page plays for me","You strum one chord, it is sent through every preset over USB. Most accurate, experimental."), way(false,"🎸","I strum","The page tells you when. "+lg.n+(lg.n===1?" strum":" strums")+" for each measurement.")));
  if (!lm.devs) body.append(btn("Allow audio input",lmDevices,"pri"));
  else {
    const s=el("select",{"aria-label":"Audio input"}); lm.devs.forEach(d=>s.append(el("option",{value:d.deviceId},d.label||"Input"))); s.value=lm.dev; s.onchange=()=>{ lm.dev=s.value; lm.di=null; };
    body.append(s); if (!lm.devs.length) body.append(el("div",{class:"note"},"No audio input found."));
    const go=btn("Start · about "+n+" measurements, "+min+" min",lmStart,has.length?"":"pri"); go.disabled=!lm.devs.length||!output; body.append(go);
  }
  const d=el("details",{class:"lmmore"}); d.open=lm.more; d.ontoggle=()=>{ lm.more=d.open; }; d.append(el("summary",{},"More choices"));
  const seg=(t,o,v,f)=>{ const g=el("div",{class:"lmseg",role:"group","aria-label":t}); o.forEach(([k,x])=>{ const b=el("button",{type:"button",class:k===v?"on":"","aria-pressed":k===v},x); b.onclick=()=>f(k); g.append(b); }); return el("div",{class:"lmopt"},el("span",{},t),g); };
  const rf=el("select",{"aria-label":"Match to"}); rf.append(el("option",{value:-1},"the middle of the chosen presets")); sel.forEach(i=>rf.append(el("option",{value:i},slotLabel(i)))); rf.value=String(ref?lg.ref:-1); rf.onchange=()=>{ lg.ref=+rf.value; lmChanged(); };
  d.append(seg("Turn this knob",[["amp","AMP LEVEL"],["patch","PATCH LEVEL"]],lg.par,k=>{ lg.par=k; lmChanged(true); }), el("div",{class:"note"},lg.par==="patch"?"Works with the amp off too, but it also changes a looper in the S/R.":"A looper in the S/R keeps its volume. Presets with the amp off are left out."),
    el("div",{class:"lmopt"},el("span",{},"Match to"),rf), seg("Strums",[[1,"1"],[3,"3"],[5,"5"]],lg.n,k=>{ lg.n=k; lgSave(); lmRefresh(); }));
  if (lm.di) d.append(btn("Record a new chord next time",()=>{ lm.di=null; lmRefresh(); }));
  if (Object.keys(lg.own).length+Object.keys(lg.ownB).length) d.append(btn("Put all points back to the goals above",()=>{ lg.own={}; lg.ownB={}; lmChanged(); }));
  body.append(d, el("div",{class:"note"},"Stop the looper first. Unsaved edits of the current preset are lost, because the page switches presets."));
  p.append(body); if (lm.focus){ const f=lm.focus[0]; lm.focus=null; requestAnimationFrame(()=>{ const q=[...document.querySelectorAll(".lmpuck")].find(x=>x.getAttribute("aria-label")===f); if (q) q.focus(); }); }
  return p;
}
