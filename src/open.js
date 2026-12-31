// ---------- Footswitch layout OPEN and split outputs (NEW LIGHT 32, 33) ----------
// Every switch has a function for a press, one for a hold (0 = hold is off and the press reacts at once) and a set of lights.
// "15 00 4C 04 0D <switch*3 + 0 press, 1 hold, 2 lights> <bits 7-13> <bits 0-6>", 0E = send the table, 10 <0-4> = copy a ready layout; all three are answered by
// 4D 03: version, layout, 10 x press, hold, lights as two 7-bit bytes.
// Function = type<<10 | argument. Types: 0 off, 1 effects (mask) on/off together, 2 effects each swapped, 3 preset 0-5 = A B C of this and the next bank,
// 4 fixed preset, 5 bank up, 6 bank down, 7 next, 8 previous preset, 9 tap, 10 tuner, 11 looper.
const OP_SW=["BANK ▲","REVERB","DELAY","MOD","FX","BANK ▼","A","B","C","BOOST"], OP_POS=[[0,0],[1,0],[2,0],[3,0],[4,0],[0,1],[1,1],[2,1],[3,1],[4,1]];
const OP_FN=["Nothing","Effects on / off","Swap effects","Preset of the bank","One fixed preset","Bank up","Bank down","Next preset","Previous preset","Tap tempo","Tuner","Looper","Second effect"], OP_FNS=()=>OP_FN.slice(0,v39()?13:12);
const OP_BPR=["A of this bank","B of this bank","C of this bank","A of the next bank","B of the next bank","C of the next bank"];
const OP_LED=["A","B","C","BOOST","FX","MOD","DELAY","REVERB"], OP_LEDSW=[6,7,8,9,4,3,2,1];   // light -> the switch it sits at
const OP_READY=["Original","5 presets","6 presets","6 + 4","Original + 2","10 presets","20 presets","Empty"], OP_ORD=()=>tp.v36?[7,5,6,0,1,2,3,4]:[0,1,2,3,4];   // the last three since NEW LIGHT 36
let op=null, opSel=6, opUndo=null, opBusy=0;   // opBusy: a whole layout is on its way, answers in between show it half done
const opVal=(t,a)=>t<<10|a, opT=v=>v>>10&15, opA=v=>v&1023;   // bit 14 = NAM belongs to the effects (NEW LIGHT 35)
const opOk=v=>{ const t=opT(v), a=opA(v); return Number.isInteger(v) && v>=0 && v<0x8000 && (!(v&NBIT) || t===1 || t===2) && t<(v39()?13:12) && (t===12?a<5:t===3?a<6:t===4?a<96:t===1||t===2||a===0); };
const opSets=v=>[...SW_BLK.filter((_,i)=>v>>i&1),...(v&NBIT?["NAM"]:[])];
function opMerge(){ if (!op||opBusy||!nb) return; let ch=false; op.forEach((x,j)=>[0,1].forEach(w=>{ const t=opT(x[w]), v=(x[w]&0x3FFF)|((t===1||t===2)&&nb.bits>>j*2+w&1?NBIT:0); if (v!==x[w]){ x[w]=v; ch=true; } })); if (ch) opPaint(); }
function opSend(what,a,v){ if (output) try { output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,what,a,v>>7&127,v&127,0xF7]); } catch(e){ diag("Switches: "+e.message); } }
function opReply(d){ if (opBusy) return; const n=[]; for (let j=0;j<10;j++){ const g=i=>d[2+6*j+2*i]<<7|d[3+6*j+2*i], q=w=>{ const v=g(w), t=opT(v); return (t===1||t===2)&&nb&&nb.bits>>j*2+w&1?v|NBIT:v; }; n.push([q(0),q(1),g(2),d.length>=92?d[62+3*j]<<7|d[63+3*j]:0,d.length>=92?d[64+3*j]:0]); } const ch=JSON.stringify(n)!==JSON.stringify(op); op=n; if (ch) opPaint(); }
function opSet(j,w,v){ if (!op||opBusy) return; op[j][w]=v; opSend(13,w<3?j*3+w:w*10+j,v&0x3FFF); if (w<2 && nbOk()){ const k=j*2+w, on=v&NBIT?1:0; if ((nb.bits>>k&1)!==on){ nb.bits^=1<<k; tpSend(17,k,on); } } opPaint(); }
function opAll(t){ op=t.map(x=>x.slice()); const id=opBusy=Date.now()+Math.random(), all=op.flatMap((x,j)=>[0,1,2].map(w=>[j*3+w,x[w]&0x3FFF])), hl=v41()?op.flatMap((x,j)=>[[30+j,x[3]||0],[40+j,x[4]||0]]):[]; let i=0, h=0;
  const st=()=>{ if (opBusy!==id) return; if (i<30){ opSend(13,...all[i]); i++; setTimeout(st,12); } else if (h<hl.length){ opSend(13,...hl[h]); h++; setTimeout(st,12); } else if (i<50 && nbOk()){ const k=i-30, v=op[k>>1][k&1]&NBIT?1:0; nb.bits=v?nb.bits|1<<k:nb.bits&~(1<<k); tpSend(17,k,v); i++; setTimeout(st,12); } else setTimeout(()=>{ if (opBusy===id){ opBusy=0; opSend(14,0,0); } },150); }; st(); opPaint(); }
