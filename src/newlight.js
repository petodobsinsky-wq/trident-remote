// Artwork of the NEW LIGHT start screen, the same pixels as on the pedal's display.
const NL_BIRDS={w:109,h:29,d:"AAAAAAAAAA8AAAAAAAAAAAAAAAAB/AAAAAAAAAAD8AAAAA/wAAAAAAAAAD/AAAAAz4AAAAAAAAAB9wAAAB9+AAAAAAAAAA+eAAAAf/AAAAAAAAAAf/AAAAD/wAAAAAAAAAf+AAAAB/+AAAAAAAAA/+AAAAAf/gAAAAAAAA/+AAAEAP/wAACAAwAA//AHgPgH38AADgB+AA3vgH4NwD77AABwB/AAX3wD3P8A++gAB8A/AAX34B/D+AfPQAA+B/AAL74D+A/wHzoAAOH2AAH74D/Af8B8WAAHfAAACz8P/gP/g/jgAD8AAAHD8D/wH/gf/8APvAAAH/+Af4B/AJ//f+HwAAH/5AH4A/gEh//wD4AAP4EgB4Af/////AA+AAP5/////////8eAAPAD//////////wACAAAAB///////4AAAAAAAAAA///8AAAAAAAAAAAAAAfjwAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAGAAAAAAAAAAAAAAAAA"};
const NL_LOGO='<svg class="nl-word" viewBox="0 0 121 15" role="img" aria-label="NEW LIGHT" shape-rendering="crispEdges"><path fill="currentColor" d="M0 0h4v1h-4zM10 0h2v1h-2zM17 0h8v1h-8zM29 0h3v1h-3zM37 0h2v1h-2zM44 0h3v1h-3zM59 0h3v1h-3zM70 0h3v1h-3zM83 0h5v1h-5zM98 0h3v1h-3zM106 0h3v1h-3zM113 0h8v1h-8zM0 1h4v1h-4zM10 1h2v1h-2zM17 1h8v1h-8zM30 1h2v1h-2zM37 1h2v1h-2zM44 1h3v1h-3zM59 1h3v1h-3zM70 1h3v1h-3zM81 1h9v1h-9zM98 1h3v1h-3zM106 1h3v1h-3zM113 1h8v1h-8zM0 2h5v1h-5zM10 2h2v1h-2zM17 2h8v1h-8zM30 2h3v1h-3zM36 2h4v1h-4zM43 2h3v1h-3zM59 2h3v1h-3zM70 2h3v1h-3zM80 2h11v1h-11zM98 2h3v1h-3zM106 2h3v1h-3zM113 2h8v1h-8zM0 3h5v1h-5zM10 3h2v1h-2zM17 3h3v1h-3zM30 3h3v1h-3zM36 3h4v1h-4zM43 3h3v1h-3zM59 3h3v1h-3zM70 3h3v1h-3zM79 3h4v1h-4zM88 3h4v1h-4zM98 3h3v1h-3zM106 3h3v1h-3zM116 3h3v1h-3zM0 4h6v1h-6zM10 4h2v1h-2zM17 4h3v1h-3zM30 4h3v1h-3zM36 4h4v1h-4zM43 4h3v1h-3zM59 4h3v1h-3zM70 4h3v1h-3zM78 4h4v1h-4zM89 4h3v1h-3zM98 4h3v1h-3zM106 4h3v1h-3zM116 4h3v1h-3zM0 5h3v1h-3zM4 5h3v1h-3zM10 5h2v1h-2zM17 5h3v1h-3zM31 5h2v1h-2zM36 5h4v1h-4zM43 5h2v1h-2zM59 5h3v1h-3zM70 5h3v1h-3zM78 5h3v1h-3zM98 5h3v1h-3zM106 5h3v1h-3zM116 5h3v1h-3zM0 6h3v1h-3zM4 6h3v1h-3zM10 6h2v1h-2zM17 6h8v1h-8zM31 6h3v1h-3zM35 6h6v1h-6zM42 6h3v1h-3zM59 6h3v1h-3zM70 6h3v1h-3zM78 6h3v1h-3zM98 6h11v1h-11zM116 6h3v1h-3zM0 7h3v1h-3zM5 7h3v1h-3zM10 7h2v1h-2zM17 7h8v1h-8zM31 7h3v1h-3zM35 7h3v1h-3zM39 7h2v1h-2zM42 7h3v1h-3zM59 7h3v1h-3zM70 7h3v1h-3zM78 7h2v1h-2zM84 7h9v1h-9zM98 7h11v1h-11zM116 7h3v1h-3zM0 8h3v1h-3zM6 8h2v1h-2zM10 8h2v1h-2zM17 8h8v1h-8zM32 8h2v1h-2zM35 8h2v1h-2zM39 8h2v1h-2zM42 8h3v1h-3zM59 8h3v1h-3zM70 8h3v1h-3zM78 8h3v1h-3zM84 8h9v1h-9zM98 8h11v1h-11zM116 8h3v1h-3zM0 9h3v1h-3zM6 9h3v1h-3zM10 9h2v1h-2zM17 9h3v1h-3zM32 9h5v1h-5zM39 9h5v1h-5zM59 9h3v1h-3zM70 9h3v1h-3zM78 9h3v1h-3zM84 9h9v1h-9zM98 9h3v1h-3zM106 9h3v1h-3zM116 9h3v1h-3zM0 10h3v1h-3zM7 10h5v1h-5zM17 10h3v1h-3zM32 10h5v1h-5zM39 10h5v1h-5zM59 10h3v1h-3zM70 10h3v1h-3zM78 10h3v1h-3zM89 10h4v1h-4zM98 10h3v1h-3zM106 10h3v1h-3zM116 10h3v1h-3zM0 11h3v1h-3zM7 11h5v1h-5zM17 11h3v1h-3zM32 11h5v1h-5zM40 11h4v1h-4zM59 11h3v1h-3zM70 11h3v1h-3zM79 11h4v1h-4zM88 11h4v1h-4zM98 11h3v1h-3zM106 11h3v1h-3zM116 11h3v1h-3zM0 12h3v1h-3zM8 12h4v1h-4zM17 12h8v1h-8zM33 12h3v1h-3zM40 12h3v1h-3zM59 12h7v1h-7zM70 12h3v1h-3zM80 12h11v1h-11zM98 12h3v1h-3zM106 12h3v1h-3zM116 12h3v1h-3zM0 13h3v1h-3zM8 13h4v1h-4zM17 13h8v1h-8zM33 13h3v1h-3zM40 13h3v1h-3zM59 13h8v1h-8zM70 13h3v1h-3zM81 13h9v1h-9zM98 13h3v1h-3zM106 13h3v1h-3zM116 13h3v1h-3zM0 14h3v1h-3zM9 14h3v1h-3zM17 14h8v1h-8zM33 14h3v1h-3zM40 14h3v1h-3zM59 14h8v1h-8zM70 14h3v1h-3zM83 14h5v1h-5zM98 14h3v1h-3zM106 14h3v1h-3zM116 14h3v1h-3z"/></svg>';
const NL_VERSE='<svg class="nl-verse" viewBox="0 0 106 16" role="img" aria-label="IZ 43, 19" shape-rendering="crispEdges"><path fill="currentColor" d="M0 0h8v1h-8zM11 0h10v1h-10zM39 0h3v1h-3zM51 0h5v1h-5zM84 0h3v1h-3zM97 0h5v1h-5zM1 1h6v1h-6zM10 1h11v1h-11zM38 1h4v1h-4zM49 1h9v1h-9zM81 1h6v1h-6zM95 1h9v1h-9zM2 2h4v1h-4zM10 2h3v1h-3zM16 2h4v1h-4zM37 2h5v1h-5zM48 2h4v1h-4zM55 2h4v1h-4zM81 2h6v1h-6zM94 2h4v1h-4zM101 2h4v1h-4zM2 3h4v1h-4zM10 3h2v1h-2zM16 3h4v1h-4zM37 3h5v1h-5zM48 3h4v1h-4zM55 3h4v1h-4zM83 3h4v1h-4zM94 3h3v1h-3zM102 3h3v1h-3zM2 4h4v1h-4zM9 4h2v1h-2zM15 4h4v1h-4zM36 4h2v1h-2zM39 4h3v1h-3zM48 4h3v1h-3zM55 4h4v1h-4zM83 4h4v1h-4zM94 4h3v1h-3zM102 4h4v1h-4zM2 5h4v1h-4zM14 5h4v1h-4zM35 5h3v1h-3zM39 5h3v1h-3zM52 5h6v1h-6zM83 5h4v1h-4zM94 5h3v1h-3zM102 5h4v1h-4zM2 6h4v1h-4zM13 6h4v1h-4zM35 6h2v1h-2zM39 6h3v1h-3zM52 6h5v1h-5zM83 6h4v1h-4zM94 6h4v1h-4zM101 6h5v1h-5zM2 7h4v1h-4zM13 7h4v1h-4zM34 7h2v1h-2zM39 7h3v1h-3zM54 7h5v1h-5zM83 7h4v1h-4zM95 7h11v1h-11zM2 8h4v1h-4zM12 8h4v1h-4zM33 8h3v1h-3zM39 8h3v1h-3zM55 8h4v1h-4zM83 8h4v1h-4zM96 8h5v1h-5zM102 8h4v1h-4zM2 9h4v1h-4zM11 9h4v1h-4zM20 9h2v1h-2zM32 9h13v1h-13zM48 9h3v1h-3zM56 9h4v1h-4zM83 9h4v1h-4zM102 9h3v1h-3zM2 10h4v1h-4zM11 10h4v1h-4zM19 10h2v1h-2zM33 10h11v1h-11zM48 10h3v1h-3zM56 10h3v1h-3zM83 10h4v1h-4zM95 10h2v1h-2zM102 10h3v1h-3zM2 11h4v1h-4zM10 11h4v1h-4zM18 11h3v1h-3zM39 11h3v1h-3zM48 11h3v1h-3zM55 11h4v1h-4zM63 11h3v1h-3zM83 11h4v1h-4zM94 11h4v1h-4zM101 11h3v1h-3zM1 12h6v1h-6zM9 12h12v1h-12zM37 12h7v1h-7zM49 12h9v1h-9zM63 12h3v1h-3zM81 12h8v1h-8zM95 12h9v1h-9zM0 13h8v1h-8zM9 13h11v1h-11zM37 13h7v1h-7zM50 13h6v1h-6zM63 13h3v1h-3zM81 13h8v1h-8zM96 13h6v1h-6zM64 14h2v1h-2zM63 15h2v1h-2z"/></svg>';

