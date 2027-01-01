// ---------- LOOPER with two loops, a bass player and a sequence (NEW LIGHT 45) ----------
// "15 00 4C 04 1E <what> <value>": 0 only asks; 13 bass on, 14 key, 15 bass level, 17 type, 18 mono, 19 long, 21 at the end, 22 notes (1 root, 2 half speed), 23 return after a mute,
// 30 add a step, 31 delete the last one, 32 clear, 33 sequence memory, 34 choose a loop, 36 mute a loop. Every one is answered with 4D 0B (l5Reply).
const L5_KEY=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"], L5_TYPE=["NORMAL","SONG 1 + 2","PARALLEL 1 + 2"];
let l5=null, l5Sig="", l5Tab=0, l5Sent=0;
const v45=()=>!!(cfw && lp && lp.ver>=45), l5Ask=()=>tpSend(30,0,0);
const l5Set=(a,b)=>{ l5Sent=Date.now(); tpSend(30,a,b); setTimeout(l5Ask,160); };
function l5Reply(e){ if (e.length<34 || !v45()) return; const u=i=>e[i]<<14|e[i+1]<<7|e[i+2], f=e[18], o=l5;
  l5={bass:e[1],key:e[2],blev:e[3],type:e[4],mono:e[5],long:e[6],end:e[7],notes:e[8],ret:e[9],mem:e[10],n:e[11],seq:[...Array(32).keys()].map(i=>e[12+Math.floor(i/7)]>>i%7&1),eng:e[17],sel:f&1,cur:f>>1&1,run:f>>2&1,arm:f>>3&1,mute:[f>>4&1,f>>5&1],step:e[19],has:[e[20]&1,e[20]>>1&1],ok:e[20]>>2&1,len:[u(21),e[4]===2&&e[20]&2?u(21):u(24)],max:u(27),ns:e.slice(30,34),cut:e.length>34?e[34]:0};
  if (!o) lpDrawn=""; if (o && Date.now()-l5Sent<120) return; lpPaint(); l5Paint(); }
// everything the card shows that does not move with the music
const l5State=()=>l5?[l5.bass,l5.key,l5.blev,l5.type,l5.mono,l5.long,l5.end,l5.notes,l5.ret,l5.mem,l5.n,l5.seq.slice(0,l5.n).join(""),l5.has.join(""),l5.ok,l5.ns.join(),l5.cut,lp.rec,lp.play].join("|"):"";
const l5Bar=()=>60/lp.bpm*lp.bars, l5Sec=s=>s>=10?Math.round(s)+" s":s.toFixed(1)+" s";
const l5Full=()=>l5 ? l5.type===1 ? Math.max(1,l5.max-l5.len[1-l5.sel]) : l5.max : 3000; // what one recording can still take, in 1/100 s
function l5Left(p){ const left=Math.max(0,l5Full()-p)/100; return left<1?"full":l5Sec(left)+" left · "+Math.floor(left/l5Bar())+" bars"; }
// the two loops, right under the transport
function l5Loops(){
  const w=el("div",{class:"l5two"});
  [0,1].forEach(k=>{ const on=l5.type===2?lp.play&&l5.has[k]&&!l5.mute[k]:lp.play&&l5.cur===k, next=l5.type===1&&lp.play&&l5.sel===k&&l5.cur!==k, has=l5.has[k], rec=lp.rec&&l5.sel===k;
    const t=rec?"recording":!has?"empty":l5.mute[k]&&l5.type===2?"muted":on?"plays":next?l5.arm?"records next":"plays next":"ready", b=el("button",{type:"button",class:"l5l"+(l5.sel===k?" sel":"")+(on?" on":"")+(rec?" rec":""),"aria-pressed":l5.sel===k?"true":"false","aria-label":"Loop "+(k+1)+", "+t+(l5.sel===k?", chosen":"")},el("b",{},String(k+1)),el("span",{},t,el("small",{},has?l5Sec(l5.len[k]/100):l5.sel===k?"REC fills this one":"tap to choose")));
    b.onclick=()=>{ if (l5.sel!==k) l5Set(34,k); }; const c=el("div",{},b);
    if (l5.type===2 && has){ const m=el("button",{type:"button",class:"l5m"+(l5.mute[k]?" on":""),"aria-pressed":l5.mute[k]?"true":"false"},l5.mute[k]?"Muted":"Mute"); m.onclick=()=>l5Set(36,k); c.append(m); } w.append(c); });
  return w;
}
function l5Art(t){ const a="#8fd3a8", b=PNAM, B=(x,y,w,c,n)=>`<rect x="${x}" y="${y}" width="${w}" height="20" rx="5" fill="${c}"/><text x="${x+w/2}" y="${y+14.5}" font-size="12.5" font-weight="800" text-anchor="middle" fill="#10161a">${n}</text>`;
  return `<svg viewBox="0 0 120 52" aria-hidden="true">${t===0?B(4,16,112,a,1):t===1?B(4,16,26,a,1)+B(33,16,26,a,1)+B(62,16,26,b,2)+B(91,16,25,a,1):B(4,4,112,a,1)+B(4,28,112,b,2)}</svg>`; }
