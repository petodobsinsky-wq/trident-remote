// ---------- ALTERNATE: a second effect in the same preset, TUNER and LOOPER SWITCH, one loop kept in the pedal (NEW LIGHT 39) ----------
// BST, FX, MOD, DLY and RVB can each hold a second effect. The bytes that "0C" reads are what plays now; the other one waits in the pedal.
// "15 00 4C 04 12 63" asks for the state (4D 04, since 39 bytes 26-32: has a second effect, plays it, allowed, light, looper switch, really different, hold free).
// 15 <block> <0 main, 1 second, 2 remove>, 16 <0 allowed (mask) | 1 light | 2 looper switch> <value>, 17 <preset> reads and 18 <preset> <31 x 7 bits> <5 x high bits>
// writes the stored record (4D 06), 19 <block> = the 20 bytes that do not play now (4D 07), 1A <0 state, 1 save, 2 load, 3 delete, 4 stop> = loop memory (4D 08).
const AL_ID=["BST","FX","MOD","DLY","RVB"], AL_TY=[15,16,23,26,29], AL_NT=[1,3,3,3,3], AL_RA=[42,46,112,128,145], AL_RL=[4,17,16,17,13], AL_PR=[6,10,16,22,27];
const AL_PO=[[0],[2,9,13],[2,9,12],[2,8,13],[2,5,9]], AL_PC=[[4],[6,3,4],[6,2,4],[5,4,4],[2,4,4]], AL_OF=[[1],[1,4,6],[1,10,11],[1,3,4],[1,2,4]], AL_KEY=["BOOST","FX","MOD","DELAY","REVERB"];
let al=null, alT=0, lm39=null; const alWait=new Map(), alHist=new Map();
const v39=()=>!!(cfw && lp && lp.ver>=39), alOk=()=>v39() && !!al, alJ=id=>AL_ID.indexOf(id), alHas=(k,j)=>al[k]>>j&1;
const alBytes=(b,j)=>[...b.slice(AL_TY[j],AL_TY[j]+AL_NT[j]),...Array(3-AL_NT[j]).fill(0),...b.slice(AL_RA[j],AL_RA[j]+AL_RL[j])];
const alPut=(b,j,o,on)=>{ for (let i=0;i<AL_NT[j];i++) b[AL_TY[j]+i]=on===undefined?o[i]:(o[i]&63)|on; for (let i=0;i<AL_RL[j];i++) b[AL_RA[j]+i]=o[3+i]; return b; };
// AL_OF: over USB the types of a block are numbered through all its groups, inside the pedal (records, 4D 07) every group starts at 0
const alGr=(j,o)=>j&&o[3]<3?o[3]:0;
const alSame=(j,a,b)=>{ const g=alGr(j,a); return g===alGr(j,b) && !((a[g]^b[g])&63) && [...Array(AL_PC[j][g]).keys()].every(i=>a[3+AL_PO[j][g]+i]===b[3+AL_PO[j][g]+i]); };
const alEnc=(j,o,r)=>{ const g=alGr(j,o); r[0]|=1<<j; r[1+j]=(o[g]&63)-AL_OF[j][g]|g<<6; for (let i=0;i<AL_PC[j][g];i++) r[AL_PR[j]+i]=o[3+AL_PO[j][g]+i]; };
const alValid=r=>Array.isArray(r)&&r.length===31&&r.every(x=>Number.isInteger(x)&&x>=0&&x<256)&&(r[0]&0xE0)===0xA0&&(r[0]&31)>0;
const alHex=r=>r.map(x=>x.toString(16).padStart(2,"0")).join(""), alUnhex=t=>typeof t==="string"&&/^([0-9a-f]{2}){31}$/i.test(t)?t.match(/../g).map(x=>parseInt(x,16)):null;
// a NAM block from NEW LIGHT 35 to 38 becomes the second effect of BST
const alFromNam=n=>{ if (!n) return null; const r=Array(31).fill(0); r[0]=0xA1; r[1]=11+n[1]; for (let i=0;i<4;i++) r[6+i]=n[3+i]; return r; };
// what the preset stores: the main effects in its 182 bytes, the second ones in the record
function alSplit(b){ const m=b.slice(), r=Array(31).fill(0); r[0]=0xA0; AL_ID.forEach((_,j)=>{ if (!alHas("def",j)||!al.oth[j]) return; const l=alBytes(b,j), o=al.oth[j], a=alHas("act",j); if (a) alPut(m,j,o,b[AL_TY[j]]&64); if (!alSame(j,l,o)) alEnc(j,a?l:o,r); }); return {main:m, rec:(r[0]&31)?r:null}; }
const alAsk=()=>{ tpSend(18,63); trAsk(); }, alSnap=()=>alOk()?al.act:undefined;
function alReply(d){ // d = the answer that nbReply already took apart
  if (d.length<33 || !v39()) return; const o=al, n={def:d[26],act:d[27],mask:d[28],led:d[29],loop:d[30],diff:d[31],free:d[32],wait:d[33]||0,ls:d.length>=43?[...d.slice(34,40),d[41],d[42]]:d.length>=40?d.slice(34,40):null,fac:d.length>=41?d[40]:null,tun:d[11],pre:d[20],oth:o&&o.pre===d[20]?o.oth:[]};
  if (o && Date.now()-alT<200) return; al=n;
  AL_ID.forEach((_,j)=>{ if (!alHas("def",j)) n.oth[j]=null; else if (!n.oth[j] || !o || o.act!==n.act || o.def!==n.def) tpSend(25,j); });
  if (!o){ if (blob) render(curSlot); return; }
  if (o.pre!==n.pre) alHist.clear();
  else if (o.act!==n.act){ alHist.set(o.act,{undoStack,snapA,snapB,abSide}); const h=alHist.get(n.act); alSwap=h||{undoStack:[],snapA:null,snapB:null,abSide:"A"}; }
  if (o.act!==n.act || o.def!==n.def || o.pre!==n.pre) scheduleRead(30);
  if (["def","act","mask","led","loop","tun","free","wait","fac"].some(k=>o[k]!==n[k]) && blob && !nbBusyUi()) render(curSlot);
  else lsPaint();
}
let alSwap=null; // undo and A/B belong to the effects that play; the other set comes back with them
function alAfterRead(){ if (!alSwap) return; const h=alSwap; alSwap=null; ({undoStack,snapA,snapB,abSide}=h); if (!snapA) snapA=snap(); updateTools(); }
function alOther(d){ const j=d[1]; if (!al||j>4) return; const n=d.slice(2,22); for (let i=0;i<AL_NT[j];i++) n[i]=(n[i]&64)|(n[i]&63)+AL_OF[j][i]; const c=JSON.stringify(n)!==JSON.stringify(al.oth[j]); al.oth[j]=n; if (c && blob && !nbBusyUi()) render(curSlot); }
function alSet(f,v){ alT=Date.now(); if (f===0) al.mask=v; else if (f===1) al.led=v; else if (f===3) al.wait=v; else if (f===10) al.fac=v; else al.loop=v; tpSend(22,f,v); setTimeout(()=>{ alAsk(); refreshSettings(); },260); }
function alGo(id,on){ const j=alJ(id), first=!alHas("def",j); if (alHas("act",j)===on) return; tpSend(21,j,on); if (first) toast("Second "+id+" added. Choose its type and settings, then save the preset.","ok"); setTimeout(alAsk,90); }
const alName=(id,o)=>{ if (!o) return "…"; const st=blockStateFrom(id,alPut(blob.slice(),alJ(id),o)), m=modelOf(id,st.model); return m?m.name:"?"; };
// the two effects on the card of the block
function alCard(id){
  const j=alJ(id); if (!alOk() || j<0 || !(alHas("mask",j)||alHas("def",j))) return null; const a=alHas("act",j), has=alHas("def",j), cur=modelOf(id,blockState(id).model), nm=[a?alName(id,al.oth[j]):cur?cur.name:"?", has?a?cur?cur.name:"?":alName(id,al.oth[j]):"+ Add a second effect"];
  const b=[0,1].map(k=>{ const x=el("button",{type:"button",class:(a===k?"on":"")+(k&&!has?" add":""),"aria-pressed":a===k?"true":"false"},el("i",{},String(k+1)),el("span",{},el("small",{},k?"ALTERNATE":"MAIN"),nm[k])); b0(x,()=>alGo(id,k)); return x; });
  const w=el("div",{class:"altsw","data-alt":id},el("div",{class:"altbt"},...b)); const lay=tp?tp.lay:0;
  const how=lay===4?"In OPEN put \"Second effect\" on any switch to swap them.":!alHas("free",j)?"⚠ The hold of "+AL_KEY[j]+" is taken by the "+(j===1?"looper":"tuner")+". Move it in Settings to swap by foot.":!alHas("mask",j)?"⚠ Swapping by foot is off for "+id+". Turn it on in Settings.":lay>1?"Hold BOOST or FX on the pedal, whichever controls "+id+".":"Hold "+AL_KEY[j]+" on the pedal to swap them. A press turns the one that plays on or off.";
  if (has){ const x=el("button",{type:"button",class:"altrm"},"Remove the second"); let t=0; b0(x,()=>{ if (Date.now()<t){ tpSend(21,j,2); setTimeout(alAsk,90); toast("Second "+id+" removed. Save the preset to keep it that way."); } else { t=Date.now()+3000; x.textContent="Tap again to remove"; x.classList.add("warn"); setTimeout(()=>{ if (x.isConnected){ x.textContent="Remove the second"; x.classList.remove("warn"); } },3050); } }); w.append(el("div",{class:"altft"},el("span",{class:"note"},how),x)); }
  else w.append(el("div",{class:"note"},"Both live in this preset. "+how));
  return w;
}
function b0(b,f){ b.addEventListener("click",e=>{ e.stopPropagation(); const s=b.closest(".cstrip"); if (s && s.dataset.dragged) return; f(); }); return b; }
// small 1 | 2 on a tile of the chain
function alTag(id){ const j=alJ(id); if (!alOk()||j<0||!alHas("def",j)) return null; const a=alHas("act",j); return el("span",{class:"alttag",title:a?"The second effect plays":"The main effect plays"},el("em",{class:a?"":"on"},"1"),el("em",{class:a?"on":""},"2")); }
// the same as a switch, on the tile right above the picture: 1 = main, 2 = second, + = the preset has no second one yet
function alTile(id){ const j=alJ(id); if (!alOk()||j<0||!(alHas("mask",j)||alHas("def",j))) return null; if (orderEdit) return null; const a=alHas("act",j), has=alHas("def",j), w=el("div",{class:"alttl",role:"group","aria-label":id+": main or second effect"});
  [0,1].forEach(k=>{ const t=k?has?"Second effect: "+(a?"plays now":alName(id,al.oth[j])):"Add a second effect":"Main effect", b=el("button",{type:"button",class:a===k?"on":"","aria-pressed":a===k?"true":"false","aria-label":t,title:t},k?has?"2":"+":"1"); b0(b,()=>alGo(id,k)); w.append(b); }); return w; }
