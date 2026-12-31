// ---------- NAM slots (NEW LIGHT version 18) ----------
// Nine amp models (CC values 29-37) that play a NAM A2-Lite capture. A capture is one 7680-byte file: 128-byte header + 1871 weights in
// the order of the TONE3000 Cortex-M7 engine. It is sent like "10 01": F0 43 58 70 72 01 <pack3(offset32, 128 bytes)> F7, ack 72 03 (02 = part,
// 03 = done). "72 01" with offset 0x52440000+slot reads the stored header back (72 02 <slot> <pack3(128 bytes)>). The pedal must report
// version 18 (byte 0 of the looper reply) before anything is sent: older versions would take the message for something else.
// NEW LIGHT version 20 adds six drive slots in the BST block (CC values 12-17), played by the effects processor. The same file, slot numbers 16-21.
const NAM_CMD=0x72, DRV_FIRST=12, DRV_N=6, DRV_SLOT=16, NAM_FIRST=29, NAM_N=9, NAM_FILE=7680, NAM_NW=1871;
// TONE3000 publishable key of this page (t3k_pub_…). It is public by design. Empty = the page asks for one.
const T3K_KEY="t3k_pub_cBzjPgV7RX9fe5yDvAEvl5JJIayti13-", T3K="https://www.tone3000.com", T3K_REDIRECT=location.origin+location.pathname;
const T3K_LOGO="/*T3KLOGO*/", T3K_MARK="/*T3KMARK*/";
const NAM_GEAR=["","amp","amp-cab","pedal","outboard","cab","space","experimental"], NAM_LIC=["","t3k","cc-by","cc-by-sa","cc-by-nc","cc-by-nc-sa","cc-by-nd","cc-by-nc-nd","cco"];
const GEAR_TXT={amp:"Amp head","amp-cab":"Amp + cab",pedal:"Pedal",outboard:"Outboard",cab:"Cabinet",space:"Space",experimental:"Experimental"};
const LIC_TXT={t3k:"T3K license",cco:"CC0"}, LIC_URL={"cc-by":"by","cc-by-sa":"by-sa","cc-by-nc":"by-nc","cc-by-nc-sa":"by-nc-sa","cc-by-nd":"by-nd","cc-by-nc-nd":"by-nc-nd"};
let namSlots=null, namBusy=false, namMsg="", namPick=null, namSplash=false, namWaitPop=false, namName=null;
const store={get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }, set(k,v){ try { v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v)); } catch(e){} }};
function namNames(){ DATA.blocks.AMP.models.forEach(m=>{ if (m.nam===undefined) return; const s=namSlots&&namSlots[m.nam]; m.slotName=s&&!s.empty?s.name:""; m.name="NAM "+(m.nam+1)+(m.slotName?" · "+m.slotName:s?" · empty":""); });
  DATA.blocks.BST.models.forEach(m=>{ if (m.drv===undefined) return; const s=namSlots&&namSlots[DRV_SLOT+m.drv]; m.slotName=s&&!s.empty?s.name:""; m.name="NAM DRIVE "+(m.drv+1)+(m.slotName?" · "+m.slotName:s?" · empty":""); });
  if (DATA.blocks.NAM) DATA.blocks.NAM.models.forEach(m=>{ const x=DATA.blocks.BST.models.find(b=>b.drv===m.drv); m.slotName=x.slotName; m.name=x.name; }); }
const namOk=()=>cfw && lp && lp.ver>=18, drvOk=()=>cfw && lp && lp.ver>=20;
const slotOk=s=>s<DRV_SLOT?namOk():drvOk(), slotTxt=s=>s<DRV_SLOT?"NAM "+(s+1):"NAM DRIVE "+(s-DRV_SLOT+1);
const drvIdx=model=>model>=DRV_FIRST && model<DRV_FIRST+DRV_N ? model-DRV_FIRST+DRV_SLOT : -1;
const namIdx=model=>model>=NAM_FIRST && model<NAM_FIRST+NAM_N ? model-NAM_FIRST : -1;
(()=>{ const A=DATA.blocks.AMP, base=A.models.find(m=>m.id===28); for (let i=0;i<NAM_N;i++) A.models.push({...base, id:NAM_FIRST+i, name:"NAM "+(i+1), nam:i, custom:true}); })();
(()=>{ const B=DATA.blocks.BST, base=B.models.find(m=>m.id===2); for (let i=0;i<DRV_N;i++) B.models.push({...base, id:DRV_FIRST+i, name:"NAM DRIVE "+(i+1), drv:i, custom:true, ver:20}); })();

