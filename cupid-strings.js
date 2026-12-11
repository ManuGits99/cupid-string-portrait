"use strict";
/* ============================================================================
   WOVEN BY CUPIDS  — the engine (no libraries, everything local).
   Pipeline: sky · photo cut-out + soft matte · structure-tensor threads ·
             Hilbert work-split · code-drawn cupids on springs · name writing ·
             live Web-Audio lullaby.
   Config comes from portrait.js / my-portrait.js (window.PORTRAIT) and ?params.
   ============================================================================ */

const Q = new URLSearchParams(location.search);
const P = window.PORTRAIT || {};
const CFG = {
  name:    Q.get('name') ?? (P.name ?? 'Aarzoo'),
  cupids:  parseInt(Q.get('cupids')) || P.cupids || null,  // null -> device default
  seconds: parseFloat(Q.get('seconds')) || P.seconds || 15,
  photoData: P.photoData || null,
  nameFont: P.nameFont || null,
  nameFontFile: P.nameFontFile || null,
  ANALYSIS: 460,
};

// load the custom name font (if set); the weave lasts long enough that it is
// always ready before the name is written. Rebuild the name once it arrives.
if(CFG.nameFont && CFG.nameFontFile){
  try{
    const ff=new FontFace(CFG.nameFont, `url("${encodeURI(CFG.nameFontFile)}")`);
    ff.load().then(f=>{ document.fonts.add(f); if(typeof NAME!=='undefined' && NAME) { buildName(CFG.name); if(haveImage) startShow(); } })
             .catch(err=>console.warn('name font failed to load:',err));
  }catch(e){ console.warn('name font error:',e); }
}

const cv = document.getElementById('stage');
const ctx = cv.getContext('2d');
let W=0, H=0, DPR=1, isPhone=false;

function layout(){
  DPR = Math.min(window.devicePixelRatio||1, 2);
  const vw = (window.visualViewport?window.visualViewport.width:window.innerWidth);
  const vh = (window.visualViewport?window.visualViewport.height:window.innerHeight);
  W = Math.round(vw); H = Math.round(vh);
  isPhone = Math.min(W,H) < 560 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  cv.width = Math.round(W*DPR); cv.height = Math.round(H*DPR);
  cv.style.width = W+'px'; cv.style.height = H+'px';
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
layout();

/* ---------------------------------------------------------------------------
   small helpers
--------------------------------------------------------------------------- */
const rnd  = (a=1,b=0)=> b + Math.random()*(a-b);
const clamp= (x,a,b)=> x<a?a : x>b?b : x;
const lerp = (a,b,t)=> a+(b-a)*t;
const TAU=Math.PI*2;
function rgb(c,a=1){ return `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`; }

/* ===========================================================================
   1. SKY
=========================================================================== */
const Sky = (()=>{
  let stars=[], sparkles=[], clouds=[], bank=[], glitter=[];
  function build(){
    stars=[]; sparkles=[]; clouds=[]; bank=[]; glitter=[];
    const n = Math.round((W*H)/5200);
    for(let i=0;i<n;i++) stars.push({x:rnd(W),y:rnd(H*0.9),r:rnd(1.4,.3),b:rnd(1,.4)});
    for(let i=0;i<Math.round(n*0.08)+10;i++)
      sparkles.push({x:rnd(W),y:rnd(H*0.85),s:rnd(3.4,1.6),ph:rnd(TAU),sp:rnd(2.6,1.0)});
    for(let i=0;i<8;i++) clouds.push({x:rnd(W),y:rnd(H*0.6),s:rnd(260,150),v:rnd(.12,.03),o:rnd(.09,.03)});
    const bw = 150;
    for(let x=-bw; x<W+bw; x+=bw*0.55){
      bank.push({x, y:H - rnd(H*0.11,H*0.05), r:rnd(bw*0.9,bw*0.6), o:rnd(.5,.3),
                 ph:rnd(TAU), v:rnd(.05,.01)});
    }
    for(let i=0;i<70;i++) glitter.push({x:rnd(W),y:rnd(H,H*0.4),vy:rnd(.5,.15),
                 r:rnd(1.8,.6),ph:rnd(TAU), gold:Math.random()<.55});
  }
  function puff(x,y,r,o){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,`rgba(150,130,175,${o})`);
    g.addColorStop(.6,`rgba(120,105,150,${o*0.55})`);
    g.addColorStop(1,`rgba(120,105,150,0)`);
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill();
  }
  function draw(t, portraitCx, portraitCy){
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#05030d'); g.addColorStop(.5,'#0f0822'); g.addColorStop(1,'#1d0f38');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    let hz=ctx.createRadialGradient(W*0.25,H*0.35,0,W*0.25,H*0.35,W*0.6);
    hz.addColorStop(0,'rgba(40,70,140,.12)'); hz.addColorStop(1,'rgba(40,70,140,0)');
    ctx.fillStyle=hz; ctx.fillRect(0,0,W,H);
    hz=ctx.createRadialGradient(W*0.78,H*0.6,0,W*0.78,H*0.6,W*0.6);
    hz.addColorStop(0,'rgba(150,40,120,.12)'); hz.addColorStop(1,'rgba(150,40,120,0)');
    ctx.fillStyle=hz; ctx.fillRect(0,0,W,H);
    for(const s of stars){ ctx.globalAlpha=s.b; ctx.fillStyle='#fff';
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,TAU); ctx.fill(); }
    ctx.globalAlpha=1;
    for(const s of sparkles){
      const a=(Math.sin(t*s.sp+s.ph)*0.5+0.5);
      if(a<0.05) continue;
      const len=s.s*(0.6+a);
      ctx.strokeStyle=`rgba(255,246,230,${a})`; ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(s.x-len,s.y); ctx.lineTo(s.x+len,s.y);
      ctx.moveTo(s.x,s.y-len); ctx.lineTo(s.x,s.y+len); ctx.stroke();
    }
    for(const c of clouds){ c.x += c.v; if(c.x-c.s>W) c.x=-c.s;
      const gg=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,c.s);
      gg.addColorStop(0,`rgba(180,185,215,${c.o})`); gg.addColorStop(1,'rgba(180,185,215,0)');
      ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(c.x,c.y,c.s,0,TAU); ctx.fill(); }
    if(portraitCx!=null){
      const pg=ctx.createRadialGradient(portraitCx,portraitCy,0,portraitCx,portraitCy,Math.min(W,H)*0.5);
      pg.addColorStop(0,'rgba(150,90,220,.16)'); pg.addColorStop(1,'rgba(150,90,220,0)');
      ctx.fillStyle=pg; ctx.fillRect(0,0,W,H);
    }
    for(const p of glitter){ p.y-=p.vy; p.ph+=0.04; if(p.y<-5){p.y=H+5; p.x=rnd(W);}
      const a=(Math.sin(p.ph)*0.4+0.6)*0.6;
      ctx.fillStyle = p.gold?`rgba(255,215,130,${a})`:`rgba(255,170,215,${a})`;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,TAU); ctx.fill(); }
    for(const b of bank){ b.x+=b.v; if(b.x-b.r>W) b.x=-b.r;
      const yy=b.y+Math.sin(t*0.3+b.ph)*4;
      puff(b.x,yy,b.r,b.o);
      puff(b.x+b.r*0.4,yy+b.r*0.2,b.r*0.7,b.o*0.9);
      puff(b.x-b.r*0.4,yy+b.r*0.15,b.r*0.75,b.o*0.85);
    }
  }
  return {build,draw};
})();

