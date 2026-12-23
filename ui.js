// Mňau Baňa: zvuk, scéna, ovládanie, ukladanie.
{
const $=i=>document.getElementById(i),cv=$('cv'),X=cv.getContext('2d'),KEY='mnau-bana';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const ico=n=>`<svg><use href="#i-${n}"/></svg>`;
let W=0,H=0,D=1,m=0,sy=0,vy=0,tab='mine',mul=0,hits=[],fl=[],ps=[],tm=0,mou=null,nextM=40,fight=null,hold=null,say=new Map(),wk={},disp=0,busyUI=0,liftT=0,carT=0;
const MUL=['×1','×10','Míľnik','Max'];

/* ---------- zvuk ---------- */
let ac,out,lastMeow=0;
function wake(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=.8;const z=ac.createDynamicsCompressor();out.connect(z).connect(ac.destination)}if(ac.state=='suspended')ac.resume();loadMeows()}catch{}}
const ok=()=>ac&&S.snd&&ac.state=='running';
function tone(f,d,ty='sine',v=.1,to=f,dl=0){if(!ok())return;const t=ac.currentTime+dl,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
// Skutočné nahrávky mačiek (CC0, freesound.org). Každá mačka má svoj hlas, výška sa mení len mierne, aby zneli prirodzene.
const CLIP=Array(9).fill(null);let room=null,asked=0,lastC=-1;
function loadMeows(){if(asked||!ac)return;asked=1;
  const n=ac.sampleRate*.45|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.5)}
  const wet=ac.createGain();wet.gain.value=.16;room=ac.createConvolver();room.buffer=ir;room.connect(wet).connect(out);
  CLIP.forEach(async(_,i)=>{try{const b=await(await fetch('meow'+i+'.mp3')).arrayBuffer();ac.decodeAudioData(b,q=>CLIP[i]=q,()=>{})?.catch?.(()=>{})}catch{}})}
function meow(p=1,kind=0,v=.5){
  if(!ok()||ac.currentTime-lastMeow<.11)return;const have=CLIP.map((c,i)=>c?i:-1).filter(i=>i>=0);if(!have.length)return synth(p,kind,v);
  lastMeow=ac.currentTime;const pool=kind==2?[1,3,8]:kind==1?[0,5,6]:null;let i=pool&&Math.random()<.7?pool[Math.random()*3|0]:Math.random()<.65?Math.round(p*40)%9:Math.random()*9|0;if(!CLIP[i]||i==lastC&&Math.random()<.5)i=have[Math.random()*have.length|0];lastC=i;
  const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime,r=Math.max(.86,Math.min(1.22,.86+(p-.7)*.5))*(.97+Math.random()*.06);s.buffer=CLIP[i];s.playbackRate.setValueAtTime(r*1.015,t);s.playbackRate.linearRampToValueAtTime(r*.985,t+s.buffer.duration/r);g.gain.value=Math.min(1,v*1.5);s.connect(g);g.connect(out);g.connect(room);s.start(t)}
// Náhrada, kým sa nahrávky nenačítajú
function synth(p=1,kind=0,v=.5){
  if(!ok()||ac.currentTime-lastMeow<.11)return;lastMeow=ac.currentTime;
  const t=ac.currentTime+.01,d=[.62,.36,.95,.5][kind]*(.9+Math.random()*.25),f=520*p*(.95+Math.random()*.1);
  const o=ac.createOscillator(),o2=ac.createOscillator(),vib=ac.createOscillator(),vg=ac.createGain(),mix=ac.createGain(),lp=ac.createBiquadFilter(),g=ac.createGain();
  o.type='sawtooth';o2.type='triangle';vib.frequency.value=6.5;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.022,t+d*.6);vib.connect(vg);
  for(const q of[o,o2]){vg.connect(q.frequency);const F=q.frequency;F.setValueAtTime(f*.82,t);F.linearRampToValueAtTime(f*(kind==1?1.35:1.22),t+d*.22);F.linearRampToValueAtTime(f*1.12,t+d*.55);F.exponentialRampToValueAtTime(f*(kind==1?1.2:.62),t+d);q.connect(mix)}
  mix.gain.value=.5;
  for(const[a,b,c,Q,amp]of[[420,1050,480,4,1],[2500,1900,900,7,.75],[3600,3300,2700,9,.35]]){const b1=ac.createBiquadFilter(),ag=ac.createGain();b1.type='bandpass';b1.Q.value=Q;b1.frequency.setValueAtTime(a,t);b1.frequency.linearRampToValueAtTime(b,t+d*.4);b1.frequency.linearRampToValueAtTime(c,t+d);ag.gain.value=amp*7;mix.connect(b1).connect(ag).connect(lp)}
  lp.type='lowpass';lp.frequency.setValueAtTime(500,t);lp.frequency.exponentialRampToValueAtTime(6000,t+d*.18);lp.frequency.setValueAtTime(6000,t+d*.6);lp.frequency.exponentialRampToValueAtTime(900,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*.35,t+.05);g.gain.linearRampToValueAtTime(v*.8,t+d*.35);g.gain.linearRampToValueAtTime(v*.55,t+d*.7);g.gain.exponentialRampToValueAtTime(.0005,t+d);lp.connect(g).connect(out);
  for(const q of[o,o2,vib]){q.start(t);q.stop(t+d+.05)}
}
function purr(){if(!ok())return;const t=ac.currentTime,n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++){const u=i/ac.sampleRate;a[i]=(Math.random()*2-1)*Math.pow(.5+.5*Math.sin(u*TAU*25),3)*Math.sin(Math.PI*u)}n.buffer=b;const f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=260;g.gain.value=.7;n.connect(f).connect(g).connect(out);n.start(t)}
const coinS=()=>{tone(1180,.07,'triangle',.05);tone(1760,.14,'triangle',.05,1760,.06)},buyS=()=>{tone(300,.08,'square',.035,460);tone(620,.12,'triangle',.08,820,.05)},fan=()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,'triangle',.1,f,i*.09));
// tichá hudobná slučka
const TUNE=[0,4,7,9,7,4,2,-1,0,4,9,12,9,7,4,-1,-3,0,4,7,4,0,-1,2,4,2,0,-3,0,-1,-1,-1];let ti=0;
setInterval(()=>{if(!ok()||!S.mus||document.hidden)return;const n=TUNE[ti%32];if(n!=-1||ti%5==0)tone(392*Math.pow(2,n/12),.55,'triangle',.022);if(ti%4==0)tone(98*Math.pow(2,[0,-3,-7,-5][(ti>>3)%4]/12),.7,'sine',.05);if(ti%8==4)tone(784*Math.pow(2,(n==-1?0:n)/12),.3,'sine',.01);ti++},300);

/* ---------- ukladanie ---------- */
let mem=null,cloud=null,cdoc=null,cbusy=0,cloudOk=0;
function clean(d){ // prijme len známe polia v správnom tvare
  const f=fresh();if(!d||typeof d!='object'||d.v!==1)return null;const num=(x,z)=>typeof x=='number'&&isFinite(x)&&x>=0?x:z;
  for(const k of['coin','run','all','gem','xp','stage','qs','reroll','pt','t','last','pity','mus','snd','tip','won','ready'])f[k]=num(d[k],f[k]);
  f.lvl=Math.max(1,Math.min(MAXL,num(d.lvl,1)|0));f.life=Math.min(8,num(d.life,0)|0);
  for(const k of['tal','fl','lift','dep','turbo','cd','pet'])f[k]=f[k].map((z,i)=>num(d[k]?.[i],z));
  f.lift=f.lift.map(x=>Math.max(1,x|0));f.dep=f.dep.map(x=>Math.max(1,x|0));f.fl=f.fl.map(x=>x|0);
  f.cats={};for(const id in d.cats||{})if(CATS[id])f.cats[+id]={n:num(d.cats[id].n,0),l:Math.min(10,Math.max(1,num(d.cats[id].l,1)))};if(!Object.keys(f.cats).length)f.cats={0:{n:0,l:1}};
  f.lead=f.lead.map((z,i)=>f.cats[d.lead?.[i]]?+d.lead[i]:-1);for(const k in f.st)f.st[k]=num(d.st?.[k],0);
  for(const a of ACH)for(let i=0;i<5;i++)if(d.ach?.[a[0]+i])f.ach[a[0]+i]=1;
  f.exp=f.exp.map((z,i)=>{const e=d.exp?.[i];return e&&f.cats[e.id]?{id:+e.id,end:num(e.end,0)}:null});
  f.q=(Array.isArray(d.q)?d.q:[]).filter(q=>q&&Object.hasOwn(QT,q.k)).slice(0,3).map(q=>({k:q.k,n:num(q.n,1),p:num(q.p,0)}));
  f.name=String(d.name||'Micka').slice(0,14);f.coat=COAT[d.coat]?d.coat:'ginger';f.gift=String(d.gift||'').slice(0,12);return f}
