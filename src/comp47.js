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
function cpPaint(){ const e=$("cpbox"); if (e && !isTouching()) e.replaceWith(cpCard()); const pd=document.querySelector('.pedal[data-id="NG"]'); if (pd && v47()) pd.classList.toggle("off",!blockState("NG").enabled && !cpOn()); const ar=document.querySelector('.pedal[data-id="NG"] .artbox'); if (ar) ar.innerHTML=artDuo(blockState("NG").enabled,cpGet()); const t=document.querySelector('.ctile[data-id="NG"]'); if (t && !orderEdit && t.dataset.cp!==cpKey()){ const ids=chainIds(); t.replaceWith(chainTile("NG",ids.indexOf("NG"),ids,chainSel,false)); } }
const cpLast={};                     // the style to come back to when the switch goes on again
function cpTitle(t, sub, sw){ return el("div",{class:"cpt"}, el("div",{}, el("b",{},t), el("small",{},sub)), sw); }
function cpCard(){ if (!v47()) return null; const c=cpGet()||CP_DEF, on=!!c[0], box=el("div",{id:"cpbox",class:"duosec dc"+(on?"":" isoff")}), row=el("div",{class:"qk"}); if (!cpGet()) trAsk(); if (on) cpLast[curSlot]=c[0];
  const cb=el("input",{type:"checkbox","aria-label":"Compressor on or off"}), sw=el("label",{class:"sw"},cb,el("span")); cb.checked=on;
  const go=i=>{ cpSet(0,i); cpPaint(); toast(i?"✓ Compressor: "+CP_ST[i]:"✓ Compressor off","ok"); }; cb.onchange=()=>go(cb.checked?cpLast[curSlot]||1:0);
  CP_ST.forEach((s,i)=>{ if (!i) return; const b=el("button",{type:"button",class:c[0]===i?"on":"","aria-pressed":c[0]===i?"true":"false"},s); b.onclick=()=>go(i); row.append(b); });
  box.append(cpTitle("COMPRESSOR",on?CP_ST[c[0]]:"off",sw), el("div",{class:"cl"},el("span",{},"STYLE")), row, el("div",{class:"note"}, on?CP_TX[c[0]]:"Switch it on or pick a style. It takes no block, so FX stays free, and it works with the gate off too."));
  [["SUSTAIN",1],["ATTACK",3],["LEVEL",2]].forEach(([l,f])=>box.append(renderControl({label:l,min:0,max:100,off:f===1?200:f===3?201:202,...(f>1?{step:5}:{})},c[f],v=>cpSet(f,v))));
  return box; }
// the card of the double pedal: two halves, each with its own switch
function duoCard(st, model, sw){ const g=el("div",{class:"duosec dg"+(st.enabled?"":" isoff")}, cpTitle("NOISE GATE",st.enabled?"on":"off",sw)), q=qkRow("NG",st.model); if (q) g.append(q);
  model.controls.forEach(c=>g.append(renderControl(c,blob[c.off],v=>sendRow(c.row,v,model.name+" "+c.label+" = "+fmt(c,v),{off:c.off,expect:v}))));
  sw.querySelector("input").setAttribute("aria-label","Noise gate on or off"); sw.addEventListener("change",()=>{ const o=sw.querySelector("input").checked; g.classList.toggle("isoff",!o); g.querySelector(".cpt small").textContent=o?"on":"off"; });
  return el("div",{class:"duogrid"}, g, cpCard()); }