/* ===========================================================================
   2. PHOTO LOAD  ->  3. CUT-OUT + SOFT MATTE  ->  4. STRUCTURE-TENSOR THREADS
=========================================================================== */
let ANA=null;          // {w,h,rgb:Float32Array(3n), alpha:Float32Array(n)}
let THREADS=null;      // array of {pts:[{x,y}...analysis space], col, width, alpha, cls}
let haveImage=false;

function loadImageBitmap(img){
  const scale = CFG.ANALYSIS/Math.max(img.width,img.height);
  const w=Math.max(1,Math.round(img.width*scale)), h=Math.max(1,Math.round(img.height*scale));
  const oc=document.createElement('canvas'); oc.width=w; oc.height=h;
  const oct=oc.getContext('2d',{willReadFrequently:true});
  oct.drawImage(img,0,0,w,h);
  const data=oct.getImageData(0,0,w,h).data;
  const n=w*h, col=new Float32Array(n*3);
  for(let i=0;i<n;i++){ col[i*3]=data[i*4]; col[i*3+1]=data[i*4+1]; col[i*3+2]=data[i*4+2]; }
  ANA={w,h,rgb:col};
  cutout(); buildThreads();
  haveImage=true;
  startShow();
  const startButton=document.getElementById('startBtn');
  startButton.disabled=false; startButton.firstChild.textContent='Start the surprise ';
}

/* --- cut-out: background detect + flood fill + soft matte + unmix --------- */
function cutout(){
  const {w,h,rgb:C}=ANA, n=w*h;
  let br=0,bg=0,bb=0,cnt=0;
  const sample=(x,y)=>{const i=(y*w+x)*3; br+=C[i];bg+=C[i+1];bb+=C[i+2];cnt++;};
  for(let x=0;x<w;x++){ sample(x,0); sample(x,1); }
  for(let y=0;y<h;y++){ sample(0,y); sample(1,y); sample(w-1,y); sample(w-2,y); }
  const B=[br/cnt,bg/cnt,bb/cnt];
  const d2=(i)=>{const dr=C[i*3]-B[0],dg=C[i*3+1]-B[1],db=C[i*3+2]-B[2]; return dr*dr+dg*dg+db*db;};
  // how uniform is the border? (plain backdrop -> low variance)
  let varSum=0, vCnt=0;
  const vSample=(x,y)=>{ varSum+=d2(y*w+x); vCnt++; };
  for(let x=0;x<w;x++){ vSample(x,0); vSample(x,1); }
  for(let y=0;y<h;y++){ vSample(0,y); vSample(1,y); vSample(w-1,y); vSample(w-2,y); }
  const borderVar = varSum/vCnt;   // mean squared distance of the border from its own mean
  const TH=70*70;
  const isBG=new Uint8Array(n);
  const stack=[];
  for(let x=0;x<w;x++){ stack.push(x); stack.push((h-1)*w+x); }
  for(let y=0;y<h;y++){ stack.push(y*w); stack.push(y*w+w-1); }
  while(stack.length){
    const p=stack.pop(); if(isBG[p]) continue;
    if(d2(p)>TH) continue;
    isBG[p]=1;
    const x=p%w, y=(p/w)|0;
    if(x>0)stack.push(p-1); if(x<w-1)stack.push(p+1);
    if(y>0)stack.push(p-w); if(y<h-1)stack.push(p+w);
  }
  let bgCount=0; for(let i=0;i<n;i++) if(isBG[i]) bgCount++;
  const bgFrac=bgCount/n;
  // No clean backdrop (busy / full-frame close-up like a baby face): keep the WHOLE photo.
  if(borderVar>1600 || bgFrac>0.55){
    // No clean backdrop: keep the whole photo but fade the edges softly into the
    // sky with a smooth vignette (no hard rectangle), plus rounded corners.
    const alpha=new Float32Array(n);
    const smooth=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); };
    const mL=w*0.17, mR=w*0.17, mT=h*0.15, mB=h*0.13;
    const cx0=(w-1)/2, cy0=(h-1)/2;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      let f=1;
      f=Math.min(f, smooth(x/mL));            // left
      f=Math.min(f, smooth((w-1-x)/mR));      // right
      f=Math.min(f, smooth(y/mT));            // top
      f=Math.min(f, smooth((h-1-y)/mB));      // bottom
      // gentle oval vignette so the whole thing reads as a soft cloud of threads
      const nx=(x-cx0)/(w*0.62), ny=(y-cy0)/(h*0.62);
      f=Math.min(f, smooth(1.0 - (nx*nx+ny*ny)*0.9));
      alpha[y*w+x]=f;
    }
    ANA.alpha=alpha; ANA.B=B;
    return;
  }
  const solid=new Uint8Array(n);
  for(let i=0;i<n;i++){ if(!isBG[i] && d2(i)>230*230) solid[i]=1; }
  for(let i=0;i<n;i++){ if(!isBG[i] && !solid[i] && d2(i)>120*120) solid[i]=1; }
  const F=new Float32Array(n*3);
  const seen=new Uint8Array(n);
  let q=[];
  for(let i=0;i<n;i++){ if(solid[i]){ F[i*3]=C[i*3];F[i*3+1]=C[i*3+1];F[i*3+2]=C[i*3+2]; seen[i]=1; q.push(i);} }
  const band=5; let ring=0;
  while(q.length && ring<band){
    const nq=[];
    for(const p of q){
      const x=p%w,y=(p/w)|0;
      const nb=[]; if(x>0)nb.push(p-1); if(x<w-1)nb.push(p+1); if(y>0)nb.push(p-w); if(y<h-1)nb.push(p+w);
      for(const m of nb){ if(!seen[m]){ seen[m]=1; F[m*3]=F[p*3];F[m*3+1]=F[p*3+1];F[m*3+2]=F[p*3+2]; nq.push(m);} }
    }
    q=nq; ring++;
  }
  const alpha=new Float32Array(n);
  for(let i=0;i<n;i++){
    if(solid[i]){ alpha[i]=1; continue; }
    if(isBG[i] && !seen[i]){ alpha[i]=0; continue; }
    const fr=F[i*3]-B[0], fg=F[i*3+1]-B[1], fb=F[i*3+2]-B[2];
    const fd=fr*fr+fg*fg+fb*fb;
    if(fd<1){ alpha[i]= isBG[i]?0:1; continue; }
    const cr=C[i*3]-B[0], cg=C[i*3+1]-B[1], cb=C[i*3+2]-B[2];
    let a=(cr*fr+cg*fg+cb*fb)/fd;
    a=clamp(a,0,1); alpha[i]=a;
    if(a>0.02){
      C[i*3]  = clamp(B[0]+cr/a,0,255);
      C[i*3+1]= clamp(B[1]+cg/a,0,255);
      C[i*3+2]= clamp(B[2]+cb/a,0,255);
    }
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x; let f=1;
    const by=(y-(h*0.89))/(h*0.11); if(by>0) f=Math.min(f,1-clamp(by,0,1));
    const sl=(x-(w*0.85))/(w*0.15); if(sl>0) f=Math.min(f,1-clamp(sl,0,1));
    const sr=((w*0.15)-x)/(w*0.15); if(sr>0) f=Math.min(f,1-clamp(sr,0,1));
    alpha[i]*=f;
  }
  ANA.alpha=alpha; ANA.B=B;
}

