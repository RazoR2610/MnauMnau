// Mňau Baňa: všetka grafika sa kreslí kódom na canvas.
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
// srsť: základ, tieň, svetlá, obrys, oči, vzor
const COAT={ginger:['#f59a3e','#d9742a','#ffe3bd','#7a3414','#4bb36b','tabby'],black:['#4a4458','#332e42','#8d86a3','#1b1626','#ffd23f',''],grey:['#a3adbd','#7f8a9e','#eef1f6','#434b5e','#f7b733','tabby'],white:['#fbf6ee','#ddd1c4','#ffffff','#7b6a62','#4aa3df',''],tabby:['#b98d61','#93683f','#f2dcc0','#4e311b','#8bc34a','tabby'],cream:['#fbdcae','#e5b981','#fff5e2','#855a33','#4aa3df','mask'],cow:['#fdf8f1','#ddd3ca','#ffffff','#463c49','#6cc070','cow'],calico:['#fdf4e8','#e2d0bd','#ffffff','#6a4434','#6cc070','calico'],tux:['#3d394b','#292536','#ffffff','#15121d','#7ed957','tux'],siam:['#f3e3cb','#d8c0a0','#fff8ec','#4b3526','#45b6f0','siam'],blue:['#7f9ccb','#5d79aa','#dfe9fa','#2d3f66','#ffd23f','tabby'],gold:['#ffcf4a','#e39f1d','#fff3c4','#8a5208','#2bb5a0','tabby'],galaxy:['#6d4fd1','#4a2fa3','#c6b2ff','#22104f','#7df9ff','galaxy']};
const HATS=['#ffcc2e','#ff8a3c','#f2543d','#e0457b','#9a5be0','#4f74e8','#23a6d5','#1fb48f','#7ac142','#e9e4f5','#ffd84d','#ffd84d'];
const el=(c,x,y,a,b,f,s,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.stroke()}};
const rr=(c,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const poly=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill()}};
const seed=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,k<0?v*(1+k):v+(255-v)*k))|0;return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};

