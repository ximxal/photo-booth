let qrState='wait';
function setQr(state,src){
  qrState=state; const box=$('dlQr');
  box.classList.toggle('wait', state==='wait');
  box.innerHTML = state==='ok' ? `<img src="${src}" alt="QR">` : state==='fail' ? `<span>${t('qrFail')}</span>` : '';
}
function prettyQR(text){
  const qr=qrcode(0,'M'); qr.addData(text); qr.make();
  const n=qr.getModuleCount(), S=600, c=document.createElement('canvas'); c.width=c.height=S;
  const x=c.getContext('2d'), u=S/n, ink='#18171A', pink='#D9476E';
  const rr=(px,py,w,h,r)=>{ x.beginPath(); if(x.roundRect) x.roundRect(px,py,w,h,r); else x.rect(px,py,w,h); x.fill(); };
  const eye=(r,c0)=>r<7&&c0<7 || r<7&&c0>=n-7 || r>=n-7&&c0<7;
  x.fillStyle='#fff'; x.fillRect(0,0,S,S);
  x.fillStyle=ink;
  for(let r=0;r<n;r++) for(let k=0;k<n;k++){
    if(eye(r,k) || !qr.isDark(r,k)) continue;
    rr(k*u+u*.06, r*u+u*.06, u*.88, u*.88, u*.32);
  }
  [[0,0],[0,n-7],[n-7,0]].forEach(([r,k])=>{
    const X=k*u, Y=r*u;
    x.fillStyle=ink; rr(X,Y,7*u,7*u,2.2*u);
    x.fillStyle='#fff'; rr(X+u,Y+u,5*u,5*u,1.5*u);
    x.fillStyle=pink; rr(X+2*u,Y+2*u,3*u,3*u,1*u);
  });
  return c.toDataURL('image/png');
}
function uploadStrip(cv,run,key='all'){
  if(!UPLOAD_API) return setQr('fail');
  if(dlKey===key) setQr('wait');
  const flat=document.createElement('canvas'); flat.width=cv.width; flat.height=cv.height;
  const fx=flat.getContext('2d'); fx.fillStyle='#fff'; fx.fillRect(0,0,flat.width,flat.height); fx.drawImage(cv,0,0);
  flat.toBlob(async b=>{
    try{
      if(!b) throw new Error('no blob');
      const r=await fetch(UPLOAD_API,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:b});
      if(!r.ok) throw new Error(r.status);
      const {url}=await r.json();
      if(run!==printRun) return;
      if(!window.qrcode) throw new Error('qr lib');
      qrCache[key]=prettyQR(url); if(dlKey===key) setQr('ok', qrCache[key]);
    }catch(e){ if(run===printRun){ qrCache[key]='fail'; if(dlKey===key) setQr('fail'); } console.warn('QR upload failed',e); }
  },'image/jpeg',.9);
}
function openDl(){
  const key = picked.size && CUT ? [...picked].sort().join('|')+'#'+[...cuts].sort().join(',') : 'all';
  if(key!==dlKey){
    dlKey=key;
    if(key==='all'){ dlURL=finalURL; shareFile=fullShare; }
    else{ const c=pickedCanvas(); dlURL=c.toDataURL('image/png'); shareFile=null;
      if(SHARE) c.toBlob(b=>{ if(b && dlKey===key) shareFile=new File([b],fileName(),{type:'image/png'}); },'image/png');
      if(!qrCache[key]) uploadStrip(c,printRun,key); }
    const q=qrCache[key]; if(q==='fail') setQr('fail'); else if(q) setQr('ok',q); else setQr('wait');
  } else if(qrState!=='ok') setQr(qrState);
  $('dlSheet').classList.add('on');
}
function closeDl(){ $('dlSheet').classList.remove('on'); }