/* --- structure tensor -> flow field --------------------------------------- */
function buildFlow(){
  const {w,h,rgb:C}=ANA, n=w*h;
  const gray=new Float32Array(n);
  for(let i=0;i<n;i++) gray[i]=0.299*C[i*3]+0.587*C[i*3+1]+0.114*C[i*3+2];
  const gx=new Float32Array(n), gy=new Float32Array(n);
  const at=(x,y)=>gray[clamp(y,0,h-1)*w+clamp(x,0,w-1)];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    gx[i]=(at(x+1,y-1)+2*at(x+1,y)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x-1,y)+at(x-1,y+1));
    gy[i]=(at(x-1,y+1)+2*at(x,y+1)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x,y-1)+at(x+1,y-1));
  }
  let Jxx=new Float32Array(n),Jxy=new Float32Array(n),Jyy=new Float32Array(n);
  for(let i=0;i<n;i++){ Jxx[i]=gx[i]*gx[i]; Jxy[i]=gx[i]*gy[i]; Jyy[i]=gy[i]*gy[i]; }
  const blur=(src)=>{ const t=new Float32Array(n),o=new Float32Array(n),r=3;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,c=0;for(let k=-r;k<=r;k++){const xx=clamp(x+k,0,w-1);s+=src[y*w+xx];c++;}t[y*w+x]=s/c;}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,c=0;for(let k=-r;k<=r;k++){const yy=clamp(y+k,0,h-1);s+=t[yy*w+x];c++;}o[y*w+x]=s/c;}
    return o; };
  Jxx=blur(Jxx); Jxy=blur(Jxy); Jyy=blur(Jyy);
  const fx=new Float32Array(n), fy=new Float32Array(n), coh=new Float32Array(n);
  for(let i=0;i<n;i++){
    const a=Jxx[i],b=Jxy[i],c=Jyy[i];
    const theta=0.5*Math.atan2(2*b, a-c);
    fx[i]=-Math.sin(theta); fy[i]=Math.cos(theta);
    const tr=a+c, det=Math.sqrt((a-c)*(a-c)+4*b*b);
    const l1=(tr+det)/2, l2=(tr-det)/2;
    coh[i]= (l1+l2>1e-4)? (l1-l2)/(l1+l2) : 0;
    coh[i]*= Math.min(1, Math.sqrt(l1)/40);
  }
  ANA.flow={fx,fy,coh,gray};
}

/* --- threads: streamlines integrated in analysis space -------------------- */
function sampleAlpha(x,y){ const {w,h,alpha}=ANA; const xi=clamp(x|0,0,w-1),yi=clamp(y|0,0,h-1); return alpha[yi*w+xi]; }
function sampleCol(x,y){ const {w,h,rgb:C}=ANA; const xi=clamp(x|0,0,w-1),yi=clamp(y|0,0,h-1); const i=(yi*w+xi)*3; return [C[i],C[i+1],C[i+2]]; }
function sampleFlow(x,y){ const {w,h,flow}=ANA; const xi=clamp(x|0,0,w-1),yi=clamp(y|0,0,h-1); const i=yi*w+xi; return [flow.fx[i],flow.fy[i],flow.coh[i]]; }

const DARK_TINTS=[[120,60,90],[110,40,65],[150,70,95],[150,95,65],[120,80,60]]; // plum,wine,rose,copper,chestnut
function enrich(col,alpha,strand){
  let [r,g,b]=col;
  const lum=(r+g+b)/3;
  if(lum<80){   // only the genuinely dark hair/clothes get the warm tint
    const tint=DARK_TINTS[(Math.random()*DARK_TINTS.length)|0];
    const t=0.28; r=lerp(r,tint[0],t); g=lerp(g,tint[1],t); b=lerp(b,tint[2],t);
    if(b>r) b=r*0.9;  // keep close to brown-black, never sky-blue
  }
  // gentle "a little richer" only (keep skin photoreal, not orange)
  const mn=Math.min(r,g,b);
  r=clamp(r+(r-mn)*0.10,0,255); g=clamp(g+(g-mn)*0.10,0,255); b=clamp(b+(b-mn)*0.10,0,255);
  if(strand){ r=clamp(r+22,0,255); g=clamp(g+18,0,255); b=clamp(b+22,0,255); } // silk highlight
  return [r,g,b];
}

function streamline(sx,sy, maxLen){
  const {w,h}=ANA;
  const pts=[{x:sx,y:sy}];
  const col0=sampleCol(sx,sy);
  for(const dir of [1,-1]){
    let x=sx,y=sy, px=0,py=0, first=true;
    const seg=[];
    for(let s=0;s<maxLen;s++){
      let [vx,vy,coh]=sampleFlow(x,y);
      // flat skin has no real edge direction -> keep the stroke short so it
      // lays down clean colour instead of swirling into fingerprint smudges.
      if(s>2 && coh<0.06) break;
      if(dir<0 && first){ vx=-vx; vy=-vy; }
      if(!first && (vx*px+vy*py)<0){ vx=-vx; vy=-vy; }
      const m=Math.hypot(vx,vy)||1; vx/=m; vy/=m;
      x+= vx*1.1; y+= vy*1.1; px=vx; py=vy; first=false;
      if(x<0||y<0||x>=w||y>=h) break;
      if(sampleAlpha(x,y)<0.04) break;
      const cc=sampleCol(x,y);
      const dc=Math.abs(cc[0]-col0[0])+Math.abs(cc[1]-col0[1])+Math.abs(cc[2]-col0[2]);
      if(dc>120) break;
      seg.push({x,y});
    }
    if(dir>0) for(const p of seg) pts.push(p);
    else for(const p of seg) pts.unshift(p);
  }
  return pts;
}

function buildThreads(){
  buildFlow();
  const {w,h}=ANA;
  THREADS=[];
  let STRONG_CUT=0.15;
  { const cs=ANA.flow.coh, arr=[]; for(let i=0;i<cs.length;i+=3) arr.push(cs[i]);
    arr.sort((a,b)=>a-b); STRONG_CUT=arr[Math.floor(arr.length*0.76)]||0.15; }
  function pass(spacing,width,baseAlpha,maxLen,onlyStrong,cls){
    for(let gy=spacing*0.5; gy<h; gy+=spacing)
      for(let gx=spacing*0.5; gx<w; gx+=spacing){
        const x=gx+rnd(spacing*0.4,-spacing*0.4), y=gy+rnd(spacing*0.4,-spacing*0.4);
        const a=sampleAlpha(x,y); if(a<0.05) continue;
        const [, , coh]=sampleFlow(x,y);
        if(onlyStrong && coh < STRONG_CUT) continue;
        const pts=streamline(x,y,maxLen);
        if(pts.length<3) continue;
        let r=0,g=0,b=0; for(const p of pts){const c=sampleCol(p.x,p.y); r+=c[0];g+=c[1];b+=c[2];}
        const k=pts.length; let col=[r/k,g/k,b/k];
        const strand = Math.random()<1/14;
        col=enrich(col,a,strand);
        THREADS.push({pts,col,width,alpha:baseAlpha*clamp(a,0,1),cls});
      }
  }
  const sc = CFG.ANALYSIS/460;
  pass(3.4*sc, 4.0, 0.9, 18, false, 'under');   // soft underlay: dense + short so it fills gaps without blobbing
  pass(2.6*sc, 1.5, 1.0, 40, false, 'main');    // dense main weave of fine strings
  pass(2.3*sc, 1.0, 1.0, 16, true , 'fine');    // fine short threads define eyes/brows/lips/hair
  hilbertSort(THREADS,w,h);
}

