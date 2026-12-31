// ---------- Order by dragging ----------
// With ✎ Order on, a block can be picked up in the chain, in the chips of the header or in the list and dropped anywhere. A mouse picks it up at once,
// a finger after a short hold (a quick swipe still scrolls). Near an edge the chain scrolls on by itself. Blocks that belong together move together.
let dg=null, dgLater=null, dgEnd=0;
const DG_HOLD=170;
function dgIds(u){ return u.map(b=>BLOCK11[b]); }
function dgFind(e){
  if (!orderEdit || !blob || !validChain(chain) || !(e.target instanceof Element)) return null;
  if (e.target.closest(".ct-ord,.ord,.sw,select,input,.dr-sw")) return null;
  const t=e.target.closest("#chain .chip, .cstrip .ctile, #pedals .pedal .ph"); if (!t || t.closest(".cdetail")) return null;
  const chip=t.classList.contains("chip"), tile=t.classList.contains("ctile"), id=chip||tile?t.dataset.id:t.closest(".pedal").dataset.id;
  if (!chainIds().includes(id)) return null;
  return { id, t, vert:!chip && !tile, box:chip?$("chain"):tile?t.closest(".cstrip"):null, sel:x=>chip?`#chain .chip[data-id="${x}"]`:tile?`.cstrip .ctile[data-id="${x}"]`:`#pedals .pedal[data-id="${x}"]` };
}
// Where the units stand on the screen now
function dgRects(d){ return d.u.map(u=>{ const r=dgIds(u).map(x=>document.querySelector(d.sel(x))).filter(Boolean).map(x=>x.getBoundingClientRect());
  return d.vert ? [Math.min(...r.map(x=>x.top)),Math.max(...r.map(x=>x.bottom)),Math.min(...r.map(x=>x.left)),Math.max(...r.map(x=>x.right))] : [Math.min(...r.map(x=>x.left)),Math.max(...r.map(x=>x.right)),Math.min(...r.map(x=>x.top)),Math.max(...r.map(x=>x.bottom))]; }); }
