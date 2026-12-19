// ---------- Art: own SVG drawings (not NUX graphics) ----------
const SVGNS="http://www.w3.org/2000/svg";
let svgSeq=0;
function svg(w,h,inner,cls){
  const p="s"+(++svgSeq)+"_";
  inner=inner.replace(/id="([^"]+)"/g,(m,i)=>`id="${p}${i}"`).replace(/url\(#([^)]+)\)/g,(m,i)=>`url(#${p}${i})`);
  return `<svg xmlns="${SVGNS}" viewBox="0 0 ${w} ${h}" class="${cls||""}" role="img">${inner}</svg>`;
}
function escX(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function hueOf(s){ let h=0; for (const ch of s) h=(h*31+ch.charCodeAt(0))%360; return h; }
// knob: value v in [min,max] -> -135..135 degrees
function knob(x,y,r,v,min,max,st,off){
  const a=-135+270*((v-min)/((max-min)||1));
  const body = st.knob==="chicken" ? `<path d="M0 ${-r} L${r*.55} ${r*.7} Q0 ${r} ${-r*.55} ${r*.7} Z" fill="${st.kc}"/>`
    : `<circle r="${r}" fill="${st.kc}" stroke="rgba(0,0,0,.5)" stroke-width="1"/>${st.knob==="skirt"?`<circle r="${r*.62}" fill="${st.kc2||st.kc}" stroke="rgba(0,0,0,.35)"/>`:""}`;
  return `<g transform="translate(${x} ${y})"><g class="kn" data-off="${off}" data-min="${min}" data-max="${max}" transform="rotate(${a})" style="transition:transform .25s">${body}<line x1="0" y1="${-r*.15}" x2="0" y2="${-r*.92}" stroke="${st.kl}" stroke-width="${Math.max(1.5,r*.16)}" stroke-linecap="round"/></g></g>`;
}
function knobsRow(ctrls, x0, x1, y, r, st, labelColor){
  const n=ctrls.length; if (!n) return "";
  const step=(x1-x0)/n; let s="";
  ctrls.forEach((c,i)=>{ const x=x0+step*(i+.5); s+=knob(x,y,r,blob[c.off],c.min??0,c.max??100,st,c.off);
    s+=`<text x="${x}" y="${y+r+9}" text-anchor="middle" font-size="${Math.min(7,step/5)}" fill="${labelColor}" font-family="Arial" font-weight="700">${escX(c.label.slice(0,8))}</text>`; });
  return s;
}
function sliders(model){ return model ? model.controls.filter(c=>!c.kind) : []; }

// ----- amps -----
const AMP_FAMILY={1:"jc",2:"black",3:"tweed",4:"tweed",5:"black",6:"hw",7:"cali",8:"classa",9:"classa",10:"plexi",11:"plexi",12:"brit",13:"plexi",14:"hg",15:"hg2",16:"rect",17:"hg2",18:"black",19:"bout",20:"bout2",21:"black",22:"plexi",23:"bout",24:"brit",25:"hg",26:"gen",27:"gen",28:"gen"};
const AMP_STYLE={
  jc:{head:0,tolex:"#1d1e20",grille:"#b9bcc2",gp:"mesh",panel:"#2b2c2f",pt:"#ddd",kc:"#111",kl:"#fff",knob:"round",logo:"#e7e7e7"},
  black:{head:0,tolex:"#151515",grille:"#c9c9c4",gp:"silver",panel:"#1b1b1b",pt:"#e8e8e8",kc:"#101010",kl:"#fff",knob:"skirt",kc2:"#222",logo:"#d9d9d9"},
  tweed:{head:0,tolex:"#c9a86a",grille:"#6b3c22",gp:"cloth",panel:"#c09a5a",pt:"#2b1b0e",kc:"#3b2a1a",kl:"#f3e2bd",knob:"round",logo:"#f4e6c8",tweed:1},
  classa:{head:0,tolex:"#1e1e1e",grille:"#7a3a2b",gp:"diamond",panel:"#7a2a24",pt:"#f0d9a8",kc:"#d8d1c2",kl:"#222",knob:"chicken",logo:"#e9d9b6"},
  plexi:{head:1,tolex:"#141414",grille:"#c9bfa6",gp:"basket",panel:"#d8b45a",pt:"#1a1a1a",kc:"#141414",kl:"#e0c070",knob:"round",logo:"#f5f1e6"},
  brit:{head:1,tolex:"#141414",grille:"#2a2a2a",gp:"mesh",panel:"#c8a84e",pt:"#111",kc:"#151515",kl:"#ddd",knob:"round",logo:"#f2f2f2"},
  hw:{head:1,tolex:"#18181a",grille:"#3a3a3a",gp:"mesh",panel:"#16161a",pt:"#f1f1f1",kc:"#101010",kl:"#fff",knob:"round",logo:"#ffffff",panelBorder:"#e9e9e9"},
  cali:{head:0,tolex:"#1b1b1b",grille:"#2a2a2a",gp:"mesh",panel:"#121212",pt:"#cfcfcf",kc:"#141414",kl:"#e6e6e6",knob:"skirt",kc2:"#333",logo:"#cdbd8a"},
  rect:{head:1,tolex:"#111",grille:"#8b8d92",gp:"plate",panel:"#2c2d31",pt:"#e7e7e7",kc:"#0e0e0e",kl:"#ddd",knob:"round",logo:"#e2e2e2"},
  hg:{head:1,tolex:"#121212",grille:"#3a3a3c",gp:"mesh",panel:"#26272a",pt:"#d7d7d7",kc:"#0f0f0f",kl:"#ff9a2e",knob:"round",logo:"#f0f0f0"},
  hg2:{head:1,tolex:"#0f0f10",grille:"#2b2c2f",gp:"plate",panel:"#1c1d20",pt:"#e74c3c",kc:"#151515",kl:"#e74c3c",knob:"round",logo:"#ffffff"},
  bout:{head:0,tolex:"#e8e1cf",grille:"#9a8d74",gp:"cloth",panel:"#2b2b2b",pt:"#e8e1cf",kc:"#e3dccb",kl:"#222",knob:"chicken",logo:"#2b2b2b"},
  bout2:{head:0,tolex:"#2f4b3e",grille:"#c8c2b0",gp:"cloth",panel:"#1f2a24",pt:"#e7e0cf",kc:"#e0dccd",kl:"#222",knob:"chicken",logo:"#efe9d8"},
  gen:{head:0,tolex:"#202024",grille:"#4b4b52",gp:"mesh",panel:"#2c2c33",pt:"#ddd",kc:"#111",kl:"#f0a030",knob:"round",logo:"#eee"}
};
function grilleDefs(id,st){
  const g=st.grille;
  if (st.gp==="diamond") return `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${g}"/><path d="M5 0L10 5L5 10L0 5Z" fill="none" stroke="#c9a55a" stroke-width=".8"/></pattern>`;
  if (st.gp==="basket") return `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${g}"/><path d="M0 4H8M4 0V8" stroke="rgba(0,0,0,.25)" stroke-width="1.6"/></pattern>`;
  if (st.gp==="cloth") return `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${g}"/><path d="M0 0L4 4M4 0L0 4" stroke="rgba(0,0,0,.18)" stroke-width=".6"/></pattern>`;
  if (st.gp==="silver") return `<pattern id="${id}" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${g}"/><path d="M0 1.5H3" stroke="rgba(60,60,60,.35)" stroke-width=".7"/></pattern>`;
  if (st.gp==="plate") return `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${g}"/><circle cx="3.5" cy="3.5" r="1.6" fill="rgba(0,0,0,.55)"/></pattern>`;
  return `<pattern id="${id}" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${g}"/><circle cx="1.5" cy="1.5" r=".7" fill="rgba(0,0,0,.4)"/></pattern>`;
}
function artAmp(modelId, model){
  const st=AMP_STYLE[AMP_FAMILY[modelId]||"gen"], pid="g"+modelId, W=320, H=170;
  const ks=sliders(model).slice(0,9), name=model?model.name:"AMP";
  const tolexPat = st.tweed ? `<pattern id="tw" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${st.tolex}"/><path d="M0 6L6 0" stroke="#8c6a35" stroke-width="1.4"/><path d="M-1 1L1 -1M5 7L7 5" stroke="#8c6a35" stroke-width="1.4"/></pattern>` : "";
  const tol = st.tweed ? "url(#tw)" : st.tolex;
  let s=`<defs>${grilleDefs(pid,st)}${tolexPat}<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>`;
  if (st.head){
    // head on top of a cab edge
    s+=`<rect x="22" y="22" width="276" height="86" rx="7" fill="${tol}" stroke="#000" stroke-opacity=".5"/>`;
    s+=`<rect x="36" y="32" width="248" height="22" rx="3" fill="url(#${pid})"/>`;
    s+=`<text x="160" y="48" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="15" fill="${st.logo}">${escX(name)}</text>`;
    s+=`<rect x="36" y="60" width="248" height="40" rx="3" fill="${st.panel}" ${st.panelBorder?`stroke="${st.panelBorder}" stroke-width="1.2"`:""}/>`;
    s+=knobsRow(ks,46,274,76,8,st,st.pt);
    s+=`<rect x="22" y="22" width="276" height="86" rx="7" fill="url(#sh)"/>`;
    s+=`<rect x="14" y="114" width="292" height="50" rx="6" fill="${tol}"/><rect x="26" y="122" width="268" height="42" fill="url(#${pid})" opacity=".9"/>`;
    s+=`<rect x="140" y="12" width="40" height="8" rx="4" fill="#2a2a2a"/>`;
  } else {
    s+=`<rect x="20" y="10" width="280" height="154" rx="9" fill="${tol}" stroke="#000" stroke-opacity=".5"/>`;
    s+=`<rect x="32" y="20" width="256" height="38" rx="4" fill="${st.panel}"/>`;
    s+=knobsRow(ks,40,280,35,8,st,st.pt);
    s+=`<rect x="32" y="64" width="256" height="92" rx="5" fill="url(#${pid})"/>`;
    s+=`<text x="${st.gp==="diamond"?160:60}" y="${st.gp==="diamond"?82:84}" text-anchor="${st.gp==="diamond"?"middle":"start"}" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="15" fill="${st.logo}" stroke="rgba(0,0,0,.35)" stroke-width=".5">${escX(name)}</text>`;
    s+=`<rect x="20" y="10" width="280" height="154" rx="9" fill="url(#sh)"/>`;
    s+=`<rect x="140" y="3" width="40" height="8" rx="4" fill="#2a2a2a"/>`;
  }
  return svg(W,H,s,"art art-amp");
}

// ----- stomp boxes (BST, FX, MOD, DLY, RVB, NG, SR) -----
const PEDAL_COLOR={"T SCREAMER":"#2e8b4f","BLUES DRIVE":"#2f62c2","RED DIRT":"#b8322c","MORNING DRIVE":"#d9c9a0","KATANA":"#e8e3d6","RC BST":"#d7dbe0","AC BST":"#2b2b2b","RED COMP":"#c0392b","K COMP":"#e6e2da","STUDIO COMP":"#3c4a5a","DR.Q":"#6b4aa0","WAH":"#1e1e1e","PITCH BENDER":"#d35400","HARMONY":"#2a8c9c",
  "CE-1":"#3a5f8f","ST CHORUS":"#5aa0d8","FLANGER":"#7b4fa0","CHORUS+":"#4fb0c6","ROTARY SPK":"#8b5a2b","VIBRATO":"#4c6fae","DETUNE":"#9aa7b8","CE-2":"#6aa7d8","SCH-1":"#c9ccd2","TREMOLO":"#c46a2a","PHASE 90":"#e86a1f","PHASE 100":"#7a9a3a","U-VIBE":"#5b3a7a",
  "ANALOG DELAY":"#5a7f3a","MODULATION":"#2f6a8a","TAPE ECHO":"#6a5a48","DIGI DELAY":"#8a96a6","PAN DELAY":"#2a5f8a",
  "SPRING":"#3c5a6a","PLATE":"#5a6470","SHIMMER":"#b9c8e8","ROOM":"#6a4a7a","HALL":"#3a3a7a","NOISE GATE":"#3a3f46","SEND RETURN":"#3a3f46"};
function lum(hex){ const n=parseInt(hex.slice(1),16); return (0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255; }
function artPedal(blockId, model, enabled){
  const name=model?model.name:blockId, col=PEDAL_COLOR[name]||`hsl(${hueOf(name)} 45% 40%)`;
  const light = col.startsWith("#") && lum(col)>0.6, ink = light?"#1b1b1b":"#f3f3f3";
  const ks=sliders(model).slice(0,6), n=ks.length;
  const W=320,H=170, w=n>3?190:150, x=(W-w)/2;
  const st={knob:"round",kc:light?"#1a1a1a":"#151515",kl:"#fff"};
  let s=`<defs><linearGradient id="pd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>`;
  s+=`<rect x="${x}" y="8" width="${w}" height="156" rx="12" fill="${col}" stroke="#000" stroke-opacity=".55"/>`;
  s+=`<rect x="${x}" y="8" width="${w}" height="156" rx="12" fill="url(#pd)"/>`;
  s+=`<circle cx="${x+w/2}" cy="20" r="4" fill="${enabled?"#ff3b30":"#4a1616"}" ${enabled?'style="filter:drop-shadow(0 0 4px #ff3b30)"':""}/>`;
  const rows = n>3 ? [ks.slice(0,Math.ceil(n/2)), ks.slice(Math.ceil(n/2))] : [ks];
  rows.forEach((r,i)=>{ s+=knobsRow(r,x+8,x+w-8,46+i*36,10,st,ink); });
  const ty = rows.length>1 ? 128 : 100;
  s+=`<text x="${x+w/2}" y="${ty}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${name.length>11?12:15}" fill="${ink}" letter-spacing="1">${escX(name)}</text>`;
  s+=`<circle cx="${x+w/2}" cy="148" r="11" fill="#c9ccd1" stroke="#555"/><circle cx="${x+w/2}" cy="148" r="7" fill="#e9ebee" stroke="#888"/>`;
  return svg(W,H,s,"art art-pedal");
}

// ----- cabinets and mics -----
function speakersOf(name){ const m=name.match(/(\d)(\d)(\d)?\s*$/); if (!m) return [1,12]; return [ +m[1], m[3]? +(m[2]+m[3]) : 12 ]; }
let lastMicPos=null;
function artCab(model){
  const name=model?model.name:"CAB", W=320, H=170;
  if (name==="USER"){
    let s=`<rect x="70" y="14" width="180" height="142" rx="10" fill="#1b1d22" stroke="#3a3e47"/>`;
    let d="M86 90"; for (let i=0;i<=40;i++){ const x=86+i*3.7, a=Math.exp(-i/9)*48*Math.cos(i*1.25); d+=` L${x.toFixed(1)} ${(90-a).toFixed(1)}`; }
    s+=`<path d="${d}" fill="none" stroke="#f0a030" stroke-width="2.4" stroke-linejoin="round"/>`;
    s+=`<text x="160" y="146" text-anchor="middle" font-family="Arial" font-weight="800" font-size="13" fill="#cfd3da">USER IR</text>`;
    return svg(W,H,s,"art art-cab");
  }
  const [n]=speakersOf(name);
  const fam = /TWEED/.test(name)?["#c9a86a","#6b3c22"] : /BLUE|GREEN|G12|BRIT|T75|V30|1987|BOTM|HBE|SLO|RECT|UBER|PV|DC|G12M/.test(name)?["#151515","#bfb7a0"] : /JAZZ/.test(name)?["#1d1e20","#b9bcc2"] : /BLACK|TWIN|VIBRO|PRINCE|DELUXE/.test(name)?["#151515","#c9c9c4"] : ["#202024","#4b4b52"];
  const layout = n===1?{w:150,h:150,pos:[[0,0]],r:52} : n===2?{w:250,h:140,pos:[[-60,0],[60,0]],r:48} : {w:200,h:156,pos:[[-46,-36],[46,-36],[-46,36],[46,36]],r:33};
  const cx=160, cy=86;
  let s=`<defs>${grilleDefs("cg",{grille:fam[1],gp:/RECT|UBER|PV/.test(name)?"plate":"basket"})}<radialGradient id="cone"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".25" stop-color="#1a1a1a"/><stop offset="1" stop-color="#2a2a2a"/></radialGradient></defs>`;
  s+=`<rect x="${cx-layout.w/2}" y="${cy-layout.h/2}" width="${layout.w}" height="${layout.h}" rx="8" fill="${fam[0]}" stroke="#000" stroke-opacity=".5"/>`;
  s+=`<rect x="${cx-layout.w/2+8}" y="${cy-layout.h/2+8}" width="${layout.w-16}" height="${layout.h-16}" rx="4" fill="url(#cg)" opacity=".55"/>`;
  layout.pos.forEach(([dx,dy])=>{ s+=`<circle cx="${cx+dx}" cy="${cy+dy}" r="${layout.r}" fill="url(#cone)" stroke="#555" stroke-width="2"/><circle cx="${cx+dx}" cy="${cy+dy}" r="${layout.r*.28}" fill="#4a4a4a" stroke="#666"/>`; });
  // mic over the first speaker
  const mic = DATA.blocks.CAB.models.find(m=>m.name===name)?.controls || [];
  const cMic=mic.find(c=>c.label==="MIC"), cPos=mic.find(c=>c.label==="MIC POSITION");
  if (cMic && cPos){
    const pos=Math.min(2,blob[cPos.off]||0), [dx,dy]=layout.pos[0], R=layout.r;
    const dist=[0.9,0.5,0][pos]*R; // EDGE, MIDDLE, CENTER
    const from = lastMicPos===null ? dist : lastMicPos; lastMicPos=dist;
    s+=`<g class="micdot" data-tx="${cx+dx-dist}" data-ty="${cy+dy}" style="transform:translate(${cx+dx-from}px,${cy+dy}px);transition:transform .5s cubic-bezier(.3,1.4,.5,1)"><circle r="9" fill="rgba(240,160,48,.25)" stroke="#f0a030" stroke-width="2"/><circle r="3.2" fill="#f0a030"/></g>`;
    s+=`<text x="${cx}" y="${cy+layout.h/2+12}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="10" fill="#cfd3da">${escX(cPos.options[pos]||"")}</text>`;
  }
  return svg(W,H+10,s,"art art-cab");
}
function artMic(type){
  const W=120,H=170; let s="";
  if (type===0){ // SM57-like: slim dynamic, black
    s=`<rect x="52" y="60" width="16" height="96" rx="5" fill="#2a2b2e"/><rect x="48" y="20" width="24" height="44" rx="10" fill="#5d6066"/><g stroke="#2a2b2e" stroke-width="1">${[26,32,38,44,50,56].map(y=>`<line x1="49" y1="${y}" x2="71" y2="${y}"/>`).join("")}</g><rect x="50" y="62" width="20" height="5" fill="#8a8d93"/>`;
  } else if (type===1){ // E906-like: flat clip-on dynamic
    s=`<rect x="36" y="42" width="48" height="26" rx="6" fill="#2b2c30"/><rect x="40" y="46" width="40" height="18" rx="4" fill="#4a4d53"/><g stroke="#2b2c30" stroke-width="1">${[44,49,54,59,64,69,74].map(x=>`<line x1="${x}" y1="47" x2="${x}" y2="63"/>`).join("")}</g><rect x="54" y="68" width="12" height="70" rx="4" fill="#2b2c30"/><rect x="50" y="134" width="20" height="16" rx="3" fill="#1d1e21"/>`;
  } else if (type===2){ // U87-like: large-diaphragm, silver, oval head
    s=`<rect x="44" y="62" width="32" height="92" rx="6" fill="#c7c9cd"/><ellipse cx="60" cy="40" rx="22" ry="28" fill="#d9dbdf" stroke="#9a9ca1"/><g stroke="#9a9ca1" stroke-width=".8">${[22,28,34,40,46,52,58].map(y=>`<line x1="40" y1="${y}" x2="80" y2="${y}"/>`).join("")}</g><circle cx="60" cy="82" r="4" fill="#5a5c60"/>`;
  } else { // C414-like: square head, dark with gold
    s=`<rect x="46" y="70" width="28" height="84" rx="4" fill="#25262a"/><rect x="38" y="18" width="44" height="54" rx="6" fill="#2f3035" stroke="#b89a4a" stroke-width="2"/><g stroke="#6b6d73" stroke-width=".8">${[26,32,38,44,50,56,62].map(y=>`<line x1="42" y1="${y}" x2="78" y2="${y}"/>`).join("")}</g><rect x="50" y="86" width="20" height="6" rx="2" fill="#b89a4a"/>`;
  }
  return svg(W,H,s,"art art-mic");
}
function artFor(id, model, st){
  const box=el("div",{class:"artbox"});
  if (id==="AMP") box.innerHTML=artAmp(st.model, model);
  else if (id==="CAB"){
    box.innerHTML=artCab(model);
    const cMic=model && model.controls.find(c=>c.label==="MIC");
    if (cMic){ const t=Math.min(3,blob[cMic.off]||0); box.insertAdjacentHTML("beforeend", artMic(t)); box.append(el("div",{class:"micname"},cMic.options[t]||"")); box.classList.add("withmic"); }
  }
  else if (id==="EQ") return null;
  else box.innerHTML=artPedal(id, model, st.enabled);
  const d=box.querySelector(".micdot");
  if (d) setTimeout(()=>{ d.style.transform=`translate(${d.dataset.tx}px,${d.dataset.ty}px)`; }, 60);
  return box;
}
// live knob update while dragging a slider
function artKnob(off, v){
  document.querySelectorAll(`.kn[data-off="${off}"]`).forEach(k=>{ const min=+k.dataset.min, max=+k.dataset.max; k.setAttribute("transform",`rotate(${-135+270*((v-min)/((max-min)||1))})`); });
}