/* Hilbert index for a point (order 128) */
function hilbertD(x,y,order){
  let rx,ry,d=0;
  for(let s=order>>1; s>0; s>>=1){
    rx=(x&s)>0?1:0; ry=(y&s)>0?1:0;
    d += s*s*((3*rx)^ry);
    if(ry===0){ if(rx===1){ x=s-1-x; y=s-1-y; } const t=x; x=y; y=t; }
  }
  return d;
}
function hilbertSort(arr,w,h){
  const ORD=128;
  for(const th of arr){ const p=th.pts[(th.pts.length/2)|0];
    const hx=clamp(Math.round(p.x/w*(ORD-1)),0,ORD-1), hy=clamp(Math.round(p.y/h*(ORD-1)),0,ORD-1);
    th.h=hilbertD(hx,hy,ORD); }
  arr.sort((a,b)=>a.h-b.h);
}

/* ===========================================================================
   5. CUPIDS  — original cherubs drawn in code, pre-rendered to 24 flap frames
=========================================================================== */
const CUPID_FRAMES=[]; const CUPID_SIZE=72;
function buildCupids(){
  CUPID_FRAMES.length=0;
  for(let f=0;f<24;f++){
    const c=document.createElement('canvas'); c.width=CUPID_SIZE; c.height=CUPID_SIZE;
    const g=c.getContext('2d');
    drawCupid(g,CUPID_SIZE/2,CUPID_SIZE/2, (f/24)*TAU);
    CUPID_FRAMES.push(c);
  }
}
/* a pretty butterfly, drawn in code; `flap` animates the wing beat */
function drawCupid(g,cx,cy,flap){
  // wing "openness" as seen from the front: horizontal squash as it beats
  const open = 0.32 + 0.68*(0.5+0.5*Math.cos(flap));   // 0.32 (closed) .. 1 (open)
  // soft pink glow
  const glow=g.createRadialGradient(cx,cy,0,cx,cy,28);
  glow.addColorStop(0,'rgba(255,180,225,.45)'); glow.addColorStop(1,'rgba(255,180,225,0)');
  g.fillStyle=glow; g.beginPath(); g.arc(cx,cy,28,0,TAU); g.fill();

  function wingPair(side){
    g.save();
    g.translate(cx,cy);
    g.scale(side*open, 1);           // squash horizontally for the beat
    // upper wing
    let grd=g.createLinearGradient(0,-14,20,2);
    grd.addColorStop(0,'#ffd7ec'); grd.addColorStop(.5,'#ff9ad1'); grd.addColorStop(1,'#c89bff');
    g.fillStyle=grd;
    g.beginPath(); g.moveTo(1,-2);
    g.bezierCurveTo(6,-18, 22,-20, 20,-6);
    g.bezierCurveTo(19,0, 9,1, 1,-2); g.closePath(); g.fill();
    // lower wing
    grd=g.createLinearGradient(0,2,16,16);
    grd.addColorStop(0,'#ffc6e3'); grd.addColorStop(1,'#ffe08a');
    g.fillStyle=grd;
    g.beginPath(); g.moveTo(1,1);
    g.bezierCurveTo(10,3, 17,10, 12,16);
    g.bezierCurveTo(6,20, 1,10, 1,1); g.closePath(); g.fill();
    // wing edge + dots
    g.strokeStyle='rgba(180,110,200,.5)'; g.lineWidth=0.8;
    g.beginPath(); g.moveTo(1,-2);
    g.bezierCurveTo(6,-18, 22,-20, 20,-6); g.stroke();
    g.fillStyle='rgba(255,255,255,.75)';
    g.beginPath(); g.arc(13,-9,1.6,0,TAU); g.arc(9,9,1.3,0,TAU); g.fill();
    g.restore();
  }
  wingPair(-1); wingPair(1);

  // body
  g.fillStyle='#3a2a4a';
  g.beginPath(); g.ellipse(cx,cy+1,2.1,9,0,0,TAU); g.fill();
  g.fillStyle='rgba(255,255,255,.25)';
  g.beginPath(); g.ellipse(cx-0.6,cy,0.8,8,0,0,TAU); g.fill();
  // head
  g.fillStyle='#3a2a4a'; g.beginPath(); g.arc(cx,cy-9,2.4,0,TAU); g.fill();
  // antennae with little clubs
  g.strokeStyle='#3a2a4a'; g.lineWidth=1; g.lineCap='round';
  g.beginPath(); g.moveTo(cx,cy-10); g.quadraticCurveTo(cx-5,cy-16,cx-7,cy-17);
                 g.moveTo(cx,cy-10); g.quadraticCurveTo(cx+5,cy-16,cx+7,cy-17); g.stroke();
  g.fillStyle='#ffb0d8';
  g.beginPath(); g.arc(cx-7,cy-17,1.3,0,TAU); g.arc(cx+7,cy-17,1.3,0,TAU); g.fill();
}
function heart(g,x,y,s){ g.beginPath();
  g.moveTo(x,y+s*0.8);
  g.bezierCurveTo(x+s,y-s*0.4, x+s*1.2,y+s*0.4, x,y+s*1.2);
  g.bezierCurveTo(x-s*1.2,y+s*0.4, x-s,y-s*0.4, x,y+s*0.8);
  g.fill(); }

/* ===========================================================================
   PORTRAIT PLACEMENT (analysis -> screen)
=========================================================================== */
let MAP={ox:0,oy:0,s:1,cx:0,cy:0};
function computeMap(){
  if(!ANA) return;
  // fit the portrait inside BOTH a height budget and the screen width, so it
  // never overflows on narrow phones; leave room below for the name.
  const targetH = H*(isPhone?0.46:0.56);
  const targetW = W*(isPhone?0.90:0.80);
  const s = Math.min(targetH/ANA.h, targetW/ANA.w);
  const pw = ANA.w*s, ph=ANA.h*s;
  const ox = (W-pw)/2;
  const oy = (isPhone? H*0.11 : H*0.12);
  MAP={ox,oy,s,cx:ox+pw/2, cy:oy+ph/2};
}
const A2S = p => ({x:MAP.ox+p.x*MAP.s, y:MAP.oy+p.y*MAP.s});

