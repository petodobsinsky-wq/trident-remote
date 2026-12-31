// ---------- NAM DRIVE as a block of its own, NAM SWITCH and TUNER SWITCH (NEW LIGHT 35) ----------
// The pedal keeps the block next to the preset, not in its 182 bytes. "15 00 4C 04 12 <field> <value>": 0 on, 1 slot 0-5, 2 place 0-10 (how many
// blocks play before it), 3-6 LEVEL GAIN BASS TREBLE, 7 NAM SWITCH 0-5, 8 its mode, 9 TUNER SWITCH, 10 = the preset has no NAM block, 63 = only ask.
// Answered by 4D 04. "13 <preset>" reads the stored block of a preset, "14 <preset> <on, 2 = none> <slot> <place> <4 values>" writes it, both answered by
// 4D 05. "11 <n> <0/1>": NAM belongs to the job of a switch, n = 0-19 OPEN (switch*2 + hold), 20-23 the sets of BOOST, FX, BANK UP, BANK DOWN.
const NB=10, NBIT=0x4000, NB_CTL=["LEVEL","GAIN","BASS","TREBLE"], NB_SW=["OFF","BOOST","FX","MOD","DELAY","REVERB"], NB_MD=["TOGETHER","INSTEAD","SWAP","CYCLE","HOLD"];
let nb=null, nbT=0; const nbWait=new Map();
BLOCK_NAME.NAM="NAM drive"; BLOCK_COLOR.NAM=["#46306b","#251a3a"]; const BLOCK11=[...BLOCK_ORDER,"NAM"];
DATA.blocks.NAM={models:Array.from({length:DRV_N},(_,i)=>({id:i,drv:i,name:"NAM DRIVE "+(i+1),slotName:"",controls:NB_CTL.map((l,k)=>({label:l,off:900+k,min:0,max:100}))}))};
const nbOk=()=>!!(cfw && lp && lp.ver>=35 && lp.ver<39 && nb), offVal=o=>o>=900?(nb?nb.p[o-900]:50):blob[o];
const nbSet=(f,v)=>{ if (!nb) return; nbT=Date.now(); if (f===10){ nb.cfg=nb.on=0; } else if (f<7) nb.cfg=1;
  if (f===0) nb.on=v; else if (f===1) nb.slot=v; else if (f===2) nb.pos=v; else if (f<7) nb.p[f-3]=v; else if (f===7) nb.sw=v; else if (f===8) nb.md=v; else if (f===9) nb.tun=v; tpSend(18,f,v); };
