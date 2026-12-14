let styleIdx=0;
const slides=STYLES.map((st,i)=>{
  const wrap=document.createElement('div'); wrap.className='slide';
  const cv=document.createElement('canvas'); wrap.appendChild(cv);
  wrap.onclick=()=>{ const off=rel(i); if(off) move(off); };
  $('carousel').appendChild(wrap);
  const dot=document.createElement('span'); $('dots').appendChild(dot);
  return {wrap,cv,st};
});
function drawPreviews(){ slides.forEach(s=>renderStrip(s.cv,s.st,null)); }
function rel(i){ let o=i-styleIdx, n=STYLES.length; if(o>n/2)o-=n; if(o<-n/2)o+=n; return o; }
function layoutCarousel(){
  slides.forEach((s,i)=>{
    const o=rel(i), a=Math.abs(o);
    s.wrap.style.transform=`translateX(${o*62}%) scale(${a===0?1:a===1?.74:.55})`;
    s.wrap.style.opacity = a===0?1:a===1?.45:0;
    s.wrap.style.zIndex = 10-a;
    s.wrap.style.pointerEvents = a>1?'none':'';
  });
  const st=STYLES[styleIdx];
  $('styleName').textContent=st.name;
  $('chips').innerHTML=
    `<span class="chip"><span class="sw" style="background:${st.bg}"></span>${t(st.layout)}</span>`+
    `<span class="chip">${t('shots',st.shots)}</span><span class="chip">${filterOf(styleFilter(st)).en}</span>`;
  paintTone();
  [...$('dots').children].forEach((d,i)=>d.classList.toggle('on',i===styleIdx));
}
let tone='color';   // 'color' | 'bw'
const styleFilter = st => tone==='bw' ? 'bw' : (st.f==='bw' ? 'original' : st.f);
function paintTone(){ document.querySelectorAll('#tone button').forEach(b=>{ const on=b.dataset.tone===tone; b.classList.toggle('on',on); b.setAttribute('aria-checked',on); }); }
document.querySelectorAll('#tone button').forEach(b=>b.onclick=()=>{ if(tone===b.dataset.tone) return; tone=b.dataset.tone; paintTone(); layoutCarousel(false); if(typeof sTap==='function') sTap(); });
function move(d){ styleIdx=(styleIdx+d+STYLES.length)%STYLES.length; tone=STYLES[styleIdx].f==='bw'?'bw':'color'; layoutCarousel(); }
$('prevStyle').onclick=()=>move(-1);
$('nextStyle').onclick=()=>move(1);
let swX=null, swY=0;
$('carousel').addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'){ swX=e.clientX; swY=e.clientY; } });
$('carousel').addEventListener('pointerup',e=>{
  if(swX===null) return;
  const dx=e.clientX-swX, dy=e.clientY-swY; swX=null;
  if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) move(dx<0?1:-1);
});
$('carousel').addEventListener('pointercancel',()=>{ swX=null; });
$('chooseStyle').onclick=()=>{ pinned=false; paintPin(); photos=new Array(STYLES[styleIdx].shots).fill(null); filterKey=styleFilter(STYLES[styleIdx]); go('s-camera'); };
drawPreviews(); layoutCarousel();
if(document.fonts) document.fonts.ready.then(drawPreviews);