function save(){S.last=Date.now();mem=JSON.stringify(S);try{localStorage.setItem(KEY,mem)}catch{}}
async function push(){if(!cdoc||!cloudOk||cbusy||!S.ready)return;cbusy=1;try{await cdoc.set({d:JSON.stringify(S),pt:S.pt,at:Date.now()})}catch{}cbusy=0}
async function link(){
  try{const u=await claude.use('user'),db=await claude.use('db');if(!u||!db)return;const id=await u.id();if(!id)return;cdoc=db.doc('data/users/'+id+'/save');
    const s=await cdoc.get();if(s.metadata?.fromCache&&!s.exists)return;
    if(s.exists){const r=s.data();let o=null;try{o=clean(JSON.parse(r.d))}catch{}if(o&&o.pt>S.pt+30){dlg(`<h2>Našiel sa novší postup</h2><p>${esc(o.name)}, level ${o.lvl}, odohraté ${hrs(o.pt)}. Tu máš level ${S.lvl}, ${hrs(S.pt)}.</p><button class="btn" data-a="useCloud">Pokračovať v novšom</button><button class="btn g" data-a="keepLocal">Nechať tento</button>`);cloud=o;return}}
    cloudOk=1;push()}catch{}
}
const hrs=s=>s<3600?Math.floor(s/60)+' min':Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min';
const enc=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));

/* ---------- drobnosti ---------- */
function toast(h){const d=document.createElement('div');d.innerHTML=h;$('toast').append(d);while($('toast').children.length>3)$('toast').firstChild.remove();setTimeout(()=>d.remove(),2600)}
function dlg(h){$('dlg').firstElementChild.innerHTML=h;$('dlg').hidden=false;$('dlg').querySelector('.btn')?.focus({preventScroll:true})}
const close=()=>{$('dlg').hidden=true;const q=dq.shift();q&&q()};const dq=[],later=f=>{$('dlg').hidden&&!fight?f():dq.push(f)};
const pop=(x,y,t,c='#fff',z=17)=>{if(fl.length<40)fl.push({x,y,t,c,z,l:1.1})};
const spark=(x,y,c,n,v=130)=>{if(calm)n=2;for(let i=0;i<n&&ps.length<240;i++){const a=Math.random()*TAU,q=v*(.3+Math.random());ps.push({x,y,vx:cos(a)*q,vy:sin(a)*q-70,l:.7,r:1.5+Math.random()*3.5,c})}};
const heart=(x,y)=>{for(let i=0;i<(calm?1:4);i++)ps.push({x:x+Math.random()*24-12,y,vx:Math.random()*40-20,vy:-60-Math.random()*50,l:1,r:5+Math.random()*4,c:'#ff5f8a',h:1})};
onEv=(e,v)=>{
  if(e=='lvl'){fan();const big=v%10==1&&v>1||v==MAXL;if(big)later(()=>{meow(.8,2);dlg(`<img class="p" alt="" src="${portrait(-1,260,v,S.coat)}"><h2>Level ${v}</h2><p>Nová hodnosť: <b>${TITLES[tier(v)]}</b>. Máš novú výstroj aj bod schopností.</p><button class="btn" data-a="close">Mňau!</button>`)});else toast(`Level ${v}! +1 bod schopností`);
    if(v==MAXL&&!S.won)S.won=1;
  }
  if(e=='ms'&&(v/FL|0)==m){const y=fy(v%FL);pop(W*.5,y+50,'Zárobok ×2!','#ffe27a',24);spark(W*.5,y+80,'#ffd23f',24,190);tone(880,.3,'triangle',.1,1320)}
  if(e=='quest')toast('Úloha splnená! Odmena čaká');
  if(e=='open'){fan();spark(W*.5,fy(v%FL)+80,PAL[v/FL|0].o[0],40,260)}
};

/* ---------- scéna ---------- */
const topPad=136,BASE=SH+62,fy=j=>BASE+j*FH-sy;
const nOpen=()=>{let n=0;while(n<FL&&S.fl[m*FL+n])n++;return n};
const worldH=()=>BASE+Math.min(FL,nOpen()+1)*FH+150;
const lim=()=>{const mx=Math.max(-topPad,worldH()-H+60);return mx};
const font=(z,w=600)=>{X.font=`${w} ${z}px Fredoka,ui-rounded,system-ui,sans-serif`};
function txt(t,x,y,c='#fff',a='center',st){X.textAlign=a;if(st){X.lineJoin='round';X.lineWidth=st===1?4:st;X.strokeStyle='#2b1b3d';X.strokeText(t,x,y)}X.fillStyle=c;X.fillText(t,x,y)}
const coinI=(x,y,r)=>{el(X,x,y+1,r,r,'#b06a06');el(X,x,y,r,r,'#ffc933');el(X,x,y+.18*r,r*.34,r*.27,'#c97a08');for(const q of[[-.45,-.12],[-.16,-.42],[.16,-.42],[.45,-.12]])el(X,x+q[0]*r,y+q[1]*r,r*.15,r*.16,'#c97a08')};
function buyN(k,i){const l=lvOf(k,i);return mul==0?1:mul==1?10:mul==2?(k=='f'?nextMs(l)-l:10-l%10):Math.max(1,maxN(k,i))}
function buyBtn(x,y,w,k,i,label){
  const n=buyN(k,i),c=costN(k,i,n),can=S.coin>=c,dn=hold&&hold.k==k&&hold.i==i;
  X.save();if(dn)X.translate(0,3);rr(X,x,y+(dn?1:4),w,50,14);X.fillStyle=can?'#075d53':'#4e4459';X.fill();const g=X.createLinearGradient(0,y,0,y+50);g.addColorStop(0,can?'#25bfa9':'#8d8299');g.addColorStop(1,can?'#0b8577':'#6f647c');rr(X,x,y,w,50,14);X.fillStyle=g;X.fill();X.globalAlpha=.3;rr(X,x+4,y+3,w-8,8,4);X.fillStyle='#fff';X.fill();X.globalAlpha=1;
  font(14,700);txt(label+' +'+n,x+w/2,y+20,'#fff');font(14.5,700);const s=fmt(c),tw=X.measureText(s).width;coinI(x+w/2-tw/2-3,y+35,7);txt(s,x+w/2+8,y+40,can?'#fff':'#e6dcf0');X.restore();
  hits.push({x,y:y-4,w,h:60,k,i});
}
// Peniaze na ceste: debna na poschodí -> výťah -> debna hore -> nosič -> sklad
let box=Array(NF).fill(0),heap=Array(6).fill(0),cage=0,taken=[],pu=0,bag=0;
const resetWay=()=>{cage=0;taken=[];pu=0;bag=0;drawSurface.g=null},FULL=60;
const put=(i,v)=>{const c=floorRate(i)*FULL;if(box[i]<c)box[i]=Math.min(c,box[i]+v)};
// štítok: suma a pod ňou naplnenosť f (0 až 1); big = aj s percentami
function money(x,y,v,f,big,al='center'){
  f=Math.max(0,Math.min(1,f||0));const full=f>.98,h=big?36:26;font(13,700);const s=fmt(v),w=Math.max(big?58:46,X.measureText(s).width+26),l=al=='left'?x:Math.max(2,Math.min(W-w-2,x-w/2));
  rr(X,l,y,w,h,10);X.fillStyle='#2b1b3def';X.fill();X.strokeStyle=full&&big?'#ff8a9d':'#ffd23f';X.lineWidth=1.3;X.stroke();coinI(l+12,y+10,6.5);txt(s,l+21,y+14.7,'#fff','left');
  const bh=big?14:5,by=y+(big?18.5:18),bw=w-8;X.save();rr(X,l+4,by,bw,bh,bh/2);X.clip();X.fillStyle='#ffffff2e';X.fillRect(l+4,by,bw,bh);X.fillStyle=full&&big?'#d42a52':f>.7&&big?'#c9630c':'#0f9a86';X.fillRect(l+4,by,bw*f,bh);X.restore();
  if(big)txt((full?'Plné':Math.floor(f*100)+' %'),l+w/2,by+11.6,'#fff')}
