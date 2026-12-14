let entering=false, idleT=null;
const SS=$('s-start');

function localXY(el){ const r=el.getBoundingClientRect(), s=SS.getBoundingClientRect(); return [r.left+r.width/2-s.left, r.top+r.height/2-s.top]; }
function burst(x,y,n=8,chars=['✦','♥','✧']){
  for(let k=0;k<n;k++){
    const s=document.createElement('span'); s.className='burst'; s.textContent=chars[k%chars.length];
    s.style.left=x+'px'; s.style.top=y+'px'; s.style.fontSize=(10+Math.random()*10)+'px';
    s.style.color=['#cf8593','#cbb38c','#e7a3b0'][k%3]; SS.appendChild(s);
    const a=Math.random()*Math.PI*2, d=36+Math.random()*56;
    const an=s.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},
      {transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d-14}px)) scale(1) rotate(${Math.random()*180-90}deg)`,opacity:0}],
      {duration:700+Math.random()*400,easing:'cubic-bezier(.2,.8,.3,1)'});
    an.onfinish=an.oncancel=()=>s.remove(); setTimeout(()=>s.remove(),1300);
  }
}
function ring(el){
  const [x,y]=localXY(el), r=document.createElement('span'); r.className='ring'; r.style.left=x+'px'; r.style.top=y+'px'; SS.appendChild(r);
  r.animate([{transform:'scale(.9)',opacity:.8},{transform:'scale(3.2)',opacity:0}],{duration:700,easing:'cubic-bezier(.2,.8,.3,1)'});
  setTimeout(()=>r.remove(),750);
}
function whiteFlash(op=.85,dur=380){
  const f=document.createElement('div'); f.className='white-flash'; document.body.appendChild(f);
  f.animate([{opacity:op},{opacity:0}],{duration:dur,easing:'ease-out'}); setTimeout(()=>f.remove(),dur+30);
}
function talk(){}
function replay(el,cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

SS.addEventListener('pointerdown',e=>{
  if(entering || e.target.closest('.bbox,button')) return;
  const s=SS.getBoundingClientRect(); burst(e.clientX-s.left,e.clientY-s.top,6);
});
$('boothSign').onclick=()=>{ if(entering) return; replay($('boothSign'),'flick'); sNeon(); const [x,y]=localXY($('boothSign')); burst(x,y,10); };
$('door').onclick=()=>enterBooth();

function idleLoop(){
  clearTimeout(idleT);
  idleT=setTimeout(()=>{
    if(current==='s-start' && !entering && !document.hidden){
      replay($('door'),'flashing');
    }
    idleLoop();
  }, 4500+Math.random()*3500);
}

async function enterBooth(){
  if(entering) return; entering=true; clearTimeout(idleT);
  const next = 's-style';
  audio(); sPress();
  const art=$('heroArt'), btn=$('startBtn'), door=$('door');
  btn.classList.add('pressed'); btn.animate([{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'}); setTimeout(()=>btn.classList.remove('pressed'),260);
  replay($('boothSign'),'flick');
  door.classList.add('lit');
  await sleep(300);
  const others=[...document.querySelectorAll('#s-start .hero > :not(.hero-art), #s-start .deco')];
  others.forEach(el=>el.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-in',fill:'forwards'}));
  sCurtain();
  const kf=[{transform:'scaleX(1)'},{transform:'scaleX(.03)',offset:.65},{transform:'scaleX(.06)'}];
  $('cl').animate(kf,{duration:820,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
  $('cr').animate(kf,{duration:820,delay:80,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
  await sleep(760);
  const ar=art.getBoundingClientRect(), mr=$('miniMonitor').getBoundingClientRect();
  art.style.transformOrigin=`${mr.left+mr.width/2-ar.left}px ${mr.top+mr.height/2-ar.top}px`;
  const zs=Math.max(innerWidth/mr.width, innerHeight/mr.height)*1.25;
  const z=art.animate([{transform:'scale(1)'},{transform:'scale(.95)',offset:.16},{transform:'scale(1.4)',offset:.45},{transform:`scale(${zs})`}],
    {duration:1250,easing:'cubic-bezier(.6,0,.25,1)',fill:'forwards'});
  const fade=$('enterFade').animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:1250,fill:'forwards'});
  await settle(z,1250);
  go(next);
  await sleep(120);
  fade.cancel(); $('enterFade').animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-out'});
  await sleep(600);
  entering=false;
}
function resetHero(){
  const art=$('heroArt');
  [art,$('cl'),$('cr'),$('startBtn'),...document.querySelectorAll('#s-start .hero > *, #s-start .deco')].forEach(el=>el.getAnimations().forEach(a=>{ if(!(a instanceof CSSAnimation)) a.cancel(); }));
  $('door').classList.remove('lit','flashing');
  idleLoop();
}
$('startBtn').onclick=enterBooth;
function fitBooth(){
  const sc=Math.min(1.2,(innerHeight-130)/720,(innerWidth*.94)/520);
  $('boothExt').style.setProperty('--bs',sc);
  $('heroArt').style.width=520*sc+'px'; $('heroArt').style.height=700*sc+'px';
}
addEventListener('resize',fitBooth); fitBooth();
document.body.classList.add('on-start');
idleLoop();
