
// ---------- CHORDS for the bass and the exact length of a recording (NEW LIGHT 48) ----------
// "15 00 4C 04 1F <op> ...": 0 asks; 1 <0|1> on; 2 <loop> <bars, 0 auto>; 3 <loop> <bar> reads four bars; 4 <loop> <bar> <n> <n pairs> writes; 5 <1|0|2> <bar|-|switch> learn. Answer 4D 0C.
// A bar has four cells, one per beat: [chord, other bass note], 0 = goes on (the first one: KEY), 1 to 12 = semitones over KEY plus one.
const v48=()=>!!(v45() && lp.ver>=48);
let ch=null, chSel={b:0,q:0,bass:0}, chSig="", chView=-1, chHold=0, chRun=0;
const chRaw=(...a)=>{ if (output) try { output.send([...HDR,CMD.STATE,OP_READ,LP_REPLY,4,31,...a,0xF7]); } catch(e){ diag("Chords: "+e.message); } };
const chAsk=()=>chRaw(0,0,0), chEmpty=()=>[...Array(256)].map(()=>[0,0]);
const chSplit=(c,b)=>c[4*b+1].some(Boolean)||c[4*b+3].some(Boolean)?4:c[4*b+2].some(Boolean)?2:1;
function chAt(c,i){ while (i&3 && !c[i][0] && !c[i][1]) i--; const [l,h]=c[i]; return [l?l-1:0,h?h-1:-1]; }
const chName=(v,key)=>L5_KEY[(key+v[0])%12]+(v[1]>=0&&v[1]!==v[0]?"/"+L5_KEY[(key+v[1])%12]:"");
const chLoop=()=>ch.eng===2?(chView>=0?chView:0):0;
function chUsed(p){ let n=0; ch.c[p].forEach((x,i)=>{ if (x[0]||x[1]) n=(i>>2)+1; }); return n; }
// how many bars the grid shows
function chBars(p){ const r=ch.rec[p]; return r>0&&r<127?Math.min(64,r):ch.bars[p]?ch.bars[p]:Math.min(64,Math.max(8,ch.more||0,(chUsed(p)+3>>2)*4+(chUsed(p)?0:4))); }
function chReply(e){
  if (!v48()) return;
  if (e[1]===3){ if (!ch) return; const p=e[2]&1, b=e[3]; if (Date.now()<chHold) return; for (let i=0;i<16;i++) ch.c[p][4*b+i]=[e[4+2*i]||0,e[5+2*i]||0]; ch.got|=1<<p; chDraw(); return; }
  if (e[1]!==0 || e.length<17) return; const o=ch;
  const n={on:e[2],bars:[e[3],e[4]],rec:[e[5],e[6]],bar:e[7],q:e[8],loop:e[9],key:[e[10],e[11]],eng:e[12],lrn:e[13],fil:e[14],lrs:e[15],view:e[16],c:o?o.c:[chEmpty(),chEmpty()],got:o?o.got:0,more:o?o.more:0};
  if (o && Date.now()<chHold){ n.on=o.on; n.bars=o.bars; } ch=n;
  if (chView<0) chView=l5?l5.sel:0;
  if (!o){ chLoad(); } else if (n.lrn||o.lrn){ if (n.fil!==o.fil||n.lrs!==o.lrs||n.lrn!==o.lrn){ const p=n.view&1; chRaw(3,p,Math.max(0,n.fil-1)&60); if (n.fil%4===0) chRaw(3,p,Math.min(60,n.fil)&60); } clearTimeout(chRun); if (n.lrn) chRun=setTimeout(chAsk,150); }
  chDraw(); chNow();
}
async function chLoad(){ for (let p=0;p<2;p++) for (let b=0;b<64;b+=4){ chRaw(3,p,b); await sleep(18); } }
const chKeep=()=>{ chHold=Date.now()+350; setTimeout(chAsk,400); };
async function chSend(p,b0,b1){ chKeep(); for (let b=b0;b<b1;b++){ const d=[]; for (let i=0;i<4;i++) d.push(...ch.c[p][4*b+i]); chRaw(4,p,b,4,...d); chHold=Date.now()+350; if (b1-b0>4) await sleep(12); } }
function chOn(v){ ch.on=v?1:0; chRaw(1,ch.on,0); chKeep(); chDraw(1); }
function chSetBars(v){ const p=chLoop(); v=Math.max(0,Math.min(64,v)); ch.bars[p]=v; if (ch.eng!==2) ch.bars[1]=v; chRaw(2,p,v); chKeep(); chDraw(1); }
// a new chord under the cursor; what followed the old one in the same bar follows the new one too
function chPut(l,h){ const p=chLoop(), c=ch.c[p], s=chSplit(c,chSel.b), i=4*chSel.b+chSel.q*(4/s), old=c[i].join(), e=chUsed(p), v=[l,h];
  if (c[i][0]||c[i][1]) for (let k=i+1;k&3&&(c[k].join()===old||c[k].join()==="0,0");k++) if (c[k].join()===old) c[k]=[l||1,h];
  c[i]=(i&3)?[l||1,h]:(l<=1&&!h)?[0,0]:v; chSend(p,chSel.b,chSel.b+1); if (!e && !ch.on && (l>1||h)) chOn(1); }
