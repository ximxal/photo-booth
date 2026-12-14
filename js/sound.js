const SOUND = true;
let finalURL='', printRun=0, actx=null, pickTimer=null;

function audio(){
  if(!SOUND) return null;
  try{ actx = actx || new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended') actx.resume(); }
  catch(e){ actx=null; }
  return actx;
}

let BUS=null, NOISE=null;
function bus(){
  const a=audio(); if(!a) return null;
  if(BUS && BUS.a===a) return BUS;
  const comp=a.createDynamicsCompressor(); comp.threshold.value=-20; comp.knee.value=18; comp.ratio.value=4; comp.connect(a.destination);
  const soft=a.createBiquadFilter(); soft.type='lowpass'; soft.frequency.value=3800; soft.Q.value=.5; soft.connect(comp);
  const dry=a.createGain(); dry.gain.value=.55; dry.connect(soft);
  const len=Math.floor(a.sampleRate*.28), ir=a.createBuffer(2,len,a.sampleRate);
  for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); let l=0; for(let i=0;i<len;i++){ l=l*.7+(Math.random()*2-1)*.3; d[i]=l*Math.pow(1-i/len,4); } }
  const conv=a.createConvolver(); conv.buffer=ir;
  const send=a.createGain(); send.gain.value=.12; send.connect(conv); conv.connect(soft);
  const mk=color=>{ const n=a.sampleRate*2, b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0); let l=0,b0=0,b1=0,b2=0;
    for(let i=0;i<n;i++){ const w=Math.random()*2-1;
      if(color==='brown'){ l=(l+.02*w)/1.02; d[i]=l*3.5; }
      else { b0=.99765*b0+w*.099046; b1=.963*b1+w*.2965164; b2=.57*b2+w*1.0526913; d[i]=(b0+b1+b2+w*.1848)*.2; } }
    return b; };
  NOISE={pink:mk('pink'),brown:mk('brown')};
  return BUS={a,dry,send};
}
function out(node,wet=1){ const B=bus(); node.connect(B.dry); if(wet){ const w=B.a.createGain(); w.gain.value=wet; node.connect(w).connect(B.send); } }
function puff(t,dur,{color='pink',type='lowpass',f=1200,f2,q=.7,vol=.1,attack=.25,wet=.6}={}){
  const B=bus(); if(!B) return; const a=B.a;
  const src=a.createBufferSource(); src.buffer=NOISE[color]; src.loop=true;
  const fl=a.createBiquadFilter(); fl.type=type; fl.Q.value=q; fl.frequency.setValueAtTime(f,t);
  if(f2) fl.frequency.exponentialRampToValueAtTime(f2,t+dur);
  const g=a.createGain(); g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol,t+Math.max(.004,dur*attack)); g.gain.setTargetAtTime(0,t+dur*attack,dur*(1-attack)/3);
  src.connect(fl).connect(g); out(g,wet); src.start(t,Math.random()*1.5); src.stop(t+dur*1.6+.05);
}
function knock(t,{f=150,f2=90,dur=.09,vol=.16,wet=.5}={}){
  const B=bus(); if(!B) return; const a=B.a, o=a.createOscillator(), g=a.createGain();
  o.type='sine'; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.004); g.gain.setTargetAtTime(0,t+.006,dur/4);
  o.connect(g); out(g,wet); o.start(t); o.stop(t+dur*2+.05);
}
function wood(t,freq,{vol=.08,dur=.9,wet=.7}={}){
  const B=bus(); if(!B) return; const a=B.a;
  [[1,vol,dur],[3.93,vol*.18,dur*.18]].forEach(([r,v,d])=>{
    const o=a.createOscillator(), g=a.createGain(); o.type='sine'; o.frequency.value=freq*r;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.006); g.gain.setTargetAtTime(0,t+.01,d/5);
    o.connect(g); out(g,wet); o.start(t); o.stop(t+d+.1); });
}
const now=()=>{ const B=bus(); return B?B.a.currentTime+.01:0; };

function sTap(){ const t=now(); if(!t) return; knock(t,{f:220,f2:150,dur:.05,vol:.07}); }
function sPress(){ const t=now(); if(!t) return;
  knock(t,{f:140,f2:80,dur:.12,vol:.2}); puff(t,.05,{f:900,vol:.05,attack:.1}); knock(t+.16,{f:200,f2:150,dur:.05,vol:.05}); }
function sNeon(){ sTap(); }
function sCurtain(){ const t=now(); if(!t) return;
  puff(t,1.0,{color:'brown',type:'bandpass',f:380,f2:900,q:.6,vol:.22,attack:.3}); }
function sTock(last){ const t=now(); if(!t) return; wood(t,last?659:523,{vol:.07,dur:.35}); }
function sCharge(){}
function sShutter(){ const t=now(); if(!t) return;
  puff(t,.06,{f:1500,vol:.16,attack:.08,wet:.4}); knock(t,{f:110,f2:60,dur:.08,vol:.16});
  puff(t+.07,.05,{f:1100,vol:.1,attack:.1,wet:.4}); knock(t+.07,{f:160,f2:110,dur:.05,vol:.08}); }
function sPrinter(dur){ const t=now(); if(!t) return;
  puff(t,dur,{type:'bandpass',f:420,f2:520,q:1.1,vol:.09,attack:.15,wet:.3});
  const B=bus(), a=B.a, o=a.createOscillator(), g=a.createGain();
  o.type='sine'; o.frequency.setValueAtTime(96,t); o.frequency.linearRampToValueAtTime(104,t+dur);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.025,t+.05); g.gain.setTargetAtTime(0,t+Math.max(.06,dur-.06),.03);
  o.connect(g); out(g,.2); o.start(t); o.stop(t+dur+.2); }
function sLatch(){ const t=now(); if(!t) return; knock(t,{f:130,f2:80,dur:.08,vol:.12}); }
function sStep(){}
function sCut(){ const t=now(); if(!t) return; puff(t,.09,{f:1800,f2:900,vol:.09,attack:.15,wet:.4}); knock(t+.04,{f:150,f2:90,dur:.06,vol:.09}); }
function sDrop(){ const t=now(); if(!t) return; puff(t,.18,{f:700,vol:.12,attack:.2}); knock(t+.07,{f:180,f2:100,dur:.05,vol:.06}); }
function sSlide(){ const t=now(); if(!t) return; puff(t,.55,{f:1400,f2:600,vol:.09,attack:.35}); }
function sBell(){ const t=now(); if(!t) return; wood(t,784,{vol:.07}); wood(t+.14,1047,{vol:.06,dur:1.1}); }