// ---- file format ----
function namLite(j){ // picks the A2-Lite part of a .nam file
  if (!j || typeof j!=="object") throw new Error("this is not a NAM file");
  const c=[]; if (j.architecture==="SlimmableContainer") for (const s of j.config?.submodels||[]) c.push(s.model); else c.push(j);
  const m=c.find(x=>x && x.architecture==="WaveNet" && Array.isArray(x.weights) && x.weights.length===NAM_NW);
  if (!m) throw new Error(j.architecture==="SlimmableContainer" || j.architecture==="WaveNet" || j.architecture==="LSTM" ? "this capture has no A2 Lite version – pick an A2 capture" : "this is not a NAM file");
  const rate=m.sample_rate||j.sample_rate||48000; if (Math.abs(rate-48000)>1) throw new Error("the capture is made for "+rate+" Hz, the pedal needs 48000 Hz");
  const w=Float32Array.from(m.weights); if (w.some(x=>!Number.isFinite(x))) throw new Error("the file is damaged");
  return {w, meta:{...(m.metadata||{}), ...(j.metadata||{})}};
}
const NAM_K=[...Array(14).fill(6),15,15,...Array(7).fill(6)], NAM_D=[1,3,7,17,41,101,239,1,3,7,17,41,101,239,1,13,1,3,7,17,41,101,239];
function namPack(w){ // same as nam_a2lite_load_weights()
  const o=new Float32Array(NAM_NW); let s=0, d=0;
  const conv=(ci,co,t)=>{ for (let i=0;i<co;i++) for (let j=0;j<ci;j++) for (let k=0;k<t;k++) o[d+(k*ci+j)*co+i]=w[s++]; d+=ci*co*t; };
  const copy=n=>{ for (let i=0;i<n;i++) o[d++]=w[s++]; };
  conv(1,3,1); for (const k of NAM_K){ conv(3,3,k); copy(3); conv(1,3,1); conv(3,3,1); copy(3); }
  conv(3,1,16); copy(2);
  if (s!==NAM_NW || d!==NAM_NW) throw new Error("internal: weight count"); return o;
}
function namRun(w, x){ // plain A2-Lite forward pass, only to measure the loudness
  let p=0; const C=3, rd=n=>{ const a=w.subarray(p,p+n); p+=n; return a; }, re=rd(3), L=[];
  for (let l=0;l<23;l++){ const K=NAM_K[l], cv=rd(9*K), cb=rd(3), mx=rd(3), l1=rd(9), lb=rd(3), n=(K-1)*NAM_D[l]+1; L.push({K,D:NAM_D[l],cv,cb,mx,l1,lb,n,h:new Float64Array(n*C),q:0}); }
  const hd=rd(48), hb=w[p++], hs=w[p++], hh=new Float64Array(48); let hq=0; const y=new Float32Array(x.length);
  for (let t=0;t<x.length;t++){ const v=x[t]; let h0=re[0]*v, h1=re[1]*v, h2=re[2]*v, s0=0, s1=0, s2=0;
    for (const a of L){ const H=a.h, n=a.n, q=a.q, cv=a.cv, K=a.K; H[q*3]=h0; H[q*3+1]=h1; H[q*3+2]=h2; let z0=a.cb[0]+a.mx[0]*v, z1=a.cb[1]+a.mx[1]*v, z2=a.cb[2]+a.mx[2]*v;
      for (let k=0;k<K;k++){ let i=q-(K-1-k)*a.D; if (i<0) i+=n; i*=3; const u=H[i], e=H[i+1], f=H[i+2];
        z0+=cv[k]*u+cv[K+k]*e+cv[2*K+k]*f; z1+=cv[3*K+k]*u+cv[4*K+k]*e+cv[5*K+k]*f; z2+=cv[6*K+k]*u+cv[7*K+k]*e+cv[8*K+k]*f; }
      a.q=q+1===n?0:q+1; if (z0<0) z0*=.01; if (z1<0) z1*=.01; if (z2<0) z2*=.01; s0+=z0; s1+=z1; s2+=z2; const m=a.l1;
      h0+=m[0]*z0+m[1]*z1+m[2]*z2+a.lb[0]; h1+=m[3]*z0+m[4]*z1+m[5]*z2+a.lb[1]; h2+=m[6]*z0+m[7]*z1+m[8]*z2+a.lb[2]; }
    hh[hq*3]=s0; hh[hq*3+1]=s1; hh[hq*3+2]=s2; let o=hb;
    for (let k=0;k<16;k++){ const i=((hq-(15-k)+16)&15)*3; o+=hd[k]*hh[i]+hd[16+k]*hh[i+1]+hd[32+k]*hh[i+2]; } hq=(hq+1)&15; y[t]=o*hs; }
  return y;
}
// A speaker cuts everything above about 5 kHz. Measured with quiet noise, captures with a cab have 7-9 kHz more than 24 dB below 1-3 kHz,
// captures without one less than 9 dB below. Dark high-gain heads can look like a cab too, so this decides only when the type is not known.
function namHasCab(w){
  const pre=6400, L=2048, M=8, x=new Float32Array(pre+L*M); let s=1; for (let i=pre;i<x.length;i++){ s=(Math.imul(s,1103515245)+12345)&0x7fffffff; x[i]=.003*(s/0x3fffffff-1); }
  const y=namRun(w,x).subarray(pre), band=(a,b)=>{ let e=0, n=0; for (let f=a;f<b;f*=1.03,n++){ const k=2*Math.PI*f/48000; for (let q=0;q<M;q++){ let c=0, d=0; for (let i=0;i<L;i++){ const v=y[q*L+i]*(1-Math.cos(2*Math.PI*i/L)); c+=v*Math.cos(k*i); d+=v*Math.sin(k*i); } e+=c*c+d*d; } } return e/n; };
  return 10*Math.log10(band(7000,9000)/band(1000,3000))<-16;
}
const namCab=o=>o.gear==="amp-cab" || ((!o.gear||o.gear==="experimental") && !!o.cab); // the stated type wins, also for slots stored earlier
// Measured on the pedal, 30 Dec 2026: a DRY OUT recording at RECORDING LEVEL 50 reaches full scale at about +7 dBu (±1.5 dB). In front of the model
// the pedal multiplies that signal by 1.7965 (its input trim) and by 0.22041, so +7 dBu arrive there as -8.05 dBFS.
const NAM_IN=0.22041, NAM_TRIM=1.7965, PEDAL_DBU=7, NAM_REF=PEDAL_DBU-20*Math.log10(NAM_IN*NAM_TRIM); // 15.05
function namLevels(w, meta, withCab, drive){ // drive: as loud as the bypassed guitar plus 4 dB; amp: all captures equally loud
  const dbu=Number(meta.input_level_dbu), cal=meta.input_level_dbu!=null && Number.isFinite(dbu) && dbu>-20 && dbu<40;
  const g=cal ? Math.min(10,Math.max(.1,Math.pow(10,(NAM_REF-dbu)/20))) : 1, pre=6400, n=16000, x=new Float32Array(pre+n); let dry=0;
  for (let i=0;i<n;i++){ const t=i/48000; let s=0; for (const q of [110,164.8,220,277.2]) s+=.06*Math.sin(2*Math.PI*q*t+q)*Math.exp(-2.5*t)+.03*Math.sin(4*Math.PI*q*t)*Math.exp(-6*t); x[pre+i]=s*NAM_IN*g; if (i>=2400) dry+=s*s; }
  const y=namRun(w,x).subarray(pre+2400); let m=0,e=0; for (const v of y) m+=v; m/=y.length; for (const v of y) e+=(v-m)*(v-m);
  const rms=Math.sqrt(e/y.length); if (!(rms>1e-7) || !Number.isFinite(rms)) throw new Error("the capture gives no sound");
  return {in:g, out:Math.min(500,(drive?1.6*Math.sqrt(dry/y.length):withCab?.06:.075)/rms), dbu:cal?dbu:null};
}
const namOld=s=>{ const g=Math.min(10,Math.max(.1,Math.pow(10,(NAM_REF-s.dbu)/20))); return s.in>0 && 20*Math.log10(g/s.in)>1; };
const ascii=(s,n)=>String(s||"").normalize("NFKD").replace(/[^\x20-\x7E]/g,"").replace(/\s+/g," ").trim().slice(0,n);
function namFile(slot, w, lv, info){ // w=null clears the slot
  const f=new Uint8Array(NAM_FILE), dv=new DataView(f.buffer), str=(o,s,n)=>{ s=ascii(s,n); for (let i=0;i<s.length;i++) f[o+i]=s.charCodeAt(i); };
  if (w){ const p=namPack(w); for (let i=0;i<NAM_NW;i++) dv.setFloat32(128+4*i,p[i],true); }
  let s=0; for (let o=128;o<NAM_FILE;o+=4){ s=(s+dv.getUint32(o,true))>>>0; s=((s<<1)|(s>>>31))>>>0; }
  f.set([0x4E,0x41,0x4D,0x31]); dv.setUint32(4,NAM_FILE,true); dv.setUint32(8,slot,true); dv.setUint32(12,1,true); dv.setFloat32(16,lv?lv.in:1,true); dv.setFloat32(20,lv?lv.out:1,true);
  dv.setUint32(24,s,true); dv.setUint32(28,w?0:1,true);
  if (w){ str(32,info.name,12); dv.setUint32(48,info.tone||0,true); dv.setUint32(52,info.model||0,true); f[56]=Math.max(0,NAM_GEAR.indexOf(info.gear||"")); f[57]=Math.max(0,NAM_LIC.indexOf(info.license||"")); f[58]=lv.dbu===null?0:1; f[59]=info.cab?1:0; dv.setInt16(60,Math.round((lv.dbu||0)*100),true); str(64,info.by,23); str(88,info.title,39); }
  return f;
}
function namParse(b){
  const dv=new DataView(Uint8Array.from(b).buffer), str=(o,n)=>{ let s=""; for (let i=0;i<n && b[o+i]>=32 && b[o+i]<127;i++) s+=String.fromCharCode(b[o+i]); return s; };
  if (b.length<128 || dv.getUint32(0,true)!==0x314D414E || dv.getUint32(28,true)&1) return {empty:true};
  return {empty:false,name:str(32,12),tone:dv.getUint32(48,true),model:dv.getUint32(52,true),gear:NAM_GEAR[b[56]]||"",license:NAM_LIC[b[57]]||"",dbu:b[58]?dv.getInt16(60,true)/100:null,cab:b[59]===1,by:str(64,23),title:str(88,39),in:dv.getFloat32(16,true),sum:dv.getUint32(24,true)};
}