const ore=(x,y,f,o,n=5)=>{const k=Math.ceil(f*n*2);for(let q=0;q<k;q++)gem(X,x+q%n*6+(q>=n?3:0),y-(q>=n?9:0)-(q%2)*3,6,o[q%2])};
const levelTag=(x,y,l)=>{font(15,700);const s='Lv '+l,w=X.measureText(s).width+16;rr(X,x,y,w,23,11);X.fillStyle='#2b1b3dd9';X.fill();txt(s,x+w/2,y+17,'#ffe27a')};
function bubble(x,y,s){font(15,700);const w=X.measureText(s).width+18;rr(X,x-w/2,y-25,w,26,12);X.fillStyle='#fff';X.fill();poly(X,[[x-5,y],[x+6,y],[x-2,y+8]],'#fff');txt(s,x,y-7,'#2b1b3d')}
let tags=[];
function worker(i,j,n,y,dt,sp){ // obchôdzka: tam, kopanie, späť s rudou, vysypanie
  const key=i+'.'+n,p=PAL[m],a=wk[key]||(wk[key]={u:n*2.3+j*.7,sw:0}),x0=SHAFT+34,x1=W-156,wt=Math.max(1.2,(x1-x0)/105),dg=2.6,cy=wt*2+dg+.5;
  a.u=(a.u+dt*sp)%cy;const ld=floorRate(i)*cy/sp/(1+(S.fl[i]>=25)+(S.fl[i]>=100));const u=a.u,coat=CATS[(i*5+n*7+3)%22][3],yy=y+FH-20+n*3-3,o={t:tm*Math.min(1.6,sp)+n*3+j,id:i+n*3,hat:HATS[(i+n*3)%8],ore:p.o[0]};let x;
  if(u<wt){x=x0+(x1-x0)*u/wt;o.pose='walk'}
  else if(u<wt+dg){x=x1-n*13;o.pose='dig';const s=sin(o.t*9)>.93;if(s&&!a.sw){spark(x+33,yy-24,p.o[(Math.random()*2)|0],4,90);if(y>topPad&&Math.random()<.16)tone(1500+Math.random()*700,.04,'triangle',.012)}a.sw=s;a.m=Math.max(a.m||0,ld*Math.min(1,(u-wt)/dg));a.d=0}
  else if(u<wt*2+dg){x=x1-(x1-x0)*(u-wt-dg)/wt;o.pose='carry';o.flip=1}
  else{x=x0;o.pose='sit';o.flip=1;if(!a.d){a.d=1;put(i,a.m||0);a.m=0;spark(SHAFT+14,yy-26,p.o[0],4,60)}}
  if(u<wt&&a.m){put(i,a.m);a.m=0}const boost=S.pet[i]>S.t;o.happy=boost;o.open=say.get(key)>tm;
  X.save();X.translate(x,yy);const sc=1.02;X.scale(sc,sc);cat(X,coat,o);X.restore();a.x=x;a.y=yy;
  if(a.m>0)tags.push([Math.max(SHAFT+114,x+4),yy-84-n*24,a.m,a.m/ld]);
  if(o.open)bubble(x+10,yy-(a.m>0?88+n*24:70),['Mňau!','Mrau!','Mňauuu!','Prrr'][(i+n)%4]);
}
function drawFloor(j,dt){
  const i=m*FL+j,y=fy(j),l=S.fl[i],p=PAL[m];if(y>H||y+FH<0){if(l)put(i,floorRate(i)*dt);return}
  if(!l){
    X.drawImage(solid(m,j,W,D),0,y,W,FH);
    if(i==0||S.fl[i-1]){const c=openCost(i),can=S.coin>=c,w=Math.min(300,W-110),x=SHAFT+(W-SHAFT-w)/2,by=y+36;
      for(const a of[-.05,.06]){X.save();X.translate(x+w/2,by+38);X.rotate(a);X.fillStyle='#7d4e29';X.fillRect(-w/2-14,-13,w+28,26);X.fillStyle='#a56b36';X.fillRect(-w/2-14,-13,w+28,5);X.restore()}
      rr(X,x,by+4,w,72,20);X.fillStyle=can?'#b8480a':'#3e334a';X.fill();const g=X.createLinearGradient(0,by,0,by+70);g.addColorStop(0,can?'#ff9142':'#83778f');g.addColorStop(1,can?'#f26a1b':'#665a74');rr(X,x,by,w,70,20);X.fillStyle=g;X.fill();
      font(17,700);txt(j?`Otvoriť ${j+1}. poschodie`:'Otvoriť baňu',x+w/2,by+29);font(19,700);const s=fmt(c),tw=X.measureText(s).width;coinI(x+w/2-tw/2-4,by+50,9);txt(s,x+w/2+10,by+57);hits.push({x,y:by,w,h:76,k:'f',i,op:1})}
    else if(!j){font(17,700);txt('Najprv otvor všetky poschodia',W/2,y+58,'#fff','center',1);txt('bane '+MINES[m-1],W/2,y+82,'#ffe27a','center',1)}
    return;
  }
  X.drawImage(floorArt(m,j,W,D),0,y,W,FH);
  // svetlá
  X.globalCompositeOperation='lighter';const xs=[];for(let x=SHAFT+38;x<W-140;x+=Math.max(120,(W-250)/3))xs.push(x);
  xs.forEach((x,q)=>{const f=calm?1:1+.05*sin(tm*9+q*2+j)+.03*sin(tm*23+q);X.globalAlpha=.5*f;X.drawImage(glow(p.l),x-52,y-20,180,150)});X.globalAlpha=.32+.1*sin(tm*2+j);X.drawImage(glow(p.o[1]),W-150,y+10,150,140);X.globalAlpha=1;X.globalCompositeOperation='source-over';
  for(const x of xs){const lx=x+36,a=calm?0:sin(tm*1.6+x)*.08;X.save();X.translate(lx,y+35);X.rotate(a);X.strokeStyle='#2b1b28';X.lineWidth=2;X.beginPath();X.moveTo(0,-2);X.lineTo(0,9);X.stroke();rr(X,-6,9,12,15,3);X.fillStyle='#fff3bf';X.fill();X.strokeStyle='#3d2a22';X.lineWidth=2.4;X.stroke();X.fillStyle='#3d2a22';X.fillRect(-7,7,14,4);X.fillRect(-7,23,14,3);X.restore()}
  // debna na rudu
  const bx=SHAFT+3,by=y+FH-22;ore(bx+6,by-19,box[i]/(floorRate(i)*FULL),p.o);rr(X,bx,by-20,36,20,3);X.fillStyle='#a56b36';X.fill();X.strokeStyle='#4f2d17';X.lineWidth=2;X.stroke();X.beginPath();X.moveTo(bx,by-10);X.lineTo(bx+36,by-10);X.stroke();
  const sp=(S.pet[i]>S.t?1.7:1)*(turboM(m)>1?1.8:1),n=1+(l>=25)+(l>=100);for(let q=n-1;q>=0;q--)worker(i,j,q,y,dt,sp);for(const t of tags)money(...t);tags=[];
  money(SHAFT+1,y+60,box[i],box[i]/(floorRate(i)*FULL),1,'left');
  if(S.pet[i]>S.t&&!calm&&Math.random()<dt*5)ps.push({x:SHAFT+40+Math.random()*(W-200),y:y+FH-30,vx:0,vy:-60,l:.8,r:2,c:'#ffe27a'});
  levelTag(SHAFT+4,y+34,l);font(14,700);txt(fmt(floorRate(i))+'/s',W-60,y+50,'#fff','center',1);
  const a=nextMs(l),b=[0,10,25,50,75,100].filter(q=>q<=l).at(-1),lo=l>=100?Math.floor(l/50)*50:b;rr(X,W-104,y+57,88,8,4);X.fillStyle='#2b1b3dcc';X.fill();rr(X,W-103,y+58,Math.max(6,86*(l-lo)/(a-lo)),6,3);X.fillStyle='#ffd23f';X.fill();
  buyBtn(W-106,y+70,92,'f',i,'Kopať');
}
function drawSurface(dt){
  const y=-sy,p=PAL[m],G=y+SH-26,on=open(m),ta=SHAFT+30,tb=W-100,wt=(tb-ta)/85,ts=turboM(m)>1?1.8:1,u=on?(carT=(carT+dt*ts)%(wt*2)):0,go=u<wt;
  if(on&&go!=drawSurface.g){if(go){bag=Math.min(heap[m],depCap(m)*wt*2/ts);heap[m]-=bag}else if(drawSurface.g!=null){if(bag>0&&y+SH>0&&!sheetOn()){pop(W-62,G-88,'+'+fmt(bag),'#ffe27a',18);spark(W-62,G-46,'#ffd23f',7);if(sy<80)coinS()}bag=0}drawSurface.g=go}
  if(y+SH<0)return;X.drawImage(surface(m,W,D),0,y,W,SH);
  if(m!=5){X.globalAlpha=m==4?.35:.85;for(let i=0;i<3;i++){const x=((tm*(5+i*3)+i*190)%(W+160))-80,cy=y+66+i*22-22;el(X,x,cy,30,11,m==4?'#5a2a35':'#fff');el(X,x-16,cy+3,18,9,m==4?'#5a2a35':'#fff');el(X,x+10,cy-8,17,12,m==4?'#5a2a35':'#fff')}X.globalAlpha=1}
  const hx=SHAFT/2-3;for(const s of[0]){X.save();X.translate(hx,G-74);X.rotate(liftT*2);el(X,0,0,14,14,null,'#2b1b3d');X.lineWidth=4;el(X,0,0,13,13,null,'#59657d');X.lineWidth=2;for(let i=0;i<4;i++){X.rotate(TAU/8*2);X.beginPath();X.moveTo(0,0);X.lineTo(13,0);X.stroke()}el(X,0,0,3.5,3.5,'#e8455b');X.restore()}
  // nosič medzi vežou a skladom
  if(on){const x=go?ta+(tb-ta)*u/wt:tb-(tb-ta)*(u-wt)/wt,cx=SHAFT-2;
    ore(cx+5,G-15,heap[m]/mineHeap(),p.o,4);rr(X,cx,G-15,32,18,3);X.fillStyle='#a56b36';X.fill();X.strokeStyle='#4f2d17';X.lineWidth=2;X.stroke();X.beginPath();X.moveTo(cx,G-6);X.lineTo(cx+32,G-6);X.stroke();
    X.save();X.translate(x,G+3);X.scale(.92,.92);cat(X,'cow',{pose:go&&bag>0?'carry':'walk',flip:!go,t:tm,hat:'#4f74e8',ore:p.o[0],id:3});X.restore();drawSurface.t=go&&bag>0?[x+4,G-92,bag,bag/(depCap(m)*wt*2/ts)]:null}
  // šéfka
  const bx=SHAFT+(W-SHAFT-110)*.5;X.save();X.translate(bx,G+9);X.scale(1.4,1.4);cat(X,S.coat,{t:tm,id:9,tool:1,open:say.get('h')>tm,...heroOpt(S.lvl)});X.restore();if(say.get('h')>tm)bubble(bx+8,G-92,'Mňau!');
  if(on){if(drawSurface.t)money(...drawSurface.t);money(SHAFT-4,G-64,heap[m],heap[m]/mineHeap(),1,'left')}
  hits.push({x:bx-30,y:G-85,w:60,h:92,a:'hero'});
}
function capCard(){ // karty výťahu a skladu na povrchu
  const y=-sy+SH-8,pr=prod(m),lc=liftCap(m),dc=depCap(m);if(!open(m)||y>H||y<-90)return;
  const w=(W-28)/2;[['l','Výťah',lc,lc<=dc],['d','Sklad',dc,dc<lc]].forEach(([k,n,c,b],q)=>{const x=10+q*(w+8),slow=b&&c<pr*.999;
    rr(X,x,y,w,62,17);X.fillStyle=slow?'#8f1f3cf2':'#2b1b3df2';X.fill();if(slow){X.strokeStyle='#ff8a9d';X.lineWidth=2;X.stroke()}
    font(15,700);txt(n,x+11,y+21,'#fff','left');font(13,600);txt('Lv '+lvOf(k,m),x+11,y+38,'#ffe27a','left');txt(slow?'Nestíha!':fmt(c)+'/s',x+11,y+54,slow?'#ffd3da':'#d9c9f2','left');buyBtn(x+w-90,y+6,84,k,m,'Lepší')});
}
const mineHeap=()=>Math.min(prod(m),liftCap(m))*FULL;
function drawShaft(dt){
  const n=nOpen(),y0=-sy+SH-14;if(!n)return;const y1=fy(n)-20,p=PAL[m];
  const g=X.createLinearGradient(4,0,SHAFT-8,0);g.addColorStop(0,'#1b1024');g.addColorStop(.5,shade(p.d,-.25));g.addColorStop(1,'#1b1024');X.fillStyle=g;X.fillRect(4,y0,SHAFT-12,y1-y0);X.fillStyle='#8d5b33';X.fillRect(2,y0,5,y1-y0);X.fillRect(SHAFT-12,y0,5,y1-y0);
  X.fillStyle='#5a3418';for(let y=y0+((0))+20;y<y1;y+=37)if(y>-10&&y<H)X.fillRect(2,y,SHAFT-9,4);
  const slow=liftCap(m)<prod(m)*.6?.6:1;const lv=slow*(turboM(m)>1?1.7:1);liftT+=dt*lv;const T=2+n*1.5,u=(liftT%T)/T,z=u<.55?u/.55:1-(u-.55)/.45,ly=y0+34+(fy(n-1)+FH-24-y0-34)*(.5-.5*cos(z*Math.PI));
  if(u<pu){const c=mineHeap();if(heap[m]<c)heap[m]=Math.min(c,heap[m]+cage);cage=0;taken=[]}pu=u;
  if(u>.55){const cp=liftCap(m)*T/lv;for(let j=n-1;j>=0;j--)if(!taken[j]&&ly<=fy(j)+FH-22){taken[j]=1;const i=m*FL+j,g=Math.max(0,Math.min(box[i],cp-cage));box[i]-=g;cage+=g;if(g>0&&ly>topPad&&ly<H)spark(SHAFT-6,ly-14,p.o[0],3,60)}}
  X.strokeStyle='#0d0714';X.lineWidth=2;X.beginPath();X.moveTo(15,y0);X.lineTo(15,ly-52);X.moveTo(36,y0);X.lineTo(36,ly-52);X.stroke();
  X.fillStyle='#ffd99b33';X.fillRect(8,ly-50,37,50);X.save();X.translate(26,ly-2);X.scale(.72,.72);cat(X,'grey',{t:tm,id:5,hat:'#e8455b'});X.restore();const cf=cage/(liftCap(m)*T/lv);ore(14,ly-6,cf,p.o,4);
  X.strokeStyle='#c9a227';X.lineWidth=3;rr(X,7,ly-53,39,54,4);X.stroke();X.fillStyle='#c9a227';X.fillRect(6,ly-2,41,5);X.lineWidth=1.5;X.beginPath();X.moveTo(8,ly-16);X.lineTo(45,ly-16);X.stroke();money(2,ly-91,cage,cf,1,'left');
}
const sheetOn=()=>tab!='mine';
function scene(dt){
  const mx=lim();if(!drag){sy+=vy*dt;vy*=Math.exp(-dt*3.4);if(Math.abs(vy)<6)vy=0;if(sy<-topPad)sy+=(-topPad-sy)*Math.min(1,dt*14),vy=0;if(sy>mx)sy+=(mx-sy)*Math.min(1,dt*14),vy=0}
  X.setTransform(D,0,0,D,0,0);X.fillStyle=PAL[m].sky[0];X.fillRect(0,0,W,Math.max(0,-sy)+2);
  hits=[];X.save();X.beginPath();X.rect(0,-sy+SH-2,W,BASE-SH+3);X.clip();X.drawImage(solid(m,7,W,D),0,-sy+SH-4,W,FH);X.restore();drawSurface(dt);const n=nOpen();for(let j=0;j<Math.min(FL,n+1);j++)drawFloor(j,dt);
  const ye=fy(Math.min(FL,n+1));for(let q=0;ye+q*FH<H;q++)X.drawImage(solid(m,8+q%2,W,D),0,ye+q*FH,W,FH);
  if(n==FL&&ye<H){font(17,700);txt('Baňa je celá otvorená',W/2,ye+42,'#fff','center',1);if(m<5)txt('Pokračuj do: '+MINES[m+1],W/2,ye+68,'#ffe27a','center',1),hits.push({x:40,y:ye+12,w:W-80,h:76,a:'next'})}
  drawShaft(dt);capCard();
  // zlatá myš
  if(mou){mou.x+=mou.d*dt*(W*.13+34);const y=mou.f<0?-sy+SH-24:fy(mou.f)+FH-22;mou.y=y;X.globalCompositeOperation='lighter';X.globalAlpha=.7;X.drawImage(glow('#ffd23f'),mou.x-55,y-66,110,110);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.save();X.translate(mou.x,y);X.scale(mou.d*1.35,1.35);mouseArt(X,tm);X.restore();if(Math.random()<dt*8)ps.push({x:mou.x,y:y-10,vx:0,vy:-20,l:.7,r:2.5,c:'#ffe27a'});hits.push({x:mou.x-42,y:y-56,w:84,h:78,a:'mouse'});if(mou.x<-40||mou.x>W+40)mou=null}
  // trblietavý prach
  if(!calm)for(let i=0;i<16;i++){const x=(i*97+tm*(4+i%5))%W,y=((i*131-tm*(5+i%4)-sy*.9)%H+H)%H;if(y>SH-sy){X.globalAlpha=.25+.2*sin(tm*2+i);el(X,x,y,1.4,1.4,PAL[m].l)}}X.globalAlpha=1;
}
function fx2(dt){
  for(const p of ps){p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.h)p.vy+=330*dt;p.l-=dt;X.globalAlpha=Math.max(0,Math.min(1,p.l*2));if(p.h){X.save();X.translate(p.x,p.y);X.scale(p.r/10,p.r/10);X.beginPath();X.moveTo(0,8);X.bezierCurveTo(-18,-6,-8,-16,0,-6);X.bezierCurveTo(8,-16,18,-6,0,8);X.fillStyle=p.c;X.fill();X.restore()}else el(X,p.x,p.y,p.r,p.r,p.c)}ps=ps.filter(p=>p.l>0);
  for(const f of fl){f.y-=38*dt;f.l-=dt;X.globalAlpha=Math.max(0,Math.min(1,f.l*2.2));font(f.z,700);txt(f.t,Math.max(50,Math.min(W-50,f.x)),f.y,f.c,'center',1)}fl=fl.filter(f=>f.l>0);X.globalAlpha=1;
}
/* ---------- boj ---------- */
const LIMIT=30;
function startFight(){fight={n:S.stage,hp:bossHp(S.stage),max:bossHp(S.stage),t:LIMIT,hit:0,sw:0,end:0};setTab('mine');$('top').hidden=$('side').hidden=$('mul').hidden=true;$('fight').hidden=false;document.querySelector('nav').hidden=true;tone(110,.7,'sawtooth',.09,60);setTimeout(size,0)}
function endFight(w){const f=fight;fight=null;$('top').hidden=$('side').hidden=$('mul').hidden=false;$('fight').hidden=true;document.querySelector('nav').hidden=false;setTimeout(size,0);
  if(w){const r=bossWin();save();dlg(`<h2>${BOSS[f.n%6]} porazený!</h2><p>Zisk: ${fmt(r.c)} mincí, ${r.g} rybičiek a ${r.x} skúseností.${r.cr?`<br>V poklade bola mačka: <b>${CATS[r.cr.id][0]}</b> (${RAR[CATS[r.cr.id][1]].toLowerCase()})!`:''}</p>${r.cr?`<img class="p" alt="" src="${portrait(r.cr.id,260)}">`:''}<button class="btn" data-a="fight">Ďalší boss</button><button class="btn g" data-a="close">Späť do bane</button>`)}
  else dlg(`<h2>Boss ušiel</h2><p>Zostalo mu ${Math.ceil(f.hp/f.max*100)} % života. Pomôže vyšší level, viac mačiek a schopnosť Bojové umenie.</p><button class="btn" data-a="fight">Skúsiť znova</button><button class="btn g" data-a="close">Späť do bane</button>`)}
