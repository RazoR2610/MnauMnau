// Mňau Baňa: pravidlá a ekonomika. Žiadne kreslenie, dá sa spustiť aj v Node.
const MINES=['Uhoľná jama','Medená štôlňa','Smaragdový les','Ľadová jaskyňa','Lávová priepasť','Mesačný kráter'];
const ORES=['uhlie','meď','smaragdy','ľadové kryštály','ohnivé opály','mesačný prach'];
const FL=8,NF=48,MAXL=120,LIFEREQ=[12,18,23,27,31,35,38,42];
const RAR=['Bežná','Vzácna','Epická','Legendárna'],RW=[68,24,7,1],RB=[.05,.1,.2,.4],LEADM=[1.5,2,3,5],TURBO=[2,3,4,6];
const KIND={inc:'zárobok',lift:'výťah',dep:'sklad',tap:'hladkanie',boss:'sila v boji',xp:'skúsenosti'};
// [meno, vzácnosť, druh bonusu, srsť, doplnok]
const CATS=[['Uhlík',0,'inc','black',''],['Škorica',0,'lift','ginger','scarf'],['Fúzik',0,'tap','grey',''],['Mliečko',0,'dep','white','bell'],['Pásik',0,'boss','tabby',''],['Karamelka',0,'xp','cream','bow'],['Flekáč',0,'inc','cow',''],['Popolka',0,'lift','grey','bow'],['Hrdzo',0,'dep','ginger','bell'],['Bodka',0,'tap','calico',''],
['Micka Blesk',1,'lift','calico','goggles'],['Pirát Labka',1,'boss','black','patch'],['Profesor Mňau',1,'xp','tux','glasses'],['Sirôtka',1,'inc','siam','scarf'],['Kuchár Rybička',1,'dep','white','chef'],['Tigrík',1,'tap','tabby','bow'],['Vločka',1,'inc','blue','scarf'],
['Rytier Pazúrik',2,'boss','grey','knight'],['Čarodejka Luna',2,'xp','blue','wizard'],['Ninja Tieň',2,'tap','black','ninja'],['Kapitán Kompas',2,'lift','ginger','captain'],['Lady Perla',2,'dep','siam','crown'],
['Kráľ Mňaukoš',3,'inc','gold','crown'],['Hviezdna Mica',3,'inc','galaxy','halo']];
const TAL=[['Ostré pazúry','Odmena za hladkanie +25 %',20],['Pracovité labky','Zárobok všetkých baní +6 %',25],['Namazaný výťah','Kapacita výťahov +12 %',15],['Obchodnícky duch','Kapacita skladov +12 %',15],['Mačací spánok','Zárobok počas neprítomnosti +5 %, o 30 minút dlhšie',10],['Čuch na myši','Zlatá myš chodí o 6 % častejšie a dá o 20 % viac',10],['Vyjednávačka','Vylepšenia lacnejšie o 1,5 %',12],['Bojové umenie','Sila v boji +15 %',20],['Bystrá hlava','Skúsenosti +3 %',10],['Turbo mňau','Turbo trvá o 2 sekundy dlhšie',10]];
const TITLES=['Mačiatko s krompáčom','Pomocníčka v bani','Kopáčka','Skúsená kopáčka','Predáčka','Majsterka štôlne','Strážkyňa rudy','Banská inžinierka','Kapitánka hlbín','Pani podzemia','Banská hrdinka','Mačacia legenda'];
const EXP=[['Potulky po povale',600,6,300],['Rybačka pri jazere',3600,22,1200],['Cesta na koniec sveta',14400,55,3600]];
const ACH=[['pets','Hladkaná mačka','pohladkaní',[25,250,1000,4000,12000]],['ups','Vylepšovateľka','vylepšení',[50,500,2500,8000,20000]],['mice','Lovkyňa myší','zlatých myší',[3,20,80,200,500]],['boss','Postrach hlbín','bossov',[3,10,20,32,45]],['quests','Usilovná labka','úloh',[5,40,150,400,900]],['turbo','Hlasné mňau','spustení',[3,30,120,350,800]],['coll','Zberateľka','mačiek',[4,8,14,20,24]],['lvl','Hore po rebríku','levelov',[10,30,60,90,120]]];
const EXPN=EXP.length;