// ---- pedal ----
async function namRead(slot){
  const r=await request(NAM_CMD,0x01,pack3([slot,0,0x44,0x52]),1500);
  if (r[5]!==OP_REPLY || r[6]!==slot || r.length<200) throw new Error("unexpected reply");
  return unpack3(r.slice(7,-1));
}
async function namLoadList(){
  if (!namOk() || namBusy) return; namBusy=true; const a=[];
  try { await waitIdle(); for (const i of [...Array(NAM_N).keys(),...(drvOk()?[...Array(DRV_N).keys()].map(k=>DRV_SLOT+k):[])]){ let s=null; for (let t=0;t<2 && !s;t++) try { s=namParse(await namRead(i)); } catch(e){ if (t) diag(slotTxt(i)+": "+e.message); } a[i]=s; } namSlots=a; diag("NAM slots: "+Object.keys(a).map(i=>(i<DRV_SLOT?+i+1:"D"+(i-DRV_SLOT+1))+"="+(!a[i]?"?":a[i].empty?"—":a[i].name)).join(", ")); }
  catch(e){ diag("NAM slots: "+e.message); }
  namBusy=false; namNames(); if (blob) render(curSlot);
}
async function namSend(slot, f){
  for (let t=0;;t++){
    try {
      let r=null;
      for (let o=0;o<NAM_FILE;o+=128){ r=await request(NAM_CMD,0x01,pack3([o&255,o>>8,0,0,...f.subarray(o,o+128)]),o+128<NAM_FILE?1500:5000); refreshNam("Sending to "+slotTxt(slot)+"… "+Math.round((o+128)/NAM_FILE*100)+" %"); }
      if (r[6]!==3) throw new Error("the pedal did not finish the transfer");
      await sleep(1500); // the sound chip stores the capture
      const b=await namRead(slot); if (b.slice(0,128).some((v,i)=>v!==f[i])) throw new Error("the pedal did not store the capture");
      return namParse(b);
    } catch(e){ diag("NAM transfer: "+e.message); if (t || !output) throw e; await sleep(400); }
  }
}
async function namUpload(slot){
  if (!namPick || !namPick.w || namBusy) return;
  if (!slotOk(slot)){ toast("✗ This needs NEW LIGHT version "+(slot<DRV_SLOT?18:20),"bad"); return; }
  namBusy=true; refreshNam("Measuring the level…"); await sleep(30);
  try {
    await waitIdle(); const p=namPick, cab=namCab(p.info), lv=namLevels(p.w,p.meta,cab,slot>=DRV_SLOT), info={...p.info,cab,name:ascii(namName!==null?namName:p.info.name,12)||slotTxt(slot).slice(0,12)};
    const f=namFile(slot,p.w,lv,info), s=await namSend(slot,f);
    if (!namSlots) namSlots=[]; namSlots[slot]=s; if (p.img && info.tone){ const c=store.get("t3k-img")||{}; c[info.tone]=p.img; store.set("t3k-img",c); }
    diag(slotTxt(slot)+" = \""+info.name+"\", input "+(20*Math.log10(lv.in)).toFixed(1)+" dB, output "+(20*Math.log10(lv.out)).toFixed(1)+" dB");
    toast("✓ "+info.name+" loaded into "+slotTxt(slot),"ok"); namPick=null; namName=null; namMsg="";
  } catch(e){ toast("✗ NAM: "+e.message,"bad"); namMsg="Not loaded: "+e.message; }
  namBusy=false; namNames(); if (blob) render(curSlot); scheduleRead(300);
}
async function namClear(slot){
  if (namBusy || !slotOk(slot)) return; namBusy=true;
  try { await waitIdle(); const s=await namSend(slot,namFile(slot,null)); if (namSlots) namSlots[slot]=s; toast("✓ "+slotTxt(slot)+" is empty","ok"); namMsg=""; } catch(e){ toast("✗ NAM: "+e.message,"bad"); }
  namBusy=false; namNames(); if (blob) render(curSlot);
}
async function namOpenFile(file){
  try { const j=JSON.parse(await file.text()), {w,meta}=namLite(j), base=file.name.replace(/\.[^.]*$/,""), g={amp:"amp",amp_cab:"amp-cab",amp_pedal_cab:"amp-cab",pedal:"pedal",studio:"outboard"}[meta.gear_type]||"";
    namPick={w,meta,info:{name:ascii(base,12).toUpperCase(),title:ascii(meta.name||base,39),by:ascii(meta.modeled_by,23),gear:g,license:"",tone:0,model:0,cab:namHasCab(w)}}; namName=null; namMsg=""; }
  catch(e){ namPick=null; namMsg="File not loaded: "+(e instanceof SyntaxError?"this is not a NAM file":e.message); }
  refreshNam();
}

