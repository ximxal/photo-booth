async function pickUp(run){
  const paper=$('paper');
  if(run!==printRun || current!=='s-print' || !paper.classList.contains('ready')) return;
  paper.classList.remove('ready'); paper.onclick=null; clearTimeout(pickTimer);

  const r=paper.getBoundingClientRect();
  const ar=paper.offsetWidth/paper.offsetHeight;
  const small=innerWidth<520, top=small?64:96;
  const actH=$('actions').offsetHeight||56, bot=34+actH+44;
  $('vHint').style.bottom=(34+actH+14)+'px';
  const availH=innerHeight-top-bot, availW=Math.min(innerWidth-140,620);
  let th=availH, tw=th*ar; if(tw>availW){ tw=availW; th=tw/ar; }
  const tx=(innerWidth-tw)/2, ty=top+(availH-th)/2;
  const card=$('vCard');
  Object.assign(card.style,{left:tx+'px',top:ty+'px',width:tw+'px',height:th+'px',visibility:'visible'});
  const s=r.width/tw, dx=(r.left+r.width/2)-(tx+tw/2), dy=(r.top+r.height/2)-(ty+th/2);
  const P='perspective(1400px) ';

  paper.style.opacity=0;
  $('viewer').classList.add('on');
  sSlide();
  const an=card.animate([
    {transform:P+`translate(${dx}px,${dy}px) scale(${s})`},
    {transform:P+`translate(${dx*.9}px,${dy-80}px) scale(${s*1.1}) rotateX(22deg) rotate(-4deg)`,offset:.25},
    {transform:P+`translate(${dx*.25}px,${dy*.2}px) scale(.82) rotateX(-10deg) rotateY(10deg) rotate(3deg)`,offset:.62},
    {transform:P+`translate(0,0) scale(1.03) rotateY(-3deg) rotate(-1.5deg)`,offset:.86},
    {transform:P+`rotate(-1deg)`}],
    {duration:1500,easing:'cubic-bezier(.33,0,.2,1)',fill:'forwards'});
  if(await settle(an,1500)) return;
  if(run!==printRun) return;
  card.style.transform=P+'rotate(-1deg)'; an.cancel();

  $('vShine').animate([{transform:'translateX(-130%)'},{transform:'translateX(130%)'}],{duration:1000,easing:'ease-in-out'});
  sparkles($('viewer'),{x:tx,y:ty,w:tw,h:th}); sBell(); confetti();
  $('vHint').classList.add('show');
  resetCut(); $('actions').classList.add('show');
  const vt=$('vTools'); vt.style.left=Math.min(tx+tw+18,innerWidth-60)+'px'; vt.style.top=(ty+th/2-24)+'px';
  if(STYLES[styleIdx].shots>1) vt.classList.add('show');
}