function opName(v,short){
  const t=opT(v), a=opA(v), s=opSets(v);
  if (t===1||t===2) return (t===2?"swap ":"")+(!s.length?"no effect":short&&s.length>2?s.length+" effects":s.join(" + "));
  if (t===3){ const b=tp.base, k=(b+(a>2?1:0))%32; return sn(k*3+a%3).replace(/(\d+)/,"$1-"); }
  return t===4?sn(a).replace(/(\d+)/,"$1-"):["–","","","","","BANK ▲","BANK ▼","PRESET +","PRESET –","TAP","TUNER","LOOPER","2ND "+AL_ID[a]][t];
}
const opPre=v=>opT(v)===4?opA(v):opT(v)===3?((tp.base+(opA(v)>2?1:0))%32)*3+opA(v)%3:null;
function opArt(){
  const esc=t=>String(t||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]), cut=(t,n)=>t.length>n?t.slice(0,n-1)+"…":t;
  const chip=(y,tag,v,off)=>{ const pr=opPre(v), cur=pr!=null&&pr===curSlot, t=off?"+ "+tag.toLowerCase():opName(v,1), sub=pr!=null?cut(names[pr]||"",15):"";
    return `<rect x="-45" y="${y}" width="90" height="36" rx="8" fill="${off?"none":cur?"#ffb648":pr!=null?"#3a2f1c":"#20303c"}" stroke="${off?"#4a5264":cur?"#ffe0a8":pr!=null?"#a98544":"#4f8199"}" ${off?'stroke-dasharray="4 4"':""}/>`+
      `<text y="${y+(sub?16:23)}" font-size="${off?11.5:t.length>11?10.5:t.length>8?12:15}" font-weight="${off?500:800}" fill="${off?"#7d8594":cur?"#171009":pr!=null?"#ffd9a0":"#cfeafc"}">${esc(cut(t,15))}</text>`+(sub?`<text y="${y+29}" font-size="10" fill="${cur?"#171009":"#c9b48c"}">${esc(sub)}</text>`:"")+(off?"":`<text x="-45" y="${y-3}" font-size="8.5" font-weight="700" text-anchor="start" letter-spacing=".8" fill="#7d8594">${tag}</text>`); };
  const one=j=>{ const [p,h,l,hl]=op[j], [c,r]=OP_POS[j], x=53+98.5*c, y=r?258:98, on=j===opSel, H=opT(h)>0, L=OP_LED.map((n,i)=>l>>i&1?n:"").filter(Boolean);
    return `<g class="opsw" data-j="${j}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(OP_SW[j]+": press "+opName(p)+", hold "+(H?opName(h):"off"))}" transform="translate(${x} ${y})"><rect x="-48.5" y="-76" width="97" height="152" rx="12" fill="${on?"rgba(255,182,72,.14)":"rgba(255,255,255,.03)"}" stroke="${on?"#ffb648":"#343b49"}" stroke-width="${on?2:1}"/>`+
      chip(-58,"PRESS",p,!opT(p))+`<circle r="19" cy="3" fill="url(#s5r)" stroke="#2a2d33"/><circle r="12.5" cy="3" fill="url(#s5c)" stroke="#8d929b" stroke-width=".6"/>`+
      L.slice(0,3).map((n,i)=>`<circle cx="${29+(i%2)*9}" cy="${-4+i*7}" r="3.6" fill="#ff4a3d" stroke="#ffb3ab" stroke-width=".8"/>`).join("")+(H?OP_LED.filter((n,i)=>hl>>i&1).slice(0,3).map((n,i)=>`<circle cx="${-29-(i%2)*9}" cy="${-4+i*7}" r="3.6" fill="none" stroke="#ff8a7d" stroke-width="1.8"/>`).join(""):"")+chip(34,"HOLD",h,!H)+`</g>`; };
  return `<svg class="art" viewBox="0 0 500 344" role="group" aria-label="Ten free footswitches, choose one" text-anchor="middle" font-family="${FONT_SANS.replace(/"/g,"'")}"><defs>`+
    `<radialGradient id="s5r" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#e9ecf1"/><stop offset=".55" stop-color="#9aa0aa"/><stop offset="1" stop-color="#4c515a"/></radialGradient>`+
    `<radialGradient id="s5c" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9aeb7"/></radialGradient></defs>`+
    `<rect x="1" y="1" width="498" height="342" rx="14" fill="#14171e" stroke="#ffb648" stroke-opacity=".55"/>`+OP_SW.map((_,j)=>one(j)).join("")+`</svg>`;
}
// what to watch out for in the whole layout
function opWarn(){
  const w=[], use=OP_LED.map((_,i)=>op.map((x,j)=>x[2]>>i&1?j:-1).filter(j=>j>=0)), T=op.flatMap(x=>[x[0],x[1]]).map(opT);
  // presets of this and the next bank share A B C on purpose; any other shared light cannot be told apart
  use.forEach((l,i)=>{ const o=l.filter(j=>opPre(op[j][0])==null); if (l.length>1&&o.length) w.push("Light "+OP_LED[i]+" is used by "+l.map(j=>OP_SW[j]).join(", ")+". You won't see which of them is on."); });
  op.forEach((x,j)=>{ if ((opT(x[0])===1||opT(x[0])===2)&&!opSets(x[0]).length) w.push(OP_SW[j]+": choose at least one effect."); });
  return w;
}
function opFnRow(w){
  const j=opSel, v=op[j][w], t=opT(v), a=opA(v), box=el("div",{class:"opfn"}), s=el("select",{"aria-label":w?"Function when held":"Function when pressed"});
  OP_FNS().forEach((n,i)=>{ if (w&&!i) return; s.append(el("option",{value:i},n)); }); s.value=String(t);
  s.onchange=()=>{ const n=+s.value; opSet(j,w,opVal(n,n===1||n===2?(t===1||t===2?a:2):n===4?curSlot:n===12?2:0)|((n===1||n===2)&&(t===1||t===2)?v&NBIT:0)); }; box.append(s);
  if (t===1||t===2) box.append(el("div",{class:"swset opfx"},...SW_BLK.map((n,i)=>{ const b=el("button",{type:"button",class:a>>i&1?"on":"","aria-pressed":a>>i&1?"true":"false"},n); b.onclick=()=>opSet(j,w,v^1<<i); return b; }),
    ...(nbOk()?[(()=>{ const b=el("button",{type:"button",class:v&NBIT?"on":"","aria-pressed":v&NBIT?"true":"false"},"NAM"); b.onclick=()=>opSet(j,w,v^NBIT); return b; })()]:[])));
  if (t===12){ const q=el("select",{"aria-label":"Which effect"}); AL_ID.forEach((n,i)=>q.append(el("option",{value:i},n))); q.value=String(a); q.onchange=()=>opSet(j,w,opVal(12,+q.value)); box.append(q); }
  if (t===3||t===4){ const q=el("select",{"aria-label":"Preset"}); if (t===3) OP_BPR.forEach((n,i)=>q.append(el("option",{value:i},n))); else for (let i=0;i<96;i++) q.append(el("option",{value:i},sn(i)+"  "+(names[i]||"—")));
    q.value=String(a); q.onchange=()=>opSet(j,w,opVal(t,+q.value)); box.append(q); }
  return box;
}
const OP_STY=["As usual","Lit","Blink slowly","Blink fast","Blink in tempo","Lit when it is off"];
const OP_STN="As usual: the lights are lit while the job is on, a lone DELAY blinks in tempo, bank switches blink while a bank waits. TAP with \"Blink in tempo\" shows the tempo all the time. No light chosen = the switch shows nothing.";
function opPanel(){
  const j=opSel, [p,h,l,hl,st]=op[j], H=opT(h)>0, out=[], T=opT(p), F=v41();
  const lamps=(w,m)=>el("div",{class:"swset opled"},...OP_LED.map((n,i)=>{ const b=el("button",{type:"button",class:m>>i&1?"on":"","aria-pressed":m>>i&1?"true":"false"},el("i",{}),n); b.onclick=()=>opSet(j,w,m^1<<i); return b; }));
  const style=k=>{ const s=el("select",{class:"opst","aria-label":k?"How the lights of the hold shine":"How the lights of the press shine"}); OP_STY.forEach((n,i)=>s.append(el("option",{value:i},n))); s.value=String(st>>3*k&7); s.onchange=()=>opSet(j,4,st&~(7<<3*k)|+s.value<<3*k); return s; };
  out.push(el("div",{class:"opttl"},el("b",{},OP_SW[j]),el("span",{},H?"reacts when you lift your foot":"reacts at once")));
  out.push(el("div",{class:"oprow"},el("label",{},"PRESS"),opFnRow(0)));
  const sw=el("button",{type:"button",class:"optg"+(H?" on":""),"aria-pressed":H?"true":"false"},H?"ON":"OFF"); sw.onclick=()=>opSet(j,1,H?0:opVal(j===5?6:j===4?11:j===9?10:5,0));
  out.push(el("div",{class:"oprow"},el("label",{},"HOLD"),el("div",{class:"ophold"},sw,...(H?[opFnRow(1)]:[el("span",{class:"note"},"Not used, so the press reacts at once.")]))));
  out.push(el("div",{class:"oprow"},el("label",{},"LIGHTS"),el("div",{},lamps(2,l),...(F?[style(0)]:[]))));
  if (F && H) out.push(el("div",{class:"oprow"},el("label",{},"LIGHTS OF THE HOLD"),el("div",{},lamps(3,hl),style(1))));
  if (F) out.push(el("div",{class:"note"},OP_STN));
  out.push(el("div",{class:"note"},T===1?"First press: all of them on, next press: all off. The lights are on when all of them are on.":T===2?"Each press turns every chosen effect the other way: what is on goes off and what is off goes on. The lights are on when the first of them is on.":T===3||T===4?"The lights are on when this preset plays."+(tp.v36&&H&&opPre(h)!=null?(F&&(hl||st>>3)?"":" They blink when the preset of the hold plays."):""):T===12?"Swaps the main effect and the second one of this preset. The lights are on while the second one plays.":T===5||T===6?"The lights blink while the new bank waits for a preset.":"The lights are on only while you hold the switch down."));
  return out;
}
// nothing is assigned yet, the way the pedal starts
function opFresh(){ return !!op && !!tp.v36 && op.every(x=>!x[0]&&!x[1]); }
function opPaint(){ const e=$("opbox"); if (!e||!op||!tpOk()) return; const f=document.activeElement, k=f&&e.contains(f)?[...e.querySelectorAll("button,select,.opsw")].indexOf(f):-1; e.replaceChildren(...opBody()); if (k>=0){ const n=[...e.querySelectorAll("button,select,.opsw")][k]; if (n) n.focus({preventScroll:true}); } }
function opBody(){
  if (!op) return [el("div",{class:"note"},"Reading the switches from the pedal…")];
  const pic=el("div",{class:"artbox setart oppic"}); pic.innerHTML=opArt();
  pic.querySelectorAll(".opsw").forEach(g=>{ const f=()=>{ opSel=+g.dataset.j; opPaint(); }; g.onclick=f; g.onkeydown=e=>{ if (e.key==="Enter"||e.key===" "){ e.preventDefault(); f(); } }; });
  const w=opWarn(), bt=(t,f,c)=>{ const b=el("button",{type:"button",...(c?{class:c}:{})},t); b.onclick=f; return b; }, old=()=>{ opUndo=op.map(x=>x.slice()); };
  const file=el("input",{type:"file",accept:".json,application/json",style:"display:none"});
  file.onchange=async()=>{ try { const t=JSON.parse(await file.files[0].text()), s=t&&t.switches; if (t.type!=="trident-switches"||!Array.isArray(s)||s.length!==10||!s.every(x=>Array.isArray(x)&&(x.length===3||(x.length===5&&x[3]>=0&&x[3]<256&&(x[4]&7)<6&&x[4]>>3<6))&&opOk(x[0])&&opOk(x[1])&&Number.isInteger(x[2])&&x[2]>=0&&x[2]<256)) throw new Error("this is not a switch layout"); old(); opAll(s.map(x=>[...x,0,0].slice(0,5))); toast("Layout loaded"); } catch(e){ toast("✗ "+e.message,"bad"); } };
  return [...(opFresh()?[el("div",{class:"note warn",id:"opfresh"},el("b",{},"All ten switches are free. "),"Tap any of them and put anything on it: any preset, one or more effects, a second effect, bank, tap tempo, tuner or looper. A hold can do something else, or stay off.")]:[]), pic, el("div",{class:"oppan"},...opPanel()), ...(w.length?[el("div",{class:"note opwarn"},...w.map(x=>el("div",{},"⚠ "+x)))]:[]),
    el("div",{class:"cl"},el("span",{},"OR START FROM A READY LAYOUT")), el("div",{class:"swset"},...OP_ORD().map(i=>[OP_READY[i],i]).map(([n,i])=>bt(n,()=>{ old(); opBusy=0; opSend(16,i,0); if (nbOk()) nbAsk(); toast(n+" copied"); })), ...(opUndo?[bt("↩ Undo",()=>{ const u=opUndo; opUndo=null; opAll(u); },"pri")]:[])),
    el("div",{class:"swset"}, bt("Save layout to a file",()=>shareFile(JSON.stringify({type:"trident-switches",version:1,switches:op}),"trident-switches.json","application/json")), bt("Load layout…",()=>file.click()), file),
    el("div",{class:"note"},"The layout is the same for all presets and the pedal keeps it. On the pedal: GLOBAL → OPEN SWITCHES, step on a switch and choose with SELECT and PARAM.")];
}
function opSettings(){ const e=el("div",{id:"opbox"},...opBody()); e.hidden=tp.lay!==4; if (tp.lay===4) opSend(14,0,0); return e; }