const nbAsk=()=>tpSend(18,63);
const nbGet=()=>nb.cfg?[nb.on,nb.slot,nb.pos,...nb.p]:null, nbKey=n=>JSON.stringify(n);
const nbSnap=()=>nbOk()&&nb.pre===curSlot?nbGet():undefined, nbDiffers=t=>t&&t.nam!==undefined&&nbOk()&&nb.pre===curSlot&&nbKey(t.nam)!==nbKey(nbGet());
const nbValid=a=>Array.isArray(a)&&a.length===7&&a.every(Number.isInteger)&&(a[0]===0||a[0]===1)&&a[1]>=0&&a[1]<6&&a[2]>=0&&a[2]<11&&a.slice(3).every(x=>x>=0&&x<=100);
function nbBusyUi(){ const a=document.activeElement; return isTouching() || (a && /^(INPUT|SELECT)$/.test(a.tagName) && a.type!=="range" && a.type!=="checkbox"); }
function nbReply(d){
  if (d.length<21 || !cfw) return; const o=nb, n={cfg:d[1],on:d[2],slot:d[3],pos:d[4],p:d.slice(5,9),sw:d[9],md:d[10],tun:d[11],inBst:d[12],act:d[13],lv:d.length>25?d[21]:50,miss:d.length>25?d[22]<<7|d[23]:0,top:d.length>25?d[24]|d[25]<<7:0,bits:d[14]|d[15]<<7|d[16]<<14|d[17]<<21,saved:d[18],at:d[19]-1,pre:d[20]};
  if (o && Date.now()-nbT<250 && isTouching()) return;   // the slider under the finger is newer than this answer
  if (v39()){ nb=Object.assign(n,{cfg:0,on:0,bits:0,sw:0,md:0}); alReply(d); alHit("st"); const mi=$("missbox"); if (mi) mi.replaceChildren(...missBody()); const ol=$("outlv"); if (ol && !isTouching() && (!o || o.lv!==n.lv)) outPaint(); return; }
  nb=n; if (op) opMerge();
  if (snapA && snapA.nam===undefined && n.pre===curSlot && abSide==="A") snapA.nam=nbGet();
  if (!blob) return; const k=x=>[x.cfg,x.on,x.slot,x.pos,x.inBst,...x.p].join(), s=x=>[x.sw,x.md,x.tun,x.act,x.bits].join();
  const mi=$("missbox"); if (mi) mi.replaceChildren(...missBody()); const ol=$("outlv"); if (ol && !isTouching() && (!o || o.lv!==n.lv)) outPaint();
  if ((!o || k(o)!==k(n) || s(o)!==s(n)) && !nbBusyUi()) render(curSlot); updateTools();
}
function nbRec(d){ const f=nbWait.get(d[1]); if (f){ nbWait.delete(d[1]); f(d[2]?d.slice(3,10):null); } }
async function nbRead(slot){ // the stored block of a preset: 7 values, null = none
  for (let k=0;k<4;k++){ const r=await new Promise(res=>{ nbWait.set(slot,res); tpSend(19,slot); setTimeout(()=>{ if (nbWait.get(slot)===res){ nbWait.delete(slot); res(undefined); } },700); }); if (r!==undefined) return r; }
  throw new Error("the NAM block of preset "+sn(slot)+" cannot be read");
}
async function nbWrite(slot, a){ // null = the preset has no NAM block; reads it back
  const v=nbValid(a)?a:null; for (let k=0;k<3;k++){ output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,20,slot,...(v||[2,0,0,0,0,0,0]),0xF7]); await sleep(60); if (nbKey(await nbRead(slot))===nbKey(v)) return true; } return false;
}
async function nbApply(t){ // back to an earlier state of the block
  if (!nbDiffers(t)) return 0; const a=t.nam; const c=nbGet(); let n=0; if (!a){ nbSet(10,0); nb.pos=chain.indexOf(4); render(curSlot); return 1; }
  for (let f=0;f<7;f++) if (!c || c[f]!==a[f]){ nbSet(f,a[f]); n++; await sleep(12); } if (n) render(curSlot); return n;
}
// The chain with NAM as number 10
function fullChain(c=chain){ const L=c.slice(); if (nbOk()) L.splice(nb.cfg?nb.pos:L.indexOf(4),0,NB); return L; }
function nbTidy(L, d){ // NAM never stands between AMP and a CAB right behind it, nor inside a parallel DLY + RVB
  const i=L.indexOf(NB); if (i<1 || i>L.length-2) return L; const a=L[i-1], b=L[i+1], in2=(a===4&&b===5) || (blob[DATA.routing.off]===0 && a>7 && a<10 && b>7 && b<10);
  if (!in2) return L; L.splice(i,1); L.splice(d>0?i+1:i-1,0,NB); return L;
}
function sendFull(L){ const p=L.indexOf(NB), c=L.filter(x=>x!==NB); sendOrder(c, nbOk() && (nb.cfg || p!==chain.indexOf(4)) && p!==nb.pos ? p : null); }
function renderNamBlock(){
  const st=blockState("NAM"), sw=el("label",{class:"sw"}), cb=el("input",{type:"checkbox"}); cb.checked=st.enabled; cb.disabled=!!nb.inBst; sw.append(cb, el("span"));
  cb.addEventListener("change",()=>{ noteUndo("nam-on"); nbSet(0,cb.checked?1:0); toast("NAM drive "+(cb.checked?"on":"off"),"ok"); render(curSlot); setTimeout(()=>tpSend(0),250); });
  const sel=el("select",{"aria-label":"NAM drive slot"}); DATA.blocks.NAM.models.forEach(m=>sel.append(el("option",{value:m.id},m.name))); sel.value=String(nb.slot);
  sel.addEventListener("change",()=>{ noteUndo("nam-slot"); nbSet(1,+sel.value); render(curSlot); });
  const p=pedalShell("NAM","NAM",BLOCK_COLOR.NAM,st.enabled,[sel,sw]), body=el("div",{class:"pb"}), model=modelOf("NAM",nb.slot);
  const art=artFor("NAM",model,st); if (art) body.append(art);
  if (nb.inBst) body.append(el("div",{class:"note warn"},"⚠ BST plays a NAM drive in this preset, and only one can play at a time, so this block is silent. Choose another type in BST to use it here."));
  body.append(renderNam(DRV_SLOT+nb.slot,"NAM"));
  model.controls.forEach((c,i)=>body.append(renderControl(c,nb.p[i],v=>{ noteUndo("nam-"+i); nbSet(3+i,v); updateTools(); })));
  p.append(body); return p;
}
// NAM SWITCH and TUNER SWITCH in Pedal settings
const NB_TXT=["Each press turns the switch's effect and NAM on or off together.","The switch turns only NAM on and off, its effect stays as it is in the preset.","Each press swaps the effect and NAM: one goes off, the other on. The light is on for the effect and blinks for NAM.",
  "Presses go round: effect, NAM, both off. The light is on for the effect and blinks for NAM.","A press controls the effect as usual, a hold (0.6 s) turns NAM on or off, so any combination is possible. The light is on for the effect, blinks slowly for NAM and quickly for both. The press reacts when you lift your foot."];
