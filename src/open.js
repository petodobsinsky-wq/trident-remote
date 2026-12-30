// ---------- Footswitch layout OPEN and split outputs (NEW LIGHT 32, 33) ----------
// Every switch has a function for a press, one for a hold (0 = hold is off and the press reacts at once) and a set of lights.
// "15 00 4C 04 0D <switch*3 + 0 press, 1 hold, 2 lights> <bits 7-13> <bits 0-6>", 0E = send the table, 10 <0-4> = copy a ready layout; all three are answered by
// 4D 03: version, layout, 10 x press, hold, lights as two 7-bit bytes. 0F <0-3> <0/1> = outputs: 0 original (nothing changed), 1 jack, 2 XLR, 3 SEND without IR, and the other wiring.
// Function = type<<10 | argument. Types: 0 off, 1 effects (mask) on/off together, 2 effects each swapped, 3 preset 0-5 = A B C of this and the next bank,
// 4 fixed preset, 5 bank up, 6 bank down, 7 next, 8 previous preset, 9 tap, 10 tuner, 11 looper.
const OP_SW=["BANK ▲","REVERB","DELAY","MOD","FX","BANK ▼","A","B","C","BOOST"], OP_POS=[[0,0],[1,0],[2,0],[3,0],[4,0],[0,1],[1,1],[2,1],[3,1],[4,1]];
const OP_FN=["Nothing","Effects on / off","Swap effects","Preset of the bank","One fixed preset","Bank up","Bank down","Next preset","Previous preset","Tap tempo","Tuner","Looper"];
const OP_BPR=["A of this bank","B of this bank","C of this bank","A of the next bank","B of the next bank","C of the next bank"];
const OP_LED=["A","B","C","BOOST","FX","MOD","DELAY","REVERB"], OP_LEDSW=[6,7,8,9,4,3,2,1];   // light -> the switch it sits at
const OP_READY=["Original","5 presets","6 presets","6 + 4","Original + 2"];
let op=null, opSel=6, opUndo=null, opBusy=0;   // opBusy: a whole layout is on its way, answers in between show it half done
const opVal=(t,a)=>t<<10|a, opT=v=>v>>10&15, opA=v=>v&1023;   // bit 14 = NAM belongs to the effects (NEW LIGHT 35)
const opOk=v=>{ const t=opT(v), a=opA(v); return Number.isInteger(v) && v>=0 && v<0x8000 && (!(v&NBIT) || t===1 || t===2) && t<12 && (t===3?a<6:t===4?a<96:t===1||t===2||a===0); };
const opSets=v=>[...SW_BLK.filter((_,i)=>v>>i&1),...(v&NBIT?["NAM"]:[])];
function opMerge(){ if (!op||opBusy||!nb) return; let ch=false; op.forEach((x,j)=>[0,1].forEach(w=>{ const t=opT(x[w]), v=(x[w]&0x3FFF)|((t===1||t===2)&&nb.bits>>j*2+w&1?NBIT:0); if (v!==x[w]){ x[w]=v; ch=true; } })); if (ch) opPaint(); }
function opSend(what,a,v){ if (output) try { output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,what,a,v>>7&127,v&127,0xF7]); } catch(e){ diag("Switches: "+e.message); } }
function opReply(d){ if (opBusy) return; const n=[]; for (let j=0;j<10;j++){ const g=i=>d[2+6*j+2*i]<<7|d[3+6*j+2*i], q=w=>{ const v=g(w), t=opT(v); return (t===1||t===2)&&nb&&nb.bits>>j*2+w&1?v|NBIT:v; }; n.push([q(0),q(1),g(2)]); } const ch=JSON.stringify(n)!==JSON.stringify(op); op=n; if (ch) opPaint(); }
function opSet(j,w,v){ if (!op||opBusy) return; op[j][w]=v; opSend(13,j*3+w,v&0x3FFF); if (w<2 && nbOk()){ const k=j*2+w, on=v&NBIT?1:0; if ((nb.bits>>k&1)!==on){ nb.bits^=1<<k; tpSend(17,k,on); } } opPaint(); }
function opAll(t){ op=t.map(x=>x.slice()); const id=opBusy=Date.now()+Math.random(), all=op.flat(); let i=0;
  const st=()=>{ if (opBusy!==id) return; if (i<30){ opSend(13,i,all[i]&0x3FFF); i++; setTimeout(st,12); } else if (i<50 && nbOk()){ const k=i-30, v=op[k>>1][k&1]&NBIT?1:0; nb.bits=v?nb.bits|1<<k:nb.bits&~(1<<k); tpSend(17,k,v); i++; setTimeout(st,12); } else setTimeout(()=>{ if (opBusy===id){ opBusy=0; opSend(14,0,0); } },150); }; st(); opPaint(); }
