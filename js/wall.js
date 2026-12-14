const PIN_COLORS=['#E86A7E','#F2B84B','#6FA8DC','#7BC4A4','#F08A5D','#B39DDB','#2A2427'];
function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t2=Math.imul(seed^seed>>>15,1|seed); t2=t2+Math.imul(t2^t2>>>7,61|t2)^t2; return ((t2^t2>>>14)>>>0)/4294967296; }; }
function fillerShot(x,X,Y,W,H,R,bw){
  const tones=bw?[['#D9D6D3','#5B5759'],['#C9C5C2','#3E3A3C'],['#E6E3E0','#77716F']]
                :[['#F2DCD3','#8A5E55'],['#E3E8EF','#4F5B6B'],['#F4E6CC','#7A6040'],['#F6D6DE','#8A4E5E'],['#DDEBE3','#4E6A5C']];
  const [bg,fg]=tones[Math.floor(R()*tones.length)];
  x.fillStyle=bg; x.fillRect(X,Y,W,H);
  const n=R()<.55?1:2;
  for(let k=0;k<n;k++){ const cx=X+W*(n===1?.5:(k?.68:.32))+(R()-.5)*W*.08, s2=Math.min(W,H)*(n===1?.3:.24);
    x.fillStyle=fg; x.globalAlpha=.85;
    x.beginPath(); x.ellipse(cx,Y+H*.98,s2*1.25,s2*.95,0,Math.PI,0); x.fill();
    x.beginPath(); x.arc(cx,Y+H*.98-s2*1.35,s2*.62,0,7); x.fill(); x.globalAlpha=1; }
}
function fillerStrip(R){
  const kind=R(), bw=R()<.4, c=document.createElement('canvas'), x=c.getContext('2d');
  const paper=bw?(R()<.5?'#18171A':'#FFFFFF'):['#FFFFFF','#FBF8F3','#FFE3EA','#E3EEFA','#FFF1C9','#DDF2E8'][Math.floor(R()*6)];
  if(kind<.68){ c.width=40; c.height=124; x.fillStyle=paper; x.fillRect(0,0,40,124);
    for(let k=0;k<4;k++) fillerShot(x,3,3+k*27,34,25,R,bw); }
  else{ c.width=70; c.height=82; x.fillStyle=paper; x.fillRect(0,0,70,82);
    for(let k=0;k<4;k++) fillerShot(x,3+(k%2)*33,3+Math.floor(k/2)*33,31,31,R,bw); }
  return c;
}
function posterPhotos(){ try{ return JSON.parse(localStorage.getItem('pb_poster')||'[]'); }catch(e){ return []; } }
function renderPoster(fresh, w=$('pinwall'), big=false){
  if(!w) return; w.innerHTML='';
  const real=[...posterPhotos(),...POSTER_PHOTOS].slice(0,12), R=rng(7), WW=w.clientWidth||66, K=WW/66;
  w.style.setProperty('--k',K);
  const slots=[]; const rows=[-2,24,50];
  rows.forEach((y,ri)=>{ for(let k=0;k<4;k++) slots.push({x:K*(1+k*17+(ri%2?6:0)+(R()-.5)*4), y:K*(y+(R()-.5)*5)}); });
  const order=[5,9,1,6,10,2,4,8,0,7,11,3];
  const items=slots.map(()=>null); real.forEach((u,k)=>{ if(k<order.length) items[order[k]]=u; });
  slots.forEach((sl,k)=>{
    const d=document.createElement('div'); d.className='pw-item';
    const r=(R()-.5)*16; d.style.setProperty('--r',r+'deg'); d.style.transform=`rotate(${r}deg)`;
    d.style.top=sl.y+'px';
    const place=w2=>{ w2*=K; d.style.width=w2+'px'; d.style.left=Math.max(0,Math.min(sl.x,WW-w2))+'px'; };
    const u=items[k];
    if(u){ const im=new Image(); im.src=u; d.appendChild(im); place(14); d.style.zIndex=50+(real.length-real.indexOf(u));
      im.onload=()=>{ if(im.naturalWidth/im.naturalHeight>.6) place(19); };
      if(fresh && real.indexOf(u)===0) d.classList.add('new');
      if(big){ d.classList.add('real'); d.onclick=e=>{ e.stopPropagation(); viewWallPhoto(u); }; } }
    else{ const c=fillerStrip(R); d.appendChild(c); place(c.width>50?18:12); d.style.zIndex=k; d.style.opacity=.97; }
    const pin=document.createElement('i'); pin.className='pw-pin'; pin.style.setProperty('--pc',PIN_COLORS[Math.floor(R()*PIN_COLORS.length)]);
    d.appendChild(pin); w.appendChild(d);
  });
}
renderPoster();

function openWall(){ $('wallPop').classList.add('on'); $('wallView').classList.remove('on'); requestAnimationFrame(()=>renderPoster(false,$('wallBig'),true)); }
function closeWall(){ $('wallPop').classList.remove('on'); }
function viewWallPhoto(u){ $('wallImg').src=u; $('wallView').classList.add('on'); }
document.querySelector('.poster').addEventListener('click',e=>{ e.stopPropagation(); openWall(); if(typeof sTap==='function') sTap(); });
$('wallPop').addEventListener('click',e=>{ if($('wallView').classList.contains('on')) $('wallView').classList.remove('on'); else if(e.target===$('wallPop')) closeWall(); });
$('wallClose').onclick=e=>{ e.stopPropagation(); closeWall(); };
addEventListener('keydown',e=>{ if(e.key==='Escape' && $('wallPop').classList.contains('on')){ if($('wallView').classList.contains('on')) $('wallView').classList.remove('on'); else closeWall(); } });

function wallList(){ try{ return JSON.parse(localStorage.getItem('pb_poster')||'[]'); }catch(e){ return []; } }
function wallSave(a){ try{ localStorage.setItem('pb_poster',JSON.stringify(a)); return true; }catch(e){ alert('Storage is full.'); return false; } }
applyLang();