function fresh(){return{v:1,name:'Micka',coat:'ginger',ready:0,coin:12,run:0,all:0,gem:60,lvl:1,xp:0,tal:TAL.map(()=>0),life:0,fl:Array.from({length:NF},(_,i)=>i?0:1),lift:Array(6).fill(1),dep:Array(6).fill(1),cats:{0:{n:0,l:1}},lead:[0,-1,-1,-1,-1,-1],turbo:Array(6).fill(0),cd:Array(6).fill(0),pet:Array(NF).fill(0),stage:0,exp:[null,null,null],q:[],qs:0,reroll:0,st:{pets:0,ups:0,mice:0,boss:0,quests:0,turbo:0,crates:0},ach:{},pt:0,t:0,last:Date.now(),gift:'',pity:0,mus:1,snd:1,tip:0,won:0}}
let S=fresh();
const pick=a=>a[Math.random()*a.length|0];
const ms=l=>l<10?0:l<25?1:l<50?2:l<75?3:l<100?4:3+Math.floor(l/50);
const nextMs=l=>[10,25,50,75,100].find(x=>x>l)||(Math.floor(l/50)+1)*50;
const Y=i=>.7*Math.pow(6,i),C=i=>8*Math.pow(10.2,i);
const catv=(id)=>{const c=S.cats[id];return c?RB[CATS[id][1]]*(1+.5*(c.l-1)):0};
const kind=k=>{let s=1;for(const id in S.cats)if(CATS[id][2]==k)s+=catv(id);return s};
const lifeM=()=>Math.pow(4,S.life);
const gmult=()=>Math.pow(1.03,S.lvl-1)*lifeM()*(1+.06*S.tal[1])*kind('inc')*(1+.02*Object.keys(S.ach).length);
const leadM=m=>{const id=S.lead[m];return id<0||!S.cats[id]?1:LEADM[CATS[id][1]]*(1+.1*(S.cats[id].l-1))};
const turboM=m=>S.turbo[m]>S.t&&S.lead[m]>=0?TURBO[CATS[S.lead[m]][1]]:1;
const mmult=m=>gmult()*leadM(m)*turboM(m);
const base=(i,l=S.fl[i])=>l?Y(i)*l*Math.pow(2,ms(l)):0;
const floorRate=(i,g=mmult(i/FL|0))=>base(i)*g*(S.pet[i]>S.t?2:1);
// výťah a sklad: kapacita rastie spolu s násobkami baní, aby neboli po oživení na príťaž
const cap=(m,k,l)=>Y(m*FL)*9*Math.pow(1.24,l-1)*gmult()*leadM(m)*Math.max(1,turboM(m))*(1+.12*S.tal[k?3:2])*kind(k?'dep':'lift');
const liftCap=m=>cap(m,0,S.lift[m]),depCap=m=>cap(m,1,S.dep[m]);
const prod=m=>{let s=0,g=mmult(m);for(let i=m*FL;i<m*FL+FL;i++)s+=floorRate(i,g);return s};
const open=m=>S.fl[m*FL]>0;
const mineRate=m=>open(m)?Math.min(prod(m),liftCap(m),depCap(m)):0;
const income=()=>{let s=0;for(let m=0;m<6;m++)s+=mineRate(m);return s};
const disc=()=>1-.015*S.tal[6];
const openCost=i=>C(i)*(i?1:0)*disc();
// kind: 'f' poschodie, 'l' výťah, 'd' sklad
const lvOf=(k,i)=>k=='f'?S.fl[i]:k=='l'?S.lift[i]:S.dep[i];
const gr=k=>k=='f'?1.1:1.285;
const unit=(k,i,l)=>(k=='f'?C(i)*.6*Math.pow(1.1,l-1):C(i*FL)*(k=='l'?1.4:1.1)*Math.pow(1.285,l-1))*disc();
const costN=(k,i,n,l=lvOf(k,i))=>unit(k,i,l)*(Math.pow(gr(k),n)-1)/(gr(k)-1);
const maxN=(k,i)=>Math.max(0,Math.floor(Math.log(S.coin*(gr(k)-1)/unit(k,i,lvOf(k,i))+1)/Math.log(gr(k))+1e-9));
const need=l=>Math.round(29*Math.pow(l,1.32)+20);
let onEv=()=>{};
function addXp(x){
  if(S.lvl>=MAXL)return;S.xp+=x*(1+.03*S.tal[8])*kind('xp');
  while(S.lvl<MAXL&&S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;S.gem+=8+(S.lvl%10?0:40);onEv('lvl',S.lvl)}
  if(S.lvl>=MAXL)S.xp=0;
}
const points=()=>S.lvl-1-S.tal.reduce((a,b)=>a+b,0);
const count=()=>S.fl.filter(x=>x).length;
function earn(x){S.coin+=x;S.run+=x;S.all+=x;prog('earn',x)}
function buy(k,i,n){
  if(k=='f'&&!S.fl[i]){const c=openCost(i);if(S.coin<c||(i&&!S.fl[i-1]))return 0;S.coin-=c;S.fl[i]=1;addXp(12+i*2.5);prog('open',1);prog('ups',1);onEv('open',i);return 1}
  n=Math.min(n,maxN(k,i));if(n<1)return 0;const l=lvOf(k,i);S.coin=Math.max(0,S.coin-costN(k,i,n));
  if(k=='f'){S.fl[i]+=n;const d=ms(l+n)-ms(l);if(d){addXp(d*(6+i*.8));onEv('ms',i)}}else if(k=='l')S.lift[i]+=n;else S.dep[i]+=n;
  addXp(n*(1+(k=='f'?i:i*FL)*.06));S.st.ups+=n;prog('ups',n);return n;
}
function pet(i){
  if(!S.fl[i])return 0;const was=S.pet[i]>S.t,g=Math.max(.6*lifeM(),Math.min(floorRate(i),income())*.35)*(1+.25*S.tal[0])*kind('tap');
  if(!was){S.pet[i]=S.t+12;S.st.pets++;prog('pets',1);addXp(.8)}
  earn(g);return g;
}
function turbo(m){if(S.lead[m]<0||S.cd[m]>S.t||!open(m))return 0;S.turbo[m]=S.t+30+2*S.tal[9];S.cd[m]=S.t+210;S.st.turbo++;prog('turbo',1);addXp(6);return 1}
const mouseGap=()=>(75+Math.random()*60)*(1-.06*S.tal[5]);
function mouse(){S.st.mice++;prog('mice',1);addXp(8);if(Math.random()<.3){const g=4+(Math.random()*5|0);S.gem+=g;return{gem:g}}const c=Math.max(20*lifeM(),income()*60)*(1+.2*S.tal[5]);earn(c);return{coin:c}}
// debničky
const CRATE=80;
function crate(free){
  if(!free){if(S.gem<CRATE)return null;S.gem-=CRATE}
  S.st.crates++;prog('crate',1);S.pity++;let r=Math.random()*100,q=0;while(r>=RW[q]){r-=RW[q];q++}
  if(S.pity>=12&&q<2)q=2;if(q>=2)S.pity=0;
  const pool=CATS.map((_,i)=>i).filter(i=>CATS[i][1]==q),id=pick(pool),isNew=!S.cats[id];
  if(isNew)S.cats[id]={n:0,l:1};else S.cats[id].n++;return{id,isNew};
}
const cardNeed=l=>[0,1,2,3,4,6,8,10,13,16][l]||0,cardGem=(id)=>15*(CATS[id][1]+1)*S.cats[id].l;
function cardUp(id){const c=S.cats[id];if(!c||c.l>=10||c.n<cardNeed(c.l)||S.gem<cardGem(id))return 0;S.gem-=cardGem(id);c.n-=cardNeed(c.l);c.l++;addXp(10);return 1}
const busy=id=>S.exp.some(e=>e&&e.id==id);
function setLead(m,id){if(busy(id))return 0;for(let j=0;j<6;j++)if(S.lead[j]==id)S.lead[j]=-1;S.lead[m]=id;return 1}
// boss
const bossHp=n=>70*Math.pow(1.3,n);
const power=()=>(10+2*S.lvl)*Math.pow(1.015,S.lvl)*(1+.15*S.tal[7])*kind('boss');
const bossTap=()=>power()*.35,bossDps=()=>power()*(.6+.12*Object.keys(S.cats).length);
function bossWin(){const n=S.stage++;S.st.boss++;prog('boss',1);const g=12+Math.floor(n/2);S.gem+=g;const x=30+n*7;addXp(x);const c=Math.max(50*lifeM(),income()*120);earn(c);let cr=null;if(S.stage%5==0)cr=crate(1);return{g,x,c,cr}}
// výpravy
function send(k,id){if(S.exp[k]||busy(id)||S.lead.includes(id))return 0;S.exp[k]={id:+id,end:Date.now()+EXP[k][1]*1e3};return 1}
function collect(k){const e=S.exp[k];if(!e||Date.now()<e.end)return null;S.exp[k]=null;const r=CATS[e.id][1],g=Math.round(EXP[k][2]*(1+r*.25)),c=income()*EXP[k][3];S.gem+=g;earn(c);const x=[10,45,120][k];addXp(x);return{g,c,x}}
// úlohy
const QT={ups:['Kúp vylepšenia ({n}×)',()=>25+Math.min(75,S.lvl)],pets:['Hladkaj mačky pri práci ({n}×)',()=>10],earn:['Zarob mince: {n}',()=>Math.max(80,income()*150)],boss:['Poraz bossa',()=>1],mice:['Chyť zlatú myš ({n}×)',()=>2],turbo:['Spusti turbo mňau ({n}×)',()=>2],open:['Otvor nové poschodie',()=>1],crate:['Otvor debničku',()=>1]};
function newQ(){const has=S.q.map(q=>q.k),ks=Object.keys(QT).filter(k=>!has.includes(k)&&!(k=='open'&&count()>=NF)&&!(k=='boss'&&power()*50<bossHp(S.stage)));const k=S.qs<3?['ups','pets','earn'][S.qs]:pick(ks);S.qs++;return{k,n:S.qs<4&&k=='ups'?10:S.qs<4&&k=='pets'?3:QT[k][1](),p:0}}
function fillQ(){while(S.q.length<3)S.q.push(newQ())}
function prog(k,n){for(const q of S.q)if(q.k==k&&q.p<q.n){q.p=Math.min(q.n,q.p+n);if(q.p>=q.n)onEv('quest',q)}}
const qRew=()=>({g:7,x:16+S.lvl*1.6});
function claimQ(j){const q=S.q[j];if(!q||q.p<q.n)return 0;const r=qRew();S.gem+=r.g;S.st.quests++;S.q.splice(j,1);fillQ();addXp(r.x);return r}
const achVal=k=>k=='coll'?Object.keys(S.cats).length:k=='lvl'?S.lvl:S.st[k];
const achTier=a=>{let t=0;while(t<5&&S.ach[a[0]+t])t++;return t};
function claimA(j){const a=ACH[j],t=achTier(a);if(t>4||achVal(a[0])<a[3][t])return 0;S.ach[a[0]+t]=1;const g=20*(t+1);S.gem+=g;addXp(20*(t+1));return g}
// deväť životov
const canLife=()=>S.life<8&&count()>=LIFEREQ[S.life];
function rebirth(){if(!canLife())return 0;S.life++;const f=fresh();for(const k of['coin','run','fl','lift','dep','turbo','cd','pet'])S[k]=f[k];S.coin=12*lifeM();S.gem+=60;S.q=[];fillQ();addXp(80+S.life*50);return 1}
const offEff=()=>.4+.05*S.tal[4],offCap=()=>7200+1800*S.tal[4];
function offline(sec){const t=Math.min(sec,offCap());if(t<60)return 0;let r=0;const tt=S.t;S.t+=1e7;r=income();S.t=tt;const c=r*t*offEff();S.coin+=c;S.run+=c;S.all+=c;return c}
function tick(dt){S.t+=dt;S.pt+=dt;const x=income()*dt;S.coin+=x;S.run+=x;S.all+=x;prog('earn',x)}
const SUF=['','tis.','mil.','mld.','bil.'];
function fmt(x){
  if(!isFinite(x))return'∞';if(x<1000)return x<10&&x%1>.05?x.toFixed(1).replace('.',','):String(Math.floor(x+1e-6));
  let e=Math.floor(Math.log10(x)/3+1e-9);let v=x/Math.pow(1000,e);if(v>=999.5){v/=1000;e++}
  const s=e<5?SUF[e]:String.fromCharCode(97+((e-5)/26|0))+String.fromCharCode(97+(e-5)%26);
  return(v<10?v.toFixed(2):v<100?v.toFixed(1):v.toFixed(0)).replace('.',',')+' '+s;
}
if(typeof module!='undefined')module.exports={fmt};
