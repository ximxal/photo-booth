function geometry(st){
  if(st.layout==='strip'){
    const pad=36,gap=16,pw=540,ph=405,foot=150;
    const W=pad*2+pw, H=pad+st.shots*ph+(st.shots-1)*gap+foot;
    return {W,H,foot,slots:[...Array(st.shots)].map((_,i)=>({x:pad,y:pad+i*(ph+gap),w:pw,h:ph}))};
  }
  if(st.layout==='six'||st.layout==='eight'){
    const pad=36,gap=14,pw=400,ph=300,foot=150,rows=st.shots/2;
    const W=pad*2+pw*2+gap, H=pad+rows*ph+(rows-1)*gap+foot;
    return {W,H,foot,slots:[...Array(st.shots)].map((_,i)=>({x:pad+(i%2)*(pw+gap),y:pad+Math.floor(i/2)*(ph+gap),w:pw,h:ph}))};
  }
  if(st.layout==='grid'){
    const pad=40,gap=16,s=460,foot=170, W=pad*2+s*2+gap, H=pad+s*2+gap+foot;
    return {W,H,foot,slots:[0,1,2,3].map(i=>({x:pad+(i%2)*(s+gap),y:pad+Math.floor(i/2)*(s+gap),w:s,h:s}))};
  }
  const pad=44,s=640,foot=230;
  return {W:pad*2+s,H:pad+s+foot,foot,slots:[{x:pad,y:pad,w:s,h:s}]};
}
const aspect = st => (st.layout==='strip'||st.layout==='six'||st.layout==='eight') ? 4/3 : 1;
function rr(ctx,x,y,w,h,r){ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x,y,w,h,r); else ctx.rect(x,y,w,h);}

const CANVAS_FILTER=(()=>{ try{ const x=document.createElement('canvas').getContext('2d'); x.filter='blur(1px)'; return x.filter==='blur(1px)'; }catch(e){ return false; } })();
function filterMatrix(ops){
  let M=[1,0,0,0, 0,1,0,0, 0,0,1,0];
  const mul=(A)=>{ const R=[]; for(let r=0;r<3;r++) for(let c=0;c<4;c++){
    R[r*4+c]=A[r*4]*M[c]+A[r*4+1]*M[4+c]+A[r*4+2]*M[8+c]+(c===3?A[r*4+3]:0); } M=R; };
  ops.forEach(([k,v])=>{
    if(k==='brightness') mul([v,0,0,0, 0,v,0,0, 0,0,v,0]);
    else if(k==='contrast'){ const o=.5-.5*v; mul([v,0,0,o, 0,v,0,o, 0,0,v,o]); }
    else if(k==='saturate'||k==='grayscale'){ const s=k==='saturate'?v:1-v;
      mul([.213+.787*s,.715-.715*s,.072-.072*s,0, .213-.213*s,.715+.285*s,.072-.072*s,0, .213-.213*s,.715-.715*s,.072+.928*s,0]); }
    else if(k==='sepia'){ const a=1-v;
      mul([.393+.607*a,.769-.769*a,.189-.189*a,0, .349-.349*a,.686+.314*a,.168-.168*a,0, .272-.272*a,.534-.534*a,.131+.869*a,0]); }
    else if(k==='hue-rotate'){ const r=v*Math.PI/180, c=Math.cos(r), n=Math.sin(r);
      mul([.213+c*.787-n*.213,.715-c*.715-n*.715,.072-c*.072+n*.928,0, .213-c*.213+n*.143,.715+c*.285+n*.140,.072-c*.072-n*.283,0, .213-c*.213-n*.787,.715-c*.715+n*.715,.072+c*.928+n*.072,0]); }
  });
  return M;
}
function drawFiltered(ctx,img,x,y,w,h,filt){
  if(!filt || !filt.ops.length){ ctx.drawImage(img,x,y,w,h); return; }
  if(CANVAS_FILTER){ ctx.filter=filt.css; ctx.drawImage(img,x,y,w,h); ctx.filter='none'; return; }
  const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h));
  const cx=c.getContext('2d'); cx.drawImage(img,0,0,c.width,c.height);
  const im=cx.getImageData(0,0,c.width,c.height), d=im.data, M=filterMatrix(filt.ops);
  for(let i=0;i<d.length;i+=4){ const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255;
    d[i]  =255*(M[0]*r+M[1]*g+M[2]*b+M[3]);
    d[i+1]=255*(M[4]*r+M[5]*g+M[6]*b+M[7]);
    d[i+2]=255*(M[8]*r+M[9]*g+M[10]*b+M[11]); }
  cx.putImageData(im,0,0); ctx.drawImage(c,x,y,w,h);
}
let filterKey='original';
const curFilter = () => filterOf(filterKey);

