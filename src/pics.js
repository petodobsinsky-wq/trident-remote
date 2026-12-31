// ---------- Pictures of the custom settings (NEW LIGHT 36) ----------
const PIC=(h,label,body)=>`<svg class="art" viewBox="0 0 500 ${h}" role="img" aria-label="${label}" text-anchor="middle" font-family="${FONT_SANS.replace(/"/g,"'")}"><rect x="1" y="1" width="498" height="${h-2}" rx="14" fill="#1b1f28" stroke="#3b4250"/>${body}</svg>`;
const PTX=(x,y,t,s=13,c="#dfe4ec",w=600,a="middle")=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="${w}" text-anchor="${a}">${t}</text>`;
const PBOX=(x,y,w,h,f,s,r=7)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}"/>`;
const PIR="#7fd6a2", PDRY="#ffb648", PNAM="#a78bea", PMUT="#8f97a6";
const picBox=(id,html)=>{ const d=el("div",{class:"artbox setart",...(id?{id}:{})}); d.innerHTML=html; return d; };
// OUTPUTS: which socket carries what
function outArt36(){
  const m=tp.out, off=gset&&gset[0]>0, jack=(x,y,n,c,t,sub)=>`<circle cx="${x}" cy="${y}" r="17" fill="#0c0e13" stroke="${c}" stroke-width="3"/>${n.startsWith("XLR")?[[-6,-4],[6,-4],[0,6]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="2.6" fill="${c}"/>`).join(""):`<circle cx="${x}" cy="${y}" r="7" fill="#1b1f28" stroke="${c}"/>`}`+PTX(x,y-26,n,12.5,"#e9edf4",700)+PTX(x,y+36,t,12,c,700)+(sub?PTX(x,y+51,sub,11,PMUT,500):"");
  const w=off?["NO IR",PDRY]:["WITH IR",PIR], d=["NO IR",PDRY], e=["leave empty",PMUT]; let R;
  if (m===1) R=[["XLR L",w,"to the PA"],["OUT 1",e,"same as XLR L"],["XLR R",e,"same as OUT 2"],["OUT 2",d,"to the stage amp"],["SEND",["FX LOOP",PMUT],"as usual"]];
  else if (m===2) R=[["XLR L",w,"to the PA"],["XLR R",w,"to the PA"],["OUT 1",w,"same as XLR L"],["OUT 2",w,"same as XLR R"],["SEND",d,"to the stage amp"]];
  else R=[["XLR L",w,"left"],["XLR R",w,"right"],["OUT 1",w,"left"],["OUT 2",w,"right"],["SEND",["FX LOOP",PMUT],"as usual"]];
  const xs=[52,151,250,349,448];
  const ph=(c,x)=>`<path d="M${x-13} 172 v-7 a13 13 0 0 1 26 0 v7" fill="none" stroke="#c9ced6" stroke-width="2.5"/><rect x="${x-17}" y="169" width="8" height="15" rx="3" fill="${c[0]}"/><rect x="${x+9}" y="169" width="8" height="15" rx="3" fill="${c[1]}"/>`;
  const pt=off?"Headphones: no IR":m===1?"Headphones: left ear with the IR, right ear without it":"Headphones: with the IR";
  return PIC(200,"Outputs of the pedal",(m===1?PBOX(6,20,193,120,"rgba(127,214,162,.07)","rgba(127,214,162,.45)",12)+PBOX(202,20,196,120,"rgba(255,182,72,.07)","rgba(255,182,72,.45)",12):"")+R.map(([n,[t,c],s],i)=>jack(xs[i],70,n,c,t,s)).join("")+ph([w[1],m===1?d[1]:w[1]],112)+PTX(142,180,pt,12.5,"#dfe4ec",600,"start"));
}
// PRESET TAILS
function tailsArt(on){
  const bars=[...Array(38)].map((_,i)=>{ const x=30+i*11.6, sw=i>=13, h=sw?on?56*Math.pow(.88,i-13):0:52+8*Math.sin(i*1.9); return h<2?"":`<rect x="${x}" y="${86-h}" width="7" height="${h}" rx="2.5" fill="${sw?PNAM:"#5f8fd6"}" opacity="${sw?.9:1}"/>`; }).join("");
  const nw=[...Array(25)].map((_,i)=>{ const h=20+6*Math.sin(i*1.7); return `<rect x="${30+(i+13)*11.6}" y="${128-h}" width="7" height="${h}" rx="2.5" fill="${PDRY}"/>`; }).join("");
  return PIC(160,"Preset tails "+(on?"on":"off"),bars+nw+`<path d="M178 14 V136" stroke="#e9edf4" stroke-width="1.5" stroke-dasharray="4 4"/>`+PTX(178,152,"preset switch",12,"#e9edf4")+PTX(100,20,"old preset",12.5,"#9fbdea")+PTX(345,20,on?"its delay and reverb ring out":"its delay and reverb are cut",12.5,on?"#cbb8f5":PMUT)+PTX(345,100,"new preset plays at once",12.5,"#ffd9a0"));
}
// NAM SWITCH: what each mode does, step by step
function nbArt(){
  const s=nb.sw, E=["FX","BST","FX","MOD","DLY","RVB"][s]||"FX", X=[["TOGETHER",["p","p","p"],[[0,0],[1,1],[0,0],[1,1]]],["INSTEAD",["p","p","p"],[[1,0],[1,1],[1,0],[1,1]]],["SWAP",["p","p","p"],[[1,0],[0,1],[1,0],[0,1]]],["CYCLE",["p","p","p"],[[0,0],[1,0],[0,1],[0,0]]],["HOLD",["p","h","p"],[[0,0],[1,0],[1,1],[0,1]]]];
  const chip=(x,y,t,on,c)=>PBOX(x,y,37,21,on?c:"#0c0e13",on?c:"#3b4250",5)+PTX(x+18.5,y+15,t,11.5,on?"#14101f":"#69717f",700);
  return PIC(32+5*40,"NAM switch modes",X.map(([n,p,st],r)=>{ const y=16+40*r, act=s&&nb.md===r; return (act?PBOX(6,y-6,488,38,"rgba(167,139,234,.16)",PNAM,9):"")+PTX(18,y+18,n,13,act?"#fff":"#aab1be",act?800:600,"start")+
    st.map(([a,b],i)=>chip(118+100*i,y+2,E,a,"#8fc3a5")+chip(157+100*i,y+2,"NAM",b,PNAM)).join("")+p.map((k,i)=>PTX(207+100*i,y+17,k==="h"?"⟶":"→",k==="h"?15:14,k==="h"?PDRY:"#c9ced6",700)+(k==="h"?PTX(207+100*i,y+4,"hold",9,PDRY,700):"")).join(""); }).join("")+PTX(18,5+5*40+19,s?(nb.md>1?"Light of "+NB_SW[s]+": on = "+E+", slow blinking = NAM"+(nb.md===4?", fast blinking = both.":"."):"Switch: "+NB_SW[s]+". Every arrow is one press."):"The NAM switch is off. Every arrow is one press.",11.5,PMUT,500,"start"));
}
// TUNER SWITCH
function tunArt(){
  const T=nb.tun, S=[["BANK ▲",0,0],["REVERB",1,0],["DELAY",2,0],["MOD",3,0],["FX",4,0],["BANK ▼",0,1],["A",1,1],["B",2,1],["C",3,1],["BOOST",4,1]], hot=T===0?["BOOST"]:T===1?["MOD"]:["BOOST","C"];
  return PIC(150,"Tuner switch",S.map(([n,c,r])=>{ const x=44+62*c, y=r?98:38, h=hot.includes(n); return `<circle cx="${x}" cy="${y}" r="${h?19:15}" fill="${h?PDRY:"#2b303b"}" stroke="${h?"#ffe0a8":"#59606d"}" stroke-width="2"/>`+PTX(x,y+(h?36:32),n,10.5,h?"#ffd9a0":PMUT,700); }).join("")+(T===2?`<path d="M249 98 H273" stroke="#ffe0a8" stroke-width="3"/>`:"")+
    PBOX(352,34,132,64,"#0c0e13","#4a5264",8)+PTX(418,62,"TUNER",17,"#fff",800)+`<path d="M372 82 H464" stroke="#4a5264" stroke-width="2"/><path d="M418 72 V90" stroke="${PIR}" stroke-width="4"/>`+PTX(418,120,T===0?"hold BOOST 1 s":T===1?"hold MOD 0.6 s":"hold BOOST, press C",12.5,"#ffd9a0"));
}
// KNOB VIEW
function kvArt(on){
  const kn=(x,y,r,v,sv)=>{ const p=(a,q)=>{ const t=(a*2.7-135)*Math.PI/180; return [x+Math.sin(t)*q,y-Math.cos(t)*q]; }, [a,b]=p(v,r-5), [c,d]=p(sv,r+1); return `<circle cx="${x}" cy="${y}" r="${r}" fill="#e9edf4"/><path d="M${x} ${y} L${a} ${b}" stroke="#14171d" stroke-width="3.5" stroke-linecap="round"/>`+(sv!==null?`<rect x="${c-4}" y="${d-4}" width="8" height="8" rx="1.5" fill="${PDRY}" stroke="#14171d" stroke-width="1.5"/>`:""); };
  return PIC(150,"Knob view "+(on?"on":"off"),`<circle cx="70" cy="68" r="34" fill="#3a404c" stroke="#7b8290" stroke-width="3"/><path d="M70 68 L92 48" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M36 38 A44 44 0 0 1 96 30" fill="none" stroke="${PDRY}" stroke-width="3"/><path d="M100 24 L98 39 L86 30 Z" fill="${PDRY}"/>`+PTX(70,128,"turn a knob",12.5)+PTX(152,75,"→",26,on?PDRY:"#4a5264",800)+
    PBOX(190,22,292,90,"#0c0e13",on?PDRY:"#4a5264",8)+(on?PTX(214,42,"DLY",13,"#fff",800)+[["TIME",72,40],["FEEDBACK",35,35],["LEVEL",55,55]].map(([n,v,s],i)=>kn(250+86*i,70,17,v,s)+PTX(250+86*i,104,n,10.5,"#dfe4ec",700)).join(""):PTX(336,74,"01A  MY PRESET",18,"#c9ced6",800))+PTX(336,134,on?"its page opens, the yellow square is the saved value":"the display stays as it is",12.5,on?"#ffd9a0":PMUT));
}
// TEMPO
function tempoArt(){
  const g=tp.mode===1, mod=tp.v21&&tp.tap, pre=(y,n,b)=>PBOX(16,y,150,32,"#262c38","#4a5264")+PTX(28,y+21,n,13,"#e9edf4",700,"start")+(g?"":PTX(156,y+21,b+" BPM",12.5,PDRY,700,"end"));
  const out=(y,n,on)=>PBOX(384,y,100,32,on?"#2f6f4a":"#0c0e13",on?PIR:"#3b4250")+PTX(434,y+21,n,13,on?"#eafff2":"#69717f",700)+(on?`<path d="M${g?305:298} 75 H350 V${y+16} H380" fill="none" stroke="${PIR}" stroke-width="2.5"/>`:"");
  return PIC(150,"Tempo",pre(16,"01 A",120)+pre(59,"01 B",92)+pre(102,"01 C",140)+(g?`<path d="M168 32 H186 V118 H168 M168 75 H206" fill="none" stroke="${PDRY}" stroke-width="2.5"/>`:`<path d="M168 32 H206 V60" fill="none" stroke="${PDRY}" stroke-width="2.5"/>`)+
    `<circle cx="256" cy="75" r="${g?47:40}" fill="#0c0e13" stroke="${PDRY}" stroke-width="3"/>`+PTX(256,g?73:79,g?tp.bpm:"TAP",g?22:17,"#fff",800)+(g?PTX(256,91,"BPM for all",10.5,"#ffd9a0"):PTX(256,133,"each preset its own",12,"#ffd9a0"))+out(26,"DELAY",true)+out(92,"MOD",mod));
}
// PROCESSOR LOAD
function loadArt(){
  const bar=(y,n,sub,v,mx)=>{ const L=150, W=300, p=x=>L+W*Math.min(110,x)/110, ok=v<127, c=x=>x>=95?"#ff6a5a":x>=88?PDRY:PIR; return PTX(16,y+13,n,14,"#fff",800,"start")+PTX(16,y+28,sub,10.5,PMUT,500,"start")+PBOX(L,y,W,24,"#0c0e13","#3b4250",6)+(ok?`<rect x="${L+2}" y="${y+2}" width="${Math.max(0,p(v)-L-4)}" height="20" rx="4" fill="${c(v)}" opacity=".85"/><rect x="${p(mx)-2}" y="${y-4}" width="4" height="32" rx="2" fill="${c(mx)}"/>`:"")+PTX(p(100),y+38,"100",10,"#ff9d91",700)+`<path d="M${p(100)} ${y-3} V${y+27}" stroke="#ff6a5a" stroke-width="1.5" stroke-dasharray="3 3"/>`+PTX(490,y+17,ok?v+" %":"–",13.5,"#fff",800,"end"); };
  return PIC(140,"Processor load",bar(20,"AMP","NAM, amp, cab",tp.amp,tp.ampMax)+bar(80,"FX","everything else",tp.fx,tp.fxMax));
}