function nbSwitches(sec){
  if (v39()) return alSettings(sec); if (!nbOk()) return []; const again=()=>setTimeout(()=>{ nbAsk(); refreshSettings(); },160);
  const hold=(s,t)=>(s===1&&t!==0)||(s===3&&t!==1)||s===5;                       // the hold of that switch is free
  const pick=(label,opts,v,dis,f)=>{ const w=renderControl({label,kind:"select",options:opts},v,f); w.querySelectorAll("option").forEach((o,i)=>{ if (dis(i) && i!==v) o.disabled=true; }); return w; };
  const s=nb.sw, bad=s && nb.md===4 && !hold(s,nb.tun), out=[sec("NAM SWITCH"), picBox("nbpic",nbArt()),
    pick("NAM SWITCH",NB_SW,s,i=>i&&nb.md===4&&!hold(i,nb.tun),v=>{ nbSet(7,v); again(); })];
  if (s) out.push(pick("MODE",NB_MD.map((n,i)=>n+(i===4&&!hold(s,nb.tun)?(s===1||s===3?" – move the tuner first":" – only BOOST, MOD, REVERB"):"")),nb.md,i=>i===4&&!hold(s,nb.tun),v=>{ nbSet(8,v); again(); }),
    el("div",{class:"note"+(bad?" warn":"")},bad?"⚠ The tuner is on the same hold, so the NAM switch does nothing now. Move the tuner or choose another mode.":NB_TXT[nb.md]));
  out.push(el("div",{class:"note"},tp.lay<2?"Chooses the footswitch for the NAM block. It works in the layouts ORIGINAL and 5 PRESETS, in every preset the same.":tp.lay===4?"It works in the layouts ORIGINAL and 5 PRESETS. In OPEN add NAM to the effects of any switch above.":"It works in the layouts ORIGINAL and 5 PRESETS. In this one add NAM to the effects of the switches above."));
  const T=["HOLD BOOST","HOLD MOD","BOOST + C"], busy=i=>nb.sw&&nb.md===4&&!hold(nb.sw,i);
  out.push(sec("TUNER SWITCH"), picBox("tunpic",tunArt()), pick("TUNER SWITCH",T.map((n,i)=>n+(busy(i)?" – NAM is on this hold":"")),nb.tun,busy,v=>{ nbSet(9,v); again(); }),
    el("div",{class:"note"},[tp.lay===4?"In OPEN the tuner is where you put it above.":"Hold BOOST for 1 second to open the tuner.","Hold MOD (0.6 s) to open the tuner. A press of MOD then reacts when you lift your foot.","Hold BOOST and press C: the tuner opens, the preset and BST stay as they were. If C comes first, its preset is chosen before the tuner opens."][nb.tun]+(tp.lay===4&&nb.tun===1?" In OPEN the tuner is where you put it above.":"")));
  return out;
}