/* ===========================================================================
   6. THREAD BAKE LAYER + GLOW
=========================================================================== */
let layer=null, lctx=null, glowC=null, glowCtx=null, lastGlow=0, bakedCount=0;
let portraitImg=null;   // the CLEAR cut-out photo (soft edges) the weave resolves into
let clarity=0;          // 0 = pure threads (weaving), FINAL_CLARITY = finished look
const FINAL_CLARITY=0.7;// keep ~30% of the woven threads showing so it stays "art", not a flat photo
function makeLayer(){
  layer=document.createElement('canvas'); layer.width=Math.round(W*DPR); layer.height=Math.round(H*DPR);
  lctx=layer.getContext('2d'); lctx.setTransform(DPR,0,0,DPR,0,0);
  glowC=document.createElement('canvas'); glowC.width=Math.round(W*0.25); glowC.height=Math.round(H*0.25);
  glowCtx=glowC.getContext('2d');
  bakedCount=0; clarity=0;
}
/* the real photo with its soft matte, built once from the analysis data */
function buildPortraitImg(){
  const {w,h,rgb:C,alpha}=ANA;
  const tmp=document.createElement('canvas'); tmp.width=w; tmp.height=h;
  const tc=tmp.getContext('2d');
  const id=tc.createImageData(w,h), d=id.data;
  for(let i=0;i<w*h;i++){
    d[i*4]=C[i*3]; d[i*4+1]=C[i*3+1]; d[i*4+2]=C[i*3+2];
    d[i*4+3]=clamp(alpha?alpha[i]:1,0,1)*255;
  }
  tc.putImageData(id,0,0);
  portraitImg=tmp;
}
function bakeThread(th){
  const p0=A2S(th.pts[0]);
  lctx.strokeStyle=rgb(th.col, clamp(th.alpha,0,1));
  lctx.lineWidth=th.width; lctx.lineCap='round'; lctx.lineJoin='round';
  lctx.beginPath(); lctx.moveTo(p0.x,p0.y);
  for(let i=1;i<th.pts.length;i++){ const p=A2S(th.pts[i]); lctx.lineTo(p.x,p.y); }
  lctx.stroke();
}
function refreshGlow(){
  glowCtx.clearRect(0,0,glowC.width,glowC.height);
  glowCtx.drawImage(layer,0,0,glowC.width,glowC.height);
}
function drawLayer(t,bloom){
  ctx.drawImage(layer, 0,0, W, H);   // steady (no wobble)
  ctx.save(); ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=0.12+bloom*0.4;   // subtle during weave; blooms only at the finish
  ctx.drawImage(glowC,0,0,W,H);
  ctx.restore();
  // the CLEAR photo resolves on top of the threads toward the finish — but it is
  // drawn in thin strips with a gentle sine ripple + bob, so it floats and
  // shimmers like living threads instead of looking like a flat pasted photo.
  if(clarity>0 && portraitImg){
    ctx.save();
    ctx.globalAlpha=clamp(clarity,0,1);
    ctx.drawImage(portraitImg, MAP.ox, MAP.oy, ANA.w*MAP.s, ANA.h*MAP.s);  // steady (no wobble)
    // soft living shimmer over the face
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=clamp(clarity,0,1)*(0.05+0.035*Math.sin(t*1.7));
    ctx.drawImage(glowC,0,0,W,H);
    ctx.restore();
  }
}

/* ===========================================================================
   7. NAME WRITING  — render · Zhang-Suen thin · split strokes · pen reveal
=========================================================================== */
let NAME=null;
function buildName(text){
  NAME=null;
  if(!text || !text.trim()){ return; }
  const targetH = H*0.14;
  let fs=Math.round(targetH*1.4);
  const font = (sz)=> CFG.nameFont
    ? `${sz}px "${CFG.nameFont}", "Brush Script MT", cursive`
    : `italic 700 ${sz}px "Brush Script MT","Segoe Script","Snell Roundhand",cursive`;
  // render onto an oversized scratch, then crop tight to the ink (no empty padding)
  const sc=document.createElement('canvas'); const sg=sc.getContext('2d');
  sg.font=font(fs);
  let tw=sg.measureText(text).width;
  const maxW=W*0.86, pad=Math.round(fs*0.6);
  if(tw+pad*2>maxW){ fs=Math.floor(fs*maxW/(tw+pad*2)); sg.font=font(fs); tw=sg.measureText(text).width; }
  sc.width=Math.ceil(tw+pad*2); sc.height=Math.ceil(fs*2.4);
  sg.font=font(fs); sg.textBaseline='alphabetic'; sg.textAlign='left';
  sg.fillStyle='#fff'; sg.fillText(text, pad, sc.height*0.68);
  // find the ink bounding box
  const SW=sc.width, SH=sc.height, dd=sg.getImageData(0,0,SW,SH).data;
  let minX=SW,minY=SH,maxX=0,maxY=0;
  for(let y=0;y<SH;y++)for(let x=0;x<SW;x++){ if(dd[(y*SW+x)*4+3]>80){
    if(x<minX)minX=x; if(x>maxX)maxX=x; if(y<minY)minY=y; if(y>maxY)maxY=y; } }
  if(maxX<minX) return;
  const m=Math.round(fs*0.14);
  minX=Math.max(0,minX-m); minY=Math.max(0,minY-m); maxX=Math.min(SW-1,maxX+m); maxY=Math.min(SH-1,maxY+m);
  const w=maxX-minX+1, h=maxY-minY+1;
  // tight gradient-filled, glowing letters
  const img=document.createElement('canvas'); img.width=w; img.height=h;
  const ig=img.getContext('2d');
  ig.drawImage(sc, minX,minY,w,h, 0,0,w,h);
  const grad=ig.createLinearGradient(0,0,w,0);
  grad.addColorStop(0,'#ff9ad1'); grad.addColorStop(.5,'#ffe08a'); grad.addColorStop(1,'#c89bff');
  ig.globalCompositeOperation='source-in'; ig.fillStyle=grad; ig.fillRect(0,0,w,h);
  // per-column vertical centre of the ink, so the pen rides along the script
  const id=ig.getImageData(0,0,w,h).data, colC=new Float32Array(w); let lastC=h*0.5;
  for(let x=0;x<w;x++){ let sy=0,c=0;
    for(let y=0;y<h;y++){ if(id[(y*w+x)*4+3]>80){ sy+=y; c++; } }
    colC[x]= c? (lastC=sy/c) : lastC;
  }
  NAME={img,w,h,fs,colC};
}
function zhangSuen(src,w,h){
  let a=src.slice();
  const idx=(x,y)=>y*w+x;
  const P=(a,x,y)=>[a[idx(x,y-1)],a[idx(x+1,y-1)],a[idx(x+1,y)],a[idx(x+1,y+1)],a[idx(x,y+1)],a[idx(x-1,y+1)],a[idx(x-1,y)],a[idx(x-1,y-1)]];
  let changed=true;
  while(changed){
    changed=false;
    for(let step=0;step<2;step++){
      const del=[];
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        if(!a[idx(x,y)]) continue;
        const p=P(a,x,y);
        let B=0; for(const v of p) B+=v;
        if(B<2||B>6) continue;
        let A=0; for(let k=0;k<8;k++){ if(p[k]===0&&p[(k+1)%8]===1) A++; }
        if(A!==1) continue;
        const [p2,p3,p4,p5,p6,p7,p8,p9]=p;
        if(step===0){ if(p2*p4*p6!==0) continue; if(p4*p6*p8!==0) continue; }
        else       { if(p2*p4*p8!==0) continue; if(p2*p6*p8!==0) continue; }
        del.push(idx(x,y));
      }
      if(del.length){ changed=true; for(const d of del) a[d]=0; }
    }
  }
  return a;
}
function traceStrokes(sk,w,h){
  const idx=(x,y)=>y*w+x;
  const nbrs=(x,y)=>{const r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<w&&ny<h&&sk[idx(nx,ny)])r.push([nx,ny]);}return r;};
  const deg=new Uint8Array(w*h);
  const pts=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++) if(sk[idx(x,y)]){ deg[idx(x,y)]=nbrs(x,y).length; pts.push([x,y]); }
  const used=new Uint8Array(w*h);
  const strokes=[];
  const starts=pts.filter(([x,y])=>deg[idx(x,y)]!==2).concat(pts);
  for(const [sx,sy] of starts){
    if(used[idx(sx,sy)]) continue;
    const seedList = (deg[idx(sx,sy)]!==2)? nbrs(sx,sy) : [nbrs(sx,sy)[0]];
    for(const first of seedList){
      if(!first||used[idx(first[0],first[1])]) continue;
      const stroke=[{x:sx,y:sy}]; used[idx(sx,sy)]=1;
      let cx=first[0],cy=first[1],px=sx,py=sy;
      while(true){
        if(used[idx(cx,cy)]) break;
        used[idx(cx,cy)]=1; stroke.push({x:cx,y:cy});
        if(deg[idx(cx,cy)]>2) break;
        const nn=nbrs(cx,cy).filter(([x,y])=>!(x===px&&y===py)&&!used[idx(x,y)]);
        if(!nn.length) break;
        px=cx;py=cy; cx=nn[0][0]; cy=nn[0][1];
      }
      if(stroke.length>4) strokes.push(stroke);
    }
  }
  return strokes;
}