function hitBoss(x,y,cr){const f=fight;if(!f||f.end)return;const c=Math.random()<.12,d=bossTap()*(c?4:1);f.hp-=d;f.hit=1;f.sw=1;pop(x,y,(c?'Kritický zásah ':'')+fmt(d),c?'#ffe27a':'#fff',c?23:18);spark(x,y,c?'#ffd23f':'#ff8a9d',c?14:6,180);tone(c?240:170,.1,'square',.05,70);if(c)meow(1.3,1);
  for(let i=-1;i<2;i++)ps.push({x:x+i*12,y:y-14,vx:-90,vy:120,l:.25,r:3,c:'#fff'})}
function drawFight(dt){
  const f=fight,p=PAL[f.n%6];X.setTransform(D,0,0,D,0,0);const g=X.createRadialGradient(W/2,H*.42,20,W/2,H*.42,Math.max(W,H)*.75);g.addColorStop(0,shade(p.w,.2));g.addColorStop(.5,p.w2);g.addColorStop(1,'#120818');X.fillStyle=g;X.fillRect(0,0,W,H);
  const q=seed(f.n+5);for(let i=0;i<14;i++){const x=q()*W,h=40+q()*120;poly(X,[[x-24,0],[x+24,0],[x,h]],shade(p.d,-.25))}for(let i=0;i<10;i++)gem(X,q()*W,H*.66+q()*22,9+q()*14,p.o[i%2]);
  const gy=H*.7;X.fillStyle=p.fl;X.fillRect(0,gy,W,H-gy);X.fillStyle=shade(p.fl,.2);X.fillRect(0,gy,W,5);
  X.globalCompositeOperation='lighter';X.globalAlpha=.6;X.drawImage(glow(p.l),W/2-230,gy-330,460,400);X.globalAlpha=1;X.globalCompositeOperation='source-over';
  if(!f.end){f.t-=dt;f.hp-=bossDps()*dt;if(f.hp<=0){f.hp=0;f.end=1;f.win=1;fan();meow(1,2);spark(W/2,gy-90,'#ffd23f',70,360)}else if(f.t<=0){f.end=.8;meow(.7,2)}}else{f.end-=dt;if(f.end<=0)return endFight(f.win)}
  f.hit=Math.max(0,f.hit-dt*7);const s=Math.min(1.55,W/300,H/430);X.save();X.translate(W/2+(f.hit?sin(tm*90)*5*f.hit:0),gy+14);X.scale(s,s);if(f.win)X.globalAlpha=Math.max(0,f.end),X.rotate((1-f.end)*.5);boss(X,f.n,tm,f.hit);X.restore();
  // mačacia družina
  const ids=Object.keys(S.cats).sort((a,b)=>CATS[b][1]-CATS[a][1]).slice(0,4),all=[-1,...ids];all.forEach((id,i)=>{const x=W*(i+.5)/all.length,ph=(tm*1.6+i*.37)%1,j=ph<.35?sin(ph/.35*Math.PI):0,z=i?1:1.3;if(j>.95&&!f.end&&Math.random()<.25)spark(W/2+(x-W/2)*.4,gy-50,'#fff',2,90);X.save();X.translate(x+(W/2-x)*j*.35,Math.min(H-74,gy+H*.17)-j*60);X.scale(z*(x>W/2?-1:1),z);const C=CATS[id];cat(X,C?C[3]:S.coat,{t:tm+i,id:i,pose:'dig',open:j>.6,...(C?{acc:C[4]}:heroOpt(S.lvl))});X.restore()});
  const by=16;font(23,700);txt(BOSS[f.n%6],W/2,by+22,'#fff','center',1);font(14,600);txt('Boss č. '+(f.n+1),W/2,by+42,'#ffe27a','center',1);const bw=Math.min(W-40,460),bx=(W-bw)/2;rr(X,bx,by+52,bw,24,12);X.fillStyle='#120818';X.fill();if(f.hp>0){rr(X,bx+3,by+55,Math.max(18,(bw-6)*f.hp/f.max),18,9);const h=X.createLinearGradient(0,by+55,0,by+73);h.addColorStop(0,'#ff8a9d');h.addColorStop(1,'#d81f48');X.fillStyle=h;X.fill()}font(14,700);txt(fmt(Math.max(0,f.hp))+' / '+fmt(f.max),W/2,by+69,'#fff','center',3);font(20,700);txt(Math.max(0,Math.ceil(f.t))+' s',W/2,by+100,f.t<8?'#ff9aa9':'#fff','center',1);if(f.t>26){font(18,700);txt('Ťukaj na bossa!',W/2,by+126,'#ffe27a','center',1)}
}

