let cutMode=false, cutBusy=false, CUT=null, cuts=new Set(), picked=new Set(), groupEls=new Map();
function cutGeo(){
  const g=geometry(STYLES[styleIdx]), S=g.slots;
  const xs=[...new Set(S.map(o=>o.x))].sort((a,b)=>a-b), ys=[...new Set(S.map(o=>o.y))].sort((a,b)=>a-b);
  const colB=[0]; for(let k=1;k<xs.length;k++){ const o=S.find(q=>q.x===xs[k-1]); colB.push((o.x+o.w+xs[k])/2); } colB.push(g.W);
  const rowB=[0]; for(let k=1;k<ys.length;k++){ const o=S.find(q=>q.y===ys[k-1]); rowB.push((o.y+o.h+ys[k])/2); }
  const last=S.find(o=>o.y===ys[ys.length-1]), footY=last.y+last.h+Math.max(12,(g.H-g.foot-(last.y+last.h))/2+6);
  rowB.push(footY);
  const rows=ys.length, cols=xs.length, F=rows*cols, cell=(r,c)=>r*cols+c;
  const rects=[]; for(let r=0;r<rows;r++) for(let c=0;c<cols;c++) rects.push({x:colB[c],y:rowB[r],w:colB[c+1]-colB[c],h:rowB[r+1]-rowB[r]});
  rects.push({x:0,y:footY,w:g.W,h:g.H-footY});
  const E=[];
  for(let r=0;r<rows-1;r++) for(let c=0;c<cols;c++) E.push({id:`h${r}_${c}`,a:cell(r,c),b:cell(r+1,c),t:'h',x0:colB[c],x1:colB[c+1],y:rowB[r+1]});
  if(cols>1) for(let r=0;r<rows;r++) E.push({id:`v${r}`,a:cell(r,0),b:cell(r,1),t:'v',x:colB[1],y0:rowB[r],y1:rowB[r+1]});
  for(let c=0;c<cols;c++) E.push({id:`f${c}`,a:cell(rows-1,c),b:F,t:'h',x0:colB[c],x1:colB[c+1],y:footY});
  return {g,rects,E,rows,cols};
}
function components(){
  const n=CUT.rects.length, par=[...Array(n).keys()], f=x=>par[x]===x?x:(par[x]=f(par[x]));
  CUT.E.forEach(e=>{ if(!cuts.has(e.id)) par[f(e.a)]=f(e.b); });
  const m=new Map(); for(let k=0;k<n;k++){ const r=f(k); if(!m.has(r)) m.set(r,[]); m.get(r).push(k); }
  return [...m.values()].map(cells=>{ cells.sort((a,b)=>a-b);
    let A=0,cx=0,cy=0,x0=1e9,y0=1e9,x1=0,y1=0;
    cells.forEach(k=>{ const q=CUT.rects[k], a=q.w*q.h; A+=a; cx+=(q.x+q.w/2)*a; cy+=(q.y+q.h/2)*a;
      x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x+q.w); y1=Math.max(y1,q.y+q.h); });
    return {key:cells.join('.'),cells,cx:cx/A,cy:cy/A,box:{x:x0,y:y0,w:x1-x0,h:y1-y0}}; });
}
function renderPieces(){
  const card=$('vCard'), box=$('vPieces'), W=card.offsetWidth, H=card.offsetHeight, g=CUT.g, K=W/g.W;
  const comps=components(), many=comps.length>1, old=groupEls, cellOld=new Map();
  old.forEach(o=>o.comp.cells.forEach(k=>cellOld.set(k,o.el.style.transform)));
  [...picked].forEach(k=>{ if(!comps.find(c=>c.key===k)) picked.delete(k); });
  groupEls=new Map(); box.innerHTML='';
  const dark=['#18171A','#3A2B27','#2B2420'].includes(STYLES[styleIdx].bg);
  const of=comp=>comp.cells.indexOf(CUT.rects.length-1)>=0;
  let mx=0,my=0;
  comps.forEach(comp=>{
    const gEl=document.createElement('div'); gEl.className='v-group'+(picked.has(comp.key)?' sel':'');
    gEl.style.transformOrigin=`${comp.cx*K}px ${comp.cy*K}px`;
    comp.cells.forEach(k=>{ const q=CUT.rects[k], d=document.createElement('div'); d.className='v-piece';
      Object.assign(d.style,{left:q.x*K+'px',top:q.y*K+'px',width:q.w*K+'px',height:q.h*K+'px',
        backgroundImage:`url("${finalURL}")`,backgroundSize:`${W}px ${H}px`,backgroundPosition:`${-q.x*K}px ${-q.y*K}px`}); gEl.appendChild(d); });
    CUT.E.forEach(e=>{ const inA=comp.cells.includes(e.a), inB=comp.cells.includes(e.b); if(!inA||!inB) return;
      const el=document.createElement('i');
      if(e.t==='h') Object.assign(el.style,{left:e.x0*K+'px',width:(e.x1-e.x0)*K+'px',top:e.y*K+'px'});
      else Object.assign(el.style,{left:e.x*K+'px',top:e.y0*K+'px',height:(e.y1-e.y0)*K+'px'});
      if(cuts.has(e.id)){ el.className='slit '+e.t; }
      else { el.className='seam '+e.t+(dark?' dark':''); el.onclick=ev=>{ ev.stopPropagation(); cutSeam(e,el); }; }
      gEl.appendChild(el); });
    const badge=document.createElement('b'); badge.className='v-check'; badge.innerHTML='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>';
    Object.assign(badge.style,{left:(comp.box.x+comp.box.w)*K-12+'px',top:comp.box.y*K-10+'px'}); gEl.appendChild(badge);
    gEl.onclick=()=>{ if(comps.length<2 || cutBusy) return; picked.has(comp.key)?picked.delete(comp.key):picked.add(comp.key);
      gEl.classList.toggle('sel',picked.has(comp.key)); paintPicked(); if(typeof sTap==='function') sTap(); };
    const f=many?.14:0, dx=(comp.cx-g.W/2)*f*K, dy=(comp.cy-g.H/2)*f*K*.9;
    const n=comp.key.split('').reduce((a,ch)=>a+ch.charCodeAt(0),0), rot=many?((n%9)-4)*.5:0;
    const to=`translate(${dx}px,${dy}px) rotate(${rot}deg)`;
    mx=Math.max(mx,Math.abs(dx)); my=Math.max(my,Math.abs(dy));
    const from=cellOld.get(comp.cells[0]);
    if(from!==undefined){ gEl.style.transition='none'; gEl.style.transform=from||'none';
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ gEl.style.transition=''; gEl.style.transform=to; })); }
    else gEl.style.transform=to;
    box.appendChild(gEl); groupEls.set(comp.key,{el:gEl,comp});
  });
  box.style.transform=`scale(${Math.min(1,W/(W+2*mx+24),H/(H+2*my+24))})`;
  $('joinBtn').classList.toggle('show',cuts.size>0);
  $('vCard').classList.toggle('pickable',many);
  paintPicked();
}
async function cutSeam(e,el){
  if(cutBusy) return; cutBusy=true;
  const line=document.createElement('i'); line.className='v-cutline'+(e.t==='v'?' v':'');
  Object.assign(line.style,e.t==='v'?{left:'11px',top:0,width:'2px',height:'100%'}:{left:0,top:'11px',width:'100%',height:'2px'});
  el.appendChild(line); sCut();
  await line.animate([{transform:e.t==='v'?'scaleY(0)':'scaleX(0)'},{transform:e.t==='v'?'scaleY(1)':'scaleX(1)'}],{duration:260,easing:'ease-in-out'}).finished.catch(()=>{});
  const before=components().length; cuts.add(e.id);
  renderPieces(); if(components().length>before) sDrop();
  await sleep(300); cutBusy=false;
}
function paintPicked(){
  const n=picked.size, many=CUT && components().length>1;
  $('dlLbl').textContent=n?`${t('download')} (${n})`:t('download');
  $('vHint').textContent = cutMode ? t('cutHint') : many ? t('pickHint') : t('tiltHint');
}
function setCutMode(on){
  cutMode=on; $('cutBtn').classList.toggle('on',on); $('vCard').classList.toggle('cutting',on);
  if(on && !$('vCard').classList.contains('cut')){ CUT=cutGeo(); $('vCard').classList.add('cut'); renderPieces(); }
  paintPicked();
}
$('cutBtn').onclick=()=>setCutMode(!cutMode);
$('joinBtn').onclick=()=>{ if(cutBusy) return; cuts=new Set(); picked=new Set(); renderPieces(); sSlide(); };
function resetCut(){
  cutMode=false; cutBusy=false; cuts=new Set(); picked=new Set(); groupEls=new Map(); CUT=null;
  const c=$('vCard'); c.classList.remove('cut','cutting','pickable'); $('vPieces').innerHTML=''; $('vPieces').style.transform='';
  $('cutBtn').classList.remove('on'); $('joinBtn').classList.remove('show'); $('vTools').classList.remove('show');
  $('cutBtn').style.display = STYLES[styleIdx].shots>1 ? '' : 'none';
  $('dlLbl').textContent=t('download'); $('vHint').textContent=t('tiltHint');
}
function pickedCanvas(){
  const src=lastStrip, sx=src.width/CUT.g.W, comps=components().filter(c=>picked.has(c.key)).sort((a,b)=>a.box.y-b.box.y||a.box.x-b.box.x);
  const parts=comps.map(comp=>{ const b=comp.box, c=document.createElement('canvas'); c.width=Math.round(b.w*sx); c.height=Math.round(b.h*sx);
    const x=c.getContext('2d');
    comp.cells.forEach(k=>{ const q=CUT.rects[k]; x.drawImage(src,q.x*sx,q.y*sx,q.w*sx,q.h*sx,(q.x-b.x)*sx,(q.y-b.y)*sx,q.w*sx,q.h*sx); });
    return c; });
  if(parts.length===1) return parts[0];
  const gap=Math.round(40*sx), area=parts.reduce((a,c)=>a+c.width*c.height,0), maxW=Math.max(...parts.map(c=>c.width),Math.sqrt(area)*1.4);
  let x=gap,y=gap,rowH=0,W=0; const pos=[];
  parts.forEach(c=>{ if(x>gap && x+c.width+gap>maxW+2*gap){ x=gap; y+=rowH+gap; rowH=0; } pos.push([x,y]); x+=c.width+gap; rowH=Math.max(rowH,c.height); W=Math.max(W,x); });
  const out=document.createElement('canvas'); out.width=W; out.height=y+rowH+gap;
  const o=out.getContext('2d'); o.fillStyle='#fff'; o.fillRect(0,0,out.width,out.height);
  parts.forEach((c,k)=>o.drawImage(c,pos[k][0],pos[k][1]));
  return out;
}

function hideViewer(){
  clearTimeout(pickTimer); resetCut();
  $('viewer').classList.remove('on'); $('actions').classList.remove('show'); closeDl(); $('vHint').classList.remove('show');
  const c=$('vCard'); c.getAnimations().forEach(a=>a.cancel());
  c.style.visibility='hidden'; c.style.transform=''; $('vTilt').style.transform='';
  $('viewer').querySelectorAll('.spark').forEach(e=>e.remove());
}
