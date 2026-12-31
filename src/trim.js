// ---------- LEVEL of the added effects that have no knob for it, only in the editor (NEW LIGHT 41) ----------
// The 182 bytes of a preset have no room left, so the pedal keeps these next to it. 0-100, 50 = unchanged, the whole range is 24 dB.
// "15 00 4C 04 1B <0 FX, 1 MOD, other = only ask> <value>" sets the effect that plays now, answered by 4D 09: version, preset, FX now, FX other, MOD now, MOD other.
// 1C <preset> reads and 1D <preset> <FX main, FX second, MOD main, MOD second> writes what a preset stores, answered by 4D 0A.
const TR_FX={FX:["MONO SYNTH","AUTO SWELL","AUTO WAH"],MOD:["POLY OCT","POLY SYNTH"]};
let trm=null, trT=0; const trWait=new Map(), v41=()=>!!(cfw && lp && lp.ver>=41);
const trAsk=()=>{ if (v41()) tpSend(27,99); }, trValid=a=>Array.isArray(a)&&a.length===4&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=100), trNil=a=>!a||a.every(x=>x===50), trHit=(k,v)=>{ const f=trWait.get(k); if (f){ trWait.delete(k); f(v); } };
function trReply(d){ if (d.length<6) return; const v=d.slice(2,6), o=trm; if (o && Date.now()-trT<350) return; trm={pre:d[1],v}; trHit("now",v);
  if ((!o || o.pre!==trm.pre || o.v.join()!==v.join()) && blob) ["FX","MOD"].forEach((id,b)=>{ const e=$("trim-"+id), r=e&&e.querySelector("input[type=range]"); if (r && !isTouching() && +r.value!==v[2*b]) e.replaceWith(trCtl(id)); }); }
function trCtl(id){ const b=id==="FX"?0:1, m=TR_FX[id]&&modelOf(id,blockState(id).model); if (!v41() || !m || !TR_FX[id].includes(m.name)) return null; if (!trm) trAsk();
  const w=el("div",{id:"trim-"+id,class:"trim"}, renderControl({label:"LEVEL (editor only)",min:0,max:100},trm?trm.v[2*b]:50,v=>{ if (!trm) trm={pre:curSlot,v:[50,50,50,50]}; trm.v[2*b]=v; trT=Date.now(); tpSend(27,b,v); }), el("div",{class:"note"},"The pedal has no knob for the level of this effect. 50 leaves it as it is, 100 is 12 dB more, 0 is 12 dB less. It belongs to the preset, so save it."));
  return w; }
async function trNow(){ for (let k=0;k<4;k++){ const r=await new Promise(res=>{ trT=0; trWait.set("now",res); trAsk(); setTimeout(()=>res(null),500); }); if (r) return r; } throw new Error("the effect levels cannot be read"); }
// what plays now, sorted as main and second
const trSplit=()=>{ if (!v41() || !trm) return null; const v=trm.v, a=j=>al&&al.act>>j&1; return [v[a(1)?1:0],v[a(1)?0:1],v[a(2)?3:2],v[a(2)?2:3]]; };
async function trRead(slot){ for (let k=0;k<4;k++){ const r=await new Promise(res=>{ trWait.set("p"+slot,res); tpSend(28,slot); setTimeout(()=>res(null),700); }); if (r) return r; } throw new Error("the effect levels of preset "+sn(slot)+" cannot be read"); }
async function trWrite(slot,a){ const v=trValid(a)?a:[50,50,50,50]; for (let k=0;k<3;k++){ output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,29,slot,...v,0xF7]); await sleep(60); if ((await trRead(slot)).join()===v.join()) return true; } return false; }