/* ===========================================================================
   8. MUSIC  — composed & synthesized live (Web Audio API)
=========================================================================== */
const Music=(()=>{
  const audio=new Audio('dilruba-dilnasheen-30-second.mp3');
  audio.loop=false;
  audio.preload='auto';
  let on=localStorage.getItem('cupidSound')!=='off';
  function start(force=false){
    if(force){ on=true; localStorage.setItem('cupidSound','on'); updateSndIcon(); }
    if(!on){ hideHint(); return; }
    audio.play().then(hideHint).catch(()=>{
      hintEl.textContent='♪ Click or tap to play music';
    });
  }
  function toggle(){
    on=!on;
    localStorage.setItem('cupidSound',on?'on':'off');
    if(on) start(); else { audio.pause(); hideHint(); }
    updateSndIcon();
    return on;
  }
  // The previous synthesized music and sound effects are disabled.
  return {start,toggle,isOn:()=>on,harp:()=>{},rise:()=>{}, progress:()=>Math.min(1,audio.currentTime/20), ended:()=>audio.ended, restart:()=>{ audio.currentTime=0; if(on) start(); }};
})();

/* ===========================================================================
   SHOW STATE MACHINE
=========================================================================== */
const PHASE={FLYIN:'flyin', WEAVE:'weave', BLOOM:'bloom', NAME:'name', HOLD:'hold', DRIFT:'drift'};
let phase=PHASE.FLYIN, phaseT=0, showT=0;
let showStarted=false, finishPromptShown=false;
let cupids=[], patches=[], bloom=0, driftY=0, sparkleShower=[];
let hearts=[];

function nCupids(){ return CFG.cupids || (isPhone?16:28); }

function spring(c,dt){
  const k=c.k, steps=4, h=dt/steps;
  for(let s=0;s<steps;s++){
    const ax=-k*k*(c.x-c.tx)-2*k*c.vx;
    const ay=-k*k*(c.y-c.ty)-2*k*c.vy;
    c.vx+=ax*h; c.vy+=ay*h; c.x+=c.vx*h; c.y+=c.vy*h;
  }
}

function startShow(){
  finishPromptShown=false;
  document.getElementById('finishPrompt').hidden=true;
  document.getElementById('finishNameForm').hidden=true;
  computeMap(); makeLayer(); buildPortraitImg(); buildCupids(); buildName(CFG.name);
  Sky.build();
  const nC=Math.max(2,nCupids()); patches=[];
  const nameCount=NAME?Math.min(nC-1,Math.max(1,Math.ceil(nC*0.3))):0;
  const total=THREADS.length, per=Math.ceil(total/(nC-nameCount));
  for(let i=0;i<nC;i++) patches.push(i<nameCount?[]:THREADS.slice((i-nameCount)*per,(i-nameCount+1)*per));
  cupids=[];
  for(let i=0;i<nC;i++){
    const edge=i%4, m=120;
    let x,y;
    if(edge===0){x=rnd(W);y=-m;} else if(edge===1){x=W+m;y=rnd(H);}
    else if(edge===2){x=rnd(W);y=H+m;} else {x=-m;y=rnd(H);}
    cupids.push({x,y,vx:0,vy:0,tx:MAP.cx,ty:MAP.cy,k:7, faceT:1, lean:0,
                 flap:rnd(TAU), patch:i, done:0, lineT:0, alive:true, ni:0});
  }
  bakedCount=0; bloom=0; driftY=0; sparkleShower=[];
  phase=PHASE.FLYIN; phaseT=0; showT=0;
  setupNamePen();
  lastTS=performance.now();
}

function weaveStep(dt){
  for(const c of cupids){
    if(c.nameWorker) continue;
    const patch=patches[c.patch]; if(!patch||!patch.length){ c.done=1; continue; }
    const frac=Music.progress();
    const targetIdx=Math.floor(frac*patch.length);
    while(c.ni<targetIdx && c.ni<patch.length){
      bakeThread(patch[c.ni]); c.ni++; bakedCount++;
      if(c.ni%6===0) Music.harp();
    }
    const cur=patch[Math.min(c.ni,patch.length-1)];
    if(cur){ const gp=A2S(cur.pts[(cur.pts.length*0.5)|0]); c.tx=lerp(c.tx,gp.x,0.5); c.ty=lerp(c.ty,gp.y,0.5); }
    if(frac>=1) c.done=1;
  }
}
function allDone(){ return cupids.every(c=>c.done); }