// ---- TONE3000 (Select flow, OAuth with PKCE) ----
const t3kKey=()=>T3K_KEY||store.get("t3k-key")||"";
const t3kB64=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"");
const ses={get(k){ try { return sessionStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v); } catch(e){} }};
let t3kState=null, t3kPop=null, t3kRefresh=null;
// Suggested tones: [tone, part of the capture's name, name on the pedal, what it is good for, cab in the pedal]; a plain text starts a group.
// OFF = the capture has a cab with real microphones in it. Chosen by downloads, comments and the error of the A2-Lite size, which the pedal plays.
const NAM_PICKS=["CLEAN",
  [246,"Norm Bright","TWIN CLEAN","Fender Twin · clean, jazz, ambient","TWIN 212"],
  [127,"Ch1 Low","JC120 CLEAN","Roland JC-120 · clean for chorus","JAZZ 212"],
  [4658,"","TWO-ROCK","Two-Rock SSS · clean, blues","EVL 112"],
  "CRUNCH",
  [6289,"CRANCKED - Fender","DELUXE 65","Fender Deluxe Reverb 1965, cranked · blues, indie","BLACK 112"],
  [90842,"","TWEED DELUXE","Fender Tweed Deluxe 1957 · warm, raw","OFF"],
  [110434,"","HC-30","Matchless HC-30, AC30 family · edge of breakup, worship","OFF"],
  [124373,"","JTM100","Marshall JTM-100 1967 · open plexi crunch, tight bass","OFF"],
  [65578,"","PLEXI 69","Marshall JMP-50 Plexi 1969 · fat classic rock","OFF"],
  [76690,"Smallbox","SMALLBOX","Friedman BE-100, plexi channel · crunch, rock","GREEN 412"],
  "LEAD",
  [98643,"","JMP 2203","Marshall JMP 2203 1975 (JCM800) with a boost · hard rock, solos","OFF"],
  [121614,"","JUBILEE","Marshall Silver Jubilee 1987 · singing rock lead","OFF"],
  [108393,"","SLO-100","Soldano SLO-100 · warm, smooth lead","OFF"],
  [76690,"HBE","FRIEDMAN HBE","Friedman BE-100, HBE channel · modern lead","HBE 412"],
  [41228,"Mark IIC+ Rock","MARK IIC+","Mesa Mark IIC+ · focused lead","CALI 112"],
  [30435,"OD_FORD_6_S","DUMBLE OD","Dumble ODS · singing low gain","EVL 112"],
  "HIGH GAIN",
  [2014,"RED - NORMAL - G5.0","6505 LEAD","Peavey 6505 · tight high gain","V30 412"],
  [45026,"RHYTHM #2","DUAL RECTO","Mesa Dual Rectifier · thick high gain","RECT 412"]];
