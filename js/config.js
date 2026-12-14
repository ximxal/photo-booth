const POSTER_PHOTOS = [];   // e.g. ['poster/1.jpg', 'poster/2.jpg']
const COUNTDOWN = 3;
const UPLOAD_API = location.hostname.endsWith('.vercel.app') ? '/api/upload' : 'https://photo-booth-woad.vercel.app/api/upload';

const FILTERS = [
  {key:'original', en:'Original', ops:[]},
  {key:'bright',   en:'Bright',   ops:[['brightness',1.09],['contrast',.92],['saturate',1.04]]},
  {key:'bw',       en:'B&W',      ops:[['grayscale',1],['contrast',1.14],['brightness',1.03]]},
  {key:'film',     en:'Film',     ops:[['sepia',.22],['saturate',1.12],['contrast',1.06],['brightness',1.02]]},
  {key:'warm',     en:'Warm',     ops:[['sepia',.16],['saturate',1.15],['brightness',1.05]]},
  {key:'cool',     en:'Cool',     ops:[['saturate',.86],['hue-rotate',-12],['brightness',1.06],['contrast',1.03]]},
  {key:'pink',     en:'Blush',    ops:[['saturate',1.15],['hue-rotate',-10],['brightness',1.05],['sepia',.06]]},
  {key:'sepia',    en:'Sepia',    ops:[['sepia',.85],['contrast',1.05],['brightness',1.02]]},
  {key:'retro',    en:'Faded',    ops:[['contrast',.84],['saturate',.74],['brightness',1.08],['sepia',.12]]},
];
FILTERS.forEach(f=>f.css=f.ops.length?f.ops.map(([k,v])=>k==='hue-rotate'?`${k}(${v}deg)`:`${k}(${v})`).join(' '):'none');
const filterOf = k => FILTERS.find(f=>f.key===k) || FILTERS[0];

const STYLES = [
  {name:'Cream',   layout:'strip',    shots:4, bg:'#FBF8F3', ink:'#18171A', ph:'#EFE9E1', f:'original'},
  {name:'Noir',    layout:'strip',    shots:4, bg:'#18171A', ink:'#FFFFFF', ph:'#2C2A2F', f:'bw'},
  {name:'Blush',   layout:'strip',    shots:4, bg:'#FFE3EA', ink:'#8A3550', ph:'#FFCAD7', f:'pink'},
  {name:'Glow',    layout:'strip',    shots:4, bg:'#FFFFFF', ink:'#C25A7C', ph:'#F7EEF1', f:'bright'},
  {name:'Film',    layout:'strip',    shots:4, bg:'#2B2420', ink:'#F2C46B', ph:'#3A312B', f:'film'},
  {name:'Sky',     layout:'strip',    shots:4, bg:'#E3EEFA', ink:'#2D4A6B', ph:'#CCDDF2', f:'cool'},
  {name:'Antique', layout:'strip',    shots:4, bg:'#EFE3CF', ink:'#5A4330', ph:'#E2D2B8', f:'sepia'},
  {name:'Peach',   layout:'grid',     shots:4, bg:'#FFE1CF', ink:'#6B3F35', ph:'#FFCDB2', f:'warm'},
  {name:'Mint',    layout:'grid',     shots:4, bg:'#DDF2E8', ink:'#2F5F4C', ph:'#C3E8D7', f:'bright'},
  {name:'Retro',   layout:'grid',     shots:4, bg:'#E8E1D5', ink:'#7A4B3A', ph:'#D9CFBF', f:'retro'},
  {name:'Lilac',   layout:'six',      shots:6, bg:'#EEE6FA', ink:'#4B3A6B', ph:'#DDD1F3', f:'bright'},
  {name:'Snow',    layout:'eight',    shots:8, bg:'#FFFFFF', ink:'#18171A', ph:'#F1EEEA', f:'original'},
  {name:'Ink',     layout:'eight',    shots:8, bg:'#18171A', ink:'#FFFFFF', ph:'#2C2A2F', f:'bw'},
  {name:'Cocoa',   layout:'eight',    shots:8, bg:'#3A2B27', ink:'#F6E9DD', ph:'#4E3B35', f:'film'},
  {name:'Polaroid',layout:'polaroid', shots:1, bg:'#FFFFFF', ink:'#18171A', ph:'#F1EEEA', f:'original'},
  {name:'Butter',  layout:'strip',    shots:3, bg:'#FFF1C9', ink:'#6A5317', ph:'#FFE59A', f:'warm'},
];