function opName(v,short){
  const t=opT(v), a=opA(v), s=opSets(v);
  if (t===1||t===2) return (t===2?"swap ":"")+(!s.length?"no effect":short&&s.length>2?s.length+" effects":s.join(" + "));
  if (t===3){ const b=tp.base, k=(b+(a>2?1:0))%32; return sn(k*3+a%3).replace(/(\d+)/,"$1-"); }
  return t===4?sn(a).replace(/(\d+)/,"$1-"):["–","","","","","BANK ▲","BANK ▼","PRESET +","PRESET –","TAP","TUNER","LOOPER"][t];
}
const opPre=v=>opT(v)===4?opA(v):opT(v)===3?((tp.base+(opA(v)>2?1:0))%32)*3+opA(v)%3:null;
function opArt(){
  const esc=t=>String(t||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]), cut=(t,n)=>t.length>n?t.slice(0,n-1)+"…":t, L=op[opSel][2];
  const one=j=>{ const [p,h]=op[j], [c,r]=OP_POS[j], x=54+98*c, y=r?186:74, on=j===opSel, pr=opPre(p), cur=pr===curSlot, li=OP_LEDSW.indexOf(j), lit=li>=0&&L>>li&1;
    const t1=opName(p,1), t2=opT(h)?"hold "+opName(h,1):pr!=null?names[pr]||"":"";
    return `<g class="opsw" data-j="${j}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(OP_SW[j]+": "+opName(p)+(opT(h)?", hold: "+opName(h):""))}" transform="translate(${x} ${y})"><rect x="-48" y="-62" width="96" height="104" rx="9" fill="${on?"rgba(255,182,72,.16)":"transparent"}" stroke="${on?"#ffb648":"transparent"}" stroke-width="1.6"/>`+
      `<rect x="-44" y="-57" width="88" height="37" rx="6" fill="${cur?"#ffb648":"#0c0e13"}" stroke="${cur?"#ffe0a8":pr!=null?"#6b5a3c":"#343a46"}"/>`+
      `<text y="${t2?-41:-34}" font-size="${t1.length>11?10.5:t1.length>8?12:14}" font-weight="700" fill="${cur?"#171009":pr!=null?"#ffd9a0":"#dfe4ec"}">${esc(cut(t1,15))}</text>`+(t2?`<text y="-27" font-size="10" fill="${cur?"#171009":"#a9b0bd"}">${esc(cut(t2,16))}</text>`:"")+
      `<circle r="17" cy="4" fill="#05060a" opacity=".55"/><circle r="15.5" fill="url(#s5r)" stroke="#2a2d33"/><circle r="10" fill="url(#s5c)" stroke="#8d929b" stroke-width=".6"/>`+
      (li>=0?`<circle class="led${lit?" on":""}" cx="29" cy="-9" r="5.5" fill="${lit?"#ff4a3d":"#3a1c1c"}" stroke="${lit?"#ffb3ab":"#5a3a3a"}"/>`:"")+
      `<text y="35" font-size="11.5" font-weight="700" fill="#cfd4dd" letter-spacing=".5">${OP_SW[j]}</text></g>`; };
  return `<svg class="art" viewBox="0 0 500 236" role="group" aria-label="Footswitches, choose one" text-anchor="middle" font-family="${FONT_SANS.replace(/"/g,"'")}"><defs>`+
    `<linearGradient id="s5p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b303b"/><stop offset="1" stop-color="#171a21"/></linearGradient>`+
    `<radialGradient id="s5r" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#e9ecf1"/><stop offset=".55" stop-color="#9aa0aa"/><stop offset="1" stop-color="#4c515a"/></radialGradient>`+
    `<radialGradient id="s5c" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9aeb7"/></radialGradient></defs>`+
    `<rect x="1" y="1" width="498" height="234" rx="14" fill="url(#s5p)" stroke="#3b4250"/>`+OP_SW.map((_,j)=>one(j)).join("")+`</svg>`;
}
// what to watch out for in the whole layout
function opWarn(){
  const w=[], use=OP_LED.map((_,i)=>op.map((x,j)=>x[2]>>i&1?j:-1).filter(j=>j>=0)), T=op.flatMap(x=>[x[0],x[1]]).map(opT);
  // presets of this and the next bank share A B C on purpose; any other shared light cannot be told apart
  use.forEach((l,i)=>{ const o=l.filter(j=>opPre(op[j][0])==null); if (l.length>1&&o.length) w.push("Light "+OP_LED[i]+" is used by "+l.map(j=>OP_SW[j]).join(", ")+". You won't see which of them is on."); });
  if (!T.some(t=>t>=5&&t<=8)) w.push("No switch changes the bank. The other presets are reached by turning SELECT on the pedal.");
  op.forEach((x,j)=>{ if ((opT(x[0])===1||opT(x[0])===2)&&!opSets(x[0]).length) w.push(OP_SW[j]+": choose at least one effect."); });
  return w;
}
function opFnRow(w){
  const j=opSel, v=op[j][w], t=opT(v), a=opA(v), box=el("div",{class:"opfn"}), s=el("select",{"aria-label":w?"Function when held":"Function when pressed"});
  OP_FN.forEach((n,i)=>{ if (w&&!i) return; s.append(el("option",{value:i},n)); }); s.value=String(t);
  s.onchange=()=>{ const n=+s.value; opSet(j,w,opVal(n,n===1||n===2?(t===1||t===2?a:2):n===4?curSlot:0)|((n===1||n===2)&&(t===1||t===2)?v&NBIT:0)); }; box.append(s);
  if (t===1||t===2) box.append(el("div",{class:"swset opfx"},...SW_BLK.map((n,i)=>{ const b=el("button",{type:"button",class:a>>i&1?"on":"","aria-pressed":a>>i&1?"true":"false"},n); b.onclick=()=>opSet(j,w,v^1<<i); return b; }),
    ...(nbOk()?[(()=>{ const b=el("button",{type:"button",class:v&NBIT?"on":"","aria-pressed":v&NBIT?"true":"false"},"NAM"); b.onclick=()=>opSet(j,w,v^NBIT); return b; })()]:[])));
  if (t===3||t===4){ const q=el("select",{"aria-label":"Preset"}); if (t===3) OP_BPR.forEach((n,i)=>q.append(el("option",{value:i},n))); else for (let i=0;i<96;i++) q.append(el("option",{value:i},sn(i)+"  "+(names[i]||"—")));
    q.value=String(a); q.onchange=()=>opSet(j,w,opVal(t,+q.value)); box.append(q); }
  return box;
}
function opPanel(){
  const j=opSel, [p,h,l]=op[j], H=opT(h)>0, out=[], T=opT(p);
  out.push(el("div",{class:"opttl"},el("b",{},OP_SW[j]),el("span",{},H?"reacts when you lift your foot":"reacts at once")));
  out.push(el("div",{class:"oprow"},el("label",{},"PRESS"),opFnRow(0)));
  const sw=el("button",{type:"button",class:"optg"+(H?" on":""),"aria-pressed":H?"true":"false"},H?"ON":"OFF"); sw.onclick=()=>opSet(j,1,H?0:opVal(j===5?6:j===4?11:j===9?10:5,0));
  out.push(el("div",{class:"oprow"},el("label",{},"HOLD"),el("div",{class:"ophold"},sw,...(H?[opFnRow(1)]:[el("span",{class:"note"},"Only the press is used.")]))));
  out.push(el("div",{class:"oprow"},el("label",{},"LIGHTS"),el("div",{class:"swset opled"},...OP_LED.map((n,i)=>{ const b=el("button",{type:"button",class:l>>i&1?"on":"","aria-pressed":l>>i&1?"true":"false"},el("i",{}),n); b.onclick=()=>opSet(j,2,l^1<<i); return b; }))));
  out.push(el("div",{class:"note"},T===1?"First press: all of them on, next press: all off. The lights are on when all of them are on.":T===2?"Each press turns every chosen effect the other way: what is on goes off and what is off goes on. The lights are on when the first of them is on.":T===3||T===4?"The lights are on when this preset plays.":T===5||T===6?"The lights blink while the new bank waits for a preset.":"The lights are on only while you hold the switch down."));
  return out;
}
function opPaint(){ const e=$("opbox"); if (!e||!op||!tpOk()) return; const f=document.activeElement, k=f&&e.contains(f)?[...e.querySelectorAll("button,select,.opsw")].indexOf(f):-1; e.replaceChildren(...opBody()); if (k>=0){ const n=[...e.querySelectorAll("button,select,.opsw")][k]; if (n) n.focus({preventScroll:true}); } }
function opBody(){
  if (!op) return [el("div",{class:"note"},"Reading the switches from the pedal…")];
  const pic=el("div",{class:"artbox setart oppic"}); pic.innerHTML=opArt();
  pic.querySelectorAll(".opsw").forEach(g=>{ const f=()=>{ opSel=+g.dataset.j; opPaint(); }; g.onclick=f; g.onkeydown=e=>{ if (e.key==="Enter"||e.key===" "){ e.preventDefault(); f(); } }; });
  const w=opWarn(), bt=(t,f,c)=>{ const b=el("button",{type:"button",...(c?{class:c}:{})},t); b.onclick=f; return b; }, old=()=>{ opUndo=op.map(x=>x.slice()); };
  const file=el("input",{type:"file",accept:".json,application/json",style:"display:none"});
  file.onchange=async()=>{ try { const t=JSON.parse(await file.files[0].text()), s=t&&t.switches; if (t.type!=="trident-switches"||!Array.isArray(s)||s.length!==10||!s.every(x=>Array.isArray(x)&&x.length===3&&opOk(x[0])&&opOk(x[1])&&Number.isInteger(x[2])&&x[2]>=0&&x[2]<256)) throw new Error("this is not a switch layout"); old(); opAll(s); toast("Layout loaded"); } catch(e){ toast("✗ "+e.message,"bad"); } };
  return [pic, el("div",{class:"oppan"},...opPanel()), ...(w.length?[el("div",{class:"note opwarn"},...w.map(x=>el("div",{},"⚠ "+x)))]:[]),
    el("div",{class:"cl"},el("span",{},"START FROM A READY LAYOUT")), el("div",{class:"swset"},...OP_READY.map((n,i)=>bt(n,()=>{ old(); opBusy=0; opSend(16,i,0); if (nbOk()) nbAsk(); toast(n+" copied"); })), ...(opUndo?[bt("↩ Undo",()=>{ const u=opUndo; opUndo=null; opAll(u); },"pri")]:[])),
    el("div",{class:"swset"}, bt("Save layout to a file",()=>shareFile(JSON.stringify({type:"trident-switches",version:1,switches:op}),"trident-switches.json","application/json")), bt("Load layout…",()=>file.click()), file),
    el("div",{class:"note"},"The layout is the same for all presets and the pedal keeps it. On the pedal: GLOBAL → OPEN SWITCHES, step on a switch and choose with SELECT and PARAM.")];
}
function opSettings(){ const e=el("div",{id:"opbox"},...opBody()); e.hidden=tp.lay!==4; if (tp.lay===4) opSend(14,0,0); return e; }

