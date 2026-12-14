let stream=null, photos=[], busy=false;
const video=$('video');
async function startCamera(){
  const st=STYLES[styleIdx];
  $('viewfinder').style.setProperty('--ar', aspect(st));
  filterKey=styleFilter(st); video.style.filter=curFilter().css;
  $('vfLabel').textContent=`${st.name.toUpperCase()} · ${curFilter().en.toUpperCase()}`;
  buildThumbs(); updateUI();
  if(stream) return;
  $('camError').style.display='none';
  try{
    const portrait=matchMedia('(orientation:portrait)').matches;
    stream=await navigator.mediaDevices.getUserMedia({video:{
      width:{ideal:portrait?960:1280}, height:{ideal:portrait?1280:960}, facingMode:'user'},audio:false});
    camPortrait=portrait;
    video.srcObject=stream;
  }catch(err){
    $('camError').style.display='flex';
    $('camError').innerHTML='<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l20 20M7 7H4a2 2 0 00-2 2v9a2 2 0 002 2h14M10 5h4l2 2h4a2 2 0 012 2v8"/></svg>'+
      '<b>'+t('camErr')+'</b><span>'+t('camErrSub')+'</span><small>'+err.name+'</small>';
  }
}
function stopCamera(){ if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; } }
//
let camPortrait=null, rotTimer=null;
function onRotate(){
  clearTimeout(rotTimer);
  rotTimer=setTimeout(()=>{
    if(current!=='s-camera' || !stream) return;
    if(busy){ onRotate(); return; }
    if(matchMedia('(orientation:portrait)').matches===camPortrait) return;
    stopCamera(); startCamera();
  },400);
}
addEventListener('orientationchange',onRotate);
matchMedia('(orientation:portrait)').addEventListener('change',onRotate);

const ICON_RE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0115.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 01-15.5 6.2L3 16M3 21v-5h5"/></svg>';
function buildThumbs(){
  const st=STYLES[styleIdx], wrap=$('thumbs');
  wrap.innerHTML=''; wrap.style.gridTemplateColumns = st.shots===1?'1fr':st.shots<=4?'1fr 1fr':st.shots===6?'repeat(3,1fr)':'repeat(4,1fr)';
  const nextIdx=photos.findIndex(p=>!p);
  photos.forEach((p,i)=>{
    const t=document.createElement('div'); t.style.aspectRatio=aspect(st);
    const no=`<span class="no">${String(i+1).padStart(2,'0')}</span>`;
    if(p){
      t.className='thumb ready';
      const c=document.createElement('canvas'); c.width=p.width; c.height=p.height;
      drawFiltered(c.getContext('2d'),p,0,0,p.width,p.height,curFilter());
      t.appendChild(c);
      t.insertAdjacentHTML('beforeend', no+`<div class="re">${ICON_RE}${tr('retake')}</div>`);
      t.onclick=()=>{ if(!busy) shoot([i]); };
    }else{
      t.className='thumb empty'+(i===nextIdx?' next':''); t.innerHTML=no;
    }
    wrap.appendChild(t);
  });
}
function updateUI(){
  const done=photos.every(Boolean), n=photos.filter(Boolean).length;
  $('shotCount').textContent=`${n} / ${photos.length}`;
  $('shootBtn').style.display = done?'none':'';
  $('shutterLabel').style.display = done?'none':'';
  $('confirmBtn').style.display = done?'':'none';
  $('camHint').textContent = busy ? t('hintBusy') : done ? t('hintDone') : t('hintIdle');
  $('shootBtn').disabled=busy; $('confirmBtn').disabled=busy;
  $('backBtn').style.opacity = busy ? .3 : '';
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function countdown(){
  const box=$('count'), num=$('countNum'), ring=$('ring');
  box.classList.add('show'); audio();
  for(let i=COUNTDOWN;i>0;i--){
    sTock(i===1);
    num.textContent=i; num.classList.remove('tick'); ring.classList.remove('run');
    void num.offsetWidth; num.classList.add('tick'); ring.classList.add('run');
    await sleep(1000);
  }
  box.classList.remove('show');
}
function capture(){
  const ar=aspect(STYLES[styleIdx]);
  const vw=video.videoWidth||1280, vh=video.videoHeight||960;
  let sw=vw, sh=vw/ar; if(sh>vh){ sh=vh; sw=vh*ar; }
  const c=document.createElement('canvas'); c.width=Math.round(sw); c.height=Math.round(sh);
  const x=c.getContext('2d'); x.translate(c.width,0); x.scale(-1,1);
  x.drawImage(video,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,c.width,c.height);
  sShutter();
  const f=$('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  [$('roomFlash'),...document.querySelectorAll('.softbox')].forEach(el=>{
    el.classList.remove('go','fire'); void el.offsetWidth; el.classList.add(el.id==='roomFlash'?'go':'fire');
  });
  return c;
}
async function shoot(indices){
  if(!stream || busy) return;
  busy=true; updateUI();
  for(const i of indices){
    await countdown();
    photos[i]=capture();
    buildThumbs(); updateUI();
    await sleep(800);
  }
  busy=false; buildThumbs(); updateUI();
}
$('shootBtn').onclick=()=>shoot(photos.map((p,i)=>p?-1:i).filter(i=>i>=0));
$('confirmBtn').onclick=()=>{ if(!busy) printStrip(); };
