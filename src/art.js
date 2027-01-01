// ---------- Art: own SVG drawings (inspired by classic shapes; no logos or trademarks) ----------
const SVGNS="http://www.w3.org/2000/svg";
let svgSeq=0;
function svg(w,h,inner,cls){
  const p="s"+(++svgSeq)+"_";
  inner=inner.replace(/id="([^"]+)"/g,(m,i)=>`id="${p}${i}"`).replace(/url\(#([^)]+)\)/g,(m,i)=>`url(#${p}${i})`);
  return `<svg xmlns="${SVGNS}" viewBox="0 0 ${w} ${h}" class="${cls||""}" role="img">${inner}</svg>`;
}
function escX(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function hueOf(s){ let h=0; for (const ch of s) h=(h*31+ch.charCodeAt(0))%360; return h; }
function shade(hex,f){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255; const t=f<0?0:255, p=Math.abs(f); r=Math.round((t-r)*p+r); g=Math.round((t-g)*p+g); b=Math.round((t-b)*p+b); return "#"+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1); }
function sliders(model){ return model ? model.controls.filter(c=>!c.kind) : []; }
const FONT_SANS='Helvetica Neue,Arial,sans-serif', FONT_SCRIPT='Brush Script MT,Snell Roundhand,Segoe Script,cursive', FONT_SERIF='Georgia,Times New Roman,serif', FONT_BLOCK='Arial Black,Impact,Arial,sans-serif';

const DEFS=`<defs>
<linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfc"/><stop offset=".45" stop-color="#a9adb4"/><stop offset=".55" stop-color="#d9dce1"/><stop offset="1" stop-color="#6f737a"/></linearGradient>
<radialGradient id="chromeR" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c3c7cd"/><stop offset="1" stop-color="#5e626a"/></radialGradient>
<radialGradient id="blackR" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#5a5d63"/><stop offset=".5" stop-color="#1c1d20"/><stop offset="1" stop-color="#050506"/></radialGradient>
<radialGradient id="creamR" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#e3d8bf"/><stop offset="1" stop-color="#a89a7c"/></radialGradient>
<radialGradient id="ledOn" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ff6a5c"/><stop offset="1" stop-color="#b3140a"/></radialGradient>
<radialGradient id="ledOff" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#7a3a36"/><stop offset="1" stop-color="#2a0c0a"/></radialGradient>
<linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".05"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<linearGradient id="shineX" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".12" stop-color="#fff" stop-opacity=".12"/><stop offset=".88" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<pattern id="rubber" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#1b1b1d"/><path d="M0 3H6" stroke="#2c2c30" stroke-width="2"/></pattern>
<pattern id="knurl" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#8c9097"/><path d="M0 0L3 3" stroke="#e9ebee" stroke-width=".8"/></pattern>
</defs>`;

// ----- knobs -----
function knobAngle(v,min,max){ return -135+270*((v-min)/((max-min)||1)); }
function knob(x,y,r,c,style){
  const v=offVal(c.off), min=c.min??0, max=c.max??100, a=knobAngle(v,min,max);
  let body="", ind="";
  switch(style){
    case "chicken": body=`<circle r="${r*.7}" fill="url(#creamR)"/><path d="M0 ${-r*1.15} L${r*.42} ${r*.35} Q0 ${r*.7} ${-r*.42} ${r*.35} Z" fill="#f3ecdc" stroke="#8a7e66" stroke-width=".6"/>`; ind=`<line x1="0" y1="${-r*.2}" x2="0" y2="${-r*1.05}" stroke="#222" stroke-width="1.3"/>`; break;
    case "chrome": body=`<circle r="${r}" fill="url(#knurl)"/><circle r="${r*.78}" fill="url(#chromeR)"/>`; ind=`<line x1="0" y1="${-r*.25}" x2="0" y2="${-r*.75}" stroke="#222" stroke-width="1.6" stroke-linecap="round"/>`; break;
    case "skirt": body=`<circle r="${r}" fill="url(#chromeR)"/><circle r="${r*.66}" fill="url(#blackR)"/>${[...Array(10)].map((_,i)=>{const t=i/9*270-135, rr=r*.84; return `<circle cx="${(Math.sin(t*Math.PI/180)*rr).toFixed(1)}" cy="${(-Math.cos(t*Math.PI/180)*rr).toFixed(1)}" r=".7" fill="#222"/>`;}).join("")}`; ind=`<line x1="0" y1="${-r*.15}" x2="0" y2="${-r*.6}" stroke="#eee" stroke-width="1.4" stroke-linecap="round"/>`; break;
    case "cream": body=`<circle r="${r}" fill="url(#creamR)" stroke="#6e6350" stroke-width=".6"/>`; ind=`<line x1="0" y1="${-r*.2}" x2="0" y2="${-r*.9}" stroke="#2a2a2a" stroke-width="1.6" stroke-linecap="round"/>`; break;
    case "boss": body=`<circle r="${r}" fill="#111"/>${[...Array(16)].map((_,i)=>`<line x1="0" y1="${-r}" x2="0" y2="${-r*.82}" stroke="#333" stroke-width="1.2" transform="rotate(${i*22.5})"/>`).join("")}<circle r="${r*.7}" fill="url(#blackR)"/>`; ind=`<line x1="0" y1="${-r*.2}" x2="0" y2="${-r*.95}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`; break;
    case "pointer": body=`<circle r="${r}" fill="url(#blackR)"/><path d="M0 ${-r*1.2} L${r*.25} ${-r*.6} L${-r*.25} ${-r*.6} Z" fill="#e8e8e8"/>`; break;
    default: body=`<circle r="${r}" fill="url(#blackR)" stroke="#000" stroke-width=".6"/>`; ind=`<line x1="0" y1="${-r*.15}" x2="0" y2="${-r*.92}" stroke="#fff" stroke-width="${Math.max(1.4,r*.15)}" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x} ${y})"><ellipse cx="1" cy="${r*.3+1}" rx="${r}" ry="${r*.9}" fill="#000" opacity=".35"/><g class="kn" data-off="${c.off}" data-min="${min}" data-max="${max}" transform="rotate(${a.toFixed(1)})">${body}${ind}</g></g>`;
}
function knobRow(ctrls,x0,x1,y,r,style,labelColor,fs){
  const n=ctrls.length; if (!n) return ""; const step=(x1-x0)/n; let s="";
  ctrls.forEach((c,i)=>{ const x=x0+step*(i+.5); s+=knob(x,y,r,c,style);
    if (labelColor) s+=`<text x="${x}" y="${y-r-4}" text-anchor="middle" font-size="${fs||Math.min(6.5,step/5.2)}" fill="${labelColor}" font-family="${FONT_SANS}" font-weight="700" letter-spacing=".3">${escX(c.label.replace("D.LEVEL","LEVEL").replace("PRESENCE","PRES").replace("MIDDLE",n>7?"MID":"MIDDLE").replace("MASTER",n>7?"MSTR":"MASTER").replace("NORMAL",n>7?"NORM":"NORMAL").replace("BRIGHT",n>7?"BRT":"BRIGHT").slice(0,n>7?5:8))}</text>`; });
  return s;
}
function screw(x,y){ return `<g transform="translate(${x} ${y})"><circle r="2.6" fill="url(#chromeR)"/><path d="M-1.6 -1.6L1.6 1.6M-1.6 1.6L1.6 -1.6" stroke="#555" stroke-width=".7"/></g>`; }
function led(x,y,on,r){ r=r||4; return `<circle cx="${x}" cy="${y}" r="${r+1.4}" fill="url(#chrome)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${on?"ledOn":"ledOff"})" ${on?'class="ledon" style="filter:drop-shadow(0 0 4px #ff3b30)"':""}/>`; }
function footswitch(x,y,r){ r=r||11; return `<g transform="translate(${x} ${y})"><polygon points="${[...Array(6)].map((_,i)=>{const t=i*60*Math.PI/180; return (Math.cos(t)*r*1.25).toFixed(1)+","+(Math.sin(t)*r*1.25).toFixed(1);}).join(" ")}" fill="url(#chrome)" stroke="#555" stroke-width=".6"/><circle r="${r}" fill="url(#chromeR)" stroke="#666"/><circle r="${r*.55}" fill="none" stroke="#fff" stroke-opacity=".6"/></g>`; }

// ===== AMPS: every model its own look =====
const AMP_SPEC={
  1:{t:"wide",tolex:"#1b1c1f",grille:"#c4c7cc",gp:"mesh",panel:"#1f2023",pt:"#e8e8e8",knob:"default",pipe:"#2d2e31",logo:"script",lc:"#e9e9e9",badge:"chrome"},
  2:{t:"combo",tolex:"#141414",grille:"#c6c3b8",gp:"silver",panel:"#151515",pt:"#f2f2f2",knob:"skirt",pipe:"#e9e9e9",logo:"script",lc:"#e6e6e6",corners:1},
  3:{t:"tall",tolex:"#caa96a",tweed:1,grille:"#5b3a26",gp:"oxcloth",panel:"chrome",pt:"#222",knob:"pointer",pipe:"#3b2615",logo:"script",lc:"#efe2c0",topPanel:1,speakers:4},
  4:{t:"small",tolex:"#c7a463",tweed:1,grille:"#6e4024",gp:"cloth",panel:"chrome",pt:"#222",knob:"pointer",pipe:"#3b2615",logo:"script",lc:"#f4e6c8",topPanel:1},
  5:{t:"wide",tolex:"#121212",grille:"#cfccc2",gp:"silver",panel:"#141414",pt:"#f2f2f2",knob:"skirt",pipe:"#ececec",logo:"script",lc:"#e8e8e8",corners:1,speakers:2},
  6:{t:"head",tolex:"#19191b",grille:"#4a4a4f",gp:"mesh",panel:"#141416",pt:"#ffffff",knob:"pointer",pipe:"#d8d8d8",logo:"block",lc:"#ffffff",panelBorder:"#ffffff"},
  7:{t:"small",tolex:"#1d1d1d",grille:"#363636",gp:"mesh",panel:"#0f0f0f",pt:"#d8d8d8",knob:"chrome",pipe:"#3a3a3a",logo:"serif",lc:"#d8c79a",corners:1,badge:"diamond"},
  8:{t:"small",tolex:"#2a2420",grille:"#6f3628",gp:"diamond",panel:"#8a3b2b",pt:"#f2dcae",knob:"chicken",pipe:"#d4b270",logo:"block",lc:"#e8d6ac",topPanel:1,brushed:1},
  9:{t:"combo",tolex:"#1d1d1d",grille:"#743a2a",gp:"diamond",panel:"#8f3d2c",pt:"#f2dcae",knob:"chicken",pipe:"#d4b270",logo:"block",lc:"#e8d6ac",topPanel:1,brushed:1,speakers:2},
  10:{t:"head",tolex:"#141414",grille:"#d8cfb5",gp:"basket",panel:"#d9b45a",pt:"#1b1b1b",knob:"default",pipe:"#f4f0e4",logo:"script",lc:"#f4f0e4",tall:1},
  11:{t:"head",tolex:"#171717",grille:"#9d9584",gp:"salt",panel:"#d2ae55",pt:"#1b1b1b",knob:"default",pipe:"#e7e2d3",logo:"block",lc:"#f1ead6",small:1},
  12:{t:"head",tolex:"#121212",grille:"#3a3632",gp:"cloth",panel:"#c9a64c",pt:"#111",knob:"default",pipe:"#f2f2f2",logo:"script",lc:"#ffffff",brushed:1},
  13:{t:"head",tolex:"#161616",grille:"#cdc4a8",gp:"basket",panel:"#d6b35b",pt:"#1b1b1b",knob:"default",pipe:"#efe9d8",logo:"serif",lc:"#efe9d8"},
  14:{t:"head",tolex:"#101010",grille:"#33302c",gp:"cloth",panel:"chrome",pt:"#111",knob:"default",pipe:"#9a9a9a",logo:"serif",lc:"#e0e0e0"},
  15:{t:"head",tolex:"#141414",grille:"#58595c",gp:"plate",panel:"#1b1c1f",pt:"#ff4a3a",knob:"chrome",pipe:"#3a3a3a",logo:"block",lc:"#ff4a3a",accent:"#ff4a3a"},
  16:{t:"head",tolex:"#0f0f0f",grille:"#8d9096",gp:"tread",panel:"#2a2b2f",pt:"#e8e8e8",knob:"chrome",pipe:"#2a2a2a",logo:"block",lc:"#e8e8e8",tall:1},
  17:{t:"head",tolex:"#101012",grille:"#30343c",gp:"mesh",panel:"#b8c2cc",pt:"#1a1f26",knob:"default",pipe:"#2b6fd6",logo:"block",lc:"#2b6fd6",accent:"#2b6fd6"},
  18:{t:"combo",tolex:"#e5dcc4",grille:"#6a1e22",gp:"cloth",panel:"#ece4cf",pt:"#3a2a1a",knob:"cream",pipe:"#6a1e22",logo:"script",lc:"#e5dcc4",corners:1,speakers:2},
  19:{t:"combo",tolex:"#3a2c22",grille:"#b8a47a",gp:"cloth",panel:"#1c1814",pt:"#e8dcc0",knob:"cream",pipe:"#b8a47a",logo:"serif",lc:"#3a2c22"},
  20:{t:"small",tolex:"#5a1f24",grille:"#d8cba4",gp:"cloth",panel:"#1b1b1b",pt:"#e8dcc0",knob:"chicken",pipe:"#d8cba4",logo:"serif",lc:"#5a1f24",corners:1},
  21:{t:"small",tolex:"#151515",grille:"#c9c6bb",gp:"silver",panel:"#151515",pt:"#f0f0f0",knob:"skirt",pipe:"#e8e8e8",logo:"script",lc:"#e6e6e6"},
  22:{t:"combo",tolex:"#151515",grille:"#9a927f",gp:"salt",panel:"#d3ae56",pt:"#1b1b1b",knob:"default",pipe:"#f0ead8",logo:"block",lc:"#f0ead8",topPanel:1,speakers:2},
  23:{t:"combo",tolex:"#161616",grille:"#e6e0cf",gp:"bars",panel:"#151515",pt:"#e6e0cf",knob:"chicken",pipe:"#e6e0cf",logo:"serif",lc:"#c9a85a",badge:"chrome",speakers:2},
  24:{t:"head",tolex:"#111111",grille:"#3d3526",gp:"cloth",panel:"#b99a48",pt:"#111",knob:"default",pipe:"#c9a85a",logo:"script",lc:"#e8d49a",brushed:1},
  25:{t:"head",tolex:"#121212",grille:"url(#chrome)",gp:"none",panel:"#18181a",pt:"#d0d0d0",knob:"chrome",pipe:"#7a7a7a",logo:"block",lc:"#1a1a1a",tall:1},
  26:{t:"combo",tolex:"#5c6066",grille:"#1d1e21",gp:"mesh",panel:"#25272b",pt:"#f0a030",knob:"default",pipe:"#f0a030",logo:"block",lc:"#f0a030",accent:"#f0a030"},
  27:{t:"combo",tolex:"#9a7b3a",grille:"#3a2a1a",gp:"cloth",panel:"#2a2016",pt:"#e8d49a",knob:"cream",pipe:"#e8d49a",logo:"serif",lc:"#e8d49a",corners:1},
  nam:{t:"head",tolex:"#1d1836",grille:"#2a2350",gp:"mesh",panel:"#120e26",pt:"#ffe3b0",knob:"chrome",pipe:"#ffc26b",logo:"block",lc:"#ffc26b",accent:"#ffc26b"},
  28:{t:"head",tolex:"#1f3a5a",grille:"#2b3746",gp:"mesh",panel:"#121820",pt:"#cfe0f5",knob:"chrome",pipe:"#cfe0f5",logo:"block",lc:"#cfe0f5"}
};
function grillePat(id,g,gp){
  switch(gp){
    case "diamond": return `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${g}"/><path d="M6 0L12 6L6 12L0 6Z" fill="none" stroke="#d1ad62" stroke-width=".9"/><path d="M6 2L10 6L6 10L2 6Z" fill="rgba(0,0,0,.15)"/></pattern>`;
    case "basket": return `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${g}"/><rect width="4" height="4" fill="rgba(0,0,0,.14)"/><rect x="4" y="4" width="4" height="4" fill="rgba(0,0,0,.14)"/><path d="M0 4H8M4 0V8" stroke="rgba(0,0,0,.28)" stroke-width=".7"/></pattern>`;
    case "salt": return `<pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${g}"/><circle cx="1" cy="1" r=".8" fill="#eee" opacity=".7"/><circle cx="3.5" cy="3" r=".7" fill="#222" opacity=".7"/></pattern>`;
    case "cloth": return `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${g}"/><path d="M0 0L4 4M4 0L0 4" stroke="rgba(0,0,0,.22)" stroke-width=".55"/><path d="M0 2H4M2 0V4" stroke="rgba(255,255,255,.07)" stroke-width=".5"/></pattern>`;
    case "oxcloth": return `<pattern id="${id}" width="6" height="3" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="${g}"/><path d="M0 1.5H6" stroke="#d6b06a" stroke-width=".7" opacity=".8"/></pattern>`;
    case "silver": return `<pattern id="${id}" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${g}"/><path d="M0 1.5H3" stroke="rgba(70,70,70,.35)" stroke-width=".6"/><circle cx="1" cy="1" r=".35" fill="#fff" opacity=".7"/></pattern>`;
    case "plate": return `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${g}"/><circle cx="3.5" cy="3.5" r="1.8" fill="rgba(0,0,0,.6)"/></pattern>`;
    case "tread": return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${g}"/><path d="M2 5l4-3M8 12l4-3" stroke="#e7e9ec" stroke-width="2.2" stroke-linecap="round"/><path d="M2 5l4-3M8 12l4-3" stroke="#55585e" stroke-width=".6" stroke-linecap="round" transform="translate(.6 .8)"/></pattern>`;
    case "bars": return `<pattern id="${id}" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" fill="#141414"/><rect y="1" width="10" height="3.4" fill="${g}"/></pattern>`;
    case "none": return "";
    default: return `<pattern id="${id}" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="${g}"/><circle cx="1.5" cy="1.5" r=".75" fill="rgba(0,0,0,.45)"/></pattern>`;
  }
}
function logoText(x,y,name,sp,size,anchor){
  const f = sp.logo==="script"?FONT_SCRIPT : sp.logo==="serif"?FONT_SERIF : FONT_BLOCK;
  const it = sp.logo==="script"||sp.logo==="serif" ? ' font-style="italic"' : "";
  const ls = sp.logo==="block" ? ' letter-spacing="1.5"' : "";
  const sz = sp.logo==="script" ? size*1.35 : size;
  return `<text x="${x}" y="${y}" text-anchor="${anchor||"middle"}" font-family="${f}"${it}${ls} font-weight="700" font-size="${sz}" fill="${sp.lc}" stroke="rgba(0,0,0,.45)" stroke-width=".4" paint-order="stroke">${escX(name)}</text>`;
}
function corners(x,y,w,h){ const c=(cx,cy,sx,sy)=>`<path d="M${cx} ${cy}h${sx*12}a4 4 0 0 1 ${-sx*4} ${sy*4}v${sy*8}h${-sx*8}z" fill="url(#chrome)"/>`; return `<g>${c(x,y,1,1)}${c(x+w,y,-1,1)}${c(x,y+h,1,-1)}${c(x+w,y+h,-1,-1)}</g>`; }
function artAmp(modelId, model){
  const sp=AMP_SPEC[modelId]||(modelId>28&&modelId<38?AMP_SPEC.nam:AMP_SPEC[26]), name=model?(model.nam!==undefined?model.slotName||"NAM "+(model.nam+1):model.name):"AMP", ks=sliders(model).slice(0,9);
  const W=320,H=190, gid="gr", tol = sp.tweed?"url(#tweed)":sp.tolex;
  const pc = sp.panel[0]==="#" ? sp.panel : "#999999";
  let s=DEFS.replace("</defs>", grillePat(gid,sp.grille,sp.gp)+
    `<pattern id="tweed" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${sp.tolex}"/><path d="M0 5L5 0M-1 1L1 -1M4 6L6 4" stroke="${shade(sp.tolex,-.32)}" stroke-width="1.3"/></pattern>`+
    `<linearGradient id="brushed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(pc,-.15)}"/><stop offset=".5" stop-color="${shade(pc,.25)}"/><stop offset="1" stop-color="${shade(pc,-.1)}"/></linearGradient></defs>`);
  const gfill = sp.gp==="none" ? sp.grille : `url(#${gid})`;
  const pfill = sp.panel==="chrome" ? "url(#chrome)" : sp.brushed ? "url(#brushed)" : sp.panel;
  const handle=(cx,y,w)=>`<rect x="${cx-w/2}" y="${y}" width="${w}" height="9" rx="4.5" fill="#1a1a1a"/><rect x="${cx-w/2-4}" y="${y+3}" width="8" height="8" rx="2" fill="url(#chrome)"/><rect x="${cx+w/2-4}" y="${y+3}" width="8" height="8" rx="2" fill="url(#chrome)"/>`;
  const lamp=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.2" fill="url(#chrome)"/><circle cx="${x}" cy="${y}" r="3" fill="${sp.accent||"#e0261b"}" style="filter:drop-shadow(0 0 3px ${sp.accent||"#ff3b30"})"/>`;
  const toggle=(x,y)=>`<rect x="${x-3}" y="${y-3}" width="6" height="6" rx="1" fill="url(#chrome)"/><rect x="${x-1}" y="${y-9}" width="2" height="7" rx="1" fill="url(#chrome)"/>`;
  if (sp.t==="head"){
    const hh = sp.tall?96: sp.small?76: 86, hw = sp.small?250:284, x=(W-hw)/2, y=18;
    s+=handle(160,y-10,70);
    s+=`<rect x="${x}" y="${y}" width="${hw}" height="${hh}" rx="8" fill="${tol}" stroke="#000" stroke-opacity=".6"/>`;
    const gy=y+9, gh=Math.round(hh*.36);
    s+=`<rect x="${x+12}" y="${gy}" width="${hw-24}" height="${gh}" rx="3" fill="${gfill}" stroke="${sp.pipe}" stroke-width="1.6"/>`;
    s+=logoText(160,gy+gh*.72,name,sp,Math.min(16,gh*.62));
    const py=gy+gh+5, ph=hh-gh-23;
    s+=`<rect x="${x+12}" y="${py}" width="${hw-24}" height="${ph}" rx="3" fill="${pfill}" ${sp.panelBorder?`stroke="${sp.panelBorder}" stroke-width="1.4"`:""}/>`;
    s+=lamp(x+24,py+ph/2)+toggle(x+38,py+ph/2+2)+toggle(x+48,py+ph/2+2);
    s+=knobRow(ks,x+58,x+hw-16,py+ph*.62,Math.min(8.5,ph*.26),sp.knob,sp.pt,5.6);
    s+=`<rect x="${x}" y="${y}" width="${hw}" height="${hh}" rx="8" fill="url(#shine)"/>`;
    const cy=y+hh+6, cw=hw+14, cx=(W-cw)/2;
    s+=`<rect x="${cx}" y="${cy}" width="${cw}" height="${H-cy-2}" rx="6" fill="${tol}"/><rect x="${cx+10}" y="${cy+7}" width="${cw-20}" height="${H-cy-12}" rx="3" fill="${gfill}" stroke="${sp.pipe}" stroke-width="1.2" opacity=".95"/>`;
    s+=`<rect x="${cx}" y="${cy}" width="${cw}" height="${H-cy-2}" rx="6" fill="url(#shine)" opacity=".7"/>`;
  } else {
    const dims={combo:[250,170],wide:[292,160],small:[206,160],tall:[220,178]}[sp.t], cw=dims[0], ch=dims[1], x=(W-cw)/2, y=H-ch-4;
    s+=handle(160,y-8,sp.t==="small"?52:70);
    s+=`<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="9" fill="${tol}" stroke="#000" stroke-opacity=".6"/>`;
    let gy, gh;
    if (sp.topPanel){
      const ph=30; s+=`<rect x="${x+10}" y="${y+8}" width="${cw-20}" height="${ph}" rx="3" fill="${pfill}" stroke="rgba(0,0,0,.4)"/>`;
      s+=lamp(x+cw-22,y+8+ph/2);
      s+=knobRow(ks,x+16,x+cw-34,y+8+ph*.64,7,sp.knob,sp.pt,5.2);
      gy=y+ph+15; gh=ch-ph-24;
    } else {
      const ph=34; s+=`<rect x="${x+10}" y="${y+8}" width="${cw-20}" height="${ph}" rx="3" fill="${pfill}" stroke="rgba(255,255,255,.08)"/>`;
      s+=lamp(x+24,y+8+ph/2)+toggle(x+38,y+8+ph/2+2);
      s+=knobRow(ks,x+48,x+cw-16,y+8+ph*.64,7.5,sp.knob,sp.pt,5.4);
      gy=y+ph+15; gh=ch-ph-24;
    }
    s+=`<rect x="${x+10}" y="${gy}" width="${cw-20}" height="${gh}" rx="4" fill="${gfill}" stroke="${sp.pipe}" stroke-width="1.8"/>`;
    const nsp=sp.speakers||1;
    if (nsp===4){ const sr=Math.min(gh*.22,(cw-40)/9); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ s+=`<circle cx="${x+cw/2+a*sr*1.25}" cy="${gy+gh/2+b*sr*1.15}" r="${sr}" fill="rgba(0,0,0,.18)"/>`; }); }
    else { const sr=Math.min(gh*.36,(cw-30)/(nsp*2.3)); for (let i=0;i<nsp;i++){ const sx=x+cw/2+(i-(nsp-1)/2)*sr*2.3; s+=`<circle cx="${sx}" cy="${gy+gh*.55}" r="${sr}" fill="rgba(0,0,0,.18)"/><circle cx="${sx}" cy="${gy+gh*.55}" r="${sr*.3}" fill="rgba(0,0,0,.12)"/>`; } }
    if (sp.badge==="chrome") s+=`<rect x="${x+cw-80}" y="${gy+gh-24}" width="62" height="14" rx="3" fill="url(#chrome)" stroke="#555" stroke-width=".5"/><text x="${x+cw-49}" y="${gy+gh-14}" text-anchor="middle" font-family="${FONT_SANS}" font-weight="800" font-size="7.5" fill="#222" letter-spacing="1">${escX(name.slice(0,12))}</text>`;
    else if (sp.badge==="diamond") s+=`<path d="M${x+cw/2} ${gy+10} l10 10 l-10 10 l-10 -10z" fill="url(#chrome)"/>`+logoText(x+cw/2,gy+gh-12,name,sp,13);
    else s+=logoText(sp.logo==="script"?x+26:x+cw/2, gy+(sp.logo==="script"?22:gh*.3), name, sp, 13, sp.logo==="script"?"start":"middle");
    if (sp.corners) s+=corners(x,y,cw,ch);
    s+=`<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="9" fill="url(#shine)"/>`;
  }
  return svg(W,H,s,"art art-amp");
}

