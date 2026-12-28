// ---------- Tempo, modulation sync and processor load ----------
// The preset keeps a tempo of its own: byte 177 = the delay follows it, bytes 178/179 = BPM. Tapping on the pedal writes it, moving TIME
// clears byte 177. "03 01 <hi> <lo>" sets it from here with any firmware; the pedal reports taps with a 7E notification.
// NEW LIGHT 19: "15 00 4C 04 <what> <a> <b> <token>" is answered by command 4D: version, mode (0 preset, 1 global), BPM, follow, note of
// the modulation (preset byte 181), load of the sound processor and its maximum, of the effects processor and its maximum, tap window, token.
// NEW LIGHT 21 adds what the tempo controls (only the delay, or the modulation too) and an automatic note: byte 181 is then 0 = AUTO, 1-10 = note, 11 = OFF.
const TP_REPLY=0x4D, TP_NOTES=["OFF","1/16","1/8 T","1/8","1/4 T","1/8 D","1/4","1/4 D","1/2","1 BAR","2 BARS","OFF","4 BARS","8 BARS"], TP_Q=[0,.25,1/3,.5,2/3,.75,1,1.5,2,4,8,0,16,32];
// speed range of each modulation in Hz; outside of it the pedal doubles or halves the speed
const TP_HZ={1:[.3029,3.3125],2:[.0998,10],3:[.0526,10.514],4:[.0998,10],5:[.3499,10.356],6:[.0624,10],8:[.303,3.3126],9:[.6394,10.929],10:[.9998,10],11:[.1262,9.9989],12:[.1262,9.9989],13:[.515,7.61]};
let tp=null, tpShown="";
const tpOk=()=>cfw && lp && lp.ver>=19 && !!tp;
function tpSend(what,a=0,b=0){ if (output) try { output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,what,a,b,0,0xF7]); } catch(e){ diag("Tempo: "+e.message); } }
function tpOff(){ tp=null; tpShown=""; const e=$("dsp"); if (e) e.hidden=true; }
const ver20=d=>d[0]>=20 && d.length>12; // state of the NAM drive: 1 plays, 2 paused (no processor time), 3 empty slot
function tpReply(m){
  const d=m.slice(6,-1); if (d.length<12 || !cfw) return;
  const old=tp; tp={mode:d[1],bpm:d[2]*128+d[3],follow:d[4],note:d[5],amp:d[6],ampMax:d[7],fx:d[8],fxMax:d[9],win:d[10], drv:ver20(d)?d[12]:0, v21:d[0]>=21&&d.length>14, tap:d[13]||0, eff:d[14]||0};
  if (old && blob && (old.tap!==tp.tap || (tp.tap && old.eff!==tp.eff)) && !isTouching() && !(document.activeElement && /^(INPUT|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.type!=="range")) render(curSlot);
  if (old && old.drv!==tp.drv && typeof refreshNam==="function") refreshNam();
  if (!old && blob) render(curSlot);
  else if (old && (old.mode!==tp.mode || (tp.mode && (old.bpm!==tp.bpm || old.follow!==tp.follow)))){ if (blob && !isTouching() && !(document.activeElement && /^(INPUT|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.type!=="range")) render(curSlot); scheduleRead(60); }
  tpLoad();
}
function tpLoad(){
  const e=$("dsp"); if (!e) return; e.hidden=!tpOk(); if (e.hidden) return;
  const v=x=>x>=127?"–":x+" %", top=Math.max(tp.ampMax>=127?0:tp.ampMax,tp.fxMax), t="AMP "+v(tp.amp)+" · FX "+v(tp.fx)+"  (max "+v(tp.ampMax)+" / "+v(tp.fxMax)+")"+(tp.drv===2?" · NAM DRIVE PAUSED":"");
  if (t!==tpShown){ tpShown=t; e.textContent=t; e.className="dsp"+(top>=90||tp.drv===2?" bad":top>=80?" mid":""); }
}
const blobBpm=b=>{ const v=b[178]*128+b[179]; return v>=40&&v<=480?v:0; };
const curBpm=()=>(tpOk()&&tp.mode?tp.bpm:blobBpm(blob))||120;
const tempoMsg=v=>[...HDR,0x03,0x01,v>>7,v&127,0xF7];
function sendTempo(b, how){
  const v=Math.max(40,Math.min(480,Math.round(b))); if (!output) return;
  noteUndo("tempo"); output.send(tempoMsg(v)); diag("→ Tempo "+v+" BPM");
  verify={check:x=>x[177]===1&&blobBpm(x)===v, label:"Tempo = "+v+" BPM"+(how?" ("+how+")":""), t:Date.now()}; scheduleRead(250);
}
let taps=[];
function tapButton(done){
  const tap=el("button",{type:"button",class:"pri tapbtn"},"TAP");
  tap.addEventListener("pointerdown",e=>{ e.preventDefault(); const now=performance.now();
    if (taps.length && now-taps[taps.length-1]>2000) taps=[];
    taps.push(now); if (taps.length>6) taps.shift();
    tap.classList.remove("flash"); void tap.offsetWidth; tap.classList.add("flash");
    if (taps.length>=2){ const b=60000*(taps.length-1)/(taps[taps.length-1]-taps[0]); clearTimeout(tap._t); tap.textContent=Math.round(b)+""; tap._t=setTimeout(()=>{ done(b,"tap"); taps=[]; },900); }
  });
  return tap;
}
// Delay card: tempo of the preset (or the global one), exact in BPM
const NOTE_Q=[0.125, 1/3, 0.25, 2/3, 0.5, 0.75, 1];   // same order as the NOTE (SUB D) list, in quarter notes
function tempoRow(model){
  const tc=model.controls.find(c=>c.fmt==="dly"), nc=model.controls.find(c=>c.kind==="select" && /NOTE/.test(c.label));
  if (!tc) return null;
  const ni=nc?Math.max(0,Math.min(6,blob[nc.off])):6, q=NOTE_Q[ni], noteName=nc?nc.options[ni]:"1/4";
  const glob=tpOk()&&tp.mode===1, follow=glob?!!tp.follow:blob[177]===1&&!!blobBpm(blob);
  const tbl=DATA.tables.dly[tc.t], ms=follow?Math.round(60000*q/curBpm()):tbl[Math.max(0,Math.min(100,blob[tc.off]))];
  const bpm=follow?curBpm():Math.round(60000*q/ms);
  const info=el("div",{class:"tinfo"}, el("b",{},(follow?"":"≈ ")+bpm+" BPM"), el("span",{}, ms+" ms · note "+noteName+(follow?(glob?" · global tempo":" · follows the tempo"):" · set by TIME")));
  const minus=el("button",{type:"button",class:"sq"},"−"), plus=el("button",{type:"button",class:"sq"},"+");
  minus.onclick=()=>sendTempo(bpm-1,"set"); plus.onclick=()=>sendTempo(bpm+1,"set");
  const inp=el("input",{type:"number",min:40,max:480,value:bpm,inputmode:"numeric",class:"bpmin","aria-label":"BPM"});
  inp.addEventListener("change",()=>{ const b=+inp.value; if (b>=40&&b<=480) sendTempo(b,"set"); else inp.value=bpm; });
  return el("div",{class:"tempo"}, el("div",{class:"cl"},el("span",{},"TEMPO")), el("div",{class:"trow"}, info, minus, inp, plus, tapButton(sendTempo)),
    el("div",{class:"note"},"Tap at least twice in time with the song. The delay then follows this tempo and the NOTE; moving TIME switches it back to milliseconds. Tapping on the pedal shows up here too."));
}
// Modulation card: speed locked to the tempo (NEW LIGHT 19)
function modSync(model){
  const r=TP_HZ[model.id]; if (!tpOk() || !r) return [];
  if (tp.v21) return modSync21(model,r);
  const n=blob[181]<=10?blob[181]:0, c={label:"SYNC TO TEMPO",kind:"select",extra:true,options:TP_NOTES.slice(0,11),min:0,max:10};
  const out=[renderControl(c,n,v=>{ noteUndo("sync"); tpSend(3,v); verify={off:181,expect:v,label:model.name+" sync = "+TP_NOTES[v],t:Date.now()}; scheduleRead(300); })];
  if (n){ let f=curBpm()/60/TP_Q[n]; while (f>r[1]) f/=2; while (f<r[0]) f*=2; f=Math.min(f,r[1]);
    out.push(el("div",{class:"note"},"One cycle every "+TP_NOTES[n]+" at "+curBpm()+" BPM = "+f.toFixed(2)+" Hz. Move "+model.controls[0].label+" to switch the sync off.")); }
  return out;
}
function modSync21(model,r){
  if (!tp.tap) return [el("div",{class:"note"},"The tempo controls only the delay, "+model.controls[0].label+" sets the speed here. To let it control the modulation too, open Pedal settings → TEMPO.")];
  const VAL=[11,0,1,2,3,4,5,6,7,8,9,10], n=blob[181]<=11?blob[181]:0, on=tp.mode===1||!!blob[177], e=n===11?0:n||(on?tp.eff:0);
  const c={label:"SYNC TO TEMPO",kind:"select",extra:true,options:VAL.map(v=>v===11?"OFF":v?TP_NOTES[v]:"AUTO"+(!n&&e?" · "+TP_NOTES[e]:"")),min:0,max:11};
  const out=[renderControl(c,VAL.indexOf(n),i=>{ const v=VAL[i]; noteUndo("sync"); tpSend(3,v); verify={off:181,expect:v,label:model.name+" sync = "+(v===11?"OFF":v?TP_NOTES[v]:"AUTO"),t:Date.now()}; scheduleRead(300); })];
  const L=model.controls[0].label;
  if (e){ let f=curBpm()/60/TP_Q[e]; while (f>r[1]) f/=2; while (f<r[0]) f*=2; f=Math.min(f,r[1]);
    out.push(el("div",{class:"note"},"One cycle every "+TP_NOTES[e]+" at "+curBpm()+" BPM = "+f.toFixed(2)+" Hz. "+(n?"Moving "+L+" switches to AUTO.":"AUTO takes the note closest to "+L+"; turn "+L+" to move to another one."))); }
  else if (!n) out.push(el("div",{class:"note"},"This preset has no tapped tempo yet, so "+L+" sets the speed. Tap a tempo and the modulation locks to the closest note."));
  return out;
}
function tempoSettings(sec){
  if (!tpOk()) return [];
  const c={label:"TEMPO",kind:"select",options:["PRESET – every preset has its own","GLOBAL – one tempo for all presets"]};
  const t={label:"TEMPO CONTROLS",kind:"select",options:["DLY – only the delay","DLY + MOD – the modulation too"]};
  return [sec("TEMPO"), renderControl(c,tp.mode,v=>{ tpSend(1,v); tpSend(0); scheduleRead(300); }), ...(tp.v21?[renderControl(t,tp.tap,v=>{ tpSend(6,v); tpSend(0); scheduleRead(300); }),
    el("div",{class:"note"},"It works with both kinds of tempo. PRESET: a tap changes the delay, or the delay and the modulation, of the current preset only. GLOBAL: the same in every preset. A single preset can be left out with SYNC TO TEMPO = OFF in its modulation.")]:[]),
    el("div",{class:"note"},(tp.mode?"Now "+tp.bpm+" BPM. ":"")+"Global: delays, synced modulation, AUTO WAH and the drums share one tempo and the pedal remembers it. The tempo is set by tapping on the pedal, in the delay or in the looper."),
    sec("PROCESSOR LOAD"), el("div",{class:"note"},"The line under the presets shows how busy the two processors are: AMP runs the amp and cab, FX all other effects. The maximum matters: up to 80 % is fine, above 90 % the sound may crackle. Tap the line to clear the maximum"+(tp.v21?"; it also starts again when you change the preset.":"."))];
}