async function alFresh(){ // the state and both sets of bytes, read now
  if (!alOk()) return; alT=0; for (let k=0;k<4;k++){ const r=new Promise(res=>{ alWait.set("st",res); setTimeout(()=>res(0),500); }); alAsk(); if (await r) break; if (k===3) throw new Error("the second effects cannot be read"); }
  for (let j=0;j<5;j++) if (alHas("def",j)) for (let k=0;k<4;k++){ const r=new Promise(res=>{ alWait.set("o"+j,res); setTimeout(()=>res(0),500); }); tpSend(25,j); if (await r) break; if (k===3) throw new Error("the second "+AL_ID[j]+" cannot be read"); }
}
const alHit=k=>{ const f=alWait.get(k); if (f){ alWait.delete(k); f(1); } };
function alRec(d){ const f=alWait.get("r"+d[1]); if (!f) return; alWait.delete("r"+d[1]); const r=d.slice(3,34).map((x,i)=>x|(d[34+Math.floor(i/7)]>>i%7&1)<<7); f({r:d[2]&&alValid(r)?r:null}); }
async function alRead(slot){ for (let k=0;k<4;k++){ const r=await new Promise(res=>{ alWait.set("r"+slot,res); tpSend(23,slot); setTimeout(()=>res(null),700); }); if (r) return r.r; } throw new Error("the second effects of preset "+sn(slot)+" cannot be read"); }
async function alWrite(slot,rec){ const r=alValid(rec)?rec:null, b=r||[0xA0,...Array(30).fill(0)], hi=[0,0,0,0,0]; b.forEach((x,i)=>{ hi[Math.floor(i/7)]|=(x>>7)<<i%7; });
  for (let k=0;k<3;k++){ output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,24,slot,...b.map(x=>x&127),...hi,0xF7]); await sleep(60); if (JSON.stringify(await alRead(slot))===JSON.stringify(r)) return true; } return false; }