// One pedal, two worlds: a broken bolt splits it. Left the gate, a castle at night with the portcullis down, the noise ends there.
// Right the compressor, sunrise and a wave whose peaks get squeezed to one height. A half that is off goes dark.
function artDuo(gOn, c){ const X=10, Y=6, W=300, H=178, on=!!(c&&c[0]), ID="NG";
  const bolt="190 -5 L158 82 L182 92 L142 194", L=`M${X+12} ${Y} H186 L158 82 L182 92 L146 184 H${X+12} a12 12 0 0 1 -12 -12 V${Y+12} a12 12 0 0 1 12 -12Z`, R=`M186 ${Y} H${X+W-12} a12 12 0 0 1 12 12 V${Y+H-12} a12 12 0 0 1 -12 12 H146 L182 92 L158 82Z`;
  const defs=`<clipPath id="cl"><path d="${L}"/></clipPath><clipPath id="cr"><path d="${R}"/></clipPath><clipPath id="ca"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="12"/></clipPath>`+
   `<linearGradient id="nt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1026"/><stop offset=".5" stop-color="#25335f"/><stop offset=".8" stop-color="#4b5f8f"/><stop offset="1" stop-color="#1a2342"/></linearGradient>`+
   `<linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a1230"/><stop offset=".42" stop-color="#d8452c"/><stop offset=".72" stop-color="#ffab3d"/><stop offset="1" stop-color="#7a2413"/></linearGradient>`+
   `<radialGradient id="sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffe07a"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></radialGradient>`+
   `<radialGradient id="mg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#eaf1ff" stop-opacity=".55"/><stop offset="1" stop-color="#eaf1ff" stop-opacity="0"/></radialGradient>`+
   `<linearGradient id="bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8d8"/><stop offset=".5" stop-color="#ffd257"/><stop offset="1" stop-color="#ff9a2e"/></linearGradient>`;
  let s=DEFS.replace("</defs>",defs+"</defs>"), g="", r="";
  // ---- left: night, moon, castle
  g+=`<rect x="${X}" y="${Y}" width="190" height="${H}" fill="url(#nt)"/>`+[[24,60],[38,52],[62,66],[88,56],[122,64],[140,58],[150,70],[30,80],[104,70]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?.7:1.1}" fill="#fff" opacity="${.5+i%3*.2}"/>`).join("");
  g+=`<circle cx="132" cy="76" r="22" fill="url(#mg)"/><circle cx="132" cy="76" r="9.5" fill="#f3f0dc"/><circle cx="128.6" cy="73.6" r="1.8" fill="#d3cfb6"/><circle cx="135" cy="79" r="1.3" fill="#d3cfb6"/>`;
  g+=`<path d="M10 132 L26 112 L40 122 L52 106 L70 124 L104 102 L128 122 L146 108 L176 130 V184 H10Z" fill="#2c3b66" opacity=".75"/>`;
  const tw=(x,w,y,h)=>`<path d="M${x-2} ${y} h${w+4} v-5 h-${(w+4)/5} v3 h-${(w+4)/5} v-3 h-${(w+4)/5} v3 h-${(w+4)/5} v-3 h-${(w+4)/5}Z" fill="#151c33"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1a2340"/><rect x="${x}" y="${y}" width="${w*.28}" height="${h}" fill="#33426f" opacity=".7"/>`;
  g+=`<rect x="38" y="106" width="92" height="40" fill="#1a2340"/><path d="M38 106 ${[...Array(9)].map(()=>"v-5 h5 v5 h5.2").join(" ")}" fill="#1a2340"/>`+[...Array(3)].map((_,j)=>[...Array(9)].map((_,i)=>`<rect x="${40+i*10.2+(j%2?4:0)}" y="${110+j*9}" width="8" height="5" rx=".8" fill="#27335a" opacity=".8"/>`).join("")).join("");
  g+=tw(28,16,90,56)+tw(122,16,92,54)+tw(62,10,84,24)+tw(96,10,84,24)+[[34,102],[128,104],[65,91],[99,91]].map(([x,y])=>`<path d="M${x} ${y+7} v-5 a2.1 2.1 0 0 1 4.2 0 v5Z" fill="#ffd36a" class="pulse"/>`).join("");
  g+=`<path d="M66 146 V118 A18 16 0 0 1 102 118 V146Z" fill="#05070f" stroke="#6c7aa6" stroke-width="2.4"/>`+[0,1,2,3,4].map(i=>`<path d="M${71+i*6.5} 104 V142" stroke="#aab4cf" stroke-width="1.9"/><path d="M${69+i*6.5} 141 h4 l-2 5Z" fill="#aab4cf"/>`).join("")+[114,124,134].map(y=>`<path d="M67.5 ${y} H100.5" stroke="#aab4cf" stroke-width="1.5"/>`).join("")+`<path d="M62 106 H106 V100 H62Z" fill="#1a2340"/>`;
  g+=`<path d="M10 146 H176 V184 H10Z" fill="#0c1226"/><path d="M62 146 L54 184 H114 L106 146Z" fill="#3a2c22"/>`+[0,1,2,3].map(i=>`<path d="M${61-i*1.9} ${151+i*7} H${107+i*1.9}" stroke="#1f1712" stroke-width="1.3"/>`).join("");
  g+=`<path d="M10 138 ${[...Array(26)].map((_,i)=>`L${10+i*2.05} ${(138+((i*37%17)-8)*(.55+.25*(i%3))).toFixed(1)}`).join(" ")}" fill="none" stroke="#8fe3ff" stroke-width="1.1" opacity=".85"/>`;
  g+=`<rect x="${X}" y="${Y}" width="190" height="54" fill="#070b1c" opacity=".55"/>`;
  // ---- right: sunrise, rays, wave that gets even
  r+=`<rect x="140" y="${Y}" width="172" height="${H}" fill="url(#dw)"/>`+rayFan(238,128,20,150,17,180,360,"#ffe9a0",.2)+`<circle cx="238" cy="128" r="46" fill="url(#sg)"/><circle cx="238" cy="128" r="19" fill="#fff3bf"/>`;
  r+=`<path d="M140 140 Q176 124 206 136 T268 130 T316 138 V184 H140Z" fill="#8c2d1c"/><path d="M140 150 Q190 138 232 149 T316 146 V184 H140Z" fill="#4d140f"/>`;
  const bar=[...Array(22)].map((_,i)=>{ const x=180+i*5.9, raw=[30,12,34,9,26,38,15,31][i%8], k=Math.min(1,Math.max(0,(i-4)/7)), h=raw*(1-k)+16*k; return [x,h,raw]; });
  r+=bar.map(([x,h,raw])=>`<rect x="${x}" y="${(104-raw).toFixed(1)}" width="3.4" height="${raw*2}" rx="1.7" fill="#fff" opacity=".13"/><rect x="${x}" y="${(104-h).toFixed(1)}" width="3.4" height="${(h*2).toFixed(1)}" rx="1.7" fill="#fff6d6"/>`).join("");
  r+=`<path d="M178 64 C206 66 214 82 236 84 H312" fill="none" stroke="#2a0b12" stroke-width="3.4" stroke-linecap="round"/><path d="M178 144 C206 142 214 126 236 124 H312" fill="none" stroke="#2a0b12" stroke-width="3.4" stroke-linecap="round"/><path d="M178 64 C206 66 214 82 236 84 H312 M178 144 C206 142 214 126 236 124 H312" fill="none" stroke="#ffe7a3" stroke-width="1" opacity=".8"/>`;
  r+=[256,284].map(x=>`<path d="M${x} 79 l5.5 -9 h-11Z M${x} 129 l5.5 9 h-11Z" fill="#ffe7a3"/>`).join("");
  r+=`<rect x="140" y="${Y}" width="172" height="54" fill="#260713" opacity=".5"/>`;
  const dim=o=>o?"":' style="filter:grayscale(.85) brightness(.5)"';
  s+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="12" fill="#111"/><g clip-path="url(#cl)"><g${dim(gOn)}>${g}</g></g><g clip-path="url(#cr)"><g${dim(on)}>${r}</g></g>`;
  // ---- the bolt
  s+=`<g clip-path="url(#ca)"><path d="M${bolt}" fill="none" stroke="#1a0d05" stroke-width="8" stroke-linejoin="miter"/><path d="M${bolt}" fill="none" stroke="#ffb43a" stroke-width="7" opacity=".35" style="filter:blur(3px)"/><path d="M${bolt}" fill="none" stroke="url(#bt)" stroke-width="3.6" stroke-linejoin="miter"/></g>`;
  // ---- knobs, names, lights, switches
  const gm=modelOf("NG",1), sv=blob, lab=(x,t,f)=>`<text x="${x}" y="19" text-anchor="middle" font-size="6.4" font-weight="700" letter-spacing=".5" fill="${f}" font-family="${FONT_SANS}">${t}</text>`;
  gm.controls.forEach((k,i)=>{ const x=52+i*58; s+=lab(x,k.label,"#dbe6ff")+knob(x,38,12,k,"chrome"); });
  try { blob=sv.slice(0,182).concat(Array(18).fill(0),[c?c[1]:50,c?c[3]:50,c?c[2]:50]); ["SUSTAIN","ATTACK","LEVEL"].forEach((t,i)=>{ const x=207+i*38; s+=lab(x,t,"#fff0cf")+knob(x,38,11,{label:t,min:0,max:100,off:200+i},"cream"); }); } finally { blob=sv; }
  const big=(x,t,f,o)=>`<text x="${x}" y="172" text-anchor="middle" font-size="19" font-weight="900" letter-spacing="1.6" font-family="${FONT_BLOCK}" fill="${f}" stroke="#0a0508" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round" opacity="${o?1:.55}">${t}</text>`;
  s+=big(64,"GATE","#eaf1ff",gOn)+big(256,"COMP","#fff1c4",on)+led(112,166,gOn,3.4)+led(200,166,on,3.4);
  if (on) s+=`<g><rect x="${256-CP_ST[c[0]].length*3.1-7}" y="140" width="${CP_ST[c[0]].length*6.2+14}" height="13" rx="6.5" fill="#1a0d05" stroke="#ffd257" stroke-width="1"/><text x="256" y="149.6" text-anchor="middle" font-size="8.2" font-weight="800" letter-spacing=".9" fill="#ffe08a" font-family="${FONT_SANS}">${CP_ST[c[0]]}</text></g>`;
  s+=[[18,14],[302,14],[18,176],[302,176]].map(([x,y])=>screw(x,y)).join("")+`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="12" fill="url(#shine)" opacity=".8"/><rect x="${X+.8}" y="${Y+.8}" width="${W-1.6}" height="${H-1.6}" rx="11.4" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.2"/>`;
  return svg(320,190,s,"art art-pedal art-duo"+(gOn||on?" on":"")); }
