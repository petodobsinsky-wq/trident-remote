// ---------- PITCH SHIFT instead of PITCH BENDER, and what the EXP pedal does at the heel (NEW LIGHT 50) ----------
// Same model number in the preset, but the firmware has a new engine: SHIFT 0..24 = -12..+12 semitones, MIX, TONE. The pedal itself converts presets saved with the old
// knobs (SENS above 24). With the EXP pedal on FX the foot glides from 0 to SHIFT.
// At the heel: bit kept with the compressor style (style + 9), "1B 06 <0 stays on, 1 off>".
const v50=()=>!!(cfw && lp && lp.ver>=50);
const PS_M=DATA.blocks.FX.models.find(m=>m.name==="PITCH BENDER"), PS_OLD=PS_M.controls, PS_SH=[...Array(25)].map((_,i)=>i===12?"0":(i>12?"+":"")+(i-12));
const PS_NEW=[{k:1,label:"SHIFT",kind:"select",row:25,off:59,options:PS_SH},{k:2,label:"MIX",min:0,max:100,row:26,off:60},{k:3,label:"TONE",min:0,max:100,row:27,off:61}];
function psSync(){ const n=v50(); if (n===(PS_M.name==="PITCH SHIFT")) return; PS_M.name=n?"PITCH SHIFT":"PITCH BENDER"; PS_M.controls=n?PS_NEW:PS_OLD; }
const HL_MOD=[1,1,0,1,1,1,0];                 // the blocks that can switch off at the heel; AMP and VOLUME stay
const hlGet=()=>!!(trm && trm.heel);
function hlSet(v){ if (!trm) trm={pre:curSlot,v:trNorm()}; trm.heel=!!v; trT=Date.now(); tpSend(27,6,v?1:0); updateTools(); toast(v?"✓ Heel switches the effect off":"✓ The effect stays on at the heel","ok"); }
function hlCard(mod){ if (!v50()) return null; if (!trm) trAsk(); const nm=EXP_MODULES[mod]&&EXP_MODULES[mod][0], box=el("div",{id:"heelbox"});
  if (!HL_MOD[mod]){ box.append(el("div",{class:"note"},nm+" cannot switch off at the heel. BST, FX, MOD, DLY and RVB can.")); return box; }
  box.append(renderControl({label:"AT THE HEEL",kind:"select",options:["Effect stays on","Effect switches off"]},hlGet()?1:0,v=>hlSet(v)),
    el("div",{class:"note"},"Switches off: rest the pedal at the heel for a moment (0.3 s) and "+nm+" turns off, move it and "+nm+" is back at once. No footswitch needed, and a quick wah is not cut. It belongs to the preset, so save it."));
  if (mod===1){ const m=modelOf("FX",blockState("FX").model); if (m===PS_M) box.append(el("div",{class:"note"},"PITCH SHIFT: the pedal glides from your normal pitch at the heel to SHIFT at the toe.")); }
  return box; }
function hlPaint(){ const e=$("heelbox"); if (e && blob && !isTouching() && !e.contains(document.activeElement)){ const n=hlCard(blob[DATA.exp.off]); if (n) e.replaceWith(n); } }