// Suggested pedals for the drive slots
const DRV_PICKS=[
  [6782,"Tube Screamer 808 Drive","TS808","Ibanez TS808 · mid boost, solos"],
  [2599,"KLON 2","KLON","Klon Centaur · light overdrive"],
  [5054,"T-12_00 G-9_00","BLUES DRIVER","Boss BD-2 · open overdrive"],
  [5197,"D-7_00 HP","OCD","Fulltone OCD · amp-like drive"],
  [38560,"T5_V10_G7","DS-1","Boss DS-1 · distortion"],
  [37818,"T-5 S-5","OP-AMP MUFF","EHX Op-Amp Big Muff · fuzz"]];
let namLink=null, namPicksOpen=false; // namLink = tone from the address ?tone=246&model=Norm+Bright&name=TWIN+CLEAN
const namKey=x=>String(x||"").toLowerCase().replace(/[^a-z0-9]/g,"");
async function t3kTone(id, want){ // a tone and its A2 captures; want = {model, name}
  const t=await t3kGet("/tones/"+encodeURIComponent(id)+"?architecture=2"), ms=[]; for (let p=1;p<=10;p++){ const m=await t3kGet("/models?tone_id="+t.id+"&architecture=2&page="+p+"&page_size=100"); ms.push(...m.data); if (p>=(m.total_pages||1)) break; }
  if (!ms.length) throw new Error("this tone has no A2 capture");
  const k=namKey(want&&want.model), hit=k?ms.find(m=>namKey(m.name).includes(k)):null; if (k && !hit) diag("TONE3000: capture \""+want.model+"\" not found, using the first one");
  namPick={tone:t,models:ms,sel:(hit||ms[0]).id,img:(t.images||[])[0]||"",info:{}}; namName=want&&want.name&&(hit||!k)?want.name:null; await t3kModel(namPick.sel);
}
async function t3kGetTone(id, want){ // signed in: straight from TONE3000; otherwise its page asks for the sign-in and checks the access
  if (store.get("t3k-tok")){
    refreshNam("Loading from TONE3000…");
    try { await t3kTone(id,want); return; } catch(e){ diag("TONE3000: "+e.message); namPick=null; if (store.get("t3k-tok")){ toast("✗ TONE3000: "+e.message,"bad"); refreshNam("TONE3000: "+e.message); return; } refreshNam("Please sign in to TONE3000 again."); return; }
  }
  t3kBrowse({id,want});
}
// Browsers on iPhone and iPad (MIDIWeb) open a blank tab for window.open but return no handle to it, so the user is left on about:blank. iPadOS reports itself as a Mac.
const t3kSameTab=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const T3K_FILE=location.protocol==="file:"||!location.host, T3K_FILE_TXT="TONE3000 cannot return to a page opened from a file. Open the editor on its web address, or download the .nam file from tone3000.com and use Open .nam file.";
async function t3kBrowse(load, gears){ if (T3K_FILE){ namSplash=false; refreshNam(T3K_FILE_TXT); return; } if (!load || !load.id) load=null;
  let popup=null; if (!t3kSameTab()){ ses.set("t3kpop","1"); popup=window.open("","t3k_select","width=480,height=720"); ses.set("t3kpop",null); } // opened inside the tap, otherwise browsers block it
  try {
    const v=t3kB64(crypto.getRandomValues(new Uint8Array(32))), st=t3kB64(crypto.getRandomValues(new Uint8Array(16))), ch=t3kB64(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))));
    t3kState={v,st,want:load&&load.want}; ses.set("t3k",JSON.stringify(t3kState));
    const u=T3K+"/api/v1/oauth/authorize?"+new URLSearchParams({client_id:t3kKey(),redirect_uri:T3K_REDIRECT,response_type:"code",code_challenge:ch,code_challenge_method:"S256",state:st,...(load?{prompt:"load_tone",tone_id:String(load.id)}:{prompt:"select_tone",preview:"true"}),format:"nam",architecture:"2",gears:gears||"amp_amp-cab_pedal",menubar:"true"});
    if (popup && !popup.closed){ t3kPop=popup; popup.location.href=u; namWaitPop=true; refreshNam(load?"Sign in to TONE3000 in the other window…":"Pick a tone in the TONE3000 window…"); const iv=setInterval(()=>{ if (!namWaitPop) return clearInterval(iv); let c=true; try { c=popup.closed; } catch(e){} if (c){ clearInterval(iv); setTimeout(()=>{ if (namWaitPop){ namWaitPop=false; refreshNam(""); } },1500); } },600); }
    else location.href=u; // iPhone, iPad or a blocked pop-up: same tab, the page comes back with the tone
  } catch(e){ if (popup) popup.close(); toast("✗ TONE3000: "+e.message,"bad"); }
}
async function t3kToken(body){
  const r=await fetch(T3K+"/api/v1/oauth/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:t3kKey(),...body})});
  if (!r.ok) throw new Error("sign-in failed ("+r.status+")"); const d=await r.json(), t={a:d.access_token,r:d.refresh_token,x:Date.now()+d.expires_in*1000}; store.set("t3k-tok",t); return t;
}
async function t3kGet(path, raw){
  for (let k=0;k<2;k++){
    let t=store.get("t3k-tok"); if (!t) throw new Error("not signed in");
    if (k || t.x<Date.now()+60000){ try { t=await (t3kRefresh=t3kRefresh||t3kToken({grant_type:"refresh_token",refresh_token:t.r})); } catch(e){ store.set("t3k-tok",null); throw new Error("please sign in to TONE3000 again"); } finally { t3kRefresh=null; } }
    const r=await fetch(path.startsWith("http")?path:T3K+"/api/v1"+path,{headers:{Authorization:"Bearer "+t.a}});
    if (r.status===401 && !k) continue; if (!r.ok) throw new Error(r.status===429?"too many requests, try again in a minute":"TONE3000 answered "+r.status); return raw?r:r.json();
  }
}
async function t3kReturn(q){ // q = parameters of the redirect
  namWaitPop=false; const s=t3kState||(()=>{ try { return JSON.parse(ses.get("t3k")); } catch(e){ return null; } })(); if (!s) return; // already handled
  t3kState=null; ses.set("t3k",null);
  try {
    if (q.state!==s.st) throw new Error("the reply does not belong to this page"); if (q.canceled && !q.code){ refreshNam(""); return; } if (q.error || !q.code) throw new Error(q.error||"no reply");
    refreshNam("Loading from TONE3000…"); await t3kToken({grant_type:"authorization_code",code:q.code,code_verifier:s.v,redirect_uri:T3K_REDIRECT}); namSplash=false;
    if (!q.tone_id){ refreshNam(""); return; }
    await t3kTone(q.tone_id,s.want);
  } catch(e){ diag("TONE3000: "+e.message); namMsg=""; toast("✗ TONE3000: "+e.message,"bad"); refreshNam("TONE3000: "+e.message); }
}
async function t3kModel(id){
  const p=namPick, m=p.models.find(x=>x.id===id), t=p.tone; p.sel=id; p.w=null; refreshNam("Downloading "+m.name+"…");
  try { const {w,meta}=namLite(await (await t3kGet(m.model_url,true)).json()); if (namPick!==p || p.sel!==id) return;
    p.w=w; p.meta=meta; const u=t.user||{}; p.info={name:ascii(p.models.length>1?m.name:t.title,12).toUpperCase(),title:ascii(t.title,39),by:ascii(u.display_name||u.username,23),gear:t.gear==="full-rig"?"amp-cab":t.gear,license:t.license,tone:t.id,model:m.id,cab:namHasCab(w)}; refreshNam(""); if (!blob){ toast("✓ "+t.title+" is ready","ok"); setStatus("TONE3000: "+t.title+" is ready. Connect the pedal and choose a NAM amp or a NAM drive to load it."); } }
  catch(e){ diag("TONE3000 model: "+e.message); refreshNam("Not downloaded: "+e.message); }
}
function t3kListen(){
  const on=ev=>{ if (ev.origin && ev.origin!==location.origin) return; const d=ev.data; if (d && d.type==="t3k_oauth_callback"){ try { t3kPop?.close(); } catch(e){} t3kReturn(d); } };
  addEventListener("message",on); try { new BroadcastChannel("t3k_oauth").onmessage=on; } catch(e){}
  const q=Object.fromEntries(new URLSearchParams(location.search));
  if (/^\d{1,9}$/.test(q.tone||"") && !q.state){ namLink={id:+q.tone,model:(q.model||"").slice(0,120),name:ascii(q.name,12)}; history.replaceState(null,"",location.pathname+location.hash); setStatus("TONE3000 link: "+(namLink.name||"tone "+namLink.id)+". Connect the pedal and choose a NAM amp or a NAM drive."); return; }
  if (!q.state || !(q.code||q.error||q.canceled)) return;
  history.replaceState(null,"",location.pathname+location.hash);
  const own=(()=>{ try { return JSON.parse(ses.get("t3k")); } catch(e){ return null; } })();
  if (window.name==="t3k_select" || ses.get("t3kpop")){ const msg={type:"t3k_oauth_callback",...q}; try { if (window.opener) window.opener.postMessage(msg,location.origin); } catch(e){} try { new BroadcastChannel("t3k_oauth").postMessage(msg); } catch(e){}
    document.body.innerHTML="<p style='padding:24px;font:16px sans-serif'>Done – you can close this window.</p>"; setTimeout(()=>window.close(),150); return; }
  if (own) t3kReturn(q);
}

// ---- card ----
function licNode(l){ const t=LIC_TXT[l]||(l?l.toUpperCase().replace(/^CC-/,"CC "):""); return !t?null:LIC_URL[l]?el("a",{href:"https://creativecommons.org/licenses/"+LIC_URL[l]+"/4.0/",target:"_blank",rel:"noopener"},t):t; }
function namWho(o, img){ // where the capture comes from: picture, title, type, creator, license
  const t3=o.tone>0, sub=el("span",{}), parts=[GEAR_TXT[o.gear]||"", "NAM", o.by?"by "+o.by:"", licNode(o.license)].filter(Boolean);
  parts.forEach((p,i)=>sub.append(...(i?[" · "]:[]),p));
  const ttl=o.title||o.name;
  return el("div",{class:"namwho"}, img&&/^https:/.test(img)?el("img",{src:img,alt:"",loading:"lazy",class:"namimg"}):[], el("div",{}, t3?el("a",{class:"namttl",href:T3K+"/tones/"+o.tone,target:"_blank",rel:"noopener"},ttl):el("b",{class:"namttl"},ttl), sub), t3?el("img",{src:T3K_MARK,alt:"TONE3000",class:"t3kmark"}):[]);
}
function refreshNam(msg){ if (msg!==undefined) namMsg=msg; if (blob) document.querySelectorAll(".nambox").forEach(o=>{ const w=o.dataset.own, i=w==="NAM"?(nb?DRV_SLOT+nb.slot:-1):w==="BST"?drvIdx(blockState("BST").model):namIdx(blockState("AMP").model); if (i>=0) o.replaceWith(renderNam(i,w)); }); }
function renderNam(i, own){
  const drv=i>=DRV_SLOT, box=el("div",{class:"irbox nambox","data-slot":i,"data-own":own||(drv?"BST":"AMP")}), s=namSlots&&namSlots[i], btn=(t,f,c)=>{ const b=el("button",{type:"button",class:c||""},t); b.onclick=f; if (namBusy) b.disabled=true; return b; };
  if (!slotOk(i)){ box.append(el("div",{class:"note"},"The "+(drv?"NAM drives":"NAM slots")+" need the NEW LIGHT firmware version "+(drv?20:18)+".")); return box; }
  box.append(el("div",{class:"cl"},el("span",{},drv?slotTxt(i):"NAM SLOT "+(i+1)), el("span",{class:"val"}, !s?"":s.empty?"empty":s.name)));
  if (s && !s.empty) box.append(namWho(s,(store.get("t3k-img")||{})[s.tone]));
  if (s && !s.empty && s.dbu!==null && namOld(s)) box.append(el("div",{class:"note warn"},"⚠ This profile was loaded with the older input level, about 3 dB too low. Load it into the slot again to correct it."));
  if (drv && tp && tp.drv===2) box.append(el("div",{class:"note warn"},"⚠ Paused: "+(lp && lp.ver>=25?"the sound processor has no time left for this drive, so the guitar passes unchanged. Try it with an amp that is not a NAM amp, then switch "+(own||"BST")+" off and on.":"the effects processor has no time left for this drive in the preset, so the guitar passes unchanged. Choose a lighter type in MOD, then switch BST off and on.")));
  if (drv && s && !s.empty && s.gear && s.gear!=="pedal" && s.gear!=="experimental") box.append(el("div",{class:"note"},"This is a capture of an amp. It plays here too, but it belongs in a NAM amp slot."));
  if (!drv && s && !s.empty && namCab(s) && blockState("CAB").enabled){ const b=btn(s.gear==="amp-cab"?"⚠ Full rig: the cab is already in this capture. Tap to turn the CAB off":"This capture may already contain a cab. If it sounds dull, tap to turn the CAB off",()=>sendRow(DATA.blocks.CAB.enableRow,0,"Cab off",{check:b=>!blockStateFrom("CAB",b).enabled})); box.append(b); }
  if (namPick){
    const p=namPick, d=el("div",{class:"nampick"}); if (p.info.title) d.append(namWho(p.info,p.img)); else if (p.tone) d.append(namWho({tone:p.tone.id,title:p.tone.title,gear:p.tone.gear,by:p.tone.user?.username,license:p.tone.license},p.img));
    if (p.models && p.models.length>1){ const m=el("select",{"aria-label":"Capture"}); p.models.forEach(x=>m.append(el("option",{value:x.id},x.name))); m.value=String(p.sel); m.disabled=namBusy; m.onchange=()=>{ namName=null; t3kModel(+m.value); }; d.append(m); }
    if (p.w){ const n=el("input",{type:"text",maxlength:"12",class:"name namname",autocomplete:"off",spellcheck:"false","aria-label":"Name on the pedal"}); n.value=namName!==null?namName:p.info.name; n.oninput=()=>{ namName=n.value; };
      d.append(el("div",{class:"note"},"Name on the pedal (12 characters)"), n);
      if (drv && p.info.gear && p.info.gear!=="pedal" && p.info.gear!=="experimental") d.append(el("div",{class:"note"},"This is a capture of an amp, not of a pedal. A NAM amp slot suits it better."));
      else if (!drv && namCab(p.info)) d.append(el("div",{class:"note"},p.info.gear==="amp-cab"?"Full rig: the cab is already in this capture, so turn the pedal's CAB off.":"This capture may already contain a cab. If it sounds dull, turn the pedal's CAB off."));
      const dbu=Number(p.meta.input_level_dbu); d.append(el("div",{class:"note"},p.meta.input_level_dbu!=null&&Number.isFinite(dbu)?"The input level is matched to this capture ("+dbu.toFixed(1)+" dBu).":"This capture has no level data, the standard input level is used."));
      const go=s&&!s.empty?confirmButton("Load into "+slotTxt(i),"Tap again: replace "+s.name,()=>namUpload(i)):btn("Load into "+slotTxt(i),()=>namUpload(i),"pri"); if (namBusy) go.disabled=true; d.append(go); }
    d.append(btn("Cancel",()=>{ namPick=null; namName=null; refreshNam(""); })); box.append(d);
  } else if (namSplash){
    box.append(el("div",{class:"nampick"}, el("img",{src:T3K_LOGO,alt:"TONE3000",class:"t3klogo"}), el("div",{class:"note"},"TONE3000 is a free library of amp and pedal captures made by players. Sign in with your e-mail, pick a tone and it comes back to this slot."), btn("Continue to TONE3000",()=>{ const w=namSplash; namSplash=false; t3kBrowse(w===true?null:w,drv?"pedal":""); },"pri"), btn("Cancel",()=>{ namSplash=false; refreshNam(""); })));
  } else {
    const get=(id,want)=>{ if (store.get("t3k-tok")) t3kGetTone(id,want); else { namSplash={id,want}; refreshNam(""); } };
    if (namLink && t3kKey()) box.append(btn("Get "+(namLink.name||"the linked tone")+" from TONE3000",()=>{ const l=namLink; namLink=null; get(l.id,{model:l.model,name:l.name}); },"pri"));
    const br=btn("Browse TONE3000",()=>{ if (T3K_FILE||store.get("t3k-tok")) t3kBrowse(null,drv?"pedal":""); else { namSplash=true; refreshNam(""); } }); br.prepend(el("img",{src:T3K_MARK,alt:"",class:"t3kbtn"})); if (!t3kKey()) br.disabled=true;
    const f=el("input",{type:"file",accept:".nam,application/json",style:"display:none"}); f.onchange=()=>{ if (f.files[0]) namOpenFile(f.files[0]); };
    box.append(el("div",{class:"nambtns"}, br, btn("Open .nam file…",()=>f.click()), s&&!s.empty?(()=>{ const c=confirmButton("Clear","Tap again",()=>namClear(i)); c.classList.remove("pri"); if (namBusy) c.disabled=true; return c; })():[]), f);
    if (!t3kKey()){ const k=el("input",{type:"text",class:"name namname",placeholder:"t3k_pub_…",autocomplete:"off",spellcheck:"false","aria-label":"TONE3000 publishable key"}); box.append(el("div",{class:"note"},"To browse TONE3000, paste your publishable key (TONE3000 → Settings → API Keys, redirect URI "+T3K_REDIRECT+")."), k, btn("Store key on this device",()=>{ const v=k.value.trim(); if (!/^t3k_pub_[\w-]+$/.test(v)){ toast(/^t3k_cs_/.test(v)?"✗ This is the secret key – use the one that starts with t3k_pub_":"✗ The key starts with t3k_pub_","bad"); return; } store.set("t3k-key",v); refreshNam(""); })); }
  }
  if (namMsg) box.append(el("div",{class:"note"},namMsg));
  if (!namPick && !namSplash && t3kKey()){
    const d=el("details",{class:"nampicks"}, el("summary",{},drv?"Suggested pedals":"Suggested tones")); d.open=namPicksOpen; d.ontoggle=()=>{ namPicksOpen=d.open; };
    const list=drv?DRV_PICKS:NAM_PICKS;
    for (const pick of list){ if (typeof pick==="string"){ d.append(el("div",{class:"namgrp"},pick)); continue; }
      const [id,model,name,what,cab]=pick, twin=list.filter(x=>x[0]===id).length>1, at=namSlots?namSlots.findIndex(x=>x&&x.tone===id&&(!twin||x.name===name)):-1;
      d.append(el("div",{class:"namrow"}, el("div",{}, el("b",{},name), el("span",{},what+(cab==="OFF"?" · cab included, CAB OFF":cab?" · CAB "+cab:"")+(at>=0?" · in "+slotTxt(at):""))), btn(at>=0?"Again":"Get",()=>{ if (store.get("t3k-tok")) t3kGetTone(id,{model,name}); else { namSplash={id,want:{model,name}}; refreshNam(""); } }))); }
    box.append(d);
  }
  box.append(el("a",{class:"t3kfoot",href:T3K,target:"_blank",rel:"noopener"},"Powered by ",el("img",{src:T3K_LOGO,alt:"TONE3000"})));
  return box;
}
