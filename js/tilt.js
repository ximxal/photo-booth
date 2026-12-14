$('vCard').addEventListener('pointermove',e=>{
  const r=$('vCard').getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
  $('vTilt').style.transform=`perspective(1000px) rotateY(${(x-.5)*14}deg) rotateX(${(.5-y)*10}deg)`;
  $('vTilt').style.setProperty('--gx',x*100+'%'); $('vTilt').style.setProperty('--gy',y*100+'%');
});
$('vCard').addEventListener('pointerleave',()=>{ $('vTilt').style.transform=''; });
$('vCard').addEventListener('pointerup',e=>{ if(e.pointerType!=='mouse') $('vTilt').style.transform=''; });
$('vCard').style.touchAction='none';

let shareFile=null;
function fileName(){
  const d=new Date(), p=n=>String(n).padStart(2,'0');
  return `booth-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.png`;
}
let dlURL='', dlKey='all', fullShare=null, qrCache={};
function saveFile(){ const a=document.createElement('a'); a.href=dlURL||finalURL; a.download=fileName(); a.click(); }
if(SHARE) $('shareBtn').style.display='';
$('downloadBtn').onclick=openDl;
$('dlClose').onclick=closeDl;
$('dlSheet').addEventListener('click',e=>{ if(e.target===$('dlSheet')) closeDl(); });
addEventListener('keydown',e=>{ if(e.key==='Escape') closeDl(); });
$('saveBtn').onclick=saveFile;
$('shareBtn').onclick=()=>{
  if(!shareFile) return saveFile();
  //
  navigator.share({files:[shareFile]}).catch(e=>{ if(e.name!=='AbortError') saveFile(); });
};
$('printBtn').onclick=()=>window.print();
$('againBtn').onclick=()=>go('s-start');

let pinned=false, lastStrip=null;
function paintPin(){ $('pinBtn').classList.toggle('done',pinned); $('pinLbl').textContent=t(pinned?'pinDone':'pinWall'); }
$('pinBtn').onclick=()=>{
  if(pinned || !lastStrip) return;
  const W=360, H=Math.round(lastStrip.height*W/lastStrip.width), c=document.createElement('canvas'); c.width=W; c.height=H;
  const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,W,H); x.drawImage(lastStrip,0,0,W,H);
  const a=wallList(); a.unshift(c.toDataURL('image/jpeg',.82)); while(a.length>12) a.pop();
  if(wallSave(a)){ pinned=true; paintPin(); renderPoster(true); if(typeof sTap==='function') sTap(); }
};

function confetti(){
  const colors=['#FF7A9C','#FFD66B','#BFE6D6','#C9D8FF','#18171A'];
  for(let i=0;i<50;i++){
    const c=document.createElement('div'); c.className='confetti';
    c.style.left=Math.random()*100+'vw'; c.style.background=colors[i%colors.length];
    c.style.animationDuration=(2.2+Math.random()*2)+'s'; c.style.animationDelay=Math.random()*.5+'s';
    document.body.appendChild(c); setTimeout(()=>c.remove(),5200);
  }
}