/* ---------- vstup ---------- */
let drag=null,lx=0;
cv.addEventListener('pointerdown',e=>{wake();const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(fight)return hitBoss(x,y);if(sheetOn())return setTab('mine');if(drag)return;cv.setPointerCapture(e.pointerId);const b=hits.findLast(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);
  drag={id:e.pointerId,y,x,sy,t:performance.now(),b,mv:0,ly:y,lt:performance.now()};vy=0;if(b&&b.k&&!b.op)hold={k:b.k,i:b.i,t:0,n:0}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;const y=e.clientY-cv.getBoundingClientRect().top,dy=y-drag.y;if(Math.abs(dy)>9&&!(hold&&hold.n)){drag.mv=1;hold=null}if(drag.mv){const n=performance.now(),q=(n-drag.lt)/1000;if(q>.004){vy=.7*vy+.3*(drag.ly-y)/q;drag.ly=y;drag.lt=n}sy=drag.sy-dy;const mx=lim();if(sy<-topPad)sy=-topPad+(sy+topPad)*.35;if(sy>mx)sy=mx+(sy-mx)*.35}});
const up=e=>{if(!drag||e.pointerId!=drag.id)return;const g=drag;drag=null;const h=hold;hold=null;if(g.mv){if(performance.now()-g.lt>90)vy=0;return}if(e.type=='pointercancel')return;
  if(g.b){if(g.b.k){if(!(h&&h.n))doBuy(g.b.k,g.b.i,g.x,g.y,g.b.op)}else if(g.b.a=='mouse')catchMouse(g.x,g.y);else if(g.b.a=='next')goMine(1);else{meow(.9,Math.random()*3|0);purr();say.set('h',tm+1);heart(g.x,g.y-40)}return}
  const j=Math.floor((g.y+sy-BASE)/FH),i=m*FL+j;if(g.y+sy>BASE&&j<FL&&S.fl[i])doPet(i,j,g.x,g.y)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();sy=Math.max(-topPad,Math.min(lim(),sy+e.deltaY));vy=0},{passive:false});
cv.addEventListener('keydown',e=>{if(e.key=='ArrowDown')vy=700;if(e.key=='ArrowUp')vy=-700;if(e.key==' '){e.preventDefault();if(fight)hitBoss(W/2,H*.45);else{const n=nOpen();if(n)doPet(m*FL+n-1,n-1,W/2,Math.min(H-60,fy(n-1)+80))}}});
function doBuy(k,i,x,y,op){const c=op?buy(k,i,1):buy(k,i,Math.min(buyN(k,i),mul==1||mul==2?maxN(k,i)<buyN(k,i)?0:1e9:1e9));if(c){buyS();spark(x,y,'#7ff5e0',8);if(!op)pop(x,y-24,'+'+c,'#aef7e6');if(op){meow(1.1,0);save()}if(S.tip<2)tips()}else{tone(180,.12,'square',.04,120);pop(x,y-20,'Málo mincí','#ffb3c0',15)}return c}
function doPet(i,j,x,y){const l=S.fl[i],n=1+(l>=25)+(l>=100);let best=0,d=1e9;for(let q=0;q<n;q++){const a=wk[i+'.'+q];if(a&&Math.abs(a.x-x)<d)d=Math.abs(a.x-x),best=q}
  const was=S.pet[i]>S.t,g=pet(i),a=wk[i+'.'+best]||{x,y};pop(x,y-20,'+'+fmt(g),'#ffe27a',18);if(!was||Math.random()<.35){meow(.8+((i*5+best*7)%10)*.075,Math.random()*4|0);say.set(i+'.'+best,tm+.8)}else tone(700+Math.random()*300,.05,'triangle',.05);if(!was){purr();heart(a.x,a.y-50)}spark(x,y,PAL[m].o[1],4,80);if(S.tip<2)tips()}