function l5Type(box,sec){
  const lock=l5.has[0]||l5.has[1]||lp.rec, D=["One loop.","Two loops, one after the other, in the order you build below.","Two loops of the same length at the same time."];
  sec("TYPE"); const g=el("div",{class:"l5types",role:"group","aria-label":"Type of the looper"});
  L5_TYPE.forEach((n,i)=>{ const b=el("button",{type:"button",class:l5.type===i?"on":"","aria-pressed":l5.type===i?"true":"false"}); b.innerHTML=l5Art(i); b.append(el("b",{},n),el("span",{},D[i])); b.disabled=lock&&l5.type!==i; b.onclick=()=>{ if (l5.type!==i) l5Set(17,i); }; g.append(b); });
  box.append(g); const two=(name,opts,v,k,dis)=>{ const r=el("div",{class:"swset"},el("b",{class:"l5b"},name)); opts.forEach((t,i)=>{ const b=el("button",{type:"button",class:v===i?"on":"","aria-pressed":v===i?"true":"false"},t); b.disabled=dis&&v!==i; b.onclick=()=>{ if (v!==i) l5Set(k,i); }; r.append(b); }); box.append(r); };
  two("SOUND OF THE LOOP",["Stereo","Mono"],l5.mono,18,lock); two("LENGTH",["Standard","Long"],l5.long,19,lock||l5.type>0||l5.mono);
  const m=l5.max/100, bars=Math.floor(m/l5Bar());
  box.append(el("div",{class:"note"},"Now up to "+Math.round(m)+" s, that is "+bars+" bars at "+lp.bpm+" BPM"+(l5.type===1?" for both loops together":l5.type===2?" for each loop":"")+". "+(l5.eng?"The loop is stored in 16 bits.":"Standard is the looper as it was, Long doubles the time by storing the loop in 16 bits.")+(l5.mono?" Only the loop is mono, your guitar stays in stereo.":" Mono doubles the time once more.")));
  if (lock) box.append(el("div",{class:"note"},"To change these, clear "+(l5.type?"both loops":"the loop")+" first."));
}
// the order of the loops: big 1 and 2 add a step, a tap on a step swaps it
async function l5Write(a){ const f=()=>sleep(25); l5Sent=Date.now()+a.length*25; tpSend(30,32,0); await f(); for (const x of a){ tpSend(30,30,x); await f(); } setTimeout(l5Ask,140); }
function l5Seq(box,sec){
  sec("SEQUENCE"); const mem=el("div",{class:"swset"},el("b",{class:"l5b"},"MEMORY"));
  for (let i=0;i<4;i++){ const b=el("button",{type:"button",class:l5.mem===i?"on":"","aria-pressed":l5.mem===i?"true":"false"},(i+1)+(l5.ns[i]?" · "+l5.ns[i]:"")); b.title=l5.ns[i]?l5.ns[i]+" steps":"Empty"; b.onclick=()=>l5Set(33,i); mem.append(b); } box.append(mem);
  const s=l5.seq.slice(0,l5.n), busy=lp.play&&l5.run, row=el("div",{class:"l5seq",id:"l5seq"}); if (!s.length) row.append(el("span",{class:"note"},"No order yet. Tap 1 and 2 below to build it, for example 1 1 2 1."));
  s.forEach((x,i)=>{ const b=el("button",{type:"button",class:"s"+x,"data-i":i,"aria-label":"Step "+(i+1)+": loop "+(x+1)+", tap to swap"},String(x+1)); b.disabled=busy; b.onclick=()=>{ const n=s.slice(); n[i]^=1; l5Write(n); }; row.append(b); });
  const add=k=>{ const b=el("button",{type:"button",class:"l5add s"+k,"aria-label":"Add loop "+(k+1)},"+ "+(k+1)); b.disabled=l5.n>31; b.onclick=()=>l5Set(30,k); return b; }, del=el("button",{type:"button"},"⌫ Last"), clr=el("button",{type:"button"},"Clear"); del.disabled=clr.disabled=!s.length||busy; del.onclick=()=>l5Set(31,0); clr.onclick=()=>l5Set(32,0);
  const c=s.reduce((a,x)=>a+l5.len[x],0)/100; box.append(row,el("div",{class:"l5adds"},add(0),add(1),del,clr),renderControl({label:"AT THE END",kind:"select",options:["Stop","Start again"]},l5.end,v=>l5Set(21,v)),
    el("div",{class:"note"},(s.length&&l5.has[0]&&l5.has[1]?"This song lasts "+l5Sec(c)+". ":"")+"Record both loops, then press PLAY while the looper is stopped: it goes through the order from the start. LOOP 1/2 takes over by hand, the change comes when the loop ends. Each loop keeps its own bass key and its own drums and bass on or off. The pedal remembers all four orders. On the pedal: hold PARAM in the looper, then SEQUENCE."));
}
function l5Bass(box,sec){
  sec("BASS"); box.append(renderControl({label:"BASS",kind:"toggle",min:0,max:1},l5.bass,v=>l5Set(13,v)));
  const g=el("div",{class:"l5key",role:"group","aria-label":"Key of the bass"}); L5_KEY.forEach((n,i)=>{ const b=el("button",{type:"button",class:(l5.key===i?"on":"")+(n.length>1?" bk":""),"aria-pressed":l5.key===i?"true":"false"},n); b.onclick=()=>l5Set(14,i); g.append(b); });
  box.append(el("div",{class:"cl"},el("span",{},"KEY"),el("span",{class:"val"},L5_KEY[l5.key])),g, renderControl({label:"BASS LEVEL",min:0,max:100,def:70},l5.blev,v=>l5Set(15,v)),
    renderControl({label:"NOTES",kind:"select",options:["Full line","Root notes only"]},l5.notes&1,v=>l5Set(22,l5.notes&2|v)), renderControl({label:"SPEED",kind:"select",options:["Like the drums","Half, calmer under fast drums"]},l5.notes>>1,v=>l5Set(22,l5.notes&1|v<<1)),
    el("div",{class:"note"},"The bass plays its own line for every drum style"+(lp.style===9?", only METRO has none":"")+". A new key starts with the next bar, so the line never breaks in the middle."+(lp.on?"":" It plays with the drums switched off too.")));
  if (v48()) box.append(renderControl({label:"LAST NOTE",kind:"select",options:["Long root note, with a cymbal","Cut at once"]},l5.cut,v=>l5Set(24,v)), el("div",{class:"note"},"How the music ends. It rings at the end of a SONG that stops, and when you press STOP around the first beat of a bar with DRUMS START set to With recording. STOP in the middle of a bar always cuts at once."));
  if (v48()){ sec("CHORDS"); box.append(el("div",{id:"chbox"})); }
  if (!l5.ok) box.append(el("div",{class:"note"},"The pedal is still loading the sounds of the bass…"));
}
function l5Mute(box){ box.append(renderControl({label:"RETURN AFTER A MUTE",kind:"select",options:["At once","Fade in over 1 beat","Fade in over 1 bar"]},l5.ret,v=>l5Set(23,v)), el("div",{class:"note"},"Mute drums and bass works while you hold the switch. They keep counting silently and come back in time.")); }
function l5Paint(){ if (!l5 || !lpEl) return; const q=$("l5seq"); if (q) q.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("now",!!(lp.play&&l5.run&&l5.step===i))); }
