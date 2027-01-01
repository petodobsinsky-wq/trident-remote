// ---------- COMPRESSOR next to the NOISE GATE (NEW LIGHT 47) ----------
// Not a block of its own: it plays right behind the gate, also when the gate is off, and belongs to the preset. The pedal keeps it with the effect levels (trim.js):
// 1B 2..5 <value> = style 0 (off) to 8, SUSTAIN, LEVEL, ATTACK. LEVEL and ATTACK move in steps of 5.
const v47=()=>!!(cfw && lp && lp.ver>=47), CP_ST=["OFF","CLEAN","JAZZ","FUNK","COUNTRY","BLUES","ROCK","LEAD","METAL"], CP_DEF=[0,50,50,50];
const CP_TX=["","Light and even, for clean chords and picking.","Soft and slow, chords stay alive and nothing pumps.","Lets the pick through, then grabs fast. Tight sixteenths.","Fast and strong squash with a snap, for chicken picking.","Gentle and slow like an optical pedal.","Firm on rhythm, the pick stays audible.","Strong and long, notes keep singing.","Very fast and tight, ignores the low end so palm mutes do not pump."];
const cpGet=()=>v47() && trm && trm.v.length===8 && trm.pre===curSlot ? trm.v.slice(4) : null, cpOn=()=>{ const c=cpGet(); return !!(c && c[0]); };
const cpSnap=()=>cpGet()||undefined, cpDiffers=t=>{ const c=cpGet(); return !!(t && t.cmp && c && t.cmp.join()!==c.join()); };
const cpKey=()=>{ const c=cpGet(); return c?c.join():""; };
function cpSet(f,v,quiet){ if (!trm || trm.v.length!==8) return; if (!quiet) noteUndo("cp"+f); if (f>1) v=Math.round(v/5)*5; trm.v[4+f]=v; trT=Date.now(); tpSend(27,2+f,v); updateTools(); }
async function cpApply(t){ const c=cpGet(); let n=0; if (!c || !t.cmp) return 0; for (let f=0;f<4;f++) if (c[f]!==t.cmp[f]){ cpSet(f,t.cmp[f],true); n++; await sleep(15); } if (n) cpPaint(); return n; }
function cpPaint(){ const e=$("cpbox"); if (e && !isTouching()) e.replaceWith(cpCard()); const t=document.querySelector('.ctile[data-id="NG"]'); if (t && !orderEdit && t.dataset.cp!==cpKey()){ const ids=chainIds(); t.replaceWith(chainTile("NG",ids.indexOf("NG"),ids,chainSel,false)); } }
function cpCard(){ if (!v47()) return null; const c=cpGet()||CP_DEF, box=el("div",{id:"cpbox",class:"cpbox"}), row=el("div",{class:"qk"}); if (!cpGet()) trAsk();
  CP_ST.forEach((s,i)=>{ const b=el("button",{type:"button",class:c[0]===i?"on":"","aria-pressed":c[0]===i?"true":"false"},s); b.onclick=()=>{ cpSet(0,i); cpPaint(); toast(i?"✓ Compressor: "+s:"✓ Compressor off","ok"); }; row.append(b); });
  box.append(el("div",{class:"cpt"},el("b",{},"COMPRESSOR"),el("span",{},c[0]?"ON":"OFF")), row);
  box.append(el("div",{class:"note"}, c[0]?CP_TX[c[0]]+" 50 on every knob is the style as tuned, its volume is matched automatically.":"Plays behind the gate without taking a block, so FX stays free. Pick a style to turn it on for this preset. It works with the gate off too."));
  if (c[0]) [["SUSTAIN",1],["ATTACK",3],["LEVEL",2]].forEach(([l,f])=>box.append(renderControl({label:l,min:0,max:100,...(f>1?{step:5}:{})},c[f],v=>cpSet(f,v))));
  return box; }
// the double pedal: gate and compressor side by side
function cpArt(box, st){ const c=cpGet(); if (!box || !c || !c[0]) return box; const sv=blob, g=box.querySelector("svg"), d=el("div",{class:"cpduo"}), h=el("div",{});
  try { blob=sv.slice(0,182).concat(Array(18).fill(0),[c[1],c[3],c[2]]); h.innerHTML=artPedal("NG",{id:99,name:"COMPRESSOR",controls:["SUSTAIN","ATTACK","LEVEL"].map((l,i)=>({k:i+1,label:l,min:0,max:100,row:0,off:200+i}))},true); } finally { blob=sv; }
  if (g){ if (!st.enabled) g.style.opacity=".4"; d.append(g,h.firstElementChild||h); box.append(d); } return box; }