/* ===========================================================================
   MAIN LOOP
=========================================================================== */
let lastTS=performance.now();
function frame(ts){
  const dt=Math.min(0.05,(ts-lastTS)/1000); lastTS=ts; showT+=dt; phaseT+=dt;
  try{
  if(finishPromptShown && !document.getElementById('finishPrompt').hidden){ requestAnimationFrame(frame); return; }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  Sky.draw(showT, ANA?MAP.cx:null, ANA?MAP.cy+(phase===PHASE.DRIFT?driftY:0):null);

  if(haveImage && showStarted){
    if(phase===PHASE.FLYIN){
      for(const c of cupids){ c.tx=lerp(c.tx,MAP.cx,0.02); c.ty=lerp(c.ty,MAP.cy,0.02); }
      phase=PHASE.WEAVE; phaseT=0;
    } else if(phase===PHASE.WEAVE){
      weaveStep(dt);
      nameStep(dt);
      if(performance.now()-lastGlow>250){ refreshGlow(); lastGlow=performance.now(); }
      if(allDone()){ phase=PHASE.BLOOM; phaseT=0; refreshGlow(); }
    } else if(phase===PHASE.BLOOM){
      bloom=Math.min(1, phaseT*2);
      clarity=clamp(phaseT/0.8,0,1)*FINAL_CLARITY;   // resolve, but keep woven texture
      if(sparkleShower.length<120 && Math.random()<0.6)
        sparkleShower.push({x:MAP.cx+rnd(W*0.2,-W*0.2),y:MAP.cy+rnd(H*0.2,-H*0.2),
          vx:rnd(.6,-.6),vy:rnd(.4,-1.0),life:1,gold:Math.random()<.5});
      if(phaseT>1.4){
        phase=PHASE.HOLD; phaseT=0;
        sendButterfliesAway();
      }
    } else if(phase===PHASE.NAME){
      clarity=FINAL_CLARITY;
      bloom=Math.max(0.2, 1-phaseT*0.4);
      nameStep(dt);
      if(namePenDone()){ phase=PHASE.HOLD; phaseT=0;
        sendButterfliesAway(); }
    } else if(phase===PHASE.HOLD){
      clarity=FINAL_CLARITY;
      bloom=Math.max(0.12,bloom-dt*0.1);
      if(Music.ended() && !finishPromptShown){
        finishPromptShown=true;
        document.getElementById('finishPrompt').hidden=false;
      }
    } else if(phase===PHASE.DRIFT){
      driftY -= dt*30; bloom=Math.max(0,bloom-dt*0.2);
      if(phaseT>3){ startShow(); }
    }

    // ambient fairy-dust drifting off the finished portrait (keeps it alive)
    if((phase===PHASE.HOLD||phase===PHASE.NAME) && sparkleShower.length<55 && Math.random()<0.3){
      sparkleShower.push({x:MAP.ox+rnd(ANA.w*MAP.s), y:MAP.oy+rnd(ANA.h*MAP.s),
        vx:rnd(.3,-.3), vy:rnd(-.15,-.55), life:1, gold:Math.random()<.5});
    }

    ctx.save();
    if(phase===PHASE.DRIFT) ctx.translate(0,driftY);
    drawLayer(showT, bloom);
    drawName();
    ctx.restore();

    if(bloom>0){
      ctx.save(); ctx.globalCompositeOperation='lighter';
      const bg=ctx.createRadialGradient(MAP.cx,MAP.cy,0,MAP.cx,MAP.cy,Math.min(W,H)*0.5);
      bg.addColorStop(0,`rgba(255,235,255,${0.22*bloom})`); bg.addColorStop(1,'rgba(255,235,255,0)');
      ctx.fillStyle=bg; ctx.fillRect(0,0,W,H); ctx.restore();
    }
    for(const s of sparkleShower){ s.x+=s.vx; s.y+=s.vy; s.vy+=0.012; s.life-=dt*0.4;
      if(s.life<=0) continue;
      ctx.globalAlpha=clamp(s.life,0,1);
      ctx.fillStyle=s.gold?'#ffd782':'#ff9ad1';
      ctx.beginPath(); ctx.arc(s.x,s.y,1.8,0,TAU); ctx.fill(); }
    ctx.globalAlpha=1;
    sparkleShower=sparkleShower.filter(s=>s.life>0);

    for(const c of cupids){
      if(!c.alive) continue;
      spring(c,dt);
      const want=c.vx>=0?1:-1;
      c.faceT += ((want)-c.faceT) * Math.min(1, dt/0.5);
      c.lean = lerp(c.lean, clamp(c.vx*0.02,-0.4,0.4), 0.1);
      c.flap += dt*14;
      if(c.flyAway && (c.x< -120||c.x>W+120||c.y<-120||c.y>H+120)) c.alive=false;
      drawCupidSprite(c);
    }

    for(const h of hearts){ h.y+=h.vy; h.x+=h.vx; h.vy+=0.05; h.life-=dt;
      if(h.life<=0) continue; ctx.globalAlpha=clamp(h.life,0,1); ctx.fillStyle='#ff6fae';
      heart(ctx,h.x,h.y,h.s); }
    ctx.globalAlpha=1; hearts=hearts.filter(h=>h.life>0);
  }
  }catch(e){ if(!frame._warned){ console.error('frame error:',e); frame._warned=true; } }
  requestAnimationFrame(frame);
}

function drawCupidSprite(c){
  const fi=((c.flap/TAU*24)|0)%24;
  const img=CUPID_FRAMES[(fi+24)%24];
  ctx.save();
  ctx.translate(c.x,c.y);
  ctx.rotate(c.lean);
  const fx = c.faceT<0?-1:1;
  ctx.scale(fx,1);
  ctx.drawImage(img,-CUPID_SIZE/2,-CUPID_SIZE/2);
  ctx.restore();
  if(phase===PHASE.WEAVE && !c.done){
    ctx.strokeStyle='rgba(255,224,138,.6)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(c.x, c.y+7); ctx.lineTo(c.tx,c.ty); ctx.stroke();
  }
}

/* ---- name: clean left-to-right handwriting reveal ------------------------- */
let namePen=null;
function sendButterfliesAway(){
  for(let i=0;i<cupids.length;i++){
    const c=cupids[i], edge=i%4, m=160;
    c.tx=edge===3?-m:edge===1?W+m:c.x+rnd(300,-300);
    c.ty=edge===0?-m:edge===2?H+m:c.y+rnd(300,-300);
    c.k=3.5; c.flyAway=true; c.done=1;
  }
}
function setupNamePen(){
  namePen=null;
  if(!NAME) return;
  const scale=Math.min(H*0.11/NAME.h, W*0.86/NAME.w);
  const drawW=NAME.w*scale, drawH=NAME.h*scale;
  const nx=(W-drawW)/2;
  const ny=Math.min(MAP.oy+ANA.h*MAP.s+H*0.025, H*0.94-drawH);
  // Short coloured stitches are clipped to the actual letter shapes.
  const stitches=[], pixels=NAME.img.getContext('2d').getImageData(0,0,NAME.w,NAME.h).data;
  const step=Math.max(2,Math.round(3/scale));
  for(let y=0;y<NAME.h;y+=step){
    for(let x=0;x<NAME.w;x+=step){
      if(pixels[(y*NAME.w+x)*4+3]<80) continue;
      const i=(y*NAME.w+x)*4;
      stitches.push({x,y,len:step*(1.4+Math.random()), color:`rgb(${pixels[i]},${pixels[i+1]},${pixels[i+2]})`});
    }
  }
  // Neighbouring butterflies work on neighbouring patches across the name.
  stitches.sort((a,b)=>a.x-b.x || a.y-b.y);
  const count=Math.min(cupids.length-1, Math.max(1,Math.ceil(cupids.length*0.3))), per=Math.ceil(stitches.length/count), groups=[];
  for(let i=0;i<count;i++) groups.push(stitches.slice(i*per,(i+1)*per));
  const canvas=document.createElement('canvas'); canvas.width=NAME.w; canvas.height=NAME.h;
  const context=canvas.getContext('2d');
  namePen={nx,ny,scale,drawW,drawH,groups,canvas,context,progress:0,duration:CFG.seconds,riseAcc:0,riseI:0,done:false};
  for(let i=0;i<cupids.length;i++){ const c=cupids[i]; c.nameWorker=i<count; c.ni=0; c.done=0; c.flyAway=false; c.k=7; }
}
function nameStep(dt){
  if(!namePen || namePen.done) return;
  const n=namePen;
  n.progress=Music.progress();
  n.riseAcc+=dt; if(n.riseAcc>0.2){ Music.rise(n.riseI++); n.riseAcc=0; }
  for(let i=0;i<n.groups.length;i++){
    const c=cupids[i], group=n.groups[i];
    const target=Math.floor(n.progress*group.length);
    while(c.ni<target){
      const st=group[c.ni++], g=n.context;
      g.strokeStyle=st.color; g.lineWidth=Math.max(1,2/n.scale); g.lineCap='round';
      g.beginPath(); g.moveTo(st.x-st.len/2,st.y+st.len*0.25);
      g.lineTo(st.x+st.len/2,st.y-st.len*0.25); g.stroke();
    }
    const st=group[Math.min(c.ni,group.length-1)];
    if(st){ c.tx=n.nx+st.x*n.scale; c.ty=n.ny+st.y*n.scale; }
    else c.done=1;
  }
  // Keep every stitch inside the letter silhouettes.
  n.context.globalCompositeOperation='destination-in';
  n.context.drawImage(NAME.img,0,0);
  n.context.globalCompositeOperation='source-over';
  if(n.progress>=1){ n.done=true; for(let i=0;i<n.groups.length;i++) cupids[i].done=1; }
}
function namePenDone(){ return !namePen || namePen.done; }
function drawName(){
  if(!namePen || !NAME) return;
  const n=namePen;
  ctx.save(); ctx.shadowColor='rgba(255,180,230,.9)'; ctx.shadowBlur=18;
  ctx.drawImage(n.canvas,n.nx,n.ny,n.drawW,n.drawH);
  // A subtle finish makes fine script legible while the stitched texture stays visible.
  if(n.done){ ctx.globalAlpha=0.45; ctx.drawImage(NAME.img,n.nx,n.ny,n.drawW,n.drawH); }
  ctx.restore();
}