// Outputs: where the sound without the IR goes. NEW LIGHT 36: 0F <0 original, 1 left with and right without IR, 2 SEND without IR>, 12 0B <0-100> = its level.
const OUT_OPT=["ORIGINAL","L/R SPLIT","SEND WITHOUT IR"];
const OUT_NOTE=["The original routing. Every output plays the same sound with the IR, SEND works as before and nothing in the signal is changed.",
  "Left (XLR L or OUT 1) plays in mono with the IR: to the PA. Right (OUT 2 or XLR R) plays in mono without the IR: to an amp on stage. XLR L and OUT 1 always play the same, so leave OUT 1 and XLR R empty.",
  "XLR and jack play in stereo with the IR: to the PA. SEND plays in mono without the IR: to an amp on stage. SEND cannot be used for an effect loop in this setting."];
function outWarn(){ return tp.out&&gset&&gset[0]>0 ? "⚠ OUTPUT MODE is "+["STUDIO DIRECT","AMP FRONT","AMP REAR"][gset[0]]+", which turns the CAB off on every output. Set it to STUDIO DIRECT below, otherwise the PA gets no IR either." : ""; }
function outPaint(){ const e=$("outbox"); if (e) e.replaceChildren(...outBody()); }
function outBody(){
  const again=()=>setTimeout(()=>tpSend(0),150), w=outWarn(), lv=nb?nb.lv:50;
  const L=renderControl({label:tp.out===1?"LEVEL OF THE RIGHT SIDE":"LEVEL OF SEND",min:0,max:100},lv,v=>{ if (nb) nb.lv=v; nbT=Date.now(); tpSend(18,11,v); }); L.id="outlv";
  return [picBox("outpic",outArt36()), renderControl({label:"OUTPUTS",kind:"select",options:OUT_OPT},tp.out,v=>{ tp.out=v; tpSend(15,v); outPaint(); again(); }), el("div",{class:"note"},OUT_NOTE[tp.out]), ...(w?[el("div",{class:"note warn"},w)]:[]),
    ...(tp.out?[L, el("div",{class:"note"},tp.out===1?"50 is as loud as the left side. Turn it down if the amp input distorts.":"50 is as loud as SEND of the S/R block at 50, 100 is 16 dB more. Start at 50, so that the amp input does not distort."),
      el("div",{class:"note"},"Without the IR you get the whole sound with all effects, just as if CAB was off. The pedal works out the IR at the very end; your chain on the screen stays as it is, and the side with the IR comes about 1 ms later. Only when BST, FX, a MOD synth or SHIMMER stands behind the CAB, the CAB keeps its place and what plays behind it keeps the tone of the IR.")]:[])];
}
function outSettings(sec){
  if (!tp.v32) return [];
  if (tp.v36) return [sec("OUTPUTS"), el("div",{id:"outbox"},...outBody())];
  const b=el("button",{type:"button"},"Set the outputs to ORIGINAL"); b.onclick=()=>{ tp.out=0; tpSend(15,0); setTimeout(()=>{ tpSend(0); refreshSettings(); },200); };
  return [sec("OUTPUTS"), el("div",{class:"note"+(tp.out?" warn":"")},(tp.out?"⚠ ":"")+"Separate outputs need NEW LIGHT 36. In older versions the sound without the IR still contained some of it."), ...(tp.out?[b]:[])];
}