async function alMain(){ if (!alOk()) return; await alFresh(); for (let j=0;j<5;j++) if (alHas("act",j)){ tpSend(21,j,0); await sleep(30); } if (al.act){ await sleep(120); await alFresh(); } }
// ---------- settings ----------
function altArt(){
  const x=[["MAIN","CHORUS","#8fc3a5"],["ALTERNATE","POLY SYNTH",PNAM]], card=(X,i)=>PBOX(X,24,142,78,i?"rgba(167,139,234,.14)":"rgba(143,195,165,.12)",x[i][2],10)+PTX(X+71,48,x[i][0],11,x[i][2],700)+PTX(X+71,78,x[i][1],16,"#fff",800);
  return PIC(158,"Alternate effect",card(18,0)+card(340,1)+`<circle cx="250" cy="66" r="24" fill="url(#alr)" stroke="#2a2d33"/><circle cx="250" cy="66" r="15" fill="#cfd4dc" stroke="#8d929b"/><defs><radialGradient id="alr" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#e9ecf1"/><stop offset="1" stop-color="#5a606b"/></radialGradient></defs>`+
    `<path d="M168 50 H214 M286 50 H332 M332 82 H286 M214 82 H168" fill="none" stroke="${PDRY}" stroke-width="2.5"/><path d="M332 50 l-9 -5 v10 z M168 82 l9 -5 v10 z" fill="${PDRY}"/>`+PTX(250,30,"HOLD",12,"#ffd9a0",800)+PTX(250,110,"MOD",12,"#e9edf4",700)+
    PTX(250,142,"same preset, one hold swaps the effect, the next one brings it back",12.5,PMUT,500));
}
function alSettings(sec){
  if (!alOk()) return []; const lay=tp.lay, out=[sec("ALTERNATE EFFECT"), picBox("altpic",altArt())];
  out.push(el("div",{class:"swset",id:"altset"},...AL_ID.map((n,j)=>{ const on=alHas("mask",j), b=el("button",{type:"button",class:on?"on":"","aria-pressed":on?"true":"false"},n); b.onclick=()=>alSet(0,al.mask^1<<j); return b; })));
  out.push(el("div",{class:"note"},"Choose which effects can have a second one. You set it up per preset on the card of the effect, or on the pedal: hold the switch, change the effect that plays now and save the preset. A preset always starts with the main effects."));
  const bad=lay<4?AL_ID.map((n,j)=>alHas("mask",j)&&!alHas("free",j)&&(lay<2||j<2)?n:"").filter(Boolean):[];
  if (bad.length) out.push(el("div",{class:"note warn"},"⚠ "+bad.map(n=>n+": hold "+AL_KEY[alJ(n)]+" opens the "+(n==="FX"?"looper":"tuner")).join(", ")+". Move "+(bad.length>1?"them":"it")+" below, otherwise the swap does not work."));
  if (al.mask) out.push(el("div",{class:"note"},lay===4?"In OPEN the swap is a job of its own: give \"Second effect\" to any press or hold above.":lay>1?"In this layout hold BOOST or FX: it swaps those of the chosen effects that the switch controls.":"Hold the switch of the effect for 0.6 s. Its press then reacts when you lift your foot."));
  out.push(renderControl({label:"LIGHT OF THE SECOND EFFECT",kind:"select",options:["Stays lit","Blinks slowly"]},al.led,v=>alSet(1,v)));
  if (al.led && lp.ver>=41) out.push(el("div",{class:"note"},"DELAY never blinks for this: its light only shows the tempo, so both delays keep the same beat."));
  const T=["HOLD BOOST","HOLD MOD","BOOST + C"], L=["HOLD FX","MOD + FX"];
  out.push(sec("TUNER AND LOOPER SWITCH"), picBox("tunpic",tunArt()), renderControl({label:"TUNER",kind:"select",options:T},al.tun,v=>{ al.tun=nb.tun=v; alT=Date.now(); tpSend(18,9,v); setTimeout(()=>{ alAsk(); refreshSettings(); },260); }), renderControl({label:"LOOPER",kind:"select",options:L},al.loop,v=>alSet(2,v)),
    el("div",{class:"note"},(lay===4?lp.ver>=41?"In OPEN the pairs BOOST + C and MOD + FX work too. A single hold does what you gave it above. ":"In OPEN both are where you put them above. In the other layouts: ":"")+["Hold BOOST for 1 second to open the tuner.","Hold MOD (0.6 s) to open the tuner; a press of MOD reacts when you lift your foot.","Hold BOOST and press C to open the tuner, which frees the hold of BOOST for the second BST."][al.tun]+" "+(al.loop?"Press MOD and FX together to open the looper, which frees the hold of FX for the second FX."+(lay>1?" Hold FX first, then press MOD.":"")+" Effects and preset stay as they were.":"Hold FX for 1 second to open the looper.")));
  if (lp.ver>=41){ const pair=al.tun===2||al.loop; out.push(renderControl({label:"WAIT FOR THE SECOND SWITCH",kind:"select",options:["Off","20 ms","30 ms","40 ms"]},al.wait||0,v=>alSet(3,v)),
    el("div",{class:"note"},pair?(al.wait?"Press both within this time and the first switch does nothing on its own. The price: "+(al.tun===2&&al.loop?"BOOST, C, MOD and FX react":al.loop?"MOD and FX react":"BOOST and C react")+" that much later. The other switches stay as fast as before.":"Off: every switch reacts at once. The first one of a pair does its job for a moment and the pedal takes it back, but a preset it has chosen stays."):"Works only with BOOST + C or MOD + FX, chosen above.")); }
  if (al.fac!==null) out.push(sec("FACTORY PRESETS"), renderControl({label:"FACTORY PRESETS",kind:"toggle",min:0,max:1},al.fac?0:1,v=>alSet(10,v?0:1)), // 0 = reachable as in the original, 1 = switched off
    el("div",{class:"note"},"On: SELECT on the main screen of the pedal switches between USER and FACTORY, as in the original. Off: that press does nothing and the pedal stays with your own presets, so a change made in a factory preset cannot be saved over yours by mistake. Holding SELECT still saves. On the pedal: GLOBAL → FACTORY PRESETS."));
  return out;
}
// ---------- one loop kept in the pedal ----------
// switches that control the looper's drums (NEW LIGHT 42; holds of BANK UP and DOWN, sync and count-in from 44): "15 00 4C 04 16 <4-9, hold 11-12> <job>"
const LS_SW=["BANK UP","BANK DOWN","A","B","C","BOOST","BANK UP","BANK DOWN"], LS_ORD=[0,6,1,7,2,3,4,5], LS_JOB=["As before","Drums start: now / rec","Next style","Previous style","Drum on / off","Sync on / off","Count-in off / 1 / 2 bars","Bank up or down","Bass on / off","Bass key up","Bass key down","Loop 1 / 2","Mute drums and bass","Mute the chosen loop","Bass half speed on / off","Chords on / off"];
function lsPaint(){ const e=$("lsbox"); if (!e || !al || !al.ls) return; const g=al.ls.join(); if (e.dataset.g===g || e.contains(document.activeElement)) return; e.dataset.g=g;
  const v44=al.ls.length>6, v5=v45();
  e.replaceChildren(el("div",{class:"lsgrid"},...LS_ORD.filter(i=>i<al.ls.length).map(i=>{ const h=i>5, n=LS_SW[i], s=el("select",{"aria-label":n+(h?" hold":"")}); LS_JOB.slice(0,v5?15:h?8:v44?7:5).forEach((t,k)=>{ if (k!==7||h) s.append(el("option",{value:k},h&&!k?"Nothing":t)); }); s.value=String(al.ls[i]);
      s.onchange=()=>{ al.ls[i]=+s.value; alT=Date.now(); e.dataset.g=al.ls.join(); tpSend(22,h?5+i:4+i,+s.value); s.blur(); setTimeout(alAsk,260); }; return el("label",{},el("b",{},n,h?el("i",{},"hold"):""),s); })),
    el("div",{class:"note"},"Works only while the looper is open, outside it the switches keep their usual jobs. Next style goes round: after METRO comes ROCK 1. A loop recorded with drums accepts only styles with the same meter, the others are skipped."+(v44?" The pedal shows the change in a large window for 2 seconds. A switch with a hold job does its press job when you release it. To change presets in the looper, turn SELECT on the pedal.":"")+" On the pedal: GLOBAL → LOOPER SWITCHES.")); }