function chStep(d){ const p=chLoop(), c=ch.c[p], n=chBars(p); if (d>0){ if (chSel.q<chSplit(c,chSel.b)-1) chSel.q++; else if (chSel.b<n-1){ chSel.b++; chSel.q=0; } } else if (chSel.q) chSel.q--; else if (chSel.b){ chSel.b--; chSel.q=chSplit(c,chSel.b)-1; } }
function chDivide(s){ const c=ch.c[chLoop()], b=4*chSel.b, full=i=>{ const v=chAt(c,i); return [v[0]+1,v[1]>=0?v[1]+1:0]; }, a=[0,1,2,3].map(k=>full(b+k)); if (s===1) for (let k=1;k<4;k++) c[b+k]=[0,0]; else if (s===2){ c[b+1]=c[b+3]=[0,0]; c[b+2]=a[2]; } else for (let k=1;k<4;k++) c[b+k]=a[k]; chSel.q=Math.min(chSel.q,s-1); chSend(chLoop(),chSel.b,chSel.b+1); chDraw(1); }
const CH_SET=[["12-bar blues",[0,0,0,0,5,5,0,0,7,5,0,7]],["I – V – vi – IV",[0,7,9,5]],["I – IV – V – IV",[0,5,7,5]],["I – vi – IV – V",[0,9,5,7]],["vi – IV – I – V",[9,5,0,7]],["ii – V – I",[2,7,0,0]],["i – VII – VI – V",[0,10,8,7]],["i – VI – III – VII",[0,8,3,10]],["I – ♭VII – IV – I",[0,10,5,0]]];
function chQuick(k){ const a=CH_SET[k][1], p=chLoop(), c=ch.c[p], fixed=ch.rec[p]>0||ch.bars[p], n=fixed?chBars(p):a.length; for (let b=0;b<64;b++) for (let i=0;i<4;i++) c[4*b+i]=b<n&&!i&&a[b%a.length]?[a[b%a.length]+1,0]:[0,0]; chSel={b:0,q:0,bass:0}; ch.more=0; chSend(p,0,64); if (!ch.on) chOn(1); chDraw(1);
  toast(n>a.length?CH_SET[k][0]+" repeats over "+n+" bars":CH_SET[k][0]+": "+a.length+" bars","ok"); }
function chBarsCtl(){ const p=chLoop(), r=ch.rec[p], v=ch.bars[p], lock=r>0, b=(t,d,l)=>{ const e=el("button",{type:"button","aria-label":l},t); e.disabled=lock||v+d<0||v+d>64; e.onclick=()=>chSetBars(v+d); return e; };
  const sel=el("select",{"aria-label":"Length of the recording in bars"}); for (let i=0;i<=64;i++) sel.append(el("option",{value:i},i?i+(i>1?" bars":" bar"):"AUTO – you stop it")); sel.value=v; sel.disabled=lock; sel.onchange=()=>chSetBars(+sel.value);
  const w=el("div",{class:"chbars"},el("span",{class:"cl"},"LENGTH"+(ch.eng===2?" OF LOOP "+(p+1):"")),b("−",-1,"One bar less"),lock?el("b",{class:"chrec"},r===127?"recorded without bars":"recorded: "+r+(r>1?" bars":" bar")):sel,b("+",1,"One bar more")); return w; }
