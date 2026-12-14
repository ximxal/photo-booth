const I18N = {
  en:{
    posterTip:'Tap to see the wall', pTop:'TAKE YOUR OWN', pSub:'at booth.', back:'Back', signTip:'Give the sign a tap', doorTip:'Tap the curtain to step inside', caption:'Press START or tap the curtain to step inside',
    pinWrong:"That code didn't work. Try again?",
    styleTitle:'Pick your look', prev:'Previous', next:'Next', useStyle:'Use this one',
    strip:'Classic strip', grid:'2×2 grid', six:'2×3 grid', eight:'2×4 grid', polaroid:'Polaroid', filterLbl:'Filter', toneColor:'Color', toneBW:'B&W', shots:n=>n===1?'1 shot':`${n} shots`,
    yourShots:'Your shots', shoot:'Take photo', countLabel:()=>`${COUNTDOWN}-second countdown`, confirm:'Print my photos', retake:'Retake',
    hintIdle:'Hit the shutter, then strike a pose', hintBusy:'Pose! Big smile', hintDone:'Tap any shot to retake just that one',
    camErr:"Can't open the camera", camErrSub:'Allow camera access in your browser, then try again',
    pPrep:'Warming up…', pPrint:'Printing…', pCut:'Cutting…', pDev:'Developing…', pReady:'Tap the strip to pick it up',
    stripAlt:'Your photo strip', tiltHint:()=>TOUCH?'Drag across the photo to tilt it':'Move your mouse over the photo to tilt it', download:'Download', print:'Print', dlTitle:'Get your photo', dlLead:'Scan it and it’s on your phone', qrScan:'Point your phone camera here', dlOr:'or', qrWait:'', qrFail:'QR isn’t available right now. The buttons below still work.', saveHere:'Save', airdrop:()=>APPLE?'AirDrop':'Share', close:'Close', again:'Start over', pinWall:'Pin to wall', cutHint:'Tap a dashed line to cut · tap a piece to pick it', pickHint:'Tap the pieces you want to download', pinDone:'On the wall',
  }
};
const TOUCH = matchMedia('(hover:none)').matches;
const APPLE = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
const SHARE = !!(navigator.canShare && window.File &&
  (()=>{ try{ return navigator.canShare({files:[new File([''],'x.png',{type:'image/png'})]}); }catch(e){ return false; } })());
const LANG = 'en';
function tr(k,...a){ return t(k,...a); }
function t(k,...a){ const v=I18N.en[k]; return typeof v==='function'?v(...a):v; }
function applyLang(){
  document.documentElement.lang=LANG;
  document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
  document.querySelectorAll('[data-i18n-title]').forEach(el=>el.title=t(el.dataset.i18nTitle));
  document.querySelectorAll('[data-i18n-alt]').forEach(el=>el.alt=t(el.dataset.i18nAlt));
}
const STEP = {'s-style':1,'s-camera':2,'s-print':3};
const BACK = {'s-style':'s-start','s-camera':'s-style'};

const $ = id => document.getElementById(id);
let current='s-start';

function go(id){
  if(document.activeElement) document.activeElement.blur();
  const wasIn=document.body.classList.contains('in-booth');
  const inBooth=['s-style','s-camera','s-print'].includes(id);
  document.body.classList.toggle('in-booth', inBooth);
  document.body.classList.toggle('no-monitor', id==='s-print');
  if(inBooth && !wasIn){
    const g=$('mglass'); g.classList.remove('boot'); void g.offsetWidth; g.classList.add('boot');
  }
  current=id;
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active', s.id===id));
  const n=STEP[id]||0;
  $('steps').classList.toggle('hide', !n);
  $('stepLbl').textContent=`0${n} / 03`;
  [...document.querySelectorAll('.bars span')].forEach((b,i)=>b.classList.toggle('on', i<n));
  $('backBtn').classList.toggle('hide', !BACK[id]);
  if(id==='s-camera') startCamera(); else stopCamera();
  if(id!=='s-print') hideViewer();
  if(id==='s-start' && !entering) resetHero();
  document.body.classList.toggle('on-start', id==='s-start');
}
$('backBtn').onclick=()=>{ if(!busy && BACK[current]) go(BACK[current]); };

document.addEventListener('keydown',e=>{
  if(current==='s-start' && e.key==='Enter') $('startBtn').click();
  else if(current==='s-style'){
    if(e.key==='ArrowLeft') move(-1);
    if(e.key==='ArrowRight') move(1);
    if(e.key==='Enter') $('chooseStyle').click();
  }else if(current==='s-camera' && (e.key===' '||e.key==='Enter')){
    e.preventDefault();
    if($('confirmBtn').style.display!=='none') $('confirmBtn').click(); else $('shootBtn').click();
  }
});