function dgStart(){
  const d=dg, {u,at}=orderUnits(); d.on=true; d.u=u; d.i=at(d.id); d.to=d.i; d.sig=curSlot+":"+fullChain().join(); clearTimeout(d.timer); cDrag=null; clearTimeout(tapClose); tap1=null;
  const ids=dgIds(u[d.i]); d.src=ids.map(x=>document.querySelector(d.sel(x))).filter(Boolean); d.src.forEach(x=>x.classList.add("dgsrc"));
  d.card=el("div",{class:"dgcard"}, ids.map(x=>{ const c=BLOCK_COLOR[x], st=blockState(x), m=modelOf(x,st.model); return el("div",{style:`--pc:${c[0]};--pc2:${c[1]}`,class:st.enabled?"on":""}, el("i"), el("b",{},label(x)), el("span",{},m?m.name:"")); }));
  d.mark=el("div",{class:"dgmark"}); document.body.append(d.mark,d.card); document.body.classList.add("dragging"); if (d.box) d.box.style.scrollSnapType="none";
  if (navigator.vibrate) try { navigator.vibrate(12); } catch(e){}
  dgPaint(); d.raf=requestAnimationFrame(dgTick);
}
function dgPaint(){
  const d=dg, w=d.card.offsetWidth, h=d.card.offsetHeight; d.card.style.left=Math.max(4,Math.min(innerWidth-w-4,d.x-w/2))+"px"; d.card.style.top=Math.max(4,Math.min(innerHeight-h-4,d.y-h-(d.touch?26:-14)))+"px";
  const r=dgRects(d), p=d.vert?d.y:d.x; let k=0; r.forEach(q=>{ if ((q[0]+q[1])/2<p) k++; });      // k = the gap under the finger
  d.to=k>d.i?k-1:k; const same=d.to===d.i;
  const a=r[k-1], b=r[k], n=b||a, pos=a&&b?(a[1]+b[0])/2:a?a[1]+4:b[0]-4, lo=Math.min((a||n)[2],n[2]), hi=Math.max((a||n)[3],n[3]), s=d.mark.style; let hide=same;
  if (d.box){ const q=d.box.getBoundingClientRect(); if (pos<q.left-6||pos>q.right+6) hide=true; }
  s.display=hide?"none":"block"; if (d.vert){ s.left=lo+"px"; s.width=hi-lo+"px"; s.top=pos-2+"px"; s.height="4px"; } else { s.left=pos-2+"px"; s.width="4px"; s.top=lo+"px"; s.height=hi-lo+"px"; }
}
function dgTick(){
  const d=dg; if (!d||!d.on) return; const q=d.vert?{a:document.querySelector("header").getBoundingClientRect().bottom,b:innerHeight}:(b=>({a:Math.max(0,b.left),b:Math.min(innerWidth,b.right)}))(d.box.getBoundingClientRect());
  const p=d.vert?d.y:d.x, z=Math.min(d.vert?90:110,(q.b-q.a)*.2), f=p<q.a+z?-(q.a+z-p)/z:p>q.b-z?(p-q.b+z)/z:0, now=performance.now(), dt=Math.min(40,now-(d.t||now)); d.t=now;
  if (f){ d.acc=(d.acc||0)+Math.sign(f)*Math.min(1,Math.abs(f))**1.4*(d.box&&d.box.id==="chain"?.5:1.15)*dt; const s=Math.trunc(d.acc); d.acc-=s; if (s){ if (d.vert) window.scrollBy(0,s); else d.box.scrollLeft+=s; dgPaint(); } } else d.acc=0;
  d.raf=requestAnimationFrame(dgTick);
}
function dgMove(x,y){ const d=dg; if (!d) return; d.x=x; d.y=y; if (d.on) dgPaint(); }
function dgStop(drop){
  const d=dg; if (!d) return; dg=null; clearTimeout(d.timer); if (!d.on) return; cancelAnimationFrame(d.raf); d.card.remove(); d.mark.remove(); d.src.forEach(x=>x.classList.remove("dgsrc")); document.body.classList.remove("dragging"); if (d.box) d.box.style.scrollSnapType="";
  dgEnd=performance.now(); const later=dgLater; dgLater=null; if (later!==null) render(later);
  if (!drop || d.to===d.i) return;
  if (d.sig!==curSlot+":"+fullChain().join()){ toast("The preset changed meanwhile, nothing was moved"); return; }
  if (!ampPair(chainIds()).near) setAmpPref(false);
  const u=d.u.slice(), x=u.splice(d.i,1)[0]; u.splice(d.to,0,x); sendFull(nbTidy(u.flat(),d.id==="NAM"?d.to-d.i:-1));
}
document.addEventListener("pointerdown",e=>{
  if (dg||!e.isPrimary||e.button) return; const f=dgFind(e); if (!f) return; const touch=e.pointerType==="touch";
  dg=Object.assign(f,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,touch,pid:e.pointerId}); if (touch) dg.timer=setTimeout(()=>{ if (dg && !dg.on) dgStart(); },DG_HOLD);
});
window.addEventListener("pointermove",e=>{ const d=dg; if (!d||e.pointerId!==d.pid) return;
  if (!d.on){ const far=Math.hypot(e.clientX-d.x0,e.clientY-d.y0); if (d.touch){ if (far>9) dgStop(false); return; } if (far<5) return; dgMove(e.clientX,e.clientY); dgStart(); return; }
  dgMove(e.clientX,e.clientY); });
window.addEventListener("pointerup",e=>{ if (dg && e.pointerId===dg.pid) dgStop(true); });
window.addEventListener("pointercancel",e=>{ if (dg && e.pointerId===dg.pid) dgStop(false); });
window.addEventListener("keydown",e=>{ if (e.key==="Escape" && dg) dgStop(false); });
window.addEventListener("blur",()=>dgStop(false));
document.addEventListener("touchmove",e=>{ if (dg && dg.on && e.cancelable) e.preventDefault(); },{passive:false}); // the page must not scroll under a block that is being carried
document.addEventListener("contextmenu",e=>{ if (orderEdit && dgFind(e)) e.preventDefault(); });
document.addEventListener("click",e=>{ if (performance.now()-dgEnd<120 && e.detail){ dgEnd=0; e.stopImmediatePropagation(); e.preventDefault(); } },true);