const lmAsk=(a=0)=>tpSend(26,a);
function lmReply(d){ const o=lm39; lm39={st:d[1],res:d[2],has:d[3],len:d[4]<<7|d[5],cur:d[6]<<7|d[7],p:d[8],drum:d[9]};
  if (o && o.st && !lm39.st && lm39.res){ const r=lm39.res; toast(["","✓ Loop saved in the pedal","✓ Loop loaded, press PLAY","","✗ The loop was not saved, try again","✗ Stopped, the looper was used meanwhile","✗ Nothing to do","✗ Too long to save. The pedal keeps 36 s in stereo or 72 s in mono"][r],r<4?"ok":"bad"); lpPoll(); }
  if (o && !o.st && !lm39.st && o.has && !lm39.has && lm39.res===3) toast("Saved loop deleted");
  if (lm39.st) setTimeout(()=>lmAsk(),250); lmPaint(); }
let lmSure=0, lmSureT=0;
function lmPaint(){ const e=$("lmbox"); if (!e || !v39()) return; const m=lm39, s=v=>(v/100).toFixed(1)+" s"; if (!m){ e.replaceChildren(el("div",{class:"note"},"Reading…")); return; }
  const sure=k=>lmSure===k&&Date.now()<lmSureT, go=(k,t,dis,ask)=>{ const b=el("button",{type:"button",class:sure(k)?"warn":""},sure(k)?"Tap again":t); b.disabled=dis; b.onclick=()=>{ if (ask && !sure(k)){ lmSure=k; lmSureT=Date.now()+3000; setTimeout(lmPaint,3050); lmPaint(); return; } lmSure=0; lmAsk(k); setTimeout(lmAsk,120); }; return b; };
  const busy=!!m.st, now=!!(lp&&!lp.empty&&!lp.rec&&lp.len);
  const g=JSON.stringify([m.st,m.has,m.len,m.drum,m.st?m.p:0,now,lmSure,sure(lmSure)]); if (e.firstChild && e.dataset.g===g) return; e.dataset.g=g; // a button under the finger is not replaced
  e.replaceChildren(el("div",{class:"lmst"},el("b",{},busy?m.st===5?"LOADING":"SAVING":m.has?"SAVED · "+s(m.len)+(m.drum?" · with drums":""):"NOTHING SAVED"),busy?el("div",{class:"lpbar"},el("i",{style:"width:"+m.p+"%"})):""),
    busy?el("div",{class:"swset"},el("button",{type:"button",onclick:()=>lmAsk(4)},"Stop")):el("div",{class:"swset"},go(1,"Save this loop",!now,!!m.has),go(2,"Load it",!m.has,now),go(3,"Delete",!m.has,true)),
    el("div",{class:"note"},busy?"Leave the looper alone until it is done. Your guitar plays on.":""+(lp.ver>=40?"On the pedal: hold PARAM in the looper"+(v45()?", then LOOP MEMORY. ":". "):"On the pedal: GLOBAL → LOOP MEMORY. ")+""+(v45()?"Keeps what is in the looper now, up to 36 s in stereo or 72 s in mono (two loops count together), with the sequence and the bass,":"Keeps one loop of up to 30 s")+" in the pedal, even without power, with the drum style, tempo and all its settings. Overdubs are joined into one layer. "+(lp.ver>=42?"Saving stops the loop and takes a few seconds: the pedal clears the place for the next one in advance, while nobody touches it. A loop saved before stays until the new one is complete, if both fit (about 36 s together).":"Saving takes about as long as the loop itself and stops it;")+" Loading takes about a second.")); }
