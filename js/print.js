//
async function settle(an,dur){
  let cancelled=false; an.addEventListener('cancel',()=>{cancelled=true;});
  await Promise.race([an.finished.catch(()=>{}), sleep((dur||0)+80)]);
  return cancelled;
}
async function moveTo(el,to,opt){
  const from=el.style.transform||'none';
  const an=el.animate([{transform:from},{transform:to}],{fill:'forwards',...opt});
  if(await settle(an,opt.duration)) return;
  el.style.transform=to; an.cancel();
}
function setStatus(text,pct='',done=false){
  $('statusText').textContent=text; $('pct').textContent=pct;
  $('status').classList.toggle('done',done);
}
function setLeds(n){ [...$('leds').children].forEach((l,i)=>l.classList.toggle('on',i<n)); }
function dust(feed){
  const w=feed.offsetWidth;
  for(let i=0;i<14;i++){
    const d=document.createElement('span'); d.className='dust';
    d.style.left=(w*.2+Math.random()*w*.6)+'px'; d.style.top='4px';
    feed.appendChild(d);
    const dx=(Math.random()-.5)*90, dy=40+Math.random()*80;
    d.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${Math.random()*360}deg)`,opacity:0}],
      {duration:700+Math.random()*500,easing:'cubic-bezier(.2,.6,.4,1)',fill:'forwards'}).finished.then(()=>d.remove()).catch(()=>d.remove());
  }
}
function sparkles(container,box){
  const colors=['#FFD66B','#FF7A9C','#9FD9C2','#ffffff'];
  for(let i=0;i<14;i++){
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const size=10+Math.random()*16;
    s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('width',size); s.setAttribute('height',size); s.setAttribute('class','spark');
    s.innerHTML=`<path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="${colors[i%colors.length]}" stroke="rgba(24,23,26,.08)"/>`;
    const left = i%2 ? box.x+box.w+8+Math.random()*44 : box.x-8-Math.random()*44-size;
    s.style.left=left+'px'; s.style.top=(box.y+Math.random()*box.h)+'px';
    container.appendChild(s);
    s.animate([{transform:'scale(0) rotate(0)',opacity:0},{transform:'scale(1.15) rotate(90deg)',opacity:1,offset:.4},{transform:'scale(0) rotate(180deg)',opacity:0}],
      {duration:1100+Math.random()*600,delay:i*80,easing:'ease-out',fill:'forwards'}).finished.then(()=>s.remove()).catch(()=>s.remove());
  }
}

async function printStrip(){
  audio();
  const run=++printRun, alive=()=>run===printRun && current==='s-print';
  clearTimeout(pickTimer); hideViewer();
  const st=STYLES[styleIdx], cv=document.createElement('canvas');
  renderStrip(cv,st,photos);
  finalURL=cv.toDataURL('image/png'); $('printImg').src=finalURL; $('vImg').src=finalURL;
  paperRadius($('tilt'),cv.width,cv.height); paperRadius($('vTilt'),cv.width,cv.height);
  lastStrip=cv; dlKey='all'; dlURL=finalURL; qrCache={}; uploadStrip(cv,run);
  shareFile=fullShare=null; if(SHARE) cv.toBlob(b=>{ if(b && run===printRun){ fullShare=new File([b],fileName(),{type:'image/png'}); if(dlKey==='all') shareFile=fullShare; } },'image/png');
  const img=$('stripImg'); img.src=finalURL;
  await Promise.race([img.decode().catch(()=>{}), sleep(400)]);

  const paper=$('paper'), feed=$('feed'), device=$('device'), tilt=$('tilt');
  [paper,img,$('shine'),$('blade')].forEach(e=>e.getAnimations().forEach(a=>a.cancel()));
  feed.querySelectorAll('.spark,.dust').forEach(e=>e.remove());
  device.classList.remove('vibrate','printing'); paper.classList.remove('ready'); paper.onclick=null;
  paper.style.opacity=''; tilt.style.transform='';

  const maxH=Math.min(innerHeight*.42,400), maxW=Math.min(innerWidth*.6,280);
  let h=maxH, w=h*cv.width/cv.height; if(w>maxW){ w=maxW; h=w*cv.height/cv.width; }
  device.style.setProperty('--sw',(w+34)+'px');
  feed.style.setProperty('--pw',w+'px');
  paper.style.width=w+'px'; paper.style.height=h+'px'; paper.style.marginLeft=(-w/2)+'px';
  feed.style.width=Math.max(w+76,150)+'px'; feed.style.height=(h+72)+'px';
  feed.style.clipPath='inset(0 -400px -400px -400px)';
  paper.style.transform=`translateY(${-h-6}px)`;
  img.style.filter='brightness(1.55) contrast(.3) saturate(0) blur(2px)';

  setLeds(0); setStatus(t('pPrep'));
  go('s-print');
  await sleep(650); if(!alive()) return;

  device.classList.add('vibrate'); sPrinter(.55); setLeds(1);
  await sleep(600); device.classList.remove('vibrate'); sLatch(); setLeds(2);
  await sleep(350); if(!alive()) return;

  device.classList.add('printing');
  const steps=10;
  for(let i=1;i<=steps;i++){
    if(!alive()) return;
    const y=-h-6+(h+6)*i/steps, d=230+Math.random()*120;
    device.classList.add('vibrate'); sPrinter(d/1000);
    setStatus(t('pPrint'), Math.round(i/steps*100)+'%');
    await moveTo(paper,`translateY(${y}px)`,{duration:d,easing:'cubic-bezier(.45,0,.55,1)'});
    device.classList.remove('vibrate');
    sStep();
    await sleep(90+Math.random()*140);
  }
  device.classList.remove('printing'); setLeds(3);
  await sleep(250); if(!alive()) return;

  setStatus(t('pCut'));
  $('blade').animate([{opacity:0,transform:'scaleX(.1)'},{opacity:1,transform:'scaleX(1)',offset:.5},{opacity:0,transform:'scaleX(1)'}],{duration:280,easing:'ease-out'});
  sCut(); dust(feed);
  await sleep(240);
  feed.style.clipPath='none';

  await moveTo(paper,'translateY(70px) rotate(1.4deg)',{duration:380,easing:'cubic-bezier(.55,0,1,.45)'});
  sDrop();
  await moveTo(paper,'translateY(58px) rotate(-.8deg)',{duration:150,easing:'ease-out'});
  await moveTo(paper,'translateY(66px) rotate(.3deg)',{duration:170,easing:'ease-in'});
  await moveTo(paper,'translateY(63px) rotate(0deg)',{duration:140,easing:'ease-out'});
  if(!alive()) return;

  setStatus(t('pDev'));
  const dev=img.animate([
    {filter:'brightness(1.55) contrast(.3) saturate(0) blur(2px)'},
    {filter:'brightness(1.25) contrast(.65) saturate(.35) blur(1px)',offset:.45},
    {filter:'brightness(1.05) contrast(.95) saturate(.9) blur(0px)',offset:.8},
    {filter:'brightness(1) contrast(1) saturate(1) blur(0px)'}],{duration:2800,easing:'ease-in-out',fill:'forwards'});
  if(await settle(dev,2800)) return;
  if(!alive()) return;
  img.style.filter='none'; dev.cancel();

  setStatus(t('pReady'),'',true);
  paper.classList.add('ready');
  paper.onclick=()=>pickUp(run);
  pickTimer=setTimeout(()=>pickUp(run),2800);
}