// redraws only when something changed, and never under the finger
function chDraw(force){
  const A=$("chbox"), B=$("chlen"); if (!ch || (!A && !B)) return; const p=chLoop(), s=[ch.on,ch.bars.join(),ch.rec.join(),ch.key.join(),ch.eng,ch.lrn,ch.lrs,ch.fil,p,chSel.b,chSel.q,chSel.bass,ch.more,ch.c[p].map(x=>x.join("")).join("")].join("|");
  if (s===chSig && !force && (!A||A.firstChild) && (!B||B.firstChild)) return; const f=document.activeElement; if (!force && f && f.tagName==="SELECT" && ((A&&A.contains(f))||(B&&B.contains(f)))) return; chSig=s;
  if (B) B.replaceChildren(chBarsCtl(), el("div",{class:"note"},ch.rec[p]>0?"Clear the loop to record it with another length.":ch.bars[p]?"The recording ends by itself after "+ch.bars[p]+(ch.bars[p]>1?" bars":" bar")+" and starts to play. It needs the drums or the bass, and SYNC on.":"Set a number and the recording ends by itself exactly there, any number works, 3 too."));
  if (!A) return; const c=ch.c[p], key=ch.key[p], n=chBars(p), nobars=ch.rec[p]===127, btn=(t,fn,o={})=>{ const e=el("button",{type:"button",...o},t); e.onclick=fn; return e; }; chSel.b=Math.min(chSel.b,n-1); A.replaceChildren();
  A.append(renderControl({label:"CHORDS",kind:"toggle",min:0,max:1},ch.on,v=>chOn(v)));
  if (ch.eng===2){ const r=el("div",{class:"swset"},el("b",{class:"l5b"},"CHORDS OF")); [0,1].forEach(k=>r.append(btn("Loop "+(k+1),()=>{ chView=k; chSel={b:0,q:0,bass:0}; chDraw(1); },{class:p===k?"on":"","aria-pressed":p===k?"true":"false"}))); A.append(r); }
  if (nobars){ A.append(el("div",{class:"note"},"This loop has no bars. Record it with the drums or the bass on and with SYNC, then the bass can follow your chords.")); return; }
  A.append(chBarsCtl());
  if (ch.lrn){ const T=ch.lrs===1?"Play the bass note of the last chord":ch.lrs>1?"Same bar: play the chord for beat "+ch.lrs:ch.fil>=n?"All bars are filled":"Play the root note of bar "+(ch.fil+1), k=(t,i,d)=>{ const e=btn(t,()=>{ chRaw(5,2,i); setTimeout(chAsk,60); },{class:(i===3&&ch.lrs===1)||(i===1&&ch.lrs>1)?"on":""}); e.disabled=!!d; return e; };
    A.append(el("div",{class:"chlearn",role:"status"},el("b",{},T),el("span",{},"One string at a time. Every note you pick fills one bar. It listens to the guitar before the effects, any sound will do."),el("div",{class:"chk"},k("Bass note",3,!ch.fil),k("Same bar, next beat",1,!ch.fil),k("Repeat last",0,!ch.fil),k("Back",4,!ch.fil),k("Done",2)))); }
  const g=el("div",{class:"chgrid",role:"group","aria-label":"Bars"});
  for (let b=0;b<n;b++){ const s=chSplit(c,b), e=el("button",{type:"button","data-b":b,class:(ch.lrn?b===Math.min(ch.fil,n-1):b===chSel.b)?"sel":""},el("i",{},String(b+1))), w=el("span",{class:"s"+s}); let old=null, say=[];
    for (let q=0;q<s;q++){ const v=chAt(c,4*b+q*(4/s)), t=chName(v,key), hold=q&&t===old; w.append(el("em",{class:(b===chSel.b&&q===chSel.q&&s>1&&!ch.lrn?"q":"")+(hold?" h":"")+(v[0]||v[1]>=0?"":" k"),"data-q":q},hold?"–":t)); if (!hold) say.push(t); old=t; }
    e.append(w); e.setAttribute("aria-label","Bar "+(b+1)+": "+say.join(", ")); e.onclick=ev=>{ if (ch.lrn) return; const q=ev.target.dataset&&ev.target.dataset.q; chSel.b=b; chSel.q=q?+q:0; chDraw(1); }; g.append(e); }
  A.append(g);
  if (!ch.rec[p]&&!ch.bars[p]&&n<64) A.append(el("div",{class:"chk"},btn("+ 4 bars",()=>{ ch.more=Math.min(64,n+4); chDraw(1); })));
  if (!ch.lrn){ const s=chSplit(c,chSel.b), i=4*chSel.b+chSel.q*(4/s), v=chAt(c,i), box=el("div",{class:"ched"}), six=lp.style===3;
    const sp=el("div",{class:"swset"},el("b",{class:"l5b"},"BAR "+(chSel.b+1))); [[1,"One chord"],[2,"Two halves"],[4,six?"Four parts":"Every beat"]].forEach(([k,t])=>sp.append(btn(t,()=>chDivide(k),{class:s===k?"on":"","aria-pressed":s===k?"true":"false"}))); box.append(sp);
    if (s>1){ const r=el("div",{class:"swset"},el("b",{class:"l5b"},six?"PART":"BEAT")); for (let q=0;q<s;q++) r.append(btn(String(1+q*(six?1:4/s)),()=>{ chSel.q=q; chDraw(1); },{class:q===chSel.q?"on":"","aria-pressed":q===chSel.q?"true":"false"})); box.append(r); }
    const keys=(cur,fn,lab)=>{ const k=el("div",{class:"l5key",role:"group","aria-label":lab}); L5_KEY.forEach((t,j)=>{ const o=(j-key+12)%12; k.append(btn(t,()=>fn(o),{class:(cur===o?"on":"")+(t.length>1?" bk":""),"aria-pressed":cur===o?"true":"false"})); }); return k; };
    box.append(el("div",{class:"cl"},el("span",{},"CHORD"),el("span",{class:"val"},chName(v,key))),keys(v[0],o=>{ chPut(o+1,0); chStep(1); chDraw(1); },"Chord"));
    box.append(el("div",{class:"cl"},el("span",{},"OTHER BASS NOTE, like A/C#"),el("span",{class:"val"},v[1]>=0?L5_KEY[(key+v[1])%12]:"none")),keys(v[1],o=>{ chPut(v[0]+1,o===v[0]||o===v[1]?0:o+1); chDraw(1); },"Bass note under the chord"));
    const last=chSel.b>=n-1, cp=btn("Copy to next bar",()=>{ for (let k=0;k<4;k++) c[4*chSel.b+4+k]=c[4*chSel.b+k].slice(); chSel.b++; chSel.q=0; chSend(p,chSel.b,chSel.b+1); chDraw(1); }), rp=btn(chSel.b?"Repeat 1–"+(chSel.b+1)+" to the end":"Same to the end",()=>{ const m=chSel.b+1; for (let b=m;b<n;b++) for (let k=0;k<4;k++) c[4*b+k]=c[4*(b%m)+k].slice(); chSend(p,m,n); chDraw(1); }); cp.disabled=rp.disabled=last;
    const clr=btn("Clear all",()=>{ if (!clr.dataset.s){ clr.dataset.s=1; clr.textContent="Really clear?"; setTimeout(()=>{ if (clr.isConnected){ delete clr.dataset.s; clr.textContent="Clear all"; } },3000); return; } ch.c[p]=chEmpty(); ch.more=0; chSel={b:0,q:0,bass:0}; chSend(p,0,64); chDraw(1); });
    box.append(el("div",{class:"chk"},cp,rp,clr)); A.append(box);
    const q=el("select",{"aria-label":"Quick progression"},el("option",{value:""},"Progressions…")); CH_SET.forEach((x,k)=>q.append(el("option",{value:k},x[0]+"  ("+x[1].slice(0,4).map(o=>L5_KEY[(key+o)%12]).join(" ")+(x[1].length>4?" …":"")+")"))); q.onchange=()=>{ const k=q.value; q.blur(); if (k!=="") chQuick(+k); };
    const ln=btn("🎸 Learn from guitar",()=>{ chRaw(5,1+2*p,chSel.b+1); setTimeout(chAsk,80); },{class:"tapbtn"});
    A.append(el("div",{class:"chk two"},q,ln)); }
  A.append(el("div",{class:"note"},"Without CHORDS the bass plays KEY all the time. A chord holds until the next one, a dash means it goes on. A new KEY moves the whole progression with it. It is saved together with the loop. On the pedal: hold PARAM in the looper, then CHORDS."));
  chNow();
}
function chNow(){ const A=$("chbox"); if (!A || !ch) return; const on=lp&&(lp.play||lp.rec||lp.on)&&ch.bar<64&&(ch.eng!==2||ch.loop===chLoop()); A.querySelectorAll(".chgrid button").forEach((b,i)=>b.classList.toggle("now",!!(on&&ch.on&&i===ch.bar))); }