// ===== STOMP BOXES =====
const PEDALS={
  "KATANA":{a:"mini",c:"#d8d2c4",k:"chrome",ink:"#b3121c",font:"script",scene:"fuji",fx:"plain"},
  "RC BST":{a:"mini",c:"#f1eee6",k:"default",ink:"#9b1c1c",fx:"shadow",scene:"storm",nk:"#ffffff"},
  "AC BST":{a:"mini",c:"#1c1c1e",k:"chrome",ink:"#d7b55a",fx:"gold",font:"serif",scene:"decocity"},
  "T SCREAMER":{a:"ts",c:"#2f8a4f",k:"default",ink:"#f6f1dc",scene:"horror"},
  "BLUES DRIVE":{a:"compact",c:"#1d4fae",k:"boss",ink:"#f5d76e",art:"notes",fx:"gold",font:"script",scene:"bluesnight"},
  "MORNING DRIVE":{a:"mini",c:"#efe4c6",k:"cream",ink:"#4a2c0c",font:"serif",scene:"sunrise",fx:"plain"},
  "RED DIRT":{a:"mini",c:"#a82a1e",k:"default",ink:"#fff1dc",scene:"desert"},
  "BIG FUZZ":{a:"big",c:"#2a2d31",k:"default",ink:"#e8453a",fx:"shadow",scene:"storm"},
  "KLON CENTAUR":{a:"big",c:"#c79a3a",k:"cream",ink:"#4a1712",fx:"plain",font:"serif",scene:"desert"},
  "RAT":{a:"big",c:"#1b1b1d",k:"default",ink:"#f4f4f0",fx:"plain",scene:"castle"},
  "JERICHO":{a:"big",c:"#3a2417",k:"cream",ink:"#ffcf6b",fx:"gold",font:"serif",scene:"castle"},
  "NAM DRIVE":{a:"big",c:"#2b2140",k:"chrome",ink:"#ffd98a",fx:"plain",scene:"sunrise"},
  "RED COMP":{a:"mini",c:"#c4281f",k:"default",ink:"#ffffff",script:1,fx:"shadow",scene:"gauge"},
  "K COMP":{a:"mini",c:"#d9dde2",k:"default",ink:"#1b1b1b",metal:1,scene:"zen",fx:"plain"},
  "STUDIO COMP":{a:"big",c:"#2b3746",k:"chrome",ink:"#dfe6ee",fx:"silver",scene:"console",art:"meter",keepArt:1},
  "DR.Q":{a:"mini",c:"#9aa3ad",k:"default",ink:"#5b2a8a",metal:1,script:1,scene:"pond",nk:"#f3e8ff"},
  "WAH":{a:"rocker",c:"#1d1d1f",ink:"#cfcfcf",scene:"funk"},
  "AUTO SWELL":{a:"big",c:"#2c5a63",k:"default",ink:"#e6fbff",scene:"rewind"},
  "AUTO WAH":{a:"big",c:"#7a2f12",k:"default",ink:"#ffe9d2",scene:"funk"},
  "OCTA FUZZ":{a:"big",c:"#5b2a86",k:"default",ink:"#ffd76a",fx:"shadow",scene:"psyche"},
  "DROP TUNE":{a:"big",c:"#223a2e",k:"cream",ink:"#f2e6c4",fx:"plain",scene:"slack"},
  "MONO SYNTH":{a:"big",c:"#1d2430",k:"chrome",ink:"#ffb454",fx:"plain",scene:"synth"},
  "PITCH BENDER":{a:"rocker",c:"#b3261e",ink:"#ffffff",scene:"rocket"},
  "PITCH SHIFT":{a:"rocker",c:"#b3261e",ink:"#ffffff",scene:"rocket"},
  "HARMONY":{a:"compact",c:"#1f8a96",k:"boss",ink:"#ffffff",scene:"wires"},
  "CE-1":{a:"big",c:"#c9ced6",k:"default",ink:"#20314f",metal:1,font:"serif",scene:"retro70"},
  "ST CHORUS":{a:"compact",c:"#5aa7df",k:"boss",ink:"#0c2340",scene:"mirror",nk:"#ffffff"},
  "FLANGER":{a:"mini",c:"#4a2f7a",k:"default",ink:"#f1e8ff",script:1,scene:"jet"},
  "CHORUS+":{a:"mini",c:"#3fb3c9",k:"default",ink:"#ffffff",scene:"ocean"},
  "ROTARY SPK":{a:"big",c:"#6b4426",k:"cream",ink:"#f3e2bd",wood:1,fx:"gold",font:"serif",scene:"organ"},
  "VIBRATO":{a:"compact",c:"#3a5fae",k:"boss",ink:"#ffffff",scene:"vinyl"},
  "DETUNE":{a:"compact",c:"#a9b4c2",k:"boss",ink:"#1b2533",scene:"twinmoon",nk:"#e8eef6"},
  "CE-2":{a:"compact",c:"#6fb3e3",k:"boss",ink:"#0c2340",scene:"balloon",nk:"#ffffff"},
  "SCH-1":{a:"mini",c:"#cfd3d8",k:"default",ink:"#1b1b1b",metal:1,scene:"rain",nk:"#e8f0f6"},
  "POLY OCT":{a:"big",c:"#d6dbe0",k:"default",ink:"#1f3f8a",metal:1,scene:"organ"},
  "POLY SYNTH":{a:"big",c:"#2a2140",k:"default",ink:"#f0e6ff",scene:"organ"},
  "PIANO SYNTH":{a:"big",c:"#5b1f1a",k:"cream",ink:"#f6e7c8",wood:1,fx:"gold",font:"serif",scene:"piano"},
  "TREMOLO":{a:"ts",c:"#c2602a",k:"default",ink:"#fff4e6",scene:"surf",font:"script"},
  "PHASE 90":{a:"mini",c:"#ec6a12",k:"default",ink:"#1b1b1b",script:1,single:1,scene:"saturn",nk:"#ffd9a8"},
  "PHASE 100":{a:"mini",c:"#6f8f3a",k:"default",ink:"#f6f8ee",scene:"moons"},
  "U-VIBE":{a:"big",c:"#1a1a1c",k:"chrome",ink:"#e9d8a6",scene:"psyche",fx:"gold"},
  "ANALOG DELAY":{a:"mini",c:"#3c7a3a",k:"default",ink:"#f3f7e9",nk:"#16351a",scene:"canyon",fx:"plain"},
  "MODULATION":{a:"compact",c:"#1f4f7a",k:"boss",ink:"#ffffff",scene:"synth"},
  "TAPE ECHO":{a:"big",c:"#5a4a3a",k:"cream",ink:"#f3e2bd",fx:"gold",font:"serif",scene:"atomic",art:"reels",keepArt:1},
  "DIGI DELAY":{a:"compact",c:"#e9ebee",k:"boss",ink:"#1b1b1b",scene:"lcd"},
  "PAN DELAY":{a:"ts",c:"#265f93",k:"default",ink:"#e9f2fb",scene:"pingpong"},
  "PING PONG":{a:"big",c:"#1f6b4a",k:"default",ink:"#eafff4",scene:"pingpong"},
  "REVERSE":{a:"big",c:"#4a2352",k:"default",ink:"#ffe9f6",scene:"rewind"},
  "SPRING":{a:"big",c:"#2f4b5a",k:"chrome",ink:"#d9eef8",fx:"silver",font:"script",scene:"surfspring"},
  "PLATE":{a:"big",c:"#5b636d",k:"default",ink:"#f0f2f4",metal:1,scene:"stage"},
  "SHIMMER":{a:"compact",c:"#e8eef8",k:"boss",ink:"#3b5ba8",scene:"aurora",nk:"#e8eeff"},
  "SHIMMER+":{a:"compact",c:"#cfe6f2",k:"boss",ink:"#1f5f7a",scene:"aurora",nk:"#e8f8ff"},
  "DUAL SHIMMER":{a:"big",c:"#2b2f55",k:"default",ink:"#cdd6ff",scene:"aurora"},
  "CLOUD":{a:"big",c:"#dfe9f3",k:"default",ink:"#3a5674",scene:"clouds"},
  "ROOM":{a:"mini",c:"#6a4a8a",k:"default",ink:"#f3ecff",scene:"lounge"},
  "HALL":{a:"compact",c:"#26306e",k:"boss",ink:"#e6e9ff",scene:"cathedral"},
  "NOISE GATE":{a:"util",c:"#3a3f46",k:"default",ink:"#e6e9ee",scene:"castle"},
  "SEND RETURN":{a:"util",c:"#3a3f46",k:"default",ink:"#e6e9ee",scene:"highway"}
};
function pedalDefs(c){
  return `<linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c,.18)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.28)}"/></linearGradient>
<linearGradient id="bodyV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c,.12)}"/><stop offset="1" stop-color="${shade(c,-.22)}"/></linearGradient>
<linearGradient id="cover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c,.08)}"/><stop offset=".08" stop-color="${shade(c,.22)}"/><stop offset=".12" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.3)}"/></linearGradient>
<pattern id="wood" width="40" height="8" patternUnits="userSpaceOnUse"><rect width="40" height="8" fill="${c}"/><path d="M0 2Q10 0 20 2T40 2M0 6Q12 4 22 6T40 6" stroke="${shade(c,-.25)}" stroke-width=".8" fill="none"/></pattern>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".45" stop-color="#e9bf4a"/><stop offset=".55" stop-color="#a87a12"/><stop offset="1" stop-color="#f3d77a"/></linearGradient>
<pattern id="hammer" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${c}"/><circle cx="2.5" cy="2.5" r="1.6" fill="${shade(c,.12)}"/><circle cx="3" cy="3" r="1.2" fill="${shade(c,-.12)}"/></pattern>`;
}
function pedalArt(kind,x,y,w,h,ink){
  switch(kind){
    case "blade": return `<circle cx="${x+w/2}" cy="${y+h*.3}" r="${h*.46}" fill="#c8102e" opacity=".9"/><g transform="translate(${x+w/2} ${y+h*.3}) rotate(-22) scale(.85)"><path d="M${-w*.42} -2 L${w*.3} -3.2 L${w*.42} 0 L${w*.3} 3.2 L${-w*.42} 2Z" fill="url(#chrome)" stroke="#555" stroke-width=".5"/><line x1="${-w*.38}" y1="0" x2="${w*.36}" y2="0" stroke="#fff" stroke-opacity=".6" stroke-width=".6"/><rect x="${-w*.47}" y="-6" width="3" height="12" rx="1" fill="${ink}"/><rect x="${-w*.6}" y="-2" width="${w*.13}" height="4" rx="1.5" fill="#222" stroke="${ink}" stroke-width=".5"/></g>`;
    case "bolt": return `<path d="M${x+w*.56} ${y} L${x+w*.36} ${y+h*.55} H${x+w*.5} L${x+w*.42} ${y+h} L${x+w*.66} ${y+h*.4} H${x+w*.52}Z" fill="${ink}" stroke="#000" stroke-opacity=".25"/>`;
    case "deco": return `<g transform="translate(${x+w/2} ${y+h})">${[...Array(9)].map((_,i)=>`<line x1="0" y1="0" x2="0" y2="${-h*.95}" stroke="${ink}" stroke-width="1" transform="rotate(${-64+i*16})"/>`).join("")}<path d="M${-h*.5} 0 A${h*.5} ${h*.5} 0 0 1 ${h*.5} 0" fill="none" stroke="${ink}" stroke-width="1.4"/><path d="M${-h*.28} 0 A${h*.28} ${h*.28} 0 0 1 ${h*.28} 0Z" fill="${ink}"/></g>`;
    case "scream": return `<g fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round">${[0,1,2].map(i=>`<path d="M${x+w*.5-8-i*7} ${y+h*.2} Q${x+w*.5-14-i*9} ${y+h*.5} ${x+w*.5-8-i*7} ${y+h*.8} M${x+w*.5+8+i*7} ${y+h*.2} Q${x+w*.5+14+i*9} ${y+h*.5} ${x+w*.5+8+i*7} ${y+h*.8}" opacity="${1-i*.28}"/>`).join("")}</g><ellipse cx="${x+w/2}" cy="${y+h/2}" rx="4" ry="${h*.28}" fill="${ink}"/>`;
    case "notes": return [[.3,.62,1],[.55,.4,1.2],[.78,.58,.9]].map(([a,b,k])=>`<g transform="translate(${x+w*a} ${y+h*b}) scale(${k*h/26})"><ellipse cx="0" cy="6" rx="4" ry="3" transform="rotate(-20 0 6)" fill="${ink}"/><rect x="3" y="-10" width="1.3" height="16" fill="${ink}"/><path d="M4.3 -10 q6 3 5 9 q-1 -4 -5 -5z" fill="${ink}"/></g>`).join("")+`<path d="M${x+4} ${y+h*.92} H${x+w-4}" stroke="${ink}" stroke-opacity=".4"/>`;
    case "flame": return `<g transform="translate(${x+w/2} ${y+h})"><path d="M0 0 C${-h*.5} ${-h*.2} ${-h*.3} ${-h*.6} ${-h*.05} ${-h} C${h*.05} ${-h*.6} ${h*.3} ${-h*.55} ${h*.22} ${-h*.8} C${h*.55} ${-h*.45} ${h*.45} ${-h*.1} 0 0Z" fill="${ink}" opacity=".9"/><path d="M0 0 C${-h*.22} ${-h*.15} ${-h*.12} ${-h*.42} 0 ${-h*.6} C${h*.15} ${-h*.4} ${h*.2} ${-h*.12} 0 0Z" fill="#ffcf3a"/></g>`;
    case "squeeze": { const m=x+w/2, c=y+h/2; return `<g fill="${ink}"><path d="M${m-w*.42} ${c-5} h${w*.2} v-4 l8 9 l-8 9 v-4 h${-w*.2}z"/><path d="M${m+w*.42} ${c-5} h${-w*.2} v-4 l-8 9 l8 9 v-4 h${w*.2}z"/></g><rect x="${m-2}" y="${c-h*.42}" width="4" height="${h*.84}" rx="2" fill="${ink}"/>`; }
    case "squash": { let d=`M${x+2} ${y+h/2}`; for (let i=0;i<=60;i++){ const t=i/60, a=(t<.35?1:t<.45?1-(t-.35)*6:.4)*h*.42; d+=` L${(x+2+t*(w-4)).toFixed(1)} ${(y+h/2-Math.sin(t*Math.PI*10)*a).toFixed(1)}`; } return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="1.3"/><path d="M${x+2} ${y+h*.08} H${x+w-2} M${x+2} ${y+h*.92} H${x+w-2}" stroke="${ink}" stroke-opacity=".35" stroke-dasharray="2 2"/>`; }
    case "quack": return `<path d="M${x+4} ${y+h*.85} C${x+w*.2} ${y+h*.85} ${x+w*.3} ${y+h*.05} ${x+w*.42} ${y+h*.1} C${x+w*.52} ${y+h*.14} ${x+w*.55} ${y+h*.85} ${x+w*.68} ${y+h*.8} C${x+w*.8} ${y+h*.75} ${x+w*.82} ${y+h*.35} ${x+w-4} ${y+h*.4}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><circle cx="${x+w*.42}" cy="${y+h*.1}" r="2.6" fill="${ink}"/>`;
    case "harmony": return [0,1,2].map(i=>`<path d="M${x+6} ${y+h*(.25+i*.25)} H${x+w-6}" stroke="${ink}" stroke-opacity=".35"/>`).join("")+[[.3,.62],[.5,.38],[.7,.15]].map(([a,b])=>`<ellipse cx="${x+w*a}" cy="${y+h*b+3}" rx="4.4" ry="3.2" transform="rotate(-20 ${x+w*a} ${y+h*b+3})" fill="${ink}"/><rect x="${x+w*a+3.4}" y="${y+h*b-12}" width="1.3" height="15" fill="${ink}"/>`).join("");
    case "rings": return [0,1,2].map(i=>`<circle cx="${x+w*(.36+i*.14)}" cy="${y+h/2}" r="${h*.4}" fill="none" stroke="${ink}" stroke-width="1.4" opacity="${.9-i*.22}"/>`).join("");
    case "swoosh": return [0,1,2].map(i=>`<path d="M${x+4} ${y+h*(.75-i*.12)} C${x+w*.3} ${y+h*(.1+i*.12)} ${x+w*.6} ${y+h*(1-i*.1)} ${x+w-4} ${y+h*(.2+i*.12)}" fill="none" stroke="${ink}" stroke-width="${1.8-i*.4}" opacity="${1-i*.25}"/>`).join("")+`<path d="M${x+w-4} ${y+h*.2} l-7 -1 l4 6z" fill="${ink}"/>`;
    case "bubbles": return [[.2,.6,.22],[.38,.3,.15],[.55,.62,.3],[.75,.35,.18],[.88,.68,.12]].map(([a,b,r])=>`<circle class="float" style="animation-delay:${(a*2).toFixed(2)}s" cx="${x+w*a}" cy="${y+h*b}" r="${h*r}" fill="${ink}" fill-opacity=".14" stroke="${ink}" stroke-width="1"/><circle cx="${x+w*a-h*r*.35}" cy="${y+h*b-h*r*.35}" r="${h*r*.22}" fill="#fff" opacity=".7"/>`).join("");
    case "sine": case "detune": case "trem": case "wobble": case "ripple": {
      const wave=(ph,amp,f,sw,op,mod)=>{ let d=""; for (let i=0;i<=60;i++){ const t=i/60, a=amp*(mod?(.25+.75*Math.abs(Math.sin(t*Math.PI*2))):1); d+=(i?" L":"M")+(x+2+t*(w-4)).toFixed(1)+" "+(y+h/2-Math.sin(t*Math.PI*f+ph)*a*h*.42).toFixed(1); } return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" opacity="${op}" stroke-linecap="round"/>`; };
      if (kind==="sine") return wave(0,1,4,1.8,1);
      if (kind==="detune") return wave(0,1,4,1.5,1)+wave(.7,1,4.4,1.5,.55);
      if (kind==="trem") return wave(0,1,14,1.2,1,true);
      if (kind==="wobble") return wave(0,.6,3,1.6,1)+[.2,.45,.7,.9].map((t,i)=>`<circle cx="${x+w*t}" cy="${y+h/2}" r="${3.5-i*.7}" fill="${ink}" opacity="${1-i*.2}"/>`).join("");
      return [0,1,2,3].map(i=>`<ellipse cx="${x+w/2}" cy="${y+h/2}" rx="${w*(.12+i*.12)}" ry="${h*(.12+i*.12)}" fill="none" stroke="${ink}" stroke-width="1.1" opacity="${1-i*.22}"/>`).join("");
    }
    case "spiral": { let d=""; for (let i=0;i<=90;i++){ const t=i/90*Math.PI*6, r=t/(Math.PI*6)*h*.46; d+=(i?" L":"M")+(x+w/2+Math.cos(t)*r).toFixed(1)+" "+(y+h/2+Math.sin(t)*r).toFixed(1); } return `<path class="spin slow" d="${d}" fill="none" stroke="${ink}" stroke-width="1.5"/>`; }
    case "arcs": return [0,1,2,3].map(i=>`<path d="M${x+w/2-h*(.15+i*.12)} ${y+h*.9} A${h*(.15+i*.12)} ${h*(.15+i*.12)} 0 0 1 ${x+w/2+h*(.15+i*.12)} ${y+h*.9}" fill="none" stroke="${ink}" stroke-width="1.6" opacity="${1-i*.2}"/>`).join("")+`<circle cx="${x+w/2}" cy="${y+h*.9}" r="2.6" fill="${ink}"/>`;
    case "echo": return [0,1,2,3,4].map(i=>`<circle cx="${x+w*(.14+i*.18)}" cy="${y+h/2}" r="${h*(.36-i*.06)}" fill="${ink}" class="echo" style="animation-delay:${(i*.22).toFixed(2)}s;opacity:${1-i*.19}"/>`).join("");
    case "bits": return [...Array(12)].map((_,i)=>{ const v=[.9,.6,.75,.4,.55,.3,.42,.2,.28,.12,.18,.08][i]; return `<rect x="${x+4+i*(w-8)/12}" y="${y+h*(1-v)}" width="${(w-8)/12-1.5}" height="${h*v}" fill="${ink}"/>`; }).join("");
    case "pan": return `<g fill="${ink}"><path d="M${x+4} ${y+h/2} l10 -7 v4 h${w*.3} v6 h${-w*.3} v4z"/><path d="M${x+w-4} ${y+h/2} l-10 -7 v4 h${-w*.3} v6 h${w*.3} v4z"/></g><text x="${x+10}" y="${y+h*.22}" font-size="7" font-weight="900" font-family="${FONT_SANS}" fill="${ink}">L</text><text x="${x+w-14}" y="${y+h*.22}" font-size="7" font-weight="900" font-family="${FONT_SANS}" fill="${ink}">R</text>`;
    case "room": { const a=x+w*.3,b=x+w*.7,t=y+h*.25,u=y+h*.75; return `<g fill="none" stroke="${ink}" stroke-width="1.2"><rect x="${x+4}" y="${y+2}" width="${w-8}" height="${h-4}"/><rect x="${a}" y="${t}" width="${b-a}" height="${u-t}"/><path d="M${x+4} ${y+2} L${a} ${t} M${x+w-4} ${y+2} L${b} ${t} M${x+4} ${y+h-2} L${a} ${u} M${x+w-4} ${y+h-2} L${b} ${u}"/></g>`; }
    case "arches": return [0,1,2,3,4].map(i=>{ const cx=x+w*(.1+i*.2), r=w*.09; return `<path d="M${cx-r} ${y+h} V${y+h*.45} A${r} ${r} 0 0 1 ${cx+r} ${y+h*.45} V${y+h}" fill="none" stroke="${ink}" stroke-width="1.2"/>`; }).join("")+`<path d="M${x} ${y+h*.12} H${x+w}" stroke="${ink}" stroke-width="1.6"/>`;
    case "gate": return [...Array(7)].map((_,i)=>`<rect x="${x+w*(.08+i*.13)}" y="${y+2}" width="3" height="${h-4}" rx="1.5" fill="${ink}" opacity=".85"/>`).join("")+`<rect x="${x+2}" y="${y+h*.45}" width="${w-4}" height="3" fill="${ink}"/>`;
    case "loop": return `<path d="M${x+w*.2} ${y+h*.3} H${x+w*.75} A${h*.2} ${h*.2} 0 0 1 ${x+w*.75} ${y+h*.7} H${x+w*.25} A${h*.2} ${h*.2} 0 0 1 ${x+w*.25} ${y+h*.3}" fill="none" stroke="${ink}" stroke-width="1.6"/><path d="M${x+w*.55} ${y+h*.3} l-7 -5 v10z M${x+w*.45} ${y+h*.7} l7 -5 v10z" fill="${ink}"/>`;
    case "reels": return [x+w*.3,x+w*.7].map(cx=>`<g transform="translate(${cx} ${y+h/2})"><circle r="${h*.42}" fill="#1b1714" stroke="${ink}" stroke-opacity=".4"/><g class="spin"><circle r="${h*.3}" fill="#3a2e24"/>${[0,120,240].map(a=>`<rect x="-2" y="${-h*.28}" width="4" height="${h*.2}" fill="#8a7a66" transform="rotate(${a})"/>`).join("")}</g><circle r="${h*.08}" fill="url(#chromeR)"/></g>`).join("")+`<path d="M${x+w*.3} ${y+h*.92} H${x+w*.7}" stroke="#2a221c" stroke-width="2.4"/>`;
    case "spring": { let p=`M${x+8} ${y+h/2}`; for (let i=0;i<=28;i++){ const xx=x+8+i*(w-16)/28; p+=` L${xx.toFixed(1)} ${(y+h/2+(i%2?-1:1)*h*.28).toFixed(1)}`; } return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="rgba(0,0,0,.35)"/><path d="${p}" fill="none" stroke="url(#chrome)" stroke-width="2"/>`; }
    case "plate": return `<rect x="${x+4}" y="${y+2}" width="${w-8}" height="${h-4}" fill="url(#chrome)" stroke="#555"/>${[0,1,2,3].map(i=>`<circle cx="${x+10+(i%2)*(w-20)}" cy="${y+8+Math.floor(i/2)*(h-16)}" r="2" fill="#333"/>`).join("")}<path d="M${x+w*.2} ${y+h*.5}q${w*.15} -${h*.3} ${w*.3} 0t${w*.3} 0" fill="none" stroke="#666" stroke-width=".8"/>`;
    case "rotor": return `<rect x="${x+w*.3}" y="${y}" width="${w*.4}" height="${h}" rx="4" fill="url(#wood)" stroke="#2a1a0c"/>${[0,1,2,3,4].map(i=>`<rect x="${x+w*.34}" y="${y+5+i*(h-10)/5}" width="${w*.32}" height="${(h-10)/5-2}" fill="#1a120a"/>`).join("")}<path class="horn" d="M${x+w*.5} ${y+h*.15} l${w*.18} -${h*.08} v${h*.16}z M${x+w*.5} ${y+h*.15} l-${w*.18} -${h*.08} v${h*.16}z" fill="url(#chrome)"/>`;
    case "meter": return `<rect x="${x+w*.3}" y="${y}" width="${w*.4}" height="${h}" rx="3" fill="#f3ecd8" stroke="#555"/><path d="M${x+w*.36} ${y+h*.75} A${w*.16} ${w*.16} 0 0 1 ${x+w*.64} ${y+h*.75}" fill="none" stroke="#333" stroke-width=".8"/><line x1="${x+w*.5}" y1="${y+h*.88}" x2="${x+w*.42}" y2="${y+h*.3}" stroke="#b3261e" stroke-width="1.2"/><text x="${x+w*.5}" y="${y+h*.95}" text-anchor="middle" font-size="5" font-family="${FONT_SANS}" fill="#333">GR</text>`;
    case "lamp": return `<circle cx="${x+w/2}" cy="${y+h/2}" r="${h*.42}" fill="#2a2216" stroke="url(#chrome)" stroke-width="2"/><circle class="pulse" cx="${x+w/2}" cy="${y+h/2}" r="${h*.25}" fill="#ffcf6a" style="filter:drop-shadow(0 0 6px #ffb02e)"/>`;
    case "stripes": return [0,1,2].map(i=>`<rect x="${x}" y="${y+h*.2+i*h*.22}" width="${w}" height="${h*.1}" fill="${ink}" opacity="${.8-i*.2}"/>`).join("");
    case "stars": return [[.2,.3,4],[.5,.6,6],[.8,.35,3.5],[.35,.75,3],[.68,.18,2.5]].map(([a,b,r])=>`<path d="M0 ${-r} L${r*.25} ${-r*.25} L${r} 0 L${r*.25} ${r*.25} L0 ${r} L${-r*.25} ${r*.25} L${-r} 0 L${-r*.25} ${-r*.25}Z" fill="${ink}" class="twinkle" style="animation-delay:${(a*2.3).toFixed(2)}s" transform="translate(${x+w*a} ${y+h*b})"/>`).join("");
    case "sun": return `<g transform="translate(${x+w/2} ${y+h/2})">${[...Array(12)].map((_,i)=>`<line x1="0" y1="${-h*.28}" x2="0" y2="${-h*.46}" stroke="${ink}" stroke-width="1.4" transform="rotate(${i*30})"/>`).join("")}<circle r="${h*.22}" fill="${ink}"/></g>`;
  }
  return "";
}
function nameText(x,y,name,ink,size,script,ls,P){
  P=P||{}; const sc=script||P.font==="script", serif=P.font==="serif";
  const f=sc?FONT_SCRIPT:serif?FONT_SERIF:FONT_BLOCK, fs=sc?size*1.3:serif?size*1.08:size;
  const fill=P.fx==="gold"?"url(#gold)":P.fx==="silver"?"url(#chrome)":ink;
  const base=`text-anchor="middle" font-family="${f}" ${sc?'font-style="italic"':""} font-weight="900" font-size="${fs}" letter-spacing="${ls??(sc?0:serif?1.5:1)}"`;
  let out="";
  if (P.fx==="shadow"||(P.scene&&P.fx!=="plain")) out+=`<text x="${x+.9}" y="${y+1.2}" ${base} fill="#000" opacity=".55">${escX(name)}</text>`;
  if (P.fx==="shadowL") out+=`<text x="${x+.8}" y="${y+1}" ${base} fill="#fff" opacity=".35">${escX(name)}</text>`;
  const st=(P.fx==="gold"||P.fx==="silver")?` stroke="#2a1a00" stroke-width=".45" paint-order="stroke"`:"";
  return out+`<text x="${x}" y="${y}" ${base} fill="${fill}"${st}>${escX(name)}</text>`;
}
let sceneN=0;
function rayFan(cx,cy,r0,r1,n,a0,a1,col,op){ return [...Array(n)].map((_,i)=>{ const a=(a0+(a1-a0)*i/(n-1))*Math.PI/180; return `<line x1="${(cx+Math.cos(a)*r0).toFixed(1)}" y1="${(cy+Math.sin(a)*r0).toFixed(1)}" x2="${(cx+Math.cos(a)*r1).toFixed(1)}" y2="${(cy+Math.sin(a)*r1).toFixed(1)}" stroke="${col}" stroke-width="1.6" stroke-linecap="round" opacity="${op}"/>`; }).join(""); }
function ridge(x,y,w,h,pts,col,op){ return `<path d="M${x} ${y+h} ${pts.map(([a,b])=>`L${(x+w*a).toFixed(1)} ${(y+h*b).toFixed(1)}`).join(" ")} L${x+w} ${y+h} Z" fill="${col}"${op?` opacity="${op}"`:""}/>`; }
function sky(id,stops){ return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`; }
function pedalScene(kind,x,y,w,h,rx){
  const id="sc"+(++sceneN), g=id+"g"; const r=rx||0; let d=`<clipPath id="${id}"><path d="M${x} ${y} H${x+w} V${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} H${x+r} Q${x} ${y+h} ${x} ${y+h-r}Z"/></clipPath>`, b="";
  const cx=x+w/2;
  switch(kind){
    case "sunrise":
      d+=sky(g,[[0,"#fdf1c2"],[.55,"#f9b65a"],[1,"#e2652f"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=`<g class="spin slow" style="transform-origin:${x+w*.66}px ${y+h*.62}px">${rayFan(x+w*.66,y+h*.62,h*.27,h*.5,13,180,360,"#fff3b8",.75)}</g>`;
      b+=`<circle cx="${x+w*.66}" cy="${y+h*.62}" r="${h*.22}" fill="#ffd23f"/><circle cx="${x+w*.66}" cy="${y+h*.62}" r="${h*.22}" fill="none" stroke="#fff3b8" stroke-width="1.2" opacity=".8"/>`;
      b+=ridge(x,y,w,h,[[0,.72],[.2,.58],[.42,.68],[.62,.6],[.85,.72],[1,.66]],"#7a4a26",.75);
      b+=ridge(x,y,w,h,[[0,.86],[.18,.7],[.36,.66],[.5,.74],[.75,.8],[1,.74]],"#1a120c");
      b+=`<path d="M${x+w*.14} ${y+h*.42} q3 -3 6 0 q3 -3 6 0 M${x+w*.28} ${y+h*.34} q2 -2 4 0 q2 -2 4 0" fill="none" stroke="#3a2412" stroke-width="1.1"/>`;
      break;
    case "desert":
      d+=sky(g,[[0,"#3d0f2a"],[.45,"#c2361f"],[.68,"#ffb347"],[.68,"#7a2a14"],[1,"#4a160a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=`<circle cx="${cx}" cy="${y+h*.6}" r="${h*.2}" fill="#ffd27a"/>`+[0,1,2].map(i=>`<rect x="${cx-h*.22}" y="${y+h*(.56+i*.04)}" width="${h*.44}" height="${1+i*.6}" fill="#e2652f"/>`).join("");
      b+=ridge(x,y,w,h*.68,[[0,.72],[.06,.55],[.2,.55],[.24,.82],[.7,.84],[.74,.6],[.84,.48],[.94,.48],[.98,.7],[1,.75]],"#2a0a06");
      b+=`<path d="M${cx-3} ${y+h*.68} L${cx-w*.32} ${y+h} H${cx+w*.32} L${cx+3} ${y+h*.68}Z" fill="#2a1410"/><path d="M${cx} ${y+h*.7} V${y+h}" stroke="#ffd27a" stroke-width="1.3" stroke-dasharray="3 3"/>`;
      b+=`<path d="M${x+w*.12} ${y+h*.98} v-14 m0 6 h-4 v-5 m4 3 h4 v-6" fill="none" stroke="#1a0604" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case "jet":
      d+=sky(g,[[0,"#2a1858"],[.6,"#8a4ab0"],[1,"#f3a2c4"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[0,1,2].map(i=>`<path d="M${x-4} ${y+h*(.92-i*.06)} C${x+w*.3} ${y+h*(.9-i*.05)} ${x+w*.55} ${y+h*(.55-i*.04)} ${x+w*.72} ${y+h*(.3+i*.02)}" fill="none" stroke="#fff" stroke-width="${2.6-i*.7}" opacity="${.7-i*.18}" stroke-linecap="round"/>`).join("");
      b+=`<g transform="translate(${x+w*.76} ${y+h*.27}) rotate(-38)"><path d="M-8 0 L8 -1 L10 0 L8 1Z M-1 0 L-5 -7 H-3 L3 0 L-3 7 H-5Z M-7 0 L-9 -3 H-8 L-6 0Z" fill="#14092a"/></g>`;
      b+=`<ellipse cx="${x+w*.22}" cy="${y+h*.3}" rx="${w*.16}" ry="4" fill="#fff" opacity=".22"/><ellipse cx="${x+w*.84}" cy="${y+h*.72}" rx="${w*.18}" ry="5" fill="#fff" opacity=".18"/>`;
      break;
    case "ocean":
      d+=sky(g,[[0,"#9ff0f7"],[.35,"#2aa3c4"],[1,"#063049"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[[.2,.1],[.45,.16],[.7,.12]].map(([a,s])=>`<path d="M${x+w*a} ${y} l${w*s} 0 l${w*s*1.6} ${h} l${-w*s*2.2} 0z" fill="#fff" opacity=".1"/>`).join("");
      b+=[.18,.35,.82].map((a,i)=>`<path d="M${x+w*a} ${y+h} q${-5} ${-h*.2} 0 ${-h*.38} q5 ${-h*.16} 0 ${-h*.3}" fill="none" stroke="#0b3a2a" stroke-width="3" stroke-linecap="round" opacity=".9"/>`).join("");
      b+=[[.55,.75,.08],[.62,.55,.055],[.5,.38,.04],[.7,.3,.03],[.4,.62,.05]].map(([a,c,r],i)=>`<circle class="float" style="animation-delay:${i*.4}s" cx="${x+w*a}" cy="${y+h*c}" r="${h*r}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width=".8"/>`).join("");
      b+=`<path d="M${x+w*.72} ${y+h*.62} q6 -5 12 0 q-6 5 -12 0z m12 0 l5 -4 v8z" fill="#ffb347"/>`;
      break;
    case "canyon":
      d+=sky(g,[[0,"#fbeec0"],[1,"#b8d79a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[0,1,2,3].map(i=>`<path class="echo" style="animation-delay:${i*.25}s" d="M${x+w*.22+i*9} ${y+h*.42} a${8+i*7} ${8+i*7} 0 0 1 0 ${16+i*14}" fill="none" stroke="#fff" stroke-width="1.6" opacity="${.9-i*.2}"/>`).join("");
      b+=ridge(x,y,w,h,[[0,.5],[.15,.28],[.3,.52],[.5,.35],[.66,.55],[.82,.3],[1,.48]],"#7aa86a");
      b+=ridge(x,y,w,h,[[0,.7],[.22,.5],[.4,.68],[.6,.52],[.8,.7],[1,.6]],"#3c7a3a");
      b+=ridge(x,y,w,h,[[0,.86],[.3,.72],[.55,.85],[.8,.74],[1,.84]],"#16351a");
      b+=`<circle cx="${x+w*.8}" cy="${y+h*.16}" r="${h*.08}" fill="#fffbe6"/>`;
      break;
    case "surf":
      d+=sky(g,[[0,"#ffe08a"],[.5,"#f2793a"],[.5,"#1f6f8f"],[1,"#0d3a52"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=`<circle cx="${cx}" cy="${y+h*.5}" r="${h*.3}" fill="#ffcf3a"/>`+[0,1,2,3].map(i=>`<rect x="${cx-h*.32}" y="${y+h*(.3+i*.05)}" width="${h*.64}" height="${.8+i*.5}" fill="#f2793a"/>`).join("");
      b+=`<rect x="${x}" y="${y+h*.5}" width="${w}" height="${h*.5}" fill="url(#${g})"/>`;
      b+=[0,1,2].map(i=>{ let p=`M${x} ${y+h*(.62+i*.13)}`; for (let k=0;k<8;k++) p+=` q${w/16} ${-6+i} ${w/8} 0`; return `<path d="${p}" fill="none" stroke="#e8f6ff" stroke-width="${1.6-i*.3}" opacity="${.85-i*.2}"/>`; }).join("");
      b+=`<path d="M${x+w*.08} ${y+h} C${x+w*.05} ${y+h*.7} ${x+w*.3} ${y+h*.52} ${x+w*.42} ${y+h*.64} C${x+w*.32} ${y+h*.62} ${x+w*.28} ${y+h*.78} ${x+w*.36} ${y+h*.82}" fill="#0b2b3c" opacity=".85"/>`;
      break;
    case "psyche":
      d+=`<radialGradient id="${g}" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#ffcf6a"/><stop offset=".25" stop-color="#e2452b"/><stop offset=".5" stop-color="#6a1f8a"/><stop offset=".75" stop-color="#1f6f8f"/><stop offset="1" stop-color="#0b0b14"/></radialGradient>`;
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=`<g class="spin slow" style="transform-origin:${cx}px ${y+h/2}px">`+[...Array(10)].map((_,i)=>`<path d="M${cx} ${y+h/2} q${w*.2} ${-h*.1} ${w*.28} ${h*.35}" fill="none" stroke="${["#ffcf6a","#ff7a3a","#c84ad0","#4ad0c8"][i%4]}" stroke-width="2" opacity=".7" transform="rotate(${i*36} ${cx} ${y+h/2})"/>`).join("")+`</g>`;
      b+=`<circle class="pulse" cx="${cx}" cy="${y+h/2}" r="${h*.18}" fill="#ffe7a0" style="filter:drop-shadow(0 0 6px #ffb02e)"/>`;
      break;
    case "clouds":
      d+=sky(g,[[0,"#5f93c9"],[.6,"#a9cbe6"],[1,"#fbe3c4"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[[.22,.62,.20,.55],[.80,.40,.17,.7],[.52,.52,.30,1]].map(([a,c,s,o])=>{ const X=x+w*a,Y=y+h*c,r=w*s*.42; return `<g fill="#fff" opacity="${o}"><circle cx="${(X-r).toFixed(1)}" cy="${Y.toFixed(1)}" r="${(r*.62).toFixed(1)}"/><circle cx="${(X-r*.2).toFixed(1)}" cy="${(Y-r*.45).toFixed(1)}" r="${(r*.82).toFixed(1)}"/><circle cx="${(X+r*.75).toFixed(1)}" cy="${(Y-r*.12).toFixed(1)}" r="${(r*.68).toFixed(1)}"/><rect x="${(X-r*1.6).toFixed(1)}" y="${(Y-r*.05).toFixed(1)}" width="${(r*3.05).toFixed(1)}" height="${(r*.67).toFixed(1)}" rx="${(r*.33).toFixed(1)}"/></g>`; }).join("");
      break;
    case "aurora":
      d+=sky(g,[[0,"#070b24"],[1,"#1f2d6e"]])+sky(g+"a",[[0,"#5dffb6",],[1,"#5dffb6"]]).replace(`<stop offset="1" stop-color="#5dffb6"/>`,`<stop offset="1" stop-color="#5dffb6" stop-opacity="0"/>`);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[0,1,2].map(i=>`<path d="M${x-4} ${y+h*(.18+i*.08)} C${x+w*.25} ${y+h*(.05+i*.1)} ${x+w*.5} ${y+h*(.4+i*.05)} ${x+w+4} ${y+h*(.12+i*.09)} L${x+w+4} ${y+h*(.6+i*.06)} C${x+w*.5} ${y+h*(.85)} ${x+w*.25} ${y+h*.5} ${x-4} ${y+h*(.66+i*.05)}Z" fill="url(#${g}a)" opacity="${.42-i*.1}"/>`).join("");
      b+=[[.12,.12,2.4],[.3,.3,1.6],[.55,.1,3],[.8,.22,2],[.9,.5,1.4],[.42,.5,1.2],[.68,.42,2.2]].map(([a,c,r],i)=>`<path d="M0 ${-r} L${r*.25} ${-r*.25} L${r} 0 L${r*.25} ${r*.25} L0 ${r} L${-r*.25} ${r*.25} L${-r} 0 L${-r*.25} ${-r*.25}Z" fill="#fff" class="twinkle" style="animation-delay:${(i*.37).toFixed(2)}s" transform="translate(${x+w*a} ${y+h*c})"/>`).join("");
      b+=ridge(x,y,w,h,[[0,.8],[.18,.62],[.3,.74],[.52,.56],[.7,.76],[.86,.64],[1,.78]],"#04061a");
      break;
    case "cathedral":
      d+=sky(g,[[0,"#1a2058"],[.6,"#6a4a9a"],[1,"#f0a86a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      { const t=y+h*.12, base=y+h; b+=`<path d="M${cx-w*.42} ${base} V${y+h*.55} L${cx-w*.36} ${y+h*.3} L${cx-w*.3} ${y+h*.55} V${y+h*.5} H${cx-w*.18} V${y+h*.42} L${cx} ${t} L${cx+w*.18} ${y+h*.42} V${y+h*.5} H${cx+w*.3} V${y+h*.55} L${cx+w*.36} ${y+h*.3} L${cx+w*.42} ${y+h*.55} V${base}Z" fill="#0b0b1a"/>`;
        b+=`<circle cx="${cx}" cy="${y+h*.58}" r="${h*.13}" fill="#ffcf6a" style="filter:drop-shadow(0 0 4px #ffb02e)"/>`+[...Array(8)].map((_,i)=>`<line x1="${cx}" y1="${y+h*.58}" x2="${cx}" y2="${y+h*.58-h*.13}" stroke="#0b0b1a" stroke-width="1.1" transform="rotate(${i*45} ${cx} ${y+h*.58})"/>`).join("")+`<circle cx="${cx}" cy="${y+h*.58}" r="${h*.04}" fill="#0b0b1a"/>`;
        b+=[-1,1].map(sg=>`<rect x="${cx+sg*w*.24-2}" y="${y+h*.66}" width="4" height="${h*.16}" rx="2" fill="#ffcf6a" opacity=".85"/>`).join(""); }
      b+=`<circle cx="${x+w*.82}" cy="${y+h*.18}" r="${h*.07}" fill="#fff6d8"/>`;
      break;
    case "lounge":
      d+=sky(g,[[0,"#2a1838"],[1,"#5a2a4a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=`<path d="M${x+w*.15} ${y} V${y+h*.3}" stroke="#d9c08a" stroke-width=".8"/><path d="M${x+w*.08} ${y+h*.42} L${x+w*.15} ${y+h*.3} L${x+w*.22} ${y+h*.42}Z" fill="#f3d77a"/><ellipse class="pulse" cx="${x+w*.15}" cy="${y+h*.46}" rx="${w*.1}" ry="${h*.06}" fill="#ffcf6a" opacity=".5"/>`;
      b+=`<path d="M${x+w*.45} ${y+h*.98} v-${h*.3} q0 -${h*.12} ${w*.12} -${h*.12} h${w*.22} q${w*.12} 0 ${w*.12} ${h*.12} v${h*.3}" fill="#8a2a3a" stroke="#1a0a12"/><rect x="${x+w*.42}" y="${y+h*.72}" width="${w*.52}" height="${h*.14}" rx="4" fill="#a8364a"/>`;
      b+=`<rect x="${x}" y="${y+h*.88}" width="${w}" height="${h*.12}" fill="#1a0a12"/>`;
      b+=`<path d="M${x+w*.25} ${y+h*.86} l4 -${h*.22} m-4 ${h*.22} l-4 -${h*.22}" stroke="#d9c08a" stroke-width="1"/>`;
      break;
    case "bluesnight":
      d+=sky(g,[[0,"#0a1c4a"],[1,"#1d4fae"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=`<circle cx="${x+w*.8}" cy="${y+h*.46}" r="${h*.14}" fill="#f5e6a8"/><circle cx="${x+w*.84}" cy="${y+h*.42}" r="${h*.13}" fill="#163a80"/>`;
      b+=[[.1,.08,.6],[.18,.06,.85],[.26,.1,.7],[.36,.05,.9],[.46,.09,.65],[.56,.06,.8],[.66,.08,.6]].map(([a,ww,hh])=>`<rect x="${x+w*a}" y="${y+h*(1-hh*.55)}" width="${w*ww}" height="${h*hh*.55}" fill="#06112e"/>`).join("");
      b+=[[.13,.7],[.2,.62],[.29,.74],[.38,.6],[.49,.72],[.58,.66]].map(([a,c])=>`<rect x="${x+w*a}" y="${y+h*c}" width="2" height="2" fill="#f5d76e" opacity=".9"/>`).join("");
      break;
    case "fuji":
      d+=sky(g,[[0,"#fbe9df"],[1,"#f1bfa6"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><circle cx="${cx}" cy="${y+h*.42}" r="${h*.2}" fill="#c8102e"/>`;
      b+=`<path d="M${x+w*.02} ${y+h*.92} L${x+w*.4} ${y+h*.5} H${x+w*.6} L${x+w*.98} ${y+h*.92}Z" fill="#3a3f5a"/><path d="M${x+w*.4} ${y+h*.5} H${x+w*.6} L${x+w*.68} ${y+h*.6} l-5 3 l-5 -4 l-5 4 l-5 -4 l-5 4 l-5 -3Z" fill="#fff"/>`;
      b+=`<rect x="${x}" y="${y+h*.78}" width="${w}" height="${h*.08}" fill="#fff" opacity=".45"/><rect x="${x}" y="${y+h*.9}" width="${w}" height="${h*.1}" fill="#2a2234"/>`;
      b+=`<path d="M${x-2} ${y+h*.3} Q${x+w*.2} ${y+h*.34} ${x+w*.3} ${y+h*.5}" stroke="#4a2a1a" stroke-width="2" fill="none"/>`+[[.08,.28],[.16,.36],[.24,.4],[.12,.4],[.28,.5],[.2,.3]].map(([a,c])=>`<circle cx="${x+w*a}" cy="${y+h*c}" r="2.6" fill="#ff9ec4"/>`).join("");
      break;
    case "storm":
      d+=sky(g,[[0,"#141a26"],[1,"#3a4560"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[...Array(14)].map((_,i)=>`<line x1="${x+i*w/12}" y1="${y+h*.3}" x2="${x+i*w/12-8}" y2="${y+h}" stroke="#a9c4e8" stroke-width=".7" opacity=".35"/>`).join("");
      b+=`<path class="pulse" d="M${x+w*.58} ${y+h*.22} L${x+w*.42} ${y+h*.58} H${x+w*.54} L${x+w*.4} ${y+h*.95} L${x+w*.7} ${y+h*.48} H${x+w*.57} L${x+w*.68} ${y+h*.22}Z" fill="#ffe14a" style="filter:drop-shadow(0 0 5px #ffd000)"/>`;
      b+=[[.2,.2,.3],[.5,.14,.34],[.82,.22,.3],[.35,.28,.25],[.68,.3,.25]].map(([a,c,r])=>`<ellipse cx="${x+w*a}" cy="${y+h*c}" rx="${w*r}" ry="${h*.14}" fill="#5a6478"/>`).join("");
      break;
    case "decocity":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0d0d0f"/>`+rayFan(cx,y+h,h*.15,h*1.1,15,190,350,"#d7b55a",.28);
      b+=`<circle cx="${cx}" cy="${y+h}" r="${h*.2}" fill="none" stroke="#d7b55a" stroke-width="1.4"/>`;
      b+=[[.06,.5,.14],[.22,.32,.12],[.36,.45,.1],[.47,.2,.08],[.56,.42,.12],[.7,.28,.12],[.84,.52,.12]].map(([a,t,ww])=>{ const X=x+w*a, W2=w*ww, T=y+h*t; return `<path d="M${X} ${y+h} V${T+8} H${X+W2*.15} V${T+4} H${X+W2*.3} V${T} H${X+W2*.7} V${T+4} H${X+W2*.85} V${T+8} H${X+W2} V${y+h}Z" fill="#141416" stroke="#d7b55a" stroke-width=".7"/><line x1="${X+W2/2}" y1="${T}" x2="${X+W2/2}" y2="${T-6}" stroke="#d7b55a" stroke-width=".8"/>`; }).join("");
      break;
    case "horror":
      d+=sky(g,[[0,"#08190f"],[1,"#2f8a4f"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><circle cx="${x+w*.66}" cy="${y+h*.42}" r="${h*.22}" fill="#f6f1dc" style="filter:drop-shadow(0 0 6px #e8f5c8)"/>`;
      b+=`<path d="M${x+w*.08} ${y+h} C${x+w*.12} ${y+h*.75} ${x+w*.1} ${y+h*.6} ${x+w*.16} ${y+h*.45} L${x+w*.06} ${y+h*.36} M${x+w*.15} ${y+h*.5} L${x+w*.32} ${y+h*.38} L${x+w*.4} ${y+h*.42} M${x+w*.26} ${y+h*.42} L${x+w*.3} ${y+h*.3} M${x+w*.14} ${y+h*.46} L${x+w*.18} ${y+h*.32}" stroke="#050a06" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      b+=[[.55,.28,1],[.78,.22,.8],[.46,.4,.7]].map(([a,c,k])=>`<path transform="translate(${x+w*a} ${y+h*c}) scale(${k})" d="M0 0 q-4 -4 -9 -2 q3 1 3 4 q2 -2 6 -2 q4 0 6 2 q0 -3 3 -4 q-5 -2 -9 2z" fill="#050a06"/>`).join("");
      b+=ridge(x,y,w,h,[[0,.86],[.3,.8],[.6,.88],[1,.8]],"#050a06");
      break;
    case "gauge":
      d+=sky(g,[[0,"#2a0806"],[1,"#7a1a12"]]);
      { const gx=cx, gy=y+h*.62, r=h*.3; b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><rect x="${x}" y="${gy-4}" width="${w}" height="8" fill="url(#chrome)" opacity=".75"/>`;
        b+=`<circle cx="${gx}" cy="${gy}" r="${r+3}" fill="url(#chrome)"/><circle cx="${gx}" cy="${gy}" r="${r}" fill="#f6efd9"/>`;
        b+=[...Array(11)].map((_,i)=>`<line x1="${gx}" y1="${gy-r+2}" x2="${gx}" y2="${gy-r+(i%5?5:8)}" stroke="#333" stroke-width=".8" transform="rotate(${-120+i*24} ${gx} ${gy})"/>`).join("");
        b+=`<path d="M${gx+Math.sin(1.2)*r*.8} ${gy-Math.cos(1.2)*r*.8} A${r*.8} ${r*.8} 0 0 1 ${gx+Math.sin(2.09)*r*.8} ${gy-Math.cos(2.09)*r*.8}" stroke="#c4281f" stroke-width="3" fill="none"/><line x1="${gx}" y1="${gy}" x2="${gx+r*.7}" y2="${gy-r*.35}" stroke="#c4281f" stroke-width="1.6"/><circle cx="${gx}" cy="${gy}" r="2.4" fill="#222"/>`;
        b+=[[.15,.3,8],[.25,.2,6],[.85,.35,7]].map(([a,c,r2])=>`<circle class="float" cx="${x+w*a}" cy="${y+h*c}" r="${r2}" fill="#fff" opacity=".25"/>`).join(""); }
      break;
    case "zen":
      d+=sky(g,[[0,"#eef1ee"],[.55,"#d7e0dc"],[.55,"#a8bdc4"],[1,"#6f8f9a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[1,2,3].map(i=>`<ellipse cx="${cx}" cy="${y+h*.82}" rx="${w*.12*i+w*.1}" ry="${h*.04*i+2}" fill="none" stroke="#fff" opacity="${.7-i*.15}"/>`).join("");
      b+=[[.82,.2,.13,"#6c6f73"],[.72,.12,.1,"#8a8d91"],[.63,.09,.07,"#5a5d61"],[.55,.06,.05,"#9a9ea2"]].map(([c,rx,ry,col])=>`<ellipse cx="${cx}" cy="${y+h*c}" rx="${w*rx}" ry="${h*ry}" fill="${col}"/>`).join("");
      b+=[.86,.93].map(a=>`<rect x="${x+w*a}" y="${y}" width="3" height="${h}" fill="#5c7a3a"/>`+[.2,.45,.7].map(c=>`<rect x="${x+w*a-.5}" y="${y+h*c}" width="4" height="1.4" fill="#3a5226"/>`).join("")).join("");
      break;
    case "console":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#141920"/>`;
      b+=[...Array(16)].map((_,i)=>{ const X=x+8+i*(w-16)/15, f=[.6,.3,.5,.7,.4,.2,.55,.35,.65,.3,.45,.6,.25,.5,.7,.4][i]; return `<line x1="${X}" y1="${y+8}" x2="${X}" y2="${y+h-6}" stroke="#000" stroke-width="2.4"/><rect x="${X-3.5}" y="${y+8+f*(h-18)}" width="7" height="5" rx="1" fill="#d9dde2"/>`+[0,1,2,3].map(k=>`<circle cx="${X+5}" cy="${y+h-8-k*3.4}" r="1" fill="${k>2?"#ff4a3a":k>1?"#ffd23f":"#4dff8a"}" opacity="${k<(i%4)+1?1:.2}"/>`).join(""); }).join("");
      break;
    case "pond":
      d+=sky(g,[[0,"#4a2a6a"],[.5,"#e88a5a"],[.5,"#3a2a5a"],[1,"#1a1030"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><circle cx="${x+w*.3}" cy="${y+h*.5}" r="${h*.14}" fill="#ffcf7a"/><rect x="${x}" y="${y+h*.5}" width="${w}" height="${h*.5}" fill="url(#${g})"/>`;
      b+=`<path d="M${x+w*.5} ${y+h*.66} q-2 -8 6 -9 q6 0 6 5 l6 1 l-6 2 q8 4 4 8 h-14 q-6 -2 -6 -6z" fill="#120a1e"/>`;
      b+=[1,2].map(i=>`<ellipse cx="${x+w*.58}" cy="${y+h*.72}" rx="${10+i*8}" ry="${2+i}" fill="none" stroke="#c9a6ff" opacity="${.6-i*.2}"/>`).join("");
      b+=[.06,.12,.88,.94].map((a,i)=>`<path d="M${x+w*a} ${y+h} V${y+h*(.4+i%2*.1)}" stroke="#120a1e" stroke-width="1.6"/><rect x="${x+w*a-2}" y="${y+h*(.4+i%2*.1)}" width="4" height="10" rx="2" fill="#3a2010"/>`).join("");
      break;
    case "wires":
      d+=sky(g,[[0,"#0f5a66"],[.5,"#3aa6b0"],[1,"#c4f0f2"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><rect x="${x+w*.08}" y="${y+h*.2}" width="4" height="${h}" fill="#2a2a2a"/><rect x="${x+w*.02}" y="${y+h*.3}" width="${w*.2}" height="3" fill="#2a2a2a"/>`;
      b+=[0,1,2].map(i=>`<path d="M${x+w*.1} ${y+h*(.32+i*.13)} Q${x+w*.55} ${y+h*(.48+i*.13)} ${x+w+4} ${y+h*(.36+i*.13)}" stroke="#1a1a1a" stroke-width=".8" fill="none"/>`).join("");
      b+=[[.3,.4,0],[.42,.43,0],[.56,.57,1],[.68,.55,1],[.5,.69,2],[.8,.64,2]].map(([a,c])=>`<g transform="translate(${x+w*a} ${y+h*c-4})"><ellipse rx="3.6" ry="3" fill="#1a1a1a"/><circle cx="2.6" cy="-2.6" r="1.8" fill="#1a1a1a"/><path d="M-3 1 l-3 4" stroke="#1a1a1a" stroke-width="1.2"/></g>`).join("");
      break;
    case "retro70":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f3e4c4"/>`;
      b+=["#c2602a","#e09a3a","#d9b84a","#3a8a8a","#6a3a1a"].map((c,i)=>`<path d="M${x-10} ${y+h} C${x+w*.2} ${y+h*(.1+i*.1)} ${x+w*.6} ${y+h*(.05+i*.1)} ${x+w+10} ${y+h*(.7+i*.04)}" stroke="${c}" stroke-width="5" fill="none"/>`).join("");
      b+=`<circle cx="${x+w*.84}" cy="${y+h*.3}" r="${h*.18}" fill="#e09a3a"/>`;
      break;
    case "mirror":
      d+=sky(g,[[0,"#2f6fb0"],[.55,"#bfe4ff"],[.55,"#4a8fc4"],[1,"#1f4f7a"]]);
      { const M=`<path d="M${x} ${y+h*.55} L${x+w*.18} ${y+h*.3} L${x+w*.32} ${y+h*.42} L${x+w*.52} ${y+h*.16} L${x+w*.72} ${y+h*.4} L${x+w*.86} ${y+h*.28} L${x+w} ${y+h*.45} V${y+h*.55}Z" fill="#2a4a6a"/>`;
        b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>${M}<g transform="translate(0 ${2*(y+h*.55)}) scale(1 -1)" opacity=".45">${M}</g>`;
        b+=[.62,.7,.8,.9].map(c=>`<line x1="${x+w*.15}" y1="${y+h*c}" x2="${x+w*.85}" y2="${y+h*c}" stroke="#fff" opacity=".35" stroke-dasharray="6 4"/>`).join(""); }
      break;
    case "organ":
      d+=sky(g,[[0,"#3a2412"],[1,"#1a0e06"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[...Array(17)].map((_,i)=>{ const k=Math.abs(i-8), ph=h*(.8-k*.06), X=x+w*.12+i*w*.045; return `<rect x="${X}" y="${y+h*.85-ph}" width="${w*.032}" height="${ph}" rx="3" fill="url(#gold)"/><rect x="${X+1}" y="${y+h*.85-ph*.25}" width="${w*.032-2}" height="2" fill="#3a2412"/>`; }).join("");
      b+=`<rect x="${x}" y="${y+h*.85}" width="${w}" height="${h*.15}" fill="#f3ecdc"/>`+[...Array(24)].map((_,i)=>[1,2,4,5,6].includes(i%7)?`<rect x="${x+i*w/24+w/48}" y="${y+h*.85}" width="${w/40}" height="${h*.09}" fill="#111"/>`:"").join("");
      break;
    case "piano":
      d+=sky(g,[[0,"#20242c"],[1,"#07080a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><path d="M${x+w*.2} ${y+h*.62} L${x+w*.2} ${y+h*.3} Q${x+w*.2} ${y+h*.12} ${x+w*.34} ${y+h*.12} L${x+w*.46} ${y+h*.12} Q${x+w*.56} ${y+h*.12} ${x+w*.6} ${y+h*.3} Q${x+w*.64} ${y+h*.46} ${x+w*.74} ${y+h*.48} Q${x+w*.8} ${y+h*.5} ${x+w*.8} ${y+h*.62} Z" fill="#0c0d10" stroke="url(#gold)" stroke-width="1.6"/>`;
      b+=[...Array(12)].map((_,i)=>{ const X=x+w*(.24+i*.044), k=i<6?.18:i<8?.18+(i-5)*.09:.4+(i-7)*.03; return `<line x1="${X}" y1="${y+h*k}" x2="${X}" y2="${y+h*.6}" stroke="url(#gold)" stroke-width=".8" opacity=".75"/>`; }).join("");
      b+=`<rect x="${x}" y="${y+h*.66}" width="${w}" height="${h*.34}" fill="#f7f2e6"/>`+[...Array(21)].map((_,i)=>`<line x1="${x+i*w/21}" y1="${y+h*.66}" x2="${x+i*w/21}" y2="${y+h}" stroke="#8d8676" stroke-width=".6"/>`+([1,2,4,5,6].includes(i%7)?`<rect x="${x+i*w/21-w*.014}" y="${y+h*.66}" width="${w*.028}" height="${h*.2}" fill="#101010"/>`:"")).join("");
      break;
    case "vinyl":
      d+=sky(g,[[0,"#5a85d6"],[1,"#1f3c7a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=`<g class="spin slow" style="transform-origin:${x+w*.58}px ${y+h*.6}px"><circle cx="${x+w*.58}" cy="${y+h*.6}" r="${h*.42}" fill="#111"/>${[.38,.33,.28,.23].map(r=>`<circle cx="${x+w*.58}" cy="${y+h*.6}" r="${h*r}" fill="none" stroke="#2c2c2c"/>`).join("")}<circle cx="${x+w*.58}" cy="${y+h*.6}" r="${h*.13}" fill="#c4281f"/><path d="M${x+w*.58} ${y+h*.6-h*.13} a${h*.13} ${h*.13} 0 0 1 ${h*.13} ${h*.13}" fill="#f5d76e"/><circle cx="${x+w*.58}" cy="${y+h*.6}" r="1.6" fill="#ddd"/></g>`;
      b+=`<path d="M${x+w*.95} ${y+h*.2} L${x+w*.88} ${y+h*.62} L${x+w*.78} ${y+h*.7}" stroke="url(#chrome)" stroke-width="2.4" fill="none"/><circle cx="${x+w*.95}" cy="${y+h*.2}" r="4" fill="url(#chromeR)"/>`;
      break;
    case "slack":                                      // struny sa povoľujú a klesajú
      d+=sky(g,[[0,"#e9a04a"],[.45,"#8a3f3a"],[1,"#1a1026"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`+[0,1,2,3,4,5].map(i=>`<path d="M${x-2} ${y+h*(.1+i*.11)} Q${cx} ${y+h*(.16+i*.2)} ${x+w+2} ${y+h*(.1+i*.11)}" fill="none" stroke="#f6e7c0" stroke-opacity="${.9-i*.07}" stroke-width="${1+i*.35}"/>`).join("");
      b+=`<g class="pulse"><path d="M${cx-5} ${y+h*.3} h10 v${h*.26} h9 L${cx} ${y+h*.84} L${cx-14} ${y+h*.56} h9Z" fill="#1a1026" stroke="#f6e7c0" stroke-width="1.6" stroke-linejoin="round"/></g>`;
      break;
    case "twinmoon":
      d+=sky(g,[[0,"#141c2a"],[.62,"#3a4a62"],[.62,"#1a2434"],[1,"#0a1018"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><circle cx="${x+w*.44}" cy="${y+h*.4}" r="${h*.17}" fill="#8fe0ff" opacity=".6"/><circle cx="${x+w*.54}" cy="${y+h*.38}" r="${h*.17}" fill="#ffe6a8" opacity=".85"/>`;
      b+=[.7,.77,.85,.92].map((c,i)=>`<line x1="${x+w*(.38+i*.02)}" y1="${y+h*c}" x2="${x+w*(.62-i*.02)}" y2="${y+h*c}" stroke="#ffe6a8" stroke-width="1.6" opacity="${.7-i*.15}"/><line x1="${x+w*(.32+i*.02)}" y1="${y+h*c+2}" x2="${x+w*(.5-i*.02)}" y2="${y+h*c+2}" stroke="#8fe0ff" stroke-width="1" opacity="${.5-i*.1}"/>`).join("");
      break;
    case "balloon":
      d+=sky(g,[[0,"#4aa3e0"],[1,"#c8ecff"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`+[[.2,.75,.22],[.8,.6,.2],[.5,.9,.3]].map(([a,c,r])=>`<ellipse cx="${x+w*a}" cy="${y+h*c}" rx="${w*r}" ry="${h*.07}" fill="#fff" opacity=".85"/>`).join("");
      { const bx=x+w*.62, by=y+h*.45, r=h*.2; b+=`<g class="float"><path d="M${bx-r} ${by} A${r} ${r} 0 1 1 ${bx+r} ${by} Q${bx+r*.6} ${by+r*.9} ${bx+r*.25} ${by+r*1.3} H${bx-r*.25} Q${bx-r*.6} ${by+r*.9} ${bx-r} ${by}Z" fill="#e2452b"/><path d="M${bx-r*.4} ${by-r*.9} Q${bx-r*.55} ${by+r*.4} ${bx-r*.25} ${by+r*1.3} M${bx+r*.4} ${by-r*.9} Q${bx+r*.55} ${by+r*.4} ${bx+r*.25} ${by+r*1.3}" stroke="#ffd23f" stroke-width="${r*.28}" fill="none"/><rect x="${bx-r*.22}" y="${by+r*1.5}" width="${r*.44}" height="${r*.3}" fill="#6a4426"/><path d="M${bx-r*.25} ${by+r*1.3} L${bx-r*.2} ${by+r*1.5} M${bx+r*.25} ${by+r*1.3} L${bx+r*.2} ${by+r*1.5}" stroke="#333" stroke-width=".6"/></g>`; }
      break;
    case "rain":
      d+=sky(g,[[0,"#2f3c48"],[1,"#0c141c"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[[.25,.55],[.7,.45],[.5,.8],[.85,.85],[.15,.85]].map(([a,c],j)=>[0,1,2].map(i=>`<ellipse class="echo" style="animation-delay:${(j*.3+i*.2).toFixed(2)}s" cx="${x+w*a}" cy="${y+h*c}" rx="${4+i*6}" ry="${1.5+i*2}" fill="none" stroke="#bcd6ea" stroke-width=".8" opacity="${.8-i*.25}"/>`).join("")).join("");
      b+=[...Array(10)].map((_,i)=>`<line x1="${x+w*(.05+i*.1)}" y1="${y+h*(.05+(i%3)*.08)}" x2="${x+w*(.05+i*.1)-2}" y2="${y+h*(.15+(i%3)*.08)}" stroke="#bcd6ea" opacity=".5"/>`).join("");
      break;
    case "saturn":
      d+=sky(g,[[0,"#14091f"],[1,"#3a1550"]])+`<radialGradient id="${g}p" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#c2501a"/></radialGradient>`;
      { const px=x+w*.55, py=y+h*.58, r=h*.2; b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`+[[.1,.4],[.2,.8],[.85,.35],[.9,.85],[.3,.6],[.75,.15]].map(([a,c])=>`<circle cx="${x+w*a}" cy="${y+h*c}" r="1" fill="#fff"/>`).join("");
        b+=`<g transform="rotate(-18 ${px} ${py})"><path d="M${px-r*1.9} ${py} A${r*1.9} ${r*.5} 0 0 1 ${px+r*1.9} ${py}" fill="none" stroke="#f3c98a" stroke-width="2.4"/><circle cx="${px}" cy="${py}" r="${r}" fill="url(#${g}p)"/><path d="M${px-r*1.9} ${py} A${r*1.9} ${r*.5} 0 0 0 ${px+r*1.9} ${py}" fill="none" stroke="#f3c98a" stroke-width="2.4"/></g>`; }
      break;
    case "moons":
      d+=sky(g,[[0,"#0b1f14"],[1,"#2c4a2a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`;
      b+=[-1,-.5,0,.5,1].map((ph,i)=>{ const X=x+w*(.14+i*.18), Y=y+h*(.42-Math.sin(i/4*Math.PI)*.12), r=w*.065; return `<circle cx="${X}" cy="${Y}" r="${r}" fill="#f6f8ee"/>`+(ph===0?"":`<circle cx="${X+ph*r*1.1}" cy="${Y}" r="${r}" fill="#132a1a"/>`); }).join("");
      b+=[...Array(9)].map((_,i)=>{ const X=x+i*w/8, H2=h*(.22+(i%3)*.08); return `<path d="M${X} ${y+h-H2} l${-w*.06} ${H2} h${w*.12}z" fill="#071209"/>`; }).join("")+`<rect x="${x}" y="${y+h*.95}" width="${w}" height="${h*.05}" fill="#071209"/>`;
      break;
    case "synth":
      d+=sky(g,[[0,"#1a0b3a"],[.6,"#7a1a6a"],[.6,"#12062a"],[1,"#12062a"]])+sky(g+"s",[[0,"#ffd23f"],[1,"#ff3a8a"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><circle cx="${cx}" cy="${y+h*.58}" r="${h*.26}" fill="url(#${g}s)"/>`+[0,1,2,3].map(i=>`<rect x="${cx-h*.3}" y="${y+h*(.42+i*.045)}" width="${h*.6}" height="${.7+i*.5}" fill="#3a0b4a"/>`).join("");
      b+=`<rect x="${x}" y="${y+h*.6}" width="${w}" height="${h*.4}" fill="#12062a"/>`+[...Array(11)].map((_,i)=>`<line x1="${cx+(i-5)*4}" y1="${y+h*.6}" x2="${cx+(i-5)*w*.22}" y2="${y+h}" stroke="#ff3ad0" stroke-width=".8" opacity=".8"/>`).join("")+[.64,.7,.78,.88].map(c=>`<line x1="${x}" y1="${y+h*c}" x2="${x+w}" y2="${y+h*c}" stroke="#ff3ad0" stroke-width=".8" opacity=".8"/>`).join("");
      break;
    case "atomic":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f3e2bd"/>`;
      b+=[[.08,.3,"#2a8a8a"],[.92,.7,"#c2602a"],[.5,.15,"#c2602a"],[.5,.88,"#2a8a8a"],[.2,.8,"#d9a83a"],[.8,.2,"#d9a83a"]].map(([a,c,col])=>`<g transform="translate(${x+w*a} ${y+h*c})" stroke="${col}" stroke-width="1.4">${[0,45,90,135].map(r=>`<line x1="-6" y1="0" x2="6" y2="0" transform="rotate(${r})"/>`).join("")}<circle r="1.8" fill="${col}"/></g>`).join("");
      b+=`<path d="M${x+w*.38} ${y+h*.5} q${w*.12} -${h*.35} ${w*.24} 0" stroke="#2a221c" stroke-width="2" fill="none"/>`;
      break;
    case "pingpong":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1f5f9a"/><rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" fill="none" stroke="#fff" stroke-width="1.4"/><line x1="${cx}" y1="${y+4}" x2="${cx}" y2="${y+h-4}" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 2"/>`;
      b+=`<path d="M${x+w*.2} ${y+h*.55} Q${x+w*.35} ${y+h*.1} ${x+w*.5} ${y+h*.5} Q${x+w*.65} ${y+h*.1} ${x+w*.8} ${y+h*.55}" stroke="#fff" stroke-dasharray="2 3" fill="none" opacity=".8"/>`;
      b+=[[.12,"#c4281f",-30],[.88,"#111",30]].map(([a,col,rot])=>`<g transform="translate(${x+w*a} ${y+h*.62}) rotate(${rot})"><rect x="-1.6" y="4" width="3.2" height="10" rx="1" fill="#8a5a2a"/><ellipse rx="7" ry="8" fill="${col}"/></g>`).join("");
      b+=`<circle class="pulse" cx="${x+w*.65}" cy="${y+h*.3}" r="3" fill="#fff"/>`;
      break;
    case "rewind":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c1024"/>`;
      { const N=Math.floor(w/5); for (let i=0;i<N;i++){ const f=(i%Math.ceil(N/3))/Math.ceil(N/3), q=2+h*.62*Math.pow(f,1.8); b+=`<rect x="${(x+3+i*5).toFixed(1)}" y="${(y+h*.5-q/2).toFixed(1)}" width="2.6" height="${q.toFixed(1)}" rx="1" fill="#ff8ac4" opacity="${(.35+.65*f).toFixed(2)}"/>`; } }
      b+=`<g class="pulse" fill="#fff">${[-9,1].map(o=>`<path d="M${cx+o} ${y+h*.5} l9 -7 v14Z"/>`).join("")}</g>`;
      break;
    case "surfspring":
      d+=sky(g,[[0,"#ffe6a0"],[1,"#ffb070"]])+sky(g+"w",[[0,"#2ab0c4"],[1,"#0a4a66"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/><circle cx="${x+w*.82}" cy="${y+h*.3}" r="${h*.18}" fill="#fff3c8"/>`;
      b+=`<path d="M${x} ${y+h} V${y+h*.55} C${x+w*.15} ${y+h*.1} ${x+w*.42} ${y+h*.05} ${x+w*.5} ${y+h*.35} C${x+w*.42} ${y+h*.28} ${x+w*.36} ${y+h*.4} ${x+w*.42} ${y+h*.5} C${x+w*.6} ${y+h*.62} ${x+w*.8} ${y+h*.6} ${x+w} ${y+h*.66} V${y+h}Z" fill="url(#${g}w)"/><path d="M${x+w*.08} ${y+h*.45} C${x+w*.2} ${y+h*.14} ${x+w*.4} ${y+h*.1} ${x+w*.5} ${y+h*.35}" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`;
      b+=`<g transform="translate(${x+w*.6} ${y+h*.56}) rotate(-12)"><ellipse rx="10" ry="1.6" fill="#ffd23f"/><path d="M-2 -1 l2 -9 l3 4 m-3 -4 l-3 3 m3 -3 v-3" stroke="#0a1a24" stroke-width="1.6" fill="none"/><circle cx="0" cy="-13" r="1.8" fill="#0a1a24"/></g>`;
      { let pth=`M${x+10} ${y+h*.9}`; for (let i=0;i<=40;i++) pth+=` L${(x+10+i*(w-20)/40).toFixed(1)} ${(y+h*.9+(i%2?-3:3)).toFixed(1)}`; b+=`<path d="${pth}" stroke="url(#chrome)" stroke-width="1.6" fill="none"/>`; }
      break;
    case "stage":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0b0b10"/>`;
      b+=[.3,.5,.7].map(a=>`<path d="M${x+w*a-3} ${y} L${x+w*a+3} ${y} L${x+w*a+w*.08} ${y+h*.85} L${x+w*a-w*.08} ${y+h*.85}Z" fill="#fff3b8" opacity=".14"/><ellipse cx="${x+w*a}" cy="${y+h*.85}" rx="${w*.08}" ry="3" fill="#fff3b8" opacity=".3"/>`).join("");
      b+=`<rect x="${x}" y="${y+h*.85}" width="${w}" height="${h*.15}" fill="#3a2414"/><path d="M${cx} ${y+h*.85} V${y+h*.42} M${cx-6} ${y+h*.85} h12" stroke="#ccc" stroke-width="1.2"/><rect x="${cx-2}" y="${y+h*.34}" width="4" height="8" rx="2" fill="#ccc"/>`;
      b+=[0,1].map(sd=>{ const X0=sd?x+w:x, dir=sd?-1:1; return `<path d="M${X0} ${y} H${X0+dir*w*.2} Q${X0+dir*w*.12} ${y+h*.5} ${X0+dir*w*.16} ${y+h} H${X0}Z" fill="#8a1424"/>`+[.05,.1,.15].map(f=>`<path d="M${X0+dir*w*f} ${y} Q${X0+dir*w*(f-.02)} ${y+h*.5} ${X0+dir*w*f} ${y+h}" stroke="#5a0a16" fill="none"/>`).join(""); }).join("");
      b+=`<rect x="${x}" y="${y}" width="${w}" height="5" fill="#5a0a16"/>`;
      break;
    case "castle":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4a4f58"/>`+[...Array(24)].map((_,i)=>`<rect x="${x+(i%12)*w/12+((i>11)?w/24:0)-2}" y="${y+(i>11?12:2)}" width="${w/12-2}" height="9" fill="#5a606a" stroke="#353a42" stroke-width=".6"/>`).join("");
      b+=`<path d="M${cx-16} ${y+h} V${y+8} A16 8 0 0 1 ${cx+16} ${y+8} V${y+h}Z" fill="#14161a"/>`+[...Array(6)].map((_,i)=>`<line x1="${cx-12+i*4.8}" y1="${y+2}" x2="${cx-12+i*4.8}" y2="${y+h}" stroke="#8a8f98" stroke-width="1.2"/>`).join("")+[.4,.7].map(c=>`<line x1="${cx-15}" y1="${y+h*c}" x2="${cx+15}" y2="${y+h*c}" stroke="#8a8f98" stroke-width="1.2"/>`).join("");
      break;
    case "highway":
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#141824"/><ellipse cx="${cx}" cy="${y+h/2}" rx="${w*.36}" ry="${h*.32}" fill="none" stroke="#3a3f4a" stroke-width="6"/><ellipse cx="${cx}" cy="${y+h/2}" rx="${w*.36}" ry="${h*.32}" fill="none" stroke="#ffd23f" stroke-width=".8" stroke-dasharray="4 4"/>`;
      b+=[0,1,2,3].map(i=>`<circle class="echo" style="animation-delay:${i*.4}s" cx="${cx+Math.cos(i*1.57)*w*.36}" cy="${y+h/2+Math.sin(i*1.57)*h*.32}" r="1.8" fill="${i%2?"#ff4a3a":"#fff6d0"}"/>`).join("");
      break;
    case "funk":
      d+=`<radialGradient id="${g}" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#6a1f8a"/><stop offset="1" stop-color="#1a0b2a"/></radialGradient>`;
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`+["#ff3a8a","#ffd23f","#3ad0ff","#7aff6a"].map((c,i)=>rayFan(cx,y+h*.15,10,w*.6,7,20+i*5,160+i*5,c,.35)).join("");
      b+=`<circle cx="${x+w*.18}" cy="${y+h*.3}" r="9" fill="url(#chromeR)"/>`+[...Array(4)].map((_,i)=>`<line x1="${x+w*.18-9}" y1="${y+h*.3-6+i*4}" x2="${x+w*.18+9}" y2="${y+h*.3-6+i*4}" stroke="#666" stroke-width=".4"/>`).join("");
      break;
    case "rocket":
      d+=sky(g,[[0,"#0b0b24"],[1,"#c4281f"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>`+[[.1,.2],[.3,.15],[.6,.25],[.88,.18],[.75,.4]].map(([a,c])=>`<circle cx="${x+w*a}" cy="${y+h*c}" r="1" fill="#fff"/>`).join("");
      b+=`<path d="M${x+w*.15} ${y+h} Q${x+w*.5} ${y+h*.8} ${x+w*.72} ${y+h*.35}" stroke="#ffcf6a" stroke-width="6" fill="none" opacity=".5"/><g transform="translate(${x+w*.74} ${y+h*.3}) rotate(60)"><path d="M0 -12 q5 6 4 14 h-8 q-1 -8 4 -14z" fill="#e9ebee"/><path d="M-4 2 l-4 5 h4z M4 2 l4 5 h-4z" fill="#c4281f"/><circle cy="-4" r="1.6" fill="#3ad0ff"/><path class="pulse" d="M-3 3 q3 9 6 0" fill="#ffd23f"/></g>`;
      break;
    case "lcd":
      d+=sky(g,[[0,"#a9c48a"],[1,"#7d9a62"]]);
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#222"/><rect x="${x+3}" y="${y+3}" width="${w-6}" height="${h-6}" rx="2" fill="url(#${g})"/>`;
      b+=[...Array(14)].map((_,i)=>{ const v=Math.pow(.82,i); return `<rect x="${x+6+i*(w-12)/14}" y="${y+h-5-v*(h-12)}" width="${(w-12)/14-1.2}" height="${v*(h-12)}" fill="#1f2a14" opacity="${.9-i*.04}"/>`; }).join("");
      break;
  }
  return `<defs>${d}</defs><g clip-path="url(#${id})">${b}</g><path d="M${x} ${y} H${x+w}" stroke="#000" stroke-opacity=".45" stroke-width="1.2"/>`;
}
function artPedal(blockId, model, enabled){
  const drv=model&&model.drv!==undefined, name=drv?(model.slotName||"NAM DRIVE "+(model.drv+1)):model?model.name:blockId;
  const P=PEDALS[drv?"NAM DRIVE":name]||{a:"mini",c:`hsl(${hueOf(name)} 45% 40%)`.replace(/.*/,"#4a5a6a"),k:"default",ink:"#fff"};
  const ks=sliders(model), W=320, H=190;
  let s=DEFS.replace("</defs>", pedalDefs(P.c)+"</defs>");
  const fill = P.wood?"url(#wood)": P.metal?"url(#hammer)":"url(#body)";
  if (P.a==="compact"){
    const w=124,h=176,x=(W-w)/2,y=8;
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="#000" stroke-opacity=".55"/>`;
    s+=`<rect x="${x+6}" y="${y+6}" width="${w-12}" height="44" rx="5" fill="${shade(P.c,-.12)}"/>`;
    const r1=ks.slice(0,4); s+=knobRow(r1,x+8,x+w-8,y+30,Math.min(10,40/Math.max(1,r1.length)),P.k,P.ink,5.4);
    s+=led(x+14,y+60,enabled,2.8);
    const cy=y+70, ch=h-78;
    s+=`<path d="M${x+4} ${cy} h${w-8} v${ch} a8 8 0 0 1 -8 8 h${-(w-24)} a8 8 0 0 1 -8 -8z" fill="url(#cover)" stroke="#000" stroke-opacity=".5"/>`;
    if (P.scene){
      s+=pedalScene(P.scene,x+4,cy+4,w-8,ch-4,8);
      s+=`<rect x="${x+14}" y="${cy+ch-24}" width="${w-28}" height="16" rx="3" fill="url(#rubber)" opacity=".9"/>`;
      s+=nameText(x+w/2,cy+20,name,P.nk||P.ink,name.length>10?9.5:11.5,false,undefined,P);
    } else {
      s+=`<rect x="${x+12}" y="${cy+ch-38}" width="${w-24}" height="30" rx="3" fill="url(#rubber)" opacity=".92"/>`;
      s+=`<rect x="${x+12}" y="${cy+10}" width="${w-24}" height="22" rx="2" fill="${shade(P.c,-.4)}" opacity=".9"/>`;
      s+=nameText(x+w/2,cy+25,name,lumInk(shade(P.c,-.4),P.ink),name.length>10?9:11,false,undefined,P);
      if (P.art) s+=pedalArt(P.art,x+16,cy+36,w-32,ch-80,P.ink);
    }
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#shineX)"/>`;
  } else if (P.a==="ts"){
    const w=134,h=176,x=(W-w)/2,y=8;
    s+=`<path d="M${x+8} ${y} h${w-16} q8 0 8 10 v${h-18} q0 8 -8 8 h${-(w-16)} q-8 0 -8 -8 v${-(h-18)} q0 -10 8 -10z" fill="${fill}" stroke="#000" stroke-opacity=".55"/>`;
    const r1=ks.slice(0,3), r2=ks.slice(3,6);
    s+=knobRow(r1,x+8,x+w-8,y+34,11,P.k,P.ink,5.6); if (r2.length) s+=knobRow(r2,x+20,x+w-20,y+66,8,P.k,P.ink,5);
    s+=led(x+w/2,y+(r2.length?84:58),enabled,3.2);
    if (P.scene){ const sy=y+(r2.length?90:64); s+=pedalScene(P.scene,x,sy,w,y+h-sy,8); }
    s+=`<rect x="${x+12}" y="${y+(r2.length?94:68)}" width="${w-24}" height="22" rx="2" fill="${P.scene?"rgba(0,0,0,.35)":"none"}" stroke="${P.ink}" stroke-width="1.2"/>`;
    s+=nameText(x+w/2,y+(r2.length?109:83),name,P.ink,name.length>10?10:12,false,undefined,P);
    const by=y+h-44; s+=`<rect x="${x+10}" y="${by}" width="${w-20}" height="38" rx="5" fill="url(#bodyV)" stroke="#000" stroke-opacity=".5"/><rect x="${x+14}" y="${by+4}" width="${w-28}" height="30" rx="3" fill="url(#rubber)" opacity=".85"/>`;
    if (P.art && !P.scene){ const ay=y+(r2.length?119:93); s+=pedalArt(P.art,x+24,ay,w-48,Math.max(12,by-ay-4),P.ink); }
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#shineX)"/>`;
  } else if (P.a==="big"){
    const w=268,h=150,x=(W-w)/2,y=22;
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="#000" stroke-opacity=".55"/>`;
    s+=screw(x+8,y+8)+screw(x+w-8,y+8)+screw(x+8,y+h-8)+screw(x+w-8,y+h-8);
    s+=knobRow(ks.slice(0,6),x+14,x+w-14,y+30,10.5,P.k,P.ink,5.8);
    if (P.scene) s+=`<rect x="${x+22}" y="${y+50}" width="${w-44}" height="56" rx="5" fill="#000" opacity=".6"/>`+pedalScene(P.scene,x+24,y+52,w-48,52,4);
    if (P.art && (!P.scene || P.keepArt)) s+=pedalArt(P.art,x+24,y+52,w-48,52,P.ink);
    s+=nameText(x+w/2,y+122,name,P.ink,13,false,2,P.scene?{...P,scene:null}:P);
    s+=led(x+w/2,y+136,enabled,3)+footswitch(x+36,y+h-18,10)+footswitch(x+w-36,y+h-18,10);
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="url(#shine)"/>`;
  } else if (P.a==="util"){
    const w=180,h=110,x=(W-w)/2,y=40;
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#hammer)" stroke="#000" stroke-opacity=".55"/>`;
    s+=knobRow(ks.slice(0,4),x+20,x+w-20,y+40,11,P.k,P.ink,6);
    s+=nameText(x+w/2,y+78,name,P.ink,11,false,2,{...P,scene:null})+led(x+w-18,y+16,enabled,3);
    if (P.scene) s+=pedalScene(P.scene,x,y+86,w,24,8); else if (P.art) s+=pedalArt(P.art,x+30,y+88,w-60,14,P.ink);
    [x-6,x+w-6].forEach(jx=>[y+30,y+70].forEach(jy=>{ s+=`<rect x="${jx}" y="${jy}" width="12" height="14" rx="2" fill="url(#chrome)"/>`; }));
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#shine)"/>`;
  } else {
    const w=106,h=164,x=(W-w)/2,y=14, single = P.single || ks.length===1;
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}" stroke="#000" stroke-opacity=".55"/>`;
    if (single && ks[0]) s+=knob(x+w/2,y+40,17,ks[0],P.k)+`<text x="${x+w/2}" y="${y+16}" text-anchor="middle" font-size="6" font-family="${FONT_SANS}" font-weight="700" fill="${P.ink}">${escX(ks[0].label)}</text>`;
    else if (ks.length<=2) s+=knobRow(ks,x+6,x+w-6,y+38,14,P.k,P.ink,5.8);
    else { s+=knobRow(ks.slice(0,2),x+6,x+w-6,y+32,12,P.k,P.ink,5.4); s+=knobRow(ks.slice(2,5),x+6,x+w-6,y+66,9,P.k,P.ink,5); }
    const ny = ks.length>2 ? y+100 : y+86;
    if (P.scene){ const sy=ks.length>2 ? y+80 : y+62; s+=pedalScene(P.scene,x,sy,w,y+h-sy,7); s+=nameText(x+w/2,sy+16,name,P.nk||P.ink,name.length>9?(P.script?10:9):(P.script?13:11.5),P.script,P.script?0:.8,P); }
    else {
      if (P.art) s+=pedalArt(P.art,x+18,ny-26,w-36,22,P.ink);
      s+=nameText(x+w/2,ny+(P.art?8:0),name,P.ink,name.length>9?(P.script?10:9):(P.script?13:11.5),P.script,P.script?0:.8,P);
    }
    s+=led(x+w/2,y+h-50,enabled,3.4)+footswitch(x+w/2,y+h-24,11);
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="url(#shineX)"/>`;
  }
  return svg(W,H,s,"art art-pedal"+(enabled?" on":""));
}
function lumInk(bg,ink){ return ink; }

// ===== ROCKER (wah, pitch bender, expression) =====
function rockerInner(color, ink, label, angleDeg, scene){
  let s=DEFS.replace("</defs>", pedalDefs(color)+"</defs>");
  s+=`<path d="M40 140 L70 92 H262 L284 140 Z" fill="url(#bodyV)" stroke="#000" stroke-opacity=".6"/>`;
  if (scene){ const t="tr"+(++sceneN); s+=`<defs><clipPath id="${t}"><path d="M41 139 L71 93 H261 L283 139 Z"/></clipPath></defs><g clip-path="url(#${t})">${pedalScene(scene,40,92,244,48,0)}</g>`;
    s+=`<text x="167" y="127.2" text-anchor="middle" font-family="${FONT_BLOCK}" font-weight="900" font-size="13" letter-spacing="2" fill="#000" opacity=".6">${escX(label)}</text>`; }
  s+=`<rect x="36" y="138" width="252" height="12" rx="4" fill="#111"/><rect x="48" y="148" width="22" height="6" rx="2" fill="#222"/><rect x="252" y="148" width="22" height="6" rx="2" fill="#222"/>`;
  s+=`<text x="166" y="126" text-anchor="middle" font-family="${FONT_BLOCK}" font-weight="900" font-size="13" letter-spacing="2" fill="${ink}">${escX(label)}</text>`;
  s+=`<g class="treadle" style="transform-origin:84px 92px;transform:rotate(${angleDeg}deg);transition:transform .12s linear">`+
     `<path d="M70 92 L262 76 Q272 75 272 84 L272 88 L76 98 Z" fill="${shade(color,.1)}" stroke="#000" stroke-opacity=".6"/>`+
     `<path d="M92 88 L258 75 L260 80 L94 93 Z" fill="url(#rubber)"/>`+
     `<path d="M70 92 L262 76" stroke="#fff" stroke-opacity=".25"/></g>`;
  s+=`<circle cx="84" cy="94" r="5" fill="url(#chromeR)"/>`;
  return s;
}
function artRocker(name, model){
  const P=PEDALS[name]||{c:"#222222",ink:"#dddddd"};
  const ps=name==="PITCH SHIFT", c=ps?model.controls[0]:sliders(model)[0]; const v=c?offVal(c.off):50, min=c?.min??0, max=ps?24:c?.max??100; if (ps) name+=" "+(PS_SH[v]||"");
  return svg(320,170,rockerInner(P.c,P.ink,name,-(4+12*((v-min)/((max-min)||1))),P.scene),"art art-rocker");
}

// ===== CABINETS & MICS =====
function speakersOf(name){ const m=name.match(/(\d)(\d)(\d)?\s*$/); return m ? +m[1] : 1; }
const CAB_SPEC=[
  [/JAZZ/, "#1b1c1f","#c4c7cc","mesh","#2d2e31"],
  [/TWEED/, "#caa96a","#5b3a26","oxcloth","#3b2615",1],
  [/BLACK|TWIN|PRINCE/, "#141414","#c6c3b8","silver","#e9e9e9"],
  [/VIBRO/, "#e5dcc4","#6a1e22","cloth","#6a1e22"],
  [/BLUE|DC/, "#1d1d1d","#743a2a","diamond","#d4b270"],
  [/GREEN|G12|1987|BOTM|T75|BRIT/, "#141414","#d8cfb5","basket","#f4f0e4"],
  [/V30|RECT|UBER|PV/, "#0f0f0f","#8d9096","tread","#2a2a2a"],
  [/SLO|HBE|CUSTOM|M-D/, "#121212","#1e1e1e","cloth","#9a9a9a"],
  [/CALI|EVL|LS/, "#1d1d1d","#262626","mesh","#3a3a3a"],
  [/BUTQ/, "#3a2c22","#b8a47a","cloth","#b8a47a"]
];
let lastMicPos=null;
function artCab(model){
  const name=model?model.name:"CAB", W=320, H=196;
  if (name==="USER" || model?.lib!==undefined){
    let s=DEFS+`<rect x="64" y="16" width="192" height="150" rx="12" fill="#14161a" stroke="#3a3e47"/><rect x="74" y="26" width="172" height="104" rx="6" fill="#0b0c0f"/>`;
    for (let i=0;i<9;i++) s+=`<line x1="74" y1="${26+i*13}" x2="246" y2="${26+i*13}" stroke="#1d2027"/>`;
    let d="M80 78"; for (let i=0;i<=44;i++){ const x=80+i*3.7, a=Math.exp(-i/8)*44*Math.cos(i*1.3); d+=` L${x.toFixed(1)} ${(78-a).toFixed(1)}`; }
    s+=`<path d="${d}" fill="none" stroke="#f0a030" stroke-width="2.2" stroke-linejoin="round" style="filter:drop-shadow(0 0 3px #f0a030)"/>`;
    s+=`<text x="160" y="152" text-anchor="middle" font-family="${FONT_SANS}" font-weight="800" font-size="13" letter-spacing="2" fill="#cfd3da">${model?.lib!==undefined ? "LIBRARY · "+escX(name) : "USER IR"}</text>`;
    return svg(W,H,s,"art art-cab");
  }
  const n=speakersOf(name), sp=(CAB_SPEC.find(c=>c[0].test(name))||[0,"#202024","#4b4b52","mesh","#555555"]);
  const L = n===1?{w:156,h:156,pos:[[0,0]],r:54} : n===2?{w:252,h:148,pos:[[-62,0],[62,0]],r:50} : {w:206,h:168,pos:[[-48,-38],[48,-38],[-48,38],[48,38]],r:34};
  const cx=160, cy=92, x=cx-L.w/2, y=cy-L.h/2;
  const tol = sp[5] ? "url(#tweed)" : sp[1];
  let s=DEFS.replace("</defs>", grillePat("cg",sp[2],sp[3])+`<pattern id="tweed" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${sp[1]}"/><path d="M0 5L5 0" stroke="${shade(sp[1],-.32)}" stroke-width="1.3"/></pattern><radialGradient id="cone" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#4a4a4c"/><stop offset=".22" stop-color="#1d1d1f"/><stop offset=".85" stop-color="#2c2c2e"/><stop offset="1" stop-color="#111"/></radialGradient></defs>`);
  s+=`<rect x="${x}" y="${y}" width="${L.w}" height="${L.h}" rx="9" fill="${tol}" stroke="#000" stroke-opacity=".6"/>`;
  s+=`<rect x="${x+9}" y="${y+9}" width="${L.w-18}" height="${L.h-18}" rx="4" fill="url(#cg)" stroke="${sp[4]}" stroke-width="1.4"/>`;
  L.pos.forEach(([dx,dy])=>{ s+=`<circle cx="${cx+dx}" cy="${cy+dy}" r="${L.r}" fill="url(#cone)" opacity=".86"/><circle cx="${cx+dx}" cy="${cy+dy}" r="${L.r}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="2"/><circle cx="${cx+dx}" cy="${cy+dy}" r="${L.r*.26}" fill="url(#blackR)" stroke="#555" stroke-width=".8"/>`; });
  s+=corners(x,y,L.w,L.h)+`<rect x="${x}" y="${y}" width="${L.w}" height="${L.h}" rx="9" fill="url(#shine)" opacity=".8"/>`;
  const ctr = DATA.blocks.CAB.models.find(m=>m.name===name)?.controls || [];
  const cPos=ctr.find(c=>c.label==="MIC POSITION");
  if (cPos){
    const pos=Math.min(2,blob[cPos.off]||0), [dx,dy]=L.pos[0], R=L.r;
    const dist=[0.92,0.52,0][pos]*R;
    const from = lastMicPos===null ? dist : lastMicPos; lastMicPos=dist;
    const cMic=ctr.find(c=>c.label==="MIC"), mt=cMic?Math.min(3,blob[cMic.off]||0):0;
    const my=cy+dy, poleX=52, armY=22, floor=H-6-my;
    const head=[
      `<circle r="10" fill="#2b2d31" stroke="url(#chrome)" stroke-width="2.4"/><circle r="7" fill="url(#mesh57)"/>`,
      `<rect x="-11" y="-8" width="22" height="16" rx="5" fill="#1c1d20" stroke="#55585e" stroke-width="1.2"/><rect x="-8" y="-5" width="16" height="10" rx="3" fill="url(#mesh57)"/>`,
      `<circle r="12.5" fill="url(#chrome)" stroke="#8a8d93"/><circle r="10" fill="url(#mesh87)"/><circle r="12.5" fill="none" stroke="#000" stroke-opacity=".35"/>`,
      `<rect x="-10" y="-12" width="20" height="24" rx="4" fill="#2c2d33" stroke="#c4a250" stroke-width="2"/><rect x="-7" y="-9" width="14" height="18" rx="2" fill="url(#mesh57)"/>`][mt];
    s=s.replace("</defs>",`<pattern id="mesh57" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#3a3c40"/><circle cx="1.5" cy="1.5" r=".7" fill="#7d8088"/></pattern><pattern id="mesh87" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#b9bcc2"/><circle cx="1.5" cy="1.5" r=".6" fill="#6f727a"/></pattern></defs>`);
    s+=`<g class="micdot" data-tx="${cx+dx-dist}" data-ty="${my}" style="transform:translate(${cx+dx-from}px,${my}px);transition:transform .7s cubic-bezier(.3,1.25,.5,1)">`+
      `<ellipse cx="${poleX}" cy="${floor}" rx="26" ry="4" fill="#000" opacity=".45"/>`+
      `<path d="M${poleX} ${floor-6} l-22 6 M${poleX} ${floor-6} l22 6 M${poleX} ${floor-6} l0 6" stroke="#1a1b1e" stroke-width="3.2" stroke-linecap="round"/>`+
      `<rect x="${poleX-2.2}" y="${armY}" width="4.4" height="${floor-6-armY}" fill="url(#chrome)"/><rect x="${poleX-3.4}" y="${(armY+floor)/2}" width="6.8" height="6" rx="1.5" fill="#222"/>`+
      `<path d="M${poleX} ${armY} L8 3" stroke="#d9dce1" stroke-width="3.6" stroke-linecap="round"/><path d="M${poleX} ${armY} L8 3" stroke="#6a6d73" stroke-width="1" stroke-linecap="round"/>`+
      `<circle cx="${poleX}" cy="${armY}" r="4.4" fill="#222" stroke="#888"/><circle cx="${poleX+16}" cy="${armY+7}" r="4" fill="#333"/>`+
      `<g style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))" transform="scale(1.25)">${head}</g><circle r="19" fill="none" stroke="#f0a030" stroke-width="1.6" stroke-dasharray="3 3" opacity=".9"/></g>`;
    s+=`<text x="${cx}" y="${y+L.h+14}" text-anchor="middle" font-family="${FONT_SANS}" font-weight="800" font-size="10" letter-spacing="1.5" fill="#f0a030">${escX(cPos.options[pos]||"")}</text>`;
  }
  return svg(W,H,s,"art art-cab");
}
function artMic(type){
  const W=110,H=190; let s=DEFS;
  if (type===0){
    s+=`<rect x="47" y="70" width="16" height="104" rx="6" fill="#26272b"/><rect x="45" y="68" width="20" height="6" fill="url(#chrome)"/><path d="M43 22 h24 v42 q0 6 -6 6 h-12 q-6 0 -6 -6z" fill="url(#chrome)"/>${[28,34,40,46,52,58].map(y=>`<line x1="44" y1="${y}" x2="66" y2="${y}" stroke="#55585e" stroke-width=".9"/>`).join("")}<rect x="49" y="164" width="12" height="10" fill="#18191b"/>`;
  } else if (type===1){
    s+=`<rect x="28" y="44" width="54" height="30" rx="8" fill="#26272b"/><rect x="32" y="48" width="46" height="22" rx="5" fill="url(#chrome)" opacity=".9"/>${[36,41,46,51,56,61,66,71,76].map(x=>`<line x1="${x}" y1="49" x2="${x}" y2="69" stroke="#4a4d53" stroke-width=".9"/>`).join("")}<rect x="49" y="74" width="12" height="80" rx="4" fill="#26272b"/><rect x="45" y="150" width="20" height="22" rx="3" fill="#18191b"/><rect x="60" y="86" width="6" height="6" rx="1" fill="#555"/>`;
  } else if (type===2){
    s+=`<path d="M40 72 h30 l-4 92 h-22z" fill="url(#chrome)"/><ellipse cx="55" cy="42" rx="24" ry="32" fill="url(#chrome)" stroke="#8a8d93"/><ellipse cx="55" cy="42" rx="20" ry="28" fill="#c9ccd1"/>${[20,26,32,38,44,50,56,62].map(y=>`<line x1="36" y1="${y}" x2="74" y2="${y}" stroke="#9a9da3" stroke-width=".8"/>`).join("")}<circle cx="55" cy="90" r="3.6" fill="#3a3c40"/>`;
  } else {
    s+=`<rect x="42" y="78" width="26" height="90" rx="4" fill="#23242a"/><rect x="32" y="16" width="46" height="62" rx="7" fill="#2c2d33" stroke="#c4a250" stroke-width="2.2"/>${[24,30,36,42,48,54,60,66].map(y=>`<line x1="37" y1="${y}" x2="73" y2="${y}" stroke="#6f7279" stroke-width=".8"/>`).join("")}<rect x="46" y="92" width="18" height="6" rx="2" fill="#c4a250"/><circle cx="55" cy="108" r="2.6" fill="#c4a250"/>`;
  }
  return svg(W,H,s,"art art-mic");
}

// ===== expression pedal panel =====
const TAPER_K={0:2.2,1:3.2,2:"s",3:1,4:1/3.2,5:1/2.2}; // approximate: A = audio, B = linear, C = reverse audio, G = S-curve
function taperY(t,k){ if (k==="s") return t<.5? 2*t*t : 1-2*(1-t)*(1-t); return Math.pow(t,k); }
let expPos=null;
function artExp(v){
  const W=320,H=170, mod=EXP_MODULES[v[0]]||["?",[]], para=mod[1][v[1]]||"", k=TAPER_K[v[2]]??1, mn=v[3], mx=v[4];
  const gx=200, gy=16, gw=108, gh=108;
  let c=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="6" fill="#0d0f13" stroke="#2c3038"/>`;
  for (let i=1;i<4;i++) c+=`<line x1="${gx+gw*i/4}" y1="${gy}" x2="${gx+gw*i/4}" y2="${gy+gh}" stroke="#1b1e24"/><line x1="${gx}" y1="${gy+gh*i/4}" x2="${gx+gw}" y2="${gy+gh*i/4}" stroke="#1b1e24"/>`;
  let d=""; for (let i=0;i<=40;i++){ const t=i/40, out=mn+(mx-mn)*taperY(t,k); d+=(i?" L":"M")+(gx+t*gw).toFixed(1)+" "+(gy+gh-out/100*gh).toFixed(1); }
  c+=`<line x1="${gx}" y1="${gy+gh-mn/100*gh}" x2="${gx+gw}" y2="${gy+gh-mn/100*gh}" stroke="#4cc38a" stroke-dasharray="3 3" stroke-width=".8"/><line x1="${gx}" y1="${gy+gh-mx/100*gh}" x2="${gx+gw}" y2="${gy+gh-mx/100*gh}" stroke="#ef6b6b" stroke-dasharray="3 3" stroke-width=".8"/>`;
  c+=`<path d="${d}" fill="none" stroke="#f0a030" stroke-width="2.2" style="filter:drop-shadow(0 0 3px #f0a030)"/>`;
  // over USB the pedal sends the finished value 0..100, after the curve and the range: find the place on the curve that gives it
  let pt=0; if (expPos!==null){ let b=1e9; for (let i=0;i<=100;i++){ const d=Math.abs(mn+(mx-mn)*taperY(i/100,k)-expPos); if (d<b-1e-9){ b=d; pt=i/100; } } } const py=mn+(mx-mn)*taperY(pt,k);
  c+=`<circle cx="${gx+pt*gw}" cy="${gy+gh-py/100*gh}" r="4.2" fill="#fff" stroke="#f0a030" stroke-width="2"/>`;
  c+=`<text x="${gx+gw/2}" y="${gy+gh+12}" text-anchor="middle" font-size="7.5" font-family="${FONT_SANS}" fill="#8d93a0">heel → toe</text>`;
  c+=`<text x="${gx+4}" y="${gy+gh-mn/100*gh-3}" font-size="7" font-family="${FONT_SANS}" fill="#4cc38a">MIN ${mn}</text><text x="${gx+4}" y="${gy+gh-mx/100*gh+9}" font-size="7" font-family="${FONT_SANS}" fill="#ef6b6b">MAX ${mx}</text>`;
  c+=`<text x="${gx+gw-4}" y="${gy+12}" text-anchor="end" font-size="8.5" font-weight="800" font-family="${FONT_SANS}" fill="#f0a030">${escX(EXP_TAPERS[v[2]]||"")}</text>`;
  const rock = rockerInner("#2b2d33","#f0a030",mod[0]+(para?" · "+para:""),-(4+12*pt));
  c+= expPos===null ? `<text x="100" y="160" text-anchor="middle" font-size="7.5" font-family="${FONT_SANS}" fill="#8d93a0">move the pedal to see its position live</text>` : "";
  return svg(W,H,`<g transform="translate(-16 8) scale(.68)">${rock}</g>${c}`,"art art-exp");
}
function expLive(val){
  expPos=val; if (typeof calLive==='function') calLive();
  const box=document.querySelector(".pedal[data-id='EXP'] .artbox"); if (!box || !blob) return;
  const o=DATA.exp.off; box.innerHTML=artExp([0,1,2,3,4].map(i=>blob[o+i]));
}

function artFor(id, model, st){
  const box=el("div",{class:"artbox"});
  const name=model?model.name:"";
  if (id==="AMP") box.innerHTML=artAmp(st.model, model);
  else if (id==="CAB"){
    box.innerHTML=artCab(model);
    const cMic=model && model.controls.find(c=>c.label==="MIC");
    if (cMic){ const t=Math.min(3,blob[cMic.off]||0); box.insertAdjacentHTML("beforeend", artMic(t)); box.append(el("div",{class:"micname"},cMic.options[t]||"")); box.classList.add("withmic"); }
  }
  else if (id==="EQ") return null;
  else if (id==="NG" && v47()) box.innerHTML=artDuo(st.enabled,cpGet());
  else if (PEDALS[name]?.a==="rocker") box.innerHTML=artRocker(name, model);
  else box.innerHTML=artPedal(id, model, st.enabled);
  const d=box.querySelector(".micdot");
  if (d) setTimeout(()=>{ d.style.transform=`translate(${d.dataset.tx}px,${d.dataset.ty}px)`; }, 60);
  return box;
}
function artKnob(off, v){
  document.querySelectorAll(`.kn[data-off="${off}"]`).forEach(k=>{ const min=+k.dataset.min, max=+k.dataset.max; k.setAttribute("transform",`rotate(${knobAngle(v,min,max).toFixed(1)})`); });
}

// ===== SETTINGS: signal path scene for the output mode + global EQ / MIDI panel =====
const GUITAR_DEFS=`<defs><linearGradient id="maple" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9b56e"/><stop offset=".5" stop-color="#ecd29a"/><stop offset="1" stop-color="#d3a95f"/></linearGradient>
<linearGradient id="redb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2463c"/><stop offset=".55" stop-color="#c62f29"/><stop offset="1" stop-color="#8f1c18"/></linearGradient></defs>
`;
const GUITAR=`
<path d="M346 1007 L329 1026 L319 1049 L315 1068 L317 1145 L323 1173 L358 1295 L358 1333 L355 1362 L348 1388 L305 1490 L277 1576 L276 1654 L300 1712 L355 1757 L388 1775 L404 1781 L475 1795 L584 1801 L666 1798 L720 1787 L763 1768 L788 1751 L814 1721 L829 1687 L835 1650 L832 1589 L816 1525 L803 1491 L762 1406 L751 1366 L753 1323 L783 1237 L790 1207 L790 1156 L781 1127 L773 1118 L762 1113 L753 1112 L738 1117 L729 1131 L720 1165 L713 1179 L700 1194 L687 1203 L665 1210 L629 1208 L615 1202 L606 1194 L600 1182 L598 1161 L588 1151 L521 1150 L494 1132 L451 1129 L424 1116 L413 1106 L398 1082 L385 1014 L378 1007 L367 1003Z" fill="#000" opacity=".35" transform="translate(40 40)"/>
<path d="M346 1007 L329 1026 L319 1049 L315 1068 L317 1145 L323 1173 L358 1295 L358 1333 L355 1362 L348 1388 L305 1490 L277 1576 L276 1654 L300 1712 L355 1757 L388 1775 L404 1781 L475 1795 L584 1801 L666 1798 L720 1787 L763 1768 L788 1751 L814 1721 L829 1687 L835 1650 L832 1589 L816 1525 L803 1491 L762 1406 L751 1366 L753 1323 L783 1237 L790 1207 L790 1156 L781 1127 L773 1118 L762 1113 L753 1112 L738 1117 L729 1131 L720 1165 L713 1179 L700 1194 L687 1203 L665 1210 L629 1208 L615 1202 L606 1194 L600 1182 L598 1161 L588 1151 L521 1150 L494 1132 L451 1129 L424 1116 L413 1106 L398 1082 L385 1014 L378 1007 L367 1003Z" fill="url(#redb)" stroke="#5e0f0c" stroke-width="7" stroke-linejoin="round"/>

<path d="M759 1135 L755 1135 L752 1139 L744 1175 L728 1204 L704 1224 L689 1231 L669 1236 L638 1234 L608 1223 L584 1231 L516 1230 L508 1226 L503 1219 L502 1183 L498 1176 L481 1168 L471 1168 L464 1176 L464 1188 L472 1223 L475 1259 L473 1299 L462 1347 L432 1425 L426 1458 L426 1485 L430 1506 L440 1527 L450 1538 L458 1540 L467 1537 L469 1544 L475 1547 L482 1542 L485 1531 L494 1525 L611 1526 L618 1530 L623 1539 L630 1540 L641 1548 L668 1550 L705 1564 L743 1594 L771 1620 L780 1625 L793 1626 L802 1621 L807 1611 L807 1590 L802 1564 L786 1518 L737 1406 L728 1366 L728 1335 L732 1313 L759 1243 L771 1197 L770 1164 L766 1148Z" fill="#fbfbf8" stroke="#c4bfb0" stroke-width="4" stroke-linejoin="round"/><circle cx="754" cy="1142" r="4.5" fill="#9c9c9c"/><circle cx="668" cy="1246" r="4.5" fill="#9c9c9c"/><circle cx="515" cy="1238" r="4.5" fill="#9c9c9c"/><circle cx="473" cy="1178" r="4.5" fill="#9c9c9c"/><circle cx="456" cy="1530" r="4.5" fill="#9c9c9c"/><circle cx="616" cy="1515" r="4.5" fill="#9c9c9c"/><circle cx="797" cy="1612" r="4.5" fill="#9c9c9c"/><circle cx="717" cy="1369" r="4.5" fill="#9c9c9c"/>
<g transform="rotate(0 560 1296)"><rect x="512" y="1283" width="96" height="26" rx="13" fill="#fbfaf4" stroke="#b3ac99" stroke-width="2.5"/><circle cx="524" cy="1296" r="4.5" fill="#8d8d8d"/><circle cx="538" cy="1296" r="4.5" fill="#8d8d8d"/><circle cx="553" cy="1296" r="4.5" fill="#8d8d8d"/><circle cx="567" cy="1296" r="4.5" fill="#8d8d8d"/><circle cx="582" cy="1296" r="4.5" fill="#8d8d8d"/><circle cx="596" cy="1296" r="4.5" fill="#8d8d8d"/></g><g transform="rotate(0 560 1372)"><rect x="512" y="1359" width="96" height="26" rx="13" fill="#fbfaf4" stroke="#b3ac99" stroke-width="2.5"/><circle cx="524" cy="1372" r="4.5" fill="#8d8d8d"/><circle cx="538" cy="1372" r="4.5" fill="#8d8d8d"/><circle cx="553" cy="1372" r="4.5" fill="#8d8d8d"/><circle cx="567" cy="1372" r="4.5" fill="#8d8d8d"/><circle cx="582" cy="1372" r="4.5" fill="#8d8d8d"/><circle cx="596" cy="1372" r="4.5" fill="#8d8d8d"/></g><g transform="rotate(12 566 1474)"><rect x="518" y="1461" width="96" height="26" rx="13" fill="#fbfaf4" stroke="#b3ac99" stroke-width="2.5"/><circle cx="530" cy="1474" r="4.5" fill="#8d8d8d"/><circle cx="544" cy="1474" r="4.5" fill="#8d8d8d"/><circle cx="559" cy="1474" r="4.5" fill="#8d8d8d"/><circle cx="573" cy="1474" r="4.5" fill="#8d8d8d"/><circle cx="588" cy="1474" r="4.5" fill="#8d8d8d"/><circle cx="602" cy="1474" r="4.5" fill="#8d8d8d"/></g><rect x="488" y="1534" width="130" height="64" rx="5" fill="url(#chrome)" stroke="#666" stroke-width="2.5"/><rect x="496" y="1546" width="14" height="30" rx="3" fill="#7d838b"/><rect x="516" y="1546" width="14" height="30" rx="3" fill="#7d838b"/><rect x="535" y="1546" width="14" height="30" rx="3" fill="#7d838b"/><rect x="554" y="1546" width="14" height="30" rx="3" fill="#7d838b"/><rect x="574" y="1546" width="14" height="30" rx="3" fill="#7d838b"/><rect x="594" y="1546" width="14" height="30" rx="3" fill="#7d838b"/><line x1="690" y1="1424" x2="730" y2="1454" stroke="#333" stroke-width="9" stroke-linecap="round"/><circle cx="712" cy="1440" r="9" fill="#fbfaf4" stroke="#999" stroke-width="2"/><circle cx="644" cy="1492" r="19" fill="#f6f3ea" stroke="#b3ac99" stroke-width="2.5"/><circle cx="644" cy="1492" r="8" fill="#e6e1d4"/><circle cx="716" cy="1536" r="19" fill="#f6f3ea" stroke="#b3ac99" stroke-width="2.5"/><circle cx="716" cy="1536" r="8" fill="#e6e1d4"/><circle cx="776" cy="1586" r="19" fill="#f6f3ea" stroke="#b3ac99" stroke-width="2.5"/><circle cx="776" cy="1586" r="8" fill="#e6e1d4"/><g transform="translate(714 1652) rotate(38)"><ellipse rx="52" ry="27" fill="url(#chrome)" stroke="#666" stroke-width="2.5"/><ellipse rx="17" ry="13" fill="#1a1a1a"/></g>
<path d="M668 88 L647 79 L613 80 L597 87 L578 105 L560 148 L539 210 L533 221 L527 243 L508 286 L486 350 L485 363 L492 374 L503 377 L520 373 L543 375 L551 372 L567 372 L596 378 L603 375 L613 362 L637 346 L654 340 L669 338 L678 333 L679 304 L660 248 L641 216 L635 201 L638 186 L646 179 L676 162 L689 144 L691 129 L689 116 L682 101Z" fill="url(#maple)" stroke="#a88650" stroke-width="4" stroke-linejoin="round"/>
<rect x="499" y="380" width="106" height="870" rx="6" fill="url(#maple)" stroke="#a88650" stroke-width="3"/>
<rect x="501" y="390" width="102" height="12" fill="#f4efe2"/>
<line x1="501" y1="463" x2="603" y2="463" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="523" x2="603" y2="523" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="581" x2="603" y2="581" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="635" x2="603" y2="635" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="686" x2="603" y2="686" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="735" x2="603" y2="735" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="780" x2="603" y2="780" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="824" x2="603" y2="824" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="864" x2="603" y2="864" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="903" x2="603" y2="903" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="939" x2="603" y2="939" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="973" x2="603" y2="973" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1005" x2="603" y2="1005" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1036" x2="603" y2="1036" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1064" x2="603" y2="1064" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1092" x2="603" y2="1092" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1117" x2="603" y2="1117" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1141" x2="603" y2="1141" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1164" x2="603" y2="1164" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1186" x2="603" y2="1186" stroke="#9c8a62" stroke-width="5"/><line x1="501" y1="1206" x2="603" y2="1206" stroke="#9c8a62" stroke-width="5"/><circle cx="552" cy="552" r="9" fill="#1b1b1b"/><circle cx="552" cy="661" r="9" fill="#1b1b1b"/><circle cx="552" cy="758" r="9" fill="#1b1b1b"/><circle cx="552" cy="844" r="9" fill="#1b1b1b"/><circle cx="552" cy="1050" r="9" fill="#1b1b1b"/><circle cx="552" cy="1104" r="9" fill="#1b1b1b"/><circle cx="552" cy="1153" r="9" fill="#1b1b1b"/><circle cx="552" cy="1196" r="9" fill="#1b1b1b"/><circle cx="534" cy="956" r="9" fill="#1b1b1b"/><circle cx="570" cy="956" r="9" fill="#1b1b1b"/><line x1="550" y1="128" x2="590" y2="137" stroke="#a7abb1" stroke-width="7"/><rect x="533" y="106" width="30" height="34" rx="13" fill="url(#chrome)" stroke="#777" stroke-width="2" transform="rotate(-12 550 120)"/><line x1="535" y1="168" x2="576" y2="178" stroke="#a7abb1" stroke-width="7"/><rect x="518" y="146" width="30" height="34" rx="13" fill="url(#chrome)" stroke="#777" stroke-width="2" transform="rotate(-12 535 160)"/><line x1="520" y1="208" x2="561" y2="220" stroke="#a7abb1" stroke-width="7"/><rect x="503" y="186" width="30" height="34" rx="13" fill="url(#chrome)" stroke="#777" stroke-width="2" transform="rotate(-12 520 200)"/><line x1="504" y1="248" x2="546" y2="261" stroke="#a7abb1" stroke-width="7"/><rect x="487" y="226" width="30" height="34" rx="13" fill="url(#chrome)" stroke="#777" stroke-width="2" transform="rotate(-12 504 240)"/><line x1="490" y1="290" x2="530" y2="300" stroke="#a7abb1" stroke-width="7"/><rect x="473" y="268" width="30" height="34" rx="13" fill="url(#chrome)" stroke="#777" stroke-width="2" transform="rotate(-12 490 282)"/><line x1="474" y1="330" x2="515" y2="342" stroke="#a7abb1" stroke-width="7"/><rect x="457" y="308" width="30" height="34" rx="13" fill="url(#chrome)" stroke="#777" stroke-width="2" transform="rotate(-12 474 322)"/><circle cx="590" cy="137" r="11" fill="url(#chromeR)" stroke="#666" stroke-width="2"/><circle cx="590" cy="137" r="4" fill="#555"/><circle cx="576" cy="178" r="11" fill="url(#chromeR)" stroke="#666" stroke-width="2"/><circle cx="576" cy="178" r="4" fill="#555"/><circle cx="561" cy="220" r="11" fill="url(#chromeR)" stroke="#666" stroke-width="2"/><circle cx="561" cy="220" r="4" fill="#555"/><circle cx="546" cy="261" r="11" fill="url(#chromeR)" stroke="#666" stroke-width="2"/><circle cx="546" cy="261" r="4" fill="#555"/><circle cx="530" cy="300" r="11" fill="url(#chromeR)" stroke="#666" stroke-width="2"/><circle cx="530" cy="300" r="4" fill="#555"/><circle cx="515" cy="342" r="11" fill="url(#chromeR)" stroke="#666" stroke-width="2"/><circle cx="515" cy="342" r="4" fill="#555"/><rect x="574" y="290" width="26" height="10" rx="4" fill="url(#chrome)"/>
<polyline points="590,137 529,398 503,1572" fill="none" stroke="#f1f3f5" stroke-width="2.2"/><polyline points="576,178 538,398 522,1572" fill="none" stroke="#f1f3f5" stroke-width="2.2"/><polyline points="561,220 547,398 542,1572" fill="none" stroke="#f1f3f5" stroke-width="2.2"/><polyline points="546,261 557,398 562,1572" fill="none" stroke="#f1f3f5" stroke-width="2.2"/><polyline points="530,300 566,398 581,1572" fill="none" stroke="#f1f3f5" stroke-width="2.2"/><polyline points="515,342 575,398 600,1572" fill="none" stroke="#f1f3f5" stroke-width="2.2"/>
`;
function artSettings(g){
  const W=320, H=346, mode=Math.min(2,g[0]|0), F=FONT_SANS;
  const MODES=["STUDIO DIRECT","AMP FRONT","AMP REAR"];
  let c=DEFS+`<defs>
<linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2330"/><stop offset="1" stop-color="#0d1016"/></linearGradient>
<radialGradient id="spot" cx=".5" cy=".15" r=".8"><stop offset="0" stop-color="#ffd58a" stop-opacity=".22"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
<linearGradient id="plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f0de"/><stop offset="1" stop-color="#ddcfab"/></linearGradient>
<linearGradient id="unit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d44"/><stop offset="1" stop-color="#16181c"/></linearGradient>
<linearGradient id="lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff1ff"/><stop offset="1" stop-color="#a9c8e6"/></linearGradient>
<linearGradient id="tolex" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2b2e"/><stop offset="1" stop-color="#111113"/></linearGradient>
<pattern id="grl" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#3b3226"/><path d="M0 4L4 0" stroke="#5a4a36" stroke-width=".9"/></pattern>
</defs>`;
  const parts={}; let mark=c.length; const top=c; const cut=n=>{ parts[n]=c.slice(mark); mark=c.length; };
  // room
  c+=`<rect x="0" y="0" width="${W}" height="150" rx="10" fill="url(#room)"/><rect x="0" y="0" width="${W}" height="150" rx="10" fill="url(#spot)"/>`;
  c+=`<path d="M0 130H${W}" stroke="#2a303c" stroke-width="1"/><rect x="0" y="130" width="${W}" height="20" fill="#0a0c10" opacity=".6"/>`;
  c+=GUITAR_DEFS+`<g transform="translate(46 91) rotate(8) scale(.064) translate(-554 -940)">${GUITAR}</g>`;
  c+=`<g transform="translate(0 22)">`;
  // floor unit
  const ux=92, uy=76, uw=78, uh=30;
  c+=`<g><rect x="${ux}" y="${uy}" width="${uw}" height="${uh}" rx="4" fill="url(#unit)" stroke="#000" stroke-width=".8"/>
<rect x="${ux+6}" y="${uy+4}" width="34" height="11" rx="1.5" fill="url(#lcd)"/><text x="${ux+23}" y="${uy+12}" text-anchor="middle" font-size="6.8" font-weight="800" font-family="${F}" fill="#29435e">${["STUDIO","FRONT","REAR"][mode]}</text>
${[0,1,2,3].map(i=>`<circle cx="${ux+48+i*7}" cy="${uy+9}" r="2.4" fill="url(#blackR)"/>`).join("")}
${[0,1,2,3].map(i=>`<circle cx="${ux+12+i*18}" cy="${uy+23}" r="3.6" fill="url(#chromeR)"/>`).join("")}</g>`;
  // cable guitar → unit
  c+=`<path d="M50 116 C58 128 78 120 ${ux} ${uy+20}" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/><path class="flow" d="M50 116 C58 128 78 120 ${ux} ${uy+20}" fill="none" stroke="#f0a030" stroke-width="1.3" stroke-linecap="round"/>`;
  // destination
  let dest="", end="";
  if (mode===0){
    const mon=(x)=>`<g transform="translate(${x} 34)"><rect width="34" height="54" rx="3" fill="#1b1d22" stroke="#000"/><rect x="2" y="2" width="30" height="50" rx="2" fill="url(#unit)"/>
<circle cx="17" cy="14" r="5" fill="#0c0c0e" stroke="#555" stroke-width=".6"/><circle cx="17" cy="14" r="2" fill="url(#chromeR)"/>
<circle cx="17" cy="35" r="12" fill="#0c0c0e" stroke="#666" stroke-width=".8"/><circle class="pulse" cx="17" cy="35" r="8.5" fill="url(#blackR)"/><circle cx="17" cy="35" r="3" fill="#2a2c31"/>
<rect x="13" y="56" width="8" height="18" fill="#2a2d33"/><rect x="5" y="72" width="24" height="3" rx="1" fill="#2a2d33"/></g>`;
    dest=mon(206)+mon(268)+`<path d="M238 92 L238 98" stroke="none"/>`;
    end=`<path d="M${ux+uw} ${uy+12} C196 84 200 96 223 88" fill="none" stroke="#111" stroke-width="3"/><path class="flow" d="M${ux+uw} ${uy+12} C196 84 200 96 223 88" fill="none" stroke="#f0a030" stroke-width="1.3"/>
<path d="M${ux+uw} ${uy+16} C230 104 270 104 285 88" fill="none" stroke="#111" stroke-width="3"/><path class="flow" d="M${ux+uw} ${uy+16} C230 104 270 104 285 88" fill="none" stroke="#f0a030" stroke-width="1.3"/>`;
  } else {
    const ax=200, ay=24, aw=104, ah=84;
    if (mode===1){
      dest=`<g><rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" rx="5" fill="url(#tolex)" stroke="#000"/>
<rect x="${ax+6}" y="${ay+5}" width="${aw-12}" height="16" rx="2" fill="url(#plate)"/>
<circle cx="${ax+13}" cy="${ay+13}" r="3" fill="#111" stroke="url(#chrome)" stroke-width="1.4"/>
${[0,1,2,3,4].map(i=>`<circle cx="${ax+32+i*13}" cy="${ay+13}" r="3.4" fill="url(#creamR)" stroke="#6e6350" stroke-width=".5"/>`).join("")}
<rect x="${ax+6}" y="${ay+25}" width="${aw-12}" height="${ah-31}" rx="3" fill="url(#grl)" stroke="#000" stroke-width=".6"/>
<rect x="${ax+aw/2-12}" y="${ay+ah-12}" width="24" height="4" rx="1" fill="url(#chrome)"/>
<rect x="${ax+aw/2-14}" y="${ay-4}" width="28" height="5" rx="2.5" fill="#111"/></g>`;
      end=`<path d="M${ux+uw} ${uy+14} C188 96 180 40 ${ax+13} ${ay+13}" fill="none" stroke="#111" stroke-width="3"/><path class="flow" d="M${ux+uw} ${uy+14} C188 96 180 40 ${ax+13} ${ay+13}" fill="none" stroke="#f0a030" stroke-width="1.3"/>
<text x="${ax+13}" y="${ay+30}" text-anchor="middle" font-size="6.8" font-weight="800" font-family="${F}" fill="#f0a030">INPUT</text>`;
    } else {
      dest=`<g><rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" rx="5" fill="url(#tolex)" stroke="#000"/>
<rect x="${ax+6}" y="${ay+6}" width="${aw-12}" height="26" rx="2" fill="#1a1b1e" stroke="#3a3c42"/>
${[["SEND",ax+22],["RETURN",ax+50],["SPK",ax+80]].map(([t,x])=>`<circle cx="${x}" cy="${ay+16}" r="3.2" fill="#0a0a0a" stroke="url(#chrome)" stroke-width="1.4"/><text x="${x}" y="${ay+28}" text-anchor="middle" font-size="6.2" font-weight="700" font-family="${F}" fill="${t==="RETURN"?"#f0a030":"#9aa0aa"}">${t}</text>`).join("")}
<rect x="${ax+6}" y="${ay+36}" width="${aw-12}" height="${ah-42}" rx="3" fill="#0c0d0f" stroke="#2a2c31"/>
${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${ax+12+i*10.5}" y="${ay+42}" width="5" height="${ah-54}" rx="2" fill="#1c1e22"/>`).join("")}
<rect x="${ax+aw/2-14}" y="${ay-4}" width="28" height="5" rx="2.5" fill="#111"/></g>`;
      end=`<path d="M${ux+uw} ${uy+14} C206 118 ${ax+50} 96 ${ax+50} ${ay+19}" fill="none" stroke="#111" stroke-width="3"/><path class="flow" d="M${ux+uw} ${uy+14} C206 118 ${ax+50} 96 ${ax+50} ${ay+19}" fill="none" stroke="#f0a030" stroke-width="1.3"/>`;
    }
  }
  c+=dest+end;
  c+=`</g>`;
  c+=`<text x="12" y="16" font-size="8.5" font-weight="800" letter-spacing="1.2" font-family="${F}" fill="#f0a030">${MODES[mode]}</text>`;
  c+=`<text x="12" y="26" font-size="8.1" font-family="${F}" fill="#8d93a0">${["into a desk, interface or FRFR monitors","into the front input of a guitar amp","into the FX return of a guitar amp"][mode]}</text>`;
  cut("scene");
  c+=`<g transform="translate(0 22)">`;
  // cream panel: EQ knobs + MIDI box
  c+=`<rect x="0" y="134" width="186" height="94" rx="10" fill="url(#plate)" stroke="#bfae84"/>`;
  c+=`<text x="12" y="148" font-size="8.8" font-weight="800" letter-spacing="1" font-family="${F}" fill="#6e5d3a">OUTPUT EQ</text>`;
  ["LOW","MID","M-FREQ","HIGH"].forEach((t,i)=>{ const x=30+i*42, y=180, v=g[1+i]|0, a=knobAngle(v,0,100);
    c+=`<g transform="translate(${x} ${y})">${[...Array(11)].map((_,k)=>`<line x1="0" y1="-17" x2="0" y2="${k%5?-15:-14}" stroke="#8a7a58" stroke-width=".8" transform="rotate(${-135+27*k})"/>`).join("")}
<ellipse cx="1" cy="4" rx="12" ry="11" fill="#000" opacity=".25"/><g transform="rotate(${a.toFixed(1)})"><circle r="12" fill="url(#blackR)"/><circle r="8" fill="url(#chromeR)" opacity=".9"/><line x1="0" y1="-3" x2="0" y2="-11" stroke="#f0a030" stroke-width="2" stroke-linecap="round"/></g></g>
<text x="${x}" y="${y+24}" text-anchor="middle" font-size="8.1" font-weight="800" font-family="${F}" fill="#4a3d24">${t}</text><text x="${x}" y="${y+32}" text-anchor="middle" font-size="8.1" font-family="${F}" fill="#8a7a58">${v}</text>`; });
  c+=`</g>`; cut("eq"); c+=`<g transform="translate(0 22)">`;
  // MIDI box
  const mx=192, my=142;
  c+=`<rect x="${mx}" y="${my}" width="120" height="46" rx="6" fill="#23252b" stroke="#0e0f12"/>`;
  c+=`<g transform="translate(${mx+18} ${my+22})"><circle r="11" fill="url(#chromeR)"/><circle r="8.5" fill="#0b0b0c"/>${[-60,-30,0,30,60].map(d=>`<circle cx="${(Math.sin(d*Math.PI/180)*5.4).toFixed(1)}" cy="${(-Math.cos(d*Math.PI/180)*5.4).toFixed(1)}" r="1" fill="#c9cdd3"/>`).join("")}<rect x="-1.2" y="6" width="2.4" height="2" fill="#c9cdd3"/></g>`;
  c+=`<text x="${mx+18}" y="${my+41.5}" text-anchor="middle" font-size="7.4" font-weight="800" font-family="${F}" fill="#9aa0aa">MIDI</text>`;
  c+=`<rect x="${mx+36}" y="${my+10}" width="40" height="22" rx="2" fill="#0c1a10" stroke="#000"/><text x="${mx+56}" y="${my+26}" text-anchor="middle" font-size="12.0" font-weight="800" font-family="Menlo,monospace" fill="#5dff8a" style="filter:drop-shadow(0 0 2px #5dff8a)">${(g[13]|0)?"CH"+String(g[13]|0).padStart(2,"0"):"OMNI"}</text>`;
  const lamp=(x,y,on,t)=>`<circle cx="${x}" cy="${y}" r="3.4" fill="${on?"url(#ledOn)":"url(#ledOff)"}" ${on?'style="filter:drop-shadow(0 0 3px #ff3b30)"':""}/><text x="${x+6}" y="${y+2}" font-size="7.4" font-weight="700" font-family="${F}" fill="${on?"#f2f2f2":"#6b707a"}">${t}</text>`;
  c+=lamp(mx+84,my+14,g[14],"PC IN")+lamp(mx+84,my+28,g[15],"PC OUT");
  c+=`</g>`; cut("midi");
  // ----- lower row: PARA FOLLOW (knob memory) and REVERB FREEZE (ice) -----
  const pf=!!g[5], hold=!!g[16], ty=258, th=84;
  { // own design: a knob with a "memory pin" – the pedal remembers where you left each knob
    const x0=4, w=154, acc=pf?"#f0a030":"#6b707a", cx=x0+44, cy=ty+44;
    c+=`<rect x="${x0}" y="${ty}" width="${w}" height="${th}" rx="8" fill="${pf?"#2a2218":"#1b1d22"}" stroke="#000"/>`;
    // scale arc
    c+=`<path d="M${(cx-24.7).toFixed(1)} ${(cy+14.2).toFixed(1)} A28.5 28.5 0 1 1 ${(cx+24.7).toFixed(1)} ${(cy+14.2).toFixed(1)}" fill="none" stroke="#3a3e47" stroke-width="3" stroke-linecap="round"/>`;
    const ang=pf?40:-40, ghost=-40, pt=(a,r)=>[(cx+Math.sin(a*Math.PI/180)*r).toFixed(1),(cy-Math.cos(a*Math.PI/180)*r).toFixed(1)];
    if (pf){ const [ax,ay]=pt(ghost,28.5),[bx,by]=pt(ang,28.5); c+=`<path d="M${ax} ${ay} A28.5 28.5 0 0 1 ${bx} ${by}" fill="none" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>`; }
    // memory pin at the remembered position
    { const [px,py]=pt(ang,36); c+=`<g transform="translate(${px} ${py}) rotate(${ang})"><path d="M0 4 L-4 -3 A4.5 4.5 0 1 1 4 -3 Z" fill="${acc}" stroke="#000" stroke-width=".6"/><circle cy="-4" r="1.6" fill="#1b1d22"/></g>`; }
    // knob
    c+=`<circle cx="${cx}" cy="${cy+2}" r="19" fill="#000" opacity=".35"/><g transform="translate(${cx} ${cy}) rotate(${ang})"><circle r="19" fill="url(#blackR)"/><circle r="13" fill="url(#chromeR)" opacity=".85"/><line x1="0" y1="-5" x2="0" y2="-17" stroke="${acc}" stroke-width="2.6" stroke-linecap="round"/></g>`;
    // text + switch
    const tx=x0+86;
    c+=`<text x="${tx}" y="${ty+24}" font-size="10" font-weight="800" letter-spacing=".8" font-family="${F}" fill="${pf?"#f6e7c8":"#c9ced6"}">PARA</text><text x="${tx}" y="${ty+36}" font-size="10" font-weight="800" letter-spacing=".8" font-family="${F}" fill="${pf?"#f6e7c8":"#c9ced6"}">FOLLOW</text>`;
    c+=`<text x="${tx}" y="${ty+48}" font-size="6.6" font-family="${F}" fill="#8d93a0">remembers where</text><text x="${tx}" y="${ty+56}" font-size="6.6" font-family="${F}" fill="#8d93a0">you left each knob</text>`;
    c+=`<rect x="${tx}" y="${ty+62}" width="34" height="14" rx="7" fill="${pf?"#f0a030":"#3a3e47"}"/><circle cx="${pf?tx+27:tx+7}" cy="${ty+69}" r="5.2" fill="#fff"/><text x="${pf?tx+11:tx+23}" y="${ty+71.6}" text-anchor="middle" font-size="6.6" font-weight="800" font-family="${F}" fill="${pf?"#1a1205":"#c9ced6"}">${pf?"ON":"OFF"}</text>`;
  }
  cut("para");
  { const x0=162, w=154, cx=x0+52, cy=ty+44;
    c+=`<defs><linearGradient id="icebg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hold?"#e9f9ff":"#262931"}"/><stop offset="1" stop-color="${hold?"#86cfee":"#15171b"}"/></linearGradient>
<linearGradient id="fzp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b55c9"/><stop offset="1" stop-color="#3a2a7c"/></linearGradient>
<linearGradient id="ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".5" stop-color="#bfeaff" stop-opacity=".45"/><stop offset="1" stop-color="#6cc0ea" stop-opacity=".7"/></linearGradient></defs>`;
    c+=`<rect x="${x0}" y="${ty}" width="${w}" height="${th}" rx="8" fill="url(#icebg)" stroke="${hold?"#8fd3f0":"#000"}"/>`;
    // sound waves on both sides of the pedal: jagged ice crystals when frozen, soft pulsing arcs otherwise
    const wcol=hold?"#3a95cf":"#f0a030";
    [12,19,26].forEach((d,i)=>{ [-1,1].forEach(sd=>{
      const x=cx+sd*(16+d*.55), r=12+d*.55;
      const arc=hold
        ? `M${x} ${cy-r} l${sd*3} 4 l${-sd*2} 4 l${sd*4} 5 l${-sd*2} 4 l${sd*2} 4 l${-sd*3} 4 l${sd*2} 4 l${-sd*4} 5`
        : `M${x} ${cy-r} Q${x+sd*r*.55} ${cy} ${x} ${cy+r}`;
      c+=`<path d="${arc}" fill="none" stroke="${wcol}" stroke-width="${hold?1.6:2}" stroke-linecap="round" stroke-linejoin="round" opacity="${(1-i*.25).toFixed(2)}" class="${hold?"":"pulse"}" style="animation-delay:${i*.25}s"/>`; }); });
    // the pedal
    const px=cx-17, py=cy-27;
    c+=`<g><rect x="${px+2}" y="${py+3}" width="34" height="54" rx="5" fill="#000" opacity=".35"/>
<rect x="${px}" y="${py}" width="34" height="54" rx="5" fill="url(#fzp)" stroke="#1d1440"/>
${[0,1].map(i=>`<circle cx="${px+10+i*14}" cy="${py+10}" r="4.4" fill="url(#blackR)"/><line x1="${px+10+i*14}" y1="${py+10}" x2="${px+10+i*14+(i?2.5:-2.5)}" y2="${py+6.5}" stroke="#fff" stroke-width="1"/>`).join("")}
<text x="${px+17}" y="${py+27}" text-anchor="middle" font-size="6" font-weight="900" letter-spacing=".6" font-family="${F}" fill="#efeaff">FREEZE</text>
<circle cx="${px+17}" cy="${py+34}" r="1.8" fill="${hold?"#7fd3ff":"#ff3b30"}" style="filter:drop-shadow(0 0 2px ${hold?"#7fd3ff":"#ff3b30"})"/>
<circle cx="${px+17}" cy="${py+45}" r="6" fill="url(#chromeR)" stroke="#555" stroke-width=".5"/></g>`;
    if (hold){
      c+=`<rect x="${px-4}" y="${py-4}" width="42" height="62" rx="7" fill="url(#ice)" stroke="#fff" stroke-width="1.2"/>
<path d="M${px} ${py+2} L${px+20} ${py+2}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/><path d="M${px} ${py+2} L${px} ${py+30}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/>
<path d="M${px+24} ${py+16} l6 5 l-3 6 l5 4 M${px+6} ${py+40} l6 -3 l4 6" stroke="#fff" stroke-width=".8" fill="none" opacity=".85"/>
${[0,1,2,3,4].map(i=>{ const x=px-1+i*9, h=4+((i*5)%3)*2.5; return `<path d="M${x-2.4} ${py+57} L${x} ${py+57+h} L${x+2.4} ${py+57}Z" fill="#fff" opacity=".9"/>`; }).join("")}`;
      c+=[0,1,2,3,4,5,6,7,8].map(i=>{ const x=x0+10+i*16.5, h=6+((i*7)%5)*2.4; return `<path d="M${x-4} ${ty+1} L${x} ${ty+1+h} L${x+4} ${ty+1}Z" fill="#ffffff" opacity=".9"/>`; }).join("");
      c+=[[x0+120,ty+24,4.2],[x0+144,ty+56,3.4],[x0+12,ty+66,3],[x0+96,ty+70,2.6]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y})"><g class="twinkle" style="animation-delay:${i*.6}s">${[0,60,120].map(a=>`<line x1="0" y1="${-r}" x2="0" y2="${r}" stroke="#fff" stroke-width="1" transform="rotate(${a})"/>`).join("")}</g></g>`).join("");
    }
    c+=`<text x="${x0+104}" y="${ty+36}" font-size="7.5" font-weight="800" letter-spacing=".8" font-family="${F}" fill="${hold?"#14507e":"#c9ced6"}">REVERB</text>
<text x="${x0+104}" y="${ty+46}" font-size="7.5" font-weight="800" letter-spacing=".8" font-family="${F}" fill="${hold?"#14507e":"#c9ced6"}">FREEZE</text>
<rect x="${x0+104}" y="${ty+52}" width="30" height="12" rx="6" fill="${hold?"#2a7fb8":"#3a3d44"}"/><text x="${x0+119}" y="${ty+60.6}" text-anchor="middle" font-size="7" font-weight="800" font-family="${F}" fill="#fff">${hold?"ON":"OFF"}</text>`;
  }
  cut("hold");
  const crop=(n,x,y,w,h,cls)=>{ const p="s"+(++svgSeq)+"_"; let inner=(top+parts[n]).replace(/id="([^"]+)"/g,(m,i)=>`id="${p}${i}"`).replace(/url\(#([^)]+)\)/g,(m,i)=>`url(#${p}${i})`);
    return `<svg xmlns="${SVGNS}" viewBox="${x} ${y} ${w} ${h}" class="art art-set ${cls||""}" role="img">${inner}</svg>`; };
  return { scene:crop("scene",0,0,320,150), eq:crop("eq",-2,154,190,98,"art-eq"), midi:crop("midi",188,162,128,50,"art-sm"), para:crop("para",2,256,158,88,"art-tile"), hold:crop("hold",160,256,158,88,"art-tile") };
}

// ===== USB levels + routing mode =====
function artUsb(g){
  // follows the routing diagrams in the Trident manual / editor (Normal, Reamp, Dry Out)
  const W=320, H=176, F=FONT_SANS, rm=(g[8]&0x0F)%3, rec=g[6]|0, play=g[7]|0;
  const RM=["NORMAL","DRY OUT","REAMP"], col="#f0a030", dry="#7fd3ff", pb="#b7a3ff", off="#3a3e47";
  let c=DEFS+`<defs><linearGradient id="ub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20242d"/><stop offset="1" stop-color="#101217"/></linearGradient>
<linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a3a"/><stop offset="1" stop-color="#0e1520"/></linearGradient>
<marker id="ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L6 3L0 6Z" fill="context-stroke"/></marker></defs>`;
  c+=`<rect width="${W}" height="${H}" rx="10" fill="url(#ub)"/>`;
  c+=`<text x="12" y="17" font-size="9.5" font-weight="800" letter-spacing="1.2" font-family="${F}" fill="${col}">USB ROUTING · ${RM[rm]}</text>`;
  c+=`<text x="12" y="29" font-size="7.6" font-family="${F}" fill="#c9ced6">${["The computer records the finished sound and plays back into the outputs.","The computer records only the clean guitar (DI) – for re-amping later.","A clean DI track from the computer goes through the pedal's effects."][rm]}</text>`;
  // computer bar on top
  const cy=38; c+=`<rect x="70" y="${cy}" width="180" height="22" rx="4" fill="#2b2e35" stroke="#000"/><rect x="73" y="${cy+3}" width="174" height="16" rx="2" fill="url(#scr)"/><text x="160" y="${cy+14}" text-anchor="middle" font-size="8" font-weight="800" letter-spacing="1" font-family="${F}" fill="#e6eefb">COMPUTER (USB)</text>`;
  // main signal row
  const ry=118, gOn=rm!==2;
  c+=GUITAR_DEFS+`<g opacity="${gOn?1:.28}"><g transform="translate(26 ${ry-8}) rotate(-6) scale(.036) translate(-554 -940)">${GUITAR}</g></g>`;
  c+=`<text x="26" y="${ry-38}" text-anchor="middle" font-size="7.4" font-weight="700" font-family="${F}" fill="${gOn?"#c9ced6":"#8d93a0"}">${gOn?"Guitar":"not used"}</text>`;
  // effect chain box
  const ex=104, ew=96; c+=`<rect x="${ex}" y="${ry-17}" width="${ew}" height="34" rx="6" fill="#2e3138" stroke="#000"/>`+[0,1,2,3,4].map(i=>`<rect x="${ex+8+i*17.5}" y="${ry-11}" width="13" height="13" rx="2.5" fill="${["#c0392b","#2f8f5b","#3a6fb0","#d08a2e","#7b4fb0"][i]}"/>`).join("")+`<text x="${ex+ew/2}" y="${ry+12}" text-anchor="middle" font-size="7.2" font-weight="800" font-family="${F}" fill="#e6eefb">EFFECT CHAIN</text>`;
  // output (speaker)
  const ox=268; c+=`<rect x="${ox}" y="${ry-18}" width="36" height="36" rx="4" fill="#3a2a1e" stroke="#000"/><circle cx="${ox+18}" cy="${ry}" r="12" fill="#14161a" stroke="#555"/><circle cx="${ox+18}" cy="${ry}" r="4" fill="#2a2d33"/><text x="${ox+18}" y="${ry+30}" text-anchor="middle" font-size="7.4" font-weight="700" font-family="${F}" fill="#c9ced6">Outputs</text>`;
  const line=(x1,x2,on,cl)=>`<line x1="${x1}" y1="${ry}" x2="${x2}" y2="${ry}" stroke="${on?cl:off}" stroke-width="2.2" ${on?'marker-end="url(#ah)" class="flow"':""}/>`;
  c+=line(46,ex-4,gOn,col)+line(ex+ew+4,ox-4,true,col);
  // vertical USB arrows: up = recorded by the computer, down = coming from the computer
  const up=(x,cl,txt,anchor)=>`<line x1="${x}" y1="${ry-3}" x2="${x}" y2="${cy+26}" stroke="${cl}" stroke-width="2" marker-end="url(#ah)" class="flow"/><circle cx="${x}" cy="${ry}" r="2.6" fill="${cl}"/>`+lab(x,cl,txt,anchor);
  const down=(x,cl,txt,anchor)=>`<line x1="${x}" y1="${cy+24}" x2="${x}" y2="${ry-4}" stroke="${cl}" stroke-width="2" marker-end="url(#ah)" class="flow"/>`+lab(x,cl,txt,anchor);
  const lab=(x,cl,txt,anchor)=>{ const dx=anchor==="end"?-4:4; return txt.split("|").map((t,i)=>`<text x="${x+dx}" y="${cy+40+i*9}" text-anchor="${anchor}" font-size="7.4" font-weight="700" font-family="${F}" fill="${cl}">${t}</text>`).join(""); };
  if (rm===0) c+=up(222,col,"records|processed","end")+down(248,pb,"playback|from PC","start");
  else if (rm===1) c+=up(74,dry,"records|clean DI","start")+down(248,pb,"playback|from PC","start");
  else c+=down(74,dry,"DI track|from PC","start")+`<line x1="74" y1="${ry}" x2="${ex-4}" y2="${ry}" stroke="${dry}" stroke-width="2.2" marker-end="url(#ah)" class="flow"/>`+up(222,col,"records|re-amped sound","end");
  const meter=(x,y,label,v)=>{ const n=10, on=Math.round(v/100*n); return `<text x="${x}" y="${y+6}" font-size="7.6" font-weight="800" font-family="${F}" fill="#c9ced6">${label}</text>`+[...Array(n)].map((_,i)=>`<rect x="${x+28+i*6}" y="${y}" width="5" height="7" rx="1" fill="${i<on?(i>7?"#ff3b30":i>5?"#ffd23b":"#4cc38a"):"#2a2d33"}"/>`).join("")+`<text x="${x+28+n*6+4}" y="${y+6.2}" font-size="7.6" font-family="${F}" fill="#8d93a0">${v===50?"0 dB":(v>50?"+":"−")+Math.abs(v-50)}</text>`; };
  c+=meter(12,158,"REC",rec)+meter(12,168,"PLAY",play);
  c+=`<text x="${W-12}" y="164" text-anchor="end" font-size="7" font-family="${F}" fill="#8d93a0">REC = level to the computer</text><text x="${W-12}" y="173" text-anchor="end" font-size="7" font-family="${F}" fill="#8d93a0">PLAY = computer playback level</text>`;
  return svg(W,H,c,"art art-set art-usb");
}
// ===== expression pedal calibration =====
function artCal(mn,mx,live,step){
  const W=320,H=112,F=FONT_SANS, raw=step>0&&step<3, pt=live==null?(step===2?1:0):Math.min(1,live/100);
  const rock=rockerInner("#2b2d33","#f0a030",step===1?"HEEL DOWN":step===2?"TOE DOWN":"EXP",-(4+12*pt));
  let c=`<rect width="${W}" height="${H}" rx="10" fill="#15171c"/>`;
  c+=`<g transform="translate(-14 4) scale(.62)">${rock}</g>`;
  if (step===1||step===2){ const x=step===1?40:150; c+=`<g class="pulse"><path d="M${x} 18 v14 m-5 -5 l5 5 l5 -5" stroke="#f0a030" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`; }
  const bx=196, bw=112, by=50, X=v=>bx+bw*Math.max(0,Math.min(100,v))/100;
  c+=`<text x="${bx}" y="22" font-size="7.5" font-weight="800" letter-spacing=".8" font-family="${F}" fill="#f0a030">${step?"CALIBRATING "+Math.min(step,2)+"/2":"CALIBRATED RANGE"}</text>`;
  c+=`<rect x="${bx}" y="${by}" width="${bw}" height="8" rx="4" fill="#2a2d33"/><rect x="${X(mn)}" y="${by}" width="${Math.max(1,X(mx)-X(mn))}" height="8" rx="4" fill="#f0a030" opacity=".8"/>`;
  c+=`<line x1="${X(mn)}" y1="${by-6}" x2="${X(mn)}" y2="${by+14}" stroke="#4cc38a" stroke-width="1.6"/><text x="${X(mn)}" y="${by+24}" text-anchor="middle" font-size="7" font-family="${F}" fill="#4cc38a">${mn}</text>`;
  c+=`<line x1="${X(mx)}" y1="${by-6}" x2="${X(mx)}" y2="${by+14}" stroke="#ef6b6b" stroke-width="1.6"/><text x="${X(mx)}" y="${by+24}" text-anchor="middle" font-size="7" font-family="${F}" fill="#ef6b6b">${mx}</text>`;
  c+=`<text x="${bx}" y="${by-10}" font-size="5.5" font-family="${F}" fill="#8d93a0">0</text><text x="${bx+bw}" y="${by-10}" text-anchor="end" font-size="5.5" font-family="${F}" fill="#8d93a0">100</text>`;
  if (live!=null){ const v=raw?Math.min(100,Math.round(live)):Math.round(live/127*100); c+=`<circle cx="${X(v)}" cy="${by+4}" r="5" fill="#fff" stroke="#f0a030" stroke-width="2"/><text x="${X(v)}" y="${by+40}" text-anchor="middle" font-size="7" font-weight="800" font-family="${F}" fill="#fff">now ${v}</text>`; }
  else c+=`<text x="${bx}" y="${by+40}" font-size="6" font-family="${F}" fill="#8d93a0">move the pedal to see it here</text>`;
  return svg(W,H,c,"art art-set art-cal");
}