/* ===========================================================================
   CONTROLS / UI
=========================================================================== */
const hintEl=document.getElementById('hint');
let hintHidden=false;
function hideHint(){ if(!hintHidden){ hintHidden=true; hintEl.style.display='none'; } }
if('ontouchstart' in window) hintEl.textContent='♪ Tap anywhere for music';

document.querySelectorAll('.btn[data-act]').forEach(b=>{
  b.addEventListener('click',()=>act(b.dataset.act));
});
function act(a){
  if(a==='name'){ const n=prompt('Name the butterfly should write:',CFG.name); if(n!==null){ CFG.name=n; if(haveImage){ Music.restart(); startShow(); } } }
  else if(a==='replay'){ if(haveImage){ Music.restart(); startShow(); } }
  else if(a==='save'){ savePNG(); }
  else if(a==='sound'){ Music.toggle(); }
}
function updateSndIcon(){
  const ic=document.getElementById('sndIcon');
  ic.innerHTML = Music.isOn()
    ? '<path d="M5 9v6h4l5 4V5L9 9H5z"/><path d="M17 9a4 4 0 0 1 0 6"/>'
    : '<path d="M5 9v6h4l5 4V5L9 9H5z"/><path d="M17 9l4 6M21 9l-4 6"/>';
}
updateSndIcon();

window.addEventListener('keydown',e=>{
  if(e.target.matches('input, textarea, select') || e.target.isContentEditable) return;
  const k=e.key.toLowerCase();
  if(k==='n'){ act('name'); }
  else if(k==='r'){ act('replay'); }
  else if(k==='s'){ savePNG(); }
  else if(k==='m'){ Music.toggle(); }
});

document.getElementById('finishClose').addEventListener('click',()=>{
  document.getElementById('finishPrompt').hidden=true;
});
document.getElementById('finishReplay').addEventListener('click',()=>act('replay'));
document.getElementById('finishChange').addEventListener('click',()=>{
  const form=document.getElementById('finishNameForm');
  form.hidden=false;
  const input=document.getElementById('finishName'); input.value=CFG.name; input.focus(); input.select();
});
document.getElementById('finishNameForm').addEventListener('submit',e=>{
  e.preventDefault();
  CFG.name=document.getElementById('finishName').value.trim();
  Music.restart(); startShow();
});

document.getElementById('startBtn').addEventListener('click',()=>{
  showStarted=true;
  if(haveImage) startShow();
  Music.start(true);
  document.getElementById('overlay').style.display='none';
});

cv.addEventListener('pointerdown',e=>{
  if(!haveImage || phase!==PHASE.HOLD) return;
  for(let i=0;i<8;i++) hearts.push({x:e.clientX+rnd(20,-20),y:e.clientY,vx:rnd(1,-1),vy:rnd(-1,-3),s:rnd(6,3),life:rnd(1.4,.8)});
});

let idleT=null; const uiEl=document.getElementById('ui');
function wake(){ uiEl.classList.remove('idle'); clearTimeout(idleT); idleT=setTimeout(()=>uiEl.classList.add('idle'),2600); }
['pointermove','pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,wake)); wake();

function savePNG(){
  if(!haveImage) return;
  const out=document.createElement('canvas'); out.width=cv.width; out.height=cv.height;
  const o=out.getContext('2d'); o.setTransform(DPR,0,0,DPR,0,0);
  const g=o.createLinearGradient(0,0,0,H); g.addColorStop(0,'#05030d'); g.addColorStop(.5,'#0f0822'); g.addColorStop(1,'#1d0f38');
  o.fillStyle=g; o.fillRect(0,0,W,H);
  // the finished CLEAR portrait
  if(portraitImg) o.drawImage(portraitImg, MAP.ox, MAP.oy, ANA.w*MAP.s, ANA.h*MAP.s);
  else o.drawImage(layer,0,0,W,H);
  // the full name
  if(namePen && NAME){ const {nx,ny,drawW,drawH}=namePen;
    o.save(); o.shadowColor='rgba(255,180,230,.9)'; o.shadowBlur=16;
    o.drawImage(NAME.img,nx,ny,drawW,drawH); o.restore(); }
  const a=document.createElement('a'); a.download=(CFG.name||'portrait')+'.png'; a.href=out.toDataURL('image/png'); a.click();
}

/* ===========================================================================
   RESIZE  (ignore pure toolbar height changes on phones)
=========================================================================== */
let lastW=W,lastH=H;
function onResize(){
  const vw=(window.visualViewport?window.visualViewport.width:window.innerWidth);
  const vh=(window.visualViewport?window.visualViewport.height:window.innerHeight);
  const wChanged=Math.abs(vw-lastW)>2;
  const hChangedBig=Math.abs(vh-lastH)>120;
  if(!wChanged && !hChangedBig && isPhone) return;
  layout(); lastW=W; lastH=H;
  if(haveImage) startShow(); else Sky.build();
}
window.addEventListener('resize',onResize);
if(window.visualViewport) window.visualViewport.addEventListener('resize',onResize);

/* ===========================================================================
   BOOT
=========================================================================== */
Sky.build();
requestAnimationFrame(frame);

// 1) baked photo from my-portrait.js  2) a photo file in the folder  3) overlay
(function boot(){
  if(CFG.photoData){
    const img=new Image(); img.onload=()=>loadImageBitmap(img); img.src=CFG.photoData; return;
  }
  const candidates=['baby.png','me.jpg','me.jpeg','me.png','kritika.png','kritika.jpg'];
  let i=0;
  (function next(){
    if(i>=candidates.length) return;   // none found -> welcome overlay stays
    const img=new Image();
    img.onload=()=>loadImageBitmap(img);
    img.onerror=()=>{ i++; next(); };
    img.src=candidates[i]+'?'+Date.now();
  })();
})();
