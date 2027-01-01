// ---------- Tempo, modulation sync and processor load ----------
// The preset keeps a tempo of its own: byte 177 = the delay follows it, bytes 178/179 = BPM. Tapping on the pedal writes it, moving TIME
// clears byte 177. "03 01 <hi> <lo>" sets it from here with any firmware; the pedal reports taps with a 7E notification.
// NEW LIGHT 19: "15 00 4C 04 <what> <a> <b> <token>" is answered by command 4D: version, mode (0 preset, 1 global), BPM, follow, note of
// the modulation (preset byte 181), load of the sound processor and its maximum, of the effects processor and its maximum, tap window, token.
// NEW LIGHT 21 adds what the tempo controls (only the delay, or the modulation too) and an automatic note: byte 181 is then 0 = AUTO, 1-10 = note, 11 = OFF.
// NEW LIGHT 25 adds the footswitch layout: 07 <0/1> turns the 5 switch mode on, the reply ends with that state and the bank A B C belong to.
// NEW LIGHT 27: 08 <0 original, 1 five, 2 six>, 09 <switch*8 + bits 7-9> <bits 0-6> = blocks that BOOST (0) and FX (1) switch in the 6 switch mode,
// 0A <0/1> = turning a knob opens its page on the pedal. The reply adds layout, both sets of blocks and that switch.
// NEW LIGHT 28: 0B <0/1> = the NAM drive plays separately (preset byte 176). The reply adds flags (1 wanted, 2 separate, 4 on and separate, 8 CAB apart)
// and the measured trip to the sound processor and back in samples at 48 kHz.
// NEW LIGHT 29: with 5 switches the lights A B C tell the preset: A or B of the next bank = A+B or A+B+C.
// NEW LIGHT 30: 08 3 = 6 + 4 (BANK UP and DOWN switch blocks too, held they change the bank), 09 takes switches 2 and 3 for them,
// NEW LIGHT 32: layout 4 = OPEN and split outputs, see open.js. The reply ends with outputs (0-3) and 4 = other wiring.
// 0C <0/1> = old delays and reverbs ring out after a preset switch. The reply adds both sets and flags (1 tails on, 2 ringing out now).
const TP_REPLY=0x4D, TP_NOTES=["OFF","1/16","1/8 T","1/8","1/4 T","1/8 D","1/4","1/4 D","1/2","1 BAR","2 BARS","OFF","4 BARS","8 BARS"], TP_Q=[0,.25,1/3,.5,2/3,.75,1,1.5,2,4,8,0,16,32];
// speed range of each modulation in Hz; outside of it the pedal doubles or halves the speed
const TP_HZ={1:[.3029,3.3125],2:[.0998,10],3:[.0526,10.514],4:[.0998,10],5:[.3499,10.356],6:[.0624,10],8:[.303,3.3126],9:[.6394,10.929],10:[.9998,10],11:[.1262,9.9989],12:[.1262,9.9989],13:[.515,7.61]};
let tp=null, tpShown="";
const tpOk=()=>cfw && lp && lp.ver>=19 && !!tp;
function tpSend(what,a=0,b=0){ if (output) try { output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,what,a,b,0,0xF7]); } catch(e){ diag("Tempo: "+e.message); } }
function tpOff(){ tp=null; tpShown=""; const e=$("dsp"); if (e) e.hidden=true; }
const ver20=d=>d[0]>=20 && d.length>12; // state of the NAM drive: 1 plays, 2 paused (no processor time), 3 empty slot
function tpReply(m){
  const d=m.slice(6,-1); if (cfw && m[5]===4){ nbReply(d); return; } if (cfw && m[5]===5){ nbRec(d); return; } if (cfw && m[5]===6){ alRec(d); return; } if (cfw && m[5]===7){ alOther(d); alHit("o"+d[1]); return; } if (cfw && m[5]===8){ lmReply(d); return; } if (cfw && m[5]===11){ l5Reply(d); return; } if (cfw && m[5]===12){ chReply(d); return; } if (cfw && m[5]===9){ trReply(d); return; } if (cfw && m[5]===10){ trHit("p"+d[1],d.slice(2,v47()&&d.length>9?10:6)); return; } if (d.length<12 || !cfw) return; if (d.length>=62 && m[5]===3){ opReply(d); return; }
  const old=tp; tp={mode:d[1],bpm:d[2]*128+d[3],follow:d[4],note:d[5],amp:d[6],ampMax:d[7],fx:d[8],fxMax:d[9],win:d[10], drv:ver20(d)?d[12]:0, v21:d[0]>=21&&d.length>14, tap:d[13]||0, eff:d[14]||0, v25:d[0]>=25&&d.length>16, five:d[15]||0, base:d[16]||0,
    v27:d[0]>=27&&d.length>22, lay:d.length>22?d[17]:d[15]?1:0, as:[...(d.length>22?[d[18]<<7|d[19],d[20]<<7|d[21]]:[2,4]),...(d.length>30?[d[26]<<7|d[27],d[28]<<7|d[29]]:[256,512])], v30:d[0]>=30&&d.length>30, tails:d.length>30&&!!(d[30]&1), kv:d.length>22?d[22]:0, v32:d[0]>=32&&d.length>31, v36:d[0]>=36&&d.length>31, out:d.length>31?d[31]&3:0,
    v29:d[0]>=29, trip:d[0]>=28&&d.length>25?d[24]<<7|d[25]:0, dApart:d.length>25&&!!(d[23]&4), cApart:d.length>25&&!!(d[23]&8)};
  if (old && blob && (old.tap!==tp.tap || (tp.tap && old.eff!==tp.eff)) && !isTouching() && !(document.activeElement && /^(INPUT|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.type!=="range")) render(curSlot);
  if (old && old.drv!==tp.drv && typeof refreshNam==="function") refreshNam();
  if (!old && blob) render(curSlot);
  else if (old && (old.mode!==tp.mode || (tp.mode && (old.bpm!==tp.bpm || old.follow!==tp.follow)))){ if (blob && !isTouching() && !(document.activeElement && /^(INPUT|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.type!=="range")) render(curSlot); scheduleRead(60); }
  if (old && old.base!==tp.base) opPaint();
  tpLoad(); swPaint(); tpPic(); latPaint(); if (d[0]>=35) nbAsk();
}
let tpPicShown="";
function tpPic(){ const e=$("tempopic"); if (!e || !tp) return; const h=tempoArt(); if (h!==tpPicShown) e.innerHTML=tpPicShown=h; } // the picture follows the switches at once, also when they are changed on the pedal
let loadShown="";
function missBody(){ const n=nb?nb.miss:0, b=el("button",{type:"button"},"Clear"); b.onclick=()=>{ tpSend(18,12); };
  return [el("div",{class:"note"+(n?" warn":"")},n?"⚠ The effects processor missed "+(n>=9999?"more than 9999":n)+(n===1?" block":" blocks")+" of 0.17 ms, highest load "+nb.top+" %. Each one can be heard as a crackle.":"No missed block"+(nb&&nb.top?", highest load "+nb.top+" %":"")+". Even an overload too short for the bars above is counted here."),b]; }
function tpLoad(){
  const e=$("dsp"); if (!e) return; e.hidden=!tpOk(); if (e.hidden) return;
  const lp2=$("loadpic"); if (lp2){ const h=loadArt(); if (h!==loadShown) lp2.innerHTML=loadShown=h; }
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
  const c={label:"TAP TEMPO",kind:"select",options:["PRESET – every preset has its own","GLOBAL – one tempo for all presets"]};
  const t={label:"A TAP CHANGES",kind:"select",options:["DLY – only the delay","DLY + MOD – the modulation too"]};
  return [sec("TAP TEMPO"), picBox("tempopic",tempoArt()), renderControl(c,tp.mode,v=>{ tp.mode=v; tpPic(); tpSend(1,v); tpSend(0); scheduleRead(300); }), ...(tp.v21?[renderControl(t,tp.tap,v=>{ tp.tap=v; tpPic(); tpSend(6,v); tpSend(0); scheduleRead(300); }),
    el("div",{class:"note"},"It works with both kinds of tempo. PRESET: a tap changes the delay, or the delay and the modulation, of the current preset only. GLOBAL: the same in every preset. A single preset can be left out with SYNC TO TEMPO = OFF in its modulation.")]:[]),
    el("div",{class:"note"},(tp.mode?"Now "+tp.bpm+" BPM. ":"")+"Global: delays, synced modulation, AUTO WAH and the drums share one tempo and the pedal remembers it. The tempo is set by tapping on the pedal, in the delay or in the looper."),
    sec("PROCESSOR LOAD"), picBox("loadpic",loadArt()), ...(tp.v36?[el("div",{id:"missbox"},...missBody())]:[]), el("div",{class:"note"},"The line under the presets shows how busy the two processors are: AMP runs the amp and cab, FX all other effects. The maximum matters: up to 80 % is fine, above 90 % the sound may crackle. Tap the line to clear the maximum"+(tp.v21?"; it also starts again when you change the preset.":"."))];
}
// ---------- Footswitch layout (NEW LIGHT 25, 27) ----------
// 5 switches: A B C play the bank, BANK DOWN and BANK UP play A and B of the next one. 6 switches: REVERB DELAY MOD play A B C of the next bank,
// BOOST and FX switch the blocks chosen here.
const SW_BLK=["NG","BST","FX","S/R","AMP","CAB","EQ","MOD","DLY","RVB"];
let swShown="";
function swArt(){
  const m=tp.lay, b=m?tp.base:Math.floor(curSlot/3), nx=(b+1)%32, W=500, two=x=>String(x+1).padStart(2,"0");
  const esc=t=>String(t||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]), nm=i=>{ const t=names[i]||""; return esc(t.length>14?t.slice(0,13)+"…":t); };
  const lit=(tp.v30&&m)||(tp.v29&&m===1) ? (Math.floor(curSlot/3)===b?"ABC"[curSlot%3]:Math.floor(curSlot/3)===nx?["AB",tp.v30?"BC":"ABC","ABC"][curSlot%3]:"") : null; // lights over A B C
  const sw=(c,row,cap,p,t1,t2)=>{ const pr=p!=null, cur=pr&&p===curSlot, x=54+98*c, y=row?172:68, col=!pr?"#a9b0bd":cur?"#171009":"#ffd9a0";
    if (pr){ t1=sn(p).replace(/(\d+)/,"$1-"); t2=nm(p); }
    return `<g transform="translate(${x} ${y})"><rect x="-46" y="-55" width="92" height="35" rx="6" fill="${cur?"#ffb648":"#0c0e13"}" stroke="${cur?"#ffe0a8":pr?"#6b5a3c":"#343a46"}"/>`+
      `<text y="${t2?-39:-33}" font-size="${pr?14.5:12.5}" font-weight="700" fill="${col}">${t1}</text>`+(t2?`<text y="-26" font-size="10" fill="${col}">${t2}</text>`:"")+
      `<circle r="17" cy="4" fill="#05060a" opacity=".55"/><circle r="15.5" fill="url(#s5r)" stroke="#2a2d33"/><circle r="10" fill="url(#s5c)" stroke="#8d929b" stroke-width=".6"/>`+(lit!==null&&"ABC".includes(cap)?`<circle class="led${lit.includes(cap)?" on":""}" cx="27" cy="-8" r="5" fill="${lit.includes(cap)?"#ff4a3d":"#3a1c1c"}" stroke="${lit.includes(cap)?"#ffb3ab":"#5a3a3a"}"/>`:"")+
      `<text y="33" font-size="11.5" font-weight="700" fill="#cfd4dd" letter-spacing=".5">${cap}</text></g>`; };
  const set=k=>{ const l=[...SW_BLK.filter((_,i)=>tp.as[k]>>i&1),...(nbOk()&&nb.bits>>20+k&1?["NAM"]:[])]; return !l.length?["–","nothing"]:l.length>3?[l.length+" blocks",l.slice(0,3).join(" ")+" …"]:l.length>1?[l.length+" blocks",l.join(" ")]:[l[0],"on / off"]; };
  const fx=n=>[n,"on / off"], P=(c,row,cap,p,t)=>sw(c,row,cap,p,...(t||[])), top=["REVERB","DELAY","MOD"];
  return `<svg class="art" viewBox="0 0 ${W} 216" role="img" aria-label="Footswitch layout" text-anchor="middle" font-family="${FONT_SANS.replace(/"/g,"'")}"><defs>`+
    `<linearGradient id="s5p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b303b"/><stop offset="1" stop-color="#171a21"/></linearGradient>`+
    `<radialGradient id="s5r" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#e9ecf1"/><stop offset=".55" stop-color="#9aa0aa"/><stop offset="1" stop-color="#4c515a"/></radialGradient>`+
    `<radialGradient id="s5c" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9aeb7"/></radialGradient></defs>`+
    `<rect x="1" y="1" width="${W-2}" height="214" rx="14" fill="url(#s5p)" stroke="#3b4250"/>`+
    P(0,0,"BANK ▲",m===1?nx*3+1:null,m===3?set(2):["BANK "+two((b+1)%32)])+P(0,1,"BANK ▼",m===1?nx*3:null,m===3?set(3):["BANK "+two((b+31)%32)])+
    top.map((n,i)=>P(1+i,0,n,m>1?nx*3+i:null,fx(["RVB","DLY","MOD"][i]))).join("")+[0,1,2].map(i=>P(1+i,1,"ABC"[i],b*3+i)).join("")+
    P(4,0,"FX",null,m>1?set(1):fx("FX"))+P(4,1,"BOOST",null,m>1?set(0):fx("BST"))+`</svg>`;
}
function swPaint(){ const e=$("swpic"); if (!e || !tpOk() || !tp.v25) return; e.hidden=tp.lay===4; const ob=$("opbox"); if (ob && ob.hidden!==(tp.lay!==4)){ ob.hidden=tp.lay!==4; if (tp.lay===4) opSend(14,0,0); }
  const h=tp.lay===4?"":swArt(); if (h!==swShown){ swShown=h; e.innerHTML=h; }
  document.querySelectorAll("#swsets .swset button").forEach(x=>x.classList.toggle("on",!!(+x.dataset.b===NB?nb&&nb.bits>>20+ +x.dataset.k&1:tp.as[+x.dataset.k]>>+x.dataset.b&1))); const s=$("swsets"); if (s) s.hidden=tp.lay<2||tp.lay>3; document.querySelectorAll(".swset.bank").forEach(x=>{ x.hidden=tp.lay!==3; }); }
const SW_NOTE=["The switches work as NUX made them.",
  "A B C play the bank, BANK ▼ and ▲ play A and B of the next one. They react when you lift your foot, because a hold (0.6 s) changes the bank; A, B or C confirm it.",
  "The bottom row plays the bank, REVERB, DELAY and MOD above it play A B C of the next one. BANK ▲ ▼ change the bank, any of the six switches confirms it. Holding BOOST still opens the tuner and holding FX the looper; in the looper the top row controls the loop. DELAY no longer taps the tempo in this mode.",
  "Presets as with 6: A B C and above them REVERB, DELAY and MOD = A B C of the next bank. BOOST, FX, BANK ▲ and BANK ▼ switch the effects you choose below. Hold BANK (0.6 s) to change the bank, any of the six preset switches confirms it. A tap on BANK works when you lift your foot.",
  "Ten free switches. Put any preset, effect, bank, tap, tuner or looper on a press and something else on a hold, up to 20 presets at once. Leave the hold off and the switch reacts at once."];
function swSettings(sec){
  if (!tpOk() || !tp.v25) return [];
  const pic=el("div",{class:"artbox setart",id:"swpic"}); pic.innerHTML=swShown=tp.lay===4?"":swArt(); pic.hidden=tp.lay===4;
  const txt=v=>SW_NOTE[v]+(!v||v===4?"":tp.v30?" The lights A B C tell the preset: one light = this bank; next bank: A and B = A, B and C = B, all three = C. The other lights show the effects.":v===1&&tp.v29?" The lights tell the preset: one light = A, B or C of the bank, A and B together = BANK ▼, all three = BANK ▲.":"");
  const note=el("div",{class:"note"},txt(tp.lay)), again=()=>setTimeout(()=>tpSend(0),150);
  const out=[sec("FOOTSWITCHES"), pic, renderControl({label:"LAYOUT",kind:"select",extra:tp.v27,options:["ORIGINAL","5 PRESETS",...(tp.v27?["6 PRESETS"]:[]),...(tp.v30?["6 PRESETS + 4 EFFECTS"]:[]),...(tp.v32?["OPEN (your own)"]:[])]},tp.lay,v=>{
    tp.lay=v; note.textContent=txt(v); swPaint(); if (tp.v27) tpSend(8,v); else tpSend(7,v?1:0); again(); }), note];
  if (!tp.v27) return out;
  const row=(k,n)=>el("div",{class:"swset"+(k>1?" bank":"")}, el("b",{},n), ...SW_BLK.map((t,i)=>{ const x=el("button",{type:"button","data-k":k,"data-b":i,class:tp.as[k]>>i&1?"on":""},t);
    x.onclick=()=>{ tp.as[k]^=1<<i; swPaint(); tpSend(9,k<<3|tp.as[k]>>7,tp.as[k]&127); again(); }; return x; }),
    ...(nbOk()?[(()=>{ const x=el("button",{type:"button","data-k":k,"data-b":NB,class:nb.bits>>20+k&1?"on":""},"NAM"); x.onclick=()=>{ nb.bits^=1<<20+k; swPaint(); tpSend(17,20+k,nb.bits>>20+k&1); again(); }; return x; })()]:[]));
  const sets=el("div",{id:"swsets"}, el("div",{class:"cl"},el("span",{},"EFFECTS TURNED ON AND OFF BY EACH SWITCH")), row(0,"BOOST"), row(1,"FX"), ...(tp.v30?[row(2,"BANK ▲"),row(3,"BANK ▼")]:[]),
    el("div",{class:"note"},"Choose one block or more for each switch. The first press turns all of them on, the next one turns them off. The light is on when all of them are on. The choice is the same for all presets."));
  sets.hidden=tp.lay<2||tp.lay>3; sets.querySelectorAll(".swset.bank").forEach(x=>{ x.hidden=tp.lay!==3; });
  const tp_=picBox("tailpic",tailsArt(tp.tails)), kvp=picBox("kvpic",kvArt(tp.kv)), tl=tp.v30?[sec("PRESET TAILS"), tp_, renderControl({label:"PRESET TAILS",kind:"toggle",min:0,max:1},tp.tails?1:0,v=>{ tp.tails=!!v; tp_.innerHTML=tailsArt(tp.tails); tpSend(12,v?1:0); again(); }),
    el("div",{class:"note"},"On: after a preset switch the old delay and reverb ring out with their own sound while the new preset already plays. Off: they are cut. Repeats that would never end fade out after 12 seconds, and if the processor runs out of time the tail is shortened.")]:[];
  return [...out, sets, ...(tp.v32?[opSettings()]:[]), ...nbSwitches(sec), ...tl, ...outSettings(sec), sec("KNOBS ON THE PEDAL"), kvp, renderControl({label:"KNOB VIEW",kind:"toggle",extra:true,min:0,max:1},tp.kv?1:0,v=>{ tp.kv=v?1:0; kvp.innerHTML=kvArt(tp.kv); tpSend(10,tp.kv); again(); }),
    el("div",{class:"note"},"Turn a knob of AMP, FX, MOD, DELAY or REVERB and the pedal shows that page with the value moving. After 5 seconds it goes back by itself; a preset switch closes it at once. A page opened while editing on the pedal stays open. The dot on a knob marks the saved value.")];
}