// Outputs: where the sound without the IR goes
const OUT_OPT=["ORIGINAL","JACK WITHOUT IR","XLR WITHOUT IR","SEND WITHOUT IR"];
const OUT_NOTE=["The original routing. XLR and jack play the same sound with the IR, SEND works as before and nothing in the signal is changed.","Jack (OUT 1, 2) goes to an amp on stage, XLR with the IR goes to the PA.","XLR without the IR, jack with it.","SEND goes to an amp on stage, XLR and jack both play with the IR. In this setting SEND cannot be used for an effect loop."];
function outArt(){
  const m=tp.out, ir=k=>m!==k, W=(x,y,on)=>on?`<rect x="${x-25}" y="${y-13}" width="50" height="26" rx="6" fill="#2f6f4a" stroke="#7fd6a2"/><text x="${x}" y="${y+5}" font-size="13" font-weight="700" fill="#eafff2">IR</text>`:`<line x1="${x-25}" y1="${y}" x2="${x+25}" y2="${y}" stroke="#ffb648" stroke-width="3"/>`;
  const row=(y,on,n,to,c)=>`<path d="M150 90 H175 V${y} H215" fill="none" stroke="${c}" stroke-width="3"/>${W(240,y,on)}<path d="M265 ${y} H305" stroke="${c}" stroke-width="3"/><rect x="305" y="${y-19}" width="185" height="38" rx="8" fill="#0c0e13" stroke="#3b4250"/><text x="316" y="${y-2}" text-anchor="start" font-size="13.5" font-weight="700" fill="#e9edf4">${n}</text><text x="316" y="${y+13}" text-anchor="start" font-size="11" fill="#a9b0bd">${to}</text>`;
  const g="#7fd6a2", o="#ffb648", R=[["XLR",ir(2)],["OUT 1, 2 (JACK)",ir(1)],...(m===3?[["SEND",false]]:[])], Y=R.length===3?[34,90,146]:[58,122];
  return `<svg class="art" viewBox="0 0 500 180" role="img" aria-label="Outputs" text-anchor="middle" font-family="${FONT_SANS.replace(/"/g,"'")}"><rect x="1" y="1" width="498" height="178" rx="14" fill="#1b1f28" stroke="#3b4250"/><rect x="14" y="62" width="136" height="56" rx="10" fill="#262c38" stroke="#4a5264"/><text x="82" y="86" font-size="14" font-weight="700" fill="#e9edf4">AMP</text><text x="82" y="104" font-size="11" fill="#a9b0bd">and all effects</text>`+
    R.map(([n,on],i)=>row(Y[i],on,n,on?"with IR: PA, monitors":"no IR: amp and cab on stage",on?g:o)).join("")+`</svg>`;
}
function outSettings(sec){
  if (!tp.v32) return [];
  const pic=el("div",{class:"artbox setart",id:"outpic"}), note=el("div",{class:"note"}), wire=el("div",{}), again=()=>setTimeout(()=>tpSend(0),150);
  const paint=()=>{ pic.innerHTML=outArt(); note.textContent=OUT_NOTE[tp.out]; wire.hidden=tp.out!==1&&tp.out!==2; };
  wire.append(renderControl({label:"OTHER WIRING",kind:"toggle",min:0,max:1},tp.outsw?1:0,v=>{ tp.outsw=v?1:0; tpSend(15,tp.out,tp.outsw); again(); }),
    el("div",{class:"note"},"Whether XLR and jack can differ depends on how they are wired inside the pedal, and that is not known yet. If both still sound the same, or the wrong one has no IR, try OTHER WIRING. If that does not help either, use SEND WITHOUT IR, which has its own output."));
  paint();
  return [sec("OUTPUTS"), pic, renderControl({label:"OUTPUTS",kind:"select",options:OUT_OPT},tp.out,v=>{ tp.out=v; paint(); tpSend(15,v,tp.outsw); again(); }), note, wire,
    el("div",{class:"note"},"Without the IR you get the whole sound with all effects, just as if CAB was off. In the split settings the pedal itself works out the IR at the very end; your chain on the screen stays as it is and the sound with the IR stays the same, about 1 ms later. Only when BST, FX, a MOD synth or SHIMMER stands behind the CAB, the CAB keeps its place and what plays behind it keeps the tone of the IR.")];
}