let GRAIN=null;
function grainTile(){
  if(GRAIN) return GRAIN;
  const c=document.createElement('canvas'); c.width=c.height=160;
  const x=c.getContext('2d'), im=x.createImageData(160,160);
  for(let i=0;i<im.data.length;i+=4){ const v=128+(Math.random()+Math.random()+Math.random()-1.5)*120; im.data[i]=im.data[i+1]=im.data[i+2]=v; im.data[i+3]=255; }
  x.putImageData(im,0,0); return GRAIN=c;
}
const PAPER_R = 16;
function paperRadius(el,W,H){ if(el) el.style.borderRadius=`${PAPER_R/W*100}% / ${PAPER_R/H*100}%`; }

function renderStrip(canvas, st, photos){
  const g=geometry(st), ctx=canvas.getContext('2d');
  canvas.width=g.W; canvas.height=g.H;
  ctx.clearRect(0,0,g.W,g.H);
  ctx.save(); rr(ctx,0,0,g.W,g.H,PAPER_R); ctx.clip();
  ctx.fillStyle=st.bg; ctx.fillRect(0,0,g.W,g.H);
  const grain=ctx.createPattern(grainTile(),'repeat');
  ctx.globalAlpha=.045; ctx.globalCompositeOperation='overlay'; ctx.fillStyle=grain; ctx.fillRect(0,0,g.W,g.H);
  ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  const sheen=ctx.createLinearGradient(0,0,g.W,g.H);
  sheen.addColorStop(0,'rgba(255,255,255,.10)'); sheen.addColorStop(.5,'rgba(255,255,255,0)'); sheen.addColorStop(1,'rgba(0,0,0,.035)');
  ctx.fillStyle=sheen; ctx.fillRect(0,0,g.W,g.H);
  g.slots.forEach((s,i)=>{
    ctx.save(); rr(ctx,s.x,s.y,s.w,s.h,10); ctx.clip();
    const p=photos && photos[i];
    if(p){
      drawFiltered(ctx,p,s.x,s.y,s.w,s.h,curFilter());
      ctx.globalCompositeOperation='lighten'; ctx.fillStyle='rgba(28,24,26,1)'; ctx.globalAlpha=.55; ctx.fillRect(s.x,s.y,s.w,s.h);
      ctx.globalCompositeOperation='soft-light'; ctx.globalAlpha=.16; ctx.fillStyle='#F2DDBF'; ctx.fillRect(s.x,s.y,s.w,s.h);
      const cx=s.x+s.w/2, cy=s.y+s.h/2, vg=ctx.createRadialGradient(cx,cy,Math.min(s.w,s.h)*.35,cx,cy,Math.hypot(s.w,s.h)*.62);
      vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(20,12,16,.30)');
      ctx.globalCompositeOperation='multiply'; ctx.globalAlpha=1; ctx.fillStyle=vg; ctx.fillRect(s.x,s.y,s.w,s.h);
      ctx.globalCompositeOperation='overlay'; ctx.globalAlpha=.16; ctx.fillStyle=grain; ctx.fillRect(s.x,s.y,s.w,s.h);
      ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
    }
    else{
      ctx.fillStyle=st.ph; ctx.fillRect(s.x,s.y,s.w,s.h);
      const cx=s.x+s.w/2, cy=s.y+s.h/2, r=Math.min(s.w,s.h)*.13;
      ctx.strokeStyle=st.ink; ctx.globalAlpha=.22; ctx.lineWidth=r*.16; ctx.lineCap='round';
      ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle=st.ink;
      ctx.beginPath(); ctx.arc(cx-r*.35,cy-r*.18,r*.1,0,Math.PI*2); ctx.arc(cx+r*.35,cy-r*.18,r*.1,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx,cy+r*.1,r*.38,.15*Math.PI,.85*Math.PI); ctx.stroke();
      ctx.globalAlpha=1;
    }
    ctx.restore();
    ctx.save(); rr(ctx,s.x+.75,s.y+.75,s.w-1.5,s.h-1.5,10); ctx.strokeStyle='rgba(24,18,20,.10)'; ctx.lineWidth=1.5; ctx.stroke(); ctx.restore();
  });
  const fy=g.H-g.foot, cy=fy+g.foot/2;
  ctx.fillStyle=st.ink; ctx.textBaseline='middle'; ctx.textAlign='center';
  const big = st.layout==='polaroid' ? 54 : 46;
  ctx.font=`800 ${big}px "Plus Jakarta Sans", sans-serif`;
  const word='booth', dotW=ctx.measureText('.').width, wW=ctx.measureText(word).width;
  const x0=g.W/2-(wW+dotW)/2;
  ctx.textAlign='left'; ctx.fillText(word,x0,cy-14);
  ctx.fillStyle='#FF7A9C'; ctx.fillText('.',x0+wW,cy-14);
  const d=new Date(), pad2=n=>String(n).padStart(2,'0');
  ctx.fillStyle=st.ink; ctx.globalAlpha=.55; ctx.textAlign='center';
  ctx.font='600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${st.name.toUpperCase()}  ·  ${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()}`, g.W/2, cy+34);
  ctx.globalAlpha=1;
  ctx.restore();
  ctx.save(); rr(ctx,.75,.75,g.W-1.5,g.H-1.5,PAPER_R); ctx.strokeStyle='rgba(24,18,20,.07)'; ctx.lineWidth=1.5; ctx.stroke(); ctx.restore();
}