// ---------- Sunrise behind the page: drawn on a small canvas and enlarged, so every dot stays visible ----------
const dawn=(()=>{
  let cv=null, q=0, target=0, raf=0, last=0, sky=null;
  const still=matchMedia("(prefers-reduced-motion:reduce)");
  const NIGHT=[[9,8,26],[15,12,38],[24,17,52],[38,23,66],[56,30,78],[80,40,86],[108,54,90]],
        DAWN=[[17,14,44],[36,22,66],[70,32,84],[120,48,88],[178,74,78],[228,124,72],[252,190,112]];
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const birds=(()=>{ const s=atob(NL_BIRDS.d), o=[]; for (let i=0;i<NL_BIRDS.w*NL_BIRDS.h;i++) if (s.charCodeAt(i>>3)>>(7-i%8)&1) o.push([i%NL_BIRDS.w,Math.floor(i/NL_BIRDS.w)]); return o; })();
  function size(){
    const vw=innerWidth, vh=Math.max(innerHeight,480), px=vw<560?3:4;
    const W=Math.ceil(vw/px), H=Math.ceil(vh/px);
    if (cv.width!==W || cv.height!==H){ cv.width=W; cv.height=H; }
    cv.style.width=W*px+"px"; cv.style.height=H*px+"px";
    return {W,H,wide:vw>=1100};
  }
  function draw(){
    if (!cv) return;
    const {W,H,wide}=size(), g=cv.getContext("2d"), im=g.createImageData(W,H), D=im.data;
    const hz=Math.round(H*(wide?.7:.62)), R=wide?22:15, sx=Math.round(W*(wide?.86:.72)), cy=Math.round(hz+R+3-(R*2+16)*q);
    const mix=(a,b,t)=>a+(b-a)*t, pal=NIGHT.map((n,i)=>n.map((v,k)=>mix(v,DAWN[i][k],q)));
    const hill=x=>{ const u=x/W; return u<.42 ? 4+5*Math.sin(u*15+.6)*(1-u/.42)+5*(1-u/.42) : u>.68 ? (u-.68)*22+4*Math.sin(u*26) : -1; };
    const put=(x,y,c,a=1)=>{ if (x<0||y<0||x>=W||y>=H) return; const i=(y*W+x)*4; for (let k=0;k<3;k++) D[i+k]=mix(D[i+k],c[k],a); D[i+3]=255; };
    for (let y=0;y<H;y++) for (let x=0;x<W;x++){
      const b=(BAYER[(y&3)*4+(x&3)]+.5)/16, up=y<hz ? y/hz : 1-(y-hz)/(H-hz)*.9, d=Math.hypot(x-sx,(y<hz?y:2*hz-y)-cy)/(H*.42);
      let v=(up*up*4.2+Math.max(0,1-d)*3.4*(.25+.75*q))*(y<hz?1:.72); v=Math.min(pal.length-1.001,v);
      const c=pal[Math.floor(v)+((v%1)>b?1:0)], i=(y*W+x)*4; D[i]=c[0]; D[i+1]=c[1]; D[i+2]=c[2]; D[i+3]=255;
    }
    const SUN=[255,233,176], LINE=[255,214,160], DARK=pal[1];
    // sun and rays, only above the water
    for (let y=-R;y<R;y++) for (let x=-R;x<R;x++) if ((x+.5)**2+(y+.5)**2<R*R && cy+y<hz) put(sx+x,cy+y,SUN);
    for (let k=0;k<24;k++){ const t=k*Math.PI/12, r1=k%2?R+9:R+13; for (let r=R+4;r<r1;r+=.7){ const x=Math.round(sx-.5+r*Math.cos(t)), y=Math.round(cy-.5+r*Math.sin(t)); if (y<hz) put(x,y,LINE,.9); } }
    // hills in front of the sun
    for (let x=0;x<W;x++){ const h=Math.round(hill(x)); if (h<0) continue; for (let y=hz-h;y<hz;y++) put(x,y,DARK); put(x,hz-h,LINE,.75); }
    for (let x=0;x<W;x++) put(x,hz,LINE,.85);
    // reflection and small waves
    for (let i=0;i<9;i++){ const e=Math.max(0,Math.min(1,q*1.7-.09*i)), w=Math.round([22,17,20,13,16,10,12,7,5][i]*(wide?1.3:1)*e), o=[2,-3,4,-2,1,0,-2,2,0][i]; for (let x=-w;x<w;x++) if (!(i%3===1 && x>-3 && x<2)) put(sx+x+o,hz+3+2*i,SUN,.85-.06*i); }
    for (let i=0;i<Math.round(W*H/2600)+6;i++){ const x=(i*61+17)%W, y=hz+4+((i*29)%Math.max(8,H-hz-6)), n=8+(i*7)%9; if (Math.abs(x+n/2-sx)<34) continue; for (let k=0;k<n;k++) put(x+k,y,LINE,.34); }
    // the bird family
    const z=1, bx=0, by=Math.round(wide ? hz-NL_BIRDS.h-H*.16 : hz-NL_BIRDS.h-R*2.15);
    const BIRD=[mix(196,255,q),mix(186,244,q),mix(214,226,q)];
    for (const [x,y] of birds) for (let a=0;a<z;a++) for (let b=0;b<z;b++) put(bx+x*z+a,by+y*z+b,BIRD);
    g.putImageData(im,0,0);
  }
  function step(t){
    raf=0; if (t-last>45){ last=t; const d=target-q; q=Math.abs(d)<.012?target:q+Math.sign(d)*Math.min(.018,Math.abs(d)); draw(); }
    if (q!==target) raf=requestAnimationFrame(step);
  }
  return {
    on(t){ if (!cv){ cv=document.createElement("canvas"); cv.id="dawn"; cv.setAttribute("aria-hidden","true"); document.body.prepend(cv); q=still.matches?t:0; } this.to(t); },
    to(t){ if (!cv) return; target=t; if (still.matches) q=t; draw(); if (q!==target && !raf) raf=requestAnimationFrame(step); },
    off(){ if (raf) cancelAnimationFrame(raf); raf=0; cv?.remove(); cv=null; },
    draw
  };
})();