function pickaxe(c,gold){
  c.lineCap='round';c.strokeStyle='#5a3418';c.lineWidth=5;c.beginPath();c.moveTo(0,4);c.lineTo(0,-26);c.stroke();c.strokeStyle='#b5773c';c.lineWidth=2.6;c.stroke();
  c.beginPath();c.moveTo(-15,-19);c.quadraticCurveTo(0,-35,15,-19);c.quadraticCurveTo(0,-27,-15,-19);c.closePath();c.fillStyle=gold?'#ffd23f':'#c3cede';c.strokeStyle=gold?'#8a5208':'#3e4a5e';c.lineWidth=1.8;c.stroke();c.fill();
  c.strokeStyle='#fff';c.globalAlpha*=.7;c.lineWidth=1.2;c.beginPath();c.moveTo(-9,-24);c.quadraticCurveTo(0,-30,8,-25);c.stroke();c.globalAlpha/=.7;
}
// Mačka: počiatok medzi labkami, výška asi 64. o={pose,t,flip,hat,acc,open,ore,blink}
function cat(c,coat,o={}){
  const k=COAT[coat]||COAT.ginger,t=o.t||0,p=o.pose||'sit',w=p=='walk'||p=='carry',st=w?sin(t*11):0,bob=w?Math.abs(sin(t*11))*2.2:p=='sleep'?0:sin(t*2.4)*.7,dig=p=='dig'?sin(t*9):0;
  c.save();if(o.flip)c.scale(-1,1);c.lineJoin=c.lineCap='round';
  el(c,0,0,18,4,'rgba(15,5,25,.28)');
  c.translate(0,-bob);
  if(o.cape){c.beginPath();c.moveTo(-6,-26);c.quadraticCurveTo(-28,-16+sin(t*3)*2,-25,-3+sin(t*4)*2);c.lineTo(4,-4);c.closePath();c.fillStyle=o.cape;c.fill();c.strokeStyle=k[3];c.lineWidth=1.4;c.stroke()}
  // chvost
  const tw=sin(t*(w?6:2.2))*5;
  for(const[lw,col]of[[8.4,k[3]],[5.6,k[5]=='siam'?'#5a4133':k[0]]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(-9,-9);c.bezierCurveTo(-22,-7,-25,-19,-20+tw*.6,-29);c.stroke()}
  c.strokeStyle=k[5]=='siam'?'#5a4133':k[2];c.lineWidth=5;c.beginPath();c.moveTo(-21+tw*.55,-27);c.lineTo(-20+tw*.6,-29);c.stroke();
  // nohy
  const leg=(x,d,f)=>{rr(c,x-4,-10+(d>0?-d*3:0),8.4,10.500,4);c.fillStyle=f;c.fill();c.strokeStyle=k[3];c.lineWidth=1.6;c.stroke()};
  const lf=k[5]=='siam'?'#6b4e3c':k[5]=='tux'?k[2]:k[0];
  leg(-7+st*3.5,st,k[5]=='siam'?'#5a4133':k[1]);leg(8-st*3.5,-st,k[1]);
  // telo
  const body=()=>{c.beginPath();c.moveTo(-12,-7);c.bezierCurveTo(-16,-24,-8,-31,1,-31);c.bezierCurveTo(12,-31,16,-20,13,-7);c.quadraticCurveTo(0,-1,-12,-7);c.closePath();};body();c.fillStyle=k[0];c.fill();
  c.save();c.clip();el(c,-11,-12,9,18,k[1]);el(c,5,-12,8.500,12,k[2]);if(k[5]=='cow'||k[5]=='calico')el(c,-10,-20,8,8,k[5]=='cow'?'#3b3542':'#ef8f35');if(k[5]=='tabby'){c.strokeStyle=k[1];c.lineWidth=2.4;for(const y of[-24,-18]){c.beginPath();c.moveTo(-15,y);c.lineTo(-5,y+1);c.stroke()}}c.restore();
  body();c.strokeStyle=k[3];c.lineWidth=1.8;c.stroke();
  if(o.acc!='galaxy'&&w!==2){leg(-3-st*3.500,-st,lf);leg(10+st*3.500,st,lf)}
  // hlava
  c.save();c.translate(3,-37+(dig>0?dig*1.500:0));c.rotate((p=='dig'?dig*.06:sin(t*1.7)*.035)+(p=='sleep'?.12:0));
  const dark=k[5]=='siam';
  for(const s of[-1,1]){
    c.beginPath();c.moveTo(s*17,-3);c.quadraticCurveTo(s*20,-19,s*17,-24);c.quadraticCurveTo(s*9,-20,s*4,-13);c.closePath();c.fillStyle=dark?'#5a4133':(k[5]=='calico'&&s<0)?'#ef8f35':k[5]=='cow'&&s>0?'#3b3542':k[0];c.fill();c.strokeStyle=k[3];c.lineWidth=1.8;c.stroke();
    c.beginPath();c.moveTo(s*15,-8);c.quadraticCurveTo(s*17,-16,s*15.500,-19);c.quadraticCurveTo(s*11,-16,s*8,-11);c.closePath();c.fillStyle=dark?'#8d6a58':'#ff9fae';c.fill()}
  c.beginPath();c.moveTo(-19,1);c.bezierCurveTo(-20,-11,-11,-16,0,-16);c.bezierCurveTo(11,-16,20,-11,19,1);c.bezierCurveTo(18,11,9,14,0,14);c.bezierCurveTo(-9,14,-18,11,-19,1);c.closePath();c.fillStyle=k[0];c.fill();
  c.save();c.clip();
  el(c,-14,8,15,9,k[1],0,.3);c.globalAlpha*=.9;
  if(k[5]=='tabby'){c.strokeStyle=k[1];c.lineWidth=2.600;for(const x of[-5,0,5]){c.beginPath();c.moveTo(x,-17);c.lineTo(x*.8,-9.500);c.stroke()}for(const s of[-1,1])for(const y of[1,5]){c.beginPath();c.moveTo(s*20,y);c.lineTo(s*14.500,y+.5);c.stroke()}}
  if(k[5]=='cow')el(c,12,-9,10,9,'#3b3542');if(k[5]=='calico'){el(c,-13,-9,10,10,'#ef8f35');el(c,14,-11,8,7,'#4a4048')}
  if(dark||k[5]=='mask')el(c,0,5,12,9,dark?'#6b4e3c':k[2]);
  if(k[5]=='galaxy'){for(let i=0;i<9;i++){c.globalAlpha=.5+.5*sin(t*3+i);el(c,((i*37)%34)-17,((i*23)%24)-14,1.200,1.200,'#fff')}c.globalAlpha=1}
  c.restore();
  if(k[5]=='tux'){c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(5,2,13,8);c.quadraticCurveTo(0,17,-13,8);c.quadraticCurveTo(-5,2,0,-9);c.fillStyle='#fff';c.fill()}
  el(c,-3.200,7,5.200,4.200,dark?'#8a6a56':k[2]);el(c,3.200,7,5.200,4.200,dark?'#8a6a56':k[2]);
  c.beginPath();c.moveTo(-19,1);c.bezierCurveTo(-20,-11,-11,-16,0,-16);c.bezierCurveTo(11,-16,20,-11,19,1);c.bezierCurveTo(18,11,9,14,0,14);c.bezierCurveTo(-9,14,-18,11,-19,1);c.strokeStyle=k[3];c.lineWidth=1.900;c.stroke();
  // oči
  const shut=p=='sleep'||o.happy||(sin(t*.9+(o.id||0)*2)>.985);
  for(const s of[-1,1]){if(shut){c.strokeStyle=k[3];c.lineWidth=2;c.beginPath();o.happy?c.arc(s*8,1.500,3.600,Math.PI*1.1,Math.PI*1.9):c.arc(s*8,-1,3.600,Math.PI*.1,Math.PI*.9);c.stroke()}
    else{el(c,s*8,-.500,4.700,5.300,'#fff');el(c,s*8,-.300,4.300,4.900,k[4]);el(c,s*8+.4,0,2.600,4,'#1c1226');el(c,s*8-1.300,-2,1.500,1.700,'#fff');el(c,s*8+1.500,2,.8,.8,'#fff');c.strokeStyle=k[3];c.lineWidth=1.600;c.beginPath();c.arc(s*8,0,5,Math.PI*1.12,Math.PI*1.88);c.stroke()}}
  c.globalAlpha*=.5;el(c,-13,5.500,3,1.800,'#ff7a8a');el(c,13,5.500,3,1.800,'#ff7a8a');c.globalAlpha/=.5;
  c.beginPath();c.moveTo(-2.300,3.500);c.lineTo(2.300,3.500);c.lineTo(0,6);c.closePath();c.fillStyle='#ff6f86';c.fill();
  c.strokeStyle=k[3];c.lineWidth=1.300;
  if(o.open){el(c,0,9.500,3.400,3.900,'#8c1f3a',k[3]);el(c,0,11.500,2,1.500,'#ff8fa0')}else{c.beginPath();c.moveTo(0,6);c.quadraticCurveTo(-1,9.500,-4.500,8.500);c.moveTo(0,6);c.quadraticCurveTo(1,9.500,4.500,8.500);c.stroke()}
  c.globalAlpha*=.55;c.lineWidth=.9;c.beginPath();for(const s of[-1,1])for(const d of[-1.500,1.500]){c.moveTo(s*12,6+d*.6);c.lineTo(s*24,5+d*2.200)}c.stroke();c.globalAlpha/=.55;
  hat(c,o,k);c.restore();
  if(o.acc=='scarf'){c.fillStyle='#e8455b';rr(c,-9,-27,24,6.500,3);c.fill();rr(c,8,-24,6,12,2.500);c.fill()}
  if(o.acc=='bell'){c.fillStyle='#e8455b';rr(c,-8,-26.500,22,4,2);c.fill();el(c,4,-21,3.600,3.600,'#ffd23f','#8a5208')}
  if(o.acc=='bow'){poly(c,[[4,-24],[-5,-29],[-5,-19]],'#ff5fa2');poly(c,[[4,-24],[13,-29],[13,-19]],'#ff5fa2');el(c,4,-24,2.800,2.800,'#d93a80')}
  // laba s náradím
  if(p=='dig'||p=='walk'||o.tool){c.save();c.translate(11,-19);const a=p=='dig'?.55+dig*.95:.35;c.rotate(a);c.save();c.translate(9,-1);pickaxe(c,o.gold);c.restore();c.lineWidth=8;c.strokeStyle=k[3];c.beginPath();c.moveTo(-3,2);c.lineTo(8,-1);c.stroke();c.lineWidth=5.200;c.strokeStyle=lf;c.stroke();c.restore()}
  if(p=='carry'){c.save();c.translate(16,-15);for(const q of[[-4,-9,6],[4,-10,6.500],[0,-14,5.500]])gem(c,q[0],q[1],q[2],o.ore||'#666');c.beginPath();c.moveTo(-11,-9);c.lineTo(12,-9);c.lineTo(8,5);c.lineTo(-7,5);c.closePath();c.fillStyle='#b5773c';c.fill();c.strokeStyle='#5a3418';c.lineWidth=1.700;c.stroke();c.beginPath();c.moveTo(-9,-4);c.lineTo(10,-4);c.stroke();el(c,-9,-2,4,4,lf,k[3]);c.restore()}
  if(p=='sleep'){c.fillStyle='#fff';c.font='600 11px Fredoka,sans-serif';for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;c.globalAlpha=1-q;c.fillText('z',22+q*10+i*2,-50-q*20)}}
  c.restore();
}
function hat(c,o,k){
  const a=o.acc,h=o.hat;
  if(a=='glasses'){c.strokeStyle='#3a2a1a';c.lineWidth=1.800;el(c,-8,0,6.400,6.400,'rgba(200,235,255,.25)','#3a2a1a');el(c,8,0,6.400,6.400,'rgba(200,235,255,.25)','#3a2a1a');c.beginPath();c.moveTo(-2,0);c.lineTo(2,0);c.stroke()}
  if(a=='patch'){c.strokeStyle='#120d18';c.lineWidth=2;c.beginPath();c.moveTo(-18,-7);c.lineTo(18,-1);c.stroke();el(c,8,0,6,6,'#120d18')}
  if(a=='ninja'){c.fillStyle='#d8344f';rr(c,-19,-11,38,6.500,2);c.fill();poly(c,[[-18,-9],[-30,-13],[-28,-5]],'#d8344f')}
  if(a=='goggles'){c.fillStyle='#6b3f1d';rr(c,-19,-13,38,5,2);c.fill();for(const s of[-1,1]){el(c,s*7,-11,6,5.500,'#6fe0f5','#b98a2e');el(c,s*7-2,-13,1.600,1.200,'#fff')}return}
  if(a=='chef'){c.fillStyle='#fff';c.strokeStyle='#b9adc4';c.lineWidth=1.400;for(const q of[[-8,-25,7],[8,-25,7],[0,-29,8]])el(c,q[0],q[1],q[2],q[2],'#fff','#b9adc4');rr(c,-11,-23,22,10,2);c.fill();c.stroke();return}
  if(a=='wizard'){poly(c,[[-14,-12],[14,-12],[4,-43]],'#5a3fd0');el(c,0,-12,20,4.500,'#7a5cf0','#2b1a70');el(c,2,-25,2.200,2.200,'#ffd84d');el(c,-4,-18,1.600,1.600,'#ffd84d');return}
  if(a=='captain'){c.fillStyle='#23346b';el(c,0,-17,17,7.500,'#23346b','#101a3d');c.fillStyle='#fff';rr(c,-13,-15,26,4,2);c.fill();el(c,0,-9.500,14,3,'#101a3d');el(c,0,-19,3.200,3.200,'#ffd84d');return}
  if(a=='knight'){c.beginPath();c.moveTo(-19,-4);c.quadraticCurveTo(-18,-22,0,-22);c.quadraticCurveTo(18,-22,19,-4);c.lineTo(14,-7);c.lineTo(-14,-7);c.closePath();c.fillStyle='#bcc8da';c.fill();c.strokeStyle='#4c586e';c.lineWidth=1.700;c.stroke();c.beginPath();c.moveTo(0,-21);c.quadraticCurveTo(-4,-38,-17,-32);c.quadraticCurveTo(-8,-29,-3,-21);c.fillStyle='#e8455b';c.fill();return}
  if(a=='crown'||h=='crown'){c.beginPath();c.moveTo(-12,-12);c.lineTo(-14,-26);c.lineTo(-6,-19);c.lineTo(0,-29);c.lineTo(6,-19);c.lineTo(14,-26);c.lineTo(12,-12);c.closePath();c.fillStyle='#ffd23f';c.fill();c.strokeStyle='#8a5208';c.lineWidth=1.700;c.stroke();el(c,0,-17,2.200,2.600,'#ff4f7b');el(c,-7,-15.500,1.500,1.500,'#4fd1ff');el(c,7,-15.500,1.500,1.500,'#4fd1ff');return}
  if(a=='halo'){c.strokeStyle='#fff3a8';c.lineWidth=3.200;c.beginPath();c.ellipse(0,-27+sin((o.t||0)*2)*1.500,12,3.800,0,0,TAU);c.stroke();return}
  if(h){c.beginPath();c.moveTo(-15.500,-10);c.bezierCurveTo(-15,-25,15,-25,15.500,-10);c.closePath();c.fillStyle=h;c.fill();c.save();c.clip();el(c,-12,-9,9,14,shade(h,-.18));el(c,6,-20,5,2.200,shade(h,.6),0,.3);c.restore();c.strokeStyle='#4a2a12';c.lineWidth=1.700;c.stroke();rr(c,-18.500,-12,37,4.200,2.100);c.fillStyle=shade(h,-.12);c.fill();c.stroke();el(c,0,-15.500,4.400,4.400,'#fff7c9','#6b5a2a');el(c,0,-15.500,2.200,2.200,'#fff')}
}
function gem(c,x,y,r,col){c.save();c.translate(x,y);poly(c,[[-r,-.2*r],[-.5*r,-r],[.5*r,-r],[r,-.2*r],[.3*r,r],[-.5*r,.8*r]],col);poly(c,[[-r,-.2*r],[-.5*r,-r],[0,-.3*r],[-.5*r,.8*r]],shade(col,.38));poly(c,[[.5*r,-r],[r,-.2*r],[.3*r,r],[0,-.3*r]],shade(col,-.25));c.restore()}
// šéfka bane: výstroj podľa levelu
const tier=l=>Math.min(11,Math.floor((l-1)/10));
function heroOpt(l){const q=tier(l);return{hat:q>10?'crown':HATS[q],acc:q>1&&q<4?'scarf':q>=8?'bell':'',cape:q>3?['#e8455b','#5a3fd0','#1fa38f','#c93a86','#2f5fd0','#e08a12','#7a2fd0','#c4203f'][q-4]:'',gold:q>5}}

