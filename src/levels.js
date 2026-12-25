// ---------- Level match ----------
// Listens to the pedal's USB audio (or any other input), measures how loud each preset is (K-weighted, ITU-R BS.1770)
// and evens the presets out with the LEVEL knob of the amp or with PATCH LEVEL, whichever is chosen; only that one byte is stored.
const LM_WIN=1.5, LM_TOL=1, LM_MIN=-58, LM_RISE=10;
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
// How much louder a preset should be: its own setting plus the extra for presets stored with the boost on.
const lmOff = r => r.off+(r.boost && lm.bst>0 ? +lm.bst : 0);
// Common loudness: the middle of the presets, or lower when the quietest one could not reach it with LEVEL at 100.
function lmTarget(rows, ref){
  const R=rows.filter(r=>r.pts.length); if (!R.length) return null;
  const f=R.find(r=>r.slot===ref); if (f) return f.pts[0].db-lmOff(f);
  return Math.min(lmMedian(R.map(r=>r.pts[0].db-lmOff(r))), ...R.map(r=>lmMaxDb(r.pts,r.nam)-lmOff(r)));
}

let lm={busy:false, stop:false, skip:null, msg:"", devs:null, dev:"", sel:null, rows:[], n:3, ref:-1, par:"amp", bst:"0", target:null, stage:"pick", ctx:null, stream:null, meter:null, onHit:null, reamp:false, di:null, rec:null};
const lmPar = () => lm.par==='patch' ? 'PATCH LEVEL' : 'LEVEL';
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
async function lmPick(slot, ctl, v, noBoost){ // selects a preset and sets the level (and switches the boost off) in the edit buffer
  for (let k=0;k<3;k++){
    if (lm.stop) throw new Error("stopped"); if (!output) throw new Error("pedal disconnected");
    await waitIdle(); output.send([0xC0,slot]); await sleep(350); await waitIdle();
    if (await readSlot()!==slot) continue;
    output.send([0xB0, ccFor(ctl.row), v&0x7F]); if (noBoost) output.send([0xB0, ccFor(DATA.blocks.BST.enableRow), 0]); await sleep(120); await waitIdle();
    const b=(await request(CMD.CURRENT)).slice(7,-1);
    if (b[ctl.off]===v && !(noBoost && blockStateFrom("BST",b).enabled)){ await sleep(250); return; }
  }
  throw new Error("the pedal did not take preset "+sn(slot)+" with "+lmPar()+" "+v);
}
async function lmMeasure(r, v, text){
  await lmPick(r.slot, r.ctl, v, r.boost && lm.bst==="off");
  const n=lm.reamp ? 1 : lm.n, got=[]; r.now=true; lmRefresh();
  while (got.length<n){
    lmSay(text+sn(r.slot)+" "+r.name+(lm.reamp ? " – playing the recorded chord" : " – strum "+(got.length+1)+" of "+n+", then mute the strings"));
    const p=lmHit(lm.reamp?6000:0); p.catch(()=>{}); if (lm.reamp){ await sleep(350); lmPlay(); }
    const h=await p; if (!h){ r.now=false; return null; }
    if (await readSlot()!==r.slot) throw new Error("the preset was changed on the pedal");
    if (h.peak>=.999) r.clip=true;
    got.push(h.db); diag("Level match "+sn(r.slot)+" LEVEL "+v+": "+h.db.toFixed(1)+" LUFS, peak "+h.peak.toFixed(2));
    if (lm.reamp) await sleep(900);
  }
  r.now=false; const db=lmMedian(got); r.spread=Math.max(...got)-Math.min(...got);
  r.pts=r.pts.filter(q=>q.v!==v); r.pts.unshift({v,db}); return db;
}
async function lmRun(fn){
  if (lm.busy || !output) return;
  if (lp && (lp.play || lp.rec || lp.pend || (lp.on && !lp.start))){ toast("✗ Stop the looper and the drums first, they would be measured too","bad"); return; }
  const home=curSlot; lm.busy=true; lm.stop=false; lmRefresh();
  try { await lmOpen(); await fn(); }
  catch(e){ if (e.message!=="stopped") toast("✗ Level match: "+e.message,"bad"); diag("Level match: "+e.message); lmSay(e.message==="stopped"?"Stopped.":"Stopped: "+e.message); }
  await lmReampEnd(); // also after a stop or an error while the chord was being recorded
  lm.rows.forEach(r=>r.now=false); lmClose(); lm.onHit=lm.skip=null; lm.busy=false;
  if (output){ output.send([0xC0,home]); scheduleRead(300); } // back to the stored sound
  lmRefresh();
}
function lmRow(slot, b){
  const s=blockStateFrom("AMP",b), m=modelOf("AMP",s.model), patch=lm.par==="patch", ctl=patch ? DATA.patchLevel : m && m.controls.find(c=>c.label==="LEVEL"), o=DATA.exp.off, ex=EXP_MODULES[b[o]];
  const r={slot, name:presetName(b), data:b.slice(0,182), ctl, amp:s.enabled?(m?m.name:"?"):"amp off", boost:blockStateFrom("BST",b).enabled, pts:[], nam:!patch && !!m && m.nam!==undefined, off:0, v0:ctl?b[ctl.off]:0, why:"", note:""};
  if (!patch && !s.enabled) r.why="amp is off"; else if (!ctl) r.why="unknown amp"; else if (!r.v0) r.why=lmPar()+" is 0";
  if (ex && (ex[0]==="VOLUME" || (ex[0]==="AMP" && ex[1][b[o+1]]==="LEVEL"))) r.note="EXP pedal changes the volume – leave it fully forward";
  return r;
}
async function lmStart(){
  const slots=[...lm.sel].sort((a,b)=>a-b);
  await lmRun(async()=>{
    lm.rows=[]; lm.target=null; lm.stage="measure";
    for (const s of slots){ await waitIdle(); lmSay("Reading "+sn(s)+"…"); const b=(await request(CMD.PRESET, OP_READ, [s,0,0,0,0,0,0,0], 1500)).slice(7,-1); if (b.length<182) throw new Error("preset "+sn(s)+" cannot be read"); lm.rows.push(lmRow(s,b)); }
    if (lm.reamp) await lmReampPrepare();
    try { for (const r of lm.rows) if (!r.why && await lmMeasure(r, r.v0, "Measuring ")===null) r.why="skipped"; }
    finally { await lmReampEnd(); }
    lmPlan(); lm.stage="plan"; lmSay("Measured. Check the table, then fine-tune.");
  });
}
function lmPlan(){
  const R=lm.rows.filter(r=>!r.why && r.pts.length); lm.target=lmTarget(R, lm.ref);
  for (const r of R){ const want=lm.target+lmOff(r); r.v=lmLevelFor(r.pts,want,r.nam); r.done=false; r.res=null; r.short=lmMaxDb(r.pts,r.nam)<want-LM_TOL; }
}
async function lmTune(){
  await lmRun(async()=>{
    lm.stage="tune"; if (lm.reamp) await lmReampPrepare();
    try {
      for (const r of lm.rows){
        if (r.why || !r.pts.length) continue; const want=lm.target+lmOff(r);
        for (let k=0;k<3;k++){
          const known=r.pts.find(q=>q.v===r.v); let db=known?known.db:null;
          if (db===null){ db=await lmMeasure(r, r.v, "Checking "); if (db===null) break; }
          if (Math.abs(db-want)<=(lm.reamp?.4:LM_TOL)) break; const nv=lmLevelFor(r.pts,want,r.nam); if (nv===r.v) break; r.v=nv;
        }
        const best=r.pts.reduce((a,b)=>Math.abs(b.db-want)<Math.abs(a.db-want)?b:a); r.v=best.v; r.res=best.db-want; r.done=true; lmRefresh();
      }
    } finally { await lmReampEnd(); }
    lm.stage="ready"; lmSay("Done. Nothing is stored yet – tap Save to write the new "+lmPar()+" values.");
  });
}
async function lmSave(btn){
  if (lm.busy || backupBusy || !output) return; const L=lm.rows.filter(r=>r.done && r.v!==r.v0); if (!L.length){ toast("Nothing to change","ok"); return; }
  lm.busy=true; let ok=0; const bad=[];
  try {
    const presets=await readAllPresets(n=>{ btn.textContent="Backing up "+n+" / "+slotCount+"…"; });
    const b={format:"trident-remote-backup",version:1,created:new Date().toISOString(),device:"NUX NME-5",presets};
    storeBackup(b); if (!loadStoredBackups().some(x=>x.created===b.created)) await exportBackup(b);
    for (const r of L){
      btn.textContent="Saving "+sn(r.slot)+"…"; const d=bytesOf(presets[r.slot].data);
      if (d.some((x,i)=>x!==r.data[i])){ bad.push(sn(r.slot)); diag("Level match "+sn(r.slot)+": the stored preset changed since it was measured, not saved"); continue; }
      d[r.ctl.off]=r.v; if (await writePreset(r.slot,d)){ ok++; r.data=d; r.v0=r.v; r.saved=true; } else bad.push(sn(r.slot));
    }
    toast(bad.length?"✗ Not saved: "+bad.join(", "):"✓ "+lmPar()+" saved in "+ok+(ok===1?" preset":" presets"), bad.length?"bad":"ok");
    lmSay(bad.length?"Not saved: "+bad.join(", "):"Saved. A backup of the presets from before is in the PRESETS card.");
  } catch(e){ toast("✗ Save failed: "+e.message,"bad"); diag("Level match save: "+e.message); }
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

// ---------- Card ----------
function renderLevels(){
  const p=pedalShell("LEVELS","LEVELS",["#23402f","#15281d"],true,[el("div",{class:"mname"},"Match preset loudness")]);
  p.querySelector(".led").style.visibility="hidden";
  const body=el("div",{class:"pb"}), head=t=>el("div",{class:"cl",style:"margin-top:14px"},el("span",{},t)), btn=(t,f,c)=>{ const b=el("button",{type:"button",class:c||"",style:"width:100%;margin:6px 0;min-height:44px"},t); b.onclick=f; return b; };
  body.append(el("div",{class:"note"},"Strum the same chord in every preset. The page measures how loud each one is and changes one level so that they match."));
  if (!lm.sel){ const b=curSlot-curSlot%3; lm.sel=new Set([b,b+1,b+2]); }
  if (lm.busy){
    body.append(el("div",{id:"lmMsg",role:"status",style:"font-size:18px;font-weight:700;margin:12px 0 8px"},lm.msg), el("div",{style:"height:12px;border-radius:6px;background:#0007;overflow:hidden"},el("div",{id:"lmBar",style:"height:100%;width:0;background:var(--ok)"})));
    const row=el("div",{class:"bsrc"}); const sk=el("button",{type:"button"},"Skip this preset"), st=el("button",{type:"button"},"Stop");
    sk.onclick=()=>{ if (lm.skip) lm.skip("skip"); }; st.onclick=()=>{ lm.stop=true; if (lm.skip) lm.skip("stopped"); }; row.append(sk,st); body.append(row);
  } else {
    if (lm.msg) body.append(el("div",{id:"lmMsg",role:"status",class:"note",style:"color:var(--txt)"},lm.msg));
    body.append(head("1 · AUDIO INPUT"));
    if (!lm.devs) body.append(btn("Allow audio input",lmDevices,"pri"));
    else { const s=el("select",{"aria-label":"Audio input"}); lm.devs.forEach(d=>s.append(el("option",{value:d.deviceId},d.label||"Input"))); s.value=lm.dev; s.onchange=()=>{ lm.dev=s.value; lm.di=null; }; body.append(s); if (!lm.devs.length) body.append(el("div",{class:"note"},"No audio input found.")); }
    body.append(head("2 · PRESETS"));
    const g=el("div",{class:"irsend"});
    for (let i=0;i<slotCount;i++){ const c=el("input",{type:"checkbox"}); c.checked=lm.sel.has(i); c.onchange=()=>{ c.checked?lm.sel.add(i):lm.sel.delete(i); if (lm.ref===i && !c.checked) lm.ref=-1; lmRefresh(); }; g.append(el("label",{},c,el("span",{},slotLabel(i)))); }
    g.onscroll=()=>{ lm.sy=g.scrollTop; }; requestAnimationFrame(()=>{ g.scrollTop=lm.sy||0; }); body.append(g);
    const again=()=>{ lm.rows=[]; lm.target=null; lm.stage="pick"; lm.msg=""; };
    const ps=el("select",{"aria-label":"Level to change"}); [["amp","Change: AMP LEVEL"],["patch","Change: PATCH LEVEL"]].forEach(([v,t])=>ps.append(el("option",{value:v},t))); ps.value=lm.par; ps.onchange=()=>{ lm.par=ps.value; again(); lmRefresh(); };
    const bs=el("select",{"aria-label":"Presets with the boost on"}); [["0","Boost on: as loud as the others"],["1","Boost on: +1 dB louder"],["2","Boost on: +2 dB louder"],["3","Boost on: +3 dB louder"],["off","Ignore the boost (measure with it off)"]].forEach(([v,t])=>bs.append(el("option",{value:v},t))); bs.value=lm.bst;
    bs.onchange=()=>{ const o=lm.bst; lm.bst=bs.value; if (o==="off"||lm.bst==="off") again(); else if (lm.rows.some(r=>r.pts.length)){ lmPlan(); lm.stage="plan"; } lmRefresh(); };
    const rf=el("select",{"aria-label":"Match to"}); rf.append(el("option",{value:-1},"Match to: the middle of the ticked presets")); [...lm.sel].sort((a,b)=>a-b).forEach(i=>rf.append(el("option",{value:i},"Match to: "+slotLabel(i)))); rf.value=String(lm.ref);
    rf.onchange=()=>{ lm.ref=+rf.value; if (lm.rows.some(r=>r.pts.length)){ lmPlan(); lm.stage="plan"; } lmRefresh(); };
    body.append(head("3 · HOW TO MATCH"), rf, el("div",{class:"note"}, lm.ref<0 ? "Pick a preset here if the others should be as loud as that one." : "This preset stays as it is, the others are set to its loudness."), ps, el("div",{class:"note"}, lm.par==="patch" ? "PATCH LEVEL also changes a looper in the S/R. Works with the amp off too." : "PATCH LEVEL stays as it is, so a looper in the S/R at the end of the chain keeps its volume. Presets with the amp off are left out."), bs, el("div",{class:"note"}, lm.bst==="off" ? "The boost is switched off only while measuring. The saved preset keeps it, so it adds its own volume on top." : "Applies to presets saved with the BST block on."), el("div",{style:"height:6px"}));
    const q=el("select",{"aria-label":"Strums per preset"}); [[1,"1 strum per preset (quick)"],[3,"3 strums per preset"],[5,"5 strums per preset (most accurate)"]].forEach(([v,t])=>q.append(el("option",{value:v},t))); q.value=String(lm.n); q.onchange=()=>{ lm.n=+q.value; }; q.disabled=lm.reamp;
    const rc=el("input",{type:"checkbox",style:"width:20px;height:20px;flex:none"}); rc.checked=lm.reamp; rc.onchange=()=>{ lm.reamp=rc.checked; lmRefresh(); };
    body.append(q, el("label",{style:"display:flex;gap:8px;align-items:center;margin:10px 2px"},rc,el("span",{},"Automatic (experimental): record one chord and play it through every preset over USB")));
    if (lm.reamp && lm.di) body.append(btn("Record a new chord next time",()=>{ lm.di=null; lmRefresh(); }));
    const go=btn("Start measuring",lmStart,"pri"); go.disabled=!lm.devs||!lm.devs.length||!lm.sel.size; body.append(go, el("div",{class:"note"},"Stop the looper first. Unsaved edits of the current preset are lost, because the page switches presets."));
  }
  if (lm.rows.length){
    body.append(head("4 · RESULT"));
    const has=lm.rows.filter(r=>r.pts.length && !r.why);
    if (lm.target!==null && lm.ref>=0) body.append(el("div",{class:"note"}, has.some(r=>r.slot===lm.ref) ? "Matched to "+sn(lm.ref)+" "+(names[lm.ref]||"")+"." : sn(lm.ref)+" could not be measured, so the middle of the presets is used instead."));
    for (const r of lm.rows){
      const c=el("div",{style:"padding:9px 0;border-bottom:1px solid #ffffff14"+(r.now?";background:#ffffff14":"")}), top=el("div",{style:"display:flex;gap:8px;align-items:center"});
      top.append(el("b",{style:"flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"},sn(r.slot)+" "+r.name));
      const m=r.pts[r.pts.length-1];
      top.append(el("span",{style:"font-variant-numeric:tabular-nums;font-weight:700"}, r.why ? r.why : r.v!==undefined && lm.target!==null ? lmPar()+" "+r.v0+" → "+r.v : m ? m.db.toFixed(1)+" LUFS" : "…"));
      if (!r.why && m && !lm.busy){ const o=el("select",{"aria-label":"Louder or quieter, "+sn(r.slot),style:"width:92px;flex:none"}); [-3,-2,-1,0,1,2,3,4,5,6].forEach(v=>o.append(el("option",{value:v},(v>0?"+":"")+v+" dB"))); o.value=String(r.off); o.onchange=()=>{ r.off=+o.value; lmPlan(); lm.stage="plan"; lmRefresh(); }; top.append(o); }
      c.append(top); const t=[r.amp]; if (r.boost) t.push(lm.bst==="off"?"boost ignored":"boost on"+(lm.bst>0?" (+"+lm.bst+" dB)":"")); if (m && !r.why) t.push("measured "+m.db.toFixed(1)+" LUFS");
      if (r.saved && r.v===r.v0) t.push("✓ saved"); else if (r.done) t.push(Math.abs(r.res)<=LM_TOL ? "✓ checked, "+(r.res>=0?"+":"")+r.res.toFixed(1)+" dB off" : "still "+(r.res>0?"+":"")+r.res.toFixed(1)+" dB off");
      if (r.short) t.push("too quiet even with "+lmPar()+" 100"); if (r.clip) t.push("recording clips – turn RECORDING LEVEL down"); if (r.spread>4) t.push("strums differ by "+r.spread.toFixed(0)+" dB, measure again"); if (r.note) t.push(r.note);
      c.append(el("div",{class:"note",style:"margin:3px 0 0"},t.join(" · "))); body.append(c);
    }
    if (!lm.busy && has.length){
      body.append(el("div",{class:"note"},"Pick +1, +2 or +3 dB next to a preset that should stand out, e.g. for solos."));
      const L=has.filter(r=>r.done && r.v!==r.v0);
      if (lm.stage==="plan") body.append(btn("Fine-tune: strum again with the new LEVEL",lmTune,"pri"));
      if (L.length){ const s=confirmButton("Save "+lmPar()+" in "+L.length+(L.length===1?" preset":" presets"),"Tap again: overwrite "+L.map(r=>sn(r.slot)).slice(0,6).join(", ")+(L.length>6?"…":""),()=>lmSave(s)); s.style.cssText="width:100%;margin:6px 0;min-height:44px"; body.append(s,el("div",{class:"note"},"All presets are backed up on this device first.")); }
      else if (lm.stage==="ready") body.append(el("div",{class:"note"},"These presets already match."));
    }
  }
  p.append(body); return p;
}