function catchMouse(x,y){if(!mou)return;mou=null;const r=mouse();fan();meow(1.3,1);spark(x,y,'#ffd23f',40,260);pop(x,y-26,r.gem?'+'+r.gem+' rybičiek':'+'+fmt(r.coin),r.gem?'#ff9cc6':'#ffe27a',25)}
function goMine(d){const n=Math.max(0,Math.min(5,m+d));if(n==m||n>0&&!open(n)&&!S.fl[n*FL-1])return;m=n;sy=-topPad;vy=0;mou=null;ps=[];wk={};resetWay();tone(500,.12,'triangle',.06,760)}
function tips(){if(S.tip==0&&S.st.pets>=1){S.tip=1;toast('Výborne! Teraz ťukni na <b>Kopať</b> a vylepši poschodie')}else if(S.tip==1&&S.fl[0]>3){S.tip=2;toast('Keď výťah alebo sklad nestíha, vylepši ho hore na povrchu')}}

/* ---------- panely ---------- */
const TT={hero:'Postava',cats:'Mačky',boss:'Boj a výpravy',task:'Úlohy',set:'Nastavenia'};
function setTab(t){tab=tab==t?'mine':t;$('sheet').hidden=tab=='mine';if(tab!='mine'){$('sh').textContent=TT[tab];$('body').innerHTML='';lastH='';$('sheet').style.animation='none';$('sheet').offsetWidth;$('sheet').style.animation='';render();$('body').scrollTop=0}document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab==tab))}
const btn=(a,h,dis,c='')=>`<button class="btn ${c}" data-a="${a}" ${dis?'disabled':''}>${h}</button>`;
const QC=['#a9b8cf','#3b9be0','#8b4fe0','#f0a01e'],pct=x=>Math.round(x*100)+' %';
const left=s=>{s=Math.max(0,Math.ceil(s));return s>=3600?Math.floor(s/3600)+' h'+(s%3600>59?' '+Math.floor(s%3600/60)+' min':''):s>=60?Math.floor(s/60)+' min'+(s%60?' '+s%60+' s':''):s+' s'};
const P={
 hero(){const p=points(),n=count(),r=LIFEREQ[S.life];return`<div class="hero"><img alt="" src="${portrait(-1,260,S.lvl,S.coat)}"><div><h1>${esc(S.name)}</h1><p>${TITLES[tier(S.lvl)]}</p><b>Level ${S.lvl} z ${MAXL}</b><div class="bar"><i style="width:${S.lvl>=MAXL?100:S.xp/need(S.lvl)*100}%"></i></div><small class="sm" style="color:#55330f">${S.lvl>=MAXL?'Najvyšší level':Math.floor(S.xp)+' / '+need(S.lvl)+' skúseností'}</small></div></div>
 <p style="margin-top:10px">Každý level zvýši zárobok o 3 % a silu v boji. Skúsenosti dávajú vylepšenia, úlohy, bossovia aj hladkanie.${S.lvl<MAXL-9?` Nová výstroj príde na leveli ${tier(S.lvl)*10+11}.`:''}</p>
 <h3>Schopnosti${p?`, voľné body: ${p}`:''}</h3>${TAL.map((t,i)=>`<div class="row"><div><b>${t[0]}</b><small>${t[1]}</small></div><b>${S.tal[i]}/${t[2]}</b>${btn('tal:'+i,'+',p<1||S.tal[i]>=t[2],'t')}</div>`).join('')}${btn('resetTal','Prerozdeliť body za 100 '+ico('gem'),S.gem<100||p==S.lvl-1,'g')}
 <h3>Deväť životov</h3><div class="lives">${Array.from({length:9},(_,i)=>`<svg class="${i<=S.life?'on':''}"><use href="#i-hero"/></svg>`).join('')}</div>
 ${S.life<8?`<p>Nový život začne bane odznova, ale natrvalo zarábaš 4× viac. Level, schopnosti, mačky aj rybičky ti zostanú. Treba mať otvorených ${r} poschodí (máš ${n}).</p>${btn('life','Začať '+(S.life+2)+'. život',!canLife(),'big')}`:`<p>Si v deviatom živote a zarábaš ${fmt(lifeM())}× viac. Zostáva otvoriť všetkých ${NF} poschodí (máš ${n}) a dosiahnuť level ${MAXL}.</p>`}`},
 cats(){const own=Object.keys(S.cats).length;return`<div class="crate"><canvas id="cr" width="156" height="140" style="width:78px;height:70px"></canvas><div style="flex:1"><b style="font-size:18px">Mačacia debnička</b><p>Epická alebo lepšia najneskôr o ${12-S.pity}</p>${btn('crate','Otvoriť za '+CRATE+ico('gem'),S.gem<CRATE)}</div></div>
 <h3>Vedúce baní</h3><p>Vedúca násobí zárobok bane a spúšťa turbo mňau.</p><div class="lead">${MINES.map((n,i)=>{const id=S.lead[i];return`<button data-a="pick:${i}" ${open(i)?'':'disabled'}>${id>=0?`<img alt="" src="${portrait(id)}">`:'<span class="e">+</span>'}${n}<small class="sm">${id>=0?'zárobok ×'+leadM(i).toFixed(1).replace('.',','):open(i)?'vyber mačku':'zamknutá'}</small></button>`}).join('')}</div>
 <h3>Zbierka ${own} z ${CATS.length}</h3><div class="cards">${CATS.map((c,i)=>{const o=S.cats[i],up=o&&o.l<10&&o.n>=cardNeed(o.l);return`<button class="cat ${o?'':'no'}" style="--q:${QC[c[1]]}" data-a="cat:${i}"><img alt="" src="${portrait(i)}">${up?'<u>↑</u>':''}${o?c[0]:'???'}<br><small>${o?'Lv '+o.l:RAR[c[1]]}</small></button>`}).join('')}</div>`},
 boss(){const n=S.stage,h=bossHp(n),est=(bossDps()+4*bossTap())*LIMIT/h;return`<div class="crate" style="background:#7a2140"><canvas id="bs" width="260" height="260" style="width:130px;height:130px"></canvas><div style="flex:1"><b style="font-size:19px">${BOSS[n%6]}</b><p style="color:#ffdbe3!important">Boss č. ${n+1}, život ${fmt(h)}<br>${est>1.15?'Toho zvládneš':est>.8?'Bude to tesné':'Zatiaľ je silnejší ako ty'}${n%5==4?'<br>Stráži mačku!':''}</p>${btn('fight','Bojovať')}</div></div>
 <p style="margin-top:10px">Tvoja sila je ${fmt(power())}. Máš ${LIMIT} sekúnd, ťukaj čo najrýchlejšie.</p><h3>Výpravy</h3><p>Pošli mačku, ktorá nevedie baňu. Výprava beží aj po zatvorení hry.</p>${EXP.map((e,k)=>{const x=S.exp[k],r=x?(x.end-Date.now())/1000:0;return`<div class="row">${x?`<img alt="" src="${portrait(x.id)}">`:''}<div><b>${e[0]}</b><small>${x?(r>0?CATS[x.id][0]+' sa vráti o '+left(r):CATS[x.id][0]+' je späť!'):left(e[1])+', približne '+e[2]+' rybičiek'}</small></div>${x?btn('col:'+k,'Vyzdvihnúť',r>0):btn('send:'+k,'Vyslať',0,'t')}</div>`}).join('')}`},
 task(){const g=S.gift==day();return`<div class="row"><div><b>Denný darček</b><small>${g?'Zajtra čaká ďalší':'Rybičky na dnes'}</small></div>${btn('gift',g?'Vyzdvihnuté':'+25'+ico('gem'),g)}</div>
 <h3>Úlohy</h3>${S.q.map((q,j)=>{const d=q.p>=q.n,r=qRew();return`<div class="row q"><div><b>${QT[q.k][0].replace('{n}',fmt(q.n))}</b><div class="bar"><i style="width:${q.p/q.n*100}%"></i></div><small>${fmt(q.p)} / ${fmt(q.n)}, odmena ${r.g} rybičiek a ${Math.round(r.x)} skúseností</small></div>${d?btn('quest:'+j,'Vziať'):btn('swap:'+j,'Vymeniť',S.reroll>S.t,'g')}</div>`}).join('')}
 <h3>Úspechy</h3><p>Každý úspech natrvalo zvýši zárobok o 2 %.</p>${ACH.map((a,j)=>{const t=achTier(a),v=achVal(a[0]);if(t>4)return`<div class="row"><div><b>${a[1]}</b><small>Všetko splnené</small></div></div>`;const n=a[3][t];return`<div class="row q"><div><b>${a[1]} ${t+1}/5</b><div class="bar"><i style="width:${Math.min(100,v/n*100)}%"></i></div><small>${fmt(Math.min(v,n))} / ${fmt(n)} ${a[2]}</small></div>${btn('ach:'+j,'+'+20*(t+1)+ico('gem'),v<n)}</div>`}).join('')}`},
 set(){return`<div class="row"><div><b>Mňaukanie a zvuky</b></div>${btn('snd',S.snd?'Zapnuté':'Vypnuté',0,S.snd?'t':'g')}</div><div class="row"><div><b>Hudba</b></div>${btn('mus',S.mus?'Zapnutá':'Vypnutá',0,S.mus?'t':'g')}</div><div class="row"><div><b>${esc(S.name)}</b><small>Meno a srsť šéfky</small></div>${btn('look','Zmeniť',0,'g')}</div>
 <h3>Uložený postup</h3><p>Hra sa ukladá sama v tomto prehliadači${cloudOk?' aj k tvojmu účtu':''}. Záložný kód ti pomôže preniesť postup inam.</p><div class="row"><div><b>Záložný kód</b></div>${btn('exp','Zobraziť',0,'g')}${btn('imp','Vložiť',0,'g')}</div>
 <h3>Štatistika</h3><div class="row"><div>Čistý čas hrania<small>Pohladkané mačky: ${fmt(S.st.pets)}<br>Vylepšenia: ${fmt(S.st.ups)}<br>Zarobené celkom: ${fmt(S.all)}</small></div><b>${hrs(S.pt)}</b></div><p style="margin-top:14px">Mňaukanie: skutočné mačky z freesound.org (tuberatanka, temawas, peridactyloptrix, philsapphire), licencia CC0, cez zbierku ESC-50.</p>${btn('wipe','Začať úplne odznova',0,'g')}`}
};
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let lastH='';
function render(){if(tab=='mine')return;const h=P[tab]();if(h!=lastH){const f=document.activeElement?.dataset?.a,y=$('body').scrollTop;lastH=h;$('body').innerHTML=h;$('body').scrollTop=y;if(f)$('body').querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true})}
  const b=$('bs');if(b){const c=b.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,260,260);c.translate(130,238);c.scale(1.05,1.05);boss(c,S.stage,tm,0)}
  const r=$('cr');if(r&&!r.dataset.d){r.dataset.d=1;const c=r.getContext('2d');c.scale(2,2);el(c,39,64,36,5,'#2a1260');rr(c,6,24,66,38,6);c.fillStyle='#c9803c';c.fill();c.strokeStyle='#5a3418';c.lineWidth=2.5;c.stroke();c.fillStyle='#a56230';c.fillRect(8,42,62,4);c.save();c.translate(39,30);c.scale(.75,.75);c.beginPath();c.rect(-40,-60,80,60);c.clip();cat(c,'calico',{t:.3});c.restore();rr(c,3,20,72,11,4);c.fillStyle='#e8a054';c.fill();c.stroke();gem(c,39,46,9,'#ff7ab0')}}