// Palety baní: obloha, kopce, skala, tmavá skala, stena, podlaha, ruda, svetlo
const PAL=[
 {sky:['#5cc4f0','#c9f0f7'],h1:'#8ed3a8',h2:'#4fae74',g:'#5fbf4f',r:'#6f5a55',d:'#4d3c40',w:'#8d7468',w2:'#5a4648',fl:'#4a3438',o:['#3a3a4a','#565a70'],l:'#ffc766'},
 {sky:['#ff9a62','#ffe2a8'],h1:'#d98c5f',h2:'#a95a3d',g:'#c97b41',r:'#8a4a38',d:'#5f2f2b',w:'#b0674a',w2:'#6f3830',fl:'#55292a',o:['#e07a3a','#ffb27a'],l:'#ffd080'},
 {sky:['#3fb8a5','#d9f5c0'],h1:'#5bb377',h2:'#2c7f58',g:'#3f9f4a',r:'#3d5f52',d:'#27413c',w:'#5a8570',w2:'#2f5248',fl:'#243b38',o:['#18c98b','#7ff5c4'],l:'#d8ff8a'},
 {sky:['#6ba6ea','#e8f4ff'],h1:'#b9d5f2',h2:'#86add9',g:'#f2f9ff',r:'#5a7ea8',d:'#3b5880',w:'#86aed3',w2:'#476b98',fl:'#34507a',o:['#6fe3ff','#d5f8ff'],l:'#bff1ff'},
 {sky:['#4a1730','#ff7a3d'],h1:'#7a2a35',h2:'#4a1828',g:'#5a2630',r:'#4c2a35',d:'#2e1722',w:'#6f3a40',w2:'#3a1c28',fl:'#2a131e',o:['#ff5a2a','#ffc04a'],l:'#ff8a3c'},
 {sky:['#0c0a2c','#4a3a8f'],h1:'#6f68a8',h2:'#4c4685',g:'#a8a4d0',r:'#5b558f',d:'#393365',w:'#7a74b5',w2:'#433d78',fl:'#2f2958',o:['#e9b8ff','#fff0ff'],l:'#c7b5ff'}];
