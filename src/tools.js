// ---------- the cards that do not belong to the sound: a row of tabs above the chain, the open one unfolds right under it ----------
const TI=(d)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TOOLS=[
  ["LOOPER","Looper",TI('<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>')],
  ["LEVELS","Levels",TI('<path d="M5 20V10M10 20V4M15 20v-7M20 20V8"/>')],
  ["EXP","Exp pedal",TI('<path d="M3 19h18"/><path d="M5 16L18 6l2 3-9 7z"/>')],
  ["SETTINGS","Settings",TI('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')],
  ["PFILE","Load file",TI('<path d="M12 4v10M8 10l4 4 4-4"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>')],
  ["BACKUP","Backup",TI('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>')]];
function toolBar(cards){
  const has=id=>cards.some(c=>c.dataset.id===id), w=el("div",{class:"tbox",id:"tbox"}), row=el("div",{class:"tooltabs"});
  TOOLS.filter(t=>has(t[0])).forEach(([id,name,ic])=>{ const b=el("button",{type:"button",class:"tool"+(openId===id?" act":""),"data-tool":id,"aria-expanded":openId===id?"true":"false"},el("span",{class:"ti"}),el("span",{},name)); b.firstChild.innerHTML=ic;
    b.onclick=()=>{ tap1=null; clearTimeout(tapClose); if (openId===id){ openId=null; applyOpen(false); } else { openId=id; applyOpen(true); if (id==="LOOPER") lpPoll(); if (id==="LEVELS") lmRefresh(); } }; row.append(b); });
  w.append(row,...cards); return w;
}
function toolPaint(){ document.querySelectorAll(".tool").forEach(b=>{ const on=b.dataset.tool===openId; b.classList.toggle("act",on); b.setAttribute("aria-expanded",on?"true":"false"); }); }
// ---------- the settings of the pedal in groups, one open at a time ----------
let setOpen=null;
const SW_NAME=["ORIGINAL","5 PRESETS","6 PRESETS","6 PRESETS + 4 EFFECTS","OPEN"], onOff=v=>v?"On":"Off";
const SET_G=[
  ["sw","Switch mode (footswitches)",["FOOTSWITCHES","NAM SWITCH","TUNER SWITCH","TUNER AND LOOPER SWITCH"],()=>tpOk()&&tp.v25?SW_NAME[tp.lay]||"":""],
  ["alt","Alternate effect",["ALTERNATE EFFECT"],()=>al?AL_ID.filter((n,j)=>al.mask>>j&1).join(", ")||"Off":""],
  ["tempo","Tap tempo",["TAP TEMPO"],()=>tpOk()?tp.mode?"Global, "+tp.bpm+" BPM":"Own for each preset":""],
  ["tails","Preset tails and reverb freeze",["PRESET TAILS","REVERB FREEZE"],()=>tpOk()&&tp.v30?"Tails "+onOff(tp.tails).toLowerCase():"Freeze "+onOff(gset[16]).toLowerCase()],
  ["knob","Knob view and para follow",["KNOBS ON THE PEDAL","PARA FOLLOW"],()=>tpOk()&&tp.v27?"Knob view "+onOff(tp.kv).toLowerCase():"Para follow "+onOff(gset[5]).toLowerCase()],
  ["fac","Factory presets",["FACTORY PRESETS"],()=>al&&al.fac!==null?onOff(!al.fac):""],
  ["out","Output mode, EQ and IR split",["OUTPUTS","OUTPUT"],()=>["Studio direct","Amp front","Amp rear"][gset[0]]||""],
  ["exp","Pedal calibration (expression)",["EXPRESSION PEDAL CALIBRATION"],()=>gset[10]+" – "+gset[11]],
  ["usb","USB audio and MIDI",["USB AUDIO","MIDI"],()=>gset[13]?"MIDI channel "+gset[13]:"MIDI all channels"],
  ["sys","Firmware and DSP load",["CUSTOM FIRMWARE","PROCESSOR LOAD"],()=>cfw?"NEW LIGHT"+(lp?" "+lp.ver:""):"NUX"]];
function setGroups(body){
  const top=[], G=SET_G.map(g=>({g,parts:g[2].map(()=>[])})), sys=G[G.length-1]; let cur=null;
  [...body.children].forEach(e=>{
    if (e.classList.contains("setwarn") || e.id==="btnStoreSet"){ top.push(e); return; }
    if (e.matches(".maptog,.mapbox")){ sys.parts[sys.parts.length-1].push(e); return; }
    if (e.classList.contains("setsec")){ const t=e.textContent; cur=null; G.forEach(x=>{ const i=x.g[2].indexOf(t); if (i>=0) cur=x.parts[i]; }); if (!cur) cur=sys.parts[0]; }
    (cur||top).push(e); });
  body.replaceChildren(...top);
  if (cal) setOpen="exp"; // the calibration waits for its next step
  G.forEach(({g:[id,name,,val],parts})=>{ const all=parts.flat(); if (!all.length) return; const on=setOpen===id; let v=""; try { v=val(); } catch(e){}
    if (parts.filter(x=>x.length).length===1) all[0].classList.add("only");
    const box=el("div",{class:"setgrp",id:"sg-"+id},...all), r=el("button",{type:"button",class:"setrow"+(on?" act":""),"data-set":id,"aria-expanded":on?"true":"false","aria-controls":"sg-"+id},el("b",{},name),el("span",{class:"sv"},v),el("i",{"aria-hidden":"true"},"›")); box.hidden=!on;
    r.onclick=()=>{ setOpen=setOpen===id?null:id; body.querySelectorAll(".setrow").forEach(x=>{ const o=x.dataset.set===setOpen; x.classList.toggle("act",o); x.setAttribute("aria-expanded",o?"true":"false"); $("sg-"+x.dataset.set).hidden=!o; });
      if (setOpen){ setHeaderVar(); r.scrollIntoView({block:"start",behavior:"smooth"}); } };
    body.append(r,box); });
}