function pickCat(title,act,free){const ids=Object.keys(S.cats).filter(free).sort((a,b)=>CATS[b][1]-CATS[a][1]||S.cats[b].l-S.cats[a].l);dlg(`<h2>${title}</h2>${ids.length?`<div class="cards" style="max-height:46vh;overflow-y:auto;margin:12px 0">${ids.map(i=>`<button class="cat" style="--q:${QC[CATS[i][1]]}" data-a="${act}:${i}"><img alt="" src="${portrait(+i)}">${CATS[i][0]}<br><small>Lv ${S.cats[i].l}</small></button>`).join('')}</div>`:'<p>Všetky mačky majú prácu. Nové nájdeš v debničkách.</p>'}<button class="btn g" data-a="close">Zavrieť</button>`)}
function catDlg(i){const c=CATS[i],o=S.cats[i];if(!o)return dlg(`<h2>Neznáma mačka</h2><p>${RAR[c[1]]} mačka, ktorá pridáva bonus: ${KIND[c[2]]}. Nájdeš ju v debničke.</p><button class="btn g" data-a="close">Zavrieť</button>`);const n=cardNeed(o.l);dlg(`<img class="p" alt="" src="${portrait(i,260)}"><h2>${c[0]}</h2><p>${RAR[c[1]]}, level ${o.l}<br>Stály bonus: ${KIND[c[2]]} +${pct(catv(i))}<br>Ako vedúca: zárobok bane ×${(LEADM[c[1]]*(1+.1*(o.l-1))).toFixed(1).replace('.',',')}, turbo ×${TURBO[c[1]]}</p>${o.l<10?`<p>Karty: ${o.n} / ${n}</p>${btn('cup:'+i,'Vylepšiť za '+cardGem(i)+ico('gem'),o.n<n||S.gem<cardGem(i))}`:'<p>Najvyšší level karty</p>'}<button class="btn g" data-a="close">Zavrieť</button>`);meow(.75+i%10*.08,i%4)}
let lk={};function look(first){lk={n:S.name,c:S.coat,first};const cs=['ginger','grey','calico','tux','siam','black','cow','white'];dlg(`<h2>${first?'Vitaj v Mňau Bani':'Šéfka bane'}</h2><p>${first?'Vyber si mačku, ktorá povedie baňu a bude s tebou rásť až na level 120.':'Zmeň meno alebo srsť.'}</p><div class="coats">${cs.map(c=>`<button data-a="coat:${c}" class="${c==S.coat?'on':''}" aria-label="Srsť ${c}"><img alt="" src="${portrait(-1,132,1,c)}"></button>`).join('')}</div><label for="nm" class="sm">Meno mačky</label><input id="nm" maxlength="14" autocomplete="off" value="${esc(S.name)}"><button class="btn" data-a="lookOk">${first?'Začať kopať':'Uložiť'}</button>`)}
let pm=0;
const A={
 close,mine:d=>goMine(+d),mul(){mul=(mul+1)%4;tone(600+mul*90,.06,'triangle',.06)},
 turbo(){if(turbo(m)){const p=.75+(S.lead[m]%10)*.08;meow(p,2,.7);setTimeout(()=>meow(p*1.2,0),260);setTimeout(()=>meow(p*.9,3),520);toast('Turbo mňau! Zárobok bane ×'+TURBO[CATS[S.lead[m]][1]]);for(let i=0;i<8;i++)for(let n=0;n<3;n++)say.set(m*FL+i+'.'+n,tm+1.2)}else if(S.lead[m]<0){setTab('cats');toast('Najprv vyber vedúcu tejto bane')}},
 tal(i){if(points()>0&&S.tal[i]<TAL[i][2]){S.tal[i]++;buyS()}},resetTal(){if(S.gem>=100){S.gem-=100;S.tal=TAL.map(()=>0);buyS()}},
 life(){dlg(`<h2>Začať ${S.life+2}. život?</h2><p>Mince, poschodia, výťahy a sklady sa vynulujú. Zárobok bude natrvalo 4× vyšší a dostaneš 60 rybičiek.</p>${btn('lifeOk','Áno, nový život')}<button class="btn g" data-a="close">Ešte nie</button>`)},
 lifeOk(){if(rebirth()){m=0;box.fill(0);heap.fill(0);resetWay();sy=-topPad;wk={};setTab('mine');save();push();close();fan();meow(1,2);toast(`${S.life+1}. život sa začína!`)}},
 crate(){const r=crate();if(!r)return;save();const c=CATS[r.id];tone(140,.3,'sawtooth',.06,320);setTimeout(()=>{fan();meow(.75+r.id%10*.08,c[1]>1?2:0,.6)},180);dlg(`<img class="p" alt="" src="${portrait(r.id,260)}"><h2>${c[0]}</h2><p>${RAR[c[1]]} mačka. ${r.isNew?'Je v zbierke prvýkrát!':'Máš ju už, získavaš kartu na vylepšenie.'}<br>Bonus: ${KIND[c[2]]}</p>${btn('crate','Otvoriť ďalšiu za '+CRATE+ico('gem'),S.gem<CRATE)}<button class="btn g" data-a="close">Zavrieť</button>`)},
 cat:i=>catDlg(+i),cup(i){if(cardUp(+i)){fan();catDlg(+i)}},
 pick(i){pm=+i;pickCat('Kto povedie: '+MINES[i],'lead',id=>!busy(+id))},lead(id){if(setLead(pm,+id)){meow(.75+id%10*.08);close();toast(CATS[id][0]+' vedie: '+MINES[pm])}},
 fight(){$('dlg').hidden=true;dq.length=0;startFight()},flee(){if(fight&&!fight.end)endFight(0)},
 send(k){pm=+k;pickCat(EXP[k][0],'go',id=>!busy(+id)&&!S.lead.includes(+id))},go(id){if(send(pm,+id)){meow(1);close();toast(CATS[id][0]+' vyrazila na výpravu')}},
 col(k){const r=collect(+k);if(r){fan();meow(1.1);toast(`+${r.g} rybičiek, +${fmt(r.c)} mincí`)}},
 gift(){if(S.gift!=day()){S.gift=day();S.gem+=25;fan();toast('+25 rybičiek')}},quest(j){const r=claimQ(+j);if(r){coinS();toast(`+${r.g} rybičiek, +${Math.round(r.x)} skúseností`)}},swap(j){if(S.reroll<=S.t){S.q.splice(+j,1);fillQ();S.reroll=S.t+45}},ach(j){const g=claimA(+j);if(g){fan();toast('+'+g+' rybičiek')}},
 snd(){S.snd=S.snd?0:1;wake();setTimeout(()=>meow(1),60)},mus(){S.mus=S.mus?0:1},look:()=>look(0),
 coat(c){lk.c=c;document.querySelectorAll('.coats button').forEach(b=>b.classList.toggle('on',b.dataset.a=='coat:'+c));lastMeow=0;meow({ginger:1,grey:.85,calico:1.2,tux:.75,siam:1.35,black:.7,cow:.9,white:1.1}[c]||1)},
 lookOk(){S.name=($('nm').value.trim()||'Micka').slice(0,14);S.coat=lk.c;S.ready=1;save();close();if(lk.first){meow(1,2);S.tip=0;setTimeout(()=>toast('Ťukni na mačku v bani a pohladkaj ju'),500);sy=-20}},
 exp(){save();const t=enc();dlg(`<h2>Záložný kód</h2><p>Skopíruj si ho a odlož.</p><textarea id="cd" readonly>${t}</textarea>${btn('copy','Kopírovať')}<button class="btn g" data-a="close">Zavrieť</button>`)},async copy(){try{await navigator.clipboard.writeText($('cd').value);toast('Skopírované')}catch{$('cd').focus();$('cd').select();toast('Kód je označený, skopíruj ho ručne')}},
 imp(){dlg(`<h2>Vložiť kód</h2><p>Nahradí súčasný postup.</p><textarea id="cd"></textarea>${btn('impOk','Načítať')}<button class="btn g" data-a="close">Zavrieť</button>`)},impOk(){let o=null;try{o=clean(JSON.parse(decodeURIComponent(escape(atob($('cd').value.trim())))))}catch{}if(!o)return toast('Tento kód sa nedá prečítať');use(o);close();toast('Postup načítaný')},
 wipe(){dlg(`<h2>Naozaj odznova?</h2><p>Stratíš level ${S.lvl}, všetky mačky aj bane. Nedá sa to vrátiť.</p>${btn('wipeOk','Vymazať postup')}<button class="btn g" data-a="close">Nechať</button>`)},wipeOk(){const f=fresh();use(f);setTab('mine');$('dlg').hidden=true;look(1);push()},
 useCloud(){if(cloud){const l=cloud.last;use(cloud);S.last=l;cloud=null}cloudOk=1;close();away()},keepLocal(){cloudOk=1;cloud=null;close();push()}
};
function use(o){S=o;box.fill(0);heap.fill(0);resetWay();fillQ();m=0;sy=-topPad;wk={};disp=S.coin;save()}
$('app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;wake();if(b.dataset.tab){tone(520,.06,'triangle',.05);setTab(b.dataset.tab)}else if(b.dataset.a){const[a,...v]=b.dataset.a.split(':');A[a]?.(v.join(':'))}render();hud()});
addEventListener('keydown',e=>{if(e.key=='Escape'){if(!$('dlg').hidden&&S.ready&&!cloud)close();else if(sheetOn())setTab('mine')}});
function hud(){
  $('cn').textContent=fmt(S.coin);$('rate').textContent='+'+fmt(income())+'/s';$('gm').textContent=fmt(S.gem);$('lvl').textContent=S.lvl;$('xb').style.width=(S.lvl>=MAXL?100:S.xp/need(S.lvl)*100)+'%';
  const pu=`url(${portrait(-1,132,S.lvl,S.coat)})`;if(hud.p!=pu)$('me').style.backgroundImage=hud.p=pu;
  $('mn').textContent=MINES[m];$('mi').textContent=open(m)?`${nOpen()} z 8, +${fmt(mineRate(m))}/s`:'zamknutá';$('mp').disabled=!m;$('mx').disabled=m>4||!S.fl[(m+1)*FL-1];
  const id=S.lead[m],on=S.turbo[m]>S.t,cd=S.cd[m]-S.t,b=$('tb');const lu=id>=0?`url(${portrait(id)})`:'none';if(hud.l!=lu)b.style.backgroundImage=hud.l=lu;b.className=on?'on':cd>0?'cool':'';$('tt').textContent=id<0?'Vedúca':on?left(S.turbo[m]-S.t):cd>0?left(cd).replace(/ min (\d+) s/,(_,x)=>':'+x.padStart(2,'0')):'Turbo';
  $('mul').textContent='Kúp '+MUL[mul];
  const dot={hero:points()>0||canLife(),cats:S.gem>=CRATE||Object.keys(S.cats).some(i=>S.cats[i].l<10&&S.cats[i].n>=cardNeed(S.cats[i].l)&&S.gem>=cardGem(i)),boss:S.exp.some(e=>e&&Date.now()>e.end)||bossDps()*LIMIT>bossHp(S.stage),task:S.gift!=day()||S.q.some(q=>q.p>=q.n)||ACH.some(a=>{const t=achTier(a);return t<5&&achVal(a[0])>=a[3][t]})};
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('dot',!!dot[b.dataset.tab]));
}
function away(){const s=(Date.now()-S.last)/1000;S.last=Date.now();const c=offline(s);if(c>0&&s>120)later(()=>dlg(`<img class="p" alt="" src="${portrait(-1,260,S.lvl,S.coat)}"><h2>Mačky nezaháľali</h2><p>Za ${left(Math.min(s,offCap()))} zarobili <b>${fmt(c)}</b> mincí (${pct(offEff())} bežného zárobku, najviac ${left(offCap())}).</p><button class="btn" data-a="close">Super</button>`))}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();push()}else if(S.ready){away();last=performance.now()}});addEventListener('pagehide',save);
function size(){const r=$('stage').getBoundingClientRect();if(!r.width)return;W=Math.round(r.width);H=Math.round(r.height);D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;clearArt()}
let last=0,ut=0,st=0,ct=0,amb=6;
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.1,Math.max(0,(now-last)/1000||0));last=now;tm+=dt;if(S.ready)tick(dt);
  if(hold){hold.t+=dt;const w=hold.n?Math.max(.05,.16-hold.n*.008):.38;if(hold.t>w){hold.t=0;const q=buyN(hold.k,hold.i),x=drag?.x||0,y=drag?.y||0;if(maxN(hold.k,hold.i)>=q&&doBuy(hold.k,hold.i,x,y))hold.n++;else{hold.n=hold.n||0;hold.t=-9}}}
  if(S.ready&&!fight&&!mou&&S.t>nextM){nextM=S.t+mouseGap();const n=nOpen(),j=Math.floor((sy+H*.6-BASE)/FH),d=Math.random()<.5?1:-1;if(n)mou={x:d>0?-30:W+30,d,f:Math.max(-1,Math.min(n-1,j))},tone(1900,.09,'sine',.05,2500),tone(2100,.09,'sine',.05,2600,.13)}
  if((amb-=dt)<0){amb=7+Math.random()*9;if(!sheetOn()&&!fight&&S.ready&&nOpen()){const j=Math.max(0,Math.min(nOpen()-1,Math.floor((sy+H/2-BASE)/FH)));meow(.8+Math.random()*.6,Math.random()*4|0,.16);say.set(m*FL+j+'.0',tm+.8)}}
  if(fight)drawFight(dt);else scene(dt);fx2(dt);
  if((ut+=dt)>.2){ut=0;hud();if(sheetOn()&&(st+=1)%5==0&&!busyUI)render()}
  if((ct+=dt)>10){ct=0;save();if(++frame.n%6==0)push()}
}
frame.n=0;$('body').addEventListener('pointerdown',()=>busyUI=1);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>busyUI=0,60));
function boot(h){
  let o=null;try{const a=localStorage.getItem(KEY);if(a)o=clean(JSON.parse(a))}catch{}if(h?.v){const q=clean(h);if(q&&(!o||q.pt>o.pt))o=q}
  if(o)S=o;fillQ();nextM=S.t+30;size();new ResizeObserver(size).observe($('stage'));sy=-topPad;hud();if(S.ready)away();else look(1);
  requestAnimationFrame(frame);document.fonts?.ready.then(clearArt);if(window.claude?.use)link();
}
const hot=window.claude?.hot;hot?.snapshot?.(()=>JSON.parse(JSON.stringify(S)));hot?.ready?hot.ready(boot):boot(hot?.data);
}