const mk=(w,h,d,f)=>{const v=document.createElement('canvas');v.width=Math.ceil(w*d);v.height=Math.ceil(h*d);const c=v.getContext('2d');c.scale(d,d);f(c);return v};
const FH=148,SHAFT=60,SH=232;
let cache=new Map();const clearArt=()=>cache.clear();
const memo=(k,f)=>{let v=cache.get(k);if(!v){if(cache.size>26)cache.delete(cache.keys().next().value);v=f();cache.set(k,v)}return v};
const glow=(col)=>memo('g'+col,()=>mk(256,256,1,c=>{const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,col);g.addColorStop(.35,col+'77');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,256,256)}));
function rock(c,w,h,p,q){ // vrstvená skala s kameňmi
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,p.r);g.addColorStop(1,shade(p.r,-.1));c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<w*h/2100;i++){const x=q()*w,y=q()*h,r=5+q()*15;c.globalAlpha=.28+q()*.25;const u=q()<.5;c.beginPath();for(let j=0;j<7;j++){const a=j/7*TAU,z=r*(.75+q()*.4);c[j?'lineTo':'moveTo'](x+cos(a)*z*1.35,y+sin(a)*z*.8)}c.closePath();c.fillStyle=u?p.d:shade(p.r,.13);c.fill()}
  c.globalAlpha=1;
}
function cave(c,x,y,w,h,q){c.beginPath();const n=Math.round(w/26);c.moveTo(x,y+h);c.lineTo(x,y+14);for(let i=0;i<=n;i++){const u=x+i/n*w;c.quadraticCurveTo(u-13,y+q()*7-2,u,y+4+q()*7)}c.lineTo(x+w+3,y+h*.4);c.lineTo(x+w-3,y+h*.7);c.lineTo(x+w,y+h);c.closePath()}
const floorArt=(m,j,w,d)=>memo(`f${m}.${j}.${w}`,()=>mk(w,FH,d,c=>{
  const p=PAL[m],q=seed(m*91+j*17+3),X=SHAFT-6,Y0=22,R=w-10-X,H=FH-22-Y0;rock(c,w,FH,p,q);
  // skamenené rybičky v skale
  if(j%2){c.save();c.translate(w*(.3+q()*.4),11);c.strokeStyle=shade(p.r,.35);c.globalAlpha=.6;c.lineWidth=2;c.beginPath();c.moveTo(-14,0);c.lineTo(12,0);for(let i=-8;i<9;i+=5){c.moveTo(i,-5);c.lineTo(i+2,5)}c.moveTo(-14,0);c.lineTo(-20,-5);c.moveTo(-14,0);c.lineTo(-20,5);c.stroke();el(c,15,0,4.500,4.500,shade(p.r,.35));c.restore()}
  c.save();cave(c,X,Y0,R,H,q);c.strokeStyle=p.d;c.lineWidth=9;c.stroke();
  const g=c.createLinearGradient(0,Y0,0,Y0+H);g.addColorStop(0,p.w2);g.addColorStop(.75,p.w);g.addColorStop(1,p.w2);c.fillStyle=g;c.fill();c.clip();
  // vzdialené chodby a hrče na stene
  for(let i=0;i<Math.max(2,w/170);i++){const x=X+60+i*150+q()*30;c.beginPath();c.moveTo(x-28,FH);c.lineTo(x-28,75);c.quadraticCurveTo(x,42,x+28,75);c.lineTo(x+28,FH);c.fillStyle=shade(p.w2,-.35);c.globalAlpha=.65;c.fill();c.globalAlpha=1}
  for(let i=0;i<w/20;i++){c.globalAlpha=.22;el(c,X+q()*R,Y0+10+q()*H*.8,8+q()*14,4+q()*6,q()<.5?p.w2:shade(p.w,.25))}c.globalAlpha=1;
  for(let i=0;i<w/42;i++)gem(c,X+12+q()*(R-90),Y0+16+q()*50,2.500+q()*3.500,p.o[i%2]);
  // stropné detaily podľa bane
  for(let i=0;i<w/38;i++){const x=X+8+q()*R,l=8+q()*17;if(m==2){c.strokeStyle=i%2?'#4fae5a':'#79c65a';c.lineWidth=2.500;c.beginPath();c.moveTo(x,Y0);c.quadraticCurveTo(x+8,Y0+l,x-2,Y0+l*1.700);c.stroke();el(c,x+3,Y0+l,4,2.200,'#9adf70',0,.6)}else poly(c,[[x-6,Y0-3],[x+6,Y0-3],[x+q()*3-1,Y0+l+4]],m==3?'#d9f3ff':m==5?p.w:p.d)}
  // trhliny s lávou
  if(m==4)for(let i=0;i<5;i++){const x=X+30+q()*(R-60);c.strokeStyle='#ff6a2a';c.lineWidth=2.500;c.shadowColor='#ff5a1a';c.shadowBlur=10;c.beginPath();c.moveTo(x,60+q()*20);for(let z=1;z<5;z++)c.lineTo(x+q()*24-12,60+z*14);c.stroke();c.shadowBlur=0}
  c.restore();
  // ruda na konci chodby
  const ox=w-118;for(let i=0;i<13;i++){const a=i/13;gem(c,ox+6+q()*78,FH-24-q()*(20+a*46),9+q()*9,p.o[(q()*2)|0])}
  // podlaha
  c.fillStyle=p.fl;c.fillRect(X-3,FH-24,R+6,24);c.fillStyle=shade(p.fl,.2);c.fillRect(X-3,FH-24,R+6,3);
  for(let x=X+8;x<w-20;x+=22){c.fillStyle='#6d4426';c.fillRect(x,FH-20,12,6);c.fillStyle='#8d5b33';c.fillRect(x,FH-20,12,2)}
  c.fillStyle='#aab4c6';c.fillRect(X,FH-22,R-24,2.500);c.fillStyle='#69748a';c.fillRect(X,FH-19.500,R-24,1.500);
  // drevené vzpery
  const beam=(x)=>{c.fillStyle='#6b4022';c.fillRect(x,Y0+4,11,FH-28-Y0);c.fillStyle='#96602f';c.fillRect(x+1.500,Y0+4,5,FH-28-Y0);c.fillStyle='#4f2d17';c.fillRect(x-3,FH-29,17,5)};
  const xs=[];for(let x=SHAFT+38;x<w-140;x+=Math.max(120,(w-250)/3))xs.push(x);xs.forEach(beam);c.fillStyle='#6b4022';c.fillRect(X,Y0+2,R-34,11);c.fillStyle='#a56b36';c.fillRect(X,Y0+3,R-34,5);
  for(const x of xs){el(c,x+5.500,Y0+7.500,1.800,1.800,'#3d2312');poly(c,[[x+11,Y0+13],[x+27,Y0+13],[x+11,Y0+29]],'#7d4e29')}
  // popredie
  if(m==2)for(const x of[X+26,w-140]){for(const s of[[0,16,9],[11,10,6]]){c.fillStyle='#f3ead2';c.fillRect(x+s[0]-2,FH-24-s[1],4,s[1]);c.beginPath();c.arc(x+s[0],FH-24-s[1],s[2],Math.PI,0);c.fillStyle='#ff6f7d';c.fill();el(c,x+s[0]-3,FH-28-s[1],1.600,1.600,'#fff')}}
  if(m==3)for(let i=0;i<4;i++)poly(c,[[X+18+i*9,FH-23],[X+22+i*9,FH-40-i%2*12],[X+28+i*9,FH-23]],i%2?'#d5f8ff':'#8fdcf7');
  if(m==1){c.strokeStyle='#8a4a22';c.lineWidth=7;c.beginPath();c.moveTo(X,Y0+30);c.lineTo(w-150,Y0+30);c.stroke();c.strokeStyle='#e8935a';c.lineWidth=3;c.stroke()}
}));
const solid=(m,j,w,d)=>memo(`s${m}.${j}.${w}`,()=>mk(w,FH,d,c=>{const q=seed(m*7+j*31+900),p=PAL[m];rock(c,w,FH,p,q);c.fillStyle='rgba(12,4,22,.38)';c.fillRect(0,0,w,FH);for(let i=0;i<10;i++)gem(c,q()*w,q()*FH,4+q()*6,p.o[i%2])}));
const surface=(m,w,d)=>memo(`u${m}.${w}`,()=>mk(w,SH,d,c=>{
  const p=PAL[m],q=seed(m+40),G=SH-26;let g=c.createLinearGradient(0,0,0,G);g.addColorStop(0,p.sky[0]);g.addColorStop(1,p.sky[1]);c.fillStyle=g;c.fillRect(0,0,w,SH);
  if(m==5){for(let i=0;i<w/6;i++){c.globalAlpha=.4+q()*.6;el(c,q()*w,q()*150,q()*1.500+.4,q()*1.500+.4,'#fff')}c.globalAlpha=1;el(c,w*.7,108,30,30,'#4aa3df');el(c,w*.7-8,100,11,8,'#7ac76a');el(c,w*.7+10,118,12,7,'#7ac76a');c.globalAlpha=.35;el(c,w*.7+9,111,27,29,'#0c0a2c');c.globalAlpha=1}
  else{const s=c.createRadialGradient(w*.68,112,0,w*.68,112,90);s.addColorStop(0,'#fffbe0');s.addColorStop(.22,'#fff3b0');s.addColorStop(.25,'rgba(255,240,170,.35)');s.addColorStop(1,'rgba(255,240,170,0)');c.fillStyle=s;c.fillRect(0,0,w,SH)}
  const hill=(y,a,f,col)=>{c.beginPath();c.moveTo(0,SH);for(let x=0;x<=w+10;x+=8)c.lineTo(x,y+sin(x*f+m)*a+sin(x*f*2.300+1)*a*.4);c.lineTo(w,SH);c.fillStyle=col;c.fill()};
  if(m==3||m==4)for(let i=0;i<w/110;i++){const x=i*120+30,h=70+q()*30;poly(c,[[x-70,G],[x,G-h],[x+70,G]],p.h1);poly(c,[[x,G-h],[x+70,G],[x+18,G]],shade(p.h1,-.18));if(m==3)poly(c,[[x-20,G-h+20],[x,G-h],[x+20,G-h+20],[x+6,G-h+15],[x-4,G-h+24]],'#fff');else{el(c,x,G-h+4,11,4,'#ffb347')}}
  hill(G-42,12,.013,p.h1);hill(G-20,8,.022,p.h2);
  for(let i=0;i<w/46;i++){const x=q()*w,y=G-8-q()*14,s=.7+q()*.5;if(m==0||m==2){c.fillStyle='#6b4022';c.fillRect(x-2,y-8,4,12);el(c,x,y-18*s,11*s,14*s,shade(p.h2,-.12));el(c,x-3,y-21*s,7*s,9*s,shade(p.h2,.14))}else if(m==3){for(const k of[0,1,2])poly(c,[[x-13*s+k*2,y-k*9],[x,y-18*s-k*9],[x+13*s-k*2,y-k*9]],k%2?'#e8f4ff':'#5f94b8')}else if(m==5){el(c,x,y+6,12*s,4*s,shade(p.h2,-.2))}else if(m==1){c.strokeStyle='#4f8f56';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x,y+4);c.lineTo(x,y-20*s);c.moveTo(x,y-6);c.lineTo(x+8,y-7);c.lineTo(x+8,y-14);c.stroke()}}
  c.fillStyle=p.g;c.fillRect(0,G,w,8);c.fillStyle=shade(p.g,-.2);for(let x=0;x<w;x+=9)poly(c,[[x,G+7],[x+9,G+7],[x+4.500,G+13+q()*4]]);for(let x=0;x<w;x+=9){c.beginPath();c.moveTo(x,G+7);c.lineTo(x+9,G+7);c.lineTo(x+4.500,G+14);c.fill()}
  c.save();c.beginPath();c.rect(0,G+8,w,20);c.clip();c.globalCompositeOperation='destination-over';c.fillStyle=p.r;c.fillRect(0,G+8,w,20);c.restore();c.fillStyle=p.r;c.fillRect(0,G+13,w,14);
  // ťažná veža
  const hx=SHAFT/2-3;c.strokeStyle='#5a3418';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(hx-22,G);c.lineTo(hx-9,G-78);c.moveTo(hx+30,G);c.lineTo(hx+9,G-78);c.moveTo(hx-17,G-30);c.lineTo(hx+22,G-30);c.stroke();c.strokeStyle='#a56b36';c.lineWidth=3;c.stroke();c.lineWidth=2.500;c.beginPath();c.moveTo(hx-17,G-30);c.lineTo(hx+13,G-62);c.moveTo(hx+22,G-30);c.lineTo(hx-12,G-62);c.stroke();
  poly(c,[[hx-22,G-78],[hx,G-98],[hx+22,G-78]],'#e8455b');poly(c,[[hx,G-98],[hx+22,G-78],[hx+5,G-78]],'#b92e45');
  // sklad v tvare mačky
  const x=w-116;c.fillStyle='rgba(20,5,30,.2)';el(c,x+52,G+1,60,5,'rgba(20,5,30,.22)');
  poly(c,[[x+6,G-60],[x+12,G-92],[x+34,G-72]],'#e8773a');poly(c,[[x+98,G-60],[x+92,G-92],[x+70,G-72]],'#c95b27');poly(c,[[x+13,G-68],[x+15,G-83],[x+27,G-73]],'#ffb8a0');poly(c,[[x+91,G-68],[x+89,G-83],[x+77,G-73]],'#e8937a');
  g=c.createLinearGradient(x,0,x+104,0);g.addColorStop(0,'#ffb35a');g.addColorStop(1,'#f08a3a');rr(c,x,G-72,104,73,16);c.fillStyle=g;c.fill();c.strokeStyle='#7a3414';c.lineWidth=2;c.stroke();
  for(const s of[30,74]){el(c,x+s,G-50,8,9,'#fff8d8','#7a3414');c.fillStyle='#7a3414';c.fillRect(x+s-1,G-59,2,18)}poly(c,[[x+48,G-44],[x+56,G-44],[x+52,G-39]],'#e8455b');rr(c,x+31,G-34,42,34,[14]);c.fillStyle='#6b3a1c';c.fill();c.strokeStyle='#7a3414';c.stroke();c.fillStyle='#4a2612';c.fillRect(x+50,G-32,3,32);
}));
// Bossovia
const BOSS=['Krt Hrabáč','Golem Kamoš','Netopier Šušťo','Slizák Kvapka','Pavúčica Agáta','Drak Prskáč'];
function boss(c,n,t,hit){
  const k=n%6,rage=Math.floor(n/6),b=['#7a5a4a','#8a8fa3','#5d4a86','#35c08a','#a0436a','#d8482f'][k],d=shade(b,-.3),l=shade(b,.3),y=sin(t*2.500)*4;
  c.save();c.lineJoin=c.lineCap='round';el(c,0,6,86,12,'rgba(0,0,0,.35)');c.scale(1+hit*.08,1-hit*.1);c.translate(0,y*(k==2?2.500:.6));c.lineWidth=4;const ol='#1d1024';
  if(k==2||k==5)for(const s of[-1,1]){const f=sin(t*(k==2?7:3))*22;c.beginPath();c.moveTo(s*40,-80);c.quadraticCurveTo(s*90,-150-f,s*135,-100-f);c.quadraticCurveTo(s*112,-90,s*108,-62-f*.4);c.quadraticCurveTo(s*86,-76,s*76,-46);c.quadraticCurveTo(s*56,-62,s*40,-48);c.closePath();c.fillStyle=d;c.fill();c.strokeStyle=ol;c.stroke()}
  if(k==4)for(const s of[-1,1])for(let i=0;i<4;i++){const a=sin(t*5+i)*6;c.strokeStyle=ol;c.lineWidth=11;c.beginPath();c.moveTo(s*40,-60+i*8);c.quadraticCurveTo(s*(95+i*6),-125+i*32+a,s*(100+i*5),-20+i*8);c.stroke();c.strokeStyle=d;c.lineWidth=6;c.stroke();c.lineWidth=4}
  if(k==1)for(const s of[-1,1]){c.save();c.translate(s*76,-68+sin(t*3+s)*7);poly(c,[[-20,-26],[14,-30],[26,4],[12,42],[-18,36]],d);c.strokeStyle=ol;c.stroke();poly(c,[[-20,-26],[14,-30],[2,0]],l);c.restore()}
  if(k==0)for(const s of[-1,1]){c.save();c.translate(s*66,-40+sin(t*4+s)*8);c.rotate(s*.4);el(c,0,0,24,19,'#f0a59a',ol);for(let i=-1;i<2;i++)poly(c,[[i*13-5,12],[i*13+5,12],[i*13+s*2,31]],'#fff3dc');c.restore()}
  const body=()=>{
  if(k==1){c.beginPath();c.moveTo(-54,0);c.lineTo(-62,-70);c.lineTo(-38,-124);c.lineTo(20,-132);c.lineTo(58,-92);c.lineTo(56,0);c.closePath()}
  else if(k==3){c.beginPath();c.moveTo(-72,0);c.bezierCurveTo(-82,-70,-40,-128+y,0,-128+y);c.bezierCurveTo(40,-128+y,82,-70,72,0);c.quadraticCurveTo(40,10,20,2);c.quadraticCurveTo(0,12,-24,2);c.quadraticCurveTo(-50,10,-72,0);c.closePath()}
  else{c.beginPath();c.moveTo(-58,-6);c.bezierCurveTo(-74,-90,-38,-128,0,-128);c.bezierCurveTo(38,-128,74,-90,58,-6);c.quadraticCurveTo(0,8,-58,-6);c.closePath()}
  };body();
  c.fillStyle=b;c.fill();c.save();c.clip();el(c,-48,-40,38,90,d);el(c,16,-112,34,15,l,0,.25);if(k!=1&&k!=3)el(c,6,-16,36,34,l);if(k==1)for(const g of[[-20,-92],[28,-30],[-34,-26],[34,-86]])gem(c,g[0],g[1],10,'#6fe3ff');if(k==3){c.globalAlpha=.5;for(let i=0;i<8;i++)el(c,(i*37)%110-55,-((t*22+i*29)%110)-6,4+i%3*2,4+i%3*2,'#c8ffe6');c.globalAlpha=1}if(k==5)for(let i=0;i<4;i++){c.fillStyle='#ffc04a';c.fillRect(-22,-36+i*10,56,4)}c.restore();
  body();c.strokeStyle=ol;c.stroke();
  for(const s of[-1,1]){if(k==2)poly(c,[[s*18,-118],[s*50,-158],[s*48,-100]],b),c.stroke();if(k==5)poly(c,[[s*18,-120],[s*40,-160],[s*42,-108]],'#ffe3b0'),c.stroke();if(k==4)el(c,s*38,-104,8,8,'#fff',ol),el(c,s*38,-103,4,5,ol)}
  for(const s of[-1,1]){el(c,s*23,-82,15,17,'#fff',ol);el(c,s*23+sin(t)*4,-79,6.500,8.500,rage?'#c4203f':ol);el(c,s*23-3,-85,3,3,'#fff');c.strokeStyle=ol;c.lineWidth=6;c.beginPath();c.moveTo(s*38,-108);c.lineTo(s*11,-98);c.stroke();c.lineWidth=4}
  if(k==0){el(c,0,-58,17,12,'#ff8fa0',ol);el(c,-5,-62,4,3,'#fff')}
  el(c,0,-36,24,hit?15:9+sin(t*3)*3,'#5a1230',ol);for(const x of[-12,0,12])poly(c,[[x-5,-44],[x+5,-44],[x,-35]],'#fff');
  if(k==0){c.beginPath();c.moveTo(-44,-106);c.bezierCurveTo(-40,-150,40,-150,44,-106);c.closePath();c.fillStyle='#ffcc2e';c.fill();c.strokeStyle=ol;c.stroke();el(c,0,-124,10,10,'#fffbe0',ol)}
  if(rage){c.save();c.translate(0,-140-(k==0?12:0));c.scale(1.500,1.500);c.beginPath();c.moveTo(-14,4);c.lineTo(-17,-14);c.lineTo(-7,-5);c.lineTo(0,-18);c.lineTo(7,-5);c.lineTo(17,-14);c.lineTo(14,4);c.closePath();c.fillStyle=['#cfd6e2','#ffd23f','#ff5fa2','#7df9ff'][Math.min(3,rage-1)];c.fill();c.lineWidth=2.500;c.stroke();c.restore()}
  c.restore();
}
function mouseArt(c,t){c.save();c.lineCap='round';c.strokeStyle='#d98a12';c.lineWidth=3;c.beginPath();c.moveTo(-14,-8);c.quadraticCurveTo(-28,-14+sin(t*14)*5,-34,-6);c.stroke();for(const s of[-7,6]){c.beginPath();c.moveTo(s,-3);c.lineTo(s+sin(t*26+s)*5,1);c.stroke()}
  el(c,0,-10,16,10,'#ffd23f','#8a5208');el(c,-4,-6,9,5,'#ffb21f');el(c,7,-20,6.500,6.500,'#ffd23f','#8a5208');el(c,7,-20,3.500,3.500,'#ff9fae');el(c,12,-11,2,2.500,'#2b1b3d');el(c,17,-8,2.500,2.200,'#ff6f86');c.restore()}
const PORT={};
function portrait(id,z=132,lvl=0,coat){ // obrázok karty ako data URL
  const key=[id,z,tier(lvl||1),coat].join();if(PORT[key])return PORT[key];
  const C=id>=0?CATS[id]:null,r=C?C[1]:3,col=[['#b9c7da','#7f90ad'],['#6fd3f2','#2b86d1'],['#d59bff','#7a3fd0'],['#ffe27a','#f0912a']][r];
  const v=mk(z,z,1,c=>{const g=c.createRadialGradient(z/2,z*.4,0,z/2,z*.5,z*.75);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.fillRect(0,0,z,z);c.globalAlpha=.16;for(let i=0;i<12;i++){const a=i/12*TAU;poly(c,[[z/2,z*.55],[z/2+cos(a)*z,z*.55+sin(a)*z],[z/2+cos(a+.24)*z,z*.55+sin(a+.24)*z]],'#fff')}c.globalAlpha=1;
    c.translate(z*.46,z*.92);c.scale(z/72,z/72);cat(c,C?C[3]:coat,{t:.4,id:0,...(C?{acc:C[4],hat:['','scarf','bow','bell','glasses'].includes(C[4])?HATS[id%8]:0}:{...heroOpt(lvl),tool:1})})});
  return PORT[key]=v.toDataURL();
}
