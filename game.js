{
const $=s=>document.querySelector(s);
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sm01=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const fmt=t=>t==null?'—':(t>=60?Math.floor(t/60)+':'+(t%60).toFixed(3).padStart(6,'0'):t.toFixed(3));
let E=null,DB={};try{DB=JSON.parse(localStorage.getItem('apex30v2')||'{}')||{}}catch(e){}
DB.bests=DB.bests||{};DB.opt=DB.opt||{};
const save=()=>{try{localStorage.setItem('apex30v2',JSON.stringify(DB))}catch(e){}};

/* ---------------- constants ---------------- */
const MU0=1.85,G=9.81,DF=0.0005,CD=0.00105,PWR=1000,WB=3.6,HW=7,KERB=1.5,DS=3,PDT=1/120;
const TIRES=[
 {id:'S',name:'Soft',col:'#e8262b',grip:[1,.82,.62,.46,.34],opt:95,win:12,heat:1.15,rate:1.35,start:85,slick:1,vA:30,life:170,desc:'Most grip. Overheats on a hot track.'},
 {id:'M',name:'Medium',col:'#f3c300',grip:[.982,.8,.6,.45,.33],opt:100,win:14,heat:1,rate:1,start:90,slick:1,vA:30,life:265,desc:'Balanced. Likes a warm track.'},
 {id:'H',name:'Hard',col:'#eeeeee',grip:[.965,.78,.58,.43,.32],opt:105,win:16,heat:.93,rate:.75,start:95,slick:1,vA:30,life:370,desc:'Least dry grip. Needs real heat.'},
 {id:'I',name:'Intermediate',col:'#3fae49',grip:[.7,.79,.79,.7,.58],opt:75,win:15,heat:1.1,rate:1.1,start:60,slick:0,vA:50,life:300,desc:'Damp to wet. Cooks on a dry track.'},
 {id:'W',name:'Wet',col:'#2a78e0',grip:[.6,.68,.72,.72,.71],opt:55,win:15,heat:1,rate:1,start:50,slick:0,vA:70,life:320,desc:'Heavy rain. Clears standing water.'}];
const TBY=Object.fromEntries(TIRES.map(t=>[t.id,t]));
const WEATHER={
 sun:{name:'Sunny',trackT:48,wet:0,rain:0,top:0x2c7fd6,hor:0xd3ebf7,fog:[400,2600],sun:.98,hemi:.42,sunCol:0xfff0d0,clouds:5,cloudCol:0xffffff,road:0x4b4e55,rough:.85},
 cloud:{name:'Overcast',trackT:24,wet:0,rain:0,top:0x7b8a99,hor:0xcdd3d9,fog:[250,1800],sun:.34,hemi:.76,sunCol:0xffffff,clouds:16,cloudCol:0xdfe3e8,road:0x4b4e55,rough:.85},
 light:{name:'Light rain',trackT:18,wet:.45,rain:1400,top:0x5a6570,hor:0xa9b2ba,fog:[140,1100],sun:.26,hemi:.72,sunCol:0xe8eef5,clouds:18,cloudCol:0xa9b0b8,road:0x34373d,rough:.45},
 heavy:{name:'Heavy rain',trackT:15,wet:.95,rain:4000,top:0x353d46,hor:0x7a848d,fog:[50,620],sun:.16,hemi:.62,sunCol:0xd8e0ea,clouds:20,cloudCol:0x737b84,road:0x25282d,rough:.22},
 mixed:{name:'Changeable',dyn:1,trackT:22,wet:0,rain:0,top:0x7b8a99,hor:0xcdd3d9,fog:[250,1800],sun:.34,hemi:.76,sunCol:0xffffff,clouds:16,cloudCol:0xdfe3e8,road:0x4b4e55,rough:.85}};
const WIDS=['sun','cloud','light','heavy'];
const THEMES={
 palms:{name:'Tropics',g1:0x5fa04a,g2:0x539341,tree:[0x3f8f44,0x4f9f4a],mtn:0x86a89a,kind:'palm',water:1},
 outback:{name:'Outback',g1:0xa8854e,g2:0x9b7a45,tree:[0x5f7a3a,0x6d8742],mtn:0xa8764a,kind:'tree'},
 meadow:{name:'Parkland',g1:0x5f9a45,g2:0x558d3e,tree:[0x2f7a3a,0x3f8f44],mtn:0x86a0ad,kind:'tree'},
 desert:{name:'Desert',g1:0xcf9f63,g2:0xc08f55,tree:[0xa85a32,0x91502e],mtn:0xc27a4b,kind:'rock'},
 alpine:{name:'Alpine',g1:0x5f8f4b,g2:0x558444,tree:[0x23553a,0x2c6644],mtn:0x8e9bab,kind:'pine',snow:1},
 city:{name:'Street',g1:0xb9b3a7,g2:0xafa99c,tree:[0x3f8f44,0x2f7a3a],mtn:0x8fa3b0,kind:'city',water:1},
 coast:{name:'Island',g1:0x74a84a,g2:0x699c41,tree:[0x3f9a4a,0x56a84a],mtn:0x7fa3a0,kind:'tree',water:1},
 neon:{name:'City',g1:0x565a66,g2:0x4c505b,tree:[0x3f8f44,0x2f7a3a],mtn:0x4a5570,kind:'city',neon:1},
 park:{name:'Parkland',g1:0x5a9140,g2:0x4f8439,tree:[0x2c6b34,0x3b8240],mtn:0x86a0ad,kind:'tree',dense:1},
 dry:{name:'Rolling hills',g1:0x8f9a55,g2:0x838f4c,tree:[0x4c7a3a,0x5d8a42],mtn:0x9aa48f,kind:'tree'},
 sands:{name:'Desert',g1:0xcfa772,g2:0xc39a66,tree:[0x4f8a3c,0x5c9a46],mtn:0xc79a6b,kind:'palm',flat:1},
 dunes:{name:'Dunes',g1:0xa9a869,g2:0xc4b583,tree:[0x6f7d45,0x7d8a4f],mtn:0x9fb0ae,kind:'tree',water:1,bush:1}};
// Teams are names and colors only: every car is the same.
const LIVERIES=[
 {n:"Verisorri",q:"The strategy was perfect. The race was wrong.",a:0xb3101f,b:0xf5efe0,h:0xffd21f},
 {n:"McLarceny",q:"Those blueprints were like that when we found them.",a:0xff7a12,b:0x1d3f8f,h:0xffffff},
 {n:"Merciless Bends",q:"Doubles your heart rate. Then the service bill.",a:0xc7ccd3,b:0x16171c,h:0x1fd2a0},
 {n:"Red Bill",q:"It gives you wings. Itemized.",a:0x18294f,b:0xff4a2e,h:0xffd21f},
 {n:"Aston Martyr",q:"Suffering beautifully, at great expense.",a:0x0f7a4b,b:0xd7f25a,h:0xf2f2f2},
 {n:"Supine",q:"French for lying down. Also Latin.",a:0xff8fc0,b:0x1d3f8f,h:0xffffff},
 {n:"Willslam",q:"And he will.",a:0x1f55d6,b:0xf2f2f2,h:0xffd21f},
 {n:"Hearse",q:"Never in a hurry. Always in black.",a:0xf2f2f2,b:0x16171c,h:0xd8122b},
 {n:"Racing Bills",q:"Same bill, smaller print.",a:0xeef2f7,b:0x2f6bff,h:0xff4a2e},
 {n:"Outie",q:"Out in Q1. Out of gravel. Out of ideas.",a:0x3a3d45,b:0xe4002f,h:0xffffff},
 {n:"Cardiac",q:"One cheeseburger away from glory.",a:0x15161c,b:0xe7b53c,h:0xffffff},
 {n:"Lost Us",q:"Have you seen our other wheel?",a:0x0c3b2e,b:0xffd21f,h:0xf2f2f2},
 {n:"Minhardly",q:"Hardly qualified. Hardly finished. Much loved.",a:0xffd21f,b:0x15161c,h:0x1fd2a0}];
const hex=c=>'#'+c.toString(16).padStart(6,'0');

/* ---------------- track generation ---------------- */
function frames(X,Z){
  const N=X.length,tx=new Float32Array(N),tz=new Float32Array(N),nx=new Float32Array(N),nz=new Float32Array(N),kr=new Float32Array(N),k=new Float32Array(N),S=new Float64Array(N+1);
  for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N,dx=X[b]-X[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dz)||1;tx[i]=dx/l;tz[i]=dz/l;nx[i]=-tz[i];nz[i]=tx[i]}
  for(let i=0;i<N;i++){const b=(i+1)%N;S[i+1]=S[i]+Math.hypot(X[b]-X[i],Z[b]-Z[i])}
  for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N,d=Math.hypot(X[b]-X[a],Z[b]-Z[a])||1;kr[i]=((tx[b]-tx[a])*nx[i]+(tz[b]-tz[a])*nz[i])/d}
  for(let i=0;i<N;i++){let s=0;for(let o=-3;o<=3;o++)s+=kr[(i+o+N)%N];k[i]=s/7}
  let sg=0;for(let i=0;i<N;i++)sg=Math.max(sg,S[i+1]-S[i]);
  // sg is a little over the longest gap between two points: searches use it to jump over points that cannot be near enough
  return {N,X,Z,tx,tz,nx,nz,k,S,L:S[N],ds:S[N]/N,sg:sg*1.0001};
}
function resample(P,scale){
  const m=P.length,cum=[0];
  for(let i=1;i<=m;i++){const a=P[i-1],b=P[i%m];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const N=Math.round(cum[m]*scale/DS),X=new Float64Array(N),Z=new Float64Array(N);let j=0;
  for(let i=0;i<N;i++){const s=i/N*cum[m];while(cum[j+1]<s)j++;const a=P[j],b=P[(j+1)%m],t=(s-cum[j])/((cum[j+1]-cum[j])||1);X[i]=(a[0]+(b[0]-a[0])*t)*scale;Z[i]=(a[1]+(b[1]-a[1])*t)*scale}
  for(let p=0;p<4;p++){const X2=X.slice(),Z2=Z.slice();for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N;X[i]=.25*X2[a]+.5*X2[i]+.25*X2[b];Z[i]=.25*Z2[a]+.5*Z2[i]+.25*Z2[b]}}
  return frames(X,Z);
}
const isStr=(T,i)=>Math.abs(T.k[i])<1/260;
function straightRun(T){
  let i0=0;while(i0<T.N&&isStr(T,i0))i0++;if(i0>=T.N)return null;
  let best=0,bs=0,run=0,rs=0;
  for(let q=1;q<=T.N;q++){const i=(i0+q)%T.N;if(isStr(T,i)){if(!run)rs=i;run++;if(run>best){best=run;bs=rs}}else run=0}
  return {bs,best};
}
function buildTrack(P,scale,opt={}){
  let T=resample(P,scale);const r=straightRun(T);if(!r)return null;
  let st=(r.bs+Math.floor(r.best*.3))%T.N;
  if(opt.start){let bd=1e18;for(let i=0;i<T.N;i++){const d=(T.X[i]-opt.start[0]*scale)**2+(T.Z[i]-opt.start[1]*scale)**2;if(d<bd){bd=d;st=i}}}
  const N=T.N,X=new Float64Array(N),Z=new Float64Array(N);
  for(let i=0;i<N;i++){X[i]=T.X[(i+st)%N];Z[i]=T.Z[(i+st)%N]}
  T=frames(X,Z);T.straight=r.best*T.ds;T.street=!!opt.street;sideRoom(T,opt);
  const aero=new Uint8Array(N),kerb=new Uint8Array(N),grav=new Int8Array(N),wallL=new Uint8Array(N).fill(1),wallR=new Uint8Array(N).fill(1);
  // aero zones on long straights
  let run=0;
  for(let q=0;q<=N*2;q++){const i=q%N;if(isStr(T,i)&&q<N*2)run++;else{if(run*T.ds>=150){for(let m=3;m<run-14;m++)aero[(q-run+m)%N]=1}run=0}}
  for(let i=0;i<N;i++){
    const ak=Math.abs(T.k[i]);
    if(ak>1/150)for(let o=-4;o<=4;o++)kerb[(i+o+N)%N]=1;
    if(ak>1/130)for(let o=-8;o<=13;o++)grav[(i+o+N)%N]=-Math.sign(T.k[i]);
    if(1/ak<(T.k[i]>0?T.wOR[i]:T.wOL[i])+8)for(let o=-6;o<=6;o++){if(T.k[i]>0)wallR[(i+o+N)%N]=0;else wallL[(i+o+N)%N]=0}
  }
  Object.assign(T,{aero,kerb,grav,wallL,wallR,cps:[1,2,3,4,5,6,7,8].map(i=>T.L*i/9)});
  {const ok=i=>Math.abs(T.k[(i+N)%N])<(i<-16&&opt.pr?1/opt.pr:1/60);let a=0,b=0;while(b<110&&ok(b+1))b++;while(a<(opt.pr?70:110)&&ok(-a-1))a++;
   T.pitM=new Uint8Array(N);T.pwM=new Uint8Array(N);
   {let x=0;while(x<b&&T.capR[x]>14.2)x++;b=x;x=0;while(x<a&&T.capR[(N-x)%N]>14.2)x++;a=x}
   if(a+b>=74){const ia=-a+2,ib=b-2;T.pit={ia,ib,off:HW+7.5,lane:HW+5.9,bay:HW+10.4,box:[]};const w0=T.wOR.slice();
     for(let q=ia-10;q<=ib+10;q++){const i=(q+N)%N,u=Math.min(sm01((q-ia+10)/16),sm01((ib+10-q)/16));T.wOR[i]=lerp(w0[i],HW+14.5,u);T.wallR[i]=1}
     for(let q=ia;q<=ib;q++){const i=(q+N)%N;T.pitM[i]=1;if(T.grav[i]===1)T.grav[i]=0;T.wallR[i]=1}
     for(let q=ia+16;q<=ib-16;q++)T.pwM[(q+N)%N]=1;
     const mid=Math.round((ia+16+ib-26)/2),nb=(ib-ia-46)/12>=5.4?13:(ib-ia-46)/10>=5.4?11:10,sp=Math.min(6,(ib-ia-46)/nb);for(let k=0;k<nb;k++)T.pit.box.push(mid+(k-(nb-1)/2)*sp)}}
  // each corner gets either a gravel trap or painted tarmac, and a tyre wall if it is tight enough to need one
  {T.tb=new Int8Array(N);T.asph=new Int8Array(N);const rr=mulberry32((opt.seed||1)*131+9);let i0=0;while(i0<N&&grav[i0])i0++;
   for(let q=0;q<N;){const i=(i0+q)%N;if(!grav[i]){q++;continue}let n=0,pk=0;const sd=grav[i];while(q+n<N&&grav[(i+n)%N]===sd){pk=Math.max(pk,Math.abs(T.k[(i+n)%N]));n++}
     const tar=T.street||rr()<(opt.tar??.5);for(let m=0;m<n;m++){const j=(i+m)%N;if(pk>1/85&&m>3&&!(sd>0&&T.pitM[j]))T.tb[j]=sd;if(tar){if(!T.street)T.asph[j]=sd;grav[j]=0}}q+=n}
   for(let i=0;i<N;i++)if((T.tb[i]>0?T.wallR:T.wallL)[i]===0)T.tb[i]=0}
  racingLine(T);
  // for every point: metres to the next braking zone, which side is the inside there, and which zone it is
  T.nc=new Float32Array(N);T.nd=new Int8Array(N);T.nz2=new Int16Array(N);{const cor=i=>Math.abs(T.lk[i])>1/105;let d=0,sd=1,z=0;for(let q=2*N-1;q>=0;q--){const i=q%N,n=(i+1)%N;if(cor(i)){if(!cor(n)||d>0){let m=0;for(let k=0;k<30;k++){const j=(i-k+N)%N;if(!cor(j))break;if(Math.abs(T.lk[j])>Math.abs(m))m=T.lk[j]}sd=Math.sign(m)||sd;z++}d=0}else d+=T.ds;if(q<N){T.nc[i]=d;T.nd[i]=sd;T.nz2[i]=z}}}
  if(opt.br){let best=1e9,a=0,b=0;for(let i=0;i<N;i++)for(let j=i+80;j<N-80;j++){const d=(T.X[i]-T.X[j])**2+(T.Z[i]-T.Z[j])**2;if(d<best){best=d;a=i;b=j}}
   const sn=Math.max(.35,Math.abs(T.tx[a]*T.tz[b]-T.tz[a]*T.tx[b])),op=(HW+7)/sn,fl=op+(HW+7),H=6.6,RP=165,sB=T.S[b];
   T.br={lo:a,hi:b,op,fl,H};T.up=s=>{let d=Math.abs(s-sB);d=Math.min(d,T.L-d);const u=clamp((fl+RP-d)/RP,0,1);return H*u*u*(3-2*u)}}
  bankIt(T,opt.bank);T.E=hills(T,opt);T.gr=new Float32Array(N);for(let i=0;i<N;i++){const a=(i-2+N)%N,b=(i+2)%N;T.gr[i]=(T.E(T.X[b],T.Z[b])-T.E(T.X[a],T.Z[a])+(T.up?T.up(T.S[b])-T.up(T.S[a]):0)+(T.bk?T.bh(b,0)-T.bh(a,0):0))/(4*T.ds)}
  return T;
}
// one smooth height function per circuit: road, kerbs, walls, trees, cameras and cars all sample it, so nothing can float or poke through
// Heights come from points around the lap, spread smoothly over the land between them and stored as a fine grid
// EO lifts whatever is being placed onto the bridge deck while it is handled
let EO=0;const upAt=(c,x,z)=>{if(!T||!(T.up||T.bk))return 0;const i=c.idx,dx=x-T.X[i],dz=z-T.Z[i],d=dx*T.tx[i]+dz*T.tz[i];let y=T.up?T.up(T.S[i]+d):0;
  if(T.bk){const o=dx*T.nx[i]+dz*T.nz[i],j=(i+(d<0?-1:1)+T.N)%T.N;if(T.bk[i]||T.bk[j])y+=lerp(T.bh(i,o),T.bh(j,o),Math.min(1,Math.abs(d)/T.ds))}return y};
// banked corners: the road tilts up from its inside edge to the outside wall, then falls away behind it. The tilt presses the car into the road, which is worth a lot of grip
const BANK={daytona:[[.424,.556,28],[.744,.886,28]],texas:[[.13,.42,20],[.6,.862,22]],pocono:[[.178,.327,14],[.545,.631,9],[.764,.902,6]],michigan:[[.155,.382,18],[.622,.848,18]],indy500:[[.132,.23,9.2],[.28,.38,9.2],[.63,.725,9.2],[.78,.876,9.2]],indianapolis:[[.825,.923,9.2]],zandvoort:[[.197,.237,18],[.866,.938,18]]};
function bankIt(T,B){T.bk=null;T.bm=null;if(!B)return;const N=T.N,bk=T.bk=new Float32Array(N),R=20;
  for(const [a,b,deg] of B){const i0=Math.floor(a*N),i1=Math.ceil(b*N);let k=0;for(let i=i0;i<=i1;i++)k+=T.k[(i+N)%N];const sd=k>0?-1:1;for(let i=i0-R/2;i<=i1+R/2;i++)bk[(i+N)%N]=sd*Math.tan(deg/57.3)*Math.min(sm01((i-i0+R/2)/R),sm01((i1+R/2-i)/R))}
  T.bm=Float32Array.from(bk,v=>1+1.1*Math.abs(v));
  T.bh=(i,o)=>{const t=bk[i];if(!t)return 0;const s=t>0?1:-1,q=o*s,A=(s>0?T.wOR:T.wOL)[i]+4,m=Math.abs(t);if(q<=A)return Math.max(0,q+HW+1)*m;const H=(A+HW+1)*m;return Math.max(0,H*(1-(q-A)/(H*.55+2)))}}
function hills(T,o){const N=T.N,el=o.el||[[0,0],[1,0]],sx=T.X[0],sz=T.Z[0],H=new Float32Array(N);
  for(let i=0;i<N;i++){const f=i/N;let k=1;while(el[k][0]<f)k++;const a=el[k-1],b=el[k],u=(f-a[0])/(b[0]-a[0]);H[i]=lerp(a[1],b[1],u*u*(3-2*u))}
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,T.X[i]);x1=Math.max(x1,T.X[i]);z0=Math.min(z0,T.Z[i]);z1=Math.max(z1,T.Z[i])}
  const C=22,M=420;x0-=M;z0-=M;const nx=Math.ceil((x1+M-x0)/C)+3,nz=Math.ceil((z1+M-z0)/C)+3,g=new Float32Array(nx*nz),h0=el[0][1];
  const every6=A=>Float64Array.from({length:Math.ceil(N/6)},(_,k)=>A[k*6]),kx=every6(T.X),kz=every6(T.Z),kh=every6(H),M6=kx.length;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+(i-1)*C,z=z0+(j-1)*C;let a=0,b=0;for(let k=0;k<M6;k++){const dx=x-kx[k],dz=z-kz[k],d=dx*dx+dz*dz+1500,w=1/(d*d);a+=w*kh[k];b+=w}
    const d=Math.hypot(x-sx,z-sz),u=clamp((d-150)/190,0,1);g[j*nx+i]=lerp(h0,a/b,u*u*(3-2*u))}
  // the first pass blends broadly and would tilt a road sideways wherever another part of the lap runs higher or lower nearby (Monaco),
  // so a finer grid follows the road itself: level from edge to edge, with the slope taken up in the land between
  const cs=(x,z)=>{const u=clamp((x-x0)/C,0,nx-3.001),v=clamp((z-z0)/C,0,nz-3.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=1-a,q=1-b,A0=p*p/2,A2=a*a/2,A1=1-A0-A2,B0=q*q/2,B2=b*b/2,B1=1-B0-B2,k=j*nx+i;return B0*(A0*g[k]+A1*g[k+1]+A2*g[k+2])+B1*(A0*g[k+nx]+A1*g[k+nx+1]+A2*g[k+nx+2])+B2*(A0*g[k+2*nx]+A1*g[k+2*nx+1]+A2*g[k+2*nx+2])};
  let fc=9;while((x1-x0+2*M)*(z1-z0+2*M)/fc/fc>5.5e5)fc+=1;const mx=Math.ceil((x1+M-x0)/fc)+3,mz=Math.ceil((z1+M-z0)/fc)+3,G=new Float32Array(mx*mz),wa=new Float32Array(mx*mz),wb=new Float32Array(mx*mz),dm=new Float32Array(mx*mz).fill(1e9);
  const Hh=H.slice();if(T.br)for(const [a,b] of[[T.br.lo,T.br.hi],[T.br.hi,T.br.lo]])for(let q=-90;q<=90;q++){const i=(a+q+N)%N,u=1-Math.abs(q)/90;Hh[i]=lerp(H[i],(H[T.br.lo]+H[T.br.hi])/2,u*u*(3-2*u))}
  const RR=46,rc=Math.ceil(RR/fc);for(let k=0;k<N;k+=2){const px=T.X[k],pz=T.Z[k],ci=Math.round((px-x0)/fc)+1,cj=Math.round((pz-z0)/fc)+1,ds=clamp((Math.hypot(px-sx,pz-sz)-150)/190,0,1),hk=lerp(h0,Hh[k],ds*ds*(3-2*ds));
    for(let j=cj-rc;j<=cj+rc;j++)for(let i=ci-rc;i<=ci+rc;i++){if(i<0||j<0||i>=mx||j>=mz)continue;const x=x0+(i-1)*fc,z=z0+(j-1)*fc,d=(x-px)**2+(z-pz)**2;if(d>RR*RR)continue;const w=1/((d+50)*(d+50)*(d+50)),n=j*mx+i;wa[n]+=w*hk;wb[n]+=w;if(d<dm[n])dm[n]=d}}
  for(let j=0;j<mz;j++)for(let i=0;i<mx;i++){const n=j*mx+i,c=cs(x0+(i-1)*fc+C/2-C/2,z0+(j-1)*fc);if(!wb[n]){G[n]=c;continue}const u=clamp((RR-Math.sqrt(dm[n]))/20,0,1);G[n]=lerp(c,wa[n]/wb[n],u*u*(3-2*u))}
  return (x,z)=>{const u=clamp((x-x0)/fc+.5,0,mx-3.001),v=clamp((z-z0)/fc+.5,0,mz-3.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=1-a,q=1-b,A0=p*p/2,A2=a*a/2,A1=1-A0-A2,B0=q*q/2,B2=b*b/2,B1=1-B0-B2,k=j*mx+i;
    return EO+B0*(A0*G[k]+A1*G[k+1]+A2*G[k+2])+B1*(A0*G[k+mx]+A1*G[k+mx+1]+A2*G[k+mx+2])+B2*(A0*G[k+2*mx]+A1*G[k+2*mx+1]+A2*G[k+2*mx+2])}}
// how far away the barriers stand on each side: wide outside corners, close on straights, and never into another piece of track
function sideRoom(T,o){const N=T.N,L=new Float32Array(N).fill(T.street?3.4:o.narrow?6:8.5),R=L.slice(),cl=new Float32Array(N).fill(99),cr=cl.slice();
  for(let i=0;i<N;i++)for(let j=0;j<N;j+=2){const dx=T.X[j]-T.X[i],dz=T.Z[j]-T.Z[i],d2=dx*dx+dz*dz,d=Math.sqrt(d2);if(d2>8000){j+=2*Math.max(0,Math.floor((d-89.5)/T.sg/2)-1);continue}const g=Math.abs(i-j);if(Math.min(g,N-g)<34)continue;const s=dx*T.nx[i]+dz*T.nz[i],c=s>d*.35?cr:-s>d*.35?cl:null;if(c)c[i]=Math.min(c[i],d/2-HW-1.4)}
  if(!T.street)for(let i=0;i<N;i++){const k=Math.abs(T.k[i]),q=clamp((k-1/300)/(1/70-1/300),0,1)*(o.narrow?9:15);if(q<=0)continue;const A=T.k[i]>0?L:R;for(let m=-6;m<=14;m++){const j=(i+m+N)%N;A[j]=Math.max(A[j],8.5+q)}}
  const sm=A=>{let a=A;for(let r=0;r<14;r++)a=a.map((v,i)=>(a[(i-1+N)%N]+2*v+a[(i+1)%N])/4);return a},fin=(A,c)=>{let a=sm(A).map((v,i)=>Math.max(1.8,Math.min(v,c[i])));for(let r=0;r<6;r++)a=a.map((v,i)=>Math.min(v,(a[(i-1+N)%N]+2*v+a[(i+1)%N])/4));return a};
  const l=fin(L,cl),r=fin(R,cr);T.wOL=l.map(v=>v+HW);T.wOR=r.map(v=>v+HW);T.capR=cr;T.run=Math.max(...l,...r)}
// minimum-curvature racing line, solved coarse to fine inside the track edges
function racingLine(T){
  const N=T.N,o=new Float32Array(N),lim=HW-1.3;
  for(const k of[24,12,6,3,1])for(let it=0;it<50;it++)for(let i=0;i<N;i++){const a=(i-k+N)%N,b=(i+k)%N;
    const mx=(T.X[a]+T.nx[a]*o[a]+T.X[b]+T.nx[b]*o[b])/2,mz=(T.Z[a]+T.nz[a]*o[a]+T.Z[b]+T.nz[b]*o[b])/2;
    o[i]=clamp((mx-T.X[i])*T.nx[i]+(mz-T.Z[i])*T.nz[i],-lim,lim)}
  const X=new Float64Array(N),Z=new Float64Array(N);for(let i=0;i<N;i++){X[i]=T.X[i]+T.nx[i]*o[i];Z[i]=T.Z[i]+T.nz[i]*o[i]}
  const K=T.lk=frames(X,Z).k;T.lo=o;T.lm=K.map((k,i)=>Math.max(Math.abs(k),Math.abs(K[(i+1)%N]),Math.abs(K[(i+N-1)%N])));
}
function checkTrack(T,minD=70){
  if(!T||T.straight<140)return false;
  const N=T.N,gap=Math.ceil(160/T.ds);
  for(let i=0;i<N;i+=2)for(let j=i+gap;j<N;j+=2){if(N-(j-i)<gap)continue;const dx=T.X[i]-T.X[j],dz=T.Z[i]-T.Z[j];if(dx*dx+dz*dz<minD*minD)return false}
  return true;
}
/* ---------------- physics ---------------- */
// tire life, weather and mistakes stretch or shrink with race distance; 1 is a race of about ten minutes
let LK=1,WK=1,WQ=.1;
// at Grand Prix length a soft lasts about a quarter of the race, a medium 40% and a hard 55%; sprints are kinder, so they can be run without a stop
const lifeK=D=>clamp(D/600*(1+.15*clamp((1200-D)/900,0,1)),.4,60);
// c.lw: how much of the water is left where this car is driving · c.gm: rubber or marbles under it · c.hw: headwind in m/s
function tireMu(c,env,v){
  const tr=c.tire,wt=env.wet*(c.lw??1),f=wt*4,i0=Math.min(3,Math.floor(f)),base=lerp(tr.grip[i0],tr.grip[i0+1],f-i0);
  const d=Math.max(0,Math.abs(c.T-tr.opt)-tr.win),tf=1-(c.T<tr.opt&&tr.slick&&env.wet<.2?.15:.25)*Math.min(1,(d/30)**1.5);
  const ex=Math.max(0,wt-.4)/.6,aq=1-clamp((v-tr.vA)/35,0,1)*ex*.45;
  const hw=c.hw||0;return base*tf*aq*(c.gm||1)*(hw?1+.35*DF*((v+hw)**2-v*v)/(1+DF*v*v):1)*(c.wear?wearF(c.wear):1)*(c.dg||1)*(c.um||1)*(c.fm||1);
}
function locate(c,T){
  const {N,X,Z}=T,{x,z}=c;let best=1e18,bi=c.idx;
  for(let n=37,i=(bi-12+N)%N;n--;i=i+1<N?i+1:0){const dx=x-X[i],dz=z-Z[i],d=dx*dx+dz*dz;if(d<best){best=d;bi=i}}
  c.idx=bi;const dx=c.x-T.X[bi],dz=c.z-T.Z[bi];
  c.off=dx*T.nx[bi]+dz*T.nz[bi];
  let s=T.S[bi]+dx*T.tx[bi]+dz*T.tz[bi];if(s<0)s+=T.L;if(s>=T.L)s-=T.L;c.s=s;
}
function newCar(T,tire){const i=T.N-2,c={x:T.X[i],z:T.Z[i],h:Math.atan2(T.tx[i],T.tz[i]),vx:0,vz:0,w:0,steer:0,idx:i,off:0,s:0,T:tire.start,tire,aero:false,slip:0,spin:0,surf:0,hit:0,v:0,vF:0,aT:0,aB:0,latA:0,mu:1,spinA:0};locate(c,T);return c}
const HLc=2.82,HWc=1.02,COc=.18,INc=2.8;
function phys(c,inp,T,env,dt){
  c.px=c.x;c.pz=c.z;c.ph=c.h;
  let sh=Math.sin(c.h),ch=Math.cos(c.h),vF=c.vx*sh+c.vz*ch;
  const v=Math.hypot(c.vx,c.vz),ao=Math.abs(c.off),side=Math.sign(c.off);
  let sMu=1,sDrag=0,surf=0;
  if(T.pitM[c.idx]&&side>0&&ao>HW&&ao<HW+14){}
  else if(ao>HW+KERB&&T.asph[c.idx]===side){surf=1;sMu=.9-.15*env.wet;sDrag=.02*v}
  else if(ao>HW+KERB){if(T.grav[c.idx]===side){surf=3;sMu=.5;sDrag=2+.3*v}else{surf=2;sMu=.62-.27*env.wet;sDrag=.6+.07*v}}
  else if(ao>HW){surf=1;sMu=.93-.1*env.wet}
  c.surf=surf;
  const zone=T.aero[c.idx]&&env.wet<.6;
  if(inp.aero&&zone&&surf===0)c.aero=true;
  if(!zone||inp.brk>.05)c.aero=false;
  const va=Math.max(0,v+(c.hw||0)),load=1+DF*(1+.035*(c.wg||0))*v*v*(c.aero?.6:1);
  c.mu=tireMu(c,env,v);
  const grip=c.mu*sMu*MU0*G*load*(1-.03*(c.tow||0))*(T.bm?T.bm[c.idx]:1);
  const sr=(inp.steer===0||inp.steer*c.steer<0)?14:9;
  c.steer+=clamp(inp.steer-c.steer,-dt*sr,dt*sr);
  const lock=lockAt(v),sa=(c.steer+(c.pull||0)*(v>4?1:0))*lock;c.sa=sa;
  let aT=0,aB=0,spin=0,rev=false;
  if(inp.thr>0){const eng=PWR*(c.pw||1)*(c.pk||1)*(c.fm||1)*(c.ers||1)*(v>84?1-Math.min(.55,(v-84)*.024):1)/Math.max(v,5)*inp.thr,tr=.95*grip;aT=Math.min(eng,tr);spin=Math.max(0,eng-tr)/tr}
  if(inp.brk>0){if(vF>1||inp.ai)aB=grip*inp.brk*(c.bf||1);else if(!(inp.thr>0))rev=true}
  const used=Math.min(.92*grip,Math.max(aT,aB)),latAv=Math.sqrt(grip*grip-used*used);
  const kO=1.04+.25*Math.min(1,spin)+.1*inp.brk;
  const wDes=-vF*Math.tan(sa)/WB,wLim=latAv*kO/Math.max(Math.abs(vF),3);
  c.w+=(clamp(wDes,-wLim,wLim)-c.w)*Math.min(1,dt*16);
  c.h+=c.w*dt;
  if(c.kick){c.h+=c.kick*dt;c.kick*=1-Math.min(1,dt*1.8);if(Math.abs(c.kick)<.02)c.kick=0}
  sh=Math.sin(c.h);ch=Math.cos(c.h);
  vF=c.vx*sh+c.vz*ch;let vR=c.vx*-ch+c.vz*sh;
  const kill=latAv*dt*1.1;c.slip=Math.abs(vR);
  vR=Math.abs(vR)<=kill?0:vR-Math.sign(vR)*kill;
  const drag=CD*(1+.03*(c.wg||0))*(c.aero?.7:1)*(1-.38*(c.tow||0))*va*va+.3+sDrag+(c.dr||0)*v;
  if(T.gr)vF-=G*T.gr[c.idx]*(sh*T.tx[c.idx]+ch*T.tz[c.idx])*dt;
  if(rev)vF=Math.max(-8,vF-5*dt);
  else{vF+=aT*dt;const dec=(aB+drag+c.slip*.35)*dt;if(Math.abs(vF)<=dec&&!aT)vF=0;else vF-=Math.sign(vF)*dec}
  c.vx=sh*vF-ch*vR;c.vz=ch*vF+sh*vR;
  c.x+=c.vx*dt;c.z+=c.vz*dt;
  locate(c,T);
  // barriers: test all four corners of the car body, not just its centre
  c.hit=0;
  {const i=c.idx,nx=T.nx[i],nz=T.nz[i];sh=Math.sin(c.h);ch=Math.cos(c.h);let worst=0,wx=0,wz=0,sd=0;
   for(let a=-1;a<2;a+=2)for(let b=-1;b<2;b+=2){const px=c.x+sh*(COc+a*HLc)-ch*b*HWc,pz=c.z+ch*(COc+a*HLc)+sh*b*HWc,o=(px-T.X[i])*nx+(pz-T.Z[i])*nz,so=o>0?1:-1,lim=so>0?(T.pwM[i]&&!c.pit&&c.off<HW+3.3?HW+3.05:T.wallR[i]?T.wOR[i]-.3:HW+70):(T.wallL[i]?T.wOL[i]-.3:HW+70),pen=Math.abs(o)-lim;if(pen>worst){worst=pen;wx=px;wz=pz;sd=so}}
   if(worst>0){const ux=nx*sd,uz=nz*sd;c.x-=ux*worst;c.z-=uz*worst;
     const rx=wx-c.x,rz=wz-c.z,wy=c.w+(c.kick||0),vn=(c.vx+wy*rz)*ux+(c.vz-wy*rx)*uz;
     if(vn>0){const rn=rz*ux-rx*uz,j=1.3*vn/(1+rn*rn/INc);c.vx-=j*ux;c.vz-=j*uz;c.kick=(c.kick||0)-rn*j/INc;c.w*=.5;const f=1-Math.min(.35,vn*.02);c.vx*=f;c.vz*=f;c.hit=vn;c.hx=wx;c.hz=wz;c.hnx=-ux;c.hnz=-uz}
     locate(c,T)}}
  const tr=c.tire;c.latA=Math.abs(vF*c.w);
  // weaving scrubs heat into the tires behind the safety car, for anybody who does it; wet-weather treads squirm and cook once the water has gone
  {const l=(c.w||0)*v;c.lm=(c.lm||0)+(l-(c.lm||0))*dt*1.2;c.scr=(c.scr||0)+(Math.abs(l-c.lm)-(c.scr||0))*dt*.8}const wl=env.wet*(c.lw??1);
  const heat=(.8*v+10*(c.latA+aT+aB)/G+10*Math.min(c.slip,6)+8*Math.min(spin,1))*tr.heat*.72;
  const Teq=env.trackT+heat+(env.cau?Math.min(38,55*c.scr/G):0)+(tr.slick?0:24*clamp((.32-wl)/.32,0,1)*Math.min(1,v/45))-wl*40*(tr.slick?1:.55)-(surf>=2?5:0)+(c.tO||0);
  c.T+=(Teq-c.T)*dt*(Teq>c.T?.18:.06)*tr.rate;
  {const wr=(.6+.4*Math.min(2,(c.latA+aT+aB)/(2*G))+.05*Math.min(c.slip,6))/(tr.life*LK)*(tr.id==='I'?1+3*clamp((.3-wl)/.14,0,1):tr.id==='W'?1+4*clamp((.42-wl)/.16,0,1):1)*(c.wr||1);c.wear=Math.min(1.2,(c.wear||0)+wr*dt)}
  c.spin=spin;c.aT=aT;c.aB=aB;c.v=Math.hypot(c.vx,c.vz);c.vF=vF;c.thr=inp.thr;
}
function newRun(){return {cp:0,splits:[],prevS:null,crossed:false,done:0,invalid:false,frames:[],n:0}}
function lapTick(run,c,T,t,dt){
  const s=c.s,L=T.L;
  if(run.prevS===null){run.prevS=s;return}
  const wf=run.prevS>L-80&&s<80,wb=run.prevS<80&&s>L-80;
  if(wf){if(!run.crossed&&run.cp===0)run.crossed=true;else if(run.cp===T.cps.length){const a=L-run.prevS,b=s;run.done=t-dt+dt*(a/((a+b)||1))}}
  if(wb&&run.cp===0)run.crossed=false;
  if(run.crossed&&run.cp<T.cps.length){const cs=T.cps[run.cp];if(s>=cs&&s<cs+80){run.cp++;run.splits.push(t)}}
  run.prevS=s;
}
const ud=(run,c,T)=>run.crossed?c.s:c.s-T.L;
function record(run,c,T){if(run.n++%6===0)run.frames.push(+c.x.toFixed(2),+c.z.toFixed(2),+c.h.toFixed(3),+ud(run,c,T).toFixed(1))}
// front wheel lock in radians: extra angle is available below about 65 km/h for hairpins
const lockAt=v=>(.34+.2*Math.max(0,1-v/18))/(1+v*.022);
function aiInput(c,T,env,cap,lane=null,skill=.93,bias=0,dev=0){
  const v=c.v,tm=tireMu(c,env,v),mu=tm*skill*MU0,N=T.N,K=T.lk,M=T.lm,mg=mu*G*DF;
  let vt=1e9;
  for(let m=0,j=c.idx;m<85;m++,j=j+1<N?j+1:0){const k=M[j],bm=T.bm?T.bm[j]:1,den=k-mg*bm,vc=den<=0?140:Math.sqrt(mu*bm*G/den);if(vc>=vt)continue;const vm=Math.min(v,(vc+v)/2),ab=mu*G*.92*(1+DF*vm*vm),lim=Math.sqrt(vc*vc+2*ab*Math.max(0,m*T.ds-3));if(lim<vt)vt=lim}

  const vp=vt;if(cap)vt=Math.min(vt,cap);
  let fo=c.s-T.S[c.idx];if(fo>T.L/2)fo-=T.L;else if(fo<-T.L/2)fo+=T.L;
  const Ld=7+v*.3,fi=c.idx+(fo+Ld)/T.ds,i0=Math.floor(fi),fr=fi-i0,j=((i0%N)+N)%N,jb=(j+1)%N;
  // off the racing line the corner is tighter: slow down in proportion
  // the car on the inside has the tighter arc and must slow more; the one on the outside can carry speed round
  if(dev>.5){let km=0,ks=0;for(let m=0;m<45;m+=3){const k=K[(c.idx+m)%N];if(Math.abs(k)>km){km=Math.abs(k);ks=k}}const ins=ks*bias>0;vt*=1-Math.min(.2,Math.min(dev,6)*(ins?.007+1.2*km:.004+.6*km))}
  const lq=T.lo[j]+(T.lo[jb]-T.lo[j])*fr,qx=T.X[j]+(T.X[jb]-T.X[j])*fr,qz=T.Z[j]+(T.Z[jb]-T.Z[j])*fr,qnx=T.nx[j]+(T.nx[jb]-T.nx[j])*fr,qnz=T.nz[j]+(T.nz[jb]-T.nz[j])*fr;
  const lm=c.pit?HW+11.5:HW-1,off=clamp(lane!=null?lane:lq+bias,-lm,lm),dx=qx+qnx*off-c.x,dz=qz+qnz*off-c.z,sh=Math.sin(c.h),ch=Math.cos(c.h);
  const lr=dx*-ch+dz*sh,lf=dx*sh+dz*ch,al=Math.atan2(lr,lf),ld=Math.hypot(dx,dz)||1;
  const delta=Math.atan(2*WB*Math.sin(al)/ld),lock=lockAt(v);
  let thr=0,brk=0;const ev=vt-v;if(ev<-.3)brk=clamp((-ev-.3)/1.2,.15,1);else thr=clamp(.45+ev*.55,0,1);
  // traction control and trail braking: never ask the tyres for more than what's left after cornering
  {const g2=tm*MU0*G*(1+DF*v*v)*(1-.03*(c.tow||0))*(c.surf===3?.5:c.surf===2?.55:1)*(T.bm?T.bm[c.idx]:1),lat=Math.min(g2*.97,v*v*Math.abs(K[c.idx])),lon=Math.sqrt(g2*g2-lat*lat);
   if(thr>0)thr=Math.min(thr,clamp(lon*.93/(PWR/Math.max(v,5)),.05,1));if(brk>0)brk=Math.min(brk,Math.max(.3,lon/g2))}
  return {steer:clamp(delta/lock,-1,1),thr,brk,aero:thr>.97,vp,ai:1};
}
function simLap(T,tire,env,skill=.93){
  const c=newCar(T,tire),run=newRun();let t=0;
  for(let n=0;n<120*480;n++){phys(c,aiInput(c,T,env,0,null,skill),T,env,PDT);t+=PDT;c.Tsum=(c.Tsum||0)+c.T;lapTick(run,c,T,t,PDT);record(run,c,T);if(run.done)return {Tavg:c.Tsum/n,time:run.done,splits:run.splits,frames:run.frames,tire:tire.id}}
  return null;
}

/* ---------------- circuits ---------------- */
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const DAY=today();
// Centre lines traced from survey data, in metres from the start line (see the credit at the foot of the menu).
/* Circuit geometry from github.com/bacinger/f1-circuits. Copyright (c) 2019-2025 Tomislav Bacinger. MIT License: Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
/* Extra Grand Prix layouts from the same source. Classic and famous circuits from GameDev-Toolkit/global-motorsport-circuits-json (Apache License 2.0), thinned and re-origined. Nordschleife from drjackyl/JRT-Trackmaps (public domain). Indianapolis oval drawn from its published dimensions. */
const GEOD={
 melbourne:'-178 -176 -266 -270 -14 -14 -8 -22 2 -10 4 -8 10 -22 14 -26 10 -34 4 -42 2 -30 -10 -58 -12 -32 -18 -30 -20 -26 -48 -46 -56 -52 -78 -76 -96 -102 -38 -40 -104 -128 -50 -68 -52 -82 -102 -178 -24 -48 -16 -38 2 -20 8 -16 22 -10 72 -12 134 -28 16 -6 10 -6 6 -10 10 -28 2 -32 -8 -262 -4 -96 2 -8 30 -34 26 -20 200 -144 44 -26 208 -84 78 -28 70 -42 54 -34 24 -4 20 0 18 10 22 28 30 26 38 26 50 18 64 8 56 4 50 6 54 20 48 22 54 40 36 32 34 46 34 58 20 58 10 46 6 38 50 264 0 34 -6 40 -12 40 -16 34 -28 38 -24 32 -28 36 -14 28 -12 30 -10 36 -54 290 -4 36 -2 42 0 38 2 70 8 54 16 64 18 60 24 52 26 48 40 64 28 42 56 58 184 164 28 22 28 14 20 10 38 12 38 2 46 -2 40 0 40 0 34 0 28 8 30 14 20 10 34 32 204 172 74 62 38 46 28 30 30 48 30 70 30 88 80 276 48 176 8 50 6 24 0 14 -12 8 -38 14 -180 72 -186 74 -16 4 -22 4 -28 -2 -30 -12 -30 -20 -16 -16 -18 -26 -110 -204 -66 -108 -10 -14 -8 -8 -10 -4 -16 0 -12 6 -120 136 -16 16 -18 10 -22 10 -20 4 -18 0 -22 -4 -30 -10 -22 -16 -8 -8',
 shanghai:'-184 46 -34 4 -40 0 -36 -12 -26 -10 -32 -22 -24 -20 -18 -24 -14 -28 -10 -30 -2 -30 2 -34 4 -26 8 -26 14 -22 20 -18 46 -20 42 0 32 12 14 16 8 14 2 22 -8 32 -12 48 -4 20 8 20 18 20 34 12 36 -6 18 -14 14 -20 10 -22 12 -28 6 -30 2 -36 -6 -30 -18 -34 -12 -20 -36 -46 -100 -106 -76 -98 -64 -68 -78 -90 -24 -42 -12 -30 -82 -238 -24 -70 -24 -70 0 -18 10 -16 20 -8 34 6 36 24 32 26 30 32 42 44 38 54 64 114 88 154 28 44 28 32 32 32 38 20 38 14 42 8 46 0 42 -8 40 -14 42 -26 38 -32 30 -34 32 -72 52 -106 20 -32 24 -22 28 -16 40 -18 40 -4 34 4 30 10 28 18 18 16 18 20 82 160 22 22 24 8 24 -4 20 -10 84 -110 12 -20 0 -20 -8 -20 -204 -346 -126 -204 -140 -230 -18 -8 -20 6 -18 16 -22 24 -20 24 -18 14 -24 6 -26 -4 -24 -22 -30 -32 -14 -26 -8 -24 -6 -36 2 -32 6 -32 10 -28 28 -36 26 -20 36 -16 38 -8 30 -4 38 2 48 12 32 14 32 18 44 42 40 56 428 652 266 402 140 208 120 190 162 240 172 250 10 22 -2 22 -14 14 -24 -2 -48 -24 -28 -20 -32 -22 -330 -448 -14 -10 -26 -2 -414 98',
 suzuka:'242 290 284 346 26 38 14 38 8 34 0 34 -6 26 -32 102 -16 26 -22 20 -20 12 -34 8 -32 -2 -34 -10 -32 -26 -34 -50 -166 -256 -32 -26 -28 -8 -40 -8 -86 0 -44 -14 -32 -20 -22 -28 -12 -28 -38 -148 -16 -38 -26 -32 -30 -22 -38 -18 -40 -6 -100 -2 -46 -10 -32 -14 -34 -26 -24 -34 -14 -36 -6 -34 0 -34 6 -26 50 -136 6 -26 2 -36 -6 -24 -12 -34 -20 -30 -36 -26 -46 -24 -54 -28 -46 -18 -36 -10 -50 -8 -54 0 -46 0 -36 10 -30 14 -46 18 -48 28 -56 46 -44 46 -186 224 -8 12 -30 6 -270 26 -16 -4 -20 -12 -6 -20 -4 -18 -40 -168 -56 -316 -10 -58 -2 -28 2 -30 6 -32 12 -32 14 -32 44 -100 4 -16 -2 -14 -8 -12 -14 -10 -16 -4 -16 0 -18 12 -16 22 -62 108 -52 84 -34 48 -28 32 -24 20 -40 32 -44 24 -46 14 -78 12 -76 2 -56 -4 -66 -14 -74 -22 -82 -30 -52 -24 -46 -28 -42 -30 -44 -40 -46 -50 -30 -44 -28 -50 -66 -178 -36 -78 -18 -32 -26 -22 -32 -14 -40 -8 -46 0 -42 8 -44 8 -40 18 -34 24 -20 34 -8 30 2 40 10 30 12 30 24 26 44 42 58 46 54 48 70 54 80 54 82 52 92 42 82 42 84 32 136 48 150 58 182 64 180 56 126 42 160 62 38 10 36 0 40 -6 38 -10 68 -28 62 -30 52 -32 56 -42 100 -96 140 -130 40 -32 26 -18 26 -18 18 -10 10 0 12 4 32 28 22 20 18 4 18 -2 20 -14 34 -30 38 -28 42 -18 52 -4 48 2 50 12 52 18 42 22 54 36 50 46 50 54',
 jeddah:'-282 -820 -16 -14 -14 -2 -64 20 -18 -4 -14 -8 -12 -16 -8 -22 12 -64 48 -148 4 -20 2 -44 -20 -116 -62 -368 -6 -76 -14 -24 -64 -26 -32 -18 -24 -22 -32 -52 -18 -52 -4 -64 10 -48 14 -30 44 -68 18 -38 6 -38 -4 -60 -24 -100 -28 -44 -18 -14 -42 -30 -22 -16 -16 -18 -12 -46 2 -192 8 -42 40 -54 34 -22 78 -28 22 -12 26 -44 16 -84 12 -68 30 -96 22 -60 16 -100 6 -68 -2 -74 -10 -300 -24 -386 -8 -24 -22 -32 -30 -18 -44 -16 -44 6 -28 16 -30 20 -24 46 -14 64 4 58 12 46 66 114 34 56 30 78 12 50 8 70 -2 54 -8 64 -22 66 -24 56 -36 66 -28 66 -12 70 0 48 0 38 -12 28 -22 24 -30 18 -70 20 -48 42 -22 36 -8 32 -12 62 -2 70 0 50 4 54 8 58 24 72 62 132 42 102 22 86 10 78 -4 74 -4 46 2 98 4 26 8 46 26 80 24 50 32 56 52 82 36 64 26 68 28 100 10 76 4 84 -2 78 -10 70 -16 94 -10 32 -10 30 2 26 8 28 20 30 22 20 54 42 26 32 24 44 34 160 0 42 -16 48 -34 64 -112 218 -26 66 -22 78 -8 56 -4 50 10 112 30 114 18 70 20 66 24 82 40 88 56 102 40 58 50 64 70 82 90 80 86 56 178 126 50 20 32 -10 30 -18 18 -32 -2 -32 -46 -208 -90 -430 -48 -164 -42 -136',
 miami:'410 256 8 18 -4 18 -12 24 -86 64 -28 30 -10 52 10 56 -8 70 -22 44 -80 62 -90 32 -58 12 -86 2 -68 -12 -80 -36 -402 -240 -58 -34 -30 -6 -34 -2 -34 4 -44 14 -36 20 -38 30 -38 26 -52 8 -44 -4 -50 -24 -46 -42 -42 -40 -48 -24 -48 -10 -58 10 -54 18 -46 20 -34 32 -32 50 -12 52 2 44 10 30 16 20 32 18 40 0 50 -10 54 0 114 24 208 42 214 -6 328 -14 92 28 112 40 90 32 122 38 126 22 126 0 134 -20 120 -44 278 -100 162 -62 78 -34 198 -106 106 -68 22 -28 -8 -24 -18 -18 -50 -30 -34 -26 -18 -38 -4 -38 10 -48 28 -26 30 -12 92 6 46 -6 20 -14 30 -30 48 -84 -2 -20 -24 -8 -20 -16 -2 -32 38 -122 -2 -22 -18 -14 -96 -8 -1382 -48 -1100 -50 -34 8 -6 26 12 30 38 34 58 46 64 34 52 12 46 -2 56 -22 132 -60 72 -20 90 -8 90 12 84 36',
 madrid:'-374 66 -22 14 -4 84 -12 14 -60 10 -70 12 -62 -4 -76 -32 -54 -52 -288 -458 -156 -242 -46 -96 -28 -64 -14 -40 -32 -122 -16 -130 6 -98 14 -106 36 -100 38 -62 14 -20 0 -18 -22 -12 -16 -16 2 -22 14 -20 10 -26 -6 -48 -26 -90 -22 -62 -32 -50 -26 -36 -16 -44 -38 -154 -20 -58 -26 -28 -2 -20 22 -18 40 -30 20 -34 0 -34 -12 -42 -62 -114 -6 -30 -2 -214 6 -84 26 -36 54 -42 60 -48 24 -48 -2 -56 -8 -34 -74 -178 -6 -58 4 -62 26 -54 40 -46 58 -30 64 -10 70 4 68 34 66 58 38 66 12 78 -6 70 -26 74 -42 70 -20 36 -204 252 -100 156 -10 26 8 38 44 42 144 100 60 52 26 44 12 44 0 220 8 42 24 50 34 52 36 42 52 30 58 20 274 0 46 -22 48 -26 24 -6 20 18 74 110 94 162 18 42 24 34 42 26 42 8 160 -20 78 0 76 28 52 50 26 48 88 494 8 62 12 28 32 4 46 -34 30 -8 190 -22 16 18 38 124 40 162 36 218 4 56 -32 36 -48 10',
 baku:'302 -128 16 -14 10 -18 2 -18 -6 -26 -78 -170 -86 -188 -86 -194 -14 -8 -18 -4 -288 116 -352 136 -482 214 -414 190 -36 20 -6 44 154 374 -2 26 -106 48 -208 88 -140 84 -80 52 -36 42 2 44 20 54 -6 26 -28 26 -270 204 -190 146 -80 58 -26 22 -24 0 -22 -24 -102 -296 -18 -46 -16 -8 -26 10 -34 -20 -28 -12 -50 2 -30 -4 -14 -12 -8 -30 -20 -58 -20 -28 -28 2 -120 42 -108 44 -238 112 -176 106 -42 32 -26 50 -46 158 -56 192 -2 36 24 396 -2 38 8 20 402 210 72 32 78 40 54 22 28 -6 26 -40 52 -96 56 -106 54 -100 14 -20 292 -264 40 -38 26 -60 32 -198 10 -42 24 -34 50 -38 396 -306 74 -52 44 -26 130 -60 282 -118 270 -118 268 -116 208 -88 468 -198',
 singapore:'-42 -304 -20 -238 -8 -28 -12 -18 -24 -10 -50 4 -38 -10 -46 -22 -20 -18 -12 -14 -10 -16 -22 -24 -20 -6 -20 2 -26 26 -18 42 -12 108 0 48 6 38 12 30 18 38 62 174 22 110 6 78 -6 34 -18 36 -32 20 -36 18 -28 6 -728 -44 -60 -10 -84 -32 -516 -298 -18 -10 -30 -14 -18 6 -18 26 -96 164 -74 142 -12 24 -14 4 -16 -10 -184 -192 -44 -30 -36 -22 -40 8 -12 10 -30 26 -30 56 -176 316 -136 242 -34 58 2 30 4 36 12 24 34 30 44 30 34 22 42 14 22 8 6 14 -12 24 -6 20 -2 28 18 58 16 24 28 26 44 40 88 70 18 20 18 36 24 34 22 30 10 4 20 0 16 -4 14 -10 8 -10 6 -10 100 -508 48 -252 20 -84 36 -112 12 -12 20 -14 26 -4 20 4 16 12 86 74 202 176 50 26 50 12 68 8 572 32 204 10 40 2 38 2 8 12 -2 22 2 38 14 36 18 20 22 14 36 8 274 30 180 10 38 2 18 -2 12 -8 14 -16 70 -108 14 -24 6 -28 -6 -56',
 mexico:'716 100 234 30 244 22 118 14 304 44 532 78 108 22 20 6 10 10 4 12 2 14 -20 130 2 12 6 10 56 30 16 8 8 14 0 12 -10 82 -18 74 -26 70 -32 64 -244 412 -292 458 -18 32 -2 18 2 16 10 12 86 52 10 10 0 12 -6 12 -14 14 -164 122 -16 8 -14 2 -12 -4 -30 -20 -4 -12 0 -26 74 -578 -2 -18 -6 -18 -12 -12 -18 -14 -86 -52 -32 -28 -18 -20 -18 -36 -20 -52 -20 -30 -22 -22 -26 -16 -34 -16 -268 -40 -30 -10 -18 -16 -8 -10 -8 -14 -34 -108 -12 -22 -18 -18 -42 -26 -200 -108 -58 -24 -82 -20 -666 -96 -14 -6 -8 -8 -6 -12 -2 -18 -10 -172 -14 -118 -6 -12 -8 -10 -14 -6 -18 2 -18 16 -24 36 -14 10 -16 6 -18 0 -22 -10 -24 -12 -24 -8 -114 -12 -18 -6 -8 -6 -8 -14 -2 -14 8 -32 16 -44 22 -36 30 -42 36 -30 46 -22 42 -12 42 0 60 6',
 lusail:'-310 -566 -122 -218 -8 -42 6 -42 16 -34 24 -24 36 -22 44 -6 40 6 310 188 28 8 40 2 44 -14 36 -34 22 -36 4 -38 -6 -268 4 -36 12 -32 14 -30 22 -26 440 -486 24 -20 38 -10 36 -4 38 10 28 16 130 126 16 26 6 36 -2 32 -8 30 -20 28 -286 314 -12 22 0 26 6 22 14 16 20 12 30 4 18 -6 26 -10 502 -200 32 -4 40 6 34 14 28 28 16 34 6 32 0 30 -10 28 -20 32 -18 16 -38 32 -44 50 -36 50 -30 52 -26 64 -12 42 -16 74 -12 32 -22 28 -22 16 -32 14 -284 70 -24 14 -20 16 -10 28 -6 28 6 40 30 42 54 52 82 62 84 50 88 30 86 18 86 8 92 -10 426 -46 38 8 46 22 34 26 32 44 98 182 8 32 0 28 -4 30 -20 38 -154 248 -18 18 -28 12 -30 10 -40 -2 -490 -98 -34 0 -34 10 -30 20 -20 26 -342 660 -26 30 -32 20 -44 8 -34 -4 -34 -14 -34 -30',
 yasmarina:'480 -64 24 -10 20 -18 14 -28 2 -28 -8 -28 -76 -326 -14 -34 -18 -26 -30 -26 -24 -12 -136 -42 -46 -24 -34 -22 -30 -28 -22 -28 -18 -22 -20 -50 -8 -36 0 -42 8 -48 16 -50 34 -130 12 -96 0 -68 -6 -60 -38 -302 -24 -192 -6 -22 -4 -18 -14 -18 -24 -20 -16 -6 -16 -2 -16 4 -18 6 -14 12 -8 14 -8 20 -30 88 -30 128 -240 712 -92 276 -52 154 -40 120 -40 148 -86 274 -82 246 -8 24 -4 18 4 10 8 10 20 0 78 -8 16 0 14 16 44 164 8 30 28 68 24 50 54 78 62 70 76 66 326 258 76 60 58 42 78 50 66 38 110 52 98 44 148 70 62 26 36 0 38 -8 34 -20 18 -18 12 -16 12 -26 8 -24 4 -24 -4 -38 -8 -28 -10 -26 -16 -24 -24 -22 -28 -20 -30 -12 -42 -6 -344 -28 -42 -6 -18 -4 -20 -6 -184 -116 -20 -14 -12 -16 -14 -34 -42 -200 2 -16 10 -10 16 -4 152 -24 18 -8 12 -6 12 -12 12 -22 4 -28 0 -140 -12 -22 -12 -16 -22 -8 -28 -6 -26 -2 -32 -2 -34 2 -320 50 -26 2 -36 -2 -34 -6 -24 -8 -16 -14 -16 -16 -88 -160 -44 -72 -10 -22 -6 -28 -2 -26 -2 -28 6 -20 12 -16 14 -6 34 -6',
 istanbul:'452 -100 36 -16 16 -32 -4 -26 -30 -120 -18 -64 0 -48 12 -68 42 -72 68 -64 136 -80 78 -34 98 -32 180 -34 114 -6 64 0 92 14 40 -6 42 -20 42 -40 20 -48 10 -48 -20 -148 4 -30 22 -18 32 0 96 10 86 0 46 -10 20 -24 4 -28 -24 -130 -14 -30 -30 -22 -736 -374 -48 -36 -16 -32 2 -34 8 -28 22 -22 62 -36 52 -14 46 -2 224 40 186 44 94 28 46 10 28 -8 148 -80 18 -26 46 -142 0 -34 -14 -32 -56 -96 -50 -58 -76 -74 -36 -16 -52 -4 -72 10 -934 276 -54 30 -18 24 2 32 34 56 24 46 0 52 -298 918 -36 46 -58 54 -1204 650 -22 24 -4 32 4 30 26 32 26 10 80 -8 22 10 12 16 -2 38 -24 138 4 28 18 18 28 0',
 portimao:'-178 -610 -40 -144 -2 -18 10 -18 18 -18 24 -16 112 -82 80 -56 26 -8 22 2 252 62 14 12 6 14 2 14 -4 16 -16 14 -144 86 -22 18 -18 26 -6 16 -8 26 4 44 276 966 16 42 18 16 20 0 18 -10 12 -18 2 -38 30 -284 4 -56 -6 -66 -14 -44 -18 -42 -140 -266 -8 -30 4 -32 10 -28 24 -34 108 -128 16 -6 18 -4 26 6 22 16 12 18 84 584 6 26 14 34 12 24 32 34 42 30 286 146 24 24 28 38 26 68 4 28 -4 22 -10 14 -18 16 -306 94 -20 10 -28 24 -32 34 -22 40 -10 48 -36 244 2 24 12 16 20 20 30 4 24 -6 12 -8 190 -230 28 -14 28 -6 38 10 30 26 22 30 10 22 8 44 0 26 -6 30 -14 30 -38 52 -194 232 -40 34 -38 26 -30 14 -46 16 -44 8 -54 0 -42 -6 -44 -12 -42 -20 -44 -24 -34 -34 -30 -34 -32 -46 -330 -1144',
 sepang:'-600 50 -28 -2 -24 -14 -18 -18 -10 -24 0 -28 10 -28 24 -22 30 -10 38 8 68 24 22 -4 20 -18 6 -24 -6 -30 -20 -32 -46 -58 -20 -34 -14 -42 -6 -40 0 -48 12 -116 18 -54 28 -56 30 -36 44 -40 46 -30 50 -18 274 -90 206 -80 138 -60 88 -40 32 -12 22 0 20 14 6 24 40 212 22 110 34 134 24 50 26 38 46 36 46 24 46 12 44 2 52 -8 52 -20 36 -26 72 -78 36 -20 56 -20 48 -2 46 6 38 16 34 28 402 458 4 22 -10 26 -68 154 -22 14 -24 6 -368 22 -346 40 -190 30 -18 16 -6 24 16 26 136 76 28 28 22 44 10 46 -2 66 -8 54 -12 54 -34 68 -48 70 -26 16 -26 6 -28 -6 -22 -16 -424 -346 -30 -12 -38 -2 -40 12 -154 78 -42 12 -48 8 -44 -2 -80 -14 -54 -22 -36 -28 -46 -62 -18 -46 -2 -30 20 -30 42 -18 1676 -308 24 -20 18 -42 -8 -34 -32 -30 -50 -8',
 hockenheim:'-118 -242 -116 -214 -4 -18 6 -16 52 -120 26 -54 26 -48 28 -42 28 -38 52 -60 114 -116 350 -366 14 -6 20 -4 16 8 18 16 18 30 14 38 2 32 0 44 4 24 4 22 16 28 16 22 28 20 82 50 88 50 92 46 86 40 66 28 82 28 80 22 70 16 94 18 66 8 76 6 64 2 82 -4 80 -10 82 -14 92 -24 170 -58 562 -212 18 -4 16 4 10 12 2 14 -4 14 -10 10 -216 140 -450 296 -32 14 -36 2 -494 -62 -22 0 -14 14 -10 26 -2 44 4 56 14 44 24 42 28 40 12 22 4 22 0 22 -6 22 -14 30 -18 24 -24 22 -42 36 -240 158 -282 184 -26 14 -30 10 -24 2 -30 -4 -26 -6 -24 -10 -24 -16 -26 -22 -32 -40 -254 -298 -18 -16 -22 -10 -24 -2 -22 2 -20 10 -16 14 -12 20 -8 22 0 22 4 26 42 128 10 22 14 22 24 18 24 12 50 20 26 14 18 16 22 26 64 90 10 26 6 18 -2 18 -6 20 -16 20 -24 22 -96 68 -32 18 -24 4 -24 0 -30 -6 -26 -18 -24 -24 -22 -30 -18 -34',
 nurburgring:'-556 566 -116 112 -56 44 -54 40 -120 82 -26 4 -16 -8 -8 -20 6 -30 16 -62 28 -56 52 -96 4 -24 0 -28 -10 -32 -22 -28 -22 -20 -26 -14 -32 -6 -20 2 -128 18 -58 16 -52 16 -38 24 -20 18 -10 20 0 30 6 28 26 24 34 10 62 -2 32 0 20 10 18 22 4 24 -4 62 -10 92 -26 148 -14 74 -14 66 -12 42 -50 152 -44 146 -14 44 -4 22 -2 22 8 28 10 24 14 24 24 22 16 10 66 32 80 38 24 16 12 20 6 18 2 22 -2 12 -8 26 -26 26 -100 52 -132 74 -64 42 -64 44 -96 90 -52 50 -48 60 -48 60 -42 62 -76 130 -26 26 -26 10 -24 0 -26 -8 -24 -16 -14 -24 -6 -26 0 -26 10 -24 42 -42 328 -326 38 -40 14 -22 14 -30 10 -38 2 -48 -8 -42 -22 -68 -6 -34 0 -58 10 -46 144 -450 64 -196 20 -78 -4 -26 -14 -28 -12 -14 -16 -8 -248 -110 -28 -24 -14 -24 -10 -28 -2 -40 6 -26 16 -30 34 -44 210 -254 208 -254 24 -18 28 -20 40 -18 150 -44 664 -174 8 -8 0 -12 -6 -22 -6 -26 6 -18 28 -16 112 -50 70 -20 242 -56 34 0 32 16 24 26 12 22 4 24 0 32 -10 32 -318 324',
 mugello:'68 -152 64 -130 128 -218 102 -178 90 -202 122 -310 18 -32 20 -18 22 -14 40 -6 36 6 28 16 22 26 14 30 2 60 -8 62 -34 176 0 22 4 20 12 22 18 20 50 28 80 54 18 24 10 32 4 26 -2 28 -10 32 -18 32 -356 540 -8 20 -2 20 0 18 4 16 12 30 36 78 8 26 0 22 -4 24 -8 22 -10 18 -28 36 -338 412 -14 14 -20 12 -20 10 -16 4 -20 0 -180 0 -24 4 -40 14 -30 20 -22 20 -20 26 -18 32 -12 32 -82 230 -12 34 -14 34 -24 34 -20 26 -30 24 -30 18 -38 12 -38 4 -38 -2 -50 -10 -24 -6 -28 -10 -158 -84 -26 -16 -28 -30 -18 -28 -16 -32 -8 -42 0 -30 6 -58 98 -502 6 -20 14 -24 22 -16 20 -12 36 -6 118 0 24 -4 22 -10 20 -16 26 -30 14 -38 168 -590 10 -28 22 -32 24 -22 24 -16 28 -6 30 0 36 8 32 22 24 28 12 28 6 38 -6 36 -16 42 -48 74 -106 132 -10 18 -6 22 -2 28 0 126 -6 20 -22 38 -464 624 -10 22 -12 30 -4 24 0 46 8 28 22 36 26 24 42 22 32 4 46 -4 42 -16 38 -26 38 -38 40 -60 138 -306',
 paulricard:'-172 -130 -150 -116 -156 -114 -136 -106 -104 -80 -14 -10 -24 -6 -26 -2 -24 0 -20 2 -16 6 -18 14 -14 16 -14 22 -16 14 -20 14 -24 8 -22 4 -26 -2 -30 -14 -104 -56 -28 -16 -20 -14 -48 -50 -34 -34 -56 -42 -70 -56 -52 -36 -42 -26 -36 -20 -36 -18 -66 -28 -78 -32 -84 -48 -104 -62 -16 -14 -12 -10 -6 -14 -2 -12 0 -14 8 -50 2 -18 -2 -12 -2 -14 -8 -18 -8 -14 -12 -14 -16 -14 -22 -8 -26 -4 -26 0 -90 14 -26 2 -14 -4 -8 -8 -4 -12 0 -8 4 -18 46 -134 6 -12 8 -12 16 -12 14 -10 20 -6 20 -4 16 2 28 8 30 12 26 16 28 22 30 28 16 16 14 24 16 20 12 20 10 18 38 92 8 16 8 16 10 12 6 10 16 12 16 8 170 64 728 270 244 92 604 226 192 70 16 4 18 -4 14 -10 66 -62 14 -10 14 -8 14 0 20 4 20 12 12 12 50 76 16 16 32 22 176 122 24 12 26 12 208 80 236 86 198 74 204 78 174 66 20 10 22 12 24 14 26 22 24 24 20 24 18 24 12 24 10 30 10 30 4 20 2 24 0 30 2 438 -2 20 -2 22 -6 22 -10 20 -12 24 -16 18 -14 18 -18 12 -18 14 -26 12 -26 8 -28 6 -28 2 -26 -4 -30 -8 -30 -14 -28 -20 -22 -18 -16 -20 -10 -16 -6 -18 -2 -18 2 -20 6 -18 14 -34 30 -54 28 -48 32 -42 92 -120 12 -18 12 -24 8 -22 6 -24 0 -34 -4 -26 -6 -18 -6 -16 -12 -16 -18 -16 -20 -10 -20 -6 -20 2 -20 6 -22 10 -24 16 -38 20 -44 18 -44 14 -44 12 -44 6 -58 0 -54 -4 -46 -12 -48 -12 -46 -20 -46 -26 -42 -34 -38 -34 -38 -42 -20 -18 -24 -16 -32 -10 -32 -2 -30 2 -30 8 -26 16 -24 20 -16 20 -10 16 -6 14 -4 26 -4 130 -2 12 -8 10 -10 6 -16 0 -14 -4 -246 -190',
 magnycours:'308 -250 24 -42 12 -32 4 -114 -2 -146 -10 -26 -30 -56 -14 -66 2 -46 6 -22 18 -48 28 -38 34 -28 28 -20 46 -16 48 -6 40 0 50 16 36 22 24 26 30 44 70 144 32 86 18 66 8 52 32 510 0 52 -8 100 -14 82 -182 666 -10 20 -20 2 -14 -8 -8 -18 -28 -194 38 -262 6 -34 -12 -534 2 -16 14 -18 40 -38 18 -26 16 -44 4 -40 -2 -82 -18 -110 -30 -106 -24 -40 -32 -30 -38 -14 -44 10 -22 22 -12 20 0 30 8 26 42 64 10 24 10 46 2 52 -10 52 -46 146 -10 42 -6 42 6 642 -10 22 -80 90 -8 20 -2 62 0 38 8 76 10 44 56 186 -6 12 -38 12 -40 -4 -38 -16 -54 -38 -50 -46 -54 -64 -200 -230 -48 -46 -78 -60 -74 -34 -306 -102 -8 -10 -2 -18 34 -62 70 -80 22 -14 18 12 14 12 16 2 48 -34',
 estoril:'-342 752 -14 14 -26 6 -20 -4 -20 -16 -70 -114 -126 -110 -102 -82 -20 -26 -8 -22 4 -34 50 -170 66 -188 16 -20 26 -12 32 4 28 16 20 28 6 34 -6 64 -52 210 4 26 4 24 18 24 26 16 24 4 32 -4 28 -18 18 -26 8 -26 94 -458 10 -20 16 -22 568 -718 12 -28 0 -22 -6 -22 -18 -28 -20 -14 -32 -14 -34 -6 -34 0 -28 6 -32 14 -24 20 -420 520 -20 12 -30 8 -22 -2 -26 -8 -18 -14 -20 -20 -14 -30 -10 -34 -50 -416 0 -26 6 -26 10 -28 26 -26 40 -26 114 -44 140 -38 64 0 118 36 34 2 28 -14 24 -34 44 -124 28 -36 42 -34 42 -22 62 -10 50 8 58 22 46 34 36 42 24 40 14 56 4 46 -6 52 -20 52',
 sochi:'-218 334 -48 50 -68 52 -72 40 -106 32 -278 74 -414 112 -442 116 -30 -2 -10 -8 -6 -28 -12 -38 -18 -30 -200 -194 -72 -52 -90 -36 -106 -8 -104 20 -88 46 -70 64 -42 62 -34 78 -12 82 6 92 24 78 124 258 4 28 -12 24 -28 20 -662 392 -20 10 -32 0 -24 -14 -14 -20 -164 -364 -16 -62 -4 -50 6 -56 42 -212 8 -18 16 -8 20 -6 540 -80 12 -6 14 -10 8 -14 34 -134 4 -18 2 -26 -4 -22 -166 -470 0 -18 6 -18 12 -16 18 -12 168 -68 78 -18 72 -14 100 -8 88 2 102 10 94 18 166 28 90 22 90 32 100 40 338 154 92 32 86 18 92 8 98 -4 90 -16 138 -40 26 6 10 18 42 146 22 20 34 14 36 -4 54 -12 60 -30 54 -48 44 -62 98 -140 4 -16 -2 -14 -18 -14 -88 -66 -16 -24 -6 -32 10 -30 142 -218 126 -206 102 -156 22 -14 30 8 226 100 22 12 8 20 -6 20',
 indianapolis:'-14 -1290 6 -20 10 -10 16 -4 38 -2 56 0 24 -2 20 -8 18 -10 16 -20 12 -24 2 -22 0 -26 -8 -70 0 -26 4 -22 10 -44 24 -46 26 -36 20 -20 32 -22 60 -32 72 -32 18 -4 24 0 16 8 34 22 24 30 8 14 10 24 2 22 2 62 0 90 2 70 -2 18 -8 24 -12 26 -20 22 -242 174 -24 26 -14 34 -2 18 4 30 6 20 22 28 20 18 20 12 26 10 26 4 26 -2 34 -10 84 -56 18 -10 18 -2 18 0 26 12 24 22 20 40 8 22 2 20 12 1038 2 26 4 6 8 20 16 22 24 20 12 6 30 12 22 4 18 2 72 -4 32 0 24 2 26 12 16 10 14 16 8 14 8 20 6 20 10 20 8 14 16 12 16 8 18 6 16 2 26 0 146 -10 20 6 18 12 8 14 8 16 16 52 8 50 0 28 -2 26 -18 114 -22 150 -10 32 -14 36 -30 48 -32 44 -34 30 -56 38 -62 28 -46 12 -60 8 -158 14 -204 8 -118 4 -46 -6 -48 -10 -34 -10 -22 -8 -58 -28 -36 -22 -60 -46 -34 -38 -20 -20 -26 -34 -44 -70 -28 -72 -14 -72 -4 -42 -4 -62',
 watkins:'44 -660 12 -28 28 -24 40 -6 40 2 466 86 62 28 52 32 48 52 36 60 22 54 14 54 6 40 14 124 14 48 22 48 38 56 44 50 150 122 60 70 44 62 32 64 38 110 14 88 6 80 52 1554 -4 40 -12 40 -16 36 -24 34 -32 30 -44 28 -50 18 -46 4 -54 -2 -48 -14 -48 -28 -40 -36 -332 -404 -40 -22 -32 -8 -50 0 -54 20 -32 26 -24 36 -12 26 -6 62 32 620 -8 32 -16 34 -18 20 -28 18 -40 10 -40 0 -38 -16 -30 -26 -24 -34 -18 -34 -6 -42 -90 -1068 8 -34 20 -26 32 -22 32 -4 46 4 50 16 368 174 38 2 30 -4 36 -24 26 -30 20 -42 2 -38 -134 -570 -22 -36 -26 -30 -36 -28 -40 -12 -24 -6 -436 -26 -48 -26 -32 -34 -24 -48 -8 -54',
 kyalami:'334 -370 46 -34 560 -364 64 -54 12 -24 -8 -32 -22 -22 -14 -8 -198 -40 -30 -16 -26 -22 -72 -138 -44 -38 -114 -66 -22 -6 -28 6 -20 14 -162 226 -378 522 -38 36 -52 30 -58 20 -52 4 -54 -8 -52 -18 -42 -28 -36 -32 -218 -308 -26 -16 -28 -8 -34 0 -32 12 -24 24 -260 358 -12 26 -6 28 0 32 4 32 10 26 30 50 10 32 2 34 -4 32 -10 34 -16 32 -20 28 -20 20 -40 30 -20 12 -264 104 -28 2 -158 16 -222 68 -26 18 -10 30 0 28 18 28 82 46 48 12 42 -4 576 -260 44 -26 48 -42 40 -50 30 -64 12 -50 26 -204 24 -84 62 -140 34 -22 38 4 36 30 48 100 42 62 46 50 84 72 82 60 10 26 2 28 44 446 14 28 26 8 32 -2 36 -32',
 buenosaires:'306 -456 86 -110 32 -18 42 6 36 30 28 42 6 36 0 194 -10 40 -32 46 -264 278 -10 32 -4 22 8 24 14 22 32 20 26 4 28 -4 344 -178 24 -32 10 -24 10 -44 -6 -50 -30 -62 -10 -38 -4 -32 18 -164 16 -46 42 -46 54 -18 54 0 50 20 40 36 22 60 -2 34 -94 864 -22 56 -36 60 -36 42 -54 40 -74 36 -388 56 -40 -8 -22 -14 -14 -32 8 -38 18 -26 32 -12 138 -16 26 -14 32 -34 26 -18 36 -6 98 -8 34 -16 24 -32 14 -34 8 -160 -8 -34 -18 -26 -24 -16 -30 -6 -32 0 -566 300 -16 24 -4 26 12 20 24 24 34 22 12 24 -14 34 -70 80 -32 28 -46 18 -568 76 -30 -2 -22 -28 -6 -38 12 -32 24 -22 50 -30 26 -2 28 20 22 4 30 -8 28 -20 36 -38 92 -124',
 jacarepagua:'474 4 66 8 50 22 44 48 26 46 14 52 0 58 -12 56 -36 44 -36 38 -48 18 -26 2 -262 -6 -46 16 -26 26 -20 30 -8 38 -2 314 12 36 20 28 24 24 42 24 38 8 46 2 34 -2 54 -30 298 -208 124 -124 26 -28 4 -22 0 -344 16 -36 44 -22 56 -6 68 28 46 16 46 4 38 -30 26 -54 -2 -54 -28 -48 -42 -34 -38 -14 -344 -72 -944 -18 -598 18 -56 20 -46 32 -34 42 -18 48 -14 50 0 42 6 48 8 44 20 40 28 40 38 34 42 28 64 20 82 20 62 18 22 22 24 38 4 34 -6 42 -54 292 -2 30 0 38 8 28 16 34 18 28 22 18 250 190 28 12 34 0 38 -10 32 -20 30 -40 10 -32 10 -668 -12 -32 -22 -20 -36 -20 -548 -130 -32 -28 -20 -36 -8 -38 14 -42 18 -34 32 -26 48 -14',
 adelaide:'-161 -150 -162 -149 -43 -36 -41 -25 -94 -19 -109 -38 -106 -21 -215 37 -210 67 -65 19 -31 7 -24 3 -24 -3 -21 -11 -17 -17 -13 -25 -24 -125 -9 -39 -7 -23 -11 -21 -17 -17 -22 -10 -23 -3 -32 5 -101 39 -31 9 -23 4 -24 0 -23 -7 -19 -15 -16 -22 -41 -125 -9 -31 -4 -24 0 -24 9 -22 16 -17 24 -15 212 -58 216 -46 215 -43 216 -43 217 -39 147 -5 207 72 193 105 192 108 66 38 24 15 19 14 15 18 7 23 -9 22 -20 13 -23 6 -80 -1 -63 4 -60 23 -77 57 -25 21 -16 17 -13 21 -5 23 1 24 13 37 70 107 175 132 118 75 70 71 81 182 10 38 5 24 1 23 -8 23 -18 15 -23 5 -24 -6 -24 -13 -160 -151',
 aintree:'139 -171 138 -171 138 -172 137 -172 112 -130 83 -69 87 -40 102 -13 212 54 206 79 169 73 43 21 27 17 22 23 14 28 4 32 -7 31 -137 171 -146 165 -143 167 -102 123 -28 34 -21 34 -8 35 3 36 13 29 21 24 27 17 218 16 220 0 96 0 36 -1 28 -4 25 -12 21 -18 13 -25 11 -54 -5 -220 -6 -164 1 -56 11 -47 21 -39 31 -30 36 -17 40 -6 205 75 198 96 198 97 176 86 63 35 43 41 30 47 14 54 -4 56 -37 92 -102 117 -97 64 -213 48 -220 2 -220 0 -220 0 -220 0 -220 0 -220 -1 -220 -2 -220 -15 -79 -6 -197 62 -98 34 -220 5 -144 -5 -32 -2 -24 -3 -22 -7 -19 -15 -13 -20 -6 -23 49 -209 114 -187',
 anderstorp:'-92 2 -52 -5 -41 -13 -36 -25 -24 -32 -13 -38 0 -40 14 -37 25 -31 37 -23 218 -32 219 -21 219 -11 220 -4 220 4 220 6 220 10 220 19 207 21 47 6 39 11 33 22 29 37 17 49 18 220 3 76 -7 51 -16 41 -26 30 -33 22 -218 18 -220 0 -220 1 -132 0 -64 -6 -46 -14 -37 -23 -27 -30 -16 -36 -3 -40 10 -38 22 -33 31 -25 45 -16 76 -3 217 37 210 26 68 2 47 -7 41 -17 32 -29 23 -38 8 -39 -3 -32 -11 -29 -20 -25 -31 -19 -217 -19 -221 0 -220 -1 -200 -1 -52 2 -39 7 -25 11 -23 17 -15 23 -7 27 2 44 39 138 12 67 -4 68 -20 56 -34 49 -53 36 -57 18 -52 0 -52 -18 -48 -36 -32 -46 -16 -53 3 -76 28 -70 21 -34 13 -20 10 -22 3 -23 -8 -23 -17 -16 -22 -9 -28 -3 -220 4',
 brandshatch:'192 -81 83 -26 60 -10 64 0 55 8 46 23 35 33 24 41 21 81 4 220 -13 147 -3 28 -4 24 -10 22 -16 17 -21 12 -23 6 -23 -4 -19 -15 -12 -20 -6 -23 -1 -160 -5 -76 -27 -83 -10 -26 -10 -22 -15 -19 -20 -13 -23 -5 -24 2 -168 38 -204 80 -107 54 -40 26 -35 33 -17 27 -10 22 -6 23 1 23 7 32 14 28 23 22 43 21 212 59 116 32 198 94 194 103 195 103 194 104 59 33 49 41 34 45 20 56 0 64 -75 206 -86 203 -14 33 -10 21 -15 19 -20 14 -22 6 -132 14 -52 4 -51 -8 -156 -63 -75 -36 -124 -129 -21 -25 -17 -22 -10 -26 -1 -28 13 -115 59 -212 11 -42 5 -24 1 -24 -6 -23 -14 -19 -19 -14 -204 -84 -204 -82 -204 -82 -78 -31 -37 -15 -30 -20 -22 -28 -21 -52 -5 -60 14 -74 51 -113 61 -78 183 -120 201 -90',
 bugatti:'-179 129 -176 130 -181 125 -191 111 -200 90 -137 29 -135 -11 -176 -65 -49 -17 -35 -7 -36 2 -33 14 -29 21 -30 20 -34 10 -99 -10 -169 -63 -136 -28 -112 0 -64 -7 -48 -19 -37 -24 -26 -30 -14 -33 -3 -36 8 -38 21 -35 30 -25 75 -27 219 10 212 56 82 20 39 8 32 0 27 -8 23 -15 18 -21 11 -30 -1 -32 -10 -30 -34 -45 -98 -67 -214 -46 -219 -16 -220 -10 -48 -3 -35 -7 -26 -12 -21 -18 -13 -20 -6 -23 0 -24 9 -22 15 -18 23 -16 50 -14 219 13 220 20 219 11 220 4 220 3 140 -1 52 -3 42 -12 38 -23 28 -33 27 -54 36 -47 92 -56 207 -76 152 -60 50 -16 39 -7 36 3 33 14 26 24 17 32 8 39 -3 48 2 44 14 37 24 32 33 22 50 14 98 -14 135 -69 36 -19 22 -9 23 -5 24 2 22 10 21 18 15 24 9 26 0 28 -11 30 -26 35 -177 130',
 caesars:'213 -54 217 -34 155 -22 47 -11 30 -11 23 -14 19 -21 11 -26 3 -27 -8 -35 -16 -32 -24 -27 -32 -17 -191 -12 -79 6 -73 21 -182 123 -74 48 -30 19 -30 12 -32 2 -31 -8 -21 -11 -17 -17 -10 -21 -3 -24 5 -31 49 -86 134 -150 59 -53 60 -32 66 -14 167 36 122 60 41 18 26 8 24 2 23 -5 21 -12 18 -21 12 -30 3 -31 -8 -35 -17 -32 -26 -25 -210 -57 -183 -18 -96 9 -71 25 -140 107 -42 43 -20 19 -20 14 -22 9 -23 0 -22 -9 -17 -17 -8 -22 -1 -24 92 -198 68 -99 64 -65 44 -28 45 -17 48 -1 141 43 152 88 39 21 22 10 23 6 23 -1 22 -11 16 -17 10 -22 2 -24 -5 -31 -31 -69 -51 -56 -61 -37 -217 -35 -148 -5 -79 12 -73 31 -122 103 -79 101 -53 124 -19 219 2 220 2 152 3 52 12 46 18 31 26 25 32 15 56 7',
 zolder:'-216 -43 -192 -38 -83 -9 -52 6 -42 14 -35 26 -31 46 -30 152 -4 172 -12 71 -20 52 -28 39 -38 28 -46 14 -52 -1 -66 -26 -85 -73 -59 -95 -26 -100 33 -216 32 -124 24 -67 37 -52 51 -38 61 -20 218 20 217 38 216 39 217 36 174 28 40 6 28 2 27 -5 24 -14 67 -44 212 -56 204 -69 113 -61 108 -117 75 -150 16 -37 13 -24 19 -20 25 -13 23 -7 21 -11 17 -17 18 -31 18 -26 26 -19 34 -11 95 2 66 18 57 36 45 56 42 214 27 185 87 202 65 124 17 32 9 22 4 23 -4 24 -13 19 -21 12 -23 5 -143 -12 -220 -6 -217 -37 -216 -41 -166 -28 -39 -6 -24 -1 -24 3 -22 10 -17 17 -14 24 -12 20 -17 17 -21 12 -27 5 -216 -36 -216 -43',
 jerez:'-99 -197 -95 -198 -51 -109 -20 -52 -7 -39 2 -36 13 -34 23 -27 34 -20 70 -17 184 1 44 1 31 4 23 8 20 14 14 19 7 22 -1 24 -10 22 -17 22 -47 37 -38 46 -31 82 -5 163 24 101 48 83 54 53 208 66 220 8 139 13 70 16 54 26 42 38 29 51 11 59 -13 83 -46 88 -161 149 -166 145 -166 145 -166 143 -167 144 -51 39 -24 14 -22 10 -23 5 -24 -4 -20 -12 -15 -18 -7 -23 0 -24 10 -34 92 -155 47 -101 14 -95 -13 -91 -120 -182 -75 -89 -56 -51 -68 -34 -67 -10 -63 10 -60 31 -55 57 -60 210 -14 78 -31 70 -32 40 -36 26 -37 14 -40 1 -46 -14 -55 -33 -32 -24 -22 -27 -14 -38 -1 -47 77 -205 55 -120 18 -36 15 -24 20 -19 25 -12 28 -3 36 0 35 -8 33 -22 48 -48 57 -37 77 -19 87 8 94 42 149 161 136 173 52 56 26 25 22 16 23 9 23 3 24 -4 20 -13 13 -19 6 -23 -1 -24 -87 -202 -97 -198',
 jarama:'-220 2 -220 8 -92 7 -36 2 -23 -2 -24 -6 -20 -13 -13 -19 -4 -24 3 -23 12 -26 24 -26 199 -93 128 -55 85 -24 83 -1 117 40 96 65 46 25 33 12 32 4 28 -4 21 -10 18 -16 12 -20 4 -24 -5 -23 -12 -21 -26 -24 -35 -19 -21 -12 -19 -15 -13 -20 -4 -23 8 -22 19 -14 23 -5 36 2 149 59 74 29 67 8 67 -12 171 -135 138 -172 108 -117 105 -79 148 -48 115 -35 115 -78 36 -31 31 -19 27 -8 23 -2 24 5 21 12 15 18 10 22 5 35 -8 47 -34 63 -118 113 -198 93 -164 53 -110 56 -83 81 -86 166 -20 44 -7 23 -4 24 2 23 11 21 19 16 22 9 28 2 35 -8 95 -71 149 -162 60 -65 35 -32 27 -18 30 -10 32 0 26 9 22 17 17 22 7 27 -1 28 -91 199 -46 80 -57 61 -73 40 -218 23 -220 -3 -220 -2 -220 -1 -220 -2',
 dijon:'-220 -1 -220 0 -220 2 -88 0 -75 -13 -51 -23 -42 -37 -27 -48 -11 -55 8 -63 33 -68 65 -65 85 -43 115 -15 79 -9 170 -87 83 -41 97 -18 84 9 89 44 104 93 35 33 34 21 39 10 43 -4 41 -16 33 -28 40 -83 8 -219 16 -203 8 -43 14 -41 25 -32 25 -19 25 -12 28 -2 27 6 27 16 24 27 58 211 37 217 16 78 13 46 18 36 25 26 35 19 54 11 56 -6 115 -64 133 -158 37 -57 46 -44 61 -28 63 -9 75 14 185 118 95 80 60 84 29 78 6 84 -18 78 -42 72 -78 68 -106 45 -219 25 -220 2 -220 -1 -220 0 -220 0 -220 1',
 donington:'-217 -36 -217 -38 -133 -28 -50 -15 -36 -17 -29 -27 -19 -35 -7 -43 10 -51 30 -56 102 -113 92 -70 159 -52 135 -6 149 29 124 8 116 -30 137 -66 72 -24 63 -5 62 14 75 46 99 120 106 96 162 68 183 22 127 -12 142 -63 64 -33 58 -15 51 2 49 18 44 34 111 190 101 168 34 63 15 50 1 52 -16 49 -38 51 -59 42 -88 24 -219 -13 -219 -25 -218 -26 -219 -23 -144 -13 -52 -2 -47 7 -42 22 -51 39 -58 26 -220 10 -220 5 -218 25 -48 5 -24 2 -24 -1 -22 -8 -17 -17 -4 -23 9 -22 17 -16 21 -12 217 -31 220 -13 124 -7 36 -3 23 -4 22 -9 18 -16 10 -21 0 -24 -7 -23 -15 -19 -23 -15 -216 -41',
 fuji:'172 -138 171 -138 172 -137 171 -138 172 -138 140 -113 46 -38 18 -16 19 -15 22 -7 24 4 20 13 12 20 4 23 -3 24 -19 139 -6 43 -12 39 -28 43 -137 172 -137 173 -137 172 -17 22 -14 19 -9 22 0 24 15 49 61 122 39 92 12 87 -7 92 -16 65 -17 41 -25 36 -37 30 -69 31 -58 15 -44 5 -43 -7 -51 -23 -44 -35 -131 -177 -37 -51 -15 -20 -15 -18 -22 -9 -24 0 -21 11 -16 17 -38 66 -19 65 8 219 12 95 0 76 -12 59 -94 199 -44 89 -62 88 -173 135 -178 129 -49 35 -19 15 -21 12 -23 1 -14 -18 -3 -23 -1 -24 -1 -24 -10 -22 -18 -15 -23 -6 -24 3 -42 11 -32 2 -31 -4 -29 -13 -68 -35 -73 -55 -20 -20 -16 -18 -11 -21 -3 -24 4 -27 15 -28 23 -22 69 -39 55 -34 32 -29 22 -34 13 -37 -1 -60 -15 -50 -18 -31 -13 -20 -16 -18 -22 -8 -23 4 -20 14 -80 89 -58 55 -55 40 -35 19 -30 10 -32 2 -39 -6 -23 -7 -21 -11 -17 -17 -10 -22 -3 -24 6 -23 13 -20 18 -15 171 -138 172 -138 172 -138 171 -137 172 -138 171 -138 172 -138',
 korea:'207 75 206 78 86 31 34 11 24 5 24 0 22 -8 19 -15 11 -21 8 -31 -6 -87 -37 -89 -156 -153 -165 -146 -167 -144 -164 -147 -164 -146 -166 -144 -167 -144 -166 -145 -166 -143 -158 -137 -29 -27 -16 -17 -13 -21 -6 -23 5 -23 16 -17 22 -10 219 -9 220 -6 220 -8 220 -8 220 -7 168 -8 40 -3 27 -4 23 -8 19 -14 13 -20 4 -23 -6 -23 -15 -18 -20 -13 -27 -7 -48 0 -32 2 -24 -3 -22 -8 -19 -14 -13 -21 -4 -23 3 -24 12 -30 9 -22 5 -23 -2 -24 -11 -21 -18 -16 -25 -12 -218 9 -216 45 -141 55 -102 35 -100 4 -121 -38 -92 -49 -92 -26 -107 7 -195 99 -70 47 -59 64 -30 57 -12 66 13 87 28 70 12 30 7 27 -1 24 -7 23 -15 19 -20 12 -23 5 -220 -13 -108 -2 -78 15 -64 32 -43 42 -24 41 -12 47 3 51 17 45 29 38 39 27 61 20 55 24 37 31 26 39 12 46 -3 76 -22 64 -17 45 -3 48 13 50 29 43 67 50 174 70 54 26 45 34 28 38 15 46 0 52 -14 54 -8 27 -3 23 2 24 12 21 18 15 23 8 67 6 60 -9 50 -25 39 -39 44 -76 41 -59 58 -43 72 -23 87 1 83 28 190 110 204 84 206 78',
 longbeach:'-56 31 -51 23 -140 32 -68 7 -56 3 -83 -11 -93 -23 -121 -54 -198 -95 -49 -26 -36 -18 -39 -10 -36 -16 -29 -22 -29 -20 -47 -24 -46 -24 -98 -54 -20 -12 -21 -12 -23 0 -19 15 -24 27 -19 25 -22 24 -27 16 -53 20 -23 5 -24 4 -19 13 -14 20 -20 12 -23 0 -18 -15 -9 -22 -10 -22 -18 -15 -65 -39 -44 -29 -20 -13 -20 -13 -13 -20 -2 -23 5 -24 38 -92 33 -55 24 -37 9 -22 11 -21 21 -9 22 10 18 15 105 73 64 34 97 55 62 37 48 35 116 64 103 54 24 13 22 10 24 4 20 -11 12 -21 17 -49 9 -51 2 -52 -4 -52 0 -44 6 -35 2 -164 0 -48 2 -24 3 -24 13 -19 23 -6 60 -4 44 4 48 0 40 -4 39 -2 44 -1 56 -4 60 5 91 -8 76 3 52 6 36 0 23 4 24 2 24 -2 31 5 156 11 48 5 27 7 27 3 60 -3 76 7 24 3 23 4 21 12 14 19 6 23 -1 132 -2 44 3 32 9 26 17 22 23 16 30 10 23 8 23 5 24 -4 34 -12 20 -13 17 -17 22 -6 12 17 -9 22 -15 18 -69 61 -58 43 -44 34 -30 26 -35 19 -106 72 -53 42 -84 61',
 okayama:'-219 18 -120 8 -48 0 -39 -7 -36 -18 -27 -29 -16 -37 -3 -43 15 -66 46 -75 62 -68 31 -51 17 -57 -1 -60 -19 -57 -38 -50 -195 -100 -152 -29 -208 3 -218 -34 -154 -21 -44 -7 -30 -9 -27 -16 -21 -25 -10 -30 -1 -32 12 -38 29 -38 45 -32 66 -18 134 11 211 65 209 68 209 69 210 67 212 59 185 50 34 11 23 8 21 12 14 18 5 24 -7 22 -17 16 -23 7 -24 1 -74 -17 -46 -13 -36 -2 -31 7 -27 17 -20 24 -21 52 -13 71 -4 43 6 40 18 35 29 27 37 16 219 0 220 -8 44 -2 24 -3 23 -6 20 -13 15 -19 5 -23 -4 -23 -11 -21 -18 -16 -56 -30 -30 -13 -20 -13 -17 -17 -10 -21 -1 -24 10 -21 18 -16 22 -10 39 -5 183 19 67 13 57 27 47 43 62 130 16 49 5 44 -9 43 -21 38 -36 31 -48 20 -219 19 -220 15 -219 18',
 riverside:'185 62 220 7 216 -39 215 -49 160 -34 127 -7 180 52 180 105 152 70 171 136 164 146 173 136 89 91 51 39 63 24 47 11 34 13 26 18 19 25 11 30 0 32 -10 30 -19 26 -30 20 -57 17 -80 -5 -198 -93 -196 -101 -198 -96 -148 -70 -72 -24 -40 -6 -32 0 -30 9 -27 18 -19 25 -11 30 0 31 11 35 28 38 55 39 204 83 202 88 200 91 166 103 97 100 51 95 14 42 4 40 -5 31 -14 29 -19 20 -21 11 -23 5 -24 -2 -25 -12 -27 -24 -62 -93 -96 -90 -195 -100 -199 -96 -198 -94 -199 -95 -199 -94 -198 -95 -199 -95 -198 -95 -199 -94 -207 -74 -217 -38 -219 -21 -194 -26 -99 -31 -76 -45 -54 -58 -35 -80 -8 -84 18 -81 43 -72 67 -56 78 -32 139 -2 202 82 192 109',
 nordschleife:'-93 59 -111 71 -93 60 -111 71 -201 129 -92 59 -112 70 -54 39 -49 44 -31 32 -44 51 -84 103 -83 103 -82 102 -96 118 -26 36 -24 37 -20 40 -46 100 -23 38 -14 18 -30 33 -127 121 -29 33 -25 37 -10 19 -25 61 -10 20 -15 17 -19 12 -22 6 -22 -1 -43 -8 -23 0 -22 5 -41 18 -89 62 -21 7 -23 -2 -21 -9 -42 -29 -114 -98 -61 -62 -91 -122 -15 -17 -19 -13 -22 -4 -23 6 -19 12 -16 16 -15 17 -22 39 -49 100 -31 57 -27 36 -31 31 -53 40 -57 34 -80 38 -41 15 -22 6 -44 3 -23 -2 -43 -9 -41 -17 -118 -62 -79 -37 -41 -15 -65 -14 -175 -17 -65 -2 -22 3 -21 7 -60 28 -22 5 -23 1 -23 -4 -21 -9 -19 -12 -34 -29 -31 -31 -25 -37 -27 -61 -10 -19 -13 -18 -16 -16 -18 -13 -75 -48 -16 -16 -12 -18 -9 -21 -13 -42 -9 -21 -14 -17 -18 -14 -21 -8 -22 -5 -110 -16 -129 -20 -21 -6 -21 -10 -18 -14 -15 -17 -10 -20 -7 -22 -7 -66 -5 -22 -9 -21 -26 -37 -16 -16 -35 -27 -111 -74 -110 -75 -109 -75 -127 -86 -53 -40 -33 -29 -31 -31 -44 -50 -70 -84 -83 -102 -70 -84 -84 -101 -39 -53 -20 -40 -11 -43 -11 -109 -2 -67 3 -22 13 -42 78 -184 21 -63 12 -65 21 -153 11 -87 3 -44 -3 -89 -13 -131 -14 -132 -16 -86 -30 -107 -46 -124 -74 -160 -73 -159 -65 -164 -66 -162 -29 -59 -35 -57 -27 -35 -45 -49 -33 -29 -54 -40 -77 -43 -100 -45 -120 -52 -38 -22 -17 -15 -13 -18 -10 -21 -5 -21 -2 -23 3 -23 7 -21 11 -20 14 -17 17 -15 39 -21 163 -69 163 -67 78 -40 38 -23 17 -13 115 -104 127 -87 48 -45 91 -97 106 -111 33 -30 119 -98 47 -46 44 -50 39 -53 32 -58 69 -161 39 -102 10 -44 0 -22 -7 -176 2 -22 5 -22 9 -21 12 -19 14 -18 17 -15 73 -50 15 -16 13 -19 10 -20 7 -21 2 -22 -4 -22 -11 -19 -29 -34 -11 -19 -6 -21 1 -23 6 -21 11 -20 31 -32 64 -61 176 -134 49 -44 30 -32 115 -134 110 -107 111 -107 46 -47 53 -71 74 -109 21 -39 13 -42 7 -45 -2 -44 -8 -43 -55 -212 -7 -21 -10 -19 -14 -18 -19 -13 -20 -10 -22 -5 -23 -2 -66 4 -22 0 -23 -4 -21 -7 -20 -9 -39 -22 -92 -59 -88 -66 -15 -17 -11 -20 -5 -23 -1 -23 5 -22 10 -21 15 -17 17 -14 119 -59 95 -57 70 -53 33 -28 32 -31 14 -18 11 -19 8 -21 6 -22 7 -66 4 -22 16 -42 92 -151 27 -35 16 -15 36 -26 41 -20 43 -12 22 -2 45 3 43 8 43 12 20 9 39 22 74 49 91 62 107 74 17 14 15 17 11 19 24 62 14 18 19 13 22 6 24 -3 19 -14 35 -58 15 -17 17 -14 20 -10 21 -8 65 -12 66 -6 132 -8 131 -9 66 -2 44 7 214 51 22 3 22 -2 22 -7 20 -12 17 -15 26 -36 33 -58 14 -41 7 -44 1 -44 -5 -66 0 -22 4 -22 8 -21 14 -18 18 -14 80 -39 81 -34 124 -45 126 -42 107 -29 172 -38 193 -41 63 -18 40 -19 37 -24 124 -93 139 -106 39 -21 43 -11 22 -1 23 2 22 7 19 11 17 16 13 19 9 20 18 63 8 66 -2 44 -15 197 0 66 7 132 6 88 5 44 15 65 20 63 15 41 18 41 36 56 28 34 60 65 50 43 91 61 58 32 142 59 142 58 84 29 21 5 45 4 111 -6 132 -7 66 0 44 3 132 13 153 16 131 15 66 10 127 34 149 41 62 22 40 20 38 23 53 39 102 85 75 47 39 20 140 64 40 17 42 14 22 4 45 0 44 -5 43 -9 42 -14 79 -41 114 -66 55 -37 155 -122 50 -43 65 -60 18 -14 39 -21 42 -14 44 -9 152 -25 173 -27 105 -32 22 -4 23 -1 22 4 20 11 17 15 12 18 7 21 3 22 -2 23 -5 22 -8 21 -11 19 -30 33 -84 69 -72 52 -80 76 -124 91 -77 45 -17 13 -15 19 -7 22 2 24 9 21 16 17 21 10 24 2 22 -6 20 -13 13 -19 26 -62 25 -38 50 -45 34 -27 37 -26 19 -10 41 -17 126 -42 147 -48 64 -14 131 -17 43 -13 20 -10 37 -24 52 -41 67 -58 30 -31 41 -52 47 -73 19 -40 4 -22 1 -45 -13 -65 -4 -44 2 -23 5 -22 9 -20 97 -147 27 -33 17 -15 20 -10 22 -7 22 -4 22 1 23 4 41 16 78 41 42 15 129 28 169 50 39 21 35 28 29 34 37 55 27 35 16 16 37 25 41 19 21 7 22 5 22 2 66 4 22 5 21 9 19 11 33 30 30 33 116 131 25 36 10 20 8 21 5 22 2 45 -4 22 -13 43 -39 79 -17 41 -36 104 -10 42 -2 23 2 22 7 22 10 20 27 36 32 30 36 27 19 10 43 14 108 19 21 8 20 12 16 16 13 19 9 21 5 21 22 198 6 85 -2 22 -8 21 -11 20 -14 17 -18 14 -20 10 -21 7 -22 4 -44 2 -88 -4 -197 -18 -43 -1 -22 3 -22 5 -21 10 -18 13 -15 18 -10 20 -26 84 -20 40 -121 158 -34 57 -34 81 -19 64 -3 21 -1 45 15 109 3 44 -3 132 8 154 -3 44 -6 21 -9 20 -26 37 -28 34 -32 31 -18 13 -19 11 -42 16 -129 31 -41 16 -38 24 -48 46 -120 128 -43 51 -24 37 -21 39 -72 161 -30 59 -24 37 -28 34 -31 31 -35 28 -37 23 -79 41 -36 25 -87 69 -18 12 -41 19 -42 14 -129 27 -64 17 -124 47 -123 47 -84 28 -64 14 -66 8 -44 1 -44 -7 -22 -8 -39 -21 -117 -100 -37 -24 -41 -18 -22 -4 -23 -1 -22 3 -42 15 -58 33 -179 127 -34 28 -14 17 -12 19 -7 22 0 24 6 23 11 20 30 34 46 47 34 29 57 34 61 27 125 44 167 50 41 16 19 13 16 15 39 54 33 56 17 41 30 106 8 43 1 23 0 22 -6 44 -12 43 -18 41 -12 19 -13 18 -30 34 -34 28 -37 24 -97 54 -117 65 -114 67 -170 103 -169 104 -170 103 -187 116 -169 103 -169 104 -169 103 -188 115 -93 59 -111 71 -112 70 -112 71 -148 95 -148 94 -148 95',
 indy500:'220 0 220 0 220 0 220 0 92 0 92 -6 44 -5 57 -17 42 -14 49 -26 39 -22 43 -35 33 -29 36 -43 27 -35 26 -49 20 -39 17 -54 11 -42 9 -84 1 -220 0 -152 -6 -100 -5 -44 -17 -57 -14 -42 -26 -49 -22 -38 -35 -44 -29 -33 -43 -36 -35 -27 -49 -26 -39 -20 -54 -16 -42 -12 -84 -9 -220 -1 -220 0 -220 0 -220 0 -220 0 -220 0 -220 0 -220 0 -220 0 -100 6 -44 4 -57 17 -42 14 -53 28 -38 22 -44 36 -33 29 -35 43 -27 35 -26 49 -20 39 -16 54 -12 42 -8 84 -1 220 0 152 6 96 4 44 17 57 14 42 28 53 22 38 35 43 29 33 44 36 34 27 50 26 39 20 54 16 42 12 84 8 220 1 220 0 220 0 220 0',
 lemans:'8 -220 9 -220 35 -217 49 -177 35 -93 46 -85 51 -56 186 -117 47 -29 21 -13 19 -14 8 -22 -2 -24 -8 -31 -5 -23 -1 -24 9 -21 18 -16 186 -118 83 -55 60 -59 55 -79 47 -59 44 -35 80 -37 69 -18 160 -8 48 -3 31 -5 29 -13 37 -31 24 -36 12 -30 4 -31 3 -60 10 -43 12 -30 20 -25 122 -96 133 -73 195 -74 30 -11 26 -8 28 0 30 9 185 112 149 120 87 99 121 184 118 186 115 187 95 198 69 209 68 210 67 209 67 210 68 209 67 209 68 210 67 209 67 210 68 209 68 209 67 210 27 84 11 38 4 24 -1 24 -8 22 -15 23 -15 19 -10 22 -3 23 2 24 7 23 14 19 81 71 34 34 28 44 70 208 68 210 68 209 67 209 68 209 68 210 67 209 67 210 67 209 67 210 67 209 68 210 67 209 68 210 67 209 48 149 8 22 8 23 15 18 18 15 33 15 27 9 24 12 20 20 13 25 3 27 -6 36 -19 69 -12 67 2 52 66 209 54 168 35 197 15 219 13 220 13 219 13 220 13 220 12 219 12 220 12 220 12 219 4 100 -8 80 -49 181 -6 23 -7 23 -14 19 -22 7 -24 -5 -212 -59 -212 -57 -212 -58 -213 -58 -212 -58 -212 -58 -163 -55 -196 -99 -196 -100 -196 -101 -196 -100 -149 -78 -180 -126 -177 -130 -177 -131 -175 -133 -171 -139 -60 -52 -37 -42 -30 -65 -57 -184 -11 -34 -8 -22 -13 -20 -19 -15 -22 -8 -24 -1 -43 12 -205 79 -205 80 -41 16 -22 9 -23 6 -22 -7 -13 -20 -6 -23 -51 -214 -50 -214 -51 -214 -50 -214 -52 -202 -89 -201 -100 -196 -98 -197 -94 -198 -94 -159 -80 -110 -114 -187 -19 -40 -15 -41 -4 -80 11 -67 29 -65 145 -166 44 -51 32 -55 18 -61 4 -60 -16 -183 -10 -64 -16 -45 -32 -46 -94 -86 -44 -41 -40 -60 -24 -63 -8 -87 11 -71 33 -73 51 -61 61 -52 37 -37 30 -56 13 -50 -23 -218 -23 -151 -6 -103 20 -139 1 -64 -53 -213 -57 -212 -58 -212 -48 -174 -8 -31 -8 -23 -11 -21 -18 -15 -22 -10 -24 -14 -18 -21 -9 -27 -20 -106 -5 -23 -5 -24 -13 -19 -22 -10 -22 -9 -11 -19 0 -24 8 -220 7 -220',
 daytona:'-60 80 -74 133 -71 191 -25 88 -7 23 -5 24 5 23 8 22 -3 24 -5 23 -7 56 0 56 8 43 12 42 12 29 13 20 18 17 22 10 27 4 32 -4 51 -22 54 -40 47 -49 19 -21 21 -19 25 -12 41 -16 33 -13 29 -22 33 -40 26 -45 110 -142 61 -79 22 -29 20 -20 21 -12 23 -6 24 3 21 10 16 17 8 23 1 23 -7 23 -16 41 -18 40 -19 40 -37 61 -128 180 -77 106 -121 165 -36 52 -19 36 -8 39 3 199 7 60 8 39 1 28 -1 28 8 27 7 43 -1 52 -10 39 -9 22 -13 20 -18 15 -23 7 -24 -2 -33 -12 -24 -15 -18 -21 -12 -25 -20 -110 -8 -67 -32 -210 -11 -79 -17 -94 -6 -24 -7 -23 -13 -19 -21 -10 -24 -2 -27 6 -73 32 -37 24 -49 48 -15 18 -14 20 -6 23 -16 82 -9 63 -3 136 23 126 10 30 14 29 23 33 86 129 94 87 63 42 126 52 133 22 136 -8 59 -12 132 -57 109 -80 38 -35 29 -28 29 -22 22 -28 93 -120 130 -178 128 -178 130 -178 48 -69 64 -87 73 -100 32 -46 12 -21 11 -21 2 -24 -6 -27 -8 -23 -6 -23 2 -23 11 -22 36 -62 12 -20 13 -21 20 -12 24 -3 23 -5 23 -6 21 -11 18 -17 32 -23 31 -31 35 -44 47 -54 107 -164 76 -163 28 -112 4 -152 -30 -136 -30 -75 -72 -110 -107 -101 -121 -69 -158 -42 -148 0 -63 11 -128 45 -40 18 -35 9 -32 17 -154 93 -142 90 -185 118 -186 118 -172 124',
 bathurst:'39 -216 42 -217 33 -164 10 -51 1 -40 -7 -35 -18 -31 -27 -24 -33 -14 -217 -38 -216 -38 -217 -42 -215 -43 -216 -44 -216 -43 -216 -41 -216 -42 -216 -44 -74 -17 -40 -16 -36 -26 -26 -35 -17 -53 4 -80 42 -103 121 -184 80 -134 33 -81 8 -91 -6 -48 -10 -30 -11 -21 -16 -18 -21 -12 -23 -4 -24 3 -29 12 -79 68 -69 39 -86 19 -150 -20 -68 -22 -57 -37 -96 -147 -140 -169 -113 -82 -101 -38 -87 -11 -102 16 -193 104 -112 70 -65 54 -59 94 -29 137 -1 220 -9 147 -28 92 -25 59 -16 61 -3 52 -4 40 -13 34 -23 27 -30 20 -20 13 -17 17 -10 21 -13 55 -23 50 -79 91 -57 72 -33 59 -32 46 -111 69 -30 13 -21 11 -18 15 -12 21 -3 23 6 24 16 27 40 40 186 116 205 78 216 44 216 38 217 36 218 36 216 38 217 38 217 38 217 37 216 38 207 75 196 100 109 59 40 19 34 10 36 0 34 -10 73 -50 76 -34 95 -8 217 40 215 44 217 41 58 12 36 5 32 -2 26 -10 22 -17 18 -26',
 lagunaseca:'-34 54 -91 200 -53 121 -18 82 -2 132 -2 76 8 116 1 28 3 24 8 22 16 18 20 12 24 4 23 -3 23 -8 19 -14 13 -20 6 -23 -2 -24 -7 -22 -29 -113 -5 -107 15 -111 8 -35 9 -27 16 -22 23 -17 26 -8 28 1 214 51 129 30 39 10 32 15 25 21 18 26 12 38 18 219 -4 144 -55 213 -52 184 -10 35 -5 31 4 32 11 26 18 21 26 18 38 12 60 4 217 -34 217 -36 142 -24 24 -4 23 -5 22 -11 14 -18 21 -39 17 -49 33 -73 24 -109 2 -56 2 -48 11 -42 5 -60 8 -172 0 -32 2 -24 -2 -23 -12 -21 -3 -24 2 -24 23 -97 7 -23 7 -23 0 -24 -11 -20 -21 -9 -24 -1 -23 -7 -16 -17 -8 -23 -12 -87 4 -63 4 -56 -9 -67 -11 -39 -21 -34 -21 -24 -26 -19 -25 -11 -24 -5 -24 0 -22 7 -72 24 -46 16 -33 12 -36 4 -39 11 -80 24 -27 8 -27 6 -28 -2 -26 -10 -21 -18 -16 -23 -105 -193 -29 -53 -64 -133 -12 -21 -11 -21 -18 -16 -23 1 -18 15 -13 20 -79 111 -31 42 -36 42 -58 77 -49 63 -50 73',
 roadamerica:'5 220 5 220 5 220 5 220 3 220 1 52 -4 44 -21 47 -25 31 -33 23 -45 16 -216 42 -196 37 -219 19 -68 2 -44 -1 -28 -6 -25 -12 -20 -19 -19 -26 -9 -30 -1 -52 10 -132 29 -218 33 -217 45 -216 62 -211 42 -137 77 -207 77 -205 59 -212 42 -216 18 -115 3 -24 2 -24 -6 -23 -12 -19 -22 -10 -24 -4 -219 9 -204 9 -32 1 -28 3 -23 8 -19 14 -13 20 -8 22 0 24 13 220 5 84 0 55 -8 36 -15 32 -26 30 -171 138 -172 138 -171 138 -25 20 -17 17 -13 20 -7 23 2 23 10 22 130 177 35 49 23 47 11 50 -1 68 -17 61 -25 50 -38 46 -44 35 -55 23 -71 10 -52 -3 -50 -14 -44 -20 -38 -29 -41 -53 -22 -39 -53 -213 -47 -215 -42 -216 -13 -83 1 -56 4 -28 5 -27 14 -24 125 -181 138 -171 141 -142 48 -59 82 -132 94 -186 55 -124 63 -211 27 -96 8 -27 10 -26 17 -22 24 -15 27 -6 31 2 131 38 104 42 72 50 86 83 43 36 47 23 43 9 67 -4 211 -62 149 -32 76 -4 43 4 27 7 25 13 19 20 17 27 7 31 6 220 4 220 4 220 5 220 4 220 5 220',
 sebring:'220 -1 220 0 84 -3 204 -2 64 0 58 -12 57 -30 32 -30 23 -37 16 -49 6 -52 -3 -32 -2 -32 4 -27 2 -28 -6 -27 -24 -126 -8 -43 -11 -43 -9 -67 -5 -184 -1 -36 -1 -28 -8 -26 -14 -24 -18 -16 -22 -11 -23 -2 -28 0 -24 0 -23 -5 -26 -13 -45 -32 -40 -27 -33 -14 -35 -5 -24 3 -23 7 -18 15 -22 29 -47 105 -109 153 -109 94 -141 75 -166 42 -220 4 -220 1 -220 2 -108 3 -24 0 -24 -1 -22 -10 -16 -17 -4 -23 5 -23 14 -19 18 -22 11 -25 3 -32 9 -39 12 -30 17 -26 77 -82 67 -62 102 -55 207 -73 96 -39 90 -67 91 -96 153 -157 71 -71 26 -25 16 -18 20 -13 23 -5 23 5 22 10 17 16 41 54 17 23 19 20 24 14 66 28 43 13 43 3 62 -16 35 -10 35 -8 81 -43 35 -19 38 -11 180 -7 44 0 28 4 23 7 21 11 14 19 7 23 6 59 -1 220 0 116 1 192 0 60 -3 52 -9 59 -1 32 7 31 22 60 11 26 7 23 2 24 10 21 28 62 14 38 23 32 154 157 37 36 17 18 15 18 6 23 1 24 -9 47 -24 46 -22 29 -16 32 -14 54 -5 72 -16 70 -5 27 -6 24 -10 21 -17 17 -26 17 -31 10 -96 1 -219 -5 -220 1 -220 1 -152 1 -220 5 -216 1 -72 -2 -84 4 -188 0 -76 0 -56 2 -28 -4 -26 -9 -22 -17 -43 -29 -42 -31 -30 -27 -18 -15 -15 -19 -9 -22 -9 -43 -1 -24 3 -23 10 -22 33 -45 17 -27 21 -24 31 -19 48 -18 51 -10 152 -4 220 0',
 roadatlanta:'186 117 186 118 155 119 20 20 17 17 13 19 9 23 10 47 -4 47 -11 39 -13 37 -25 51 -30 52 -34 44 -93 88 -52 61 -36 66 -20 61 -4 23 -5 24 -11 21 -17 17 -22 9 -60 21 -56 30 -48 43 -29 43 -31 95 -26 92 -15 54 -15 45 -36 48 -36 31 -51 24 -41 16 -49 35 -53 59 -24 32 -30 26 -41 25 -26 11 -27 7 -24 13 -20 20 -12 20 -7 23 -1 24 -4 80 -2 52 -8 55 3 64 -14 215 1 220 6 128 4 80 5 64 2 36 -6 35 -17 32 -24 26 -31 18 -39 8 -140 12 -28 2 -24 0 -23 -7 -16 -17 -6 -22 1 -24 11 -92 35 -217 14 -219 -18 -219 -28 -219 -28 -218 -29 -218 -6 -48 -5 -31 1 -32 -2 -32 -14 -82 -6 -220 36 -217 58 -212 59 -212 24 -84 5 -24 5 -23 -6 -23 -17 -17 -28 -22 -18 -16 -15 -19 -7 -22 -1 -24 8 -22 74 -143 25 -50 13 -20 14 -19 20 -14 90 -52 52 -28 119 -58 48 -18 64 -6 44 2 41 14 189 113',
 midohio:'-16 220 -12 191 -2 68 12 59 33 55 63 54 89 36 219 0 220 -9 220 -5 220 -7 56 -2 39 5 34 13 28 22 16 23 9 26 0 28 -10 26 -18 21 -30 20 -93 22 -220 2 -220 3 -220 -3 -218 -27 -211 -62 -204 -81 -204 -85 -106 -45 -43 -22 -30 -21 -20 -25 -11 -29 -2 -36 13 -50 26 -50 15 -37 4 -32 -4 -31 -14 -29 -26 -25 -36 -17 -51 -6 -72 10 -35 3 -32 -2 -27 -10 -22 -17 -18 -26 -10 -34 -1 -76 -7 -60 -27 -58 -72 -80 -43 -47 -27 -58 -12 -91 1 -40 7 -35 17 -32 29 -27 62 -28 219 -9 163 15 121 39 123 75 42 24 45 16 48 1 75 -26 124 -64 49 -17 40 -7 39 4 33 16 23 21 15 24 7 27 -2 27 -11 26 -21 24 -48 36 -41 49 -46 213',
 virginia:'219 -12 220 11 184 11 32 3 27 5 22 10 17 16 12 21 3 24 -4 23 -13 25 -14 19 -15 19 -20 13 -41 17 -55 7 -95 -14 -158 -56 -61 -19 -56 -5 -96 26 -51 23 -28 16 -22 17 -15 18 -10 22 -4 24 1 31 9 48 12 46 47 136 11 30 11 22 14 19 20 12 24 0 23 -5 30 -12 23 -7 24 -4 22 7 21 13 35 32 31 37 27 53 11 26 7 23 0 24 -8 23 -22 42 -20 44 -6 83 -2 52 -14 50 -16 45 3 124 5 216 -20 219 -14 151 -10 140 4 88 27 113 10 59 1 47 -8 48 -12 58 -4 48 3 44 16 66 7 52 -10 95 -76 206 -28 71 -12 34 -6 35 2 40 13 46 19 44 73 169 58 212 9 43 6 31 -2 28 -10 26 -15 24 -20 19 -22 17 -22 10 -24 3 -23 -4 -17 -16 -12 -20 -109 -192 -36 -57 -110 -191 -114 -188 -54 -94 -32 -60 -98 -197 -82 -173 -78 -176 -87 -202 -87 -202 -88 -202 -63 -147 -21 -47 -36 -48 -55 -52 -18 -16 -18 -16 -11 -21 -3 -24 4 -23 12 -25 21 -24 25 -20 21 -24 17 -32 6 -35 -15 -118 -51 -144 -24 -51 -25 -35 -54 -41 -31 -18 -25 -21 -18 -26 -8 -31 -1 -76 10 -67 14 -42 20 -34 121 -98 55 -40 80 -59 196 -100 196 -100 153 -71 164 -50 36 -6 35 0',
 mosport:'-8 35 -14 33 -51 96 -93 149 -108 191 -32 60 -17 45 -8 43 -1 40 13 59 20 52 26 50 25 36 26 30 39 28 35 19 74 18 75 10 220 13 44 2 36 3 34 10 36 17 23 16 19 20 28 44 12 30 6 31 -3 32 -7 39 -11 38 -33 60 -26 40 -37 36 -172 138 -171 138 -48 42 -35 39 -30 43 -44 80 -20 52 -10 43 -1 56 20 155 6 35 3 24 -2 23 -8 23 -12 20 -15 19 -20 12 -24 7 -27 2 -24 0 -23 -4 -19 -13 -12 -21 -3 -24 -2 -80 -3 -48 -37 -114 -23 -51 -20 -34 -141 -169 -141 -170 -58 -70 -128 -179 -121 -184 -112 -181 -52 -90 -52 -116 -65 -211 -61 -211 -21 -73 -18 -78 -7 -55 -1 -48 8 -44 15 -41 31 -51 24 -32 28 -28 43 -30 27 -16 30 -12 46 -12 44 -7 56 -1 28 -3 26 -6 29 -14 27 -18 21 -23 16 -28 40 -126 16 -45 9 -22 12 -21 16 -17 22 -10 24 -3 35 2 212 62 211 62 114 37 67 26 29 14 25 19 36 42 19 31 15 33 12 54 2 56',
 limerock:'117 53 61 28 161 72 32 15 30 20 25 31 16 32 9 35 1 35 -8 36 -27 53 -22 28 -25 20 -29 13 -32 5 -32 -3 -29 -12 -157 -96 -39 -20 -34 -12 -36 -2 -39 10 -35 17 -22 18 -16 23 -8 27 0 103 2 40 -5 32 -13 29 -21 24 -47 29 -112 44 -49 16 -39 8 -72 -1 -111 -16 -211 11 -48 6 -24 3 -24 1 -18 -14 -7 -22 -6 -23 -19 -14 -23 -7 -22 -8 -18 -16 -11 -21 -26 -50 -24 -41 -57 -63 -23 -21 -19 -25 -98 -193 -20 -44 -10 -26 -4 -27 9 -55 21 -48 128 -142 141 -147 65 -54 30 -19 34 -13 63 -9 48 3 185 75 53 27 76 36 51 22 202 89',
 goodwood:'-217 34 -198 29 -148 0 -82 -18 -88 -53 -61 -69 -43 -90 -13 -150 42 -216 50 -214 46 -216 45 -178 79 -138 158 -153 169 -141 187 -115 136 -58 93 -22 215 37 76 27 62 14 71 -7 80 -37 146 -163 154 -157 76 -58 41 -25 41 -14 44 -1 46 15 50 39 63 87 28 75 4 80 -55 212 -60 212 -47 182 -12 219 -7 220 -14 220 -9 220 -22 219 -12 67 -21 55 -45 57 -41 32 -48 19 -215 -31 -77 -25 -57 -27 -25 -20 -26 -19 -30 -10 -220 14 -218 26',
 oultonpark:'-215 47 -142 40 -87 12 -64 -6 -45 -14 -40 -27 -109 -190 -100 -196 -72 -182 -21 -122 -15 -67 -21 -43 -30 -37 -41 -24 -67 -14 -79 8 -194 102 -193 105 -197 99 -164 82 -86 59 -62 78 -38 105 -4 119 29 125 10 43 3 31 -3 24 -9 22 -15 19 -20 12 -24 4 -23 -6 -20 -13 -14 -19 -15 -37 -3 -219 23 -122 69 -130 46 -55 31 -42 12 -30 9 -22 12 -20 18 -16 22 -9 117 -40 180 -126 178 -130 179 -129 91 -64 34 -22 29 -13 31 -5 36 6 27 3 28 -3 25 -13 20 -19 34 -55 29 -38 31 -24 38 -14 39 -1 202 86 203 83 217 39 175 17 216 -35 63 -13 60 1 60 20 48 29 38 46 40 100 28 218 47 215 46 215 15 79 5 39 -2 32 -8 27 -15 23 -22 18 -33 13 -56 4 -175 -38 -219 -17',
 thruxton:'-50 -122 -22 -110 9 -91 43 -94 156 -154 146 -141 94 -167 48 -210 8 -48 8 -30 16 -28 24 -21 29 -13 40 -3 48 6 39 -1 38 -12 32 -24 24 -37 28 -62 35 -49 62 -43 126 -34 194 19 201 89 135 86 131 59 135 15 144 -29 178 -73 121 -23 108 9 99 41 82 70 74 136 36 217 -28 217 -79 205 -105 189 -78 100 -129 88 -212 54 -220 0 -220 10 -216 38 -209 69 -200 92 -193 106 -139 62 -49 14 -48 6 -47 -10 -45 -26 -29 -20 -34 -12 -52 -3 -50 -12 -63 -42 -132 -176',
 phillipisland:'203 -84 204 -84 204 -83 151 -52 119 -10 117 23 112 62 91 95 83 146 54 74 54 47 66 29 59 8 52 -7 43 -20 35 -32 26 -46 11 -58 -8 -64 -50 -99 -154 -157 -168 -142 -135 -101 -134 -61 -218 -15 -216 42 -116 31 -51 9 -28 1 -24 -3 -22 -9 -17 -17 -10 -21 -1 -24 7 -23 17 -22 34 -27 200 -92 55 -24 40 -26 27 -29 17 -36 4 -32 -4 -32 -15 -28 -25 -25 -39 -20 -215 -13 -214 45 -185 87 -137 44 -131 2 -206 -75 -144 -49 -83 -10 -79 10 -63 27 -57 49 -42 73 -18 93 33 197 12 42 5 28 0 24 -6 23 -14 19 -21 11 -24 2 -31 -6 -50 -26 -44 -20 -47 -5 -51 9 -45 26 -39 45 -45 132 2 203 31 128 51 95 84 79 105 49 198 7 210 -65 205 -80 205 -81',
 assen:'-169 -140 -169 -142 -167 -143 -59 -48 -30 -26 -20 -25 -12 -29 -2 -32 21 -85 41 -78 48 -64 107 -69 128 -47 46 -13 39 -4 40 7 32 16 27 23 19 30 7 35 -3 40 -11 34 -21 29 -29 21 -46 15 -47 -1 -53 -17 -26 -11 -23 -7 -24 1 -22 9 -15 18 -6 23 4 23 13 19 19 15 143 48 217 39 208 71 202 86 199 95 198 96 141 66 43 22 31 24 24 32 29 75 37 57 55 45 71 26 155 0 170 -32 39 -7 40 0 42 13 37 23 29 33 34 102 33 217 49 214 30 153 8 44 12 34 20 29 29 21 97 23 136 -4 56 -1 35 5 30 11 25 20 17 27 11 42 -3 48 -23 59 -36 48 -50 39 -56 22 -64 3 -106 -19 -204 -81 -98 -46 -149 -143 -130 -178 -117 -186 -70 -157 -107 -169 -58 -65 -96 -57 -97 -23 -218 23 -181 34 -43 7 -28 2 -28 -5 -24 -13 -20 -20 -27 -35 -35 -27 -192 -105',
 motegi:'-109 -191 -80 -144 -23 -50 -12 -43 -1 -39 10 -35 20 -30 28 -21 34 -12 36 0 41 14 64 48 126 180 120 185 121 184 125 181 42 58 24 27 24 21 30 12 31 2 31 -8 34 -22 35 -43 22 -56 3 -59 -19 -66 -137 -170 -156 -156 -155 -155 -151 -160 -48 -54 -20 -25 -12 -21 -7 -23 1 -24 8 -22 16 -18 23 -16 58 -16 219 -20 104 -2 107 31 110 78 120 184 72 147 45 66 35 33 38 22 46 10 56 -6 58 -16 43 -6 43 7 42 23 33 35 27 58 -10 218 -9 107 1 44 4 28 8 23 14 19 20 13 23 5 24 -1 37 -14 164 -146 159 -152 143 -123 35 -27 23 -15 23 -8 24 -2 22 7 18 15 11 22 1 23 -6 23 -18 31 -161 151 -161 149 -163 149 -162 149 -161 150 -161 149 -74 68 -28 23 -24 15 -26 8 -28 -2 -26 -11 -27 -23 -71 -147 -43 -85 -56 -63 -79 -46 -62 -17 -48 -1 -46 12 -33 14 -31 7 -32 -2 -29 -13 -33 -29 -109 -191 -107 -192',
 misano:'-91 200 -94 199 -43 82 -33 45 -32 29 -40 19 -44 4 -44 -3 -35 1 -31 9 -26 18 -19 26 -12 38 -15 79 -25 58 -41 49 -72 43 -109 22 -219 -15 -64 -9 -31 -6 -23 -7 -20 -13 -14 -19 -5 -23 5 -24 11 -21 22 -23 28 -16 31 -6 31 4 59 25 46 13 48 0 45 -15 166 -143 151 -160 146 -165 137 -172 128 -179 39 -61 19 -35 9 -31 0 -28 -8 -26 -16 -23 -23 -16 -27 -8 -48 1 -203 81 -186 118 -101 56 -95 29 -68 4 -36 -4 -23 -6 -21 -11 -17 -17 -9 -22 1 -24 9 -22 19 -26 190 -107 206 -76 205 -79 205 -82 205 -66 219 -7 216 42 191 71 123 81 53 49 33 50 17 57 -25 169 -13 38 -12 25 -14 20 -18 14 -23 7 -24 -3 -20 -13 -15 -19 -11 -30 -2 -47 4 -96 -7 -60 -20 -52 -35 -44 -198 -91 -136 -46 -50 -16 -39 -6 -36 4 -33 14 -29 27 -101 195',
 sachsenring:'182 -124 183 -121 182 -124 185 -119 93 -54 44 -21 30 -9 24 -2 24 4 21 11 16 17 9 22 0 24 -8 27 -49 72 -27 50 -12 50 5 56 22 51 39 45 57 37 36 25 21 24 13 25 6 27 -3 24 -9 22 -16 17 -21 12 -27 5 -28 -3 -25 -12 -20 -20 -14 -28 -24 -77 -30 -51 -43 -42 -54 -26 -59 -8 -47 6 -40 18 -33 29 -21 39 -10 55 17 102 35 76 53 65 80 51 97 24 99 -6 92 -38 174 -135 112 -108 55 -69 31 -78 4 -83 -82 -194 -117 -135 -93 -62 -87 -30 -95 -3 -103 33 -118 82 -119 56 -218 18 -219 -22 -216 -40 -194 -28 -64 -7 -63 9 -57 29 -47 48 -29 61 -8 111 46 215 29 137 11 43 15 36 26 31 35 19 43 8 51 -7 186 -116',
 brno:'-220 5 -220 1 -220 1 -160 1 -64 -4 -57 -17 -52 -37 -42 -59 -20 -60 -1 -64 21 -64 45 -61 62 -43 215 -42 213 -57 204 -82 198 -95 198 -96 159 -76 53 -28 40 -33 28 -44 11 -46 -2 -44 -15 -41 -29 -37 -71 -53 -40 -33 -29 -42 -14 -46 1 -52 21 -56 40 -49 178 -129 177 -130 177 -131 116 -86 53 -35 49 -18 40 -3 35 6 32 16 25 26 51 117 13 46 3 48 -11 42 -22 38 -34 28 -86 31 -45 17 -37 23 -27 34 -15 37 -1 40 11 38 24 36 42 32 76 23 218 25 52 6 48 -3 37 -14 32 -24 24 -36 12 -42 -1 -56 3 -44 15 -41 30 -37 37 -25 42 -12 47 2 193 104 187 117 187 115 188 114 102 64 45 33 29 33 18 40 4 44 -11 46 -27 44 -43 36 -52 19 -217 -23 -178 -30 -55 -6 -44 3 -42 14 -34 28 -21 33 -10 43 -3 56 -11 51 -24 41 -36 32 -117 37 -220 7 -220 8 -219 11 -196 12 -72 8 -59 22 -51 39 -33 45 -19 52 -2 80 -7 67 -31 69 -49 53 -62 36 -217 22 -220 -11',
 sonoma:'-151 12 -128 46 -105 79 -67 89 -32 82 -6 99 4 44 -1 36 -12 34 -22 28 -33 22 -73 21 -215 -34 -85 -24 -55 -7 -56 8 -60 30 -38 30 -37 23 -43 11 -213 -47 -49 -18 -32 -16 -22 -18 -16 -22 -9 -27 1 -28 9 -26 76 -103 65 -59 87 -40 114 -12 210 64 74 30 55 11 51 -2 49 -19 43 -36 26 -39 13 -42 -1 -44 -20 -56 -37 -47 -82 -48 -217 -18 -220 17 -219 12 -149 1 -31 -1 -24 -2 -23 -7 -19 -14 -10 -22 5 -23 18 -14 24 -4 207 11 158 -24 136 -7 76 -1 76 -23 83 -49 109 -36 220 -5 220 2 64 2 28 2 23 4 22 11 17 16 17 23 16 17 21 11 24 4 23 -5 79 -46 84 -37 83 -8 205 75 180 126 102 71 23 16 19 15 15 18 6 23 -8 21 -20 13 -24 1 -23 -5 -195 -93 -214 -47',
 texas:'220 -10 214 -50 201 -79 124 -79 94 -109 55 -124 13 -135 -30 -136 -74 -123 -105 -91 -206 -73 -220 -14 -220 -1 -220 1 -220 2 -178 24 -143 62 -105 92 -75 127 -29 121 13 142 54 125 104 115 192 106 208 73 217 32',
 pocono:'220 0 220 0 220 1 220 3 220 2 220 -2 183 -12 142 -42 113 -75 81 -103 44 -124 3 -135 -47 -144 -104 -135 -179 -128 -188 -114 -188 -115 -188 -115 -187 -115 -187 -117 -186 -116 -188 -115 -165 -80 -149 -31 -151 13 -163 74 -161 148 -143 167 -142 169 -142 168 -141 168 -102 158 -47 156 1 156 48 143 108 139 153 100 212 54 220 5 220 -5 220 -1',
 michigan:'220 -8 218 -28 215 -48 209 -68 193 -104 131 -123 83 -145 33 -152 -17 -162 -66 -145 -117 -125 -194 -101 -215 -44 -220 -6 -220 -1 -220 -1 -220 -1 -220 -2 -220 3 -218 33 -177 72 -125 99 -87 128 -44 166 7 155 63 159 143 161 188 112 207 76 213 53 217 34 220 13',
 norisring:'109 -67 45 -26 37 -31 189 -112 84 -47 62 -44 149 -128 51 -56 15 -18 17 -18 21 -11 23 3 15 17 -1 23 -14 19 -116 116 -111 92 -187 115 -145 86 -24 14 -21 13 -17 16 -3 22 11 22 26 45 12 20 11 21 -1 24 -13 19 -20 14 -190 110 -191 110 -190 111 -156 98 -51 45 -134 174 -31 42 -15 19 -16 17 -22 4 -14 -17 1 -24 53 -213 34 -116 22 -55 27 -40 184 -120 191 -109 189 -114',
 sugo:'-220 1 -204 2 -52 -2 -39 -7 -36 -17 -28 -29 -16 -36 -6 -44 7 -39 18 -35 28 -28 36 -17 52 -6 92 6 55 -5 49 -17 47 -38 38 -60 47 -153 12 -38 6 -28 0 -24 -6 -23 -14 -19 -19 -14 -23 -6 -28 1 -57 18 -33 16 -25 19 -18 26 -16 46 -17 44 -36 43 -176 132 -76 59 -36 26 -36 16 -40 4 -43 -10 -44 -26 -51 -45 -25 -25 -18 -27 -9 -31 2 -32 13 -33 33 -40 199 -92 203 -83 204 -84 204 -82 205 -80 174 -58 39 -11 28 -5 27 1 27 10 21 17 17 27 8 31 -3 36 -76 163 -25 59 -12 42 -1 43 17 49 76 93 38 35 42 23 55 9 120 -29 141 -74 79 -30 71 -10 59 8 54 26 49 47 33 63 13 71 -8 67 -40 78 -70 65 -94 43 -218 23 -220 2 -220 4 -220 -2'};
const GEO={
 monza:[0,0,37,-426,53,-605,55,-612,60,-617,66,-618,74,-617,82,-616,89,-617,97,-625,98,-630,72,-733,68,-759,67,-783,69,-809,78,-936,82,-957,87,-977,94,-997,103,-1020,113,-1042,129,-1066,145,-1086,167,-1109,190,-1130,217,-1149,245,-1165,277,-1180,308,-1191,343,-1201,383,-1208,424,-1212,582,-1225,775,-1237,787,-1238,793,-1241,798,-1246,804,-1268,807,-1275,812,-1279,819,-1281,846,-1286,874,-1292,915,-1305,1096,-1366,1112,-1369,1126,-1369,1141,-1367,1151,-1363,1161,-1357,1170,-1351,1181,-1338,1188,-1328,1192,-1316,1195,-1303,1202,-1217,1217,-1071,1217,-1058,1214,-1050,1211,-1043,1205,-1038,1194,-1030,1075,-967,979,-913,919,-880,890,-864,857,-841,834,-823,813,-805,708,-716,634,-648,476,-511,381,-428,368,-415,363,-407,362,-398,362,-388,366,-366,366,-355,366,-337,365,-328,361,-316,356,-302,347,-288,334,-273,320,-261,308,-252,302,-246,298,-236,294,-219,284,-140,274,-56,196,696,192,723,189,736,183,749,174,759,164,768,149,778,134,784,116,787,101,786,86,783,70,776,54,769,42,761,27,750,11,732,0,717,-10,700,-18,680,-26,658,-32,636,-34,617,-38,588,-38,558,-39,531,-40,476,-41,428,-40,376,-34,308,-11,92],
 spa:[0,0,-113,-197,-115,-206,-110,-214,-99,-217,-87,-214,-50,-195,41,-152,84,-126,130,-92,170,-58,202,-23,376,182,388,193,409,206,446,230,463,246,476,268,485,288,491,311,496,352,499,366,504,380,514,398,599,534,654,620,669,652,679,676,690,715,758,952,863,1312,888,1399,889,1413,886,1428,878,1441,866,1451,850,1459,841,1468,835,1479,830,1494,831,1510,852,1603,851,1619,848,1634,837,1650,823,1661,584,1825,569,1832,554,1832,538,1827,525,1818,516,1804,512,1791,511,1776,516,1763,524,1749,536,1739,641,1675,652,1663,658,1652,661,1638,659,1622,616,1495,603,1444,572,1285,557,1194,554,1178,546,1161,536,1148,521,1133,504,1122,486,1115,466,1112,404,1108,380,1110,358,1117,336,1126,318,1138,297,1157,283,1176,269,1204,210,1351,157,1482,145,1502,132,1516,114,1527,95,1532,78,1532,61,1529,46,1522,22,1506,6,1500,-14,1496,-33,1499,-51,1504,-66,1515,-75,1527,-87,1543,-184,1694,-194,1703,-205,1709,-220,1712,-236,1711,-249,1705,-315,1657,-353,1629,-363,1617,-373,1602,-379,1587,-383,1570,-384,1552,-381,1531,-374,1513,-366,1489,-353,1454,-330,1414,-305,1379,-267,1337,-205,1276,-168,1247,-136,1229,26,1145,49,1130,72,1113,92,1094,110,1073,126,1051,148,1011,166,972,206,883,213,864,217,843,218,817,214,794,190,733,164,665,132,581,124,550,117,513,112,479,109,450,100,315,102,306,107,300,116,297,130,300,145,300,155,297,161,290,163,282,159,271,107,187],
 silverstone:[0,0,187,-16,220,-14,245,-6,262,5,282,28,294,54,305,87,319,143,333,197,342,258,345,296,350,388,352,467,356,498,367,526,390,566,399,589,399,607,394,627,363,710,361,743,366,767,377,787,408,830,415,850,416,874,411,895,392,919,368,936,334,955,309,970,290,988,269,1023,228,1100,1,1515,-74,1630,-95,1659,-112,1674,-132,1684,-152,1689,-171,1687,-192,1682,-210,1675,-226,1662,-239,1642,-243,1635,-264,1591,-286,1552,-311,1519,-327,1500,-346,1479,-379,1446,-452,1359,-459,1354,-469,1353,-479,1358,-510,1386,-521,1389,-531,1388,-540,1384,-553,1372,-566,1359,-583,1337,-595,1314,-603,1290,-611,1262,-611,1252,-609,1241,-603,1230,-589,1207,-365,918,-315,853,-305,841,-286,829,-264,824,-247,824,-222,826,-153,836,-130,839,-107,840,-80,836,-56,830,-34,818,109,705,118,699,129,694,141,692,150,696,158,703,163,711,187,796,194,808,204,815,216,815,229,810,237,799,243,788,253,761,261,737,267,714,270,692,272,668,271,644,266,633,253,619,-209,200,-221,192,-239,183,-260,180,-283,183,-305,194,-313,204,-319,218,-328,294,-334,310,-345,323,-362,331,-381,333,-401,328,-416,318,-425,307,-432,293,-433,279,-430,263,-419,238,-359,120,-340,98,-321,79,-295,56,-273,41,-245,30,-221,22,-171,16],
 monaco:[0,0,-2,-10,1,-19,6,-31,12,-40,29,-61,116,-178,118,-190,126,-195,135,-193,142,-186,145,-176,146,-165,146,-154,147,-145,150,-136,156,-126,163,-113,168,-103,171.5,-94,175,-84,183,-79,192,-79.3,199,-84,202.5,-93,200.5,-102,194,-116,186,-128,178,-139,173,-148,172,-157,176,-166,186,-173,200,-174,209,-177,219,-181,231,-185,245,-186,252,-183,255,-171,253,-106,242,-38,232,5,220,36,200,71,176,101,143,138,94,167,65,181,10,207,-27,220,-83,232,-118,238,-137,242,-140,247,-141,257,-144,263,-152,265,-163,267,-175,260,-182,260,-282,273,-331,280,-376,287,-389,289,-397,290,-403,296,-413,315,-421,333,-427,351,-430,364,-433,386,-433,424,-433,434,-430,440,-424,447,-412,456,-404,463,-400,472,-398,483,-384,565,-381,579,-380,584,-380,590,-391,600,-399,604,-401,609,-400,621,-391,647,-382,667,-374,683,-359,704,-341,722,-328,729,-313,736,-305,740,-297,757,-299,764,-306,768,-336,776,-353,778,-364,778,-374,777,-380,772,-384,768,-384,759,-385,752,-388,743,-405,722,-418,703,-427,688,-437,660,-460,582,-466,556,-471,529,-476,490,-481,439,-481,406,-479,380,-476,354,-471,335,-466,318,-463,308,-462,299,-462,286,-462,277,-460,272,-453,269,-436,265,-420,264,-400,262,-371,258,-345,254,-279,234,-243,225,-209,219,-186,217,-168,211,-116,186,-94,177,-60,170,-33,166,-6,161,9,156,27,145,42,129,51,115,55,101,55,86,52,71,46,56,39,41,27,32,16,21,10,17,5,12],
 interlagos:[0,0,59,226,65,249,71,263,85,284,92,290,103,294,113,294,124,292,130,289,149,272,167,252,174,247,183,244,192,243,205,247,234,265,257,274,273,278,289,280,303,281,324,279,339,275,359,268,377,258,395,244,410,229,421,212,430,197,437,180,465,88,477,42,497,-36,522,-135,565,-299,580,-358,591,-399,597,-418,599,-430,597,-442,594,-450,588,-459,577,-466,564,-472,545,-476,489,-487,467,-489,453,-488,436,-486,421,-481,407,-473,393,-465,380,-455,367,-441,350,-419,293,-342,259,-294,230,-254,199,-213,182,-190,170,-173,161,-163,151,-157,137,-152,121,-150,98,-151,83,-153,70,-157,59,-162,40,-172,31,-181,25,-189,19,-201,14,-217,9,-240,4,-262,-2,-302,-4,-318,-3,-335,1,-348,7,-354,12,-356,17,-358,25,-359,33,-357,41,-354,64,-337,73,-331,80,-328,88,-327,95,-326,103,-327,113,-331,126,-341,133,-352,137,-363,137,-373,136,-384,132,-393,122,-407,113,-416,82,-446,66,-465,54,-481,46,-503,40,-530,37,-547,36,-562,37,-574,42,-582,46,-587,52,-589,57,-590,64,-589,72,-586,110,-543,143,-507,149,-502,161,-493,173,-488,182,-486,194,-484,204,-483,217,-483,236,-485,251,-490,266,-499,282,-512,291,-523,301,-536,326,-576,354,-623,386,-674,388,-680,388,-687,386,-694,383,-701,376,-708,359,-716,335,-725,286,-743,276,-746,264,-748,239,-745,218,-742,171,-732,155,-726,124,-713,108,-707,72,-687,57,-677,45,-666,32,-654,22,-642,12,-628,4,-610,-3,-591,-13,-552,-25,-502,-32,-456,-46,-406,-54,-369,-61,-343,-64,-324,-64,-299,-63,-268,-60,-246,-54,-219,-44,-181,-15,-61],
 austin:[0,0,165,131,211,162,246,183,259,190,264,191,270,190,275,187,279,182,280,177,280,171,244,69,228,21,225,7,225,-6,225,-20,228,-34,233,-51,241,-66,250,-79,261,-92,275,-102,292,-113,389,-172,428,-197,436,-205,444,-215,450,-223,455,-235,459,-244,470,-273,476,-282,485,-293,496,-301,505,-305,528,-314,546,-323,556,-331,562,-339,568,-349,570,-362,574,-383,576,-397,579,-412,584,-423,589,-433,597,-443,605,-453,617,-463,630,-473,645,-482,661,-488,675,-491,686,-492,695,-491,710,-487,805,-444,814,-440,823,-440,831,-443,850,-455,872,-473,888,-489,904,-510,916,-524,927,-533,939,-538,948,-540,961,-540,976,-536,987,-529,996,-521,1001,-514,1006,-506,1011,-498,1018,-490,1026,-487,1034,-487,1204,-525,1215,-528,1222,-532,1227,-537,1327,-657,1414,-762,1448,-805,1462,-830,1463,-836,1461,-842,1452,-849,1446,-850,1440,-850,1431,-848,1249,-790,1122,-755,982,-721,814,-687,709,-670,613,-656,327,-625,295,-619,289,-611,294,-601,313,-581,378,-492,406,-446,408,-439,406,-429,402,-423,395,-417,389,-416,377,-414,324,-419,318,-421,314,-425,309,-430,305,-438,295,-467,290,-478,283,-489,248,-524,243,-528,236,-531,230,-532,196,-535,189,-535,181,-527,179,-521,182,-514,248,-401,275,-351,277,-337,276,-324,274,-313,271,-302,264,-281,253,-259,247,-250,235,-242,222,-236,168,-211,157,-208,146,-208,127,-209,108,-212,89,-218,70,-226,52,-236,40,-245,32,-258,-30,-345,-79,-405,-85,-412,-92,-415,-102,-417,-111,-416,-123,-413,-137,-409,-149,-404,-349,-317,-360,-309,-365,-302,-367,-294,-365,-288,-360,-283,-354,-278,-250,-194],
 spielberg:[0,0,-86,23,-300,81,-315,82,-325,73,-341,41,-394,-29,-451,-110,-495,-180,-536,-250,-603,-395,-621,-433,-649,-478,-693,-531,-765,-603,-831,-669,-835,-678,-835,-687,-827,-692,-810,-695,-755,-701,-701,-704,-644,-703,-591,-698,-528,-688,-338,-651,-251,-640,-64,-632,-49,-627,-39,-617,-36,-605,-37,-593,-42,-582,-60,-555,-75,-537,-102,-513,-132,-497,-169,-485,-208,-479,-249,-482,-409,-507,-430,-505,-448,-498,-463,-488,-477,-474,-485,-457,-490,-439,-490,-422,-488,-404,-483,-390,-405,-256,-392,-242,-372,-229,-348,-224,-325,-226,-301,-236,-286,-248,-271,-266,-257,-285,-242,-300,-223,-313,-202,-325,-172,-336,-140,-343,107,-348,298,-353,318,-352,338,-346,354,-334,367,-317,377,-296,416,-166,418,-154,416,-145,411,-138,396,-126,376,-114,350,-101,320,-89,286,-77],
 zandvoort:[0,0,109,-262,150,-358,160,-368,173,-374,186,-376,199,-374,211,-365,220,-355,224,-342,225,-328,213,-300,178,-217,167,-178,162,-137,165,-99,161,-84,153,-73,136,-60,117,-52,67,-33,54,-23,50,-9,50,4,55,17,65,27,77,32,96,31,188,2,231,-6,268,-7,301,-5,332,0,354,7,390,15,424,18,447,13,476,5,510,-12,550,-38,577,-51,602,-58,634,-61,659,-61,764,-54,788,-49,811,-37,827,-24,837,-9,847,7,852,26,854,47,852,66,846,86,834,108,785,174,768,203,727,289,708,296,684,299,661,298,634,293,606,284,576,269,546,248,528,228,525,216,528,203,539,186,555,176,579,167,620,161,660,151,696,137,716,123,723,107,724,89,718,70,701,54,686,49,609,39,530,40,447,50,377,67,334,81,286,98,240,118,202,140,189,146,179,144,170,131,160,113,146,104,129,104,112,112,103,124,99,137,103,163,141,381,142,396,138,411,131,423,125,431,109,442,92,446,19,447,4,446,-17,443,-39,436,-57,428,-82,409,-98,388,-108,370,-116,345,-119,324,-117,289,-110,264,-6,13],
 montreal:[0,0,24,109,41,189,51,248,52,297,37,429,40,444,50,454,90,472,97,477,101,489,100,500,94,512,84,521,70,526,53,526,33,522,-13,509,-44,498,-74,482,-103,463,-169,407,-208,370,-216,359,-217,350,-217,340,-210,319,-208,306,-209,296,-214,287,-289,196,-302,184,-328,167,-343,154,-360,132,-369,109,-375,85,-378,66,-377,-77,-377,-89,-382,-98,-392,-105,-408,-109,-429,-104,-442,-102,-457,-106,-470,-115,-479,-123,-488,-134,-493,-144,-500,-164,-506,-189,-513,-219,-513,-244,-522,-353,-521,-412,-520,-460,-516,-512,-510,-553,-505,-585,-466,-740,-459,-755,-450,-760,-441,-762,-426,-763,-415,-767,-404,-773,-393,-785,-384,-799,-376,-819,-338,-973,-323,-1057,-318,-1116,-315,-1177,-316,-1196,-318,-1217,-346,-1355,-347,-1363,-346,-1370,-340,-1378,-327,-1380,-320,-1377,-314,-1371,-312,-1366,-309,-1335,-304,-1288,-302,-1272,-296,-1255,-276,-1214,-258,-1178,-167,-944,-157,-914,-22,-273,-16,-247,-17,-238,-23,-231,-34,-227,-41,-220,-44,-212,-43,-202,-19,-91],
 budapest:[0,0,-200,-159,-259,-205,-264,-213,-267,-222,-267,-232,-263,-240,-257,-245,-249,-249,-238,-250,-222,-250,-176,-249,-145,-244,-117,-236,-88,-224,-66,-212,-49,-200,114,-72,126,-66,138,-63,149,-63,159,-67,169,-70,177,-76,184,-84,188,-90,192,-100,193,-113,193,-120,189,-130,186,-140,140,-219,135,-233,134,-245,137,-255,140,-267,145,-279,196,-381,288,-565,304,-594,323,-619,347,-647,352,-655,356,-663,357,-671,354,-681,312,-838,311,-850,313,-861,316,-873,321,-884,329,-892,340,-900,351,-906,362,-908,376,-908,389,-904,405,-898,424,-886,437,-877,452,-866,468,-854,488,-833,573,-741,577,-732,578,-726,578,-718,573,-712,566,-705,561,-700,558,-694,559,-685,561,-675,592,-558,599,-543,604,-536,609,-531,615,-526,623,-523,638,-520,703,-510,716,-505,725,-500,732,-494,738,-484,740,-475,743,-465,743,-453,741,-441,725,-329,724,-309,725,-296,729,-283,734,-271,797,-171,803,-156,805,-145,805,-135,804,-125,801,-114,797,-105,790,-96,681,25,585,136,552,173,544,177,537,178,529,177,523,174,517,168,451,94,441,84,390,43,381,38,373,35,362,33,353,34,340,40,333,48,327,57,324,65,323,75,325,86,329,96,335,103,434,183,452,199,457,208,461,221,463,235,462,249,457,260,452,271,444,281,430,289,416,295,400,297,384,295,369,289,355,280],
 imola:[0,0,-33,0,-236,-44,-309,-52,-351,-52,-564,-33,-668,-9,-681,0,-687,8,-689,15,-697,48,-702,58,-715,67,-811,116,-826,132,-981,513,-983,523,-982,536,-966,595,-966,604,-971,616,-977,624,-1161,779,-1166,788,-1168,799,-1166,810,-1159,824,-1150,831,-1140,834,-1125,834,-829,796,-795,794,-746,796,-709,802,-660,811,-610,820,-584,825,-567,822,-555,816,-539,800,-522,771,-498,709,-492,682,-490,651,-495,620,-531,450,-530,440,-525,428,-504,395,-477,352,-469,348,-458,347,-451,350,-410,367,-397,368,29,366,34,368,40,380,44,392,57,395,228,325,249,313,320,264,361,228,400,188,496,95,515,81,537,71,662,15,672,6,673,-8,670,-20,633,-99,624,-107,614,-110,600,-110,590,-108,421,-44,361,-21,328,-9,300,-3,280,1],
 sakhir:[0,0,9,-335,18,-554,23,-564,31,-566,41,-563,48,-558,94,-512,106,-508,120,-509,199,-534,218,-536,235,-535,755,-435,773,-430,783,-420,785,-407,783,-396,777,-382,766,-368,753,-357,735,-344,673,-298,622,-246,610,-233,600,-216,577,-166,570,-155,558,-147,546,-141,527,-139,470,-148,455,-147,439,-144,426,-138,410,-123,294,22,283,32,267,35,257,27,253,11,254,-12,282,-177,298,-280,300,-301,297,-319,293,-333,285,-348,237,-388,231,-391,224,-389,220,-382,202,-255,198,-170,189,-17,184,142,178,288,180,312,189,326,204,333,225,338,246,336,273,331,300,318,323,302,346,279,359,256,385,191,399,163,413,147,430,132,452,119,481,112,514,111,537,117,568,131,649,171,665,183,680,197,687,210,696,225,696,238,688,252,674,265,655,280,40,622,29,627,11,628,4,621,-24,563,-26,540,-26,497,-18,260],
 vegas:[0,0,55,-62,67,-75,75,-89,78,-105,71,-120,59,-130,38,-138,19,-141,-1,-140,-19,-135,-58,-111,-94,-75,-108,-66,-138,-59,-155,-60,-185,-70,-201,-79,-216,-92,-242,-126,-252,-155,-259,-1009,-254,-1022,-243,-1029,-66,-1025,-13,-1026,15,-1032,26,-1042,58,-1072,72,-1092,83,-1113,91,-1132,95,-1156,98,-1185,98,-1202,88,-1208,62,-1211,53,-1217,45,-1229,42,-1247,44,-1261,69,-1303,73,-1315,83,-1335,80,-1355,59,-1368,22,-1373,-260,-1380,-364,-1395,-398,-1411,-436,-1450,-468,-1515,-518,-1631,-550,-1665,-583,-1687,-617,-1700,-670,-1716,-730,-1728,-738,-1726,-746,-1720,-752,-1700,-758,-1686,-820,-1566,-859,-1494,-879,-1457,-900,-1422,-936,-1361,-972,-1278,-992,-1215,-1013,-1144,-1027,-1092,-1038,-1041,-1047,-989,-1056,-913,-1058,-868,-1060,-815,-1059,-672,-1059,-590,-1058,-528,-1070,-203,-1074,-37,-1074,47,-1077,147,-1072,155,-1064,157,-1045,157,-1032,162,-1001,193,-974,208,-938,215,-782,218,-579,216,-411,217,-329,216,-262,207,-192,193,-173,185,-159,176,-147,165],
 barcelona:[0,0,-124,196,-193,306,-265,418,-340,538,-365,578,-373,587,-381,594,-387,597,-398,598,-409,597,-416,595,-424,591,-450,575,-458,571,-472,568,-484,568,-501,572,-511,578,-582,631,-592,636,-603,640,-616,644,-630,646,-641,646,-653,646,-667,644,-681,640,-697,632,-705,626,-713,619,-720,613,-738,589,-747,570,-753,550,-755,535,-757,518,-756,500,-754,481,-746,450,-737,425,-728,406,-718,390,-594,194,-586,187,-576,181,-557,176,-544,177,-534,180,-523,187,-510,197,-502,206,-492,226,-488,241,-487,265,-488,279,-491,294,-498,310,-511,333,-601,474,-603,483,-604,492,-601,502,-597,508,-593,514,-585,519,-576,522,-569,523,-558,521,-553,519,-417,458,-398,446,-379,432,-361,415,-347,398,-293,314,-287,302,-285,293,-287,279,-294,267,-305,257,-329,242,-343,232,-350,223,-358,213,-362,205,-396,125,-434,34,-437,19,-437,3,-436,-9,-433,-21,-426,-35,-420,-44,-407,-58,-395,-67,37,-288,53,-296,60,-305,64,-313,65,-322,62,-333,57,-342,50,-349,39,-357,22,-364,11,-367,-3,-369,-16,-370,-29,-369,-43,-365,-62,-356,-75,-348,-94,-332,-112,-319,-125,-313,-144,-312,-156,-315,-170,-322,-181,-331,-188,-342,-194,-354,-195,-367,-196,-374,-192,-391,-185,-404,-175,-414,-72,-498,-61,-507,-49,-514,-37,-519,-21,-521,-5,-522,10,-519,22,-513,46,-498,73,-481,97,-465,112,-456,163,-424,176,-415,183,-407,191,-397,196,-386,201,-372,204,-358,204,-339,201,-321,187,-293]};
// el: height in metres at points around the lap (fraction, height) relative to the start line; tar: share of corners with painted tarmac run-off
const RW=[0xd8202c,0xf2f2f2],OLDGP=[
 {id:'sakhir',name:'Sakhir',note:'Desert floodlights and heavy braking',theme:'sands',tod:'night',tar:.9,kc:RW,el:[[0,0],[.12,2],[.22,9],[.3,14],[.4,6],[.5,-1],[.6,-4],[.72,3],[.8,10],[.88,4],[1,0]]},
 {id:'monza',name:'Monza',note:'The temple of speed',theme:'park',tar:.45,kc:[0x1f8f4a,0xf2f2f2,0xd8202c],el:[[0,0],[.2,3],[.35,8],[.5,9],[.62,1],[.78,-3],[1,0]]},
 {id:'spa',name:'Spa-Francorchamps',note:'Eau Rouge and the Ardennes hills',theme:'alpine',tar:.4,kc:[0xd8202c,0xf2c200],el:[[0,0],[.03,3],[.07,-8],[.12,-22],[.155,14],[.25,46],[.34,66],[.4,58],[.47,40],[.53,22],[.6,0],[.68,-21],[.72,-27],[.8,-18],[.88,-6],[.95,-1],[1,0]]},
 {id:'silverstone',name:'Silverstone',note:'Fast sweeps on an old airfield',theme:'meadow',tar:.75,kc:[0xd8202c,0xf2f2f2,0x2251c9],el:[[0,0],[.2,-3],[.4,4],[.6,-4],[.8,2],[1,0]]},
 {id:'monaco',name:'Monaco',note:'Barriers, harbour and hairpins',theme:'city',street:1,sh:2450,pr:30,sea:[.85,.5],kc:RW,el:[[0,1],[.06,3],[.14,17],[.21,28],[.28,22],[.33,15],[.4,5],[.5,4],[.6,1],[.8,1],[.92,2],[1,1]]},
 {id:'imola',name:'Imola',note:'Old-school kerbs and gravel',theme:'park',tar:.15,kc:RW,el:[[0,0],[.14,2],[.25,8],[.34,4],[.43,22],[.5,8],[.6,30],[.68,24],[.76,6],[.86,1],[1,0]]},
 {id:'montreal',name:'Montreal',note:'Island straights and the final chicane wall',theme:'coast',tar:.3,kc:RW,narrow:1,el:[[0,2],[.3,3],[.6,2],[1,2]]},
 {id:'barcelona',name:'Barcelona',note:'Long corners that punish the tires',theme:'dry',tar:.5,kc:[0xd8202c,0xf2c200],el:[[0,0],[.15,5],[.27,-2],[.4,-14],[.5,6],[.58,16],[.7,-4],[.82,8],[.92,4],[1,0]]},
 {id:'spielberg',name:'Spielberg',note:'Short, steep and flat out',theme:'alpine',tar:.8,kc:RW,el:[[0,0],[.1,12],[.2,24],[.31,42],[.4,34],[.47,21],[.58,14],[.68,16],[.8,8],[.92,-7],[1,0]]},
 {id:'budapest',name:'Budapest',note:'Twisty, dusty, hard to pass',theme:'dry',tar:.35,kc:[0xd8202c,0xf2f2f2,0x1f8f4a],el:[[0,0],[.08,-3],[.17,-14],[.22,-21],[.35,4],[.5,9],[.62,6],[.75,1],[.86,-4],[1,0]]},
 {id:'zandvoort',name:'Zandvoort',note:'Rollercoaster through the dunes',theme:'dunes',sea:[-1,0],tar:.1,kc:[0xff7a12,0xf2f2f2],el:[[0,3],[.07,5],[.15,9],[.22,2],[.3,14],[.36,18],[.43,10],[.52,7],[.62,9],[.72,5],[.85,2],[.94,6],[1,3]]},
 {id:'austin',name:'Austin',note:'The climb to turn one',theme:'dry',tar:.8,kc:[0xd8202c,0xf2f2f2,0x2251c9],el:[[0,0],[.05,22],[.075,30],[.14,12],[.25,2],[.4,-4],[.5,4],[.6,-7],[.72,-10],[.82,-3],[.9,-9],[1,0]]},
 {id:'interlagos',name:'Interlagos',note:'Senna S and the uphill drag',theme:'park',tar:.35,kc:[0xf2c200,0x1f8f4a],el:[[0,0],[.08,-4],[.13,-16],[.25,-24],[.36,-38],[.46,-18],[.55,-9],[.61,-19],[.67,-12],[.74,-29],[.79,-31],[.88,-14],[.95,-3],[1,0]]},
 {id:'vegas',name:'Las Vegas',note:'The Strip after dark',theme:'neon',tod:'night',street:1,kc:[0xff2fa0,0xf2f2f2],el:[[0,0],[.3,2],[.6,1],[1,0]]}];
const TRK=[
 {id:"melbourne",name:"All Burnt Park",ct:"Horse Trailer",al:"Australia Melbourne Albert Park",note:"A lake, some swans and a cloud of tire smoke",theme:"park",tar:0.4,hi:3,sea:1,kc:RW},
 {id:"shanghai",name:"Hang Tight International",ct:"Chai-Now",al:"China Shanghai",note:"Turn one starts on Friday and ends on Sunday",theme:"meadow",tar:0.8,hi:3,kc:RW},
 {id:"suzuka",name:"So Sue Ya",ct:"Jam Pan",al:"Japan Suzuka Japanese",note:"It crosses over itself, then blames you",theme:"park",tar:0.2,kc:[0xd8202c,0xf2f2f2],br:1,el:[[0,0],[.1,-6],[.2,16],[.3,24],[.36,12],[.42,8],[.5,18],[.62,14],[.72,6],[.78,8],[.88,10],[.95,4],[1,0]]},
 {id:"sakhir",name:"Sucker International",ct:"No Rain",al:"Bahrain Sakhir Bahrain",note:"You came for the beach. There is no beach"},
 {id:"jeddah",name:"Yeah, Dead",ct:"Gaudy Arabia",al:"Saudi Arabia Jeddah Corniche KSA",note:"Twenty-seven corners, no survivors, lovely view",theme:"city",street:1,tod:"night",sea:[-1, 0],hi:1,kc:RW},
 {id:"miami",name:"Me Me Me International",ct:"United Steaks",al:"United States Miami USA US America American",note:"Fake marina, real influencers",theme:"palms",tar:0.8,hi:2,kc:[0x18b7b0,0xff6fae]},
 {id:"imola",name:"Ima Losa",ct:"Fix-It-Ally",al:"Italy Imola Enzo Dino Ferrari Italian",note:"Old-school gravel for old-school mistakes"},
 {id:"monaco",name:"Monotono",ct:"MoneyCo",al:"Monaco Monaco Monte Carlo",note:"Seventy-eight laps, zero overtakes, one very smug yacht"},
 {id:"montreal",name:"Mon Trial",ct:"Can't-Ada",al:"Canada Montreal Gilles Villeneuve",note:"The wall at the end is the judge"},
 {id:"barcelona",name:"Boreselona",ct:"Sprain",al:"Spain Barcelona Catalunya Spanish",note:"Everyone has tested here. Everyone is tired"},
 {id:"madrid",name:"Mad Ride",ct:"Sprain",al:"Spain Madrid Madring Spanish",note:"Built in a car park, priced like a palace",theme:"dry",tar:0.8,hi:9,kc:RW},
 {id:"spielberg",name:"Spillberg",ct:"Lostria",al:"Austria Spielberg Red Bull Ring Austria",note:"Nine corners, all of them wide"},
 {id:"silverstone",name:"Silver Spoon",ct:"Untied Kingdom",al:"United Kingdom Silverstone UK England Britain British",note:"Posh sandwiches in a wet airfield"},
 {id:"spa",name:"Splat-Frankly-Damp",ct:"Bulge-ium",al:"Belgium Spa Francorchamps",note:"Raining at one end, denial at the other"},
 {id:"budapest",name:"Hungry O-Ring",ct:"Hangry",al:"Hungary Budapest Hungaroring",note:"It seals perfectly. Nobody gets past"},
 {id:"zandvoort",name:"Sand Abort",ct:"Nether Regions",al:"Netherlands Zandvoort Holland Dutch",note:"The beach is on your left, right and front wing"},
 {id:"monza",name:"Moansalot",ct:"Fix-It-Ally",al:"Italy Monza Italian",note:"The home fans are taking it very well"},
 {id:"baku",name:"Back Oops",ct:"Azure by Jan",al:"Azerbaijan Baku",note:"Has a lovely escape road. You will see all of it",theme:"city",street:1,tar:0,hi:3,sea:[0, 1],kc:RW},
 {id:"singapore",name:"Sweat-a-Pore",ct:"Fine-a-Pore",al:"Singapore Singapore Marina Bay",note:"Two hours in a sauna, wearing a helmet",theme:"neon",street:1,tod:"night",hi:1,kc:RW},
 {id:"austin",name:"Exhaustin'",ct:"United Steaks",al:"United States Austin COTA Circuit of the Americas USA US America American",note:"Twenty corners and a nine-dollar water"},
 {id:"mexico",name:"Wrecksico City",ct:"Flexico",al:"Mexico Mexico City Hermanos Rodriguez",note:"Thin air, thick crowds, no grip",theme:"dry",tar:0.8,hi:2,kc:[0x1f8f4a,0xf2f2f2,0xd8202c]},
 {id:"interlagos",name:"Into Lake Goes",ct:"Frazzle",al:"Brazil Interlagos Sao Paulo Brazilian Brasil",note:"There are two lakes. Pick one"},
 {id:"vegas",name:"Lost Wages",ct:"United Steaks",al:"United States Las Vegas USA US America American",note:"The house always wins. So do the walls"},
 {id:"lusail",name:"Loose Nail",ct:"Catarrh",al:"Qatar Lusail Losail Qatar",note:"Check your tires. Check them again",theme:"sands",tar:0.9,tod:"night",hi:2,kc:[0x7a1638,0xf2f2f2]},
 {id:"yasmarina",name:"Yes-Men Marina",ct:"United Air-Con Estates",al:"United Arab Emirates Yas Marina Abu Dhabi UAE",note:"Season finale. Bring a lawyer",theme:"sands",tar:0.95,tod:"dusk",hi:2,kc:[0x2251c9,0xf2f2f2]},
 {id:"istanbul",name:"Instant Bull",ct:"Jerky",al:"Turkey Istanbul Park Turkey Turkiye",note:"Great track. Cancelled again. Definitely back next year",theme:"dry",tar:0.6,hi:22,kc:RW},
 {id:"portimao",name:"Party Meow",ct:"Port-You-Guzzle",al:"Portugal Portimao Algarve",note:"Nine lives recommended for the hills",theme:"dry",tar:0.5,hi:26,kc:RW},
 {id:"sepang",name:"Seeping International",ct:"Amnesia",al:"Malaysia Sepang Malaysia",note:"Scheduled daily for exactly when it rains",theme:"palms",tar:0.4,hi:9,dryl:1,kc:RW},
 {id:"hockenheim",name:"Brokenheim",ct:"Gear Mania",al:"Germany Hockenheim German",note:"Sold the forest, still could not afford the race",theme:"park",tar:0.6,hi:3,kc:RW},
 {id:"nurburgring",name:"Nerdburgring",ct:"Gear Mania",al:"Germany Nurburgring GP German",note:"The safe one. Nobody brags about this one",theme:"alpine",tar:0.4,hi:20,kc:RW},
 {id:"mugello",name:"Mudjello",ct:"Fix-It-Ally",al:"Italy Mugello Tuscany Italian",note:"Wobbly in all the right places",theme:"dry",tar:0.2,hi:20,kc:RW},
 {id:"paulricard",name:"Poor Regard",ct:"Fat Chance",al:"France Paul Ricard Le Castellet French",note:"Stripes so loud they void your eye test",theme:"dry",tar:1,hi:8,kc:[0x2251c9,0xf2f2f2,0xd8202c]},
 {id:"magnycours",name:"Many Snores",ct:"Fat Chance",al:"France Magny-Cours French",note:"Middle of nowhere, then left a bit",theme:"meadow",tar:0.4,hi:10,kc:RW},
 {id:"estoril",name:"Nostril",ct:"Port-You-Guzzle",al:"Portugal Estoril",note:"Blows hot, blows cold, mostly blows",theme:"dry",tar:0.2,hi:14,kc:RW},
 {id:"sochi",name:"So Cheap",ct:"Ruse-ia",al:"Russia Sochi",note:"It only cost fifty billion",theme:"coast",tar:1,hi:1,kc:RW},
 {id:"indianapolis",name:"Indy Apologies",ct:"United Steaks",al:"United States Indianapolis road course GP USA US America American",note:"Six cars turned up once. We are still sorry",theme:"meadow",tar:0.4,hi:1,kc:RW},
 {id:"watkins",name:"Walk-Ins Welcome",ct:"United Steaks",al:"United States Watkins Glen USA US America American",note:"Blue rails, no appointment necessary",theme:"park",tar:0.3,hi:22,kc:[0x2251c9,0xf2c200]},
 {id:"kyalami",name:"Cry Mommy",ct:"South Traffica",al:"South Africa Kyalami South Africa",note:"High altitude, higher blood pressure",theme:"dry",tar:0.4,hi:26,kc:RW},
 {id:"buenosaires",name:"No Bueno Airs",ct:"Argue-ntina",al:"Argentina Buenos Aires Galvez",note:"It takes two to tangle",theme:"meadow",tar:0.2,hi:2,kc:[0x6ab7e8,0xf2f2f2]},
 {id:"jacarepagua",name:"Jack-a-Car",ct:"Frazzle",al:"Brazil Jacarepagua Rio de Janeiro Nelson Piquet Brazilian Brasil",note:"Left unattended. Now it is an Olympic park",theme:"palms",tar:0.2,hi:1,kc:[0xf2c200,0x1f8f4a]},
 {id:"adelaide",name:"Ad-Delayed",ct:"Horse Trailer",al:"Australia Adelaide street circuit",note:"The title decider, right after these messages",theme:"city",street:1,hi:3,kc:RW},
 {id:"aintree",name:"Ain't Free",ct:"Untied Kingdom",al:"United Kingdom Aintree UK England Britain British",note:"Horses on Saturday, horsepower on Sunday, parking extra",theme:"meadow",tar:0.05,hi:2,kc:RW},
 {id:"anderstorp",name:"Understop",ct:"Sweatin'",al:"Sweden Anderstorp Scandinavian Raceway",note:"The runway is long. The brakes are not",theme:"alpine",tar:0.1,hi:3,kc:RW},
 {id:"brandshatch",name:"Brains Detach",ct:"Untied Kingdom",al:"United Kingdom Brands Hatch UK England Britain British",note:"Your stomach leaves at turn one. This follows",theme:"park",tar:0.2,hi:24,kc:RW},
 {id:"bugatti",name:"Budgetti",ct:"Fat Chance",al:"France Bugatti Le Mans short French",note:"The big one, for people with things to do",theme:"park",tar:0.5,hi:8,kc:RW},
 {id:"caesars",name:"Geezers Parking",ct:"United Steaks",al:"United States Caesars Palace Las Vegas car park USA US America American",note:"A Grand Prix in an actual hotel car park",theme:"neon",street:1,hi:1,kc:RW},
 {id:"zolder",name:"Zzz... Older",ct:"Bulge-ium",al:"Belgium Zolder",note:"Wake us at the chicane",theme:"park",tar:0.2,hi:9,kc:RW},
 {id:"jerez",name:"Heresy",ct:"Sprain",al:"Spain Jerez Spanish",note:"Sherry before, during and after",theme:"dry",tar:0.3,hi:14,kc:[0xd8202c,0xf2c200]},
 {id:"jarama",name:"No Drama",ct:"Sprain",al:"Spain Jarama Spanish",note:"Nothing has happened here since 1981",theme:"dry",tar:0.2,hi:16,kc:RW},
 {id:"dijon",name:"Dee-Gone",ct:"Fat Chance",al:"France Dijon Prenois French",note:"Hot, sharp and off the calendar",theme:"meadow",tar:0.2,hi:24,kc:RW},
 {id:"donington",name:"Doin' a Ton Park",ct:"Untied Kingdom",al:"United Kingdom Donington Park UK England Britain British",note:"One wet Sunday, talked about forever",theme:"park",tar:0.4,hi:20,kc:RW},
 {id:"fuji",name:"Few-See Speedway",ct:"Jam Pan",al:"Japan Fuji Speedway Japanese",note:"There is a mountain. Take our word for it",theme:"alpine",tar:0.8,hi:22,kc:RW},
 {id:"korea",name:"Career Ending International",ct:"South Courier",al:"South Korea Korea International Yeongam Korean",note:"Built for a city that forgot to turn up",theme:"coast",tar:0.9,hi:2,kc:RW},
 {id:"longbeach",name:"Wrong Beach",ct:"United Steaks",al:"United States Long Beach street circuit USA US America American",note:"You wanted the one with sand",theme:"city",street:1,hi:5,sea:[0, 1],kc:RW},
 {id:"okayama",name:"Okay, Mama",ct:"Jam Pan",al:"Japan Okayama Aida Japanese",note:"It is fine. Stop asking",theme:"alpine",tar:0.3,hi:12,kc:RW},
 {id:"riverside",name:"River's Dried",ct:"United Steaks",al:"United States Riverside USA US America American",note:"No river, no side. Now a shopping mall",theme:"desert",tar:0.05,hi:14,kc:RW},
 {id:"nordschleife",name:"Nord-Short-Life",ct:"Gear Mania",al:"Germany Nurburgring Nordschleife Green Hell German",note:"20.8 km, 150-odd corners, one long scream",theme:"alpine",f:2,narrow:1,tar:0.05,el:[[0,0],[.04,-8],[.09,2],[.14,-40],[.2,-60],[.26,-120],[.3,-170],[.35,-215],[.4,-265],[.45,-220],[.5,-150],[.56,-60],[.6,-10],[.64,8],[.7,-20],[.76,-55],[.82,-45],[.88,-25],[.94,-5],[1,0]],kc:RW},
 {id:"indy500",name:"Undie 500",ct:"United Steaks",al:"United States Indy 500 Indianapolis oval Brickyard USA US America American",note:"Four left turns. Pack a spare pair",theme:"meadow",f:2,street:1,tar:0,hi:0,kc:RW},
 {id:"lemans",name:"Le Yawns",ct:"Fat Chance",al:"France Le Mans Circuit de la Sarthe 24 Hours French",note:"Twenty-four hours, eight of them interesting",theme:"park",f:2,tar:0.4,hi:16,kc:RW},
 {id:"daytona",name:"Dentona Beach",ct:"United Steaks",al:"United States Daytona 24 road course USA US America American",note:"Rubbing is racing. So is panel beating",theme:"palms",f:2,tar:0.3,hi:1,dryl:1,kc:RW},
 {id:"bathurst",name:"Mount Paranoia",ct:"Horse Trailer",al:"Australia Bathurst Mount Panorama",note:"The wall is moving. The kangaroo is watching",theme:"outback",f:2,street:1,el:[[0,0],[.06,2],[.16,22],[.26,95],[.36,150],[.44,172],[.5,165],[.56,120],[.63,70],[.7,42],[.8,20],[.92,4],[1,0]],kc:RW},
 {id:"lagunaseca",name:"Lasagna Sicka",ct:"United Steaks",al:"United States Laguna Seca Corkscrew USA US America American",note:"Five floors down the Corkscrew, and here comes lunch",theme:"dry",f:2,tar:0.1,el:[[0,0],[.08,-6],[.2,2],[.35,10],[.5,22],[.62,48],[.69,55],[.725,42],[.76,30],[.85,10],[.93,2],[1,0]],kc:RW},
 {id:"roadamerica",name:"Road Hysterica",ct:"United Steaks",al:"United States Road America Elkhart Lake USA US America American",note:"Four miles of bratwurst and braking",theme:"park",f:2,tar:0.2,hi:26,kc:RW},
 {id:"sebring",name:"Sobering",ct:"United Steaks",al:"United States Sebring 12 Hours USA US America American",note:"Spring break, then the bumps",theme:"palms",f:2,tar:0.3,hi:1,dryl:1,kc:RW},
 {id:"roadatlanta",name:"Road Tantrum",ct:"United Steaks",al:"United States Road Atlanta USA US America American",note:"Lies down on the floor at the last corner",theme:"park",f:2,tar:0.2,hi:26,kc:RW},
 {id:"midohio",name:"Mid, Oh Well",ct:"United Steaks",al:"United States Mid-Ohio USA US America American",note:"It is right there in the name",theme:"park",f:2,tar:0.1,hi:14,kc:RW},
 {id:"virginia",name:"Veer-Into-Ya",ct:"United Steaks",al:"United States VIR Virginia International Raceway USA US America American",note:"A country club with a contact policy",theme:"park",f:2,tar:0.1,hi:22,kc:RW},
 {id:"mosport",name:"Mooseport",ct:"Can't-Ada",al:"Canada Mosport Canadian Tire Motorsport Park",note:"Blind crests and polite apologies",theme:"park",f:2,tar:0.1,hi:24,kc:RW},
 {id:"limerock",name:"I'm Broke Park",ct:"United Steaks",al:"United States Lime Rock Park USA US America American",note:"No Sunday racing, no Sunday money",theme:"park",f:2,tar:0.1,hi:14,kc:RW},
 {id:"goodwood",name:"Shoulda Woulda",ct:"Untied Kingdom",al:"United Kingdom Goodwood UK England Britain British",note:"Tweed, chrome and somebody else's insurance",theme:"meadow",f:2,tar:0.05,hi:5,kc:RW},
 {id:"oultonpark",name:"Halt 'n' Park",ct:"Untied Kingdom",al:"United Kingdom Oulton Park UK England Britain British",note:"Mostly trees. You will meet one",theme:"park",f:2,tar:0.1,hi:18,kc:RW},
 {id:"thruxton",name:"Rusts-a-Ton",ct:"Untied Kingdom",al:"United Kingdom Thruxton UK England Britain British",note:"Fastest in the land, bumpiest anywhere",theme:"meadow",f:2,tar:0.1,hi:5,kc:RW},
 {id:"phillipisland",name:"Fill-Up Island",ct:"Horse Trailer",al:"Australia Phillip Island",note:"Unleaded, a pie and a gust of wind",theme:"coast",f:2,tar:0.1,hi:18,sea:[0, 1],kc:RW},
 {id:"assen",name:"Arson",ct:"Nether Regions",al:"Netherlands Assen TT Circuit Holland Dutch",note:"The cathedral of speed. Somebody brought matches",theme:"meadow",f:2,tar:0.5,hi:2,kc:RW},
 {id:"motegi",name:"Mo' Tedious",ct:"Jam Pan",al:"Japan Motegi Japanese",note:"Stop, go, stop, go, stop",theme:"park",f:2,tar:0.2,hi:14,kc:RW},
 {id:"misano",name:"Miss 'n' Go",ct:"Fix-It-Ally",al:"Italy Misano Marco Simoncelli Italian",note:"The apex was back there",theme:"coast",f:2,tar:0.6,hi:3,kc:RW},
 {id:"sachsenring",name:"Socks Missing",ct:"Gear Mania",al:"Germany Sachsenring German",note:"Left, left, left. Always only the left",theme:"meadow",f:2,tar:0.2,hi:26,kc:RW},
 {id:"brno",name:"Bruh, No",ct:"Check, Yeah",al:"Czechia Brno Masaryk Czech Republic",note:"Said to every braking point here",theme:"alpine",f:2,tar:0.2,hi:34,kc:RW},
 {id:"sonoma",name:"So, No More",ct:"United Steaks",al:"United States Sonoma Sears Point USA US America American",note:"What you said at the last winery",theme:"dry",f:2,tar:0.2,hi:30,kc:RW},
 {id:"texas",name:"Taxes Motor Speedway",ct:"United Steaks",al:"United States Texas Motor Speedway oval USA US America American",note:"Goes round and round and you still owe",theme:"dry",f:2,street:1,tar:0,hi:0,kc:RW},
 {id:"pocono",name:"Po' Corner",ct:"United Steaks",al:"United States Pocono USA US America American",note:"Could only afford three",theme:"park",f:2,street:1,tar:0,hi:0,kc:RW},
 {id:"michigan",name:"Miss-Again",ct:"United Steaks",al:"United States Michigan International Speedway oval USA US America American",note:"Five lanes wide. You still hit him",theme:"park",f:2,street:1,tar:0,hi:0,kc:RW},
 {id:"norisring",name:"No-Risk Ring",ct:"Gear Mania",al:"Germany Norisring German",note:"Two hairpins and a disclaimer",theme:"city",f:2,street:1,hi:2,kc:RW},
 {id:"sugo",name:"No, You Go",ct:"Jam Pan",al:"Japan Sugo Sportsland Japanese",note:"Room for one. Two arrive",theme:"alpine",f:2,tar:0.1,hi:34,kc:RW}];
// the first folder is every Grand Prix circuit we have a map for, the second is the rest of the world's famous ones
const GP=TRK.map(t=>{const k=OLDGP.findIndex(o=>o.id===t.id),c={f:1,...(k<0?{}:OLDGP[k]),...t,gp:1};c.seed=k<0?hashStr(c.id)%9973:k*17+11;const p=rawPts(c);c.len=p.reduce((s,v,k)=>{const b=p[(k+1)%p.length];return s+Math.hypot(v[0]-b[0],v[1]-b[1])},0);
  if(!c.el&&c.hi){// gentle invented hills where we have no survey: always back to zero at the line, never steeper than about 7%
    const r=mulberry32(c.seed*7+3),a=r()*6.28,b=r()*6.28,q=Math.min(c.hi,c.len*.006),n=14,h=u=>Math.sin(u*6.283+a)+.55*Math.sin(u*12.566+b)+.25*Math.sin(u*25.13+a*2),z=h(0);c.el=Array.from({length:n+1},(_,k)=>[k/n,+(k%n===0?0:(h(k/n)-z)*q*.42).toFixed(1)])}
  return c});
function rawPts(c){const p=[];if(GEOD[c.id]&&!GEO[c.id]){let x=0,z=0;p.push([0,0]);const d=GEOD[c.id].split(' ');for(let k=0;k<d.length;k+=2){x+=+d[k];z+=+d[k+1];p.push([x/2,z/2])}}else{const g=GEO[c.id];for(let k=0;k<g.length;k+=2)p.push([g[k],g[k+1]])}return p}
function splinePts(c){
  // survey points sit 20 to 60 m apart: run a centripetal spline through them so corners are round, not faceted
  const p=rawPts(c),n=p.length,o=[];
  for(let k=0;k<n;k++){const a=p[(k-1+n)%n],b=p[k],d=p[(k+1)%n],e=p[(k+2)%n],D=(u,v)=>Math.sqrt(Math.hypot(u[0]-v[0],u[1]-v[1]))||1,t1=D(a,b),t2=t1+D(b,d),t3=t2+D(d,e),m=Math.max(1,Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])/3));
    for(let q=0;q<m;q++){const t=t1+(t2-t1)*q/m,L=(u,v,x,y)=>[0,1].map(w=>u[w]*(y-t)/(y-x)+v[w]*(t-x)/(y-x)),A1=L(a,b,0,t1),A2=L(b,d,t1,t2),A3=L(d,e,t2,t3),B1=L(A1,A2,0,t2),B2=L(A2,A3,t1,t3);o.push(L(B1,B2,t1,t2))}}
  let q=o;if(c.sh){let d=0,k=0;while(d<c.sh)d+=Math.hypot(o[k+1][0]-o[k][0],o[k+1][1]-o[k][1]),k++;q=[...o.slice(k),...o.slice(0,k)]}for(let r=0;r<5;r++)q=q.map((v,k)=>{const a=q[(k-1+q.length)%q.length],b=q[(k+1)%q.length];return [(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});// sparse survey points can pinch a corner: relax only the parts tighter than 15 m until they are drivable
  {const n=q.length,h=4;let was=0,keep=q;for(let r=0;r<30;r++){const w=new Float32Array(n);let any=0,lo=99;for(let k=0;k<n;k++){const a=q[(k-h+n)%n],b=q[k],d=q[(k+h)%n],A=Math.hypot(b[0]-a[0],b[1]-a[1]),B=Math.hypot(d[0]-b[0],d[1]-b[1]),C=Math.hypot(d[0]-a[0],d[1]-a[1]),cr=Math.abs((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]));if(cr>1e-6)lo=Math.min(lo,A*B*C/(2*cr));if(cr>1e-6&&A*B*C/(2*cr)<16.5){any=1;for(let o=-20;o<=20;o++){const j=(k+o+n)%n;w[j]=Math.max(w[j],.5+.5*Math.cos(o/21*Math.PI))}}}if(lo<=was){q=keep;break}was=lo;keep=q;if(!any)break;
    let sm=q;for(let g=0;g<14;g++)sm=sm.map((v,k)=>{const a=sm[(k-1+n)%n],b=sm[(k+1)%n];return [(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});q=q.map((v,k)=>[v[0]+(sm[k][0]-v[0])*w[k],v[1]+(sm[k][1]-v[1])*w[k]])}}
  return q}
const CIRCUITS=[...GP];
{const r=mulberry32(hashStr('daily2'+DAY)),c=GP[Math.floor(r()*GP.length)],w=r(),t=r();
 CIRCUITS.unshift({...c,id:'daily-'+DAY,src:c,daily:1,weather:w<.35?'sun':w<.62?'cloud':w<.84?'light':'heavy',tod:c.tod||(t<.5?'day':t<.82?'dusk':'night')})}
for(const k of Object.keys(DB.bests)){const m=k.match(/^daily-(\d{4}-\d\d-\d\d)/);if(m?(new Date(DAY)-new Date(m[1]))/864e5>10:!GP.some(c=>k.startsWith(c.id+'|')))delete DB.bests[k]}
if(DB.season&&DB.season.v!==3)DB.season=null;
// the championship follows the real 2026 calendar; a season started before that keeps its own rounds
const CAL='melbourne,shanghai,suzuka,miami,montreal,monaco,barcelona,spielberg,silverstone,spa,budapest,zandvoort,monza,madrid,baku,sepang,singapore,austin,mexico,interlagos,vegas,lusail,yasmarina'.split(',');
if(DB.season&&!DB.season.trk)DB.season.trk=OLDGP.map(c=>c.id).slice(0,(DB.season.wx||[]).length);
// saves from before the 20-car grid: fill the championship up and switch the grid setting over once
if(DB.season&&Array.isArray(DB.season.drv))DB.season.drv.forEach((d,i)=>{if(d.name.startsWith('undefined')){const o=d.name,n=['Ada','Hugo','Priya','Theo','Nina'][i%5]+o.slice(9);d.name=n;if(DB.season.pts&&DB.season.pts[o]!=null){DB.season.pts[n]=DB.season.pts[o];delete DB.season.pts[o]}}});
if(DB.season&&Array.isArray(DB.season.drv))for(const n of ['Aiko Tanaka','Finn Walsh','Gia Rossi','Odin Eriksen','Sami Haddad','Elle Laurent','Bruno Costa','Mara Silva'])if(DB.season.drv.length<19)DB.season.drv.push({name:n,team:0,sk:Math.random()*.045});
if(DB.opt.sel&&!DB.opt.g20)DB.opt.sel.bots=20;DB.opt.g20=1;
function prepCircuit(c){if(c.T)return c;if(!c.P)c.P=splinePts(c.src||c);c.T=buildTrack(c.P,1,{start:c.P[0],br:c.br,pr:c.pr,street:c.street,narrow:c.narrow,tar:c.tar,seed:c.seed,el:c.el,sea:THEMES[c.theme].water,bank:BANK[c.id]});c.refs={};return c}
function getRef(c,wid){
  if(c.refs[wid])return c.refs[wid];
  let best=null;for(const t of TIRES){const r=simLap(c.T,t,WEATHER[wid]);if(r&&(!best||r.time<best.time))best=r}
  return c.refs[wid]=best;
}
const medals=ref=>[ref.time*1.0,ref.time*1.04,ref.time*1.09];
const MEDC=['var(--gold)','var(--silv)','var(--brz)'],MEDN=['Gold','Silver','Bronze'];
function medalOf(t,ref){const m=medals(ref);for(let i=0;i<3;i++)if(t<=m[i])return i;return -1}
function pathOf(T,size,pad){
  let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<T.N;i++){a=Math.min(a,T.X[i]);b=Math.max(b,T.X[i]);c=Math.min(c,T.Z[i]);d=Math.max(d,T.Z[i])}
  const sc=(size-pad*2)/Math.max(b-a,d-c),ox=(size-(b-a)*sc)/2,oz=(size-(d-c)*sc)/2;
  const f=(x,z)=>[ox+(x-a)*sc,oz+(z-c)*sc];
  let p='';for(let i=0;i<T.N;i+=T.all?1:2){const q=f(T.X[i],T.Z[i]);p+=(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}
  return {d:p+'Z',f};
}

/* ---------------- three.js scene ---------------- */
const canvas=$('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.debug.checkShaderErrors=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const _c1=new THREE.Color(),_c2=new THREE.Color();
const camera=new THREE.PerspectiveCamera(62,1,.5,7000);
const hemi=new THREE.HemisphereLight(0xffffff,0x556644,.6);scene.add(hemi);
const sunL=new THREE.DirectionalLight(0xffffff,1);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);
Object.assign(sunL.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:320});sunL.shadow.bias=-.0002;sunL.shadow.normalBias=.03;
scene.add(sunL);scene.add(sunL.target);
const SUNDIR=new THREE.Vector3(.55,.75,.35).normalize();
// shadow camera follows the action but snaps to whole shadow texels so shadows don't shimmer
const LS_R=new THREE.Vector3().crossVectors(SUNDIR,new THREE.Vector3(0,1,0)).normalize(),LS_U=new THREE.Vector3().crossVectors(LS_R,SUNDIR).normalize(),SV=new THREE.Vector3();
function sunAt(x,z){const tx=96/sunL.shadow.mapSize.x;SV.set(x,T?T.E(x,z):0,z);const a=Math.round(SV.dot(LS_R)/tx)*tx,b=Math.round(SV.dot(LS_U)/tx)*tx,c=SV.dot(SUNDIR);SV.copy(LS_R).multiplyScalar(a).addScaledVector(LS_U,b).addScaledVector(SUNDIR,c);sunL.target.position.copy(SV);sunL.position.copy(SV).addScaledVector(SUNDIR,120)}
scene.fog=new THREE.Fog(0xcccccc,300,2000);
const skyGeo=new THREE.SphereGeometry(3500,24,12);skyGeo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(skyGeo.attributes.position.count*3),3));
const sky=new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;scene.add(sky);
function paintSky(top,hor){const A=new THREE.Color(top),B=new THREE.Color(hor),p=skyGeo.attributes.position,col=skyGeo.attributes.color,t=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/3500;t.copy(B).lerp(A,clamp(y*1.7,0,1)**.8);col.setXYZ(i,t.r,t.g,t.b)}col.needsUpdate=true}
const lam=o=>new THREE.MeshLambertMaterial(o);
const roadMat=new THREE.MeshStandardMaterial({color:0x4b4e55,roughness:.85,metalness:0});
const vcMat=lam({vertexColors:true,side:THREE.DoubleSide});
// keep road paint, kerbs and gravel from flickering against the asphalt and grass
Object.assign(roadMat,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});Object.assign(vcMat,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});

class Batch{constructor(){this.p=[];this.c=[]}
  tri(a,b,c,{r,g,b:l}){this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);this.c.push(r,g,l,r,g,l,r,g,l)}
  quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeVertexNormals();return g}
  mesh(mat=vcMat){const m=new THREE.Mesh(this.geo(),mat);m.receiveShadow=true;return m}}
const C3=h=>new THREE.Color(h);
// ---- world pieces
let OBS=[],world=null,lightMats=[],cloudGroup=null,curCirc=null;

/* ---------------- look: textures, time of day ---------------- */
function mkTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const roadTex=mkTex(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const n=214+Math.random()*41-(Math.random()<.03?40:0);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=n;d.data[i*4+3]=255}g.putImageData(d,0,0);g.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<14;i++)g.fillRect(Math.random()*w,Math.random()*h,30+Math.random()*60,8+Math.random()*30)},1);
roadMat.map=roadTex;
const SPON=[['PEELELLI TIRES','#f2c200','#111'],['FAUXLEX','#0f7a4b','#fff'],['PIT HAPPENS','#d8122b','#fff'],['FLY EMIGRATES','#f4f4f4','#d8122b'],['SMELL OIL','#ffd319','#d8122b'],['HEINOUS 0.0','#fff','#0f7a4b'],['DWELL EXPRESS','#15161c','#ffd319'],['DEBACLE CLOUD','#6a2fd0','#fff']];
const adTex=mkTex(512,640,(g)=>{SPON.forEach(([t,b,f],i)=>{g.fillStyle=b;g.fillRect(0,i*64,512,64);g.fillStyle=f;g.font='900 44px "Titillium Web",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,i*64+35,480)});['150','100','50'].forEach((t,i)=>{g.fillStyle='#fff';g.fillRect(i*128,512,128,128);g.fillStyle='#111';g.font='900 64px Arial,sans-serif';g.fillText(t,i*128+64,580)})});
const fenceTex=mkTex(64,64,(g)=>{g.clearRect(0,0,64,64);g.strokeStyle='rgba(205,210,218,.75)';g.lineWidth=2.5;for(let i=-64;i<128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}},1);
const winTex=mkTex(128,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<10;y++)for(let x=0;x<5;x++){g.fillStyle='#7d8a99';g.fillRect(x*25+6,y*25+8,14,15)}});
const winLit=mkTex(128,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=0;y<10;y++)for(let x=0;x<5;x++)if(Math.random()<.55){g.fillStyle=Math.random()<.7?'#ffd48a':'#cfe4ff';g.fillRect(x*25+6,y*25+8,14,15)}});
const glowTex=mkTex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.75)');r.addColorStop(.45,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const groundMat=lam({vertexColors:true}),vergeMat=lam({vertexColors:true,side:THREE.DoubleSide}),adMat=lam({map:adTex,side:THREE.DoubleSide}),fenceMat=lam({map:fenceTex,transparent:true,depthWrite:false,side:THREE.DoubleSide}),bldMat=lam({map:winTex,emissive:0xffffff,emissiveMap:winLit,emissiveIntensity:0}),
 lampMat=new THREE.PointsMaterial({map:glowTex,color:0xeaf2ff,size:15,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
const cloudMat=lam({color:0xffffff,emissive:0xffffff,emissiveIntensity:.45,fog:false});
const KEEP=new Set([vcMat,roadMat,groundMat,vergeMat,adMat,fenceMat,bldMat,lampMat,cloudMat]);
const sunSp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff2cc,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));sunSp.renderOrder=-1;scene.add(sunSp);
const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,fog:false,transparent:true,opacity:.8,depthWrite:false}));{const p=[];for(let i=0;i<500;i++){const a=Math.random()*6.283,y=.08+Math.random()*.9,r=Math.sqrt(1-Math.min(.98,y*y));p.push(Math.cos(a)*r*3300,y*3300,Math.sin(a)*r*3300)}stars.geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}stars.frustumCulled=false;stars.renderOrder=-1;scene.add(stars);
const TODS={day:'Day',dusk:'Golden hour',night:'Night'};
let lampGroup=null;
function setSun(x,y,z){SUNDIR.set(x,y,z).normalize();LS_R.crossVectors(SUNDIR,new THREE.Vector3(0,1,0)).normalize();LS_U.crossVectors(LS_R,SUNDIR).normalize()}
function applyLook(o,rain,wet){
  const td=sel.tod,dry=1-clamp(rain*1.5,0,1),mx=(a,b,t)=>_c1.set(a).lerp(_c2.set(b),t).getHex();
  let {top,hor,sun,hemi:he,sunCol,cloudCol,road}=o,[fn,ff]=o.fog,gm=1,hc=0xe4eefa;
  if(td==='dusk'){top=mx(top,0x31457f,.35+.5*dry);hor=mx(hor,0xffa55e,.25+.6*dry);sunCol=mx(sunCol,0xffb87c,.75);sun=lerp(sun*.9,1.35,dry);he*=.66;cloudCol=mx(cloudCol,0xffb48a,.7);hc=0xd9c6de;setSun(.8,.42,.45);gm=.95}
  else if(td==='night'){top=mx(0x04060f,0x0c0f16,rain);hor=mx(0x18213a,0x1a1f2b,rain);sunCol=0xdfe9ff;sun=.62;he=.34;cloudCol=0x1b2133;hc=0x9db4e8;setSun(.35,.9,.25);gm=.5;fn=Math.min(fn,120);ff=Math.min(ff,1100)}
  else setSun(.55,.75,.35);
  paintSky(top,hor);scene.fog.color.set(hor);scene.fog.near=fn;scene.fog.far=ff;
  sunL.intensity=sun;sunL.color.set(sunCol);hemi.intensity=he;hemi.color.set(hc);
  roadMat.color.set(road).multiplyScalar(1.12);roadMat.roughness=lerp(.9,.2,wet);roadMat.metalness=wet*.25;
  cloudMat.color.set(cloudCol);cloudMat.emissive.set(cloudCol);cloudMat.emissiveIntensity=td==='night'?.12:.45;
  groundMat.color.setScalar(gm);vergeMat.color.setScalar(gm<.6?.75:gm);
  bldMat.emissiveIntensity=td==='night'?.95:td==='dusk'?.45:0;
  adMat.emissive.set(0xffffff);adMat.emissiveMap=adTex;adMat.emissiveIntensity=td==='night'?.55:.12;
  if(lampGroup)lampGroup.visible=td==='night'||(rain>.6);
  stars.visible=td==='night'&&rain<.3;
  sunSp.visible=td!=='night'&&dry>.3;sunSp.material.color.set(td==='dusk'?0xffb066:0xfff2cc);sunSp.material.opacity=dry*(o.sun>.6||td==='dusk'?1:.35);sunSp.scale.setScalar(td==='dusk'?1500:900);
}
function applyWeather(wid){
  const w=WEATHER[wid];applyLook(w,w.rain?Math.max(.45,w.wet):0,w.wet);
  if(cloudGroup)cloudGroup.children.forEach((g,i)=>{g.visible=i<w.clouds});
  rainGeo.setDrawRange(0,w.rain*2);rainLines.visible=w.rain>0;
}
// skid marks laid by sliding or spinning cars
const SKN=1600,skP=new Float32Array(SKN*12),skG=new THREE.BufferGeometry();let skH=0;
{const ix=[];for(let i=0;i<SKN;i++)ix.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);skG.setAttribute('position',new THREE.BufferAttribute(skP,3));skG.setIndex(ix)}
const skM=new THREE.Mesh(skG,new THREE.MeshBasicMaterial({color:0x08080a,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));skM.frustumCulled=false;scene.add(skM);
function skidSend(o,n){const a=skG.attributes.position,r=a.updateRange;if(r.count>=0){n=Math.max(o+n,r.offset+r.count);o=Math.min(o,r.offset);n-=o}r.offset=o;r.count=n;a.needsUpdate=true}
function clearSkids(){skP.fill(0);skidSend(0,SKN*12)}
function skid(c,k,x,z,on){const p=c['k'+k];if(on&&p){const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);if(l>.35&&l<5){const nx=-dz/l*.17,nz=dx/l*.17,o=skH*12,E=T.E,y0=E(p.x,p.z)+.032,y1=E(x,z)+.032;skP.set([p.x+nx,y0,p.z+nz,p.x-nx,y0,p.z-nz,x+nx,y1,z+nz,x-nx,y1,z-nz],o);skH=(skH+1)%SKN;skidSend(o,12)}else if(l<=.35)return}
  c['k'+k]=on?{x,z}:null}
// ground height under anything, from the terrain mesh itself
let GH=null;
function groundAt(x,z){if(!GH)return 0;const u=clamp((x-GH.x)/GH.c,0,GH.n-.001),v=clamp((z-GH.z)/GH.c,0,GH.n-.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,m=GH.n+1,h=GH.h;return lerp(lerp(h[j*m+i],h[j*m+i+1],a),lerp(h[(j+1)*m+i],h[(j+1)*m+i+1],a),b)}
// pose a car on the hill it is driving over
function poseCar(m,c,dt){EO=upAt(c,c.rx,c.rz);const U0=T.up||T.bk?(upAt(c,c.rx+Math.sin(c.rh)*2,c.rz+Math.cos(c.rh)*2)-upAt(c,c.rx-Math.sin(c.rh)*2,c.rz-Math.cos(c.rh)*2))/4:0,E=T.E,s=Math.sin(c.rh),k=Math.cos(c.rh),x=c.rx,z=c.rz,q=Math.min(1,dt*6);
  c.pv=(c.pv||0)+(clamp(-c.aT*.0009+c.aB*.0007,-.02,.03)-(c.pv||0))*q;c.rv=(c.rv||0)+(clamp((c.vF||0)*(c.w||0)*.0004,-.014,.014)-(c.rv||0))*q;c.kl=(c.kl||0)+((c.surf===1?.06:0)-(c.kl||0))*q;
  c.ry=E(x,z);const sl=U0+(E(x+s*2,z+k*2)-E(x-s*2,z-k*2))/4,sr=(E(x+k,z-s)-E(x-k,z+s)+(T.bk?upAt(c,x+k,z-s)-upAt(c,x-k,z+s):0))/2;c.rsl=sr;c.psl=sl;
  m.g.position.set(x,c.ry+c.kl+(c.lift||0),z);m.g.rotation.set(c.pv-Math.atan(sl)+(c.lx||0),c.rh,Math.atan(sr)+c.rv+(c.lz||0),'YXZ');EO=0}


function disposeTree(o){o.traverse(x=>{if(x.geometry&&!x.geometry.userData.keep)x.geometry.dispose();if(x.material)[].concat(x.material).forEach(m=>{if(!KEEP.has(m)&&m!==carMat)m.dispose()})})}
function buildWorld(circ){
  if(world){scene.remove(world);disposeTree(world)}
  world=new THREE.Group();scene.add(world);OBS=[];
  const T=circ.T,th=THEMES[circ.theme],rnd=mulberry32(circ.seed*31+5),N=T.N;
  const Pt=(i,o,y)=>{i=((i%N)+N)%N;const X=T.X[i]+T.nx[i]*o,Z=T.Z[i]+T.nz[i]*o;return [X,y+T.E(X,Z)+(T.up?T.up(T.S[i]):0)+(T.bk?T.bh(i,o):0),Z]};
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<N;i++){x0=Math.min(x0,T.X[i]);x1=Math.max(x1,T.X[i]);z0=Math.min(z0,T.Z[i]);z1=Math.max(z1,T.Z[i])}
  const cx=(x0+x1)/2,cz=(z0+z1)/2,ext=Math.max(x1-x0,z1-z0)/2;
  // nearest track point: starts from the last answer (nb), which is usually close by
  let nb=0;const nearD=(x,z,step=3)=>{const q=nb-nb%step;let m=((x-T.X[q])**2+(z-T.Z[q])**2)*1.000001+1e-9,r=Math.sqrt(m);for(let i=0;i<N;){const dx=x-T.X[i],dz=z-T.Z[i],d=dx*dx+dz*dz;if(d<m){m=d;r=Math.sqrt(d);nb=i;i+=step}else i+=step*Math.max(1,Math.floor((Math.sqrt(d)-r)/T.sg/step))}return r};
  // distance past the nearest barrier line (negative means on the circuit side of it)
  const clr=(x,z)=>{const d=nearD(x,z,2),b=nb;return d-((x-T.X[b])*T.nx[b]+(z-T.Z[b])*T.nz[b]>0?T.wOR[b]:T.wOL[b])};
  // ground
  const sea=circ.sea,W=ext*2+2600,seg=Math.round(clamp((ext*2+2600)/30,90,ext>2600?230:170)),FLAT=HW+Math.max(T.run,12.5)+(ext*2+2600)/seg*1.7+8,gg=new THREE.PlaneGeometry(W,W,seg,seg);gg.rotateX(-Math.PI/2);gg.translate(cx,0,cz);
  const gp=gg.attributes.position,ph=[rnd()*9,rnd()*9,rnd()*9];
  for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i),d=nearD(x,z,4);let h=0;
    const n=Math.sin(x*.011+ph[0])*Math.cos(z*.013+ph[1])+.5*Math.sin(x*.027+z*.021+ph[2]);
    const wet=th.water&&!circ.dryl&&(!sea||(x-cx)*sea[0]+(z-cz)*sea[1]>-.1*Math.hypot(x-cx,z-cz));
    if(wet){h=d<FLAT?0:n*(th.bush?5:2)*clamp((d-FLAT)/60,0,1)*clamp(1-(d-FLAT-60)/80,0,1)-Math.max(0,d-FLAT-(T.street?0:55))*.16}
    else if(th.flat)h=d<FLAT?0:(n*.5+.5)*7*clamp((d-FLAT)/300,0,1);
    else h=d<FLAT?0:(n*.5+.5)*clamp((d-FLAT)/260,0,1)*(th.kind==='rock'?30:22)+(rnd()-.5)*1.5*clamp((d-FLAT)/50,0,1);
    h+=T.E(x,z)*(wet?clamp(1-(d-FLAT)/160,0,1):1);if(d<FLAT)h-=1.3;gp.setY(i,h)}
  {const h=new Float32Array(gp.count);for(let i=0;i<gp.count;i++)h[i]=gp.getY(i);GH={x:cx-W/2,z:cz-W/2,c:W/seg,n:seg,h};
   // the terrain squares are far bigger than the road: push down any that would come up through it
   for(let r=0;r<4;r++)for(let i=0;i<N;i++)for(let o=-T.wOL[i]-5;o<=T.wOR[i]+5;o+=5){const x=T.X[i]+T.nx[i]*o,z=T.Z[i]+T.nz[i]*o,ex=groundAt(x,z)-T.E(x,z)+.7;if(ex<=0)continue;const u=Math.floor((x-GH.x)/GH.c),v=Math.floor((z-GH.z)/GH.c),k=v*(seg+1)+u;for(const q of[k,k+1,k+seg+1,k+seg+2])h[q]-=ex}
   for(let i=0;i<gp.count;i++)gp.setY(i,h[i])}
  const gn=gg.toNonIndexed();gg.dispose();
  const gpos=gn.attributes.position,gc=new Float32Array(gpos.count*3),c1=C3(th.g1),c2=C3(th.g2),sand=C3(th.sand||0xe6d39a),tc=new THREE.Color();
  for(let f=0;f<gpos.count/3;f++){const y=(gpos.getY(f*3)+gpos.getY(f*3+1)+gpos.getY(f*3+2))/3;tc.copy(rnd()<.5?c1:c2);if(th.water&&!circ.dryl&&y<-1.45)tc.copy(sand);else tc.offsetHSL(0,0,(rnd()-.5)*.03+clamp(y,-22,30)*.002);for(let k=0;k<3;k++){gc[f*9+k*3]=tc.r;gc[f*9+k*3+1]=tc.g;gc[f*9+k*3+2]=tc.b}}
  gn.setAttribute('color',new THREE.BufferAttribute(gc,3));gn.computeVertexNormals();
  const ground=new THREE.Mesh(gn,groundMat);ground.receiveShadow=true;world.add(ground);
  if(th.water&&!circ.dryl){const wm=new THREE.Mesh(new THREE.PlaneGeometry(W*2,W*2),new THREE.MeshStandardMaterial({color:th.wcol||0x2a86b4,roughness:.25,metalness:.1,emissive:th.glow?th.wcol:0,emissiveIntensity:th.glow||0}));wm.rotation.x=-Math.PI/2;wm.position.set(cx,-2.1,cz);world.add(wm)}
  // road
  {const pos=[],uv=[],idx=[],cl=[-HW,-2.4,2.4,HW],m4=cl.length;for(let i=0;i<=N;i++){cl.forEach(o=>{pos.push(...Pt(i,o,.02));uv.push(o/7,i*T.ds/7)});if(i<N)for(let q=0;q<m4-1;q++){const a=i*m4+q,b=a+m4;idx.push(a,a+1,b,a+1,b+1,b)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   const m=new THREE.Mesh(g,roadMat);m.receiveShadow=true;world.add(m)}
  // verges: mown stripes that follow the hills right beside the road, then a bank down to the terrain
  {const V=new Batch(),st=th.kind==='rock'||th.kind==='city'?.012:.035,ca=C3(th.g1),cb=C3(th.g1).offsetHSL(0,0,-st);
   for(const sd of[-1,1]){const E=i=>(sd>0?T.wOR:T.wOL)[((i%N)+N)%N]+4;for(let i=0;i<N;i++){const col=(i>>2)%2?ca:cb,A=E(i),Bq=E(i+1);let a0=HW,b0=HW;for(let q=1;q<=5;q++){const a1=lerp(HW,A,q/5),b1=lerp(HW,Bq,q/5);V.quad(Pt(i,sd*a0,0),Pt(i+1,sd*b0,0),Pt(i+1,sd*b1,0),Pt(i,sd*a1,0),col);a0=a1;b0=b1}
     if(!T.br||T.up(T.S[i])<.05){const w=T.bk?q=>{q%=N;return T.bk[q]*sd>0?T.bh(q,sd*E(q))*.55+2:0}:()=>0,u=w(i),v=w(i+1);if(u||v)V.quad(Pt(i,sd*A,0),Pt(i+1,sd*Bq,0),Pt(i+1,sd*(Bq+v),0),Pt(i,sd*(A+u),0),cb);{const lo=p=>{p[1]=Math.min(p[1]-2.6,groundAt(p[0],p[2])-.5);return p};V.quad(Pt(i,sd*(A+u),0),Pt(i+1,sd*(Bq+v),0),lo(Pt(i+1,sd*(Bq+v+3.5),0)),lo(Pt(i,sd*(A+u+3.5),0)),cb)}}}}
   if(T.br){const cc=C3(0xb9bec6),cd=C3(0x8f959f),U=i=>T.up(T.S[((i%N)+N)%N]);const w=(sd,i)=>(sd>0?T.wOR:T.wOL)[((i%N)+N)%N]+4;
     const inO=i=>Math.abs((i-T.br.hi)*T.ds)<T.br.op;for(let i=0;i<N;i++){if(U(i)<.05&&U(i+1)<.05)continue;const a=inO(i),b=inO(i+1);
       for(const sd of[-1,1]){const A=w(sd,i),Bq=w(sd,i+1);if(a&&b)V.quad(Pt(i,sd*A,.02),Pt(i+1,sd*Bq,.02),Pt(i+1,sd*Bq,-1),Pt(i,sd*A,-1),cc);else V.quad(Pt(i,sd*A,.02),Pt(i+1,sd*Bq,.02),Pt(i+1,sd*(Bq+U(i+1)*.55),-U(i+1)-2),Pt(i,sd*(A+U(i)*.55),-U(i)-2),i%2?ca:cb)}
       if(a&&b)V.quad(Pt(i,-w(-1,i),-1),Pt(i+1,-w(-1,i+1),-1),Pt(i+1,w(1,i+1),-1),Pt(i,w(1,i),-1),cd);
       if(a!==b){const k=a?i:i+1;V.quad(Pt(k,-w(-1,k),0),Pt(k,w(1,k),0),Pt(k,w(1,k),-U(k)-2),Pt(k,-w(-1,k),-U(k)-2),cd)}}}
   world.add(V.mesh(vergeMat))}
  const B=new Batch(),white=C3(0xf2f2f2),tan=C3(th.tan||0xd9c28e);
  const strip=(pred,a,b,y,col)=>{for(let i=0;i<N;i++)if(pred(i))B.quad(Pt(i,a,y),Pt(i+1,a,y),Pt(i+1,b,y),Pt(i,b,y),col(i))};
  strip(()=>1,HW-.45,HW-.15,.04,()=>white);strip(()=>1,-HW+.15,-HW+.45,.04,()=>white);
  for(let i=0;i<N;i++)if(T.kerb[i])for(const sd of[-1,1]){const col=C3(circ.kc[i%circ.kc.length]),a=sd*HW,b=sd*(HW+KERB*.75),e=sd*(HW+KERB);B.quad(Pt(i,a,.03),Pt(i+1,a,.03),Pt(i+1,b,.09),Pt(i,b,.09),col);B.quad(Pt(i,b,.09),Pt(i+1,b,.09),Pt(i+1,e,.02),Pt(i,e,.02),col)}
  // gravel traps and painted tarmac run-off fill the space between kerb and barrier
  {const tar=C3(0x585b62),pa=C3(circ.kc[0]).lerp(C3(0x585b62),.25),pb=C3(0x2f5fb0).lerp(C3(0x585b62),.2),room=(i,sd)=>{i=((i%N)+N)%N;const w=(sd>0?T.wOR:T.wOL)[i]-.5-HW-KERB,g=T.grav[i]===sd||T.asph[i]===sd;let f=g?1:0;if(g)for(let m=1;m<9;m++){const a=(i+m)%N,b=(i-m+N)%N;if((T.grav[a]!==sd&&T.asph[a]!==sd)||(T.grav[b]!==sd&&T.asph[b]!==sd)){f=m/9;break}}return Math.max(0,w*Math.sin(f*1.571))};
   for(const sd of[-1,1])for(let i=0;i<N;i++){const g=T.grav[i]===sd,a=T.asph[i]===sd;if(!g&&!a)continue;if(T.k[i]*sd>0&&1/Math.abs(T.k[i])<HW+20)continue;const w0=room(i,sd),w1=room(i+1,sd),n=4;for(let q=0;q<n;q++){const u=HW+KERB,f=q/n,e=(q+1)/n,col=g?(((i*7+q*3)%5)?tan:C3(th.tan||0xd9c28e).offsetHSL(0,0,-.03)):q===0?tar:(i>>1)%4<2?(q%2?pa:pb):tar;B.quad(Pt(i,sd*(u+w0*f),.035),Pt(i+1,sd*(u+w1*f),.035),Pt(i+1,sd*(u+w1*e),.035),Pt(i,sd*(u+w0*e),.035),col)}}}
  // checker start line + grid boxes
  for(let r=0;r<2;r++)for(let q=0;q<10;q++){const o0=-HW+q*1.4,o1=o0+1.4,s0=r*.7-.7,s1=s0+.7;
    const P=(o,s)=>[T.X[0]+T.nx[0]*o+T.tx[0]*s,.045,T.Z[0]+T.nz[0]*o+T.tz[0]*s];B.quad(P(o0,s0),P(o1,s0),P(o1,s1),P(o0,s1),(q+r)%2?white:C3(0x111111))}
  for(let k=0;k<26;k++){const s=-(6+k*7)+3.4,off=(k%2?1:-1)*3.2,j=((Math.round(s/T.ds)%N)+N)%N,P=(o,d)=>{const X=T.X[j]+T.nx[j]*(off+o)+T.tx[j]*d,Z=T.Z[j]+T.nz[j]*(off+o)+T.tz[j]*d;return [X,T.E(X,Z)+.045,Z]};B.quad(P(-1.3,0),P(1.3,0),P(1.3,.22),P(-1.3,.22),white);for(const w of[-1.3,1.12])B.quad(P(w,-1.8),P(w+.18,-1.8),P(w+.18,0),P(w,0),white)}
  // walls
  if(T.pit){const P=T.pit,pc=C3(0x5d6066),yl=C3(0xf2c200),cw=C3(0xd4d7dc),TP=(i,o,d,y)=>{i=((i%N)+N)%N;const X=T.X[i]+T.nx[i]*o+T.tx[i]*d,Z=T.Z[i]+T.nz[i]*o+T.tz[i]*d;return [X,y+T.E(X,Z),Z]},up=p=>[p[0],p[1]+.9,p[2]];
    const pw=q=>14.2*Math.min(sm01((q-P.ia)/13),sm01((P.ib-q)/13));
    for(let q=P.ia;q<P.ib;q++)for(let w=0;w<4;w++)B.quad(Pt(q,HW+pw(q)*w/4,.025),Pt(q+1,HW+pw(q+1)*w/4,.025),Pt(q+1,HW+pw(q+1)*(w+1)/4,.025),Pt(q,HW+pw(q)*(w+1)/4,.025),pc);
    // lane edge, speed limit lines and the dashed line in front of the boxes
    for(let q=P.ia+16;q<P.ib-16;q++)if(q%3)B.quad(Pt(q,HW+8,.045),Pt(q+1,HW+8,.045),Pt(q+1,HW+8.16,.045),Pt(q,HW+8.16,.045),white);
    for(const q of[P.ia+15,P.ib-17])for(let n=0;n<8;n++)B.quad(TP(q,HW+4+n*.5,0,.05),TP(q,HW+4.5+n*.5,0,.05),TP(q,HW+4.5+n*.5,.7,.05),TP(q,HW+4+n*.5,.7,.05),n%2?white:C3(0xd8202c));
    for(let q=P.ia+16;q<P.ib-16;q++){B.quad(Pt(q,HW+3.05,.05),Pt(q+1,HW+3.05,.05),Pt(q+1,HW+3.25,.05),Pt(q,HW+3.25,.05),white);
      const a=Pt(q,HW+3.35,0),b=Pt(q+1,HW+3.35,0),a2=Pt(q,HW+3.85,0),b2=Pt(q+1,HW+3.85,0);B.quad(a,b,up(b),up(a),cw);B.quad(up(a),up(b),up(b2),up(a2),cw);B.quad(a2,b2,up(b2),up(a2),cw)}
    for(const bq of P.box){const j=Math.round(bq),d0=(bq-j)*T.ds,o0=P.bay-1.55,o1=P.bay+1.55,ln=(a,b,d1,d2)=>B.quad(TP(j,a,d0+d1,.05),TP(j,b,d0+d1,.05),TP(j,b,d0+d2,.05),TP(j,a,d0+d2,.05),yl);ln(o0,o0+.2,-3.4,3.4);ln(o1-.2,o1,-3.4,3.4);ln(o0,o1,3.2,3.45)}}
  world.add(B.mesh());
  trackside(circ,Pt,nearD,rnd,clr,th);
  // gantry with start lights
  const yaw=Math.atan2(T.tx[0],T.tz[0]);
  const gan=new THREE.Group();gan.position.set(T.X[0],T.E(T.X[0],T.Z[0]),T.Z[0]);gan.rotation.y=yaw;world.add(gan);
  const dark=lam({color:0x1d1f26}),steel=lam({color:0xb9bec7});
  const box=(w,h,l,x,y,z,m,parent=gan)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;parent.add(b);return b};
  box(.5,7.4,.5,HW+1.6,3.7,0,steel);box(.5,7.4,.5,-HW-2.6,3.7,0,steel);box(2*HW+4.7,.7,.7,-.5,7.3,0,steel);box(3.6,1,.5,0,6.4,-.2,dark);
  lightMats=[];for(let i=0;i<5;i++){const m=new THREE.MeshBasicMaterial({color:0x2a0a0e});lightMats.push(m);const s=new THREE.Mesh(new THREE.CircleGeometry(.24,10),m);s.position.set(-1.3+i*.65,6.4,-.46);s.rotation.y=Math.PI;gan.add(s)}
  const M=new THREE.Matrix4(),cc=new THREE.Color();
  // trees / rocks
  const kind=th.kind,cnt0=kind==='palm'?170:kind==='city'?90:th.dense?2300:kind==='pine'?2200:th.bush?900:1100,cnt=Math.round(cnt0*clamp(T.L/5500,1,3));
  const geoA=kind==='palm'||kind==='city'?(()=>{const g=new CB();for(let k=0;k<7;k++){const c=new THREE.ConeGeometry(.16,1,3);c.scale(1,1,.35);c.rotateX(1.9);c.translate(0,.1,.5);c.rotateY(k*.9);g.add(c,C3(k%2?0xffffff:0xcfd8c8))}return g.geo()})():kind==='rock'?new THREE.DodecahedronGeometry(1,0):(()=>{const g=new CB(),w=0xffffff,d=0xc4ccc4;if(kind==='pine'){[[1,.5,-.25,d],[.78,.45,.02,w],[.5,.42,.29,w]].forEach(([r,h,y,c])=>g.add(new THREE.ConeGeometry(r,h,7),C3(c),[0,y,0]))}else{[[.78,-.12,0,0,d],[.6,.1,.42,.2,w],[.55,.08,-.4,-.25,w],[.6,.24,0,.05,w]].forEach(([r,y,x,z,c])=>{const q=new THREE.IcosahedronGeometry(r,0);q.scale(1,.42,1);g.add(q,C3(c),[x,y,z],[0,r*9,0])})}const m=g.geo();return m})();
  const inst=new THREE.InstancedMesh(geoA,lam({vertexColors:kind!=='rock'}),cnt);inst.castShadow=true;
  const trunk=kind==='rock'?null:new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.35,1,5),lam({color:0x6b4a2f}),cnt);
  let n=0;const q=new THREE.Quaternion(),sc=new THREE.Vector3(),pv=new THREE.Vector3(),eu=new THREE.Euler();
  // most trees line the circuit in thick belts behind the fences; the rest are scattered over the land
  const bigs=OBS.filter(o=>o.big);
  for(let a=0;a<cnt*7&&n<cnt;a++){let x,z;if(rnd()<.78){const i=Math.floor(rnd()*N),sd=rnd()<.5?-1:1,o=(sd>0?T.wOR:T.wOL)[i]+9+rnd()*rnd()*(th.dense||kind==='pine'?95:170);if(!th.dense&&kind!=='pine'&&Math.sin(i*.045+sd)>.35)continue;x=T.X[i]+T.nx[i]*sd*o;z=T.Z[i]+T.nz[i]*sd*o}else{const ang=rnd()*6.283,r=Math.sqrt(rnd())*(ext+450);x=cx+Math.cos(ang)*r;z=cz+Math.sin(ang)*r}
    if(clr(x,z)<7.5||bigs.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+4)**2))continue;
    const s=kind==='rock'?2+rnd()*5:1,gy=groundAt(x,z);if(th.water&&gy<-1.2)continue;
    if(kind==='rock'){eu.set(rnd()*3,rnd()*3,rnd()*3);q.setFromEuler(eu);sc.set(s,s*.7,s*1.2);pv.set(x,gy+s*.3,z)}
    else if(kind==='palm'||kind==='city'){const h=6+rnd()*4,w=2.6+rnd();q.identity();sc.set(w,w,w);pv.set(x,gy+h,z);M.compose(new THREE.Vector3(x,gy+h/2,z),q,new THREE.Vector3(.8,h,.8));trunk.setMatrixAt(n,M)}
    else if(th.bush){const w=1.4+rnd()*2;q.identity();sc.set(w,w*1.1,w);pv.set(x,gy+w*.4,z);M.compose(new THREE.Vector3(x,gy,z),q,new THREE.Vector3(.5,.5,.5));trunk.setMatrixAt(n,M)}
    else{const h=kind==='pine'?9+rnd()*8:6+rnd()*6,w=kind==='pine'?2.2+rnd()*1.2:3+rnd()*1.8;q.identity();sc.set(w,h,w);pv.set(x,gy+h/2+1.6,z);M.compose(new THREE.Vector3(x,gy+1,z),q,new THREE.Vector3(1,2,1));trunk.setMatrixAt(n,M)}
    OBS.push(kind==='rock'?{x,z,r:s*1.1,h:gy+s*.9,inst,i:n}:{x,z,r:sc.x*.8,h:pv.y+sc.y*.6,inst,trunk,i:n});
    M.compose(pv,q,sc);inst.setMatrixAt(n,M);cc.set(th.tree[n%2]).offsetHSL(0,0,(rnd()-.5)*.06);inst.setColorAt(n,cc);n++}
  inst.count=n;world.add(inst);if(trunk){trunk.count=n;trunk.userData.far=520;world.add(trunk)}
  const occ=OBS.filter(o=>o.big);
  const neon=[];if(kind==='city'){const bn=Math.min(1100,N),bm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),bldMat,bn),pal=th.neon?[0x4b5468,0x39435a,0x5a5f73,0x2f3a4d]:[0xf1e3c8,0xe7b98f,0xd98c6a,0xf4efe6,0xc9d6df,0xe9c46a,0xd4a5a5,0xbfc8b8],ax=new THREE.Vector3(0,1,0);let k2=0;
    for(let i=0;i<N&&k2<bn;i+=2)for(const sd of[-1,1]){if(rnd()<.3||k2>=bn)continue;const w=10+rnd()*14,dp=10+rnd()*12,h=(8+rnd()*34)*(th.neon?1.7:1),o=sd*((sd>0?T.wOR:T.wOL)[i]+3.5+dp/2+rnd()*7),x=T.X[i]+T.nx[i]*o,z=T.Z[i]+T.nz[i]*o;
      if((T.pitM[i]&&sd>0)||clr(x,z)<2+dp/2||[[-1,-1],[-1,1],[1,-1],[1,1]].some(([a,b])=>clr(x+T.nx[i]*a*dp/2+T.tx[i]*b*w/2,z+T.nz[i]*a*dp/2+T.tz[i]*b*w/2)<1.5)||groundAt(x,z)<-2)continue;
      q.setFromAxisAngle(ax,Math.atan2(T.tx[i],T.tz[i]));const by=T.E(x,z);if(occ.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+Math.hypot(w,dp)/2)**2))continue;M.compose(new THREE.Vector3(x,by+h/2-3,z),q,new THREE.Vector3(dp,h+6,w));OBS.push({x,z,r:Math.hypot(w,dp)/2,h:by+h});bm.setMatrixAt(k2,M);cc.set(pal[Math.floor(rnd()*pal.length)]);bm.setColorAt(k2,cc);if(th.neon)for(const f of[.35+rnd()*.3,.97])if(rnd()<.7)neon.push([x,by+h*f,z,q.clone(),dp+.5,w+.5]);k2++}
    if(neon.length){const nm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({}),neon.length),np=[0xff2fa0,0x19e3ff,0x8a5cff,0xffc21f,0x2dff9a];neon.forEach((a,k)=>{M.compose(new THREE.Vector3(a[0],a[1],a[2]),a[3],new THREE.Vector3(a[4],.7,a[5]));nm.setMatrixAt(k,M);cc.set(np[Math.floor(rnd()*5)]);nm.setColorAt(k,cc)});world.add(nm)}
    bm.count=k2;bm.castShadow=true;world.add(bm)}
  // mountains
  const mm=lam({color:th.mtn}),snow=lam({color:0xf4f7fa});
  for(let i=0;i<26;i++){const ang=i/26*6.283+rnd()*.2;if(sea&&Math.cos(ang)*sea[0]+Math.sin(ang)*sea[1]>-.15)continue;const r=ext+1300+rnd()*700,h=(180+rnd()*380)*(th.flat?.3:th.snow?1:.6),w=h*(1.1+rnd()*.8)*(th.flat?2.2:1);
    const m=new THREE.Mesh(new THREE.ConeGeometry(w,h,5+Math.floor(rnd()*3)),mm);m.position.set(cx+Math.cos(ang)*r,h/2-10,cz+Math.sin(ang)*r);m.rotation.y=rnd()*6;world.add(m);
    if(th.snow){const s=new THREE.Mesh(new THREE.ConeGeometry(w*.31,h*.31,m.geometry.parameters.radialSegments),snow);s.position.y=h*.35;m.add(s)}}
  // clouds
  cloudGroup=new THREE.Group();world.add(cloudGroup);const cg=new THREE.IcosahedronGeometry(1,1);
  for(let i=0;i<22;i++){const g=new THREE.Group(),ang=rnd()*6.283,r=200+rnd()*(ext+700);g.position.set(cx+Math.cos(ang)*r,260+rnd()*200,cz+Math.sin(ang)*r);
    for(let k=0;k<4;k++){const m=new THREE.Mesh(cg,cloudMat);const s=30+rnd()*40;m.scale.set(s*1.5,s*(k===1||k===2?.62:.4),s);m.position.set((k-1.5)*35+rnd()*10,rnd()*10,rnd()*20);g.add(m)}cloudGroup.add(g)}
  curCirc=circ;chunkWorld();
  // scenery never moves, so work out where it all is once and not every frame
  world.updateMatrixWorld(true);world.updateMatrixWorld=()=>{};
  // build every shader now, not when something first comes into view during the race
  renderer.compile(scene,camera);
}
// Scenery is cut into map squares so only the ones in view are drawn. Small things also stop being drawn when they are too far away to see.
let CHUNKS=[];
function chunkWorld(){CHUNKS=[];const moved=new Map(),M=new THREE.Matrix4(),col=new THREE.Color(),cellOf=(x,z,c)=>Math.floor(x/c)*4096+Math.floor(z/c);
  for(const m of world.children.slice()){if(!m.geometry||Array.isArray(m.material))continue;const g=m.geometry;
    if(m.isInstancedMesh){if(m.count<50)continue;const A=m.instanceMatrix.array,C=new Map();for(let i=0;i<m.count;i++){const k=cellOf(A[i*16+12],A[i*16+14],230);let L=C.get(k);if(!L)C.set(k,L=[]);L.push(i)}
      g.computeBoundingSphere();const r0=g.boundingSphere.radius+g.boundingSphere.center.length(),map=[];moved.set(m,map);
      for(const L of C.values()){const q=new THREE.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);if(g.index)q.setIndex(g.index);const b=new THREE.Box3(),v=new THREE.Vector3();let sm=0;
        const o=new THREE.InstancedMesh(q,m.material,L.length);L.forEach((i,k)=>{m.getMatrixAt(i,M);o.setMatrixAt(k,M);v.setFromMatrixPosition(M);b.expandByPoint(v);sm=Math.max(sm,M.getMaxScaleOnAxis());if(m.instanceColor){m.getColorAt(i,col);o.setColorAt(k,col)}map[i]=[o,k]});
        q.boundingSphere=new THREE.Sphere();b.getBoundingSphere(q.boundingSphere);q.boundingSphere.radius+=r0*sm;o.frustumCulled=true;o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;o.matrixAutoUpdate=false;world.add(o);CHUNKS.push({o,s:q.boundingSphere,far:m.userData.far||1e9})}
      world.remove(m);continue}
    if(!m.isMesh||g.index||g.attributes.position.count<9000||m.position.lengthSq()||m.children.length)continue;
    const P=g.attributes.position.array,n=P.length/9;g.computeBoundingBox();const bb=g.boundingBox,cs=Math.max(380,Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/7),C=new Map();for(let i=0;i<n;i++){const k=cellOf((P[i*9]+P[i*9+3]+P[i*9+6])/3,(P[i*9+2]+P[i*9+5]+P[i*9+8])/3,cs);let L=C.get(k);if(!L)C.set(k,L=[]);L.push(i)}
    for(const L of C.values()){const q=new THREE.BufferGeometry();for(const nm in g.attributes){const a=g.attributes[nm],w=a.itemSize*3,out=new Float32Array(L.length*w),src=a.array;for(let k=0,n=0;k<L.length;k++)for(let q=L[k]*w,e=q+w;q<e;)out[n++]=src[q++];q.setAttribute(nm,new THREE.BufferAttribute(out,a.itemSize))}
      q.computeBoundingSphere();const o=new THREE.Mesh(q,m.material);o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;o.renderOrder=m.renderOrder;o.matrixAutoUpdate=false;world.add(o);CHUNKS.push({o,s:q.boundingSphere,far:1e9})}
    world.remove(m);g.dispose()}
  for(const o of OBS)if(o.inst&&moved.has(o.inst)){const a=moved.get(o.inst)[o.i],t=o.trunk&&moved.has(o.trunk)?moved.get(o.trunk)[o.i]:null;o.inst=a[0];o.j=t?t[1]:a[1];o.trunk=t?t[0]:o.trunk;o.i=a[1]}}
// under 6.5 pixels to the metre nobody can see a wheel turn: draw an undamaged car as one mesh instead of seven
function farCars(){const p=camera.position,k=innerHeight/2/Math.tan(camera.fov/114.6)/6.5;for(const b of W.bots){const m=b.m,f=Math.hypot(b.c.rx-p.x,m.g.position.y-p.y,b.c.rz-p.z)>k&&!b.wing&&!b.dents.length&&!b.z.off.some(Boolean)&&!b.z.flat.some(Boolean);m.far.visible=f;m.n.visible=!f}}
// Hidden squares cost nothing in either pass. A square stays if the camera sees it, or if it is within reach of the shadow box around the car (212 m, see sunL.shadow.camera)
const FRU=new THREE.Frustum(),FRM=new THREE.Matrix4();
function cullFar(){camera.updateMatrixWorld();FRU.setFromProjectionMatrix(FRM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const p=camera.position,t=sunL.target.position,z=Math.min(3.2,48/camera.fov)*(QL>2?.6:1);for(const {o,s,far} of CHUNKS)o.visible=(FRU.intersectsSphere(s)||t.distanceTo(s.center)-s.radius<212)&&p.distanceTo(s.center)-s.radius<far*z}
/* ---------------- graphics quality: steps down by itself when frames take too long ---------------- */
const QS=[[2,2048,1],[1.5,2048,1],[1.1,1024,1],[.85,1024,1],[.7,1024,0]],GFX={auto:'Auto',high:'High',low:'Low'};let QL=0,qAvg=16,qT=0,qUp=0;
// pixels drawn per screen point at a level. It must never go up from one level to the next, on any screen
const qRatio=l=>{const pr=QS[l][0],d=devicePixelRatio||1;return pr<1?pr*Math.min(d,1.2):Math.min(d,pr)};
function setQ(l){QL=clamp(l,0,QS.length-1);const [,sm,sh]=QS[QL];if(sunL.shadow.mapSize.x!==sm){sunL.shadow.mapSize.set(sm,sm);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}}sunL.castShadow=!!sh;resize()}
// there is no frame cap: the game draws every time the screen refreshes. refMs is what one refresh takes (4.2 ms at 240 Hz), and Auto works towards it
let refMs=16.7,qB=0,fpsA=16.7;
function findHz(done){const L=[];let p=0;const f=t=>{if(p)L.push(t-p);p=t;if(L.length<26&&t-f.t0<700)requestAnimationFrame(f);else{L.sort((a,b)=>a-b);const m=L[L.length>>1];if(m>1.5&&m<40)refMs=m;done()}};requestAnimationFrame(t=>{f.t0=t;f(t)})}
function autoQ(ms){if(ms>400)return;fpsA+=(ms-fpsA)*.02;if((DB.opt.gfx||'auto')!=='auto')return;qT+=ms;qN++;if(qT<2000)return;qAvg=qT/qN;qT=qN=0;gAge++;
  // each look is a full two seconds; the first one after a change is thrown away while things settle
  if(gSkip){gSkip=0;return}
  // frames came faster than the screen was thought to refresh: it was measured while busy, or the window moved to a faster screen. Aim for 240 Hz and let the check below find the limit
  if(qAvg<refMs*.9)refMs=Math.min(4.2,qAvg);
  // qB is the level and speed before the detail was lowered. If lowering it did not help, try the lowest level once. If that does not help either, the browser or
  // the screen is the limit and not the graphics card: put it back, and look again later
  if(qB){if(qAvg>qB.ms*.95){gSkip=1;if(QL<QS.length-1){setQ(QS.length-1);return}gHold=qAvg;gAge=0;setQ(qB.l);qB=0;return}if(QL===QS.length-1)gAge=99;qB=0}
  if(gHold&&gAge>30&&gTry<2){gHold=0;gTry++}
  // on a normal screen the first levels all draw the same pixels, so go straight to the next one that draws fewer. Below about one pixel per point it gets soft, so that needs a better reason
  const r=gHold||refMs,q=qRatio(QL),lim=gHold?r*1.25:Math.min(23,r*(QL<2&&(q>1.1||r>12)?1.25:2.2));let nx=QL+1;while(nx<QS.length&&qRatio(nx)>q-.01)nx++;
  if(qAvg>lim&&nx<QS.length){qB={l:QL,ms:qAvg};gSkip=1;setQ(nx)}else if(qAvg<r*1.08&&QL>0&&(QL>2||r>12)&&gAge>14&&qUp<2){qUp++;gAge=0;gSkip=1;setQ(QL-1)}}
let qN=0,gSkip=1,gHold=0,gAge=0,gTry=0;
function applyGfx(){const g=DB.opt.gfx||'auto';qT=qN=qUp=qB=gHold=gAge=gTry=0;gSkip=1;setQ(g==='low'?3:0)}
// Everything beside the road: guardrails, tyre stacks, paddock, grandstands, marshals, crowds and vehicles
function trackside(circ,Pt,nearD,rnd,clr,th){
  const T=circ.T,N=T.N,pos=[],uv=[],fp=[],fu=[],W1=i=>((i%N)+N)%N,wo=(sd,i)=>(sd>0?T.wOR:T.wOL)[W1(i)],fl=(sd,i)=>(sd>0?T.wallR:T.wallL)[W1(i)];
  const quad=(P,U,a,b,h,y0,u0,u1,v0,v1)=>{const A=[a[0],a[1]+y0,a[2]],Bq=[b[0],b[1]+y0,b[2]],C=[b[0],b[1]+y0+h,b[2]],D=[a[0],a[1]+y0+h,a[2]];P.push(...A,...Bq,...C,...A,...C,...D);U.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1)};
  const row=i=>[1-(i+1)*.1+.002,1-i*.1-.002],yawAt=i=>Math.atan2(T.tx[W1(i)],T.tz[W1(i)]);
  const S=new CB(),people=[],conc=C3(0xb9bec6),steel=C3(0x8f959f),dark=C3(0x23262e),glass=C3(0x35506a),cloth=[0xd8202c,0x2251c9,0xf2f2f2,0xff7a12,0xf2c200,0x1f8f4a,0x20232b];
  // place a box in track coordinates: along d, outwards o, height y above the hill at that spot
  const at=(i,o,d,y)=>{i=W1(i);const X=T.X[i]+T.nx[i]*o+T.tx[i]*d,Z=T.Z[i]+T.nz[i]*o+T.tz[i]*d;return [X,T.E(X,Z)+y+(T.up&&Math.abs(o)<wo(o>0?1:-1,i)+2.2?T.up(T.S[i]+d):0)+(T.bk?T.bh(i,o):0),Z]};
  const bx=(i,o,d,y,w,h,l,c)=>S.add(new THREE.BoxGeometry(w,h,l),c.isColor?c:C3(c),at(i,o,d,y),[0,yawAt(i),0]);
  const person=(q,c)=>people.push([q[0],q[1]+.45,q[2],c]);
  const G=T.pit?{a:T.pit.box[0]-5,b:T.pit.box[T.pit.box.length-1]+8}:null,garage=(sd,i)=>{if(!G||sd<0)return false;let q=W1(i);if(q>N/2)q-=N;return q>=G.a&&q<=G.b};
  // guardrails: three corrugated steel beams on posts, or concrete on street circuits
  const R=new Batch(),r1=C3(0xc9ced5),r2=C3(0x8b919b),r3=C3(0x5d636d),cw=C3(0xd9dce0),cd=C3(0xaeb3ba),cr=C3(circ.kc[0]);
  for(const sd of[-1,1])for(let i=0;i<N;i++){if(!fl(sd,i)||!fl(sd,i+1)||garage(sd,i))continue;const tb=T.tb[i]===sd,a=wo(sd,i)+(tb?1.15:-.3),b=wo(sd,i+1)+(T.tb[W1(i+1)]===sd?1.15:-.3);
    if(T.street){const c=(i>>2)%6===0?cr:cw;R.quad(Pt(i,sd*a,0),Pt(i+1,sd*b,0),Pt(i+1,sd*b,1),Pt(i,sd*a,1),c);R.quad(Pt(i,sd*a,1),Pt(i+1,sd*b,1),Pt(i+1,sd*(b+.45),1),Pt(i,sd*(a+.45),1),cd);R.quad(Pt(i,sd*(a+.45),1),Pt(i+1,sd*(b+.45),1),Pt(i+1,sd*(b+.45),0),Pt(i,sd*(a+.45),0),cd)}
    else{for(const y of[.18,.5,.82]){R.quad(Pt(i,sd*(a+.05),y),Pt(i+1,sd*(b+.05),y),Pt(i+1,sd*a-sd*.04,y+.13),Pt(i,sd*a-sd*.04,y+.13),r2);R.quad(Pt(i,sd*a-sd*.04,y+.13),Pt(i+1,sd*b-sd*.04,y+.13),Pt(i+1,sd*(b+.05),y+.27),Pt(i,sd*(a+.05),y+.27),r1)}
      const p=Pt(i,sd*(a+.12),0),q=[p[0]+T.tx[i]*.16,p[1],p[2]+T.tz[i]*.16];R.quad(p,q,[q[0],q[1]+1.15,q[2]],[p[0],p[1]+1.15,p[2]],r3)}}
  world.add(R.mesh());
  // tyre stacks: real columns of tyres in front of the rail on the outside of corners
  {const g=new CB();for(let k=0;k<4;k++){const c=new THREE.CylinderGeometry(.36,.36,.24,8,1,true);g.add(c,C3(k%2?0xffffff:0xdcdcdc),[0,.14+k*.27,0])}g.add(new THREE.RingGeometry(.17,.36,8),C3(0xffffff),[0,1.07,0],[-Math.PI/2,0,0]);g.add(new THREE.CircleGeometry(.17,8),C3(0x222222),[0,.98,0],[-Math.PI/2,0,0]);
   const pts=[];for(let i=0;i<N;i++){const sd=T.tb[i];if(!sd||!fl(sd,i))continue;for(let k=0;k<4;k++)for(const rw of[0,1]){if(rw&&k%2)continue;const f=k/4,w=lerp(wo(sd,i),wo(sd,i+1),f)+.12+rw*.68,j=W1(i+1),X=lerp(T.X[i]+T.nx[i]*sd*w,T.X[j]+T.nx[j]*sd*w,f),Z=lerp(T.Z[i]+T.nz[i]*sd*w,T.Z[j]+T.nz[j]*sd*w,f);pts.push([X,T.E(X,Z)+(T.bk?T.bh(i,sd*w):0),Z,(i>>1)%9===0?circ.kc[0]:(i>>1)%9===1?0xf0f0f0:0x25262b])}}
   const im=new THREE.InstancedMesh(g.geo(),lam({vertexColors:true}),Math.max(1,pts.length)),M=new THREE.Matrix4(),c=new THREE.Color();pts.forEach((q,k)=>{M.makeRotationY(k*1.7);M.setPosition(q[0],q[1],q[2]);im.setMatrixAt(k,M);im.setColorAt(k,c.set(q[3]))});im.count=pts.length;im.userData.far=620;im.castShadow=true;im.receiveShadow=true;world.add(im)}
  // sponsor boards in blocks along the rail, and debris fencing
  for(const sd of[-1,1]){let ad=0;for(let i=0;i<N-2;i+=2){if(!fl(sd,i)||!fl(sd,i+1)||!fl(sd,i+2)||garage(sd,i))continue;const g=Math.floor(i/60),on=(g*7+(sd>0?3:0))%5<2;if(i%20===0)ad=Math.floor(rnd()*8);
      if(on&&T.tb[i]!==sd&&T.tb[W1(i+2)]!==sd&&i%20<16){const o=T.street?-.34:-.42,a=Pt(i,sd*(wo(sd,i)+o),0),b=Pt(i+2,sd*(wo(sd,i+2)+o),0),[v0,v1]=row(ad);if(sd>0)quad(pos,uv,b,a,.9,.08,0,1,v0,v1);else quad(pos,uv,a,b,.9,.08,0,1,v0,v1)}
      if((T.street||on||Math.abs(T.k[i])>1/160)&&!(sd>0&&T.pitM[i])){const e=T.tb[i]===sd?1.5:.25,a=Pt(i,sd*(wo(sd,i)+e),0),b=Pt(i+2,sd*(wo(sd,i+2)+(T.tb[W1(i+2)]===sd?1.5:.25)),0);quad(fp,fu,a,b,2.7,.95,0,3,0,1.4);if(i%6===0){const p=at(i,sd*(wo(sd,i)+e+.08),0,1.9);S.add(new THREE.BoxGeometry(.09,3.8,.09),steel,p)}}}}
  // braking boards, and old skid marks into the big stops
  const sk=[];const heavy=[];
  for(let i=0;i<N;i++){const K=q=>Math.abs(T.lk[W1(q)]);if(K(i)<1/90||K(i-1)>=1/90)continue;let st=true;for(let q=8;q<44;q++)if(K(i-q)>1/180)st=false;if(!st)continue;heavy.push(i);
    const o=T.street?1:1.9;[50,33,17].forEach((d,n)=>{const j=i-d-4,a=Pt(j,-(HW+o+1.2),0),b=Pt(j,-(HW+o),0);quad(pos,uv,a,b,1.1,.9,n*.25,(n+1)*.25,0,.2);bx(j,-(HW+o+.6),.06,.45,.1,.9,.1,steel)});
    for(let m=0;m<6;m++){const j0=i-34+Math.floor(rnd()*22),n=4+Math.floor(rnd()*7),o0=(rnd()-.5)*9,dr=(rnd()-.5)*.25;for(const w of[-.82,.82])for(let q=0;q<n;q++){const a=o0+w+dr*q,b=a+dr;if(Math.abs(b)>HW-.3)break;const A=Pt(j0+q,a-.14,.034),B=Pt(j0+q,a+.14,.034),C=Pt(j0+q+1,b+.14,.034),D=Pt(j0+q+1,b-.14,.034);sk.push(...A,...B,...C,...A,...C,...D)}}}
  if(sk.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sk,3));world.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x0b0b0d,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})))}
  const mk=(P,U,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();const o=new THREE.Mesh(g,m);world.add(o);return o};
  // grandstand module, 12 m wide; several in a row follow the bend of the road
  const seat=[0xd8202c,0x2251c9,0xe9ebee,0xff7a12,0x1f8f4a];
  const stand=(i,sd,tiers,roof,col)=>{const o0=wo(sd,i)+4.5,L=11.6,dp=tiers*1.25+2,q0=[];for(const d of[-6,6])for(const o of[o0,o0+dp]){const p=at(i,sd*o,d,0);if(clr(p[0],p[2])<3)return false;q0.push(p[1])}
    if((sd>0&&T.pitM[W1(i)])||OBS.some(q=>{const p=at(i,sd*(o0+dp/2),0,0);return q.big&&(q.x-p[0])**2+(q.z-p[2])**2<(q.r+4)**2}))return false;
    const by=Math.min(...q0),C=C3(col),P=(o,d,y)=>{const p=at(i,sd*o,d,0);return [p[0],y,p[2]]},ya=[0,yawAt(i),0],put=(w,h,l,o,d,y,c)=>S.add(new THREE.BoxGeometry(w,h,l),c,P(o,d,y),ya);
    for(let t=0;t<tiers;t++){const h=1.3+t*.72,o=o0+.6+t*1.25;put(1.25,h+4,L,o,0,by+h/2-2,conc);put(.5,.3,L-.6,o+.25,0,by+h+.15,C);for(let q=0;q<12;q++)if(rnd()<.8)people.push([...P(o+.15,-L/2+.8+q*.9,by+h+.62),cloth[Math.floor(rnd()*7)]])}
    const top=by+1.3+tiers*.72;put(.3,top-by+3.4,L,o0+dp-1,0,(top+by)/2+.6,conc);
    if(roof){put(dp+2.4,.22,L+.4,o0+dp/2-1.2,0,top+3.3,C3(0xeceff3));for(const d of[-5.2,5.2]){put(.26,top-by+7,.26,o0+dp-1.2,d,(top+by)/2+.2,steel)}}
    const p=P(o0+dp/2,0,0);OBS.push({x:p[0],z:p[2],r:dp*.62,h:top+(roof?3.6:1),stand:1,big:1});return true};
  let mc=0;for(let q=-2;q<9;q++)if(stand(2+q*4,-1,11,true,seat[(q+2)%2?0:2]))mc++;
  const cand=[];for(let i=0;i<N;i++){const k=Math.abs(T.k[i]);if(k>1/150&&k>=Math.abs(T.k[W1(i+1)])&&k>Math.abs(T.k[W1(i-1)]))cand.push([k,i])}cand.sort((a,b)=>b[0]-a[0]);
  const used=[];for(const [,i] of cand){if(used.length>=9)break;if(used.some(u=>Math.hypot(T.X[u]-T.X[i],T.Z[u]-T.Z[i])<170))continue;const sd=T.k[i]>0?-1:1,c=seat[used.length%5];let n=0;for(let q=-2;q<=3;q++)if(stand(i+q*4,sd,8,used.length%3===0,c))n++;if(n)used.push(i)}
  // paddock: garages that follow the pit lane, crews, tyre racks, pit wall stands, trucks and motorhomes
  if(T.pit){const P=T.pit,g0=HW+14.7,wh=C3(0xe6e8ec),up=C3(0x2b3440);
    const NG=P.box.length*2;for(let k=-1;k<=NG;k++){const j=Math.round(k<0?P.box[0]-4.5:k>=NG?P.box[P.box.length-1]+4.5:P.box[k>>1]+(k%2?1.5:-1.5)),tm=LIVERIES[Math.floor(Math.max(0,Math.min(NG-1,k))/2)%LIVERIES.length],bay=k>=0&&k<NG;
      const c0=at(j,g0+5.5,0,0);bx(j,g0+5.5,0,2,11,8,8.9,wh);bx(j,g0+.05,0,1.6,.5,3.2,6.6,bay?0x14161b:0x9aa0aa);bx(j,g0-.35,0,3.75,.8,1,8.9,bay?tm.a:0xd6d9de);bx(j,g0+4.2,0,7.4,8.4,2.6,8.9,up);bx(j,g0+3.6,0,8.9,10.6,.3,9.1,0xf2f3f5);bx(j,g0-.6,0,6.15,1.5,.18,8.9,0xc4c8cf);
      OBS.push({x:c0[0],z:c0[2],r:7,h:c0[1]+9.3,big:1});
      if(!bay)continue;
      for(const [d,n] of k%2?[[3.4,2],[1.9,1]]:[[-3.4,2],[-1.9,1]])for(let q=0;q<n;q++){for(let y=0;y<4;y++)S.add(new THREE.CylinderGeometry(.33,.33,.3,8),C3(0x1d1e22),at(j,g0-.75-q*.72,d,.2+y*.33));S.add(new THREE.RingGeometry(.2,.3,8),C3(TIRES[(k+q)%5].col),at(j,g0-.75-q*.72,d,1.37),[-Math.PI/2,0,0])}
      for(const d of[-2.2,-1.1,1.2,2.3]){const p=at(j,g0-.7,d,0);S.add(new THREE.BoxGeometry(.42,1.1,.32),C3(tm.a),[p[0],p[1]+.75,p[2]],[0,yawAt(j),0]);S.add(new THREE.BoxGeometry(.4,.5,.3),dark,[p[0],p[1]+.25,p[2]],[0,yawAt(j),0]);S.add(new THREE.IcosahedronGeometry(.19,0),C3(tm.b),[p[0],p[1]+1.5,p[2]])}
      if(k%2===0){const j=Math.round(P.box[k>>1]),q=at(j,g0+30,0,0);OBS.push({x:q[0],z:q[2],r:16,h:q[1]+6,big:1});bx(j,HW+3.6,0,2.75,1.5,.12,4.6,tm.a);for(const d of[-2.1,2.1])bx(j,HW+3.6,d,1.8,.1,1.9,.1,steel);bx(j,HW+3.55,0,1.25,.35,.5,3.6,dark);for(const d of[-1.2,0,1.2]){const p=at(j,HW+3.75,d,.85);people.push([p[0],p[1]+.45,p[2],tm.a])}}
      if(clr(...[at(j,g0+24,0,0)].flatMap(p=>[p[0],p[2]]))>6){bx(j,g0+24,0,2,15,3.6,2.7,tm.a);bx(j,g0+15.6,0,1.5,2.2,2.6,2.6,tm.b);for(const o of[17,20,28,30])bx(j,g0+o,0,.45,.9,.9,2.8,0x1d1e22);if(k%2){bx(j,g0+40,0,2.8,9,5.6,7,tm.b);bx(j,g0+35.4,0,2,.2,2.6,6,glass);bx(j,g0+40,0,5.8,9.6,.3,7.6,tm.a)}}}
    const tw=Math.round(P.box[P.box.length-1])+7,p=at(tw,g0+4,0,0);bx(tw,g0+4,0,7,6,18,6,wh);bx(tw,g0+4,0,14,7.4,3,7.4,glass);bx(tw,g0+4,0,15.8,7.8,.4,7.8,0xd8202c);OBS.push({x:p[0],z:p[2],r:5,h:p[1]+16,big:1});
    // pit exit: safety car, medical car and recovery truck on standby
    [[0xc7ccd3,2.4],[0xd8202c,2.4],[0xf2c200,3.4]].forEach(([c,l],n)=>{const j=Math.round(P.box[P.box.length-1])+12+n*3,q=at(j,g0+3,0,0);if(garage(1,j)||clr(q[0],q[2])<1)return;bx(j,g0+3,0,.6,1.9,.7,l+2,c);bx(j,g0+3,-.2,1.15,1.6,.6,l,n===2?c:glass);bx(j,g0+3,-.2,1.5,1,.12,.3,0xff9a1f);for(const d of[-1.3,1.3])bx(j,g0+3,d,.32,2,.62,.62,0x1b1c20)})}
  // marshal posts with flags, a light panel and two marshals in orange
  const PN=[0,1,2].map(()=>new CB());
  for(let i=25;i<N;i+=Math.max(60,Math.round(N/24))){const sd=T.k[i]>0?-1:1,o=wo(sd,i)+3.2,q=at(i,sd*o,0,0);if(clr(q[0],q[2])<2||(sd>0&&T.pitM[i]))continue;bx(i,sd*o,0,1.1,2,2.2,2.4,0xf0f1f3);bx(i,sd*(o-.1),0,1.5,2.05,.7,1.8,0x2a3038);bx(i,sd*o,0,2.35,2.6,.2,3,0xff7a12);bx(i,sd*(o-1.1),2.4,2.6,.18,1.1,1.3,0x101216);PN[Math.min(2,Math.floor(i/N*3))].add(new THREE.BoxGeometry(.06,.9,1.15),C3(0xffffff),at(i,sd*(o-1.22),2.4,2.6),[0,yawAt(i),0]);bx(i,sd*(o-1.1),2.4,1.1,.12,2.2,.12,steel);for(const d of[-2,-2.8]){const p=at(i,sd*(o-1),d,0);person([p[0],p[1],p[2]],0xff6a12)}}
  PN.forEach((b,i)=>{if(b.p.length)world.add(b.mesh(panelMats[i]))});
  // tractors behind the barriers at heavy corners
  heavy.slice(0,8).forEach((i,n)=>{const sd=T.k[W1(i+6)]>0?-1:1,o=wo(sd,i+4)+7,q=at(i+4,sd*o,0,0);if(clr(q[0],q[2])<4||n%2)return;const c=n%4?0xf2c200:0x1f8f4a;bx(i+4,sd*o,0,1.2,1.7,1.1,3.4,c);bx(i+4,sd*o,-.6,2.3,1.6,1.5,1.5,glass);bx(i+4,sd*o,1.5,2.7,.25,.25,4,c);bx(i+4,sd*o,3.4,1.9,.18,1.6,.18,dark);for(const d of[-1.1,1.1])for(const w of[-.95,.95])S.add(new THREE.CylinderGeometry(.62,.62,.4,8),C3(0x1b1c20),at(i+4,sd*o+w,d,.62),[0,yawAt(i+4),Math.PI/2])});
  // spectators on grass banks with tents, umbrellas and flags
  if(!T.street)for(let n=0,a=0;n<16&&a<200;a++){const i=Math.floor(rnd()*N),sd=rnd()<.5?-1:1,o=wo(sd,i)+13+rnd()*6,p=at(i,sd*o,0,0);if(clr(p[0],p[2])<10||(sd>0&&T.pitM[i])||Math.hypot(p[0]-T.X[0],p[2]-T.Z[0])<160||OBS.some(q=>q.big&&(q.x-p[0])**2+(q.z-p[2])**2<400))continue;n++;
    for(let k=0;k<34;k++){const d=(rnd()-.5)*26,w=(rnd()-.5)*7,q=at(i,sd*(o+w),d,0);if(clr(q[0],q[2])<7)continue;q[1]=Math.max(q[1]-1.2,groundAt(q[0],q[2]));people.push([q[0],q[1]+.5,q[2],cloth[Math.floor(rnd()*7)]])}
    for(let k=0;k<4;k++){const q=at(i,sd*(o+6+rnd()*5),(rnd()-.5)*24,0),y=groundAt(q[0],q[2]);if(clr(q[0],q[2])<8)continue;S.add(new THREE.ConeGeometry(1.7,1.6,4),C3(cloth[Math.floor(rnd()*7)]),[q[0],y+.8,q[2]],[0,rnd()*3,0])}
    const f=at(i,sd*(o+3),0,0),y=groundAt(f[0],f[2]);S.add(new THREE.BoxGeometry(.1,6,.1),steel,[f[0],y+3,f[2]]);S.add(new THREE.BoxGeometry(.06,1.2,2),C3(cloth[n%6]),[f[0],y+5.3,f[2]+1])}
  // big screens and camera towers
  used.slice(0,5).forEach((i,n)=>{const sd=T.k[i]>0?1:-1,o=wo(sd,i)+9,q=at(i,sd*o,0,0);if(clr(q[0],q[2])<6||(sd>0&&T.pitM[i])||T.street)return;for(const d of[-3.4,3.4])bx(i,sd*(o+.4),d,2.6,.3,7.4,.3,steel);bx(i,sd*o,0,6,.5,5,9,dark);const a=at(i,sd*(o-.3),sd>0?4.2:-4.2,3.9),b=at(i,sd*(o-.3),sd>0?-4.2:4.2,3.9),y=Math.max(a[1],b[1]);a[1]=b[1]=y;const [v0,v1]=row((n*3+2)%8);quad(pos,uv,a,b,4.2,0,.1,.9,v0,v1)});
  for(let n=0;n<7;n++){const i=Math.floor((n+.5)/7*N),sd=T.k[i]>0?-1:1,o=wo(sd,i)+6,q=at(i,sd*o,0,0);if(clr(q[0],q[2])<4||(sd>0&&T.pitM[i]))continue;for(const [w,d] of[[-1,-1],[-1,1],[1,-1],[1,1]])bx(i,sd*o+w,d,4,.12,8,.12,0xf2c200);for(const y of[2.5,5,7.6])bx(i,sd*o,0,y,2.2,.12,2.2,y>7?0x2a3038:0xf2c200);bx(i,sd*o,0,8.6,.5,.6,1.3,dark);person(at(i,sd*o+.5,-.5,7.6),0x20232b)}
  // sponsor bridge over a straight away from the pits
  for(let i=60;i<N-20;i++){if(Math.abs(T.k[i])>1/500||Math.abs(T.k[W1(i+14)])>1/500||Math.abs(T.k[W1(i-14)])>1/500||T.pitM[i]||Math.hypot(T.X[i]-T.X[0],T.Z[i]-T.Z[0])<380)continue;
    const oa=wo(-1,i)+1.6,ob=wo(1,i)+1.6,a=Pt(i,-oa,0),b=Pt(i,ob,0);if(clr(a[0],a[2])<.8||clr(b[0],b[2])<.8)continue;const y=Math.max(a[1],b[1],Pt(i,0,0)[1])+7.6,ya=yawAt(i);
    S.add(new THREE.BoxGeometry(oa+ob+2,1.9,2.4),C3(0x1d1f26),[(a[0]+b[0])/2,y,(a[2]+b[2])/2],[0,ya,0]);for(const q of[a,b])S.add(new THREE.BoxGeometry(1.2,y-q[1]+1,1.8),steel,[q[0],(y+q[1])/2-.5,q[2]],[0,ya,0]);
    const [v0,v1]=row(2);for(const f of[-1,1]){const w=q=>{const p=Pt(i,q,0);return [p[0]+T.tx[i]*f*1.24,y-.8,p[2]+T.tz[i]*f*1.24]};quad(pos,uv,f<0?w(-7):w(7),f<0?w(7):w(-7),1.6,0,0,1,v0,v1)}break}
  // floodlight masts
  const lp=[];for(let i=10;i<N;i+=18){const sd=(i/18|0)%2?1:-1,q=Pt(i,sd*(wo(sd,i)+2),0);if(clr(q[0],q[2])<1.2||garage(sd,i))continue;S.add(new THREE.BoxGeometry(.22,13,.22),C3(0x7d828c),[q[0],q[1]+6.5,q[2]]);S.add(new THREE.BoxGeometry(1.6,.5,1.6),C3(0xd6dae0),[q[0],q[1]+13,q[2]]);lp.push(q[0],q[1]+12.8,q[2])}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lampGroup=new THREE.Points(g,lampMat);world.add(lampGroup)}T.mast=lp;
  // car parks and landmarks in open ground
  const open=(m,from,to)=>{for(let a=0;a<500;a++){const i=Math.floor(rnd()*N),sd=rnd()<.5?-1:1,o=from+rnd()*(to-from),X=T.X[i]+T.nx[i]*sd*o,Z=T.Z[i]+T.nz[i]*sd*o;if(clr(X,Z)>m&&groundAt(X,Z)>-1&&!OBS.some(q=>q.big&&(q.x-X)**2+(q.z-Z)**2<(q.r+m)**2))return [X,groundAt(X,Z),Z]}return null};
  const cars=[];if(!T.street)for(let n=0;n<3;n++){const c=open(38,70,150);if(!c)continue;const a=rnd()*3;for(let r=0;r<6;r++)for(let q=0;q<14;q++){if(rnd()<.15)continue;const u=(q-6.5)*2.9,w=(r-2.5)*(r%2?6.4:6),X=c[0]+u*Math.cos(a)+w*Math.sin(a),Z=c[2]-u*Math.sin(a)+w*Math.cos(a);cars.push([X,groundAt(X,Z),Z,a])}OBS.push({x:c[0],z:c[2],r:26,h:c[1]+1.5,big:1,park:1})}
  if(cars.length){const g=new CB();g.add(new THREE.BoxGeometry(1.8,.7,4.2),C3(0xffffff),[0,.65,0]);g.add(new THREE.BoxGeometry(1.6,.6,2.1),C3(0x55606c),[0,1.25,-.2]);const im=new THREE.InstancedMesh(g.geo(),lam({vertexColors:true}),cars.length),M=new THREE.Matrix4(),c=new THREE.Color(),cl=[0xe8eaee,0x2a2d33,0x9aa1ab,0xa8262e,0x274b8f,0xd0d3d8,0x5b6068];cars.forEach((q,k)=>{M.makeRotationY(q[3]);M.setPosition(q[0],q[1],q[2]);im.setMatrixAt(k,M);im.setColorAt(k,c.set(cl[Math.floor(rnd()*7)]))});im.userData.far=700;world.add(im)}
  if(circ.id.includes('austin')||circ.name==='Austin'){const c=open(16,30,70);if(c){for(let k=0;k<12;k++)S.add(new THREE.BoxGeometry(4.4-k*.18,6,4.4-k*.18),C3(k%2?0xd8202c:0xf2f2f2),[c[0],c[1]+3+k*6,c[2]]);S.add(new THREE.CylinderGeometry(7,5,3,8),C3(0xf2f2f2),[c[0],c[1]+73,c[2]]);OBS.push({x:c[0],z:c[2],r:4,h:c[1]+75,big:1})}}
  if(th.neon){const c=open(48,70,190);if(c){const y=c[1]+44;S.add(new THREE.TorusGeometry(38,1.1,5,28),C3(0xf2f2f2),[c[0],y,c[2]]);for(let k=0;k<14;k++){const a=k/14*6.283;S.rod([c[0],y,c[2]],[c[0]+Math.cos(a)*38,y+Math.sin(a)*38,c[2]],.25,steel);S.add(new THREE.IcosahedronGeometry(2,0),C3([0xff2fa0,0x19e3ff,0xffc21f][k%3]),[c[0]+Math.cos(a)*41,y+Math.sin(a)*41,c[2]])}for(const w of[-14,14])S.rod([c[0],y,c[2]],[c[0]+w,c[1],c[2]+8],.8,C3(0xe6e8ec));OBS.push({x:c[0],z:c[2],r:14,h:y+42,big:1})}}
  // boats
  if(th.water){const g=new CB();g.loft([{t:-5,p:[[-1.6,0],[1.6,0],[1.8,1.5],[-1.8,1.5]]},{t:2,p:[[-1.6,0],[1.6,0],[1.9,1.6],[-1.9,1.6]]},{t:7,p:[[-.1,.4],[.1,.4],[.2,2],[-.2,2]]}],(p,t)=>[p[0],p[1],t],()=>C3(0xffffff));g.add(new THREE.BoxGeometry(2.6,1.3,5),C3(0xe2e6ea),[0,2.2,-1.4]);g.add(new THREE.BoxGeometry(2.64,.5,4),C3(0x2a3a4c),[0,2.3,-1.2]);g.add(new THREE.BoxGeometry(2,.9,2.6),C3(0xffffff),[0,3.3,-1.8]);
    const q=[];for(let a=0;a<3000&&q.length<(T.street?46:14);a++){const i=Math.floor(rnd()*N),sd=rnd()<.5?-1:1,o=60+rnd()*(T.street?170:260),X=T.X[i]+T.nx[i]*sd*o,Z=T.Z[i]+T.nz[i]*sd*o;if(groundAt(X,Z)>-4||nearD(X,Z)<45||q.some(b=>(b[0]-X)**2+(b[1]-Z)**2<260))continue;q.push([X,Z])}
    if(q.length){const im=new THREE.InstancedMesh(g.geo(),lam({vertexColors:true,side:THREE.DoubleSide}),q.length),M=new THREE.Matrix4(),V=new THREE.Vector3(),Q=new THREE.Quaternion(),ax=new THREE.Vector3(0,1,0);q.forEach((b,k)=>{const s=.8+rnd()*1.7;M.compose(V.set(b[0],-2.1,b[1]),Q.setFromAxisAngle(ax,rnd()*6.28),new THREE.Vector3(s,s,s));im.setMatrixAt(k,M)});world.add(im)}}
  if(S.p.length){const m=S.mesh(vergeMat);m.receiveShadow=true;world.add(m)}
  if(people.length){const g=new CB();g.add(new THREE.BoxGeometry(.46,.62,.36),C3(0xffffff),[0,0,0]);g.add(new THREE.BoxGeometry(.24,.24,.24),C3(0xe0b492),[0,.44,0]);const im=new THREE.InstancedMesh(g.geo(),lam({vertexColors:true}),people.length),M=new THREE.Matrix4(),c=new THREE.Color();people.forEach((q,k)=>{M.makeRotationY(k);M.setPosition(q[0],q[1],q[2]);im.setMatrixAt(k,M);c.set(q[3]||0xcccccc);im.setColorAt(k,c)});im.userData.far=480;world.add(im)}
  mk(pos,uv,adMat);if(fp.length)mk(fp,fu,fenceMat);
}

/* ---------------- car model ---------------- */
// Faceted, papercraft-style F1 car. Static parts merge into one vertex-coloured mesh per car.
const carMat=lam({vertexColors:true,side:THREE.DoubleSide}),panelMats=[0,1,2].map(()=>new THREE.MeshBasicMaterial({color:0x1fd26a,side:THREE.DoubleSide}));panelMats.forEach(m=>KEEP.add(m));
class CB extends Batch{
  add(geo,col,pos=[0,0,0],rot=[0,0,0]){const g=geo.index?geo.toNonIndexed():geo,m=new THREE.Matrix4().compose(new THREE.Vector3(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),new THREE.Vector3(1,1,1)),a=g.attributes.position,v=new THREE.Vector3(),C=col.isColor?col:C3(col);
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);this.c.push(C.r,C.g,C.b)}if(g!==geo)g.dispose();geo.dispose()}
  loft(S,map,cf){for(let s=0;s<S.length-1;s++){const A=S[s],B=S[s+1],n=A.p.length;for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(map(A.p[i],A.t),map(A.p[j],A.t),map(B.p[j],B.t),map(B.p[i],B.t),cf(i,s))}}
    for(const [Q,e] of[[S[0],-1],[S[S.length-1],-2]]){const n=Q.p.length,col=cf(e,0);for(let i=1;i<n-1;i++)this.tri(map(Q.p[0],Q.t),map(Q.p[i],Q.t),map(Q.p[i+1],Q.t),col)}}
  rod(a,b,r,col){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),e=new THREE.Euler().setFromQuaternion(q);this.add(new THREE.CylinderGeometry(r,r,L,5),col,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[e.x,e.y,e.z])}
  mesh(mat){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=!mat.transparent;return m}}
// Cars share their parts: teammates have the same bodywork and every car on the same tires the same wheels. A part is copied the first time it is damaged (own, refine)
const PARTS=new Map(),part=(k,f)=>{let g=PARTS.get(k);if(!g){PARTS.set(k,g=f());g.userData.keep=1}return g};
function own(me){const g=me.geometry;if(g.userData.keep){me.geometry=g.clone();me.geometry.userData={}}}
function carGeo(liv){
  const A=C3(liv.a),Bc=C3(liv.b),D=C3(0x1b1c21),K=C3(0x0b0b0d),H=C3(liv.h||0xffd21f);
  const zm=(p,t)=>[p[0],p[1],t],zM=(p,t)=>[-p[0],p[1],t],xm=(p,t)=>[t,p[1],p[0]];
  const b=new CB();
  // monocoque, nose and engine cover: octagonal sections lofted nose to tail
  const bs=(t,w,h,y,tw)=>{tw=tw??w*.55;const bw=w*.78;return {t,p:[[-bw/2,y],[bw/2,y],[w/2,y+h*.35],[w*.46,y+h*.75],[tw/2,y+h],[-tw/2,y+h],[-w*.46,y+h*.75],[-w/2,y+h*.35]]}};
  b.loft([bs(2.66,.14,.09,.17,.07),bs(2.25,.24,.16,.18),bs(1.65,.38,.26,.19),bs(1.1,.54,.37,.16),bs(.75,.7,.47,.12,.42),bs(.2,.8,.5,.1,.5),bs(-.25,.82,.62,.1,.36),bs(-.7,.78,.86,.1,.2),bs(-1.25,.62,.7,.1,.18),bs(-1.8,.42,.52,.1,.14),bs(-2.22,.26,.38,.12,.1)],zm,
    (i,s)=>i===-1?Bc:i===-2?D:s===0?Bc:i===0?D:(s===4&&i===4)?K:((i===1||i===7)&&s>=3&&s<=8)?Bc:(s>=8&&i>=3&&i<=5)?Bc:A);
  // sidepods with dark intakes
  const ps=(t,w,h,y)=>({t,p:[[-w/2,y],[w*.35,y+.02],[w/2,y+h*.45],[w*.3,y+h],[-w/2,y+h*.92]]});
  const pods=[ps(.95,.42,.38,.15),ps(.6,.52,.44,.13),ps(-.15,.52,.42,.12),ps(-.85,.38,.3,.12),ps(-1.38,.2,.18,.12)],pc=(i)=>i===-1?K:i===0?D:i===1?Bc:A;
  b.loft(pods,(p,t)=>[p[0]+.6,p[1],t],pc);b.loft(pods,(p,t)=>[-(p[0]+.6),p[1],t],pc);
  // airbox over the driver's head
  const ax=(t,w,h,y)=>({t,p:[[-w/2,y],[w/2,y],[w*.32,y+h*.8],[0,y+h],[-w*.32,y+h*.8]]});
  b.loft([ax(.06,.22,.24,.58),ax(-.35,.3,.3,.62),ax(-.95,.14,.12,.8)],zm,i=>i===-1?K:Bc);
  // floor, plank and diffuser
  const fr=(t,w,y,h)=>({t,p:[[-w/2,y],[w/2,y],[w/2,y+h],[-w/2,y+h]]});
  b.loft([fr(1.3,.6,.05,.05),fr(.95,1.5,.05,.05),fr(-1.25,1.5,.05,.05),fr(-1.85,1,.05,.05)],zm,()=>D);
  b.loft([fr(-1.85,.98,.06,.04),fr(-2.45,.96,.24,.04)],zm,()=>K);
  // rear wing: endplates, main plane, beam wing, pylon
  const ep=(t,y0,y1)=>({t,p:[[.5,y0],[.54,y0],[.54,y1],[.5,y1]]}),epl=[ep(-2.02,.42,1),ep(-2.66,.42,1.14)];
  b.loft(epl,zm,()=>Bc);b.loft(epl,zM,()=>Bc);
  const span=(pts,w)=>[{t:-w,p:pts},{t:w,p:pts}];
  b.loft(span([[-2.08,.98],[-2.2,1.03],[-2.48,1.02],[-2.56,.98],[-2.3,.955]],.5),xm,()=>Bc);
  b.loft(span([[-2.12,.55],[-2.24,.58],[-2.42,.57],[-2.45,.54],[-2.3,.53]],.45),xm,()=>D);
  b.add(new THREE.BoxGeometry(.05,.42,.22),D,[0,.75,-2.3]);
  // halo, helmet, mirrors, roll-hoop camera
  b.add(new THREE.TorusGeometry(.3,.028,5,16,Math.PI),D,[0,.78,.42],[-Math.PI/2,0,Math.PI]);
  b.rod([0,.58,.8],[0,.79,.71],.025,D);
  b.add(new THREE.IcosahedronGeometry(.15,1),H,[0,.66,.32]);
  b.add(new THREE.BoxGeometry(.2,.05,.06),K,[0,.69,.44]);
  for(const s of[-1,1]){b.add(new THREE.BoxGeometry(.13,.07,.04),D,[s*.47,.62,.66]);b.rod([s*.3,.5,.62],[s*.44,.62,.66],.012,D)}
  b.add(new THREE.BoxGeometry(.1,.05,.12),H,[0,.98,-.3]);
  // wishbones front and rear
  for(const s of[-1,1]){
    b.rod([s*.27,.42,1.95],[s*.72,.44,1.78],.018,D);b.rod([s*.27,.42,1.55],[s*.72,.44,1.78],.018,D);
    b.rod([s*.25,.22,2],[s*.72,.27,1.78],.018,D);b.rod([s*.25,.22,1.5],[s*.72,.27,1.78],.018,D);
    b.rod([s*.3,.5,-1.38],[s*.66,.46,-1.6],.018,D);b.rod([s*.25,.5,-1.85],[s*.66,.46,-1.6],.018,D);
    b.rod([s*.3,.22,-1.35],[s*.66,.28,-1.6],.018,D);b.rod([s*.3,.22,-1.85],[s*.66,.28,-1.6],.018,D)}
  // front wing is its own mesh so a hard hit can knock it off
  const fw=new CB();
  fw.loft([fr(3,1.86,.09,.03),fr(2.55,2,.1,.04)],zm,()=>Bc);
  fw.loft([fr(2.68,1.72,.17,.03),fr(2.44,1.88,.25,.03)],zm,()=>A);
  const fe=[{t:3.02,p:[[.97,.08],[1.01,.08],[1.01,.25],[.97,.25]]},{t:2.36,p:[[.97,.08],[1.01,.08],[1.01,.38],[.97,.38]]}];
  fw.loft(fe,zm,()=>Bc);fw.loft(fe,zM,()=>Bc);
  for(const s of[-1,1])fw.add(new THREE.BoxGeometry(.03,.1,.22),D,[s*.07,.17,2.5]);
  const fb=new CB();fb.loft(span([[.12,0],[0,.04],[-.18,.06],[-.22,.03],[-.05,-.01]],.5),xm,()=>A);
  return {body:b.geo(),wing:fw.geo(),flap:fb.geo()};
}
// octagonal tyres with the compound stripe on the sidewall
const WHEELS=[[.84,1.78,.36,.36,1],[-.84,1.78,.36,.36,1],[.82,-1.6,.38,.44,0],[-.82,-1.6,.38,.44,0]];
function wheelGeo([x,,r,w],tc){const b=new CB(),sx=Math.sign(x);
  b.add(new THREE.CylinderGeometry(r,r,w,8),C3(0x26262a),[0,0,0],[0,0,Math.PI/2]);
  b.add(new THREE.RingGeometry(r*.6,r*.8,8),C3(tc),[sx*(w/2+.004),0,0],[0,sx*Math.PI/2,0]);
  b.add(new THREE.CylinderGeometry(r*.5,r*.5,w+.012,8),C3(0x474a52),[0,0,0],[0,0,Math.PI/2]);return b.geo()}
function makeCar(liv,ghost,tc='#e8262b'){
  const mat=ghost?new THREE.MeshBasicMaterial({color:ghost,transparent:true,opacity:.3,depthWrite:false}):carMat,key=[liv.a,liv.b,liv.h].join(),g=new THREE.Group(),n=new THREE.Group();g.add(n);
  let P=null;const mk=n=>{const m=new THREE.Mesh(part(key+n,()=>(P=P||carGeo(liv))[n]),mat);m.castShadow=!ghost;return m};
  // the front wing is its own mesh so a hard hit can knock it off, and the rear flap sits on a pivot that opens with active aero
  const body=mk('body'),wing=mk('wing'),flap=new THREE.Group();flap.position.set(0,1.06,-2.42);flap.add(mk('flap'));n.add(body,wing,flap);
  let rl=null;if(!ghost){rl=new THREE.MeshBasicMaterial({color:0x330000});const m=new THREE.Mesh(part('light',()=>new THREE.BoxGeometry(.14,.08,.04)),rl);m.position.set(0,.5,-2.64);g.add(m)}
  const wheels=WHEELS.map((q,i)=>{const [x,z,r,,f]=q,st=new THREE.Group(),sp=new THREE.Group(),m=new THREE.Mesh(part('wheel'+i+tc,()=>wheelGeo(q,tc)),mat);m.castShadow=!ghost;st.position.set(x,r,z);sp.add(m);st.add(sp);n.add(st);return {st,sp,f,r}});
  // the same car in one piece, for when it is only a few pixels long (see farCars)
  let far=null;if(!ghost){far=new THREE.Mesh(part(key+'far'+tc,()=>{const b=new CB(),put=(m,x,y,z)=>{const P=m.geometry.attributes.position.array;for(let i=0;i<P.length;i+=3)b.p.push(P[i]+x,P[i+1]+y,P[i+2]+z);b.c.push(...m.geometry.attributes.color.array)};
    put(body,0,0,0);put(wing,0,0,0);put(flap.children[0],0,1.06,-2.42);WHEELS.forEach(([x,z,r],i)=>put(wheels[i].sp.children[0],x,r,z));return b.geo()}),mat);far.castShadow=true;far.visible=false;g.add(far)}
  return {g,n,far,wheels,flap,rl,wing,body};
}

/* ---------------- particles & rain ---------------- */
const NP=1600,pPos=new Float32Array(NP*3),pA=new Float32Array(NP),pS=new Float32Array(NP),pC=new Float32Array(NP*3),pV=new Float32Array(NP*3),pL=new Float32Array(NP),pM=new Float32Array(NP);let pHead=0,pLive=1;
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('a',new THREE.BufferAttribute(pA,1));pGeo.setAttribute('sz',new THREE.BufferAttribute(pS,1));pGeo.setAttribute('col',new THREE.BufferAttribute(pC,3));
const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{scale:{value:400}},
 vertexShader:'attribute float a;attribute float sz;attribute vec3 col;varying float va;varying vec3 vc;uniform float scale;void main(){va=a;vc=col;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*scale/-mv.z;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'varying float va;varying vec3 vc;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);if(r>.25)discard;gl_FragColor=vec4(vc,va*(1.-r*4.));}'});
const parts=new THREE.Points(pGeo,pMat);parts.frustumCulled=false;scene.add(parts);
function emit(x,y,z,vx,vy,vz,life,size,col){y+=T.E(x,z);pLive=1;const i=pHead;pHead=(pHead+1)%NP;pPos[i*3]=x;pPos[i*3+1]=y;pPos[i*3+2]=z;pV[i*3]=vx;pV[i*3+1]=vy;pV[i*3+2]=vz;pL[i]=pM[i]=life;pS[i]=size;pC[i*3]=col[0];pC[i*3+1]=col[1];pC[i*3+2]=col[2]}
function updParts(dt){parts.visible=!!pLive;if(!pLive)return;pLive=0;const dr=Math.pow(.97,dt*60);for(let i=0;i<NP;i++){if(pL[i]<=0){pA[i]=0;continue}pLive=1;pL[i]-=dt;const k=Math.max(0,pL[i]/pM[i]);const sp=pC[i*3]===1;pA[i]=sp?Math.min(1,k*2):k*.3;if(!sp)pS[i]+=dt*2.2;else pV[i*3+1]-=9*dt;pPos[i*3]+=pV[i*3]*dt;pPos[i*3+1]+=pV[i*3+1]*dt;pPos[i*3+2]+=pV[i*3+2]*dt;pV[i*3]*=dr;pV[i*3+2]*=dr}
 pGeo.attributes.position.needsUpdate=pGeo.attributes.a.needsUpdate=pGeo.attributes.sz.needsUpdate=pGeo.attributes.col.needsUpdate=true}
const NR=4000,rainLocal=new Float32Array(NR*3),rainPos=new Float32Array(NR*6);
for(let i=0;i<NR;i++){rainLocal[i*3]=(Math.random()-.5)*80;rainLocal[i*3+1]=Math.random()*30;rainLocal[i*3+2]=(Math.random()-.5)*80}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainLines=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xcfd8e2,transparent:true,opacity:.5}));rainLines.frustumCulled=false;scene.add(rainLines);
function updRain(dt,cx,cy,cz,vx,vz){const n=rainGeo.drawRange.count/2;for(let i=0;i<n;i++){let y=rainLocal[i*3+1]-dt*32;if(y<-3){y+=33;rainLocal[i*3]=(Math.random()-.5)*80;rainLocal[i*3+2]=(Math.random()-.5)*80}rainLocal[i*3+1]=y;
 const x=cx+rainLocal[i*3],z=cz+rainLocal[i*3+2],yy=cy+y-6;rainPos[i*6]=x;rainPos[i*6+1]=yy;rainPos[i*6+2]=z;rainPos[i*6+3]=x+vx*.012;rainPos[i*6+4]=yy+1;rainPos[i*6+5]=z+vz*.012}rainGeo.attributes.position.needsUpdate=true}

/* ---------------- sound ---------------- */
const Snd={ctx:null,on:!DB.opt.mute,
 init(){if(this.ctx)return;try{const C=window.AudioContext||window.webkitAudioContext,ctx=new C();this.ctx=ctx;
  const m=ctx.createGain();m.gain.value=this.on?.5:0;m.connect(ctx.destination);this.m=m;
  const o1=ctx.createOscillator(),o2=ctx.createOscillator();o1.type='sawtooth';o2.type='square';
  const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;f.Q.value=2;const eg=ctx.createGain();eg.gain.value=0;
  o1.connect(f);o2.connect(f);const o3=ctx.createOscillator(),g3=ctx.createGain(),ws=ctx.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;cv[i]=Math.tanh(x*2.6)}ws.curve=cv;o3.type='sawtooth';g3.gain.value=.45;o3.connect(g3);g3.connect(f);this.o3=o3;f.connect(ws);ws.connect(eg);eg.connect(m);o1.start();o2.start();o3.start();
  const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.buf=buf;
  const mk=(type,fr,q)=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=fr;fl.Q.value=q;const g=ctx.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(m);s.start();return g};
  Object.assign(this,{o1,o2,f,eg,rain:mk('lowpass',1300,.5),skid:mk('bandpass',2300,5),wind:mk('bandpass',500,.7)})}catch(e){this.ctx=null}},
 update(rpm,thr,slip,spd,wet,active,vol=1,dop=1){if(!this.ctx)return;const t=this.ctx.currentTime,fr=rpm/20*dop;this.o3.frequency.setTargetAtTime(fr*1.503,t,.02);this.o1.frequency.setTargetAtTime(fr,t,.02);this.o2.frequency.setTargetAtTime(fr*.5,t,.02);
  this.f.frequency.setTargetAtTime(500+thr*1600+rpm*.06,t,.05);this.eg.gain.setTargetAtTime(active?(.035+thr*.06)*vol:0,t,.06);this.rain.gain.setTargetAtTime(wet*.16,t,.3);
  this.skid.gain.setTargetAtTime(active?clamp((slip-1.5)/6,0,1)*.1:0,t,.05);this.wind.gain.setTargetAtTime(active?clamp(spd/90,0,1)*.07:0,t,.1)},
 beep(f,d){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g);g.connect(this.m);o.start();o.stop(c.currentTime+d)},
 thud(v){if(!this.ctx||this.rp)return;const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.buf;f.type='lowpass';f.frequency.value=300;g.gain.setValueAtTime(clamp(v/20,.1,.6),c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.4);s.connect(f);f.connect(g);g.connect(this.m);s.start();s.stop(c.currentTime+.45)},
 duck(on){if(this.ctx&&this.m)this.m.gain.setTargetAtTime(this.on?(on?.2:.5):0,this.ctx.currentTime,.15)},
 set(v){this.on=v;if(this.m)this.m.gain.value=v?.5:0;if(!v)try{speechSynthesis.cancel()}catch(e){}DB.opt.mute=!v;save()}};

/* ---------------- game state ---------------- */
let sel={mode:'daily',circuit:CIRCUITS[0].id,weather:CIRCUITS[0].weather,tire:'S',liv:0,bots:20,laps:3,tod:'day',sens:'med',diff:'pro',dmg:'full',pen:'on',flags:'on',start:10,champ:false};
let state='menu',T=null,env=null,car=null,run=null,raceT=0,lightsT=0,lit=0,holdT=0,camMode=0,ghostsOn=true,camYaw=0,orbit=0,shake=0,msgT=0;
let carMdl=null,ghostPB=null,ghostRef=null,pbRec=null,refRec=null,deltaT=0;
const K={},circ=()=>CIRCUITS.find(c=>c.id===sel.circuit);
const keyOf=()=>sel.circuit+'|'+sel.weather;

function setupCar(){
  if(carMdl){scene.remove(carMdl.g);disposeTree(carMdl.g)}
  carMdl=makeCar(LIVERIES[sel.liv],0,TBY[sel.tire].col);scene.add(carMdl.g);
  if(!ghostPB){ghostPB=makeCar(LIVERIES[0],0x6ec6ff);ghostRef=makeCar(LIVERIES[0],0xffc94a);scene.add(ghostPB.g,ghostRef.g)}
}
function loadSelection(rebuild){
  const c=prepCircuit(circ());
  if(rebuild||curCirc!==c)buildWorld(c);
  T=c.T;env=WEATHER[sel.weather];applyWeather(sel.weather);
  setupCar();car=poleCar();run=newRun();placeVisual();
  drawMap();renderMenu();
}
// the lone car waits in the pole position box, like the first car of a race grid
function poleCar(){const c=newCar(T,TBY[sel.tire]),i=((T.N-Math.round(6/T.ds))%T.N+T.N)%T.N;Object.assign(c,{x:T.X[i]-T.nx[i]*3.2,z:T.Z[i]-T.nz[i]*3.2,h:Math.atan2(T.tx[i],T.tz[i]),idx:i});locate(c,T);return c}
function placeVisual(){carMdl.g.position.set(car.x,0,car.z);carMdl.g.rotation.set(0,car.h,0);ghostPB.g.visible=ghostRef.g.visible=false}

/* ---------------- menu ---------------- */
const WXICON={sun:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="7" fill="#ffc83a"/><g stroke="#ffc83a" stroke-width="2.5" stroke-linecap="round"><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8"/></g></svg>',
 cloud:'<svg viewBox="0 0 32 32"><path d="M9 24h15a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0 0 10z" fill="#c8ced6"/></svg>',
 light:'<svg viewBox="0 0 32 32"><path d="M9 19h15a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0 0 10z" fill="#a9b2bc"/><path d="M12 23l-1.5 4M19 23l-1.5 4" stroke="#5fb4ff" stroke-width="2.5" stroke-linecap="round"/></svg>',
 heavy:'<svg viewBox="0 0 32 32"><path d="M9 17h15a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0 0 10z" fill="#7d8792"/><path d="M10 21l-2 5M15 21l-2 5M20 21l-2 5M25 21l-2 5" stroke="#3d9bff" stroke-width="2.5" stroke-linecap="round"/></svg>',
 mixed:'<svg viewBox="0 0 32 32"><circle cx="11" cy="11" r="6" fill="#ffc83a"/><path d="M11 24h13a5 5 0 0 0 0-10 7 7 0 0 0-13 2 4 4 0 0 0 0 8z" fill="#b6bec7"/><path d="M15 27l-1 3M21 27l-1 3" stroke="#3d9bff" stroke-width="2.5" stroke-linecap="round"/></svg>'};
const ringSvg=(col,l)=>`<svg viewBox="0 0 38 38" width="38" height="38"><circle cx="19" cy="19" r="16" fill="#15161c" stroke="#2d2f36" stroke-width="4"/><circle cx="19" cy="19" r="11" fill="none" stroke="${col}" stroke-width="4"/><text x="19" y="24" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="Titillium Web,sans-serif">${l}</text></svg>`;
const thumb=(c,cls='thumb')=>{if(!c.th){const P=rawPts(c.src||c),n=P.length,X=P.map(p=>p[0]),Z=P.map(p=>p[1]),p=pathOf({N:n,X,Z,all:1},100,8),q=p.f(X[0],Z[0]);c.th=`<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><path d="${p.d}"/><circle cx="${q[0]}" cy="${q[1]}" r="6"/></svg>`}return c.th};
function bestFor(cid,wid){return DB.bests[cid+'|'+wid]}
function bestAny(cid){let b=null;for(const w of WIDS){const r=bestFor(cid,w);if(r&&(!b||r.t<b.t))b=r}return b}
function countdown(){const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=Math.floor((m-n)/1000);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')}
// two folders of circuits; the search box looks through everything from the top level, or just the folder you are in
let fold=0,tq='';
const FOLD={1:['F1'],2:['Famous circuits']},plain=t=>t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'');
const inFold=k=>GP.filter(c=>!k||(c.f||1)===k),trackRow=(c,wm)=>{const b=wm?null:bestAny(c.id);return `<button data-c="${c.id}" aria-pressed="${c.id===sel.circuit}">${thumb(c)}<span class="t"><b>${c.name} <i>${c.ct}</i></b><small>${c.daily?'Today · ':''}${(c.len/1000).toFixed(2)} km · ${c.note}</small></span><span class="best">${b?fmt(b.t):''}</span></button>`};
function drawTracks(){const wm=sel.mode!=='circuits'&&sel.mode!=='daily';if(!$('#tq')){$('#trackSec').innerHTML='<label class="srch" for="tq"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><input id="tq" type="search" autocomplete="off" spellcheck="false"></label><div class="list" id="tkl"></div>';$('#tq').value=tq;$('#tq').addEventListener('input',e=>{tq=e.target.value;drawTracks()})}
  $('#tq').placeholder=fold?`Search ${FOLD[fold][0]}`:'Search all circuits';$('#tq').setAttribute('aria-label',$('#tq').placeholder);
  const w=plain(tq).split(' ').filter(Boolean),hit=k=>inFold(k).filter(c=>{const h=plain(`${c.name} ${c.ct} ${c.al}`);return w.every(q=>h.includes(q))}),fi='<svg class="fi" viewBox="0 0 54 40" aria-hidden="true"><path d="M3 8a4 4 0 0 1 4-4h13l5 6h22a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#e7b53c"/><path d="M3 16h48v17a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#ffd36b"/></svg>',more='<span class="best">›</span>';let h='';
  if(fold)h+=`<button data-fd="0" class="bk"><span class="best">‹</span><span class="t"><b>All folders</b><small>${FOLD[fold][0]}</small></span></button>`;
  if(w.length){const L=hit(fold),o=fold?hit(0).length-L.length:0;h+=L.map(c=>trackRow(c,wm)).join('')||`<p class="keys">No circuit matches “${tq.replace(/[<>&"]/g,'')}”${fold?' in this folder':''}. Try a country or the real name.</p>`;if(o>0)h+=`<button data-fd="0" data-q="1"><span class="t"><b>${o} more in other folders</b><small>Search everything instead</small></span>${more}</button>`}
  else if(fold)h+=inFold(fold).map(c=>trackRow(c,wm)).join('');
  else{h+=trackRow(circ(),wm)+[1,2].map(k=>`<button data-fd="${k}">${fi}<span class="t"><b>${FOLD[k][0]}</b><small>${inFold(k).length} circuits</small></span>${more}</button>`).join('');if(wm&&!circ().daily)h+=trackRow(CIRCUITS[0],wm)}
  $('#tkl').innerHTML=h;$('#tkl').classList.toggle('scr',!!(fold||w.length)||$('#tkl').children.length>2)}
function renderMenu(){
  const em=sel.mode==='eng',rm=sel.mode==='race'||em,wm=sel.mode==='watch'||rm,ch=rm&&!em&&sel.champ;$('#tabRace').setAttribute('aria-pressed',rm&&!em);$('#tabEng').setAttribute('aria-pressed',em);
  $('#tabDaily').setAttribute('aria-pressed',sel.mode==='daily');$('#tabCirc').setAttribute('aria-pressed',sel.mode==='circuits');$('#tabWatch').setAttribute('aria-pressed',wm&&!rm);
  raceMenu(rm,ch);$('#keyN').innerHTML=keyHelp();$('.rules').hidden=sel.mode==='watch';$('#wxH').hidden=$('#wxSel').hidden=sel.mode==='daily';$('#h3t').hidden=$('#tgt').hidden=rm;$('#ttSec').hidden=wm&&!rm;$('#watchSec').hidden=!wm;if(!ch)$('#goT').textContent=wm?'Start race':'Start lap';
  const d=CIRCUITS[0];
  if(sel.mode==='daily'){const b=bestFor(d.id,d.weather);
    $('#trackSec').innerHTML=`<div class="card">${thumb(d)}<div class="t"><small>Daily circuit · ${new Date().toLocaleDateString(undefined,{month:'long',day:'numeric'})}</small><b>${d.name} <i>${d.ct}</i></b><small> ${(d.len/1000).toFixed(2)} km · ${WEATHER[d.weather].name}</small><small>New circuit in <span id="cd" class="num">${countdown()}</span></small></div><div class="best">${b?fmt(b.t):''}</div></div>`}
  else if(ch)$('#trackSec').innerHTML='<div class="list">'+trackRow(circ(),wm)+'</div>';
  else drawTracks();
  {const wl=wm?[...WIDS,'mixed']:WIDS;$('#wxSel').style.gridTemplateColumns=`repeat(${wl.length},minmax(0,1fr))`;$('#wxSel').innerHTML=wl.map(w=>`<button data-w="${w}" aria-pressed="${w===sel.weather}" ${(sel.mode==='daily'||ch)&&w!==sel.weather?'disabled':''}>${WXICON[w]}${WEATHER[w].dyn?'Mixed':WEATHER[w].name}<small>${WEATHER[w].dyn?'Rain risk':'Track '+WEATHER[w].trackT+'°C'}</small></button>`).join('')}
  $('#tySel').innerHTML=TIRES.map(t=>`<button data-t="${t.id}" style="--tc:${t.col}" aria-pressed="${t.id===sel.tire}">${ringSvg(t.col,t.id)}<span><b>${t.name}</b><small>${t.desc}</small></span><span class="rng">${t.opt-t.win}–${t.opt+t.win}°C</span></button>`).join('');
  {$('#livSel').innerHTML=LIVERIES.map((l,i)=>`<button data-l="${i}" aria-pressed="${i===sel.liv}" style="--a:${hex(l.a)};--b:${hex(l.b)}"><i></i><span><b>${l.n}</b></span></button>`).join('');}
  {const L=lapGuess(circ()),D=L*sel.laps,k=lifeK(D),gp=Math.max(1,Math.ceil(305000/circ().len));for(const [i,v] of [['#nCars',sel.bots],['#nLaps',sel.laps],['#nStart',startPos()]])if(document.activeElement!==$(i))$(i).value=v;
   $('#nStart').max=sel.bots;$('#stL').textContent=`Start from (1–${sel.bots})`;
   $('#lenN').textContent=`About ${D<90?Math.round(D)+' seconds':Math.round(D/60)+' min'} · Grand Prix distance is ${gp} ${gp===1?'lap':'laps'}`}
  const ref=getRef(circ(),sel.weather),b=bestFor(sel.circuit,sel.weather);
  $('#tgt').innerHTML=ref?medals(ref).map((m,i)=>`<div><span class="medal" style="background:${MEDC[i]}"></span>${MEDN[i]}<b>${fmt(m)}</b></div>`).join('')+`<div>Your best<b>${b?fmt(b.t):'—'}</b></div>`:'';
}
const lapGuess=c=>c.refs&&c.refs.cloud?c.refs.cloud.time:c.len/62;
// older saves stored the grid spot as a word
const startPos=()=>clamp(Math.round(+({front:1,mid:Math.ceil(sel.bots/2),back:sel.bots}[sel.start]??sel.start))||1,1,sel.bots);
const setNum=(k,v)=>{if(k==='start'){sel.start=clamp(Math.round(+v)||1,1,sel.bots);return}sel[k]=clamp(Math.round(+v)||(k==='bots'?20:5),k==='bots'?2:1,k==='bots'?26:100);if(k==='bots')sel.start=startPos()};
for(const [i,k] of [['#nCars','bots'],['#nLaps','laps'],['#nStart','start']]){$(i).addEventListener('input',e=>{if(e.target.value==='')return;setNum(k,e.target.value);DB.opt.sel=sel;save();renderMenu()});$(i).addEventListener('blur',e=>{setNum(k,e.target.value);e.target.value=k==='start'?startPos():sel[k];renderMenu()})}
const go=()=>sel.mode==='watch'||sel.mode==='race'||sel.mode==='eng'?startWatch():startRace();
$('#menu').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode){sel.mode=b.dataset.mode;if(sel.mode==='daily'){sel.circuit=CIRCUITS[0].id;sel.weather=CIRCUITS[0].weather;sel.tod=CIRCUITS[0].tod}else if(sel.mode==='circuits'&&CIRCUITS[0].id===sel.circuit)sel.circuit='monza';if(sel.mode!=='watch'&&sel.mode!=='race'&&sel.mode!=='eng'&&sel.weather==='mixed')sel.weather='cloud';champSel();loadSelection()}
  else if(b.dataset.tod){sel.tod=b.dataset.tod;applyWeather(sel.weather);renderMenu()}
  else if(b.dataset.diff){sel.diff=b.dataset.diff;renderMenu()}
  else if(b.dataset.ch){sel.champ=b.dataset.ch==='1';champSel();loadSelection()}
  else if(b.id==='newSeason'){DB.season=null;champSel();loadSelection()}
  else if(b.dataset.nd){const [k,d]=b.dataset.nd.split(',');setNum(k,(k==='start'?startPos():sel[k])+ +d);renderMenu()}
  else if(b.dataset.fd!=null){fold=+b.dataset.fd;if(b.dataset.q==null)tq='';drawTracks();const q=$('#tq');if(q)q.value=tq;return}
  else if(b.dataset.c){const o=circ();sel.circuit=b.dataset.c;const n=circ();if(n.tod)sel.tod=n.tod;else if(o.tod===sel.tod)sel.tod='day';loadSelection()}
  else if(b.dataset.dmg){sel.dmg=b.dataset.dmg;renderMenu()}
  else if(b.dataset.fl){sel.flags=b.dataset.fl;renderMenu()}
  else if(b.dataset.pn){sel.pen=b.dataset.pn;renderMenu()}
  else if(b.dataset.gfx){DB.opt.gfx=b.dataset.gfx;applyGfx();renderMenu()}
  else if(b.dataset.sens){sel.sens=b.dataset.sens;renderMenu()}
  else if(b.dataset.w){sel.weather=b.dataset.w;loadSelection()}
  else if(b.dataset.t){sel.tire=b.dataset.t;loadSelection()}
  else if(b.dataset.l){sel.liv=+b.dataset.l;loadSelection()}
  else if(b.id==='go')go();
  DB.opt.sel=sel;save();
});
setInterval(()=>{const e=$('#cd');if(e)e.textContent=countdown()},1000);

/* ---------------- race flow ---------------- */
function showMenu(){LK=WK=1;WQ=.1;if(paused)pauseGame(false);engClose();state='menu';closePit();$('#gridp').hidden=true;$('#prL').hidden=$('#prR').hidden=true;$('#msg').className='';document.body.classList.remove('racing');Comm.stop();WX.dyn=false;env=WEATHER[sel.weather];applyWeather(sel.weather);$('#whud').hidden=true;$('#wres').hidden=true;$('#lights').hidden=true;clearBots();W=null;if(carMdl)carMdl.g.visible=true;$('#menu').hidden=false;$('#hud').hidden=true;$('#res').hidden=true;$('#touch').hidden=true;car=newCar(T,TBY[sel.tire]);run=newRun();placeVisual();renderMenu()}
function startRace(){
  clearSkids();document.body.classList.remove('racing');
  Snd.init();if(Snd.ctx&&Snd.ctx.state==='suspended')Snd.ctx.resume();
  $('#menu').hidden=true;$('#res').hidden=true;$('#hud').hidden=false;$('#touch').hidden=!document.body.classList.contains('touch');
  car=poleCar();run=newRun();raceT=0;state='lights';lightsT=0;lit=0;holdT=.3+Math.random()*.9;camYaw=car.h;lastSec=[null,null,null];
  pbRec=bestFor(sel.circuit,sel.weather)||null;refRec=getRef(circ(),sel.weather);
  ['s1','s2','s3'].forEach((id,i)=>{const e=$('#'+id);e.className='sec';e.textContent='S'+(i+1)});
  $('#delta').hidden=true;$('#time').className='num';$('#lights').hidden=false;$('#lights').querySelectorAll('i').forEach(i=>i.className='');
  lightMats.forEach(m=>m.color.set(0x2a0a0e));
  $('#wx').innerHTML=WXICON[sel.weather]+`<div><b>${WEATHER[sel.weather].name}</b>Track ${env.trackT}°C · ${env.wet?env.wet>.6?'Wet':'Damp':'Dry'}</div>`;
  const tr=TBY[sel.tire];$('#tring').setAttribute('stroke',tr.col);$('#tlet').textContent=tr.id;$('#tname').textContent=tr.name;
}
function lightsTick(dt){
  if(state==='wlights'&&!W.me&&!W.red&&lit===0&&Comm.on&&(W.sp||1)<=2&&(Comm.busy||Comm.q.some(x=>x.key==='intro'))&&(W.lh=(W.lh||0)+dt)<(Snd.on?10:4))return;
  lightsT+=dt;
  const want=Math.min(5,Math.floor(lightsT/.5));
  while(lit<want){lightMats[lit].color.set(0xff1530);$('#lights').children[lit].className='on';lit++;Snd.beep(660,.12)}
  // creeping before the lights go out is a false start
  if(W&&W.me&&state==='wlights'&&penOn()&&!window.__auto&&!W.jump&&lit===5&&lightsT>2.72&&playerInput().thr>.3){W.jump=1;flash('Jump start! Wait for lights out',true)}
  if(W&&W.me&&state==='wlights'&&penOn()&&lit>=1&&lit<4&&!W.jw){W.jw=1;flash('Throttle only when the lights go out')}
  if(lit===5&&lightsT>2.5+holdT){state=state==='wlights'?'wrace':'race';if(state==='wrace'){W.goT=W.t;W.bots.forEach(logTire);if(!W.red&&twoRule())rc('Dry race: two different slick compounds must be used','noted');if(W.jump){W.jump=0;if(W.me)givePen(W.me,5,'jump start')}else if(!W.red&&penOn()&&Math.random()<.1){const b=pickL(W.bots.filter(b=>!b.me&&!b.eng));if(b){b.react=0;givePen(b,5,'jump start')}}if(W.red)W.fl.gT=W.t;Comm.say(W.red?'regreen':'go',{a:sur(standings()[0])},5)}lightMats.forEach(m=>m.color.set(0x2a0a0e));$('#lights').querySelectorAll('i').forEach(i=>i.className='');setTimeout(()=>{if(state!=='lights')$('#lights').hidden=true},700)}
}
const myCar=()=>W&&(W.me||W.eng);
function flash(t,bad){if(W&&!myCar())return;if(W&&W.eng){if(E&&/^(Final lap! Pick|No pit lane)/.test(t))engSay(t,3);return}const m=$('#msg');m.textContent=t;m.className='show'+(bad?' bad':'');msgT=2}
function secTime(splits,done,i){return i===0?splits[2]:i===1?splits[5]-splits[2]:done-splits[5]}
function secClass(t,i){const pb=pbRec&&pbRec.sec?pbRec.sec[i]:1e9,rf=refRec?secTime(refRec.splits,refRec.time,i):1e9;return t<Math.min(pb,rf)?'sec p':t<pb?'sec g':'sec y'}
function showSector(i,t){const e=$('#s'+(i+1));e.textContent=fmt(t);e.className=secClass(t,i)}
function finish(){
  state='done';const t=run.done,sec=[0,1,2].map(i=>secTime(run.splits,t,i));
  showSector(2,sec[2]);
  const key=keyOf(),pb=DB.bests[key],ref=refRec,isPB=!run.invalid&&(!pb||t<pb.t);
  if(isPB){DB.bests[key]={t,sec,tire:sel.tire,ghost:run.frames};save()}
  const md=run.invalid||!ref?-1:medalOf(t,ref);
  $('#rtitle').textContent=circ().name+' · '+WEATHER[sel.weather].name;
  $('#rtime').textContent=fmt(t);
  $('#rnote').innerHTML=run.invalid?'<span style="color:#ff7b8c">Lap invalidated: track limits</span>':(md>=0?`<span class="medal" style="background:${MEDC[md]}"></span>${MEDN[md]} medal · `:'')+(isPB?(pb?`New best, ${fmt(pb.t-t)} faster`:'First lap set'):`${fmt(t-pb.t)} off your best`);
  $('#rsec').innerHTML=sec.map((s,i)=>`<div class="${secClass(s,i)}">S${i+1} ${fmt(s)}</div>`).join('');
  $('#rinfo').textContent=`${TBY[sel.tire].name} tires.`+(ref?` Reference lap ${fmt(ref.time)} on ${TBY[ref.tire].name}s. Gold ${fmt(medals(ref)[0])}.`:'');
  $('#share').hidden=true;
  setTimeout(()=>{if(state==='done')$('#res').hidden=false},900);
}
function recover(){
  if(state!=='race')return;const i0=run.cp>0?Math.floor(T.cps[run.cp-1]/T.ds)%T.N:T.N-2;
  Object.assign(car,{x:T.X[i0],z:T.Z[i0],h:Math.atan2(T.tx[i0],T.tz[i0]),vx:0,vz:0,w:0,steer:0,idx:i0,aero:false,kick:0});car.px=car.x;car.pz=car.z;car.ph=car.h;locate(car,T);run.prevS=car.s;camYaw=car.h;flash('Recovered · clock still running')
}
$('#again').onclick=()=>startRace();$('#garage').onclick=()=>showMenu();$('#menubtn').onclick=()=>escKey();
$('#copy').onclick=async()=>{const c=circ(),ref=refRec,md=run.invalid||!ref?-1:medalOf(run.done,ref);
  const txt=`Pit Happens · ${c.name}${c.daily?' (daily '+DAY+')':''} · ${WEATHER[sel.weather].name} · ${TBY[sel.tire].name} · ${fmt(run.done)}${md>=0?' · '+MEDN[md]:''}${run.invalid?' (invalid)':''}`;
  try{await navigator.clipboard.writeText(txt);$('#copy').textContent='Copied'}catch(e){const s=$('#share');s.hidden=false;s.value=txt;s.select()}setTimeout(()=>$('#copy').textContent='Copy result',1500)};

/* ---------------- input ---------------- */
const KM={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'aero',KeyB:'back'};
let aeroTap=0;
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'){if(e.code==='Enter')e.target.blur();return}
  if(KM[e.code]){K[KM[e.code]]=true;if(state!=='menu')e.preventDefault();if(e.code==='Space'){aeroTap=.4;e.preventDefault()}}
  if(e.repeat)return;
  if(paused){if(e.code==='Escape')pauseGame(false);else if(e.code==='KeyF')restart();else if(e.code==='KeyM')$('#pSnd').click();return}
  if(state==='wgrid'&&W&&W.Q){qKey(e);return}
  if(state==='wgrid'){if(/^Digit[1-5]$/.test(e.code)){W.gt=TIRES[+e.code[5]-1].id;drawGrid()}else if(e.code==='Enter'){e.preventDefault();goGrid()}else if(e.code==='Escape')escKey();return}
  if(W&&W.me&&driving()){const me=W.me;
    if(e.code==='KeyC')camMode=(camMode+1)%4;else if(e.code==='KeyR'&&!me.ps&&state==='wrace'){recoverBot(me);W.snap=true;flash('Recovered')}
    else if(e.code==='KeyP')askPit();else if(/^Digit[1-5]$/.test(e.code)&&T.pit)boxFor(TIRES[+e.code[5]-1]);
    else if(e.code==='KeyF')startWatch();else if(e.code==='KeyM'){Snd.set(!Snd.on);flash(Snd.on?'Sound on':'Sound off')}else if(e.code==='Escape')escKey();
    return}
  if(W&&E&&engKey(e))return;
  if(W&&state[0]==='w'){const S=standings().filter(b=>!b.gone),i=S.indexOf(W.follow);
    if(e.code==='ArrowRight'||e.code==='KeyD'){W.follow=S[(i+1)%S.length];W.auto=false}
    else if(e.code==='ArrowLeft'||e.code==='KeyA'){W.follow=S[(i-1+S.length)%S.length];W.auto=false}
    else if(e.code==='KeyI'){DB.opt.noinfo=!DB.opt.noinfo;save();if(DB.opt.noinfo)Info.hide();else Info.next=1;flash(DB.opt.noinfo?'TV graphics off':'TV graphics on')}
    else if(e.code==='KeyV'){W.auto=!W.auto;if(W.auto)W.shot.t0=-99}
    else if(e.code==='KeyC'){W.cam=(Math.max(0,W.cam)+1)%4;W.auto=false}
    else if(e.code==='KeyF'||(e.code==='Enter'&&state==='wdone'))againRace();
    else if(e.code==='KeyM')Snd.set(!Snd.on);
    else if(e.code==='Escape')escKey();
    updWctl();return}
  if(e.code==='Enter'&&state==='menu'){go();e.preventDefault()}
  else if((e.code==='KeyF'||e.code==='Backspace')&&state!=='menu'){startRace();e.preventDefault()}
  else if(e.code==='KeyR')recover();
  else if(e.code==='KeyC')camMode=(camMode+1)%4;
  else if(e.code==='KeyG'){ghostsOn=!ghostsOn;if(state!=='menu')flash(ghostsOn?'Ghosts on':'Ghosts off')}
  else if(e.code==='KeyM'){Snd.set(!Snd.on);if(state!=='menu')flash(Snd.on?'Sound on':'Sound off')}
  else if(e.code==='Escape'&&state!=='menu')escKey();
});
addEventListener('keyup',e=>{if(KM[e.code])K[KM[e.code]]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false});
const TK={};
const tmap={tL:'left',tR:'right',tB:'down',tG:'up',tA:'aero'};
for(const id in tmap){const el=document.getElementById(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);TK[tmap[id]]=true;el.classList.add('on');if(id==='tA')aeroTap=.4});
  const up=()=>{TK[tmap[id]]=false;el.classList.remove('on')};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up)}
$('#tX').addEventListener('pointerdown',e=>{e.preventDefault();W&&W.me?(!W.me.ps&&state==='wrace'&&(recoverBot(W.me),W.snap=true)):state==='done'?startRace():recover()});
addEventListener('touchstart',()=>{if(!document.body.classList.contains('touch')){document.body.classList.add('touch');if(state!=='menu')$('#touch').hidden=false}},{passive:true});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
let padPrev=[];
function pad(){const gp=navigator.getGamepads?[...navigator.getGamepads()].find(Boolean):null;if(!gp)return null;
  const b=i=>gp.buttons[i]?gp.buttons[i].value||(gp.buttons[i].pressed?1:0):0,pr=i=>b(i)>.5&&!padPrev[i];
  if(paused){if(pr(9)||pr(0))pauseGame(false);return null}if(pr(9)){state==='menu'?go():escKey()}if(pr(3)&&state!=='menu'){if(W)askPit();else startRace()}if(pr(1)){if(W&&W.me&&!W.me.ps&&state==='wrace'){recoverBot(W.me);W.snap=true}else recover()}if(pr(2))camMode=(camMode+1)%4;if(pr(0))aeroTap=.4;if(pr(0)&&state==='menu')go();else if(pr(0)&&state==='wgrid')goGrid();
  padPrev=gp.buttons.map(x=>x.pressed);
  const ax=gp.axes[0]||0;return {steer:Math.abs(ax)<.08?0:ax,thr:Math.max(b(7),gp.buttons[12]&&gp.buttons[12].pressed?1:0),brk:Math.max(b(6),gp.buttons[13]&&gp.buttons[13].pressed?1:0)}}
let padIn=null;
function playerInput(){
  let steer=((K.right||TK.right)?1:0)-((K.left||TK.left)?1:0),thr=(K.up||TK.up)?1:0,brk=(K.down||TK.down)?1:0;
  if(padIn){if(padIn.steer)steer=padIn.steer;thr=Math.max(thr,padIn.thr);brk=Math.max(brk,padIn.brk)}
  return {steer,thr,brk,aero:K.aero||TK.aero||aeroTap>0};
}
// A held key winds the wheel on gradually and never past what the tires can turn at that speed; a tap is a small correction
const SENS={low:[3,.95,'Gentle'],med:[5,1.05,'Normal'],high:[8,1.3,'Quick']};
function driveInput(c){
  const r=playerInput(),q=SENS[sel.sens]||SENS.med,pi=c.pi||(c.pi={s:0,t:0,b:0}),v=Math.max(c.v,1),pad=padIn&&padIn.steer,to=(a,b,m)=>a+clamp(b-a,-m,m);
  const need=Math.atan((c.mu||1)*MU0*G*(1+DF*v*v)*(c.surf===3?.5:c.surf===2?.6:1)*WB/(v*v)),lim=Math.min(1,q[1]*need/lockAt(v));
  const rate=r.steer===0||r.steer*pi.s<0?Math.max(5,q[0]*1.8):q[0]*(.7+.3*Math.min(1,Math.abs(pi.s)*2.5));
  pi.s=to(pi.s,r.steer,(pad?9:rate)*PDT);pi.t=to(pi.t,r.thr,(r.thr>pi.t?6:14)*PDT);pi.b=to(pi.b,r.brk,(r.brk>pi.b?5.5:14)*PDT);
  return {steer:pi.s*lim,thr:pi.t,brk:pi.b,aero:r.aero};
}

/* ---------------- HUD ---------------- */
const revEl=$('#rev');revEl.innerHTML='<i></i>'.repeat(15);const revI=[...revEl.children];
const GEARS=[0,20,29,38,47,56,65,75,200];
function gearRpm(v){let g=1;while(g<8&&v>GEARS[g])g++;const lo=GEARS[g-1],hi=g===8?96:GEARS[g];return [g,clamp(.42+.58*(v-lo)/(hi-lo),.42,1)]}
let mapDot=null,mapG1=null,mapG2=null,mapF=null;
function drawMap(){const p=pathOf(T,150,10);mapF=p.f;let z='';for(let i=0;i<T.N;i++)if(T.aero[i]){const q=p.f(T.X[i],T.Z[i]);z+=(z&&T.aero[(i-1+T.N)%T.N]?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}
  $('#map').setAttribute('viewBox','0 0 150 150');
  $('#map').innerHTML=`<path d="${p.d}"/><path class="z" d="${z}"/><rect x="${p.f(T.X[0],T.Z[0])[0]-4}" y="${p.f(T.X[0],T.Z[0])[1]-4}" width="8" height="8" fill="#fff"/><circle id="mg2" r="4" fill="#ffc94a"/><circle id="mg1" r="4" fill="#6ec6ff"/><circle id="md" r="5.5" fill="#ff1e3c" stroke="#fff" stroke-width="1.5"/>`;
  mapDot=$('#md');mapG1=$('#mg1');mapG2=$('#mg2')}
function ghostAt(rec,t){const f=rec.frames||rec.ghost;if(!f)return null;const n=f.length/4,x=t*20,i=Math.floor(x);if(i>=n-1){const k=(n-1)*4;return [f[k],f[k+1],f[k+2],f[k+3]]}const a=i*4,b=a+4,u=x-i;let dh=f[b+2]-f[a+2];while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;return [lerp(f[a],f[b],u),lerp(f[a+1],f[b+1],u),f[a+2]+dh*u,lerp(f[a+3],f[b+3],u)]}
function timeAtDist(rec,d){const f=rec.frames||rec.ghost;if(!f)return null;const n=f.length/4;let lo=0,hi=n-1;if(d<=f[3])return 0;if(d>=f[(n-1)*4+3])return null;while(hi-lo>1){const m=(lo+hi)>>1;if(f[m*4+3]<d)lo=m;else hi=m}const a=f[lo*4+3],b=f[hi*4+3];return (lo+(b>a?(d-a)/(b-a):0))/20}
let hudLast={};
// writing the same value to the page still costs a restyle, so these only write when something changed
const setA=(e,k,v)=>{if(e['_'+k]!==v){e['_'+k]=v;e.setAttribute(k,v)}},dotAt=(e,[x,y])=>{setA(e,'cx',x.toFixed(1));setA(e,'cy',y.toFixed(1))},hide=(s,v)=>{const e=$(s);if(e.hidden!==v)e.hidden=v};
function setTxt(id,v){if(hudLast[id]!==v){hudLast[id]=v;document.getElementById(id).textContent=v}}
function updHUD(dt){
  setTxt('time',fmt(state==='lights'?0:state==='done'?run.done:raceT));
  if(run.invalid&&state==='race')$('#time').className='num inv';
  const v=car.v,[g,rpm]=gearRpm(v),kph=Math.round(v*3.6);
  const k=$('#kph');if(hudLast.kph!==kph){hudLast.kph=kph;k.firstChild.nodeValue=kph}
  setTxt('gear',state==='lights'?'N':car.vF<-.5?'R':String(g));
  const r=state==='lights'?(car.thr?.95:.3):rpm,on=Math.round((r-.42)/.58*15);
  revI.forEach((e,i)=>{const c=i<on?(i<5?'#1fd26a':i<10?'#ff1e3c':'#6a4dff'):'#24342b';if(e._c!==c)e.style.background=e._c=c});
  const tr=car.tire,lo=tr.opt-tr.win,hi=tr.opt+tr.win,TT=Math.round(car.T);
  setTxt('ttemp',TT+'°C');setTxt('tstate',(TT<lo?'Cold':TT>hi?'Overheating':'In window')+(W?` · ${Math.round((car.wear||0)*100)}% worn`:''));
  const col=TT<lo?'#5fb4ff':TT>hi?'#ff8a4a':'#1fd26a',grip=Math.round(clamp(car.mu,0,1)*100)+'%';
  if(hudLast.col!==col)$('#ttemp').style.color=hudLast.col=col;if(hudLast.grip!==grip)$('#tgrip').style.width=hudLast.grip=grip;
  const zone=T.aero[car.idx]&&env.wet<.6,ae=$('#aero'),cls=car.aero?'on':zone?'rdy':'';
  if(ae.className!==cls){ae.className=cls;ae.textContent=car.aero?'Aero open':zone?TCH()?'Aero ready':'Aero ready · Space':env.wet>=.6?'Aero disabled · wet':'Aero'}
  if(mapF){dotAt(mapDot,mapF(car.x,car.z));
    for(const [el,rec] of [[mapG1,pbRec],[mapG2,refRec]]){const gh=rec&&ghostsOn&&state!=='lights'?ghostAt(rec,raceT):null;if(gh)dotAt(el,mapF(gh[0],gh[1]));const d=gh?'':'none';if(el.style.display!==d)el.style.display=d}}
  deltaT-=dt;
  if(state==='race'&&deltaT<=0){deltaT=.1;const rec=pbRec||refRec,d=ud(run,car,T),tb=rec&&d>5?timeAtDist(rec,d):null,de=$('#delta');
    if(tb!=null){const x=raceT-tb;de.hidden=false;de.textContent=(x>=0?'+':'−')+Math.abs(x).toFixed(2)+(pbRec?'':' ref');de.style.color=x>=0?'#ff6b7d':'#29e07a'}else de.hidden=true}
  if(msgT>0){msgT-=dt;if(msgT<=0)$('#msg').className=''}
}


/* ---------------- watch mode: bot race ---------------- */
const DRV='Max Throttle,Gus Guzzler,Rhoda Raige,Otto Pilot,Miles Ahead,Axel Grind,Dot Tedline,Piston Broke,Justin Thyme,Manuel Geerbox,Rex Carrs,Lance Boyle,Phil Tanker,Skip Barrier,Drew Brakes,Wanda Offline,Ty Erwear,Ricky Slicks,Paige Turner,Sandy Trapp,Chase Dacar,Hugh Jengine,Eileen Intuit,Kurt Chicane,Victor Lapp,Anita Break,Dusty Rhodes,Bea Hindyou,Paul Sitter,Rainer Shine,Ferris Wheel,Neil Downforce,Carrie Speed'.split(',');

const CAMN=['TV camera','Chase','Onboard','Helicopter'],TYPES=['tv','chase','onboard','heli'];
let W=null,botMdls=[];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function clearBots(){clearDebris();if(scMdl)scMdl.g.visible=false;$('#fedge').className='';panelMats.forEach(p=>p.color.set(0x1fd26a));$('#rc').innerHTML='';hudLast.dm=null;botMdls.forEach(m=>{scene.remove(m.g);disposeTree(m.g)});botMdls=[]}
/* ---- race the grid yourself: single race or championship ---- */
const DIFF={easy:['Rookie',.76],pro:['Pro',.86],ace:['Legend',.94]},PTS=[25,18,15,12,10,8,6,4,2,1];
const cleanName=v=>(v||'').replace(/[^\p{L}\p{N} .-]/gu,'').trim().slice(0,14)||'Rookie';
const driving=()=>!!(W&&W.me&&W.me.fin==null&&!W.me.dnf);
const rounds=()=>DB.season&&DB.season.wx?DB.season.wx.length:CAL.length;
function newSeason(){DB.season={v:3,round:0,pts:{},trk:[...CAL],wx:CAL.map(()=>pickL(['sun','cloud','mixed','mixed','light','sun'])),drv:shuffle(DRV).slice(0,25).map((n,i)=>({name:n,team:i+1,sk:Math.random()*.045}))};save()}
function champSel(){if(sel.mode!=='race'||!sel.champ)return;if(!DB.season||!Array.isArray(DB.season.drv))newSeason();const r=Math.min(DB.season.round,rounds()-1);sel.circuit=DB.season.trk[r]||'monza';sel.weather=DB.season.wx[r];while(DB.season.drv.length<25){const n=DRV.find(d=>!DB.season.drv.some(q=>q.name===d));if(!n)break;DB.season.drv.push({name:n,team:0,sk:Math.random()*.045})}}
function seasonRows(){const s=DB.season;return [{k:'me',n:cleanName(DB.opt.name),p:s.pts.me||0},...s.drv.slice(0,sel.bots-1).map(d=>({k:d.name,n:d.name,p:s.pts[d.name]||0}))].sort((a,b)=>b.p-a.p)}
function seasonHTML(){if(!W.champ)return '';const pn=`<p>${W.ban?'You reached 12 penalty points and missed the next round.':`Penalty points: ${DB.season.pp||0} of 12.`}</p>`, over=DB.season.round>=rounds(),R=seasonRows();return `<h3 style="margin:14px 0 4px">${over?R[0].n+' is champion':'Championship after round '+DB.season.round+' of '+rounds()}</h3><table><tbody>`+R.map((r,i)=>`<tr${r.k==='me'?' class="you"':''}><td>${i+1}</td><td>${r.n}</td><td class="num">${r.p} pts</td></tr>`).join('')+'</tbody></table>'+pn}
function award(S){if(!W.champ||W.awarded)return;W.awarded=true;const s=DB.season;S.forEach((b,i)=>{if(!b.dnf&&PTS[i])s.pts[b.key]=(s.pts[b.key]||0)+PTS[i]});s.round++;
  // twelve penalty points mean a one-race ban
  s.pp=(s.pp||0)+(W.me.pp||0);W.ban=false;if(s.pp>=12&&s.round<rounds()){s.pp-=12;W.ban=true;s.drv.slice(0,sel.bots-1).map(d=>[d,d.sk*20+Math.random()]).sort((a,b)=>b[1]-a[1]).forEach(([d],i)=>{if(PTS[i])s.pts[d.name]=(s.pts[d.name]||0)+PTS[i]});s.round++}save()}
/* ---------------- qualifying: before every championship round, three knockout sessions set the grid ---------------- */
// all cars circulate at once, spread around the lap and unable to touch each other, so everybody gets clear laps
const qNeed=()=>{const s=DB.season,q=s&&s.q;return !(q&&q.round===s.round&&q.order.length===sel.bots&&q.order.every(k=>k==='me'||s.drv.some(d=>d.name===k)))};
const qKeep=n=>{const a=Math.min(10,Math.ceil(n/2));return [Math.round((n+a)/2),a]};
const qSort=L=>L.slice().sort((a,b)=>(a.best||1e9)-(b.best||1e9)||a.grid-b.grid),qFmt=t=>t?fmt(t):'No time';
function qBestTire(){const w=WX.wet;return TIRES.reduce((a,t)=>paceOf(t,w)<paceOf(a,w)?t:a,TIRES[0])}
function qInit(){const n=W.bots.length;W.Q={k:n>=12?1:n>=6?2:3,alive:W.bots.slice(),out:[],ph:'pre',t0:0,end:0};W.laps=999;LK=1.6;WQ=.1;W.follow=W.me;for(const b of W.bots){b.ghost=1e9;b.react=0;b.lock=0;b.best=null}
  W.gt=qBestTire().id;$('#lights').hidden=true;state='wgrid';qPlaceAll();qPanel();$('#gridp').hidden=false;updTower();updCap()}
function qPlace(b,d){const N=T.N,L=T.L,i=((N-Math.round(d/T.ds))%N+N)%N,c=newCar(T,b.tire),off=T.lo[i];let v=52;for(let j=0;j<60;j++){const k=Math.abs(T.lk[(i+j)%N]),vc=Math.sqrt(14/Math.max(1e-5,k));v=Math.min(v,Math.sqrt(vc*vc+2*14*j*T.ds))}
  const h=Math.atan2(T.tx[i],T.tz[i]);Object.assign(c,{x:T.X[i]+T.nx[i]*off,z:T.Z[i]+T.nz[i]*off,h,idx:i,kick:0,vx:Math.sin(h)*v,vz:Math.cos(h)*v,v,vF:v});c.T=b.tire.opt-3;locate(c,T);
  b.c=c;b.prevS=c.s;b.prog=b.fitP=c.s-L;b.lapsDone=-1;b.ql=-1;b.noLap=0;b.dl=b.dlT=0;b.stuck=0;b.ps=0;b.wantPit=null;b.err=null;b.fin=null;b.dnf=false;b.gone=false;b.qd=0;b.br=null;b.mk=-1e9;b.qk=1+(Math.random()-.5)*.012;
  refreshModel(b);repair(b);b.dents=[];b.scuffs=[];b.dmg=0;refreshModel(b);dmgFx(b);b.m.g.visible=true;
  if(b.me){car=c;W.snap=true;$('#tring').setAttribute('stroke',b.tire.col);$('#tlet').textContent=b.tire.id;$('#tname').textContent=b.tire.name}}
function qPlaceAll(){const A=W.Q.alive,m=A.length,run=Math.min(460,T.L*.12),O=shuffle(A.filter(b=>!b.me)),bt=qBestTire();O.forEach((b,i)=>{b.tire=bt;b.best=null;b.lapL=[];qPlace(b,run+(i+1)*(T.L-run-40)/m)});const me=W.me;if(A.includes(me)){me.tire=TBY[W.gt];me.best=null;me.lapL=[];qPlace(me,run)}W.fastest=null}
function qGo(){const Q=W.Q,me=W.me;if(Q.ph==='pre'){Q.t0=W.t;Q.end=W.t+W.L0*2.3+10;me.tire=TBY[W.gt];qPlace(me,Math.min(460,T.L*.12));Comm.say('qstart',{q:'Q'+Q.k,track:circ().name},3)}else{me.tire=TBY[W.gt];qPlace(me,Math.min(460,T.L*.12))}
  Q.ph='run';W.goT=W.t-999;W.calmT=0;W.ff=false;W.doneT=null;W.follow=me;$('#gridp').hidden=true;state='wrace';flash(`Q${Q.k}: build up, then the lap starts at the line`);updTower();updCap()}
// back to the garage: fresh tires and another run, or call it a day
function qGarage(){const Q=W&&W.Q;if(!Q||Q.ph!=='run'||W.me.qd||state!=='wrace')return;Q.ph='gar';state='wgrid';qPanel();$('#gridp').hidden=false}
function qRest(){const Q=W.Q;W.me.qd=1;W.me.fin=W.t;Q.ph='run';W.me.gone=true;W.me.m.g.visible=false;W.follow=Q.alive.find(b=>!b.gone&&!b.me)||W.me;W.auto=true;W.snap=true;W.story=null;$('#gridp').hidden=true;state='wrace';W.ff=true}
function qTick(){const Q=W.Q;if(!Q||Q.ph!=='run')return;let live=0;
  for(const b of Q.alive){if(b.qd)continue;b.ghost=1e9;const c=b.c;if(b.lapsDone>=0&&!b.noLap&&Math.abs(c.off)>HW+1.05){b.noLap=1;if(b.me&&!window.__auto)flash('Track limits. This lap will not count',true)}
    if(b.lapsDone!==b.ql){const first=b.ql<0;b.ql=b.lapsDone;b.qk=1+(Math.random()-.5)*.012;const L=b.lapL&&b.lapL[b.lapL.length-1],ok=!first&&L&&W.t-L.at<.1;
      if(ok&&L.t<=b.best+1e-6){const p=qSort(Q.alive).indexOf(b)+1;if(b.me)flash(`${fmt(L.t)} · P${p}`);if(p===1&&!W.ff)Comm.say('qfast',{a:sur(b),t:fmt(L.t)},3);updTower()}else if(b.me&&!first)flash(ok?`${fmt(L.t)}, no improvement`:'Lap deleted',!ok);
      if(b.me&&first)flash('Flying lap');
      if(!first&&(W.t>Q.end||!b.me&&b.lapsDone>=2))b.qd=1}
    if(b.dnf||W.t>Q.end&&b.lapsDone<0||W.t>Q.end+W.L0*1.5)b.qd=1;
    if(b.qd){if(b.me){b.fin=W.t;W.ff=true}if(!b.me||b.dnf){b.gone=true;b.m.g.visible=false}}else live++}
  if(W.t>Q.end&&!Q.fl){Q.fl=1;if(!W.me.qd&&Q.alive.includes(W.me))flash('Checkered flag. Finish this lap')}
  if(!live)qEnd()}
function qEnd(){const Q=W.Q,n=W.bots.length,S=qSort(Q.alive),cut=Q.k===3?S.length:qKeep(n)[Q.k-1];Q.res=S;Q.cut=cut;Q.fl=0;const out=S.slice(cut);Q.times=Q.times||{};for(const b of S)Q.times[b.key]=b.best;
  Q.last=Q.k;if(Q.k<3){Q.out=[...out,...Q.out];Q.alive=S.slice(0,cut);Q.k++}else{Q.out=[...S,...Q.out];Q.alive=[]}
  if(Q.k<=3&&Q.alive.length&&!Q.alive.includes(W.me))qSimRest();if(!Q.alive.length)qSave();
  W.ff=false;Q.ph='res';state='wgrid';qPanel();$('#gridp').hidden=false}
// sessions without the player are worked out from each driver's pace, so nobody has to sit through them
function qSimRest(){const Q=W.Q,ref=getRef(circ(),env.wet>.5?'heavy':env.wet>.2?'light':'cloud'),t0=ref?ref.time:W.L0,n=W.bots.length;Q.times=Q.times||{};
  while(Q.alive.length){for(const b of Q.alive){const sk=b.me?b.skill+.018:b.skill;const pv=Q.times[b.key];b.best=(pv||t0*(1+(1-sk)*.5))*(1-(pv?.0012:0))+(Math.random()+Math.random()-1)*.3;b.tire=qBestTire();Q.times[b.key]=b.best}
    const S=qSort(Q.alive),cut=Q.k===3?0:qKeep(n)[Q.k-1];if(Q.k===3){Q.out=[...S,...Q.out];Q.alive=[]}else{Q.out=[...S.slice(cut),...Q.out];Q.alive=S.slice(0,cut);Q.k++}}}
function qSave(){const Q=W.Q;DB.season.q={round:DB.season.round,order:Q.out.map(b=>b.key)};save()}
function qSkip(){W.Q.ph='res';W.Q.last=0;qSimRest();qSave();state='wgrid';qPanel();$('#gridp').hidden=false}
const qRow=(b,i,first,cls='')=>`<tr class="${b.me?'you':''} ${cls}"><td>${i}</td><td><i class="bar" style="background:${hex(b.liv.a)}"></i>${b.name}</td><td class="num">${qFmt(b.best||(W.Q.times||{})[b.key])}</td><td class="num">${first&&b.best&&b!==first?'+'+(b.best-first.best).toFixed(3):''}</td></tr>`;
function qPanel(){const Q=W.Q,n=W.bots.length,m=Q.alive.length,cut=Q.k<3?qKeep(n)[Q.k-1]:0,left=Math.max(0,Q.end-W.t),bx=$('#gridp .box'),tb=`<div class="pb">${tireBtns(W.gt,qBestTire().id)}</div>`;let h='';
  if(Q.ph==='pre')h=`<h2>Qualifying, Q${Q.k}</h2><p>${circ().name} · round ${DB.season.round+1} of ${rounds()} · the track is ${trackWord().toLowerCase()}</p><p class="big">${Q.k<3?`${m} cars. The slowest ${m-cut} are out and start at the back.`:`${m} cars fight for pole position.`}</p><p>You join just before the line at speed, then every lap counts until the flag. Run wide and the lap is deleted. ${document.body.classList.contains('touch')?'Tap PIT':'Press P'} for the garage and fresh tires.</p>${tb}<button id="qGo">Start Q${Q.k} <span>Enter</span></button>${Q.k===1||!Q.last?'<button id="qSkip" class="alt">Skip qualifying</button><p>Skipping gives you a time that fits your rivals’ level.</p>':''}`;
  else if(Q.ph==='gar'){const S=qSort(Q.alive),i=S.indexOf(W.me);h=`<h2>Garage</h2><p class="big">You are P${i+1}${W.me.best?` with ${fmt(W.me.best)}`:' with no time yet'}${Q.k<3?i<cut?', safe for now':', in the drop zone':''}.</p><p>${left>12?`${clock(left)} left to start a lap.`:'Too late for another run.'}</p>${left>12?tb+'<button id="qGo">Go again <span>Enter</span></button>':''}<button id="qRest" class="alt">Finish my session</button>`}
  else{const over=!Q.alive.length,S=over?Q.out:Q.res,me=over?Q.out.indexOf(W.me)+1:S.indexOf(W.me)+1;h=`<h2>${over?me===1?'Pole position!':`You start P${me}`:`Through to Q${Q.k}`}</h2><p>${over?`${circ().name} · starting grid`:`Q${Q.last} result · you were P${me}`}</p><div class="qt"><table><tbody>${S.map((b,i)=>(!over&&i===Q.cut?'<tr class="cut"><td colspan="4">Knocked out</td></tr>':'')+qRow(b,i+1,over?null:S[0])).join('')}</tbody></table></div><button id="qNext">${over?'To the race':`On to Q${Q.k}`} <span>Enter</span></button>`}
  bx.innerHTML=h;const y=bx.querySelector('.qt .you');if(y)y.scrollIntoView({block:'center'});if(Q.ph==='res')bx.scrollTop=0}
function qNext(){const Q=W.Q;if(!Q.alive.length){startWatch();return}Q.ph='pre';W.gt=qBestTire().id;for(const b of W.bots)if(!Q.alive.includes(b)){b.gone=true;b.m.g.visible=false}qPlaceAll();W.follow=W.me;W.doneT=null;qPanel();updTower()}
function qAct(id){if(id==='qGo')qGo();else if(id==='qSkip')qSkip();else if(id==='qRest')qRest();else if(id==='qNext')qNext()}
function qKey(e){if(/^Digit[1-5]$/.test(e.code)&&W.Q.ph!=='res'){W.gt=TIRES[+e.code[5]-1].id;qPanel()}else if(e.code==='Enter'){e.preventDefault();const b=$('#qGo')||$('#qNext')||$('#qRest');if(b)qAct(b.id)}else if(e.code==='Escape')escKey()}
// rows are [html before, text, html after]; when only the text differs just the text is replaced
function setRows(el,R){const P=el._r;el._r=R;if(!P||P.length!==R.length)el.innerHTML=R.map(r=>r.join('')).join('');
  else R.forEach((r,i)=>{const p=P[i];if(p[0]!==r[0]||p[2]!==r[2])el.children[i].outerHTML=r.join('');else if(p[1]!==r[1])el.children[i].querySelector('.num,.g').lastChild.data=r[1]})}
const towerHd=(l,t)=>[`<div class="hd"><span>${l}</span><span class="num">`,t,'</span></div>'],towerRow=(b,i,cls,fl,tag,txt)=>[`<button data-b="${W.bots.indexOf(b)}" class="${cls}"><span class="p">${i+1}</span><i class="bar" style="background:${hex(b.liv.a)}"></i><b>${b.code}</b><span class="g${fl?' fl':''}">${tag}`,(tag&&' ')+txt,`</span><span class="tl" style="border-color:${b.tire.col}">${b.tire.id}</span></button>`];
function qTower(){const Q=W.Q,S=[...qSort(Q.alive),...Q.out],n=W.bots.length,cut=Q.k<3?qKeep(n)[Q.k-1]:0,left=Q.ph==='pre'?W.L0*2.3+10:Math.max(0,Q.end-W.t),tw=$('#tower');tw.classList.toggle('many',S.length>12);const a=S[0]&&S[0].best;
  const R=[towerHd('Q'+Q.k,left>0?clock(left):'Flag'),...S.map((b,i)=>towerRow(b,i,(b.me?'f':'')+(i>=Q.alive.length?' out':''),i===0&&a,'',i>=Q.alive.length&&Q.alive.length?'Out':b.best?i&&Q.alive.length?'+'+(b.best-a).toFixed(3):fmt(b.best):'–'))];if(cut&&cut<S.length)R.splice(cut+1,0,['<div class="qcut">Drop zone</div>','','']);setRows(tw,R)}
function qCap(){if(!W.Q.alive.length||!W.Q.alive.includes(W.me)){$('#wcap').innerHTML='<span>Qualifying is over</span>';return}const Q=W.Q,b=W.me,S=qSort(Q.alive),i=S.indexOf(b),cut=Q.k<3?qKeep(W.bots.length)[Q.k-1]:0,sf=cut?S[cut-1]:S[0],tg=cut?i<cut&&S[cut]&&S[cut].best?`Drop zone at ${fmt(S[cut].best)}`:sf&&sf.best?`To beat ${fmt(sf.best)}`:'No times yet':i>0&&S[0].best?`Pole is ${fmt(S[0].best)}`:'No times yet';
  $('#wcap').innerHTML=`<span class="pos">P${i+1}</span><span class="gp"><div><i>Best</i> ${qFmt(b.best)}</div><div>${tg}</div></span><span class="pt">${b.lapsDone<0?'Build-up lap':b.noLap?'Lap deleted':'Lap '+fmt(W.t-b.lapStart).replace(/\d\d$/,'')}</span>`}
function againRace(){if(W&&W.champ&&W.awarded){if(DB.season.round>=rounds())newSeason();champSel();showMenu();loadSelection()}startWatch()}
function recTire(){return chooseTire(myCar())}
function tireBtns(cur,rec){return TIRES.map((t,i)=>`<button data-p="${t.id}" style="--tc:${t.col}" aria-pressed="${t.id===cur}">${ringSvg(t.col,t.id)}<b>${t.id==='I'?'Inter':t.name}</b><small>${t.id===rec?'Suggested':`~${Math.max(1,Math.round(t.life*LK/W.lapEst))} laps`}</small><kbd>${i+1}</kbd></button>`).join('')}
function askPit(){if(W.Q)return qGarage();const b=myCar();if(b&&b.order&&!b.ps&&!b.wantPit&&b.fin==null&&!b.dnf&&state==='wrace'){if(neutral()){flash('Penalties cannot be served under a safety car',true);if(E)engSay('We cannot serve it under the safety car.',2);return}b.next=b.tire;b.wantPit='me';flash(`Serving the ${b.order.k==='dt'?'drive-through':'stop-and-go'} this lap`);if(E)engSay('Box this lap to serve the penalty.',1);updCap();return}
  if(!b||b.dnf||b.ps>3||b.fin!=null||state==='wgrid')return;if(!T.pit){flash('No pit lane on this circuit',true);return}
  if(W.pp){closePit();return}
  W.rec=recTire();W.pp=true;W.ppT=W.t;drawPit()}
function cancelBox(t){const b=myCar();b.wantPit=null;b.next=null;closePit();flash(t);if(b.eng&&E)engSay(t+'.',1);updCap()}
function closePit(){if(W)W.pp=false;$('#pitp').hidden=true}
function drawPit(){const b=myCar();$('#pitp').hidden=false;$('#pitp').innerHTML=`<div class="ph"><b>${b.wantPit?'Boxing this lap':'Which tires?'}</b><span>${b.wantPit?'Tap another to change':b.eng?`Track ${trackWord().toLowerCase()} · ${W.laps-b.lapsDone-1} laps after the stop`:'P closes this menu'}</span></div><div class="pb">${tireBtns(b.wantPit?b.next.id:'',b.eng?'':W.rec.id)}</div>${b.wantPit&&!b.ps?'<button id="pitNo">Cancel stop</button>':''}`}
function boxFor(t){if(W.Q)return;const b=myCar();if(b.ps>3||b.fin!=null)return;
  // a stop on the final lap throws the race away, so it takes a second, deliberate press
  if(!b.ps&&W.laps-b.lapsDone<=1&&!(W.t-(W.lastQ??-99)<5)){W.lastQ=W.t;flash('Final lap! Pick again if you really want to box',true);return}
  if(b.eng&&!b.ps&&!b.wantPit)b.late=toEntry(b)<6;b.next=t;if(!b.ps)b.wantPit='me';flash('Box this lap · '+t.name+' tires');closePit();if(b.eng){engSay(`Box this lap, ${t.name.toLowerCase()} tires.`,1);engSay(pickL(['Copy. Boxing.','Understood, coming in.']))}updCap()}
$('#pitp').addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x||!myCar())return;e.preventDefault();if(x.id==='pitNo')cancelBox('Pit stop cancelled');else boxFor(TBY[x.dataset.p])});
// changeable weather: the lap-by-lap forecast comes first, then the starting tire
function openGrid(){const w=env.wet;W.gt=w>.6?'W':w>.2?'I':TBY[sel.tire].slick?sel.tire:'M';drawGrid();$('#gridp').hidden=false}
function drawGrid(){const h='<div class="grd"><canvas id="gradar" width="440" height="440" role="img" aria-label="Rain radar replay with the circuit in the middle"></canvas><div><b id="gradT"></b><p>'+(WX.dyn?'':WX.rain?'Rain everywhere':'Clear skies')+'</p><p class="lg">'+[['#2fa84f','Light'],['#f3c820','Steady'],['#e0263a','Heavy']].map(([c,t])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')+'</p></div></div>';
  $('#gridp .box').innerHTML=`<h2>${W.red?'Red flag: tires for the restart':`Pick ${W.eng?'the':'your'} starting tires`}</h2><p>${W.red?'Repairs are free and the race restarts from the grid. ':''}${circ().name} · ${W.laps-Math.max(0,standings()[0].lapsDone+1)} laps ${W.red?'left':''} · the track is ${trackWord().toLowerCase()} right now. ${W.eng?`${W.eng.name} starts P${standings().indexOf(W.eng)+1}.`:''}</p>${h}<div class="pb">${tireBtns(W.gt,'')}</div><button id="gridGo">To the lights <span>Enter</span></button>`}
function goGrid(){if(!W||state!=='wgrid')return;const b=myCar();b.tire=b.c.tire=TBY[W.gt];b.c.T=b.tire.start;b.c.wear=0;if(!W.red)b.used=null,b.usedWet=false;refreshModel(b);$('#tring').setAttribute('stroke',b.tire.col);$('#tlet').textContent=b.tire.id;$('#tname').textContent=b.tire.name;$('#gridp').hidden=true;$('#lights').hidden=false;lightsT=0;lit=0;state='wlights';updTower()}
$('#gridp').addEventListener('click',e=>{const x=e.target.closest('button');if(!x||!W)return;if(W.Q){if(x.dataset.p){W.gt=x.dataset.p;qPanel()}else qAct(x.id);return}if(x.id==='gridGo')goGrid();else{W.gt=x.dataset.p;drawGrid()}});
// only the keys that do something in the chosen mode
const TCH=()=>document.body.classList.contains('touch');
function keyHelp(){const m=sel.mode,k=(c,t)=>c.split(' ').map(x=>`<kbd>${x}</kbd>`).join('')+' '+t,drv=[k('W ↑','throttle'),k('S ↓','brake'),k('A D','steer'),k('Space','active aero')],end=[k('M','sound'),k('F','restart'),k('Esc','pause')];
  const L=m==='watch'?[k('← →','follow another car'),k('C','camera'),k('V','auto director'),k('I','TV graphics'),...end]:m==='eng'?[k('P','box'),k('1 2 3','answer the radio'),k('↑ ↓','pace'),k('T','data'),k('C','camera'),...end]:m==='race'?[...drv,k('P','pit'),k('1 – 5','pick a tire'),k('B','look back'),k('R','recover'),k('C','camera'),...end]:[...drv,k('B','look back'),k('R','recover'),k('C','camera'),k('G','ghosts'),...end];return L.join(' · ')}
function raceMenu(rm,ch){
  const em=sel.mode==='eng';$('#raceSec').hidden=!rm||em;$('#drvSec').hidden=!rm;$('#sensSec').hidden=sel.mode==='watch'||em;{const dy=em||rm&&sel.weather==='mixed';$('#tyN').textContent='You pick these on the grid, once you have seen the radar.';$('#tySel').hidden=dy;$('#tyH').hidden=em;$('#tyN').hidden=em||!dy}const seg=(id,at,L,cur)=>{$(id).innerHTML=L.map(([v,t])=>`<button data-${at}="${v}" aria-pressed="${v===cur}">${t}</button>`).join('')};
  seg('#dmgSel','dmg',Object.entries(DMG).map(([k,v])=>[k,v[0]]),sel.dmg);seg('#penSel','pn',[['on','On'],['off','Off']],sel.pen);seg('#flSel','fl',[['on','On'],['off','Off']],sel.flags||'on');seg('#gfxSel','gfx',Object.entries(GFX),DB.opt.gfx||'auto');seg('#sensSel','sens',Object.entries(SENS).map(([k,v])=>[k,v[2]]),sel.sens);seg('#todSel','tod',Object.entries(TODS),sel.tod);if(!rm)return;
  seg('#fmtSel','ch',[['0','Single race'],['1','Championship']],sel.champ?'1':'0');seg('#diffSel','diff',Object.entries(DIFF).map(([k,v])=>[k,v[0]]),sel.diff);
  const i=$('#drv');if(document.activeElement!==i)i.value=cleanName(DB.opt.name);
  $('#season').innerHTML=ch?`${qNeed()?'':`<p class="keys">You start P${DB.season.q.order.indexOf('me')+1}</p>`}<table><tbody>${seasonRows().slice(0,6).map((r,k)=>`<tr class="${r.k==='me'?'you':''}"><td>${k+1}</td><td>${r.n}</td><td>${r.p} pts</td></tr>`).join('')}</tbody></table><button id="newSeason">Start a new season</button>`:'';
  if(ch)$('#goT').textContent=(DB.season.round<rounds()&&qNeed()?'Qualifying, round ':'Race, round ')+(Math.min(DB.season.round,rounds()-1)+1)+' of '+rounds();
}
$('#drv').addEventListener('change',e=>{DB.opt.name=cleanName(e.target.value);e.target.value=DB.opt.name;save()});
function meCap(){const b=W.me,S=standings(),i=S.indexOf(b),up=S[i-1],dn=S[i+1],g=(a,o)=>Math.max(0,a.gap-o.gap).toFixed(1);
  const pt=b.ps>=2?'In the pits':b.wantPit?b.order?'Serving penalty':`Boxing · ${(b.next||b.tire).name}`:b.order?TCH()?'Pit to serve':'P to serve':T.pit&&!TCH()?'P to pit':'';
  $('#wcap').innerHTML=`<span class="pos">P${i+1}</span><span class="gp"><div><i>Ahead</i> ${up?up.code+' +'+g(b,up):'clear road'}</div><div><i>Behind</i> ${dn&&!dn.dnf?dn.code+' −'+g(dn,b):'nobody'}</div></span>${pt?`<span class="pt${b.wantPit||b.ps?' on':''}">${pt}</span>`:''}`}
function meHUD(dt,drv){
  sysHUD(dt,drv);document.body.classList.toggle('driving',drv);if(W.pp&&(W.me.ps>3||!drv))closePit();const b=W.me,c=b.c;let l=false,r=false;
  if(drv){car=c;updHUD(dt);dmgHUD(b);for(const o of W.bots){if(o===b||o.gone||o.ghost>0)continue;const ds=relS(o.c.s,c.s);if(Math.abs(ds)<8&&Math.abs(o.c.off-c.off)<7){if(o.c.off>c.off)r=true;else l=true}}}
  else if(msgT>0){msgT-=dt;if(msgT<=0)$('#msg').className=''}
  hide('#prL',!l);hide('#prR',!r);
  if(drv&&!W.Q&&state==='wrace'&&(W.radT=(W.radT||0)-dt)<=0){W.radT=1;const say=(k,t,bad)=>{const q=W.rad||(W.rad={});if(W.t-(q[k]??-99)<(k==='wing'?30:45))return false;q[k]=W.t;flash(t,bad);return true};
    if(b.ps||b.wantPit||W.t<8);else{const w=env.wet,bt=TIRES.reduce((a,t)=>grOf(t,w)>grOf(a,w)?t:a,TIRES[0]);
      if((fm()==='sc'||fm()==='vsc')&&W.laps-b.lapsDone>1&&(c.wear||0)>.25&&say('sc','Radio: cheap stop under the safety car. '+(TCH()?'Tap PIT':'P to box')));else if(b.order&&W.laps-b.lapsDone>1&&say('sg',`Radio: serve the ${b.order.k==='dt'?'drive-through':'stop-and-go'}. ${TCH()?'Tap PIT':'Press P'}`,true));else if(needTwo(b)&&W.laps-b.lapsDone<=3&&W.laps-b.lapsDone>1&&say('two','Radio: you still need a second dry compound. '+(TCH()?'Tap PIT':'P to box'),true));else if((b.wing||b.need)&&say('wing',b.wing?'Radio: front wing is gone. '+(TCH()?'Tap PIT':'P to box'):b.z.flat.some(Boolean)?'Radio: puncture. Box now':'Radio: heavy damage. '+(TCH()?'Tap PIT':'P to box'),true));else if(bt.slick!==b.tire.slick&&grOf(bt,w)>grOf(b.tire,w)*1.12&&say('wx',`Radio: ${bt.name} tires are faster now. ${TCH()?'Tap PIT':'P to box'}`));
      else if((c.wear||0)>.8&&say('wear','Radio: tires are nearly gone. '+(TCH()?'Tap PIT':'P to box'),true));else if(rainNear(100))say('rain','Radio: check the radar, rain is heading our way');else sysRadio(b,say)}}
  if(!drv&&state==='wrace'&&!W.Q){if(!W.doneT){W.doneT=W.rt;W.story=pickStory();W.auto=true;W.snap=true;W.shot.t0=-99;W.follow=standings()[0];if(!b.dnf)flash(`Finished P${standings().indexOf(b)+1}`)}else if(W.rt-W.doneT>7&&!W.ff){W.ff=true;flash('Running the race to the flag')}}
}
function startWatch(){
  const quali=sel.mode==='race'&&sel.champ&&DB.season&&DB.season.round<rounds()&&qNeed();
  Snd.init();if(Snd.ctx&&Snd.ctx.state==='suspended')Snd.ctx.resume();
  ['#menu','#res','#hud','#wres','#touch'].forEach(q=>$(q).hidden=true);$('#whud').hidden=false;
  clearBots();carMdl.g.visible=false;ghostPB.g.visible=ghostRef.g.visible=false;msgT=0;$('#msg').className='';shake=0;
  engClose();const em=sel.mode==='eng',rm=sel.mode==='race'||em,champ=rm&&!em&&sel.champ,sd=champ?DB.season.drv:null,base=rm?DIFF[sel.diff][1]:.94;
  const ref=getRef(circ(),sel.weather),lapEst=(ref?ref.time:60)*(rm?1.03/Math.sqrt(base/.94):1.03);{const D=lapEst*sel.laps;LK=lifeK(D);WQ=.1/Math.max(1,LK/1.4)**.6;WK=clamp(Math.sqrt(D/420),.6,5)}env=Object.assign({},WEATHER[sel.weather]);W={lapEst,laps:sel.laps,t:0,bots:[]};setupWx();setupStrat();
  const L0=W.L0,pitLoss=W.pitLoss,n=sel.bots,nm=shuffle(DRV.filter(d=>d!==cleanName(DB.opt.name))),bots=[];
  for(let i=0;i<n;i++){const mine=rm&&i===0,me=mine&&!em,q=sd&&!mine?sd[i-1]:null,name=mine?cleanName(DB.opt.name):q?q.name:nm[i],team=(Math.floor(i/2)+(rm?sel.liv:0))%LIVERIES.length;
    bots.push({me,eng:mine&&em,key:mine?'me':name,name,code:name.split(' ').pop().slice(0,3).toUpperCase(),liv:LIVERIES[team],tire:TBY[sel.tire],eye:[(Math.random()-.5)*.34,(Math.random()-.5)*.24,.85+Math.random()*.3],skill:base+(mine&&em?.034:q?q.sk:Math.random()*.04),aggr:Math.random(),gam:Math.random()**1.4,nerve:Math.random(),pref:0,dl:0,dlT:0,pt:0,team,box:T.pit?team%T.pit.box.length:0,ps:0,lock:6+Math.random()*2,react:me?0:.18+Math.random()*.14,prog:0,lapsDone:-1,lapStart:0,best:null,fin:null,dnf:false,gone:false,dmg:0,stuck:0,ghost:0,mistake:0,mk:-1e9,gap:0,wing:false,z:newZ(),dents:[],pen:0,penT:0})}
  for(const b of bots)if(!b.me)b.tire=startTire(b);
  let order=shuffle(bots);const N=T.N;if(rm){const me=bots[0];if(champ&&!qNeed())order=DB.season.q.order.map(k=>bots.find(b=>b.key===k));else{order=order.filter(b=>b!==me);order.splice(startPos()-1,0,me)}}
  order.forEach((b,k)=>{const d=6+k*7,off=(k%2?1:-1)*3.2,i=((N-Math.round(d/T.ds))%N+N)%N,c=newCar(T,b.tire);
    Object.assign(c,{x:T.X[i]+T.nx[i]*off,z:T.Z[i]+T.nz[i]*off,h:Math.atan2(T.tx[i],T.tz[i]),idx:i,kick:0});locate(c,T);
    b.c=c;b.prevS=c.s;b.prog=b.fitP=c.s-T.L;b.a0=off;b.dl=b.dlT=off-T.lo[c.idx];b.grid=k+1;
    const m=makeCar(b.liv,0,b.tire.col);scene.add(m.g);b.m=m;botMdls.push(m)});
  const gj=Math.round(28/T.ds)%N,gridCam={s:T.S[gj],x:T.X[gj]-T.nx[gj]*(HW+3.5),z:T.Z[gj]-T.nz[gj]*(HW+3.5),y:6.5+T.E(T.X[gj],T.Z[gj])};
  W={fl:newFlags(),goT:0,calmT:0,gridCam,champ,lapEst,L0,pitLoss,bots:order,laps:sel.laps,t:0,n:0,rt:0,follow:order[0],auto:true,cam:0,cams:buildCams(),firstAt:{},leaderDone:null,fastest:null,contactT:-9,towerT:0,sinceLeader:0,lastHeli:-99,incident:null,lk:new THREE.Vector3(),fov:40,snap:true};
  surfInit();W.story={type:'start',car:order[0],t0:0,len:12};W.order=null;W.camLabel='TV camera';
  $('#wspdN').textContent='1×';$('#wspd').hidden=!!(rm&&!em);Comm.init();Comm.reset();$('#wcomN').textContent=Comm.on?'On':'Off';
  if(!quali&&!order.some(b=>b.me)){const wx=WXL[sel.weather]||'changeable skies overhead';Comm.say('intro',{track:circ().name,n:NUM[sel.bots]||sel.bots,wx,Wx:wx[0].toUpperCase()+wx.slice(1),a:sur(order[0])},2)}
  
  applyWeather(sel.weather);if(WX.dyn)wxVisual();updForecast();W.shot={type:'tv',car:order[0],cam:gridCam,t0:0,min:7,max:14};
  W.me=order.find(b=>b.me)||null;if(W.me){W.follow=W.me;car=W.me.c;camMode=camMode||0}document.body.classList.toggle('racing',!!W.me);$('#hud').hidden=!W.me;$('#touch').hidden=!(W.me&&document.body.classList.contains('touch'));clearSkids();W.eng=order.find(b=>b.eng)||null;if(W.eng){W.follow=W.eng;W.story={type:'runner',car:W.eng,t0:0,len:20};engInit(W.eng)}
  if(W.me){const tr=W.me.tire;$('#tring').setAttribute('stroke',tr.col);$('#tlet').textContent=tr.id;$('#tname').textContent=tr.name}
  state='wlights';lightsT=0;lit=0;holdT=.4+Math.random()*.9;
  $('#lights').hidden=false;$('#lights').querySelectorAll('i').forEach(i=>i.className='');lightMats.forEach(m=>m.color.set(0x2a0a0e));
  closePit();$('#gridp').hidden=true;if(!quali&&(W.me&&WX.dyn||W.eng)){state='wgrid';$('#lights').hidden=true;openGrid()}
  wMap();if(quali)qInit();updTower();updCap();updWctl();
}
function standings(){if(W.Q)return [...qSort(W.Q.alive),...W.Q.out];return W.bots.slice().sort((a,b)=>(a.dnf-b.dnf)||((a.fin==null)-(b.fin==null))||(a.fin!=null?(b.finL-a.finL)||a.fin-b.fin:b.prog-a.prog))}
const DOFF=[];for(let x=-11;x<=11.01;x+=.5)DOFF.push(x);
// ---- racecraft: a few times a second each driver decides what they are trying to do, the way a real one would ----
// clear: manage pace and tires · follow: sit in the tow and wait · attack: set up a pass into the next stop ·
// defend: one early move to cover the inside · yield: being lapped, get out of the way
function brain(b){const c=b.c,L=T.L,B=b.br||(b.br={bat:.6+Math.random()*.4,mode:'clear',calm:Math.random(),care:Math.random(),stuck:0,rest:0,z:-1,def:0,att:0}),gt=W.t-W.goT;
  let up=null,dn=null,du=1e9,dd=1e9,fast=null,df=1e9;for(const o of W.bots){if(o===b||o.gone||o.dnf||o.ps||o.fin!=null)continue;const d=relS(o.c.s,c.s),lap=o.prog-b.prog;if(Math.abs(lap)>L*.5){if(lap>0&&d>0&&d<df){df=d;fast=o}continue}if(d>0&&d<du){du=d;up=o}else if(d<=0&&-d<dd){dd=-d;dn=o}}
  const v=Math.max(20,c.v),tu=du/v,td=dn?dd/Math.max(20,dn.c.v):99,i=c.idx,dz=T.nc[i],z=T.nz2[i],side=T.nd[i],left=W.laps-b.lapsDone,mate=o=>o&&o.team===b.team,fresh=o=>o?((o.c.wear||0)-(c.wear||0)):0;
  B.up=up;B.du=du;B.tu=tu;B.dn=dn;B.dd=dd;B.td=td;B.aim=null;B.fast=df<v*2.2?fast:null;B.wr=1;B.k=1;B.gap=0;B.ers=0;
  if(b.blue){B.mode='yield';B.wr=.9;return B}
  if(neutral()||gt<14){B.mode='clear';return B}
  if(up&&tu<1.15)B.stuck+=.2;else B.stuck=Math.max(0,B.stuck-.4);
  // two seconds of clean air both ways, or nothing left to gain: bring the car home and look after the tires
  if(tu>2.2&&td>2.2){B.mode='clear';if(left>1||tu>6){B.k=.986+.008*(1-B.care);B.wr=.8}else B.k=1.006;return B}
  // stuck behind for a long time: drop out of the dirty air, cool the tires, charge up and come again
  if(b.cs&&b.cs.eT>118&&up&&tu<.9&&td>1&&left>1&&W.t>(b.cs.cl||0)){b.cs.cl=W.t+60;B.rest=W.t+7;B.stuck=0}
  if(B.stuck>55+40*b.aggr&&left>2&&td>1.5){B.rest=W.t+9+Math.random()*6;B.stuck=0}
  const straight=Math.abs(T.lk[i])<1/300,chance=fresh(up)*.9+(up?(b.skill-up.skill)*9:0)+(c.tow||0)*.35+(left<=1?.25:0)+b.aggr*.3;
  const threat=dn&&td<.72&&dd>6.4&&!mate(dn)&&-fresh(dn)<.45;
  if(threat&&(tu>.8||td<tu)){B.mode='defend';
    // decide once per straight whether to cover; giving up on a lost cause saves time
    if(z!==B.z){B.z=z;B.def=Math.random()<.3+.5*b.aggr+(left<=2?.2:0)}
    if(B.def&&dz>45&&dz<300&&c.v>45&&(dn.c.tow>.25||dn.c.vF>c.vF+1))B.aim=side*(HW-3.4);
    B.k=1.008;B.wr=1.08;B.ers=straight&&c.v>50?1:0;return B}
  if(up&&tu<1.3&&W.t>B.rest){B.mode=tu<.8?'attack':'follow';B.k=1.012;B.wr=1.1;B.ers=straight&&c.v>50&&du<45?1:0;
    if(z!==B.z){B.z=z;B.att=Math.random()<.68+chance*.8&&!(mate(up)&&chance<.55)}
    // look for the inside; if it is covered, go the long way round
    if(B.att&&du<16)B.k=1.03;
    if(B.att&&dz>12&&dz<420&&du<c.v*.75&&c.v>36){const cov=up.c.off*side>HW*.22;B.aim=side*(cov?-(HW-2.2):HW-2.1)}
    return B}
  if(W.t<B.rest&&up){B.mode='rest';B.gap=1.25;B.k=.995;B.wr=.8;return B}
  B.mode='clear';B.k=1.004;return B}
// In Engineer mode the driver still reads the race, but what to do about it is decided on the pit wall.
function obey(b){const B=b.br,c=b.c,i=c.idx,dz=T.nc[i],side=T.nd[i],up=B.up,dn=B.dn;if(b.blue||neutral()||W.t-W.goT<10){B.say=b.blue?'Letting a faster car by':neutral()?'Holding station under caution':'Making the start';return}
  const pc0=b.pace>0?'pushing':b.pace<0?'saving tires':'normal pace';
  // free to race: the driver uses their own judgement, as every rival does
  if(b.race===0&&!b.hold){if(b.pace<0){B.k=1;B.gap=up&&B.tu<1.6?1.2:0}B.say=(B.mode==='attack'&&up?`Racing ${up.code}`:B.mode==='defend'&&dn?`Holding off ${dn.code}`:B.mode==='follow'&&up?`Closing on ${up.code}`:B.mode==='rest'?'Cooling the tires in clear air':'Clear track')+', '+pc0;return void sayOver(b)}
  B.gap=0;B.aim=null;B.k=1;B.stuck=0;B.rest=0;const pc=b.pace>0?'pushing':b.pace<0?'saving tires':'normal pace';
  if(b.race>0){if(up&&B.tu<2.5){B.mode='attack';B.k=B.tu>.5?1.02:1.03;if(dz>12&&dz<430&&B.du<c.v&&c.v>34){const cov=up.c.off*side>HW*.22;B.aim=side*(cov?-(HW-2.2):HW-2.1)}B.say=`Attacking ${up.code}, ${pc}`}else{B.mode='follow';B.k=1.01;B.say=up?`Chasing ${up.code}, ${pc}`:`Leading, ${pc}`}}
  else if(b.race<0){B.mode='defend';const th=dn&&B.td<1.5;if(th&&B.dd>6.4&&dz>25&&dz<360&&c.v>38)B.aim=side*(HW-3.2);B.say=th?`Defending from ${dn.code}, ${pc}`:`Ready to defend, ${pc}`}
  else{B.mode='hold';const g=b.pace<0?1.5:.6;if(up&&B.tu<g*1.3){B.gap=g;B.say=`Holding ${g} s behind ${up.code}, ${pc}`}else B.say=`Clear track, ${pc}`}
  sayOver(b)}
function sayOver(b){const B=b.br;if(b.yield>W.t&&b.yieldTo)B.say=`Letting ${b.yieldTo.code} through`;if(b.wantPit&&!b.ps)B.say='Coming in at the end of this lap';if(b.ps)B.say='In the pits'}
// Each bot looks at every car 25 m behind to 75 m ahead, predicts where they are going (it knows their
// planned line), scores lateral positions relative to the racing line, and keeps a gap it can always stop in.
function botAI(b,cap){
  if(b.ps===1)pitAI(b);
  const c=b.c,L=T.L,N=T.N,v=c.v,lo0=T.lo[c.idx],jl=(c.idx+Math.round((7+v*.3)/T.ds))%N,loJ=T.lo[jl],edge=HW-1.3;
  const gt=W.t-W.goT,st=Math.min(gt,W.t<W.calmT?20:999),cau=neutral()||W.fl.z.length>0&&inYellow(c);
  if((b.brT=(b.brT||0)-1)<=0||!b.br){b.brT=24;brain(b);if(b.eng&&E)obey(b)}const B=b.br;
  const near=[];
  for(const o of W.bots){if(o===b||o.gone||o.ghost>1e7)continue;let ds=o.c.s-c.s;if(ds>L/2)ds-=L;else if(ds<-L/2)ds+=L;if(ds<-25||ds>140||(ds>75&&!(o.dnf||o.c.v<c.v*.6)))continue;
    // on the inside of a bend cars are closer together than the centre line suggests
    if(ds>-30&&ds<45){const k=T.k[((c.idx+Math.round(ds/2/T.ds))%N+N)%N];if(Math.abs(k)>1/120)ds*=clamp(1-(c.off+o.c.off)/2*k,.45,1.15)}
    const odl=o.c.off-T.lo[o.c.idx];near.push({o,px:o.ps===1||o.mg>W.t&&!o.ps,ds,pf:o.c.off+(o.c.vx*T.nx[o.c.idx]+o.c.vz*T.nz[o.c.idx])*.5,cl:c.vF-o.c.vF,dl:o.dnf?odl:odl*.5+o.dl*.5,slow:o.dnf||o.c.v<12,lap:o.prog-b.prog>L*.5,slowr:b.prog-o.prog>L*.5})}
  // braking zones and corners: stay on the line and queue; only straights are for pulling out
  const cz=(b.vp||99)<v-1.5||Math.abs(T.lk[c.idx])>1/140||Math.abs(T.lk[jl])>1/140,kd=cz?.6:.1,kb=cz?5:26;
  // staying out while others turn in: pass them on the far side, never between them and the lane, and lift for one that is already ahead (see pitStep)
  let plim=99;if(!b.ps&&!(b.mg>W.t))for(const n of near)if(n.ds>-7&&n.ds<70&&pitMrg(n.o))plim=Math.min(plim,Math.max(-edge,Math.min(HW-4.7,n.o.c.off-3.2)));
  if(gt>=b.lock&&--b.pt<=0&&neutral()&&b.ps!==1){b.pt=3;b.dlT=0;for(const n of near)if((n.o.dnf||n.slow&&n.o.c.v<3)&&n.ds>-7&&n.ds<90&&Math.abs(n.pf-loJ)<3.6){b.dlT=clamp(n.pf+(n.pf>0?-4.4:4.4),-edge,edge)-loJ}b.dlT=Math.min(b.dlT,plim-loJ)}
  else if(gt>=b.lock&&b.pt<=0){b.pt=3;let best=b.dlT,bc=1e9;
    for(const x of DOFF){if(Math.abs(lo0+x)>edge||Math.abs(loJ+x)>edge)continue;
      let cst=(B.aim!=null&&!cau?(cz?.1:.34)*Math.abs(lo0+x-B.aim):0)+(cau?6*Math.min(9,x*x)*kd:0)+(b.eng&&b.hold?kd*2.5:b.eng&&b.race>0?kd*.6:kd)*(B.aim!=null&&!cz?.25:1)*x*x+.6*Math.abs(x-b.dlT);
      // being lapped: on the straights leave the racing line to the faster car
      if(b.blue&&(!cz||b.blueT>2.5))cst+=9*Math.max(0,3.3-Math.abs(x));
      for(const n of near){const d=Math.abs(x-n.dl);if(d>=3.4&&n.ds>-6.5)continue;const ov=3.4-d;
        if(n.ds>5.9){const cl=Math.max(0,n.cl)+(n.slow?25:0),t=(n.ds-6)/Math.max(.2,cl);if(t<2.2)cst+=kb*ov*(2.2-t)}
        else if(n.ds>-6.5){const me=c.off+clamp(lo0+x-c.off,-1.6,1.6),da=Math.abs(me-n.pf);if(da<3.3)cst+=400*(3.3-da)}
        else if(n.cl<-1&&d<3.4)cst+=6*ov;
        if(b.eng&&b.race<0&&!cz&&!n.lap&&n.ds<=-6.5&&n.ds>-30)cst+=1.1*Math.min(4,Math.abs(x-n.dl));
        if(n.lap&&n.ds>0&&n.ds<30)cst+=2*x*x;
        if(n.px&&!b.ps&&!(b.mg>W.t)&&n.ds>-7){const r=lo0+x-(HW-4.7);if(r>0)cst+=70*r}}
      if(lo0+x>plim)cst+=70*(lo0+x-plim);
      if(cst<bc){bc=cst;best=x}}
    b.dlT=best}
  if(b.ps===1)b.dlT=HW-1.6-loJ;
  // turning in with somebody alongside or just ahead on that side: wait, and tuck in behind
  if(b.ps===1){let sl=0;for(const n of near){if(n.o.dnf||n.ds<-6.8||n.ds>11||n.o.ps>1&&n.o.c.off>HW+1.5)continue;const g=n.o.c.off-c.off;if(g>.3&&g<7&&(n.ds>-1||n.o.ps===1&&n.ds>-3)){b.dlT=Math.min(b.dlT,n.o.c.off-2.9-lo0);sl=Math.max(sl,1);b.pcap=Math.min(b.pcap,Math.max(9,n.o.c.vF-(n.ds<7?3.5:1)))}else if(g>.3&&g<4.2)b.dlT=Math.min(b.dlT,n.o.c.off-2.9-lo0)}}
  // out of the pits: stay on the pit side until nobody is about to come past at full speed
  if(b.mg&&!b.ps){if(W.t>b.mg)b.mg=0;else{let th=false;for(const o of W.bots){if(o===b||o.gone||o.dnf||o.ps)continue;const d=relS(o.c.s,c.s),q=o.c.vF-v;if(d<8&&(d>-9||q>4&&-d<q*4+14)){th=true;break}}if(th)b.dlT=HW-1.5-loJ;else if(v>30)b.mg=0}}
  b.dl+=clamp(b.dlT-b.dl,-(b.ps===1?6.5:3.2)*PDT,(b.ps===1?6.5:3.2)*PDT);
  let tight=0;for(let m=0;m<=26;m+=3)tight=Math.max(tight,Math.abs(T.lk[(c.idx+m)%N]));
  let cp=b.ps===1?b.pcap:cap||0;if(plim<99)for(const n of near)if(n.o.so===b&&n.o.pgo&&pitMrg(n.o)&&n.ds>0&&n.ds<8){const q=Math.max(2,n.o.c.v-4);cp=cp?Math.min(cp,q):q}const gv=tireMu(c,env,v)*MU0*G*(T.bm?T.bm[c.idx]:1),latU=Math.min(.94,v*v*Math.max(Math.abs(T.lk[c.idx]),Math.abs(T.lk[jl]))/(gv*(1+DF*v*v))),abf=gv*.8*Math.sqrt(1-latU*latU)*(1+Math.min(0,(T.gr[c.idx]||0)*1.2));
  // two cars rarely fit through a hairpin: whoever is slightly behind lifts and tucks in
  // the lift is limited to a share of normal corner speed, otherwise it multiplies down a full grid until everyone crawls
  if(tight>(st<50?1/45:1/34))for(const n of near)if(n.ds>2.4&&n.ds<7&&!n.o.dnf&&!n.o.ps&&Math.abs(c.off-n.o.c.off)<4.4&&n.o.c.vF>6){const q=Math.max(5,Math.min(b.vp||60,60)*.9,n.o.c.vF-1.2,v-.8);if(!cp||q<cp)cp=q}
  for(const n of near){if(n.ds<=0)continue;if(st<28?Math.abs(c.off-n.o.c.off)>(cz?4.2:3):(cz||Math.abs(b.dl-n.dl)>2.6)&&Math.abs(c.off-n.o.c.off)>(cz?3.1:2.5))continue;
    // react to the car ahead braking, not only to its speed
    // (they are not going to brake below what the corner needs, so do not assume the worst)
    const v0=Math.max(0,n.o.c.vF),vl=n.o.dnf||n.o.c.surf>1?v0:Math.max(Math.min(v0,Math.max(7,(n.o.vp||99)*.93)),v0-.32*Math.max(0,(n.o.c.aB||0)-2)),room=clamp(v/38,.1,1),vq=(v+Math.min(v,vl))/2,ab=abf*(1+DF*vq*vq),vm=Math.sqrt(vl*vl+2*ab*Math.max(0,n.ds-(cz?7.2:6.7)-room*((B.mode==='attack'?0:(1-b.aggr)*.8)+(st<50?2:0)+env.wet*3)-(n.lap?9:0)-Math.max(0,v-vl)*.07));if(!cp||vm<cp)cp=vm}
  if(B.mode==='yield'&&b.blue&&(!cz||b.blueT>2.5)){const o=b.blue.o,d=relS(c.s,o.c.s);if(d<o.c.v*.75&&d>-6){const q=cz?Math.max(11,Math.min(b.vp||60,60)*.72):Math.max(24,Math.min(b.vp||80,86)*(b.blueT>1.5?.72:.86));if(!cp||q<cp)cp=q}}
  if(B.gap&&B.up&&!cau){const g=B.gap*Math.max(20,v);if(B.du<g*1.6){const q=Math.max(18,Math.max(0,B.up.c.vF)+(B.du-g)*.25);if(!cp||q<cp)cp=q}}
  if(!b.eng&&!(b.me&&!window.__auto)){c.wr=B.wr;const on=B.ers&&B.bat>.04;B.bat=clamp(B.bat+(on?-PDT/26:PDT/95),0,1);c.ers=on?1.05:1}
  // errors: a locked wheel into the stop, a run too wide, a snap of oversteer on the way out. Pressure, rain, worn tires and temperament all matter
  const er=b.err;if(er){er.t-=PDT;if(er.t<=0)b.err=null}
  else if(gt>12&&!cau&&!b.ps&&b.fin==null){const close=(B.up&&B.du<11?.35:1)/Math.max(1,LK**.75),p=.0021*(b.eng&&E?(E.care>W.t?.12:1)*(1.4-E.mood)*(E.sy?(1.9-1.1*E.sy.foc)*(1+Math.max(0,E.sy.bal)*1.5):1)*(b.pace>0?1.6:b.pace<0?.6:1):(B.td<.7?1.7:.75)*(1.4-.8*B.calm))*(1+1.1*env.wet)*((c.wear||0)>.7?1.5:1)*close;
    const bz=(b.vp||99)<v-1&&v>34;if(Math.random()<PDT*p*(bz?13:2.4)){const big=Math.random()<.16,r=Math.random(),ex=!bz&&Math.abs(T.lk[c.idx])>1/130&&v<62;
      if(bz&&r<.75){b.err={k:'lock',t:big?1.1:.6,g:big?1.13:1.07};c.wear=(c.wear||0)+(big?.05:.02);errSay(b,'lockup')}
      else if((bz||ex)&&r<.85){b.err={k:'wide',t:big?1.6:1,g:1.03,o:-Math.sign(T.lk[jl]||T.nd[c.idx])*(big?4.2:2.4)}}
      else if(ex){c.kick=(Math.random()<.5?-1:1)*(big&&env.wet>.25?2.6:big?1.1:.55);b.err={k:'snap',t:.7,g:.93};errSay(b,big?'spin':'slide')}}}
  const sk=(st<40?.985:1)*Math.min(1,b.skill*(b.eng&&E?EPACE[b.pace][1]*(1+(E.mood-.6)*.02)*(E.sk||1)*B.k:B.k*(b.cs?b.cs.sk:1)))*(1-.07*env.wet)*(1-Math.min(.08,b.dmg*.002))*(b.err?b.err.g:1)*(W.Q?b.qk||1:1)*(c.T>c.tire.opt+c.tire.win+3&&B.mode!=='attack'&&B.mode!=='defend'&&!W.Q?.985:1);
  let push=0;for(const n of near){if(n.ds>-6.2&&n.ds<6.2){const g=c.off-n.o.c.off;if(Math.abs(g)<3)push+=Math.sign(g||1)*(3-Math.abs(g))}}push=clamp(push,-2,2);b.push=(b.push||0)+(push-(b.push||0))*Math.min(1,PDT*10);
  // off the line hold your own lane; with a car alongside never cross into its space, even if the racing line does
  if(gt<b.lock)b.dl=b.dlT=b.a0-loJ;
  let ln=loJ+b.dl+b.push,mn=-HW+1,mx=HW-1;ln=clamp(ln,-edge,edge);for(const n of near){if(n.ds>8||n.ds<-8)continue;const oo=n.o.c.off*.5+n.pf*.5,q=(Math.abs(n.ds)<6.2?2.9:2.5)+(tight>1/45?.45:0);if(oo>c.off)mx=Math.min(mx,oo-q);else mn=Math.max(mn,oo+q)}
  ln=mn>mx?clamp((mn+mx)/2,-HW+1,HW-1):clamp(ln,Math.max(mn,-HW+1),Math.min(mx,HW-1));
  if(b.err&&b.err.o&&!near.some(n=>Math.abs(n.ds)<7&&(n.o.c.off-c.off)*b.err.o>0))ln=clamp(ln+b.err.o,-HW-1.2,HW+1.2);
  // told to give the place away: move off the line and lift until they are through
  if(b.yield>W.t){const o=b.yieldTo;if(!o||o.dnf||o.prog>b.prog+4)b.yield=0;else if(b.prog-o.prog<70&&!cz){const q=Math.max(20,Math.min(b.vp||70,70)*.78);if(!cp||q<cp)cp=q;ln=clamp(ln-Math.sign(o.c.off-c.off||1)*2.4,-edge,edge)}}
  // behind the safety car: work the tires only when they are cold, harder just before the restart, and stop once they are ready
  const tr=c.tire,cold=(tr.opt-(W.fl.sc&&!W.fl.sc.ph?tr.win*.55:1)-c.T)/tr.win,wv=fm()==='sc'&&!b.ps&&!b.dnf&&v>14&&!cz&&gt>10&&T.nc[c.idx]>60&&cold>(b.wv>.1?-.15:.25)&&!near.some(n=>Math.abs(n.ds)<7.5||n.o.dnf&&n.ds<90&&n.ds>0)?clamp(.55+cold*.35,.55,1.15):0;
  b.wv=(b.wv||0)+(wv-(b.wv||0))*PDT*(wv?1.4:2.4);if(b.wv>.02){ln=clamp(ln+Math.sin(W.t*2.2+b.aggr*9)*2.6*b.wv,-edge,edge);if(b.wv>.5&&(b===W.follow||b===W.eng)&&!seen('warm',70))Comm.say('warm',{a:sur(b)},1)}
  // on a drying road, intermediates and wets overheat on the dry line: on the straights they go looking for the water, and are back before the braking zone
  const sg=W.tk?W.tk.seg[Math.floor(c.idx/6)]:0,hotW=!tr.slick&&(c.T>tr.opt+tr.win*(b.wl>.1?-.1:.3)||(c.wear||0)>.6),sk1=hotW&&!cau&&!b.ps&&!b.dnf&&WX.wet>.05&&sg>.2&&gt>12&&v>34&&T.nc[c.idx]>105&&Math.abs(T.lk[c.idx])<1/350&&!near.some(n=>Math.abs(n.ds)<11)&&!(B.mode==='attack'&&B.du<16)&&!(B.mode==='defend'&&B.td<.6);
  if(sk1&&!(b.wl>.05))b.wsd=T.lo[c.idx]>0?-1:1;b.wl=clamp((b.wl||0)+(sk1?PDT*.9:-PDT*1.1),0,1);if(b.wl>0){ln=lerp(ln,clamp(T.lo[jl]+b.wsd*4.4,-edge,edge),sm01(b.wl));if(b.wl>.8&&(b===W.follow||b===W.eng)&&!seen('cool',80))Comm.say('cool',{a:sur(b),y:tr.name.toLowerCase()+'s'},1)}
  if(cau){const q=flagCap(b);if(q&&(!cp||q<cp))cp=q}
  const inp=aiInput(c,T,env,cp,null,sk,ln-loJ,Math.abs(ln-loJ));b.vp=inp.vp;
  // some launches are perfect, some bog down
  if(b.launch==null){const r=Math.random();b.launch=r<.09?.38+Math.random()*.2:r<.3?.8:.92+Math.random()*.08;if(b.launch<.6&&standings().indexOf(b)<8)setTimeout(()=>W&&!seen('bog',20)&&Comm.say('bog',{a:sur(b)},4),900)}
  if(gt<b.react+1.5)inp.thr*=b.launch;
  c.lockT=b.err&&b.err.k==='lock'&&inp.brk>.2?1:0;return inp;
}
function errSay(b,k){b.errs=(b.errs||0)+1;const i=standings().indexOf(b);if((b===W.follow||i<6)&&!seen('err',14))Comm.say(k,{a:sur(b)},2);if(b.eng&&E&&!seen('eerr',30))engSay(pickL(k==='lockup'?['Locked up! Sorry.','Big lock-up. I have a flat spot.']:['Whoa! Nearly lost it.','Big moment there. I have it.']))}
// car-to-car contact uses the full oriented box of each car (front wing to rear wing)
function obbHit(p,q){
  const A=[[Math.sin(p.h),Math.cos(p.h)],[-Math.cos(p.h),Math.sin(p.h)]],B=[[Math.sin(q.h),Math.cos(q.h)],[-Math.cos(q.h),Math.sin(q.h)]];
  const pc=[p.x+A[0][0]*COc,p.z+A[0][1]*COc],qc=[q.x+B[0][0]*COc,q.z+B[0][1]*COc],dx=qc[0]-pc[0],dz=qc[1]-pc[1];
  let best=1e9,nx=0,nz=0,fromA=true;
  for(const [ax,isA] of[[A,true],[B,false]])for(const u of ax){
    const ra=HLc*Math.abs(A[0][0]*u[0]+A[0][1]*u[1])+HWc*Math.abs(A[1][0]*u[0]+A[1][1]*u[1]),rb=HLc*Math.abs(B[0][0]*u[0]+B[0][1]*u[1])+HWc*Math.abs(B[1][0]*u[0]+B[1][1]*u[1]);
    const d=dx*u[0]+dz*u[1],ov=ra+rb-Math.abs(d);if(ov<=0)return null;
    if(ov<best){best=ov;const sg=d<0?-1:1;nx=u[0]*sg;nz=u[1]*sg;fromA=isA}}
  let cx=0,cz=0,m=fromA?1e9:-1e9;const O=fromA?B:A,oc=fromA?qc:pc;
  for(const a of[-1,1])for(const b of[-1,1]){const x=oc[0]+O[0][0]*a*HLc+O[1][0]*b*HWc,z=oc[1]+O[0][1]*a*HLc+O[1][1]*b*HWc,pr=x*nx+z*nz;if(fromA?pr<m:pr>m){m=pr;cx=x;cz=z}}
  return {nx,nz,pen:best,cx,cz};
}
function collide(){
  const B=W.bots;
  for(let a=0;a<B.length;a++){const A=B[a];if(A.gone||A.ghost>0)continue;
    for(let k=a+1;k<B.length;k++){const Q=B[k];if(Q.gone||Q.ghost>0||A.ps>1||Q.ps>1)continue;
      const p=A.c,q=Q.c;if((q.x-p.x)**2+(q.z-p.z)**2>37||T.br&&Math.abs(relS(q.s,p.s))>60)continue;
      const h=obbHit(p,q);if(!h)continue;
      const {nx,nz,pen,cx,cz}=h;
      p.x-=nx*pen/2;p.z-=nz*pen/2;q.x+=nx*pen/2;q.z+=nz*pen/2;
      const rax=cx-p.x,raz=cz-p.z,rbx=cx-q.x,rbz=cz-q.z;
      const wa=p.w+(p.kick||0),wb=q.w+(q.kick||0),vn=((q.vx+wb*rbz)-(p.vx+wa*raz))*nx+((q.vz-wb*rbx)-(p.vz-wa*rax))*nz;
      if(vn<0){const ra=raz*nx-rax*nz,rb=rbz*nx-rbx*nz,j=-1.3*vn/(2+ra*ra/INc+rb*rb/INc);
        p.vx-=j*nx;p.vz-=j*nz;q.vx+=j*nx;q.vz+=j*nz;
        p.kick=(p.kick||0)-ra*j/INc*.95;q.kick=(q.kick||0)+rb*j/INc*.95;
        onContact(A,Q,-vn,cx,cz,nx,nz)}
    }}
}
function onContact(A,B,imp,x,z,nx,nz){
  A.touch=B.touch=W.t;collideRule(A,B,imp,x,z);hurt(A,x,z,-nx,-nz,imp,B.liv.a);hurt(B,x,z,nx,nz,imp,A.liv.a);
  if(imp>2)for(let k=0;k<Math.min(14,imp*1.5);k++)emit(x,.5,z,(Math.random()-.5)*9,1+Math.random()*3,(Math.random()-.5)*9,.45,.35,[1,.72,.25]);
  if(imp>4){W.contacts=(W.contacts||0)+1;A.hitN=(A.hitN||0)+1;B.hitN=(B.hitN||0)+1}
  if(window.__cl)window.__cl(A,B,imp);
  if(imp>7){
    const near=A===W.follow||B===W.follow||Math.hypot(x-camera.position.x,z-camera.position.z)<90;if(near)Snd.thud(imp);
    if(W.t-W.contactT>2.5){W.contactT=W.t;Comm.say('contact',{a:sur(A),b:sur(B)},4)}
    if(imp>9)noteEv('hit',A.prog<B.prog?A:B,A.prog<B.prog?B:A,8);if(imp>9&&(!W.incident||W.rt-W.incident.t>15))W.incident={a:A.prog<B.prog?A:B,b:A.prog<B.prog?B:A,t:W.rt}}
}
function recoverBot(b){b.dl=b.dlT=0;const c=b.c,i=c.idx;Object.assign(c,{x:T.X[i]+T.nx[i]*T.lo[i],z:T.Z[i]+T.nz[i]*T.lo[i],h:Math.atan2(T.tx[i],T.tz[i]),vx:0,vz:0,w:0,kick:0,steer:0});c.px=c.x;c.pz=c.z;c.ph=c.h;locate(c,T);b.prevS=c.s;b.ghost=5;b.stuck=0}
/* ---------------- the living track: wind, rubber on the line, marbles off it, and a dry line after rain ---------------- */
function surfInit(){const dyn=WX.dyn,a=dyn?WX.wind:Math.random()*6.283;W.wind={a0:a,a,v:1.5+Math.random()*Math.random()*8,g:0,ph:Math.random()*9};W.tk={rub:WX.wet>.2?.05:.3,dry:0,seg:new Float32Array(Math.ceil(T.N/6))};W.wx=W.wz=0;W.bR=240;W.tR=.7;surfStep(0);dryLine()}
function surfStep(dt){if(W.n%30)return;const w=W.wind,k=W.tk,q=30*PDT,D=Math.max(60,W.laps*W.L0);if(!w)return;
  w.a=w.a0+.5*Math.sin(W.t*.004+w.ph);w.g=w.v*(1+.22*Math.sin(W.t*.19+w.ph)+.12*Math.sin(W.t*.53));W.wx=Math.cos(w.a)*w.g;W.wz=Math.sin(w.a)*w.g;
  if(dt&&state==='wrace'){const n=Math.min(1,W.bots.length/20),r=WX.rain;k.rub=clamp(k.rub+q*(WX.wet<.15?n*.9/D:0)-q*r*.012*WK,0,1);
    // rain washes the dry line away everywhere; only cars can make it (see airOf)
    const L=k.seg,f=r>=.1?1-Math.min(1,q*r*.12):WX.wet>.03?1:1-q*.02;let m=0;for(let i=0;i<L.length;i++)m+=L[i]*=f;k.dry=m/L.length}
  if(k.mesh){const o=clamp(WX.wet*2.2,0,1)*.34;k.mesh.visible=o>.02&&k.dry>.004;if(k.mesh.visible){k.mesh.material.opacity=o;const A=k.mesh.geometry.attributes.color,a=A.array,L=k.seg,M=L.length;for(let i=0;i<=T.N;i++){const u=(i%T.N)/6-.5,p=Math.floor(u),t=u-p,v=lerp(L[(p+M)%M],L[(p+1)%M],t);a[i*16+7]=a[i*16+11]=v}A.needsUpdate=true}}}
// what this car feels right now: head or tail wind, and whether it is on the rubbered line
function airOf(b){const c=b.c,k=W.tk;if(!k)return;c.hw=-(W.wx*Math.sin(c.h)+W.wz*Math.cos(c.h));if(Math.hypot(c.vx,c.vz)<8)c.hw=0;
  // every car that goes by on the line throws a little more water off that bit of road, so it dries where they drive and only once they have
  const L=k.seg,sg=Math.floor(c.idx/6);if(sg!==b.sg){if(b.sg!=null&&state==='wrace'&&WX.rain<.1&&WX.wet>.03&&c.v>12&&Math.abs(c.off-T.lo[c.idx])<2.8){const g=.032*Math.min(1.8,WK)*Math.min(1.8,Math.sqrt(20/W.bots.length)),n=(sg-b.sg+L.length)%L.length;for(let q=0;q<Math.min(n,4);q++){const z=(sg-q+L.length)%L.length;L[z]+=(1-L[z])*g}}b.sg=sg}
  const off=clamp((Math.abs(c.off-T.lo[c.idx])-2.4)/3,0,1),dry=1-Math.min(1,WX.wet*4);c.gm=1+dry*(lerp(-.005+.013*k.rub,-.032*k.rub,off));c.lw=1-L[sg]*lerp(.42,-.08,off)}
// the drying line is only drawn while the rest of the road is still wet
function dryLine(){if(!WX.dyn)return;const N=T.N,p=[],ix=[];for(let i=0;i<=N;i++){const j=i%N;for(const d of[-1.9,-.9,.9,1.9]){const o=clamp(T.lo[j]+d,-HW+.5,HW-.5),x=T.X[j]+T.nx[j]*o,z=T.Z[j]+T.nz[j]*o;p.push(x,T.E(x,z)+.03+(T.up?T.up(T.S[j]):0)+(T.bk?T.bh(j,o):0),z)}if(i<N)for(let q=0;q<3;q++){const a=i*4+q;ix.push(a,a+1,a+4,a+1,a+5,a+4)}}
  const g=new THREE.BufferGeometry(),al=new Float32Array((N+1)*4*4);for(let i=0;i<=N;i++)for(let q=0;q<4;q++)al.set([.62,.62,.62,0],(i*4+q)*4);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(al,4));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.visible=false;m.frustumCulled=false;W.tk.mesh=m;world.add(m)}
/* ---------------- every car carries fuel, heat and brakes: sampled five times a second ---------------- */
function carSys(b){const c=b.c,q=.2,P0=(b.bp||0)/24,th=(b.tp||0)/24;b.bp=b.tp=0;if(b.eng||b.gone||b.dnf||b.fin!=null)return;const me=b.me&&!window.__auto,slow=neutral(),B=b.br,left=W.laps-b.prog/T.L;
  const S=b.cs||(b.cs={eT:90,bk:380,bw:0,fuel:W.laps*(me?1.03:.994+Math.random()*.022),hb:.85+Math.random()*.4,sk:1,pp:b.prog,save:0,mg:0});
  if(!b.ps&&!slow&&W.t-W.goT>12&&!b.me){const a=Math.min(1,q/(W.bots.length*25));W.bR+=(P0-W.bR)*a;W.tR+=(th-W.tR)*a}
  const md=B?B.mode:'clear',hard=me?0:md==='attack'||md==='defend'?1:md==='rest'||md==='clear'?-1:0,pod=Math.max(...b.z.pod);
  // fuel, in laps of normal running
  const dp=Math.max(0,b.prog-S.pp);S.pp=b.prog;S.fuel-=dp/T.L*(me?clamp(.35+.65*(S.th=lerp(S.th??W.tR,th,.004))/Math.max(.2,W.tR),.7,1.2):S.save?.9:1+hard*.012)*(slow?.55:1)*(1-.05*(c.tow||0));S.mg=S.fuel-left;
  if(!me)S.save=S.mg<(S.save?.05:.012)&&left>.02?1:0;const dry=S.fuel<=0&&left>0;if(dry&&!S.dry){S.dry=1;if(b.me)flash('Out of fuel!',true);rc(`${b.code} · out of fuel`,'noted')}
  // engine: hot air from the car ahead, damage and a hot day all push it up
  const want=101+hard*3+(c.ers>1?3:0)+(c.tow||0)*15+pod*16+(env.trackT-24)*.16-(slow?9:0)-(c.v<20?-4:0);S.eT+=(want-S.eT)*q/9;const hot=Math.max(0,S.eT-117);
  c.pk=(1-Math.min(.07,hot*.006))*(S.save?.985:1)*(S.dry?.3:1);
  // brakes: hard stops heat them, clean air cools them, and heat wears them out
  const P=P0*165/Math.max(80,W.bR)*S.hb;S.bk+=(P*.235-(S.bk-90)*(.035+c.v*.0015)*(1-.42*(c.tow||0)))*q*.22;
  S.bw=Math.min(1.1,S.bw+q/Math.max(60,W.laps*W.L0)*.5*S.hb*(S.bk>470?1+Math.min(.8,(S.bk-470)/90):1)*(hard>0?1.12:hard<0?.85:1));
  const bad=Math.min(.03,Math.max(0,S.bk-560)*.00012)+(S.bw>1?.07:S.bw>.85?(S.bw-.85)*.12:0);
  if(b.me)c.bf=1-bad*2.2;S.sk=1-bad;
  const p=standings().indexOf(b);if(!b.me&&p<8&&W.t>60&&(W.csT||0)<W.t){const k=S.save&&left>1?'fuelSave':hot>1?'hot':bad>.012?'brakes':null;if(k&&S.said!==k){S.said=k;W.csT=W.t+40;Comm.say(k,{a:sur(b)},1)}}}
const csSay=o=>{const S=o.cs;if(!S)return '';return (S.eT>117?'<u class="gr">engine overheating</u> · ':S.eT>112?'engine running hot · ':'')+(S.bw>.85||S.bk>560?'<u class="gr">brakes fading</u> · ':'')+(S.save?'<u class="gr">lifting to save fuel</u> · ':'')};
const windSay=()=>{const w=W&&W.wind;if(!w)return '';const k=Math.round(w.g*3.6);if(k<4)return 'Hardly any wind';const h=Math.cos(w.a)*T.tx[0]+Math.sin(w.a)*T.tz[0];return `${k} km/h ${h<-.4?'headwind on':h>.4?'tailwind on':'across'} the main straight`};
const lineSay=()=>{const k=W.tk;return WX.wet>.05?k.dry>.6?'dry line, wet either side':k.dry>.15?'starting to dry':'wet all over':k.rub<.2?'green, little rubber down':k.rub<.6?'rubbering in':'well rubbered, dusty off line'};
const windShort=()=>{const w=W&&W.wind;if(!w)return '';const k=Math.round(w.g*3.6);if(k<4)return 'No wind';const h=Math.cos(w.a)*T.tx[0]+Math.sin(w.a)*T.tz[0];return `${h<-.4?'Headwind':h>.4?'Tailwind':'Crosswind'} ${k} km/h`};
function wStep(){
  if(E&&state==='wrace')engTick(PDT);
  if(W.pp&&W.t-W.ppT>12)closePit();
  const L=T.L;if(state==='wrace'){W.t+=PDT;wxStep(PDT)}
  surfStep(PDT);env.cau=neutral()?1:0;
  for(let n=0;n<W.bots.length;n++){const b=W.bots[n];if(b.gone||(W.n+n)&3)continue;airOf(b);let tw=0;for(const o of W.bots){if(o===b||o.gone)continue;let ds=o.c.s-b.c.s;if(ds<0)ds+=L;if(ds>0&&ds<45&&Math.abs(o.c.off-b.c.off)<2.2)tw=Math.max(tw,1-ds/45)}b.c.tow=tw}
  for(const b of W.bots){if(b.gone)continue;const c=b.c;
    const mine=b.me&&!b.ps&&b.fin==null&&!window.__auto;if(mine)b.dl=b.dlT=c.off-T.lo[c.idx];
    const inp=b.dnf?(b.mech&&c.v>4?Object.assign(aiInput(c,T,env,0,b.mech*(HW-1),.8,0,0),{thr:0,brk:c.v>22?.16:.3,aero:false}):{steer:0,thr:0,brk:1,ai:1}):W.t-W.goT<b.react?{steer:0,thr:0,brk:0}:mine?driveInput(c):botAI(b,b.fin!=null?40:0);
    // the car's own limiter holds the player to caution speed
    if(mine&&neutral()){const q=W.fl.m==='sc'?(W.fl.sc?(relS(W.fl.sc.s,c.s)>0&&relS(W.fl.sc.s,c.s)<60?Math.max(4,W.fl.sc.v+(relS(W.fl.sc.s,c.s)-16)*.4):62):46):W.fl.m==='vsc'?46:24;if(c.v>q){inp.thr=0;if(c.v>q+2)inp.brk=Math.max(inp.brk,Math.min(.6,(c.v-q)*.08))}}
    if(b.ps>=2)pitStep(b);else phys(c,inp,T,env,PDT);if(b.gone)continue;b.bp=(b.bp||0)+c.aB*c.v;b.tp=(b.tp||0)+(inp.thr||0);
    let ds=c.s-b.prevS;if(ds<-L/2)ds+=L;if(ds>L/2)ds-=L;b.prog+=ds;b.prevS=c.s;
    if(T.pit&&!b.ps&&b.fin==null&&!b.dnf){const q=pitIdx(c);if(q>=T.pit.ia-130&&q<T.pit.ia-120&&b.decLap!==b.lapsDone){b.decLap=b.lapsDone;pitDecision(b)}if(b.wantPit&&q>=T.pit.ia-70&&q<T.pit.ia)b.ps=1}
    if(c.aero&&!b._ae&&W.story&&W.story.type==='battle'&&W.story.car===b&&W.rt-(W.aeroT||-99)>25){W.aeroT=W.rt;Comm.say('aero',{a:sur(b),b:sur(W.story.other)},2)}b._ae=c.aero;
    if(c.v>(b.vmax||0)&&!b.dnf)b.vmax=c.v;if(c.v>(b.vl||0))b.vl=c.v;if(W.n%120===0)c.fm=1-.016*Math.min(1,W.laps*W.L0/2500)*(b.eng&&E&&E.sy?clamp(E.sy.fuel/W.laps,0,1.05):clamp(1-b.prog/(W.laps*L),0,1));if(E)timing(b);if(c.T<env.trackT)c.T=env.trackT;if(neutral())b.cauL=1;
    const li=Math.floor(b.prog/L);
    if(li>b.lapsDone){
      if(b.lapsDone>=0&&b.fin==null&&!b.noLap){const lt=W.t-b.lapStart;(b.lapL=b.lapL||[]).push({t:lt,p:(b.stops||0)!==(b.stL||0)||b.ps>0||b.lapsDone<1||neutral()||b.cauL,ty:b.tire.id,a:Math.max(1,age(b)),at:W.t,wet:WX.wet});b.cauL=0;b.stL=b.stops||0;if(b.lapL.length>120)b.lapL.shift();if(!b.best||lt<b.best)b.best=lt;if(!W.fastest||lt<W.fastest.t){W.fastest={t:lt,b};if(W.t>40)Comm.say('fl',{a:sur(b),t:fmt(lt)},2)}}
      if(li>0&&b.fin==null&&!b.dnf){const ps=standings().indexOf(b)+1;(b.pl=b.pl||[b.grid])[li]=ps;if(ps===1){b.led=(b.led||0)+1;if(W.ldr&&W.ldr!==b)W.lc=(W.lc||0)+1;W.ldr=b}}
      b.vt=b.vl;b.vl=0;b.lapsDone=li;b.lapStart=W.t;b.noLap=0;if(li>0&&li<W.laps&&!W.Q&&penOn())penLine(b);if((b.me||b.eng)&&b.wantPit&&!b.ps&&li===W.laps-1)cancelBox('Final lap, pit stop cancelled');
      if(b.fin==null&&!b.dnf&&li>=1&&li<W.laps&&W.bots.every(o=>o===b||o.dnf||o.prog<=b.prog)){const S=standings().filter(o=>!o.dnf&&o.fin==null),g=S[1]?Math.max(.1,S[1].gap-S[0].gap).toFixed(1):'0';if(li===W.laps-1)Comm.say('final',{a:sur(b)},3);else if(W.t-(W.lapSay||-99)>70||li%5===4){W.lapSay=W.t;Comm.say('lap',{a:sur(b),n:li+1,N:W.laps,g},2)}}
      if((li>=W.laps||W.leaderDone!=null&&li>=1)&&b.fin==null&&!b.dnf){b.finL=Math.min(li,W.laps);b.fin=W.t+(b.pen||0)+(b.order?UNSERVED[b.order.k]:0);b.ghost=1e9;if(needTwo(b))givePen(b,'dsq','only one dry tire compound used');if(W.leaderDone==null&&!b.dq){W.leaderDone=W.t;const S=standings();Comm.say(b.fin>W.t?'winpen':'win',{a:sur(b),b:S[1]?sur(S[1]):'',c:S[2]?sur(S[2]):''},6)}}}
    const m=Math.floor(b.prog/10);if(m>b.mk){b.mk=m;if(W.firstAt[m]==null)W.firstAt[m]=W.t;b.gap=W.t-W.firstAt[m]}
    if(b.ghost>0&&b.ghost<1e8){b.ghost-=PDT;if(b.ghost<=0&&c.v<30)b.ghost=.05}
    if(c.hit>1.3)hurt(b,c.hx,c.hz,c.hnx,c.hnz,c.hit*.8);
    if(c.hit>14&&!b.dnf){if(b.me)shake=1;if(c.hit>17&&(!W.incident||W.rt-W.incident.t>15))W.incident={a:b,b:null,t:W.rt};if(Math.hypot(c.x-camera.position.x,c.z-camera.position.z)<90)Snd.thud(c.hit)}
    if(!b.dnf&&b.fin==null&&!b.ps&&(!b.me||window.__auto)&&W.t-W.goT>b.react+2){const fw=c.vx*T.tx[c.idx]+c.vz*T.tz[c.idx];if(c.v<1.5||fw<-2)b.stuck+=PDT;else b.stuck=0;if(b.stuck>2.5)recoverBot(b)}
    if(c.surf===3&&c.v>15&&!b._gr&&!b.dnf&&b.fin==null){b._gr=1;if(b===W.follow||standings().indexOf(b)<5)Comm.say('gravel',{a:sur(b)},3)}else if(c.surf===0)b._gr=0;
    if(!b.dnf&&b.dmg>(b.me?110:85)&&sel.dmg!=='off'){b.dnf=true;b.dnfT=W.t;Comm.say('out',{a:sur(b)},4)}
  }
  if(state==='wrace'&&!W.Q)for(let n=0;n<W.bots.length;n++)if((W.n+n)%24===0)carSys(W.bots[n]);
  collide();if(W.n%8===0)debrisStep();
  if(state==='wrace'){if(W.Q)qTick();else{stewards(PDT);raceCtl(PDT)}}
  if(W.n%4===0)recStep();
  if(W.n++%2===0)for(const b of W.bots)if(!b.gone&&Math.hypot(b.c.x-camera.position.x,b.c.z-camera.position.z)<140)emitFor(b.c);
  if(state==='wrace'&&W.leaderDone!=null){const live=W.bots.filter(b=>!b.dnf&&b.fin==null);if(!live.length||W.t-W.leaderDone>100){state='wdone';setTimeout(()=>{if(state==='wdone'&&W)showClass()},2500)}}
}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
// the tower alternates between the gap to the leader and the gap to the car in front; tapping its label holds one
let gapSel=0;const gapInt=()=>gapSel?gapSel===2:Math.floor(W.rt/10)%2===1;
function gapTxt(b,i,S){const iv=gapInt(),ld=S[iv&&i?i-1:0];if(b.dnf)return b.dq?'DSQ':'DNF';if(b.ps>=2)return 'PIT';if(i===0)return b.fin!=null?'Winner':'Leader';
  if(b.fin!=null&&ld.fin!=null)return b.finL<ld.finL?`+${ld.finL-b.finL} lap${ld.finL-b.finL>1?'s':''}`:'+'+(b.fin-ld.fin).toFixed(3);const dl=ld.prog-b.prog;return dl>T.L?`+${Math.floor(dl/T.L)} lap`:'+'+Math.max(0,iv?b.gap-ld.gap:b.gap).toFixed(3)}
function updTower(){if(W.Q)return qTower();flagUI();
  const S=standings(),lap=clamp(S[0].lapsDone+1,1,W.laps);
  const tw=$('#tower');tw.classList.toggle('many',S.length>12);setRows(tw,[towerHd(`Lap ${lap}/${W.laps}`,clock(W.t)),...W.fl.txt?[[`<div class="flg ${W.fl.cls}">${W.fl.txt}</div>`,'','']]:[],[`<button id="gapB" aria-label="Change gap display"><span>${gapInt()?'Gap to car ahead':'Gap to leader'}</span><small>${gapSel?'Held':'Auto'}</small></button>`,'',''],
    ...S.map((b,i)=>towerRow(b,i,(b===W.follow?'f':'')+(b.dnf?' out':''),W.fastest&&W.fastest.b===b,b.order?`<em>${b.order.k==='dt'?'DT':'SG'}</em>`:b.pen?`<em>+${b.pen}s</em>`:b.blue&&!b.dnf?'<em class="bl">BLUE</em>':b.dents.length&&(b.wing||b.need)?'<em class="d">DMG</em>':'',gapTxt(b,i,S)))]);
  // keep the followed driver in view when the list is longer than the panel
  const fi=S.indexOf(W.follow),at=fi+'/'+tw._r.length;if(at!==W.twF){W.twF=at;const r=tw.scrollHeight>tw.clientHeight+4&&tw.querySelectorAll('button[data-b]')[fi];if(r)tw.scrollTop=r.offsetTop-tw.clientHeight/2}
}
function updCap(){if(E)updEng();if(W.Q)return qCap();if(driving())return meCap();const b=W.follow,c=b.c,p=standings().indexOf(b)+1;
  const st=W.story,sh=W.shot,lb=!W.auto?'':sh&&sh.rp?'Replay':sh&&sh.type==='onboard'?'Onboard':st&&st.car===b?({battle:st.other?`Battle for P${Math.max(1,Math.min(p,standings().indexOf(st.other)+1))}`:'',leader:'Race leader',incident:'Incident',start:'Race start',runner:'',pit:'Pit stop'}[st.type]||''):'';
  $('#wcap').innerHTML=(lb?`<span class="lbl">${lb}</span>`:'')+`<span class="pos">P${p}</span><i class="bar" style="background:${hex(b.liv.a)}"></i><span><b>${b.name}</b><small>${b.tire.name} · ${Math.round(c.T)}°C · ${Math.round((c.wear||0)*100)}% worn${b.wing?' · Wing gone':b.need?' · Damaged':''}${b.dnf?' · Out':''}${b.best?' · Best '+fmt(b.best):''}</small></span><span class="kph num">${Math.round((sh&&sh.rp&&c._v?Math.hypot(...c._v):c.v)*3.6)}<small>km/h</small></span>`}
function updWctl(){if(!W)return;$('#wcamN').textContent=W.auto?(W.camLabel||CAMN[0]):CAMN[Math.max(0,W.cam)];$('#wdirN').textContent=W.auto?'Auto':'Manual'}
function wMap(){const p=pathOf(T,150,10);W.mapF=p.f;$('#wmap').innerHTML=`<path d="${p.d}"/><path id="wyel" d=""/><circle id="wsc" r="0" fill="#ffd319" stroke="#14151c" stroke-width="2"/>`+W.bots.map((b,i)=>`<circle id="wd${i}" r="4.5" fill="${hex(b.liv.a)}" stroke="#fff" stroke-width="1"/>`).join('');W.bots.forEach((b,i)=>b.dot=document.getElementById('wd'+i))}
function resTab(k){$('#wseg').innerHTML=[['res','Results'],['st','Stats'],['ch','Lap chart']].map(([q,n])=>`<button data-r="${q}" aria-pressed="${q===k}">${n}</button>`).join('');$('#wtab').hidden=k!=='res';$('#wst').hidden=k!=='st';$('#wch').hidden=k!=='ch'}
$('#wseg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)resTab(b.dataset.r)});
const seeCol=l=>{const L=h=>((h>>16)*.3+(h>>8&255)*.59+(h&255)*.11);return hex(L(l.a)>70?l.a:L(l.b)>70?l.b:0xffffff)};
function raceStats(S){const stops=W.stopL||[],me=W.me||W.eng,clean=b=>(b.lapL||[]).filter(l=>!l.p),avg=b=>{const L=clean(b);return L.length?L.reduce((a,l)=>a+l.t,0)/L.length:null},gain=b=>b.dnf?0:b.grid-(S.indexOf(b)+1),kmh=b=>Math.round((b.vmax||0)*3.6),mx=(f,L=S)=>L.reduce((a,b)=>f(b)>f(a)?b:a,L[0]),sg=v=>v>0?'+'+v:v<0?'−'+-v:'0',pl=(n,w)=>`${n} ${w}${n===1?'':w==='pass'?'es':'s'}`;
  const tires=b=>{const L=stops.filter(x=>x.b===b);return (L.length?[L[0].f,...L.map(x=>x.t)]:[b.tire]).map(t=>`<i class="tl" style="border-color:${t.col}">${t.id}</i>`).join(' ')};let h='';
  if(me){const st=stops.filter(x=>x.b===me),a=avg(me),i=S.indexOf(me);
    h+=`<h3>${W.eng?me.name:'Your race'}</h3><div class="sg">`+[[me.dnf?'Out':'P'+(i+1),`from P${me.grid}`],[sg(gain(me)),'places gained'],[me.ov||0,`${(me.ov||0)===1?'pass':'passes'} made, ${me.lost||0} lost`],[me.best?fmt(me.best):'–',me.best&&W.fastest?(W.fastest.b===me?'best lap, fastest of all':`best lap, +${(me.best-W.fastest.t).toFixed(3)}`):'best lap'],[a?fmt(a):'–','average clean lap'],[kmh(me),'km/h top speed'],[me.led||0,(me.led||0)===1?'lap led':'laps led'],[st.length,st.length?`${st.length===1?'stop':'stops'}, ${st.reduce((q,x)=>q+x.s,0).toFixed(1)} s still`:'stops'],[me.hitN||0,(me.hitN||0)===1?'contact':'contacts'],[(me.penT||0)+' s','penalties']].map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join('')+`</div><p>Tires used: ${tires(me)}</p>`}
  const run=S.filter(b=>!b.dnf),dod=mx(b=>(b.dnf?-99:0)+gain(b)*1.4+(b.ov||0)*.8+(b===S[0]?5:S.indexOf(b)<3?2.5:0)+(W.fastest&&W.fastest.b===b?2:0)-(b.penT||0)*.3-(b.hitN||0)*.5),fs=stops.length?stops.reduce((a,x)=>x.s<a.s?x:a):null,cl=run.length?mx(gain,run):S[0],ov=mx(b=>b.ov||0),tp=mx(kmh),ld=mx(b=>b.led||0),sm=run.filter(b=>clean(b).length>2).map(b=>{const m=avg(b);return [b,Math.sqrt(clean(b).reduce((a,l)=>a+(l.t-m)**2,0)/clean(b).length)]}).sort((a,b)=>a[1]-b[1])[0];
  const A=[['Driver of the day',dod,`P${dod.grid} to P${S.indexOf(dod)+1}`],W.fastest&&['Fastest lap',W.fastest.b,fmt(W.fastest.t)],ov.ov&&['Most passes',ov,pl(ov.ov,'pass')],gain(cl)>0&&['Biggest climber',cl,sg(gain(cl))+' places'],ld.led&&['Most laps led',ld,`${ld.led} of ${W.laps}`],['Top speed',tp,kmh(tp)+' km/h'],fs&&['Quickest stop',fs.b,fs.s.toFixed(2)+' s'],sm&&['Most consistent',sm[0],'± '+sm[1].toFixed(2)+' s a lap']].filter(Boolean);
  h+='<h3>Awards</h3><div class="aw">'+A.map(([n,b,v])=>`<span>${n}</span><b>${b.name}</b><em>${v}</em>`).join('')+'</div>';
  h+='<h3>The race</h3><div class="sg">'+[[W.lc||0,(W.lc||0)===1?'lead change':'lead changes'],[S.reduce((a,b)=>a+(b.ov||0),0),'passes'],[stops.length,'pit stops'],[W.contacts||0,'contacts'],[S.filter(b=>b.dnf).length,'retired'],[(W.fl.n||0)+(W.red||0),'safety cars and red flags']].map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join('')+'</div>';
  h+='<h3>Every driver</h3><div class="stt"><table><thead><tr><th>Driver</th><th>Gained</th><th>Passes</th><th>Average lap</th><th>Top km/h</th><th>Led</th><th>Tires</th></tr></thead><tbody>'+S.map((b,i)=>`<tr class="${b===me?'you':''}"><td>${b.dnf?'–':i+1} ${b.name}</td><td>${b.dnf?'out':sg(gain(b))}</td><td>${b.ov||0}</td><td>${avg(b)?fmt(avg(b)):'–'}</td><td>${kmh(b)}</td><td>${b.led||0}</td><td>${tires(b)}</td></tr>`).join('')+'</tbody></table></div>';$('#wst').innerHTML=h;
  // where everybody was at the end of every lap
  const n=S.length,LP=W.laps,X=l=>34+l/LP*(640-34-52),Y=p=>16+(p-1)*(n>14?17:22),Hh=Y(n)+34,ord=me?[...S.filter(b=>b!==me),me]:S;
  $('#wch').innerHTML=`<svg viewBox="0 0 640 ${Hh}" role="img" aria-label="Position of every car at the end of each lap">`+Array.from({length:n},(_,i)=>`<text x="22" y="${Y(i+1)+4}" fill="#a3a8b6" font-size="12" text-anchor="end">${i+1}</text>`).join('')+Array.from({length:Math.min(LP,12)+1},(_,k)=>Math.round(k*LP/Math.min(LP,12))).map(l=>`<path d="M${X(l)} 8V${Y(n)+8}" stroke="rgba(255,255,255,.07)"/><text x="${X(l)}" y="${Hh-8}" fill="#a3a8b6" font-size="12" text-anchor="middle">${l||'Grid'}</text>`).join('')+ord.map(b=>{const P=b.pl||[b.grid],q=[];for(let l=0;l<P.length;l++)if(P[l])q.push([X(l),Y(P[l])]);const e=q[q.length-1],m=b===me;return `<path d="M${q.map(v=>v[0].toFixed(1)+' '+v[1]).join('L')}" fill="none" stroke="${m?'#ffd319':seeCol(b.liv)}" stroke-width="${m?4.5:2}" stroke-linejoin="round" opacity="${me&&!m?.6:1}"/>${b.dnf?`<text x="${e[0]+5}" y="${e[1]+4}" fill="#ff8a7a" font-size="12" font-weight="700">✕ ${b.code}</text>`:`<circle cx="${e[0]}" cy="${e[1]}" r="${m?5:3}" fill="${m?'#ffd319':seeCol(b.liv)}"/><text x="${e[0]+9}" y="${e[1]+4}" fill="${m?'#ffd319':'#f5f6f8'}" font-size="12" font-weight="${m?900:600}">${b.code}</text>`}`}).join('')+'</svg><p>'+(me?'Yours is yellow.':'')+'</p>'}
function showClass(){stewards(0,true);const S=standings();award(S);$('#wres').hidden=false;
  $('#wrt').textContent=`${circ().name}, ${circ().ct} · ${WEATHER[sel.weather].name} · ${W.laps} laps`;
  $('#wwin').textContent=`${S[0].name} wins`;if(W.fastest)$('#wrt').textContent+=` · Fastest lap ${W.fastest.b.name} ${fmt(W.fastest.t)}`;
  $('#wtab').innerHTML='<table><thead><tr><th>Pos</th><th>Driver</th><th>Tire</th><th>Time</th><th>Best lap</th></tr></thead><tbody>'+S.map((b,i)=>`<tr${b.me||b.eng?' class="you"':''}><td>${b.dnf?'—':i+1}</td><td><i class="bar" style="background:${hex(b.liv.a)}"></i>${b.name} <small>${b.liv.n} · from P${b.grid}${b.penT?` · +${b.penT}s pen`:''}</small></td><td><span class="tl" style="border-color:${b.tire.col}">${b.tire.id}</span></td><td class="num">${b.dnf?b.dq?'DSQ':'DNF':i===0&&b.fin!=null?fmt(b.fin):b.fin!=null&&b.finL===S[0].finL?'+'+(b.fin-S[0].fin).toFixed(3):b.fin!=null?`+${S[0].finL-b.finL} lap${S[0].finL-b.finL>1?'s':''}`:'+'+Math.max(1,Math.floor((S[0].prog-b.prog)/T.L))+' lap'}</td><td class="num${W.fastest&&W.fastest.b===b?' fl':''}">${b.best?fmt(b.best):'—'}</td></tr>`).join('')+'</tbody></table>'+seasonHTML();
  if(W.eng){const b=W.eng,p=S.indexOf(b)+1;$('#wwin').textContent=b.dq?`${b.name} is disqualified`:b.dnf?`${b.name} is out of the race`:p===1?`${b.name} wins for you!`:`${b.name} finished P${p}`;$('#wrt').textContent+=` · Started P${b.grid} · ${b.stops||0} ${b.stops===1?'stop':'stops'} · Confidence ${E?Math.round(E.mood*100):60}%`}
  if(W.me){const p=S.indexOf(W.me)+1;$('#wwin').textContent=W.me.dq?'You were disqualified':W.me.dnf?'You crashed out':p===1?'You win!':`You finished P${p}`}
  W.S=S;raceStats(S);resTab('res');
  {const me=$('#wtab .you');if(me)me.scrollIntoView({block:'center'})}
  $('#wagain').textContent=W.champ?(DB.season.round>=rounds()?'New season':'Next round'):'Race again (F)'}
// Broadcast director: elevated trackside cameras at corners hand the car on as it passes them, stories
// last 15-25 s (leader, closest battles near the front, the odd midfield runner), with occasional onboard,
// rear-facing and helicopter shots, and a cut to the nearest camera for any big incident.
// Each camera is raised until it can see the stretch of track it covers, and any trees still in the way are cleared.
function visible(cam,x,z,list){const dx=x-cam.x,dz=z-cam.z,L2=dx*dx+dz*dz||1,ty=T.E(x,z)+.8;
  for(let t=.12;t<.9;t+=.11)if(groundAt(cam.x+dx*t,cam.z+dz*t)>cam.y+(ty-cam.y)*t-.2)return false;
  for(const o of list||OBS){if(o.off)continue;const ox=o.x-cam.x,oz=o.z-cam.z;if(Math.abs(ox)>520||Math.abs(oz)>520)continue;const t=(ox*dx+oz*dz)/L2;if(t<=0||t>=1)continue;
    const px=ox-dx*t,pz=oz-dz*t;if(px*px+pz*pz>o.r*o.r)continue;if(o.h>cam.y+(ty-cam.y)*t)return false}
  return true}
const visC=(k,c)=>{const o=EO;EO=upAt(c,c.x,c.z);const v=visible(k,c.x,c.z);EO=o;return v},bkSide=(i,sd)=>T.bk&&T.bk[i]?-Math.sign(T.bk[i]):sd;
const ZM=new THREE.Matrix4().makeScale(0,0,0);
function clearView(cam,x,z,list){const dx=x-cam.x,dz=z-cam.z,L2=dx*dx+dz*dz||1,ty=T.E(x,z)+.8;
  for(const o of list){if(o.off||!o.inst)continue;const ox=o.x-cam.x,oz=o.z-cam.z;const t=(ox*dx+oz*dz)/L2;if(t<=0||t>=1)continue;
    const px=ox-dx*t,pz=oz-dz*t;if(px*px+pz*pz>o.r*o.r||o.h<=cam.y+(ty-cam.y)*t)continue;
    o.off=true;o.inst.setMatrixAt(o.i,ZM);o.inst.instanceMatrix.needsUpdate=true;if(o.trunk){o.trunk.setMatrixAt(o.j??o.i,ZM);o.trunk.instanceMatrix.needsUpdate=true}}}
function buildCams(){
  const N=T.N,raw=[],gap=T.street?2.2:8;
  // no camera stands right behind a floodlight mast: slide it along the track until there is room
  const clearOf=(i0,sd,g)=>{let bi=i0,bd=-1;for(const d of[0,3,-3,6,-6,9,-9]){const i=((i0+d)%N+N)%N,o=sd*((sd>0?T.wOR:T.wOL)[i]+g),x=T.X[i]+T.nx[i]*o,z=T.Z[i]+T.nz[i]*o,m=T.mast||[];let q=1e9;for(let k=0;k<m.length;k+=3)q=Math.min(q,Math.hypot(m[k]-x,m[k+2]-z));if(q>24)return i;if(q>bd){bd=q;bi=i}}return bi};
  for(let i=0;i<N;i++){const k=Math.abs(T.k[i]);if(k<1/160||k<Math.abs(T.k[(i+1)%N])||k<Math.abs(T.k[(i-1+N)%N]))continue;
    const sd=bkSide((i-6+N)%N,T.k[i]>0?-1:1),j=clearOf((i-6+N)%N,sd,gap),o=sd*((sd>0?T.wOR:T.wOL)[j]+gap);raw.push({s:T.S[j],x:T.X[j]+T.nx[j]*o,z:T.Z[j]+T.nz[j]*o})}
  for(let i0=0;i0<N;i0+=Math.round(110/T.ds)){const sd=bkSide(i0,i0%2?1:-1),i=clearOf(i0,sd,gap+1),o=sd*((sd>0?T.wOR:T.wOL)[i]+gap+1);raw.push({s:T.S[i],x:T.X[i]+T.nx[i]*o,z:T.Z[i]+T.nz[i]*o,str:1})}
  raw.sort((a,b)=>(a.str||0)-(b.str||0));const pick=[];
  // a camera that lands on a building or grandstand goes on its roof
  for(const k of raw){k.roof=0;for(const o of OBS)if(!o.inst&&(o.x-k.x)**2+(o.z-k.z)**2<(o.r+2)**2)k.roof=Math.max(k.roof,o.h+3);
    if(pick.every(q=>Math.abs(((q.s-k.s)%T.L+T.L*1.5)%T.L-T.L/2)>(T.street?85:150)))pick.push(k)}
  const out=[];
  for(const k of pick){const loc=OBS.filter(o=>Math.abs(o.x-k.x)<420&&Math.abs(o.z-k.z)<420),pts=[];for(let d=-250;d<=110;d+=12){const s=((k.s+d)%T.L+T.L)%T.L,i=Math.round(s/T.ds)%N;pts.push([T.X[i]+T.nx[i]*T.lo[i],T.Z[i]+T.nz[i]*T.lo[i],T.bk?T.bh(i,T.lo[i]):0])}const see=p=>{EO=p[2];const v=visible(k,p[0],p[1],loc);EO=0;return v};
    let bh=12+T.E(k.x,k.z),bf=-1;
    const by=T.E(k.x,k.z);for(const h of[...[11,14,19,26,34].map(h=>h+by),k.roof].filter(h=>h>=k.roof&&h>by)){k.y=h;let v=0;for(const p of pts)if(see(p))v++;const fr=v/pts.length;if(fr>bf+.04){bf=fr;bh=h}if(fr>=.92)break}
    k.y=bh;if(bf<.99)for(const p of pts){EO=p[2];clearView(k,p[0],p[1],loc);EO=0}
    let v=0;for(const p of pts)if(see(p))v++;if(v/pts.length>=.7)out.push(k)}
  return (out.length?out:pick).sort((a,b)=>a.s-b.s);
}
function relS(a,b){let r=((a-b)%T.L+T.L)%T.L;if(r>T.L/2)r-=T.L;return r}
function camFor(c){const L=W.cams.map(k=>[relS(k.s,c.s),k]).filter(a=>a[0]>=20&&a[0]<=300).sort((a,b)=>a[0]-b[0]);for(const [,k] of L)if(visC(k,c))return k;return bestVisCam(c)}
function tvOr(type,car,min,max){const k=camFor(car.c);if(k)return setShot('tv',car,k,min,max);if(W.rt-W.lastHeli>28){W.lastHeli=W.rt;return setShot('heli',car,null,6,8)}setShot(W.shot&&W.shot.type==='chase'?'onboard':'chase',car,null,6,8)}
function bestVisCam(c){let best=null,br=1e9;for(const k of W.cams){const r=relS(k.s,c.s);if(r<-80||r>300)continue;const sc=Math.abs(r-40);if(sc<br&&visC(k,c)){br=sc;best=k}}return best}
const CAML={tv:'TV camera',chase:'Chase',onboard:'Onboard',heli:'Helicopter',rear:'Rear onboard'};
/* ---------------- replays: the last 16 seconds of every car, played back slowly from the best camera ---------------- */
function recStep(){if(W.eng||W.me||W.sp>1||state!=='wrace')return;const R=W.rec||(W.rec=[]),n=W.bots.length,o=R.length>=480?R.shift():{t:0,a:new Float32Array(n*4)};o.t=W.t;for(let i=0;i<n;i++){const c=W.bots[i].c;o.a[i*4]=c.x;o.a[i*4+1]=c.z;o.a[i*4+2]=c.h;o.a[i*4+3]=c.idx}R.push(o)}
function noteEv(k,a,b,pr){if(W.eng||W.me||W.shot&&W.shot.rp)return;const e=W.ev;if(e&&W.t-e.t<9&&e.pr>=pr)return;W.ev={k,a,b,pr,t:W.t}}
function rpAt(b,t,R=W.rec){const i=W.bots.indexOf(b);if(!R||!R.length||t<R[0].t)return null;let k=Math.min(R.length-2,Math.floor((t-R[0].t)/(PDT*4)));k=Math.max(0,k);while(k<R.length-2&&R[k+1].t<t)k++;while(k>0&&R[k].t>t)k--;
  const p=R[k],q=R[k+1]||p,dt=q.t-p.t,u=dt>0?clamp((t-p.t)/dt,0,1):0,A=p.a,Z=q.a,j=i*4,vx=dt?(Z[j]-A[j])/dt:0,vz=dt?(Z[j+1]-A[j+1])/dt:0;let dh=Z[j+2]-A[j+2];while(dh>Math.PI)dh-=6.28319;while(dh<-Math.PI)dh+=6.28319;
  const far=vx*vx+vz*vz>2e4;return {x:far?A[j]:A[j]+(Z[j]-A[j])*u,z:far?A[j+1]:A[j+1]+(Z[j+1]-A[j+1])*u,h:A[j+2]+dh*u,idx:Math.round(A[j+3])%T.N,v:far?[0,0]:[vx,vz]}}
function startReplay(){const e=W.ev;if(!e||W.eng||W.me||W.sp>1||state!=='wrace')return false;const d=W.t-e.t;if(d<3.2)return false;W.ev=null;
  if(d>12.5||W.rt-(W.rpT??-99)<(e.k==='hit'?22:42)||W.fl.m==='red'||e.a.gone||e.b&&e.b.gone||W.incident&&!W.incident.done||!W.rec||W.rec[0].t>e.t-2.6)return false;
  const at=rpAt(e.a,e.t);if(!at)return false;at.s=T.S[at.idx];const ks=W.cams.filter(q=>{const r=relS(q.s,at.s);return r>-40&&r<230&&visC(q,at)}).sort((a,b)=>Math.abs(relS(a.s,at.s)-55)-Math.abs(relS(b.s,at.s)-55));const k=ks[0];if(!k)return false;
  const mx=Math.min(W.t-.3,e.t+3.2),rp={e,rec:W.rec,t:e.t-2,end:Math.min(mx,e.t+1.4),max:mx,sp:.6,cl:[]};W.rec=[];W.rpT=W.rt;W.rpPend=1;Comm.q=Comm.q.filter(x=>x.pri>=5);Comm.reply=null;
  wipe(()=>{W.rpPend=0;if(e.a.gone||e.b&&e.b.gone)return;if(e.k==='hit')for(const b of[e.a,e.b])if(b&&(b.dents.length||b.dmg>0)){const m=makeCar(b.liv,0,b.tire.col);m.g.visible=false;scene.add(m.g);rp.cl.push([b,m])}
    W.story={type:'replay',car:e.a,other:e.b,t0:W.rt,len:1};if(e.k==='pass'&&Math.random()<.25)setShot('onboard',e.a,null,0,99);else setShot('tv',e.a,k,0,99);W.shot.rp=rp;W.camLabel='Replay';updWctl();updCap();Comm.replay(e.k==='hit'?'rpHit':'rpPass',{a:sur(e.a),b:e.b?sur(e.b):''})});return true}
function rpFrame(rp,dt){rp.t=Math.min(rp.max,rp.t+dt*rp.sp);const pre=rp.t<rp.e.t;if(rp.cl.length)hideDebris(pre);for(const [b,m] of rp.cl){m.g.visible=pre;b.m.g.visible=!pre&&!b.gone;if(pre){const q=rpAt(b,rp.t,rp.rec);if(q){const g={rx:q.x,rz:q.z,rh:q.h,idx:q.idx,aT:0,aB:0,vF:0,w:0,surf:0};poseCar(m,g,dt)}}}}
function rpPose(b,rp){const q=rpAt(b,rp.t,rp.rec),c=b.c;if(!q)return false;c.rx=q.x;c.rz=q.z;c.rh=q.h;c._i=c.idx;c.idx=q.idx;c._v=q.v;return true}
// quick and to the point: one clip, one remark. It runs on for a moment if he has not quite finished, and never longer than that
function stepReplay(rp){if(rp.bail||rp.t>=rp.max||rp.t>=rp.end&&!(Comm.on&&(W.sp||1)<=2&&(Comm.busy||Comm.q.some(x=>/^rp/.test(x.key)))))wipe(endReplay)}
// a replay is on its way: small talk waits and the expert saves his point for it
const rpDue=()=>{const e=W&&W.ev,d=e?W.t-e.t:99;return !!e&&!W.eng&&!W.me&&W.auto&&(W.sp||1)<=1&&d<9&&W.rt-(W.rpT??-99)>(e.k==='hit'?22:42)-4};
function endReplay(){const sh=W&&W.shot,rp=sh&&sh.rp;if(!rp)return;rp.cl.forEach(([b,m])=>{scene.remove(m.g);disposeTree(m.g);b.m.g.visible=!b.gone});hideDebris(false);sh.rp=null;W.rpT=W.rt;W.story=pickStory();tvOr('tv',W.story.car,6,16);updCap()}
let wipeT=0;function wipe(fn){if(wipeT)return;const w=W,e=$('#wipe');e.classList.remove('go');void e.offsetWidth;e.classList.add('go');wipeT=setTimeout(()=>{wipeT=0;if(W===w&&state[0]==='w')fn()},270);setTimeout(()=>e.classList.remove('go'),700)}
/* ---------------- the camera above the driver's head, and the graphics F1 lays over the halo ---------------- */
const TUP=new THREE.Vector3();
function tilt(c,h,on=1){if(!on||c.rsl==null){TUP.set(0,1,0);return camera.up.copy(TUP)}TUP.set(-c.rsl*Math.cos(h),1,c.rsl*Math.sin(h)).normalize();camera.up.copy(TUP)}
function tCam(c,x,z,h,sp){const s=Math.sin(h),k=Math.cos(h),y=(c.ry??T.E(x,z))+(c.kl||0),p=c.psl||0;tilt(c,h);const u=1.16;camera.position.set(x-s*.42+TUP.x*u,y+TUP.y*u-p*.42,z-k*.42+TUP.z*u);look.set(x+s*20+TUP.x*.62,y+.62+p*20,z+k*20+TUP.z*.62);camera.fov=(innerWidth<innerHeight?74:58)+sp*6}
const HA='M-196,70 C-170,-8 -70,-34 0,-34 C70,-34 170,-8 196,70';
function haloHUD(c,dt){const e=$('#halo'),on=!!c;if(e._on!==on){e._on=on;e.toggleAttribute('hidden',!on);document.body.classList.toggle('tcam',on)}if(!on)return;
  if(!e.firstChild)e.innerHTML=`<path d="${HA}" fill="none" stroke="rgba(12,13,19,.82)" stroke-width="46" stroke-linecap="round"/><path id="hB" d="M-196,70 C-170,-8 -70,-34 0,-34" fill="none" stroke="#ff1e3c" stroke-width="7" pathLength="100" transform="translate(0,17)"/><path id="hT" d="M196,70 C170,-8 70,-34 0,-34" fill="none" stroke="#1fd26a" stroke-width="7" pathLength="100" transform="translate(0,17)"/>`+Array.from({length:15},(_,i)=>{const u=(i-7)/7,x=u*92,y=-51+u*u*13;return `<circle class="hr" cx="${x}" cy="${y}" r="4"/>`}).join('')+'<text id="hG" x="0" y="-16" text-anchor="middle" font-size="31" fill="#fff"></text><text id="hS" x="-62" y="-11" text-anchor="middle" font-size="24" fill="#fff" transform="rotate(-9 -62 -11)"></text><text x="-112" y="5" text-anchor="middle" font-size="11" fill="#a3a8b6" transform="rotate(-20 -112 5)">km/h</text><text id="hE" x="64" y="-11" text-anchor="middle" font-size="16" transform="rotate(9 64 -11)"></text><text id="hD" x="116" y="6" text-anchor="middle" font-size="13" transform="rotate(20 116 6)"></text><text x="-160" y="38" text-anchor="middle" font-size="10" fill="#ff8b9a" transform="rotate(-48 -160 38)">BRAKE</text><text x="160" y="38" text-anchor="middle" font-size="10" fill="#7be8a6" transform="rotate(48 160 38)">GAS</text>';
  const H=innerHeight,tf=Math.tan(camera.fov/114.6),px=H/2/tf,k=clamp(px*.38/196,.5,Math.min(2,innerWidth/490)),v=camera.view&&camera.view.enabled?camera.view:null,cy=H/2+px*.31-(v?v.offsetY:0)+34*k,cx=innerWidth/2-(v?v.offsetX:0);
  const key=[cx,cy,k].map(q=>q.toFixed(1)).join();if(e._k!==key){e._k=key;Object.assign(e.style,{width:460*k+'px',height:190*k+'px',left:cx-230*k+'px',top:cy-74*k+'px'})}
  e._t=(e._t||0)+((c.thr||0)-(e._t||0))*Math.min(1,dt*18);e._b=(e._b||0)+(clamp((c.aB||0)/(MU0*G*(1+DF*c.v*c.v)*.8),0,1)-(e._b||0))*Math.min(1,dt*18);
  const [g,r]=gearRpm(c.v),n=Math.round((r-.42)/.58*15),t=Math.round(e._t*25)*4,b=Math.round(e._b*25)*4,st=[g,Math.round(c.v*3.6),n,t,b,c.aero,c.ers>1].join();if(e._s===st)return;e._s=st;
  $('#hT').setAttribute('stroke-dasharray',`${t} 200`);$('#hB').setAttribute('stroke-dasharray',`${b} 200`);$('#hG').textContent=c.v<1?'N':g;$('#hS').textContent=Math.round(c.v*3.6);
  $('#hD').textContent='AERO';$('#hD').setAttribute('fill',c.aero?'#1fd26a':'#565b6b');$('#hE').textContent='BOOST';$('#hE').setAttribute('fill',c.ers>1?'#ffd319':'#565b6b');
  e.querySelectorAll('.hr').forEach((q,i)=>q.setAttribute('fill',i<n?(i<5?'#1fd26a':i<10?'#ff1e3c':'#6a4dff'):'#24342b'))}
function setShot(type,car,cam,min,max){W.shot={type,car,cam,t0:W.rt,min,max};W.follow=car;W.snap=true;W.cam=TYPES.indexOf(type);W.camLabel=CAML[type];updWctl()}
function tvDone(sh,age,man){const c=sh.car.c,r=relS(sh.cam.s,c.s),d=Math.hypot(sh.cam.x-c.x,sh.cam.z-c.z);return((r<-110||d>360)&&age>=(man?0:sh.min))||age>sh.max+8}
function pickStory(){
  if(W.eng&&!W.eng.dnf&&!W.eng.gone&&W.eng.fin==null){const S=running(),i=S.indexOf(W.eng),b=W.eng,o=S[i-1]&&b.gap-S[i-1].gap<1.2?S[i-1]:null;return {type:o?'battle':'runner',car:b,other:o,t0:W.rt,len:20}}
  const S=standings().filter(b=>!b.dnf&&!b.gone&&b.fin==null),len=15+Math.random()*10;
  if(!S.length)return {type:'leader',car:standings().find(b=>!b.gone)||W.bots[0],t0:W.rt,len};
  let bi=-1,bs=0;
  for(let i=1;i<S.length;i++){const iv=S[i].gap-S[i-1].gap;if(iv<1&&!S[i].ps&&!S[i-1].ps&&S[i-1].prog-S[i].prog<T.L){const sc=(1-iv)*1.4+(1-i/S.length)*2.2-(W.story&&W.story.car===S[i]?.6:0);if(sc>bs){bs=sc;bi=i}}}
  if(bi>0&&(W.sinceLeader<2||bs>2.6)){W.sinceLeader++;return {type:'battle',car:S[bi],other:S[bi-1],t0:W.rt,len}}
  W.sinceLeader=0;
  if(Math.random()<.22&&S.length>3)return {type:'runner',car:S[1+Math.floor(Math.random()*(S.length-1))],t0:W.rt,len};
  return {type:'leader',car:S[0],t0:W.rt,len};
}
function director(dt){
  W.rt+=dt;
  const sh=W.shot,age=W.rt-sh.t0;
  if(W.follow.gone)W.follow=standings().find(b=>!b.gone)||W.follow;
  if(!W.auto){const want=TYPES[Math.max(0,W.cam)];
    const mk=()=>{const k=camFor(W.follow.c)||bestVisCam(W.follow.c);if(k)setShot('tv',W.follow,k,0,1e9);else{setShot('chase',W.follow,null,0,1e9);W.cam=0}};
    if(sh.car!==W.follow||(sh.type!==want&&!(want==='tv'&&sh.type==='chase'&&age<3))){if(want==='tv')mk();else setShot(want,W.follow,null,0,1e9)}
    else if(want==='tv'&&((sh.type==='chase'&&age>=3)||(sh.type==='tv'&&tvDone(sh,age,true))))mk();
    return}
  if(sh.rp){if(state!=='wrace')endReplay();else stepReplay(sh.rp);return}
  if(!W.eng&&!W.me&&!W.finC&&W.leaderDone==null&&state==='wrace'){const l=running()[0];if(l&&W.laps*T.L-l.prog<330&&l.lapsDone>=0){W.finC=1;W.story={type:'leader',car:l,t0:W.rt,len:14};W.gridCam.y=11+T.E(W.gridCam.x,W.gridCam.z);setShot('tv',l,W.gridCam,7,14);return}}
  const inc=W.incident;
  if(inc&&!inc.done&&W.eng&&inc.a!==W.eng&&inc.b!==W.eng&&!W.eng.dnf&&W.eng.fin==null)inc.done=true;
  if(inc&&!inc.done&&W.eng&&inc.b===W.eng){inc.b=inc.a;inc.a=W.eng}
  if(inc&&!inc.done&&age>2.6){inc.done=true;W.story={type:'incident',car:inc.a,other:inc.b,t0:W.rt,len:7};{const k=bestVisCam(inc.a.c);if(k)setShot('tv',inc.a,k,5,12);else setShot('chase',inc.a,null,5,7)}return}
  const pe=W.pitEvent;if(pe&&W.eng&&pe.b!==W.eng&&W.eng.fin==null&&!W.eng.dnf)pe.done=true;if(pe&&!pe.done&&age>4&&!pe.b.gone){pe.done=true;W.story={type:'pit',car:pe.b,t0:W.rt,len:14};tvOr('tv',pe.b,8,16);return}
  let cut=sh.car.gone||(sh.car.dnf&&age>5);
  if(!cut)cut=sh.type==='tv'?tvDone(sh,age):age>=sh.max;
  if(!cut&&!(age>4&&W.ev&&W.ev.k==='hit'&&W.t-W.ev.t>4.5))return;
  if(!W.finC&&startReplay())return;
  if(!cut)return;
  if(!W.st2&&W.rt<45&&state==='wrace'&&!W.eng&&!W.me){W.st2=1;const S=running();if(S.length>3){W.story={type:'start',car:S[Math.min(3,S.length-1)],t0:W.rt,len:6};W.lastHeli=W.rt;setShot('heli',W.story.car,null,7,8);return}}
  const st=W.story;
  if(!st||W.rt-st.t0>st.len||st.car.gone||st.car.dnf||st.car.fin!=null||st.type==='incident'||st.type==='start'||st.type==='battle'&&(st.car.ps||st.other&&(st.other.ps||st.other.dnf||Math.abs(st.car.gap-st.other.gap)>2.2))){
    W.story=pickStory();const s2=W.story;
    if(s2.type==='battle'){const q=standings().indexOf(s2.other)+1;Comm.say('battle',{a:sur(s2.car),b:sur(s2.other),q,g:Math.max(.1,s2.car.gap-s2.other.gap).toFixed(1)},1)}
    else if(s2.type==='leader'&&Math.random()<.4){const S=standings().filter(o=>!o.dnf&&o.fin==null);if(S[1])Comm.say('leader',{a:sur(s2.car),g:Math.max(.1,S[1].gap-S[0].gap).toFixed(1)},1)}}
  const s3=W.story,car=s3.car,r=Math.random();
  if(sh.type==='tv'&&r<.18&&W.rt>20){
    if(s3.type==='battle'&&s3.other&&Math.random()<.45)setShot('rear',s3.other,null,6,8+Math.random()*2);
    else{setShot('onboard',car,null,6,6+Math.random()*3);Comm.say('onboard',{a:sur(car)},1)}}
  else if(sh.type==='tv'&&r<.27&&W.rt-W.lastHeli>45){W.lastHeli=W.rt;setShot('heli',car,null,7,7+Math.random()*3)}
  else tvOr('tv',car,6.5,18);
}
function wRender(dt){
  const drv=driving();if(drv)W.rt+=dt;else director(dt);
  poseSC();
  const dots=(W.dT=(W.dT||0)-dt)<=0;if(dots)W.dT=.06;
  const rp=!drv&&W.shot.rp;if(rp)rpFrame(rp,dt);
  for(const b of W.bots){if(b.gone)continue;const c=b.c,m=b.m;if(!rp||!rpPose(b,rp))rs(c);poseCar(m,c,dt);
    for(const w of m.wheels){w.sp.rotation.x+=clamp(c.vF/w.r,-16,16)*dt;w.st.rotation.y=(w.f?-(c.sa||0):0)+(w.toe||0)}
    m.flap.rotation.x=lerp(m.flap.rotation.x,c.aero?-.7:0,Math.min(1,dt*10));
    if(m.rl)m.rl.color.set(env.wet>0&&(performance.now()/250|0)%2?0xff2020:0x330000);
    if(dots&&b.dot&&W.mapF){dotAt(b.dot,W.mapF(c.x,c.z));setA(b.dot,'r',b===W.follow?6.5:4.5)}}
  const sh=drv?{type:'me',car:W.me}:W.shot,F=sh.car.c;if(F.rx==null)rs(F);
  const f={x:F.rx,z:F.rz,h:F.rh,v:F.v,idx:F.idx,vx:F.vx,vz:F.vz,slip:F.slip,thr:F.thr},snap=W.snap;W.snap=false;if(rp&&sh.rp===rp&&F._v){f.vx=F._v[0]*rp.sp;f.vz=F._v[1]*rp.sp}if(snap)camYaw=f.h;
  let d=f.h-camYaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;camYaw+=d*Math.min(1,dt*3);
  const cs=Math.sin(camYaw),cc=Math.cos(camYaw),sp=clamp(f.v/90,0,1);if(LAY.eng)camera.setViewOffset(innerWidth,innerHeight,innerWidth>=1100?95:0,LAY.eh*(sh.type==='onboard'?.75:.42),innerWidth,innerHeight);else camera.clearViewOffset();
  EO=upAt(F,f.x,f.z);const E=T.E;let vol=1,dop=1;
  if(drv)playerCam(F,dt,snap);
  else if(sh.type==='tv'){
    // broadcast framing: lead the car slightly, keep both cars of a battle in shot, zoom out instantly and in gently
    const bc=sh.cam,ld=.12;let tx=f.x+f.vx*ld,tz=f.z+f.vz*ld,span=6.5;
    const st=W.story,O=st&&st.car===sh.car&&st.other&&!st.other.gone?st.other.c:null;
    if(O){const ox=(O.rx??O.x)+O.vx*ld,oz=(O.rz??O.z)+O.vz*ld,sep=Math.hypot(ox-tx,oz-tz);if(sep<60){tx=(tx+ox)/2;tz=(tz+oz)/2;span=sep/2+6.5}}
    const dist=Math.max(5,Math.hypot(tx-bc.x,tz-bc.z)),need=span/dist*Math.max(1,1/camera.aspect),fv=clamp(2*Math.atan(need)*57.3,7,60);
    camera.position.set(bc.x,bc.y,bc.z);
    const ty=E(tx,tz)+.6;if(snap){W.lk.set(tx,ty,tz);W.fov=fv}else{W.lk.lerp(v3.set(tx,ty,tz),Math.min(1,dt*14));W.fov=fv>W.fov?fv:W.fov+(fv-W.fov)*Math.min(1,dt*2)}
    look.copy(W.lk);camera.fov=W.fov;
    // if something gets in the way, cut to a camera that can see the car
    if(rp)sh.blk=0;else if((W.vT=(W.vT||0)-dt)<=0){W.vT=.2;sh.blk=!visible(bc,f.x,f.z)}
    if(sh.blk){sh.bt=(sh.bt||0)+dt;if(sh.bt>.6&&W.rt-sh.t0>2.6){const k=bestVisCam(F);if(k&&k!==bc)setShot('tv',sh.car,k,4,18);else setShot('chase',sh.car,null,5,8)}}else sh.bt=0}
  else if(sh.type==='heli'){const i=f.idx;const hb=T.street?26:62,hs=T.street?14:40;v3.set(f.x-T.tx[i]*hb+T.nx[i]*hs,(T.street?92:74)+E(f.x,f.z),f.z-T.tz[i]*hb+T.nz[i]*hs);if(snap){camera.position.copy(v3);W.lk.set(f.x,E(f.x,f.z),f.z)}else{camera.position.lerp(v3,Math.min(1,dt*1.4));const l=W.lk;l.x+=f.vx*dt;l.z+=f.vz*dt;l.lerp(v3.set(f.x,E(f.x,f.z),f.z),Math.min(1,dt*3))}look.copy(W.lk);camera.fov=30}
  else if(sh.type==='onboard')tCam(F,f.x,f.z,f.h,sp);
  else if(sh.type==='rear'){const s1=Math.sin(f.h),c1=Math.cos(f.h);camera.position.set(f.x-s1*.2,E(f.x,f.z)+1.62,f.z-c1*.2);look.set(f.x-s1*30,E(f.x-s1*30,f.z-c1*30)+.7,f.z-c1*30);camera.fov=50}
  else{v3.set(f.x-cs*9,Math.max(E(f.x,f.z)+3.2,E(f.x-cs*9,f.z-cc*9)+2),f.z-cc*9);if(snap)camera.position.copy(v3);else camera.position.lerp(v3,Math.min(1,dt*8));look.set(f.x+cs*6,E(f.x+cs*6,f.z+cc*6)+1,f.z+cc*6);camera.fov=58+sp*10}
  EO=0;if(sh.type==='rear')tilt(F,f.h);camera.lookAt(look);camera.up.set(0,1,0);camera.updateProjectionMatrix();if(rp)for(const b of W.bots)if(b.c._i!=null){b.c.idx=b.c._i;b.c._i=null}
  haloHUD(drv?(camMode===3&&!K.back?F:null):sh.type==='onboard'&&!rp?F:null,dt);
  sky.position.copy(camera.position);stars.position.copy(camera.position);sunSp.position.copy(camera.position).addScaledVector(SUNDIR,3000);
  sunAt(f.x,f.z);
  updParts(dt);if(rainLines.visible)updRain(dt,camera.position.x,camera.position.y,camera.position.z,f.vx,f.vz);
  W.towerT-=dt;if(W.towerT<=0){W.towerT=.25;updTower();updCap()}
  if(WX.dyn&&(WX.vt-=dt)<=0){WX.vt=.25;wxVisual()}if((WX.ft-=dt)<=0){WX.ft=1;updForecast()}
  Comm.tick();Info.tick(dt);
  if(!drv&&(sh.type==='tv'||sh.type==='heli')){const dx=f.x-camera.position.x,dz=f.z-camera.position.z,D=Math.hypot(dx,dz)||1,vr=(f.vx*dx+f.vz*dz)/D;dop=clamp(340/(340+vr),.72,1.4);vol=clamp(55/D,.3,1.25)}
  updDebris(dt);for(const b of W.bots)dmgSmoke(b,dt);if((W.rcT=(W.rcT||0)-dt)<=0){W.rcT=.5;drawRC()}
  if(W.me)meHUD(dt,drv);else if(!$('#prL').hidden||!$('#prR').hidden)$('#prL').hidden=$('#prR').hidden=true;
  // replays play under the commentary with no engine or tire noise, just a little air
  Snd.rp=!drv&&!!sh.rp;const [,rpm]=gearRpm(f.v);if(Snd.rp)Snd.update(4000,0,0,25,env.wet*.5,true,0);else Snd.update(state==='wlights'?(W.me&&playerInput().thr?10500:5000):4000+rpm*8000,f.thr||0,f.slip,f.v,env.wet,true,vol,dop);
  farCars();cullFar();renderer.render(scene,camera);
}
$('#tower').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!W)return;if(b.id==='gapB'){gapSel=(gapSel+1)%3;updTower();return}W.follow=W.bots[+b.dataset.b];W.auto=false;updWctl();updTower()});
$('#wcam').onclick=()=>{if(W){W.cam=(Math.max(0,W.cam)+1)%4;W.auto=false;updWctl()}};
$('#wdir').onclick=()=>{if(W){W.auto=!W.auto;if(W.auto)W.shot.t0=-99;updWctl()}};
$('#wcomb').onclick=()=>{Comm.on=!Comm.on;DB.opt.nocomm=!Comm.on;save();if(!Comm.on)Comm.stop();$('#wcomN').textContent=Comm.on?'On':'Off'};
$('#wspd').onclick=()=>{if(!W)return;W.sp=({1:2,2:4,4:8})[W.sp||1]||1;if(W.sp>2)Comm.stop();$('#wspdN').textContent=W.sp+'×'};$('#wmenu').onclick=()=>escKey();$('#wback').onclick=()=>showMenu();$('#wagain').onclick=()=>againRace();
$('#tP').addEventListener('pointerdown',e=>{e.preventDefault();if(W&&W.me)askPit()});

// the driver's own car in a race: battery on a button, and fuel, engine and brakes to look after
function sysHUD(dt,drv){const b=W.me,e=$('#sysr'),on=drv&&!W.Q&&!!b.cs;hide('#sysr',!on);if(!drv||W.Q){b.c.ers=1;return}
  if(b.bat==null)b.bat=.8;if(state==='wrace'&&!window.__auto){const S=standings(),i=S.indexOf(b),u=S[i-1],d=S[i+1],near=u&&!u.dnf&&b.gap-u.gap<1.3||d&&!d.dnf&&d.gap-b.gap<.8;
    const p=(near||b.bat>.95&&!b.dep||b.dep&&b.bat>.6)&&b.bat>(b.dep?0:.15)&&!b.ps&&!neutral()&&(b.c.thr||0)>.8&&b.c.v>50&&Math.abs(T.lk[b.c.idx])<1/300;b.dep=p;b.bat=clamp(b.bat+(p?-dt/26:dt/95),0,1);b.c.ers=p?1.05:1}
  if(!on||(W.syT=(W.syT||0)-dt)>0)return;W.syT=.12;const S=b.cs,f=S.mg,bad=Math.max(0,1-(b.c.bf||1));
  const h=`<div class="${f<-.02?'bad':f<.04?'wn':''}">Fuel<b>${f>=0?'+':'−'}${Math.abs(f).toFixed(2)} laps</b></div><div class="${S.eT>117?'bad':S.eT>112?'wn':''}">Engine<b>${Math.round(S.eT)}°C</b></div><div class="${bad>.04?'bad':S.bk>470||S.bw>.8?'wn':''}">Brakes<b>${Math.round(S.bk/10)*10}°C</b></div>`;
  if(e._h!==h){e._h=h;e.innerHTML=h}}
function sysRadio(b,say){const S=b.cs;if(!S)return;
  if(S.mg<-.03&&say('fuel','Radio: fuel is short. Lift before the braking zones',true));
  else if(S.eT>118&&say('hot','Radio: engine is hot. Get out of their dirty air'));
  else if((S.bw>.88||S.bk>580)&&say('brk','Radio: brakes are fading. Brake earlier',true));}

/* ---------------- broadcast graphics: what the pit walls are thinking, worked out from the live race ---------------- */
const Info={up:0,next:9,last:[],
  hide(){const e=$('#info');e.classList.remove('on');this.up=0},
  tick(dt){const live=!W.me&&!W.eng&&!W.Q&&state==='wrace'&&(W.sp||1)<=2&&W.leaderDone==null&&!DB.opt.noinfo;if(!live||W.shot&&W.shot.rp){if(this.up)this.hide();return}
    if(W!==this.w){this.w=W;this.next=14;this.last=[];this.hide()}
    if(this.up){if((this.up-=dt)<=0){this.hide();this.next=5+Math.random()*4}return}
    if((this.next-=dt)>0)return;const c=this.pick();if(!c){this.next=3;return}
    this.last.push(c.k);if(this.last.length>3)this.last.shift();const e=$('#info');e.innerHTML=`<h4>${c.t}</h4><div class="ib">${c.h}</div>${c.n?`<p>${c.n}</p>`:''}`;e.classList.add('on');this.up=c.d||10;if(c.say)Comm.say(...c.say)},
  pick(){const L=[],A=(p,f)=>{const c=f();if(c&&!this.last.includes(c.k))L.push([p*(.6+Math.random()),c])},st=W.story,S=running().filter(b=>!b.ps);if(S.length<3)return null;
    const lap=W.t/W.L0;
    if(fm()==='sc'||fm()==='vsc')A(9,()=>iStop(S));if(st&&st.type==='battle'&&st.other&&!st.car.ps&&!st.other.ps&&!st.car.dnf&&!st.other.dnf)A(3.2,()=>iBattle(st.car,st.other,S));
    if(T.pit&&W.laps>=4){A(3,()=>iPlan(S,st));A(1.7,()=>iUnder(S))}if(lap>1.2){A(1.9,()=>iTyre(S));A(1.5,()=>iPace(S))}
    A(1.1,()=>iMove(S));if((W.stopL||[]).length>2)A(1,()=>iCrew());if(lap>1)A(.8,()=>iTrap(S));if(WX.dyn&&(WX.wet>.06||rainNear(150)))A(3,()=>iWet(S));A(1.3,()=>iCar(S,st));
    L.sort((a,b)=>b[0]-a[0]);return L.length?L[0][1]:null}};
const iN=b=>`<i class="ic" style="background:${hex(b.liv.a)}"></i><b>${b.code}</b>`,iB=(v,c)=>`<span class="br"><i style="width:${Math.round(clamp(v,.02,1)*100)}%;background:${c}"></i></span>`,wCol=v=>v>.55?'#1fd26a':v>.28?'#ffd319':'#ff5468',iR=(b,v,c,t)=>`<div class="ir">${iN(b)}${iB(v,c)}<em>${t}</em></div>`,iT=b=>`${chip(b.tire)}`,lapL=l=>Math.min(W.laps,Math.max(1,Math.round(l)));
function iBattle(b,o,S){const g=Math.max(.05,b.gap-o.gap),pa=avgPace(b,2),pb=avgPace(o,2),d=pa&&pb?pb-pa:0,wr=(o.c.wear||0)-(b.c.wear||0),x=1/(1+Math.exp(-(.1+d*1.3+wr*2.2-g*1.5+(b.skill-o.skill)*9+(b.aggr-.5)*.6))),q=S.indexOf(o)+1;
  const r=c=>`<div class="ir w">${iN(c)}${iT(c)}<u>${age(c)} ${age(c)===1?'lap':'laps'} old</u>${iB(1-(c.c.wear||0),wCol(1-(c.c.wear||0)))}<em>${pct(1-(c.c.wear||0))}</em></div>`;
  return {k:'battle',t:`Battle forecast · P${q}`,h:r(o)+`<div class="ig">${g.toFixed(2)} s</div>`+r(b)+`<div class="ix"><span>Chance of a pass this lap</span><b>${Math.round(clamp(x,.05,.93)*100)}%</b></div>`,n:d>.1?`${b.code} has been ${d.toFixed(1)} s a lap quicker.`:d<-.1?`${o.code} actually has the pace, by ${(-d).toFixed(1)} s a lap.`:wr>.15?`${b.code} has the fresher tires.`:'Nothing between them on pace.'}}
function iTyre(S){const L=S.slice(0,6);return {k:'tyre',t:'Tire life left',h:L.map(b=>{const v=1-(b.c.wear||0);return `<div class="ir w">${iN(b)}${iT(b)}<u></u>${iB(v,wCol(v))}<em>${lapsW(lifeLeft(b))}</em></div>`}).join(''),n:(b=>`${b.code} will be the first of them to run out of rubber.`)(L.reduce((a,b)=>lifeLeft(b)<lifeLeft(a)?b:a))}}
// one driver's race so far and what the team is most likely to do next, from the same planner the team uses
function iPlan(S,st){const C=S.slice(0,10).filter(b=>W.laps-b.lapsDone>2&&b!==iPlan.l);if(!C.length)return null;const b=st&&C.includes(st.car)&&Math.random()<.5?st.car:pickL(C),done=b.prog/T.L,n=W.laps-(b.lapsDone+1),P=plan(b,n,b.tire,b.c.wear||0);
  iPlan.l=b;const box=b.wantPit&&!b.ps,early=P.stay-P.now>.8,to=box||early?b.lapsDone+1:P.when<n?b.lapsDone+1+P.when:W.laps,nt=box&&b.next||P.tire,stops=(W.stopL||[]).filter(x=>x.b===b),seg=[];let a=0;for(const x of stops){const e=x.at??x.l;seg.push([a,e,x.f,1]);a=e}
  if(done>a)seg.push([a,Math.max(0,done),b.tire,1]);if(to>done)seg.push([done,to,b.tire,0]);if(to<W.laps)seg.push([to,W.laps,nt,0]);
  const p=S.indexOf(b)+1,rv=S[p-2],bh=S[p],nm=`${b.liv.n}`,y=nt.name.toLowerCase()+'s',two=needTwo(b),lp=lapL(to);
  const why=to>=W.laps?pickL([`${nm} should be able to take these tires to the flag.`,`No more stops needed. ${nm} just has to look after them.`]):!nt.slick&&b.tire.slick?`${nm} is bracing for rain and has ${y} ready.`:nt.slick&&!b.tire.slick?`${nm} is waiting for the dry line, then slicks.`:box?`${nm} is about to call the car in.`:rv&&b.gap-rv.gap<1.6?`${nm} could stop early and try to undercut ${rv.code}.`:bh&&bh.gap-b.gap<1.6?`${nm} has to cover ${bh.code}, so expect an early call.`:two?`${nm} still owes a second compound, so a stop is certain.`:pickL([`${nm} looks happy to run long here.`,`${nm} is aiming for one more stint on ${y}.`,`${nm} is doing this by the book.`]);
  const say=to<W.laps&&lp-b.lapsDone>1&&Math.random()<.6?['fPlan',{a:sur(b),n:lp,y},1]:null;
  return {k:'plan',d:12,say,t:`Predicted strategy · P${p} ${b.code}`,h:`<div class="tl2">${seg.filter(q=>q[1]>q[0]).map(([a,e,t,d])=>`<i class="${d?'':'pr'}" style="left:${a/W.laps*100}%;width:${(e-a)/W.laps*100}%;--c:${t.col}"><b>${t.id}</b></i>`).join('')}<s style="left:${clamp(done/W.laps,0,1)*100}%"></s></div><div class="ax"><span>Start</span><span>${to<W.laps?`Next stop about lap ${lp}`:'No stop planned'}</span><span>Lap ${W.laps}</span></div>`,n:why}}
function iUnder(S){for(let i=1;i<Math.min(9,S.length);i++){const b=S[i],o=S[i-1],g=b.gap-o.gap,w=b.c.wear||0;if(g>3||g<.1||w<.3||W.laps-b.lapsDone<4)continue;const v=clamp((1-wearF(w))*.62*W.L0+.5,.4,2.9),ok=v>g;return {k:'under',t:'Undercut threat',h:`<div class="ir">${iN(b)}<u>on</u>${iN(o)}</div><div class="ix"><span>Gap now</span><b>${g.toFixed(1)} s</b></div><div class="ix"><span>Fresh tires are worth</span><b>${v.toFixed(1)} s</b></div>`,n:ok?`If ${b.code} stops first, ${o.code} probably comes out behind.`:`Not enough yet. ${b.code} needs to get closer first.`}}return null}
function iPace(S){const L=S.slice(0,8).map(b=>[b,avgPace(b,3)]).filter(q=>q[1]).sort((a,b)=>a[1]-b[1]).slice(0,5);if(L.length<4)return null;const m=L[0][1];return {k:'pace',t:'Race pace · last three laps',h:L.map(([b,p],i)=>iR(b,1-(p-m)/2.2,i?'#8d92a3':'#b45cff',i?'+'+(p-m).toFixed(2):fmt(p).replace(/\d\d$/,''))).join(''),n:S.indexOf(L[0][0])>0?`The quickest car is only P${S.indexOf(L[0][0])+1}.`:'The leader is also the quickest.'}}
function iMove(S){const L=S.map((b,i)=>[b,b.grid-(i+1)]).sort((a,b)=>b[1]-a[1]).filter(q=>q[1]>0).slice(0,5);if(L.length<3||L[0][1]<2)return null;return {k:'move',t:'Places gained since the start',h:L.map(([b,n])=>iR(b,n/L[0][1],'#1fd26a',`+${n}`)).join(''),n:`${L[0][0].code} started P${L[0][0].grid}.`}}
function iCrew(){const L=W.stopL.filter(x=>x.s>0).sort((a,b)=>a.s-b.s).slice(0,5);if(L.length<3)return null;return {k:'crew',t:'Fastest pit stops',h:L.map(x=>`<div class="ir">${iN(x.b)}<u class="gw">${x.b.liv.n}</u><em>${x.s.toFixed(2)} s</em></div>`).join(''),n:`${W.stopL.length} stops so far.`}}
function iTrap(S){const L=S.slice().sort((a,b)=>(b.vmax||0)-(a.vmax||0)).slice(0,5),m=L[0].vmax;return {k:'trap',t:'Top speed',h:L.map(b=>iR(b,.25+.75*(1-(m-b.vmax)/6),'#1ea7ff',Math.round(b.vmax*3.6)+' km/h')).join(''),n:W.wind&&W.wind.g>2?windSay()+'.':''}}
function iWet(S){const w=WX.wet,av=i=>paceOf(TBY[i],w),b=Math.min(...['M','I','W'].map(av)),R=[['M','Slicks'],['I','Intermediates'],['W','Full wets']],bs=R.find(r=>av(r[0])===b);return {k:'wet',t:'Which tire is quickest now?',h:R.map(([i,n])=>`<div class="ir w">${chip(TBY[i])}<u class="gw">${n}</u><em>${av(i)===b?'Best':'+'+((av(i)/b-1)*W.L0).toFixed(1)+' s a lap'}</em></div>`).join('')+`<div class="ix"><span>Track</span><b>${Math.round(w*100)}% wet</b></div>`,n:rainNear(120)?'There is more rain on the radar.':WX.rain>.1?`${bs[1]} are the call while it rains.`:w>.06?'Drying out. Watch who jumps first.':''}}
function iCar(S,st){const b=(st&&S.includes(st.car)&&st.car.cs?st.car:S.find(b=>b.cs&&(b.cs.eT>114||b.cs.save||b.cs.bw>.8)));if(!b||!b.cs)return null;const c=b.cs,e=clamp((c.eT-85)/40,0,1),k=clamp((c.bk-200)/450,0,1),col=v=>v>.82?'#ff5468':v>.68?'#ffd319':'#1fd26a',r=(n,v,t)=>`<div class="ir"><u class="lb">${n}</u>${iB(v,col(v))}<em>${t}</em></div>`;
  return {k:'car',t:`Car check · ${b.code}`,h:r('Engine',e,Math.round(c.eT)+'°C')+r('Brakes',k,Math.round(c.bk/10)*10+'°C')+r('Tires',b.c.wear||0,Math.round(b.c.T)+'°C'),n:c.eT>117?'Losing power. It needs clean air.':c.save?'Lifting off early to save fuel.':c.bw>.85?'Those brakes are nearly finished.':(b.c.tow||0)>.4?'Hot air from the car ahead is cooking everything.':'All healthy. No reason not to push.'}}
function iStop(S){const n=pitCost(),L=S.slice(0,10).filter(b=>(b.c.wear||0)>.2).sort((a,b)=>(b.c.wear||0)-(a.c.wear||0)).slice(0,4);return {k:'stop',d:12,t:'Cheap pit stop',h:`<div class="ix"><span>Normal stop costs</span><b>${W.pitLoss.toFixed(0)} s</b></div><div class="ix"><span>Under caution</span><b class="gr">${n.toFixed(0)} s</b></div>`+(L.length?`<div class="ih">Most to gain</div>`+L.map(b=>`<div class="ir w">${iN(b)}${iT(b)}<u></u>${iB(1-(b.c.wear||0),wCol(1-(b.c.wear||0)))}<em>${pct(1-(b.c.wear||0))}</em></div>`).join(''):''),n:'Stay out for position, or box for tires?'}}
/* ---------------- commentary ---------------- */
// Event-driven race commentary: subtitles always, plus speech with a British English voice when sound is on.
// Big template pools, optional openers and sign-offs, and a memory of recent lines so nothing repeats quickly.
const pickL=a=>a[Math.floor(Math.random()*a.length)];
const sur=b=>{const p=b.name.split(' ');return p.length>1?p.slice(1).join(' '):b.name};
const fillL=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:'').replace(/(^|[.!?] )([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','twenty-one','twenty-two','twenty-three','twenty-four','twenty-five','twenty-six'];
const LINES={
 qstart:['{q} is under way at {track}!','Green light at the end of the pit lane. {q} begins.','Here we go, {q} at {track}. Everything on one lap.'],
 qfast:['{a} goes fastest! {t}!','Top of the board for {a}, a {t}!','{t} for {a}, and that is provisional pole!','Oh, what a lap from {a}! Fastest of all!','{a} finds more time! {t} is the one to beat.','Purple everywhere for {a}! Quickest so far.'],
 intro:['Welcome to {track}. {n} cars on the grid, {wx}, and {a} starts from pole.','Here we go then at {track}. {Wx}. {a} is on pole with the field lined up behind.','Good afternoon and welcome to {track}. {Wx}, and it is {a} at the front of the grid.','What a setting for a motor race. {track}, {wx}, and {a} has the best seat in the house on pole.','The cars are on the grid here at {track}. {a} lines up on pole. {Wx}.','Everything is set at {track}. {n} drivers, one goal, and {a} starts from the very front.'],
 dsq:['{a} is disqualified! {w}!','Black flag for {a}! {w}. That is their race over.','The stewards throw the book at {a}. Disqualified!'],
 blue:['Blue flags for {b} as {a} comes through to lap them.','{a} is into the traffic now, {b} is shown the blue flags.','{b} is being lapped and moves aside for {a}.'],
 yellow:['Yellow flags in sector {n}! Somebody is in trouble.','Yellows waving in sector {n}. No overtaking there.','Caution in sector {n}! A car has stopped.','The marshals are waving yellows in sector {n}.','Drivers have to back off in sector {n}, yellow flags out.','Trouble in sector {n}! Yellow flags are flying.'],
 mech:['Smoke pouring from the back of {a}! That engine has let go!','Oh no, {a} is slowing! Something has broken on that car!','{a} is out of power! From P{p}, that is heartbreaking.','Engine failure for {a}! All that work, gone in a puff of smoke.','Trouble for {a}! The car is crawling to the side of the road.','And {a} is pulling over! The power unit has given up.'],
 vsc:['Virtual safety car! Everyone has to slow down and hold the gap.','The virtual safety car is deployed. Who will take a cheap stop?','Virtual safety car! The pit walls are doing the sums right now.','Race control calls a virtual safety car. The gaps are frozen.','That is a virtual safety car while they clear the wreck.'],
 sc:['Safety car! Safety car! The whole race has just been turned on its head!','The safety car is out, and that lead {a} built has just evaporated!','Safety car deployed! Will they pit? Will they stay out?','Out comes the safety car. The field will bunch right up behind {a}.','It is a full safety car! Pit crews are scrambling!','Race control has seen enough. Safety car!'],
 scin:['The safety car is coming in this lap! Get ready!','Lights out on the safety car. {a} controls the pace now.','Safety car in this lap. {a} will choose the moment to go.','Here we go, the safety car is peeling off. Restart coming!'],
 green:['Green flag! We are racing again!','And {a} goes! Green, green, green!','Back to racing! {a} leads them away!','The track is clear and the race is back on!','Green flags all round. Hold on to your hats!'],
 red:['Red flag! The race is stopped!','Red flag! There is far too much debris out there.','That is a red flag. Everybody back to the grid.','The race is suspended! Red flags all around the circuit!'],
 regrid:['Back on the grid, then. {a} on pole for the restart, and everybody gets free tyres.','We line up again, with {a} at the front. The mechanics have patched up what they can.','A standing restart is coming. All those gaps are gone, and {a} has it all to do again.'],
 regreen:['Lights out for the second time! We are back under way!','And they are away again! {a} gets the restart!','We go again! Who has the courage into turn one?'],
 go:["And they're away! Good launch from {a}!","Lights out, and it's go, go, go!","And we're racing! {a} gets off the line beautifully!","Away they go! A clean getaway from {a}!","And the race is on! {a} leads them towards the first corner!","Go, go, go! Everybody's away cleanly!","They're off! {a} holds the lead into turn one!","And it's racing time! {a} with a rocket of a start!","Off they go! Watch out for the first corner!","Here we go! {a} leads the charge!"],
 pass:['{a} through on {b}! That is P{p}!','Oh, lovely move from {a}, and {b} had absolutely no answer!','{a} makes it stick on {b}! Up into P{p}!','And {a} is past! {b} drops to P{q}.','Brilliant from {a}, that is a proper racing move on {b}!','{a} gets the job done on {b}. P{p}!','There it is! {a} goes by {b}!','{a} sweeps past {b} like they were standing still!','Decisive from {a}! {b} is powerless to resist.','{a} takes P{p}! {b} just could not hold on.','Late on the brakes, {a}, and that is P{p}!','{b} left the door open and {a} has driven straight through it!','Up goes {a} into P{p}. Superb.','{a} with the overtake! {b} slips back.','Clinical stuff from {a}, that is P{p} now.','And {a} has done it! Past {b} for P{p}!'],
 lead:['We have a new leader! {a} takes P1 from {b}!','{a} into the lead! What a moment!',"There's the move for the lead! {a} gets ahead of {b}!",'{a} leads the race! {b} has been mugged!','A change at the front! {a} is the new race leader!','{a} hits the front! This race has come alive!','Oh, it has happened! {a} goes past {b} and into the lead!','{b} loses the lead! {a} is now in front!','The lead changes hands! {a} through on {b}!','{a} takes the lead, and the crowd are on their feet!'],
 battle:['What a scrap for P{q}! {a} is right on the gearbox of {b}.','{a} is all over the back of {b} here, just {g} of a second between them.','Keep an eye on this one, {a} hunting down {b} for P{q}.','{a} filling the mirrors of {b}. Something has to give.','The gap is {g} of a second. {a} is lining up {b} for P{q}.','{b} is under all sorts of pressure from {a}.','This is a proper fight for P{q}. {a} versus {b}.','{a} looking left, looking right. {b} is defending hard.','Nose to tail, {a} and {b}, and they are going at it.','{b} needs eyes in the back of their head with {a} this close.','Wheel to wheel almost, {a} sizing up {b}.','Here comes {a}! {b} will have to work for P{q}.'],
 contact:['Contact! {a} and {b} have touched!',"Oh, they've banged wheels! {a} and {b}!",'Ooh, {a} and {b} make contact! That was close!','A coming together between {a} and {b}!','{a} and {b}, they have tangled!','Oh no! Contact between {a} and {b}!','Sparks flying! {a} and {b} have collided!','That was a hefty knock, {a} into {b}!','Bump! {a} and {b} rub wheels!','Ooh, that is a big hit! {a} and {b}!'],
 wing:['{a} has lost the front wing! That is going to cost a lot of time.','Bits of carbon fibre everywhere, {a} has damage!','{a} is missing a front wing! They will need to pit.','Damage for {a}. That front wing is hanging off.','{a} limping on with front wing damage.','That will hurt {a}. The front wing is gone.','Debris on the circuit, and it belongs to {a}.','{a} has damage, and that will cost downforce.'],
 wheel:['A wheel has come off {a}! It is bouncing down the road!','{a} has lost a wheel! Carbon and rubber everywhere!','Oh, that wheel is gone! {a} is on three wheels!','The suspension has let go on {a}, and the wheel with it!'],
 punct:['Puncture for {a}! That tyre is flapping itself to pieces.','{a} has a puncture! It is a long way back to the pits.','Down on the rim! {a} is limping home.','That contact has cut a tyre for {a}!'],
 rearw:['The rear wing is off {a}! That car will be a handful now.','{a} has lost the rear wing completely!','No rear wing on {a}! Good luck in the fast corners.'],
 pen:['The stewards have decided. {t} for {a}, for {w}.','{a} is penalised! {t}, {w}.','Word from race control: {t} for {a}. The reason, {w}.','That will sting. {t} for {a}, {w}.'],
 winpen:['{a} is first across the line, but there is a time penalty to come! Who has won this?','{a} takes the flag, but that penalty could change everything!'],
 out:['That is it for {a}! The race is over. What a shame.','{a} is out! Heartbreak.','Race over for {a}. That car is going nowhere.','{a} retires! A cruel end to the afternoon.','It is all over for {a}, terrible luck.','{a} has crashed out! What a pity.','Disaster for {a}! Out of the race.','{a} parks it. Their race is done.'],
 lockup:['{a} locks up! Smoke off the front tyres!','Oh, a big lock-up from {a}!','{a} got that one wrong, deep on the brakes.','Smoke from the front of {a}, too greedy under braking there.','{a} has flat-spotted a tyre. That will vibrate.','Too late on the brakes, {a}!'],
 slide:['{a} has a snap of oversteer, and catches it!','Lovely save from {a}, that was close to a spin.','A big wobble for {a} on the exit!','{a} is all crossed up, but holds on to it.'],
 spin:['{a} has lost the back end!','Around goes {a}! What a mistake!','{a} is sideways! Has it gone? What a moment!','A huge error from {a}!'],
 bog:['Terrible start for {a}! The car has bogged down!','{a} is swallowed up off the line! Dreadful getaway!','Oh no, {a} has far too much wheelspin!'],
 gamble:['{a} is rolling the dice! {t}, before the rain has even arrived!','Now that is a gamble. {a} pits for {t} on a dry track!','{a} thinks the rain is coming right now. {t} going on. Bold!'],
 gravel:['{a} is off! Into the gravel!','Big moment for {a}, a trip across the run-off!','{a} runs wide! Kicking up the gravel!','Oops, {a} has gone off the road!','{a} carried too much speed and runs out of road!','Off goes {a}! That will cost time.','{a} has a moment! Through the gravel trap!','A wild ride for {a} across the run-off!','{a} locks up and goes straight on!','Dust everywhere! {a} is off!'],
 fl:['Fastest lap of the race for {a}, a {t}!','Purple sectors for {a}, that is the fastest lap, a {t}.','{a} goes quickest of all, a {t}!','A new fastest lap! {a} with a {t}!','{a} lights up the timing screens, {t}!','Stunning lap from {a}, the fastest of the race, {t}.','{a} sets the benchmark, a {t}.','Fastest lap goes to {a}, a {t}!'],
 lap:['Lap {n} of {N}. {a} leads by {g} seconds.','That is lap {n} of {N} done, {a} still out front, {g} seconds clear.','Into lap {n} of {N}, {a} holds a lead of {g} seconds.','{a} starts lap {n} of {N} with {g} seconds in hand.','Lap {n} of {N}, and it is {a} who leads, {g} seconds to the good.','We are on lap {n} of {N}. {a} heads the field by {g} seconds.','{a} crosses the line to begin lap {n}. Gap back to second, {g} seconds.','Lap {n} of {N}. {a} in control for now, {g} seconds ahead.','{n} of {N}, {a} leading, and the gap is {g} seconds.','Another lap in the books. Lap {n} of {N}, {a} leads by {g}.'],
 final:['Final lap! {a} leads, can anybody stop them?','One lap to go, and {a} is in command!',"It's the last lap! {a} just has to bring it home!",'Last time around! {a} with one lap to go!','One more lap! Can {a} hold on?','Here we go, the last lap, and {a} leads!','Final tour of {track}! {a} out in front!'],
 win:['{a} wins it! What a drive! {b} second, {c} third!',"And it's {a} who takes the chequered flag! Sensational! {b} and {c} complete the podium.",'Victory for {a}! Absolutely superb! {b} and {c} join them on the podium.','{a} takes the chequered flag! What a performance! {b} second and {c} third.','There it is! {a} wins at {track}! {b} and {c} make up the top three.','{a} is the winner! Magnificent! {b} runner-up, {c} completes the podium.','Chequered flag, and {a} wins! A brilliant drive! {b} and {c} on the podium.','{a} crosses the line to win! {b} second, {c} third. What a race!'],
 onboard:["Let's jump onboard with {a}.",'Onboard now with {a}. Look at that speed.','Here is the view from the cockpit of {a}.','Riding along with {a} now.','Onboard with {a}. Just look at the commitment.','The onboard camera with {a}, flat out.','Let us sit in with {a} for a moment.','Hop aboard with {a}, what a ride.'],
 rear:['The rear camera on {a}, and look who is right behind!','Looking back from {a}, and the pressure is enormous.','Rear view from {a}, they have company.','{a} has a car glued to the gearbox.'],
 heli:['A beautiful view of {track} from the helicopter.','The view from above, the field spread out around {track}.','From the helicopter, you can see how close this is.','Lovely aerial shot of the action.','The helicopter picks them up.'],
 leader:["Let's check in on the leader, {a}, {g} seconds clear.",'{a} leading the way, and looking very comfortable.','Out in front, it is {a}. The gap is {g} seconds.','{a} in a world of their own at the front.','Up front, {a} just keeps reeling off the laps.','The race leader {a}, metronomic, {g} seconds clear.','{a} leads, and it looks effortless.','Here is the leader, {a}, {g} seconds up the road.'],
 fGap:['{a} leads, {b} is {g} seconds back in second.','The gap at the front is {g} seconds. {b} needs to find something special to catch {a}.','{a} has been faultless so far, {g} seconds clear of {b}.','{b} is chipping away. {g} seconds to {a} now.','Can {b} close the {g} second gap to {a}? Time will tell.'],
 fTop:['The top three: {a}, {b}, {c}.','Running order at the front: {a} leads {b} and {c}.','So it is {a}, then {b}, then {c} at the sharp end.','{a}, {b} and {c} occupy the podium places at the moment.'],
 fMover:['{a} has been the star of the show, up {n} places since the start.','What a drive from {a}, from P{g} on the grid to P{p} now.','{a} is on a charge, {n} places gained so far.','Big mover of the race, {a}, now running P{p}.'],
 fFast:['The fastest lap still belongs to {a}, a {t}.','{a} holds the fastest lap with a {t}.','Benchmark lap is {a} with a {t}. Nobody has beaten it yet.'],
 fTyre:['{a} is on the {y}, now {w} percent worn.','Tyre watch: {a} on {y}, {w} percent used up.','{a} has to look after those {y}, they are {w} percent gone.'],
 fWx:['Conditions right now: {c}.','The track is {c} at the moment.','We are keeping a close eye on the sky. Currently {c}.'],
 pitIn:['{a} is coming into the pits!','Box, box, for {a}!','{a} peels off into the pit lane!','In comes {a}! A pit stop from P{p}.','{a} heads for the pit lane!','There goes {a}, into the pits!','The team call {a} in for fresh tyres.','{a} dives down the pit lane!'],
 pitWx:['{a} is in for {y}! A gamble with the conditions!','{a} pits for {y}! The team reacting to the weather.','{a} switches to {y}! Is it the right call?','A change of tyre for {a}, onto {y}!'],
 pitWing:['{a} pits for a new front wing.','In comes {a} to repair that damage.','{a} needs a new nose, and here it is.'],
 pitOut:['And a {t} second stop for {a}, onto the {y}.','{a} is away! {t} seconds stationary, fitted with {y}.','Good work from the crew, {t} seconds, and {a} is out on {y}.','{a} rejoins on {y} after a {t} second stop.','Quick stop! {t} seconds for {a}. They go onto the {y}.','{t} seconds, {y} on, and {a} is gone!','A tidy {t} second stop, and {a} is back in the fight on {y}.','{a} back out, {y} fitted in {t} seconds.'],
 pitLong:['A long one for {a}, {t} seconds standing still. That is what repairs and penalties cost you.','{a} finally gets going after {t} seconds in the box.','{t} seconds for {a}. A painful stop, but the car is whole again.'],
 pitSlow:['Oh, a slow stop for {a}! {t} seconds! That is going to hurt.','Problem in the pits for {a}! {t} seconds stationary!','{a} held in the box! {t} seconds. Agony for the team.','A sticking wheel nut for {a}, {t} seconds lost in the pits!','{a} stuck in the pits! {t} seconds! That is a disaster.'],
 rainStart:['And here comes the rain! The question now is when to pit.','Spots of rain on the camera lens! This could change everything.','It is starting to rain at {track}!','The rain has arrived! Who will blink first?','Rain! Drivers will be on the radio asking about tyres.','The heavens are opening! Intermediates will be warming up in the garages.'],
 rainHeavy:["It's absolutely bucketing down now!",'That is heavy rain! Visibility is terrible!','Torrential now! Full wets might be the tyre.','The spray is enormous. This is proper wet weather racing.','It is lashing down at {track}!'],
 rainStop:['The rain has stopped. The track will start to dry.','No more rain falling. Now we wait for the dry line.','Brighter skies now, the rain has eased off.','It has stopped raining! Strategy time again.'],
 drying:["There's a dry line appearing. Who'll be brave enough to go for slicks?",'The track is drying fast. Slicks are going to be the tyre soon.','A dry line is forming. Time to think about slick tyres.','Drying out nicely now. The first to switch to slicks could win this.'],
 forecast:['There is rain on the radar, and it might be heading our way.','Every pit wall is staring at the radar. There is a cell out there.','Keep an eye on that radar. Something is building.','Rain about on the radar. Whether it hits us is the question.','The sky looks innocent, the radar does not.','Teams have spotted rain on the radar. Strategy could decide this one.'],
 aero:['{a} has the active aero open, closing fast on {b}!','Low drag mode for {a}, reeling in {b} down the straight!','Here comes {a} with the aero open! {b} is a sitting duck!','{a} gets the tow and the aero, flying up behind {b}!','The slipstream is working for {a}, closing on {b}!','{a} in the slipstream of {b}, here comes the move!'],
 wear:['{a} is struggling on worn tyres now.','The tyres are going off on the car of {a}.','{a} is sliding around, those tyres are finished.','{a} needs to pit soon, the rubber is gone.'],
 tyre:['{a} is struggling with tyre temperatures on the {t}s.','Those {t}s are not working for {a} right now.']
};
// extra material for the lead commentator
const MORE={
 warm:['{a} is weaving hard, trying to get some temperature into those tyres.','Left, right, left, right. {a} is keeping the tyres alive for the restart.','Look at {a} working the steering. Cold tyres are the enemy now.','{a} knows the restart is won or lost on tyre temperature.'],
 cool:['{a} is off the dry line on purpose, looking for the wet bits to cool those {y}.','Clever from {a}. Straight through the damp patch to save the {y}.','{a} is hunting for water. Those {y} are overheating on the dry line.','You see {a} move across? There is water over there, and those {y} need it.'],
 pass:['{a} sells {b} the dummy and takes P{p}!','Up the inside goes {a}! {b} never saw it coming!','{a} has been lining that up for a while, and P{p} is the reward.','That is how you do it! {a} past {b}!','{a} dives, {a} sticks it, {a} has P{p}!','No arguments there. {a} is through on {b}.','{b} covers one side, so {a} takes the other! P{p}!','Bold from {a}. Very bold. And very much through.','{a} does {b} like a kipper! P{p}!','Side by side, and {a} comes out in front of {b}!','{a} picks {b} off, and the hunt goes on. P{p}.','Beautifully judged by {a}. {b} left just enough room, and it was taken.','{b} runs out of road and out of ideas. {a} is P{p}.','{a} with more grip, more speed and more nerve. {b} is behind now.','Another one bites the dust! {a} clears {b} for P{p}.','{a} says thank you very much, and helps himself to P{p}.'.replace('himself','themselves')],
 repass:['And {a} takes it straight back! What a fight with {b}!','No, hang on, {a} is back in front of {b}!','{a} returns the favour! P{p} changes hands again!','Back comes {a}! {b} had it for a matter of seconds!','They have swapped again! {a} ahead of {b}!','{a} is having none of that! Straight back past {b}!'],
 passTyre:['{a} on the fresher tyres, and that is no contest. {b} is a sitting target.','The tyre difference tells! {a} breezes past {b} for P{p}.','{b} had no grip to fight with. {a} is through on newer rubber.','That is the tyre offset paying off. {a} takes P{p} from {b}.','Fresh tyres against old tyres, and there is only one winner. P{p} for {a}.'],
 lead:['{a} snatches the lead! {b} looks in the mirrors and there is nobody there, because {a} is in front!','For the lead of the race, {a} goes for it, and gets it!','Top spot belongs to {a} now! {b} has been dethroned!','There is a new name at the top of the tower, and it is {a}!','{b} led, {b} defended, and {b} has lost it! {a} is first!'],
 battle:['There is barely a sheet of paper between {a} and {b}.','{a} is close enough to read the small print on the rear wing of {b}.','{g} seconds. In this sport, that is an eternity and nothing at all.','{b} is driving with one eye on the road and one on {a}.','{a} has the pace. {b} has the position. Something will give.','You could throw a blanket over {a} and {b}.','The fight for P{q} is boiling up nicely. {a}, then, on the tail of {b}.','{a} is showing the nose to {b} at every opportunity.','{b} is making that car very wide indeed.','This is chess at two hundred miles an hour. {a} to move.','{a} is probing, {b} is parrying, and P{q} is the prize.','How long can {b} hold on? {a} is camped {g} of a second behind.'],
 contact:['They touch! {a} and {b}! Somebody will have something to say about that!','That is a fight between {a} and {b} that has got physical!','Two into one does not go! {a} and {b} find out the hard way!','Bits flying! {a} and {b} have come together!','Neither of them would give way, and {a} and {b} have made contact!','The stewards will want a look at that one. {a} and {b}.'],
 gravel:['{a} finds the edge of the circuit, and then finds what is beyond it!','{a} has gone gardening!','{a} asks too much of the car and it says no!','Wide goes {a}! That is a real loss of time.','{a} takes the scenic route!'],
 lockup:['Blue smoke from {a}! That will not have done the tyres any good!','{a} brakes, the wheel stops, and the car does not!','You can smell that lock-up from here. {a}, over-eager.'],
 slide:['{a} is dancing on the edge there! Great reflexes.','Armful of opposite lock for {a}!','That car did not want to go where {a} was pointing it.'],
 spin:['{a} is facing the wrong way! The car just snapped!','Round it goes! {a} has lost it completely!'],
 fl:['Everything into that one from {a}. {t}, the best of the race.','Three purple sectors and a grin under the helmet. {t} for {a}.','{a} finds time where nobody else could. {t}!','That is a statement lap from {a}. {t}.'],
 lap:['{a} brings them round to start lap {n} of {N}.','Lap {n}, and the margin for {a} is {g} seconds.','Lap {n} of {N}. {a} leads the way, {g} seconds in the bank.','Through they come for lap {n}, {a} still showing the way.','{g} seconds the gap as {a} opens lap {n}.'],
 final:['The final lap! {a} can almost touch it now!','Last lap! No more strategy, no more saving. {a} leads!','{a} starts the final lap. Do not go and put the kettle on.'],
 win:['{a} has done it! Winner at {track}! {b} second, {c} third!','The flag falls, and it falls for {a}! {b} and {c} will join the party on the podium!','Give that driver the trophy! {a} wins, with {b} and {c} in pursuit to the very end!'],
 out:['{a} will take no further part. A long walk back.','And that is the end of the road for {a}.','{a} is out, and the marshals are on their way.'],
 onboard:['Sit tight. This is what {a} sees at full speed.','Watch the hands, watch the throttle. This is {a}.','On board with {a}, and there is nowhere to hide up here.','This is the office of {a}. Bit of a rush job today.','Look how much the car is moving underneath {a}.'],
 heli:['Up in the helicopter now, and what a sight {track} is.','You only appreciate the speed from up here.','The eye in the sky gives us the bigger picture.'],
 leader:['{a} is not hanging about at the front. {g} seconds the advantage.','Clean air, clear track, happy driver. {a} leads.','{a} has made this look like a Sunday drive so far.','Nobody has laid a glove on {a} yet. {g} seconds clear.'],
 pitIn:['{a} commits to the pit lane. The crew are ready.','Down comes the speed, on goes the limiter. {a} is in.','And that is {a} in for service.','{a} blinks first and heads for the pits!'],
 pitOut:['{t} seconds! Textbook. {a} is on the {y}.','Four wheels, {t} seconds, job done. {a} rejoins.','Up on the jacks, down again, gone. {t} seconds for {a}.'],
 fTyre:['Those {y} on the car of {a} have done some miles now, {w} percent gone.','{a} has used {w} percent of those {y}. The clock is ticking.'],
 rpPass:['Let us see that again. {a} on {b}.','Here is the replay. Watch the line {a} takes past {b}.','Another look at that move from {a}.','Slow it down, and you can see where {a} made it work.','Here it is again. {a} commits, and {b} has nowhere to go.','Have another look. {a} gets alongside {b} and simply does not lift.','This is the pass on {b}. Watch how early {a} makes the decision.','And here is how {a} did it. Look at the closing speed on {b}.','Once more, in slow motion. {a} against {b}, inches apart.','Let us enjoy that one again. {a} makes {b} look the wrong way.'],
 rpHit:['Here is the replay. Who was at fault?','Let us have another look at that. {a} right in the middle of it.','Watch this again. That happened very quickly.','The replay tells the story. No room, no time.','Here it comes again. Keep your eyes on {a}.','Another angle on that contact. {a} is the one to watch.','Slow motion now, and you can see exactly where it goes wrong.','Let us look at it again. That is the moment of contact, right there.','And here is how it happened. {a} runs out of space.'],
 fPlan:['{a} looks set to stop around lap {n}, and I would expect {y}.','The sums say lap {n} for {a}. {y} next, most likely.'.replace('{y} next','It should be {y} next'),'Watch the {a} garage around lap {n}. They will have {y} ready.','If I had to guess, {a} stops on lap {n} for {y}.'],
 hot:['{a} has a temperature problem. That engine needs clean air.','Too long in the hot air for {a}, and the engine is running very warm.','{a} will have to back out of the slipstream, that power unit is cooking.'],
 brakes:['{a} is short of brakes. You can see it in the stopping distances.','The brakes are fading on the car of {a}.','{a} is having to brake earlier and earlier. Not ideal.'],
 fuelSave:['{a} is lifting early into the corners. Fuel saving, by the look of it.','There is a bit of lift and coast from {a}. The fuel is marginal.','{a} has been told to save fuel, and that costs lap time.'],
 fWind:['{c}. That changes the braking points, so watch for lock-ups.','The flags are telling you a story. {c}.','A word on the wind. {c}.'],
 fRub:['The racing line is well rubbered in now, but go off it and it is like marbles.','There is plenty of rubber down on the line. Off line, it is filthy.'],
 fGain:['{a} is taking {g} seconds a lap out of {b}. That will not take long.','Keep an eye on {a}. {g} seconds a lap quicker than {b} at the moment.','{b} is being reeled in by {a}, {g} seconds every lap.'],
 fStop:['{a} has yet to stop, and will have to at some point.','Still no stop for {a}. How long can those tyres last?'],
 fPole:['It started so well for {a}, on pole, but P{p} is where we find them now.','{a} had the best grid spot of all, and has slipped to P{p}.']};
for(const k in MORE)LINES[k]=(LINES[k]||[]).concat(MORE[k]);
// the expert in the other chair: explains what just happened, in a different voice
const EXP={
 warm:['If those tyres are cold at the restart, you are a sitting duck, boet.','You weave to scrub the rubber, and you brake hard to put the heat in from the brakes.'],
 cool:['That is smart driving, hey. You lose a little bit now, but the tyres survive.','A wet tyre on a dry road melts like butter in the sun. You must give it water, man.'],
 pass:['Ja, no, that was made on the exit of the last corner. Better drive, better run, finish and klaar.','Yoh! That takes big brakes and bigger courage, my friend.','I saw that one coming for two laps. Patience, boet, then you strike like a snake.','Your head is telling you to brake, and you must just say no, man, not yet.','Ag, he defended too late. At this level you snooze, you lose.','Lekker racing, that. Hard, but clean. Just how my oupa taught me.','The slipstream did half the work, hey, and the right foot did the rest.','That is a proper boereseun move. No asking, just going.','Nee, you cannot leave the gate open like that and be surprised when the cattle walk out.'],
 repass:['You see? Never relax after you pass a man. He is still there, and now he is cross.','That is the trouble with diving in, hey. You go in like a hero and come out like a tractor.','They will cook those tyres like boerewors if they carry on. Please carry on.'],
 passTyre:['Ag shame, man. You can have the best hands in the world, but you cannot argue with rubber.','That place was won by the ouens on the pit wall, not in the cockpit.','Fresh tyres against old ones. That is a bakkie racing a donkey cart.'],
 lead:['Now comes the hard part, boet. Getting to the front is lekker, staying there is work.','Clean air now. That is worth a few tenths, just like that.','Yoh, the whole strategy changes now for everybody behind.'],
 battle:['The car behind is eating dirty air, hey. No downforce. It is like driving on marbles.','Me, I would go around the outside. Nobody ever expects the outside.','Every lap you defend, you are killing your own tyres, man.','Forget the mirrors. Worry about your exits, and he can look at your gearbox all afternoon.','He must drop back now, cool those tyres, and have one proper go. Not ten small ones.','It is a mind game. Show him the nose, make him nervous, and wait for the mistake.','This is going to end in tears or in glory, and I will take either.'],
 contact:['Ag, no, man! Six of the one, half a dozen of the other.','You must leave a car width there. That is the rule, hey, even on the farm.','I would check that front wing now now, if I was the engineer.','Optimistic. That is the polite word. I know some other words also.'],
 wing:['No front wing, no steering. That car will plough like my uncle in planting season.','He must come in, boet. Every corner now is a prayer.'],
 out:['Ag shame. You feel for the whole team, hey.','It is a cruel business, this. Cruel.','The driver is fine, that is the main thing. The car, not so much.'],
 lockup:['Cold tyre, bit of dust, and off you go. Goodbye.','That is a flat spot, hey. Now it feels like driving on square wheels.','Yoh, I can smell that from here. Like a braai gone wrong.'],
 slide:['Those rear tyres are finished and klaar, that is what that is.','You do not think there, man. The hands just do it.','Jislaaik! He held that. I do not know how, but he held that.'],
 gravel:['Now he has half the Karoo inside his sidepods.','That is what you get when you play on the marbles, boet.','Ag no, man. The road is that way.'],
 spin:['Jislaaik! He is going backwards now!','Ja, well, no, fine. That is not how you do it.'],
 fl:['Low fuel, good tyres, open road. That is the recipe, hey.','Lekker! That middle sector was pure commitment.','That lap says to the others, I have more in the pocket.'],
 pitIn:['I think this is the undercut, hey. New tyres and one big lap.','Hit your marks, no wheelspin on the way out. Easy to say from here with my coffee.','Right call. Those tyres were finished and klaar.'],
 pitWx:['If this works, they are geniuses. If not, ag, well, they are going home early.','The first one to jump wins the race or loses it. There is no middle, boet.'],
 pitOut:['Now he must push. Voetsek, go, go!','Those mechanics have been practising, hey. Lekker stop.'],
 pitSlow:['It is always the wheel nut. Always, man!','Twenty people doing a job in two seconds. You try it.'],
 rainStart:['The white lines go first, hey. Like ice.','Stay off the kerbs, keep some heat in the rubber, and pray a little bit.','My ouma always said, when the ants run, the rain comes. The ants are running.'],
 drying:['Look for the wet patches to cool the tyres. They will all be doing that just now.','One foot off that dry line on slicks and you are a passenger, my friend.'],
 sc:['That is a cheap pit stop, hey, for anybody who is brave.','All that work to build a gap. Gone. That is racing, boet.','Now you weave, you keep the tyres warm, and you wait.'],
 vsc:['A stop now costs you half price. I like half price.','Everybody slows the same, so the gaps should stay the same. Should, hey.'],
 green:['The leader chooses the moment. Big advantage, that.','Cold tyres, cold brakes, turn one. Ja, what could go wrong?'],
 lap:['Now it is about looking after the tyres. No heroes yet.','They are all driving to a number. The fast laps come just now.','This is where a race is won, hey. Quietly.','Tidy driving, this. Not slow. Tidy.'],
 leader:['When it looks that easy, I promise you, it never is.','He is managing it. There is more in that car, believe me.'],
 onboard:['Look at that throttle, hey. Smooth like butter.','See how early he turns in? That is trust, man.','An hour of this and your neck is thicker than a rugby prop.'],
 rpPass:['There! Right there on the brakes. That is where he wins it.','You see the gap? You blink, it is gone.','Look, his front wheel is ahead at the corner. That is the whole move.','You see? The other one brakes too early. Finish and klaar.','That is a lekker angle. You can see the slipstream do its work.','Look how late that braking is, man! Still too late for me.','Two cars, one corner, nobody touches. Quality, boet.'],
 rpHit:['Just a small bit of overlap, and that is all it takes.','Nee, not much anybody could do about that one.','Ja, that is a misjudgement, that.','There! You see the wheels touch? From there you are just a passenger.','Yoh, in slow motion it looks even worse.','Look at the bits flying off, hey. That is a very expensive two seconds.','The one in front turns in, the one behind is already there. Ag, no, man.'],
 final:['Do not touch a kerb. Do not touch anything, man!','This is the longest lap of your life, believe me.'],
 win:['Yoh, yoh, yoh! What a drive! Somebody light the fire, we are having a braai!','Absolutely magtig! That one was earned, hey.','Lekker, lekker, lekker! Not one foot wrong all day.'],
 go:['Good reactions, hey, and the clutch behaved for once.','Turn one is coming fast now. Everybody hold on to your biltong.'],
 fGap:['A tenth here, a tenth there. That is all it needs.','It only takes one bit of traffic, boet, and that is all different.'],
 fMover:['For me that is the drive of the day so far.','Quietly brilliant. No fuss. I like him.'],
 fTyre:['You can nurse them, but you cannot fix them.','When they go, they go all at once. Like my first bakkie.'],
 fPlan:['Ja, that makes sense to me. You stop when the tyre tells you, not when the computer does.','I would go one lap earlier. But I am always hungry.','They will not tell you that, hey, but look at the lap times.','Maybe they are bluffing. I would be bluffing.'],
 forecast:['I would not like to be the one making that decision.','Radar is a guess with nice colours, hey.'],
 mech:['Nothing he could do. Absolutely gutting, man.','You hear the note change, and you just know. Ag shame.'],
 pen:['Harsh, but the rule is the rule.','Yoh, they will not be happy on that pit wall.'],
 hot:['He must pull out of the tow and give that engine some air, man.'],brakes:['Shift the brake balance, lift a bit earlier, and pray.'],fuelSave:['A few metres of coasting at every corner. It adds up, hey.'],
 intro:['Howzit, everybody. I have been looking forward to this all week.','Watch the first corner, hey. It gets narrow very quickly.','Tyres will decide this one, mark my words, boet.']};
const CREW=['Des Cribe','Fanus van der Swerve'];
// How Fanus sounds. Only the spoken text is respelled; the subtitles stay normal.
// Voices read short made-up spellings out letter by letter ("iss" became I, S, S), so wherever possible a respelling is a real English word that
// sounds right, and anything invented must be long enough to be read as a word. An Afrikaans or Dutch voice only needs the "th" sounds hardened.
const AFR=(()=>{const o={};`the da|that debt|that's debts|this diss|these deez|those doze|they day|their dare|there dare|there's dares|them demm|then den|than den|with wit|without witout|think tink|thing ting|things tings|nothing nutting|something sumting|anything ennyting|everything effryting|other udder|others udders|another anudder|either eider|together togedder|both boat|mouth mout|through true|three tree|thicker ticker|tenth tent|tenths tents|and end|have heff|hand hent|hands hents|man mahn|can ken|bad bet|back beck|backwards beckwards|track trek|lap lepp|laps lepps|gap gepp|gaps gepps|car caw|cars caws|cattle kettle|hard heart|harder harter|was voss|because becoss|always olvays|one vunn|ones vunns|once vunce|what vott|when venn|where vair|why vie|which vitch|while vile|white vite|will vill|we vee|well vell|were vurr|wheel veal|wheels veals|wheelspin veal-spin|wing ving|wings vings|win vinn|wins vinns|won vunn|want vont|wants vonts|wait vate|walk vawk|wall vawl|warm vorm|watch votch|weave veeve|wet vet|week veek|way veigh|away aveigh|word vurt|words vurts|work vurk|works vurks|worry vurry|worth vurt|world vurlt|would vood|very ferry|never neffer|ever effer|every effry|everybody effrybody|nobody nobuddy|anybody ennybuddy|drive drife|driver drifer|driving drifing|brave brafe|give giff|leave leaf|love luff|believe belief|serve surf|move moof|just chust|job chob|jump chump|good goot|goodbye gootbye|road rote|side site|inside insight|outside outsight|wide vite|need neat|speed speet|quick kvick|quickly kvickly|quiet kviet|quietly kvietly|quite kvite|quality kvality|cold colt|told tolt|hold holt|held helt|behind behint|mind mint|said set|friend frent|forward forwart|my ma|your yaw|hey hay|ja yah|yoh yo|nee near|ag ugh|boet boot|klaar klar|lekker lecker|jislaaik yislike|voetsek footsek|braai brye|bakkie bucky|ouens owens|oupa opa|ouma ohma|boereseun boorasoon|boerewors booravors|biltong bulltong|magtig mahtig|tyre tie-yer|tyres tie-yers`.split('|').forEach(p=>{const i=p.indexOf(' ');o[p.slice(0,i)]=p.slice(i+1)});return o})();
const SOFT={the:'de',that:'dat',this:'dis',these:'dies',those:'dows',their:'der',there:'der',them:'dem',then:'den',than:'den',with:'wit',think:'tink',thing:'ting',things:'tings',nothing:'natting',something:'samting',other:'adder',others:'adders',another:'enadder',everything:'evrieting',through:'troe',three:'trie',both:'boot'};
const accent=(t,v)=>{const na=v&&/^(af|nl)/i.test(v.lang),D=na?SOFT:AFR;return t.replace(/[A-Za-z]+(?:'[a-z]+)?/g,w=>{const l=w.toLowerCase();let r=D[l];if(!r){if(na||l.length<4)return w;
    r=l.replace(/^th/,'t').replace(/^wh?(?=[aeiou])/,'v').replace(/([aeiou])ve$/,'$1fe').replace(/^j/,'ch').replace(/^qu/,'kv');if(r===l||r.length<4)return w}
  return w[0]!==l[0]?r[0].toUpperCase()+r.slice(1):r})};
// find a British man, and the most Afrikaans man this browser has
const NOTM=/female|tessa|leah|adri|colette|fenna|ellen|claire|dena|hanna|google nederlands|kate|serena|sonia|libby|hazel|susan|martha|stephanie|maisie|fiona|moira|karen|samantha|zira|victoria|flo\b|sandy|shelley|grandma/i;
function castVoices(vs){const L=p=>v=>p.test(v.lang.replace('_','-')),man=/\b(daniel|arthur|george|ryan|oliver|brian|thomas|noah|ethan|alfie|elliot|jamie|malcolm|eddy|reed|rocko|grandpa)\b|\bmale\b/i,ok=v=>!NOTM.test(v.name),gb=vs.filter(v=>L(/^en-GB/i)(v)&&ok(v));
  const a=gb.find(v=>man.test(v.name))||gb[0]||vs.find(v=>L(/^en/i)(v)&&ok(v))||vs.find(L(/^en/i))||null;
  const nl=vs.filter(v=>L(/^nl/i)(v)&&ok(v)),b=vs.find(v=>L(/^af/i)(v)&&ok(v))||vs.find(v=>L(/^en-ZA/i)(v)&&ok(v))||nl.find(v=>/xander|maarten|frank|ruben|arnaud|bart|\bmale\b/i.test(v.name))||nl[0]||gb.find(v=>v!==a&&man.test(v.name))||a;
  const o=DB.opt,A=vs.find(v=>v.name===o.vA)||a,Z=vs.find(v=>v.name===o.vB)||b;return [A,Z,!!Z&&/^(af|nl)|^en.ZA/i.test(Z.lang)]}
// both deep, one a step above the other, so it is always obvious who is talking; excitement shows in the pace
const vTone=(an,v,hi)=>[(an?.82:.42)+Math.random()*.03,(an?1.02:1)+(hi?.09:0)+Math.random()*.04];

const WXL={sun:'glorious sunshine and a scorching track',cloud:'grey skies and a cool track',light:'light rain falling and a greasy surface',heavy:'heavy rain, and visibility is going to be dreadful',mixed:'changeable skies overhead, and rain is a real possibility'};
const OPEN=['Oh my word! ','Look at this! ','Here we go! ','Wow! ','Goodness me! ','Oh, yes! ','Would you look at that! ','Incredible! ','Get in there! ','Oh, I say! '],CLOSE=[' What a racer.',' Proper racing, this.',' Lovely stuff.',' The crowd love it!',' Fabulous.',' Wonderful to watch.',' Edge of the seat stuff.',' Tremendous.'];
const HYPE=new Set(['pass','lead','contact','fl','win','gravel']);
// lap times and positions as a person would say them
const FEM=new Set(DRV.filter(d=>/^(Rhoda|Dot|Wanda|Paige|Eileen|Anita|Bea|Carrie|Sandy)\b/.test(d)).map(d=>sur({name:d})));
const sayT=t=>t.replace(/(\d+):(\d\d)\.(\d)\d*/g,(m,a,b,c)=>`${a} ${+b<10?'oh '+ +b:b} point ${c}`).replace(/\bP(\d+)\b/g,'P $1');
const Comm={on:!DB.opt.nocomm,q:[],busy:false,lastSay:0,voice:null,til:0,recent:[],
  cast(){try{const [a,b,z]=castVoices(speechSynthesis.getVoices());this.voice=a;this.voice2=b;this.za=z}catch(e){}},
  init(){if(this.inited)return;this.inited=true;this.cast()},
  // one voice at a time: every line gets a number, and only the current one may say it has finished
  id:0,reply:null,cur:0,ended:-1e9,calm:0,quiet:0,
  reset(){this.stop();this.q=[];this.ended=-1e9;this.calm=0;this.anT=-1e9;this.lastSay=performance.now();this.quiet=16000+Math.random()*9000},
  hush(){this.id++;this.busy=false;this.reply=null;try{speechSynthesis.cancel()}catch(e){}},
  stop(){this.hush();$('#wcom').classList.remove('show');Snd.duck(false)},
  // after a line they let the pictures talk; a small story waits for a long gap, big news only for a breath
  done(){if(!this.busy)return;const n=performance.now();this.busy=false;this.ended=this.lastSay=n;this.calm=n+(this.reply?2500:3000+Math.random()*3200);this.quiet=9500+Math.random()*7000;Snd.duck(false)},
  line(key,P=LINES,fem){let pool=P[key];if(fem){const p=pool.filter(s=>!/\b(he|him|his|man)\b/i.test(s));if(p.length)pool=p}const fresh=pool.filter(s=>!this.recent.includes(s)),s=pickL(fresh.length?fresh:pool);this.recent.push(s);if(this.recent.length>90)this.recent.shift();return s},
  say(key,o,pri=1){if(!W||W.Q&&key[0]!=='q'||W.ff||W.sp>2||!this.on||!LINES[key])return;const now=performance.now(),rp=W.shot&&W.shot.rp;if((rp||W.rpPend)&&pri<5&&!/^rp/.test(key))return;if(rp&&pri>=5)rp.bail=1;
    // stop-the-race news may cut in on small talk, but never on another big moment
    if(pri>=5){this.q=[];if(this.busy&&this.cur<=2){this.hush();this.ended=now;Snd.duck(false)}this.reply=null}
    this.q=this.q.filter(x=>x.key!==key);this.q.push({key,o:o||{},pri,t:now});this.q.sort((a,b)=>b.pri-a.pri||b.t-a.t);if(this.q.length>3)this.q.length=3},
  replay(key,o){this.q=this.q.filter(x=>x.pri>=4);this.reply=null;if(Math.random()<.5&&EXP[key]&&this.on&&!(W.sp>2)){this.anT=performance.now();this.q=this.q.filter(x=>x.pri>=5);this.q.push({who:1,key,o,pri:4,t:performance.now(),text:this.line(key,EXP,['a','b'].some(k=>FEM.has(o[k])))})}else this.say(key,o,4)},
  words(x){let text=fillL(this.line(x.key),x.o);if(HYPE.has(x.key)){if(Math.random()<.18&&!/^(Oh|Ooh|Sparks|Bump|Here|There|Wow|Look|And|Get|Incredible|Victory|Disaster|What)/.test(text))text=pickL(OPEN)+text;else if(Math.random()<.12)text+=pickL(CLOSE)}return text},
  tick(){if(!this.on)return;const now=performance.now();let sp=false;try{sp=speechSynthesis.speaking}catch(e){}
    if(this.busy){if(now>this.til&&(!this.spoke||!sp||now>this.til+9000)){if(this.spoke&&sp)this.hush(),this.busy=true;this.done()}else return}
    if(now>this.ended+1400){const C=$('#wcom').classList;if(C.contains('show'))C.remove('show')}
    this.q=this.q.filter(x=>now-x.t<(x.pri>=5?14000:x.pri>=4?8000:x.pri>=3?6000:4000));
    if(!(W.shot&&W.shot.rp))this.q=this.q.filter(x=>!/^rp/.test(x.key));
    if(W.rpPend&&!(this.q[0]&&this.q[0].pri>=5))return;const top=this.q[0],since=now-this.ended;let x=null;
    if(this.reply){if(top&&top.pri>=4)this.reply=null;else{if(since<450)return;x=this.reply;this.reply=null}}
    if(!x){if(top){if(top.pri>=4?since<450:rpDue()&&W.t-W.ev.t>1.2?true:top.pri>=3?since<2200:now<this.calm)return;x=this.q.shift()}else{if(now-this.lastSay>this.quiet&&state==='wrace'&&W.t>20)this.filler();return}}
    const an=x.who===1,text=an?x.text:this.words(x);this.busy=true;this.cur=an?1:x.pri;this.lastSay=now;const id=++this.id;
    // now and then the expert answers, about this line only
    if(!an&&EXP[x.key]&&state==='wrace'&&!/^rp/.test(x.key)&&!rpDue()&&now-(this.anT||-1e9)>17000&&Math.random()<(x.pri>=6?.95:.55)){this.anT=now;this.reply={text:this.line(x.key,EXP,['a','b','c'].some(k=>FEM.has(x.o[k]))),who:1}}
    $('#wcomW').textContent=CREW[an?1:0];$('#wcom').classList.toggle('an',an);$('#wcomT').textContent=text;$('#wcom').classList.add('show');
    this.til=now+1100+text.length*66;this.spoke=false;
    if(Snd.on&&'speechSynthesis' in window){try{const vo=an?this.voice2:this.voice,u=this.u=new SpeechSynthesisUtterance(an?accent(sayT(text),vo):sayT(text));u.lang=vo?vo.lang:'en-GB';if(vo)u.voice=vo;[u.pitch,u.rate]=vTone(an,vo,/!/.test(text)&&x.pri>=3);
      u.onend=u.onerror=()=>{if(id===this.id)this.done()};speechSynthesis.speak(u);this.spoke=true;this.til+=2500;Snd.duck(true)}catch(e){}}},
  filler(){const S=standings().filter(b=>!b.dnf&&b.fin==null);if(S.length<2)return;const opts=[];
    opts.push(()=>this.say('fGap',{a:sur(S[0]),b:sur(S[1]),g:Math.max(.1,S[1].gap-S[0].gap).toFixed(1)},0));
    if(S.length>2)opts.push(()=>this.say('fTop',{a:sur(S[0]),b:sur(S[1]),c:sur(S[2])},0));
    const mv=S.map((b,i)=>({b,p:i+1,n:b.grid-(i+1)})).sort((x,y)=>y.n-x.n)[0];if(mv&&mv.n>=2)opts.push(()=>this.say('fMover',{a:sur(mv.b),n:NUM[mv.n]||mv.n,g:mv.b.grid,p:mv.p},0));
    if(W.fastest)opts.push(()=>this.say('fFast',{a:sur(W.fastest.b),t:fmt(W.fastest.t)},0));
    const tw=S.slice().sort((x,y)=>(y.c.wear||0)-(x.c.wear||0))[0];if(tw&&(tw.c.wear||0)>.3)opts.push(()=>this.say('fTyre',{a:sur(tw),y:tw.tire.name.toLowerCase()+'s',w:Math.round(tw.c.wear*100)},0));
    opts.push(()=>this.say('fWx',{c:WX.rain>.6?'heavy rain and soaking wet':WX.rain>.1?'light rain falling':WX.wet>.45?'dry skies but a wet track':WX.wet>.12?'damp in places':'dry'},0));
    const ws=windSay();if(W.wind&&W.wind.g>4)opts.push(()=>this.say('fWind',{c:ws},0));if(W.tk&&W.tk.rub>.6&&WX.wet<.1)opts.push(()=>this.say('fRub',{},0));
    for(let i=1;i<Math.min(8,S.length);i++){const pa=avgPace(S[i],2),pb=avgPace(S[i-1],2),d=pa&&pb?pb-pa:0,g=S[i].gap-S[i-1].gap;if(d>.25&&g>1.2&&g<d*9){opts.push(()=>this.say('fGain',{a:sur(S[i]),b:sur(S[i-1]),g:d.toFixed(1)},0));break}}
    const po=W.bots.find(b=>b.grid===1),pp=S.indexOf(po)+1;if(pp>3)opts.push(()=>this.say('fPole',{a:sur(po),p:pp},0));
    if(twoRule()&&W.t>W.laps*W.L0*.35){const o=S.slice(0,6).find(b=>!b.stops);if(o)opts.push(()=>this.say('fStop',{a:sur(o)},0))}
    let k=pickL(opts),n=0;while(k===this.lf&&n++<4)k=pickL(opts);this.lf=k;k();this.lastSay=performance.now()}
};
function watchOvertakes(){
  const S=W.bots.filter(b=>!b.dnf&&!b.gone&&b.fin==null&&b.lapsDone>=0).sort((a,b)=>b.prog-a.prog),prev=W.order;W.order=S;
  if(!prev||W.t-W.goT<5||neutral())return;
  const pos=new Map(prev.map((b,i)=>[b,i]));let best=null;
  for(let i=0;i<S.length;i++){const a=S[i],pi=pos.get(a);if(pi==null||pi<=i)continue;
    for(let k=i+1;k<S.length;k++){const b=S[k],pk=pos.get(b);if(pk!=null&&pk<pi&&b.ghost<=0&&!b.ps&&!a.ps&&b.c.v>25&&a.prog-b.prog>2&&a.prog-b.prog<60){a.ov=(a.ov||0)+1;b.lost=(b.lost||0)+1;if(!best||i<best.i)best={a,b,i}}}}
  if(!best)return;const p=best.i+1;
  if(p<=6)noteEv('pass',best.a,best.b,7-p);
  const ps=W.ps||(W.ps=new Map()),bk=ps.get(best.b.code+best.a.code),A=best.a,Z=best.b,ty=bk&&W.t-bk<25?'repass':(Z.c.wear||0)-(A.c.wear||0)>.3&&Z.tire.slick===A.tire.slick?'passTyre':'pass';ps.set(A.code+Z.code,W.t);
  if(p===1)Comm.say(ty==='repass'?'repass':'lead',{a:sur(best.a),b:sur(best.b),p},4);
  else if(W.rt-(W.lastPass||-9)>4||best.a===W.follow||best.b===W.follow){W.lastPass=W.rt;Comm.say(ty,{a:sur(best.a),b:sur(best.b),p,q:p+1},p<=3?3:2)}
}

/* ---------------- weather: real rain cells drift over the circuit; the radar draws them and rainAt samples them ---------------- */
// distances are in radar radii, the circuit is at 0,0; a cell keeps its shape while it moves and swells or fades a little
const WX={dyn:false,rain:0,wet:0,cells:[],pr:0,pw:0,vt:0,ft:0,wind:0,sp:.01};
function cellAt(c,x,y,t){const dx=x-c.x-c.vx*t,dy=y-c.y-c.vy*t,a=Math.atan2(dy,dx),r=c.r*(1+.16*Math.sin(a*2+c.s)+.1*Math.sin(a*3+c.s*2.7)+.06*Math.sin(a*5+c.s*4)),d=Math.hypot(dx,dy)/r;if(d>=1)return 0;const u=Math.min(1,(1-d)*2.6);return c.k*(1+.12*Math.sin(t*c.g+c.s))*u*u*(3-2*u)}
function rainXY(x,y,t,seen){let m=0;for(const c of WX.cells){if(seen!=null&&Math.hypot(c.x+c.vx*seen,c.y+c.vy*seen)-c.r>1)continue;m=Math.max(m,cellAt(c,x,y,t))}return Math.min(1,m)}
const rainAt=t=>rainXY(0,0,t);
function setupWx(){const w=WEATHER[sel.weather],R=Math.random;WX.dyn=!!w.dyn;WX.wet=w.wet;WX.vt=WX.ft=0;WX.cells=[];
  const D=sel.laps*W.lapEst,a=R()*6.283;WX.wind=a;WX.sp=1/clamp(D*.42,40,4000);
  // a cell that passes the circuit at time t, missing its centre by m
  const add=(t,r,k,m=0,j=.12)=>{const b=a+(R()-.5)*j,sp=WX.sp*(.9+R()*.2),vx=Math.cos(b)*sp,vy=Math.sin(b)*sp;WX.cells.push({x:-vx*t-Math.sin(b)*m,y:-vy*t+Math.cos(b)*m,vx,vy,r,k,s:R()*6.28,g:.004+R()*.012})};
  if(WX.dyn){const q=R(),s=()=>R()<.5?-1:1;
    if(q<.42){const t=D*(.3+R()*.3);add(t,.3+R()*.18,.5+R()*.5,(R()-.5)*.25);if(R()<.35)add(t+D*.4,.3,.4+R()*.4,(R()-.5)*.4)}
    else if(q<.66){add(-D*(.02+R()*.08),.5+R()*.2,.62,0);WX.wet=.7;if(R()<.4)add(D*(.65+R()*.3),.3,.4+R()*.4,(R()-.5)*.3)}
    else if(q<.86){const t=D*(.3+R()*.15);add(t,.36,.42);add(t+D*.22,.5,.75);add(t+D*.5,.75,1)}
    else{add(D*(.3+R()*.2),.34,.8,s()*(.44+R()*.12));add(D*(.7+R()*.2),.3,.6,s()*.5)}
    // a full-length Grand Prix has time for a second or third act
    if(D>2400)for(let i=0;i<2;i++)if(R()<.45)add(D*(.55+R()*.4),.14+R()*.14,.4+R()*.6,(R()-.5)*.3);
    for(let i=0;i<4;i++)add(D*(R()*1.5-.2),.12+R()*.2,.25+R()*.6,s()*(.62+R()*.5),.05);
    if(q<.42||q>=.66)while(rainAt(0)>.02)WX.cells=WX.cells.filter(c=>cellAt(c,0,0,0)<=.02);
    WX.rain=rainAt(0)}
  else{WX.rain=w.rain?Math.max(.45,w.wet):0;if(WX.rain)WX.cells=[{x:0,y:0,vx:0,vy:0,r:40,k:WX.rain,s:0,g:0}]}
  WX.pr=WX.rain;WX.pw=WX.wet;env.wet=WX.wet;env.trackT=w.dyn?lerp(24,15,Math.min(1,WX.wet*1.3)):w.trackT;
}
const wetNext=(wet,rain,dt)=>{dt/=WK;const g=Math.min(1,rain*1.05);return g>wet?wet+Math.min(g-wet,(.012+rain*.02)*dt):wet-Math.min(wet-g,.0045*dt)};
function wxStep(dt){if(!WX.dyn){if(env.t0==null){env.t0=env.trackT;env.ta=(Math.random()<.5?-1:1)*(2+Math.random()*(env.trackT>38?5:3))}if(W.n%600===0)env.tl=env.trackT;env.trackT=env.t0+env.ta*Math.sin(Math.min(1.6,W.t/(W.laps*W.L0)*2.2));return}
  WX.rain=rainAt(W.t);WX.wet=wetNext(WX.wet,WX.rain,dt);
  env.wet=WX.wet;env.trackT=lerp(24,15,Math.min(1,WX.wet*1.3));
  if(WX.pr<.12&&WX.rain>=.12)Comm.say('rainStart',{track:circ().name},4);
  if(WX.pr<.62&&WX.rain>=.62)Comm.say('rainHeavy',{track:circ().name},3);
  if(WX.pr>=.08&&WX.rain<.08)Comm.say('rainStop',{},3);
  if(WX.pw>=.3&&WX.wet<.3&&WX.rain<.1)Comm.say('drying',{},3);
  WX.pr=WX.rain;WX.pw=WX.wet;
}
function wxVisual(){const r=WX.rain,wet=WX.wet,P0=WEATHER.cloud,P1=WEATHER.light,P2=WEATHER.heavy,[A,B,u]=r<.45?[P0,P1,r/.45]:[P1,P2,(r-.45)/.55];
  const mix=(a,b)=>_c1.set(a).lerp(_c2.set(b),u).getHex();
  const q=(a,b)=>lerp(a,b,u);applyLook({top:mix(A.top,B.top),hor:mix(A.hor,B.hor),fog:[q(A.fog[0],B.fog[0]),q(A.fog[1],B.fog[1])],sun:q(A.sun,B.sun),hemi:q(A.hemi,B.hemi),sunCol:0xffffff,cloudCol:mix(A.cloudCol,B.cloudCol),road:_c1.set(P0.road).lerp(_c2.set(P2.road),wet).getHex()},r,wet);
  const n=Math.round(r*4000);rainGeo.setDrawRange(0,n*2);rainLines.visible=n>20}
// is something on the radar now that will reach us within s seconds? (what a careful eye would conclude, not a promise)
function rainNear(s){if(!WX.dyn||WX.rain>.08)return false;for(let q=10;q<=s;q+=10)if(rainXY(0,0,W.t+q,W.t)>.15)return true;return false}
const RADC=[[.06,'#1c6b3f'],[.2,'#2fa84f'],[.36,'#9ccf3a'],[.5,'#f3c820'],[.66,'#f0801c'],[.84,'#e0263a']];
function drawRadar(cv,t){if(!cv)return;const S=cv.width,M=S/2,key=Math.round(t*(state==='wgrid'?20:1))+curCirc.id,x=cv.getContext('2d');if(!cv._o){cv._o=document.createElement('canvas');cv._o.width=cv._o.height=S}if(cv._k!==key){cv._k=key;radarBase(cv._o,t)}x.globalCompositeOperation='copy';x.drawImage(cv._o,0,0);x.globalCompositeOperation='source-atop';
  if(!RMQ.matches){const sw=(performance.now()/2600)%1*6.283;for(let e=0;e<9;e++){x.beginPath();x.moveTo(M,M);x.arc(M,M,M*.985,sw-e*.07-.07,sw-e*.07);x.closePath();x.fillStyle=`rgba(150,255,200,${.15*(1-e/9)})`;x.fill()}}x.globalCompositeOperation='source-over'}
const RMQ=matchMedia('(prefers-reduced-motion:reduce)');
function radarBase(cv,t){const S=cv.width,g=cv.getContext('2d'),n=46,q=S/n,M=S/2;g.globalCompositeOperation='source-over';g.fillStyle='#0b1512';g.fillRect(0,0,S,S);
  if(WX.cells.length)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n*2-1,y=(j+.5)/n*2-1;if(x*x+y*y>1)continue;const v=rainXY(x,y,t)*(1+.14*(hsh(i,j,Math.floor(t/6))-.5));let c=null;for(const [a,h] of RADC)if(v>=a)c=h;if(c){g.fillStyle=c;g.fillRect(i*q,j*q,q+.5,q+.5)}}
  g.strokeStyle='rgba(190,230,210,.28)';g.lineWidth=S/190;for(const r of[.33,.66,.985]){g.beginPath();g.arc(M,M,M*r,0,7);g.stroke()}g.beginPath();g.moveTo(M,0);g.lineTo(M,S);g.moveTo(0,M);g.lineTo(S,M);g.stroke();
  // the circuit itself sits in the middle, drawn larger than scale so its shape can be read
  const k=S*.17/Math.max(T.bx||(T.bx=Math.max(Math.max(...T.X)-Math.min(...T.X),Math.max(...T.Z)-Math.min(...T.Z))),1),cx=T.cx0??(T.cx0=(Math.max(...T.X)+Math.min(...T.X))/2),cz=T.cz0??(T.cz0=(Math.max(...T.Z)+Math.min(...T.Z))/2);
  g.beginPath();for(let i=0;i<T.N;i+=4){const X=M+(T.X[i]-cx)*k,Y=M+(T.Z[i]-cz)*k;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();g.lineJoin='round';g.strokeStyle='#06100c';g.lineWidth=S/38;g.stroke();g.strokeStyle='#fff';g.lineWidth=S/80;g.stroke();
  g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.beginPath();g.arc(M,M,M,0,7);g.fill();g.globalCompositeOperation='source-over'}
const trackWord=()=>WX.wet<.12?'Dry':WX.wet<.45?'Damp':'Wet';
function updForecast(){if(!W)return;const e=$('#wfc');if(!$('#rad'))e.innerHTML='<div class="fh"><b>Radar</b><span id="radT"></span></div><canvas id="rad" width="292" height="292" role="img" aria-label="Rain radar with the circuit in the middle"></canvas><p id="wndT"></p>';
  setTxt('wndT',windShort());setTxt('radT',`Track ${trackWord().toLowerCase()}${WX.wet>=.12?' '+Math.round(WX.wet*100)+'%':''}`)}
// the grid screen replays the last few minutes so the direction of travel is easy to read
setInterval(()=>{if(!W||document.hidden||paused)return;if(state==='wgrid'&&W.Q);else if(state==='wgrid'){const n=17,f=Math.floor(performance.now()/170)%(n+5),k=Math.min(n,f),sp=Math.min(3000,1.1/WX.sp),t=W.t-sp*(1-k/n);drawRadar($('#gradar'),t);setTxt('gradT',k===n?'Now':`${Math.round((W.t-t)/60*10)/10} min ago`)}else if(state[0]==='w'&&!$('#whud').hidden)drawRadar($('#rad'),W.t)},120);

/* ---------------- tire strategy: every driver plans the whole race from what the radar shows them ---------------- */
function grOf(t,w){const f=w*4,i0=Math.min(3,Math.floor(f));return lerp(t.grip[i0],t.grip[i0+1],f-i0)}
// how much grip wear costs before the cliff: over a long race each lap costs less, so stops stay at one or two
function wearF(w){return Math.max(.72,1-WQ*w**1.4-(w>.85?(w-.85)*1.3:0))}
function pitIdx(c){let q=c.idx;if(q>T.N/2)q-=T.N;return q}
// lap time of each compound against wetness, relative to a soft on a dry track (measured over simulated laps)
const PWK=[0,.15,.3,.5,.75,1],PACE={S:[1,1.055,1.18,1.45,1.8,2.2],M:[1.006,1.08,1.245,1.49,1.82,2.22],H:[1.014,1.11,1.29,1.52,1.88,2.26],I:[1.18,1.13,1.09,1.1,1.22,1.47],W:[1.33,1.26,1.2,1.14,1.16,1.18]},HOT={S:1.018,M:1,H:1.007};
function paceOf(t,w){if(w<.05&&env.trackT>38&&HOT[t.id])return HOT[t.id];let i=0;while(i<4&&w>PWK[i+1])i++;const p=PACE[t.id];return lerp(p[i],p[i+1],clamp((w-PWK[i])/(PWK[i+1]-PWK[i]),0,1))}
const bestPace=w=>Math.min(...TIRES.map(t=>paceOf(t,w)));
function setupStrat(){W.L0=W.lapEst/bestPace(WX.dyn?0:WX.wet);W.pitLoss=T.pit?(T.pit.ib-T.pit.ia)*T.ds*(1/22.5-1/68)+6.5:1e4}
// how wet this driver expects each remaining lap to be: only cells already on the radar, and each judges speed and path a little differently
function wetAhead(b,n){if(!WX.dyn)return Array(n).fill(WX.wet);const e=b.eye||[0,0,1],o=[];let w=WX.wet,t=0;for(let l=0;l<n;l++){let s=0;for(let q=0;q<12;q++){const dt=W.L0*1.05/12;t+=dt;const d=t*WX.sp*e[1];w=wetNext(w,rainXY(-Math.sin(WX.wind)*d,Math.cos(WX.wind)*d,W.t+t*(1+e[0]),W.t)*e[2],dt);s+=w*(1-.4*(W.tk?W.tk.dry:0))}o.push(s/12)}return o}
function plan(b,n,cur,wear){
  // most only fit intermediates once it is raining or damp; a gambler will go early when rain is on its way in
  const grooved=WX.rain>.12||WX.wet>.14||(b.gam||0)>.45&&rainNear(Math.min(110,W.L0*1.1));
  const ws=wetAhead(b,n),L0=W.L0,loss=W.pitLoss,LF=t=>1/(t.life*LK)*(b.wr||1),
    // cost of a stint of 1..n laps that starts on lap i with wear w0
    runs=(t,w0,i)=>{const o=[0];let c=0,u=w0;const lf=LF(t);for(let q=i;q<n;q++){const w=ws[q],lt=L0*paceOf(t,w),d=lt*lf*(t.id==='I'&&w<.25?4:t.id==='W'&&w<.35?5:1);c+=lt*wearF(Math.min(1.2,u+d/2))**-.55+(u+d>.92?(u+d-.92)*28:0);u+=d;o.push(c)}return o},
    tab=TIRES.map(t=>Array.from({length:n},(_,i)=>i===0||n<70||i%2===0?runs(t,0,i):null)),run=(t,w0,i,m)=>{const a=tab[TIRES.indexOf(t)][i]||(tab[TIRES.indexOf(t)][i]=runs(t,0,i));return a[m]},B=Array(n+1);B[n]={c:0,t:null};
  for(let i=n-1;i>=0;i--){let k={c:1e9};for(const t of TIRES)if(t.slick||i>0||grooved)for(let m=1;m<=n-i;m++){const c=1.2+run(t,0,i,m)+(i+m<n?loss+B[i+m].c:0);if(c<k.c)k={c,t,m}}B[i]=k}
  const each=TIRES.map(t=>{let k=1e9;for(let m=1;m<=n;m++)k=Math.min(k,run(t,0,0,m)+(m<n?loss+B[m].c:0));return t.slick||grooved?k:1e6+k});
  const two=twoRule()&&!b.usedWet&&ws.every(w=>w<.22)&&(b.used?b.used.size:0)<2,had=two&&b.used&&b.used.size?[...b.used][0]:cur&&cur.id;
  if(two)TIRES.forEach((t,i)=>{if(t.slick&&(!cur||t.id===had)){let k=1e9;for(let m=1;m<n;m++)for(const u of TIRES)if(u.slick&&u!==t)k=Math.min(k,run(t,0,0,m)+loss+1.2+run(u,0,m,n-m));each[i]=k}});
  let stay=1e9,when=n;const cr=cur?runs(cur,wear,0):null;if(cur)for(let m=1;m<=n;m++){const c=cr[m]+(m<n?loss+(two?Math.min(...TIRES.filter(u=>u.slick&&u.id!==had).map(u=>1.2+run(u,0,m,n-m))):B[m].c):two?200:0);if(c<stay){stay=c;when=m}}
  const pick=two&&cur?TIRES.map((t,i)=>[each[i],t]).filter(x=>x[1].slick&&x[1].id!==had).sort((x,y)=>x[0]-y[0])[0]:null;
  return {now:pitCost()+(pick?pick[0]:B[0].c),tire:pick?pick[1]:B[0].t,stay,when,each,ws}}
function startTire(b){const p=plan(b,W.laps),c=p.each.map(v=>v+(Math.random()+Math.random()-1)*Math.min(12,W.L0*.1)*(.7+1.5*(b.gam||0)));return TIRES[c.indexOf(Math.min(...c))]}
function chooseTire(b){return plan(b,Math.max(1,W.laps-b.lapsDone-1)).tire}
// come out behind slower traffic and the new tires are wasted
function rejoin(b){const g=b.gap+pitCost(),S=W.bots.filter(o=>o!==b&&!o.dnf&&!o.gone&&o.fin==null&&!o.ps).sort((x,y)=>x.gap-y.gap),k=S.findIndex(o=>o.gap>g);return {p:(k<0?S.length:k)+1,a:S[(k<0?S.length:k)-1]||null,d:k<0?null:S[k]}}
function pitDecision(b){if(W.Q)return;if((b.me||b.eng)&&!window.__auto||!T.pit||b.fin!=null||b.dnf||b.ps||b.wantPit)return;
  const n=W.laps-(b.lapsDone+1);if(n<1)return;
  const P=plan(b,n,b.tire,b.c.wear||0),gain=P.stay-P.now;let why=null,need=.8+b.nerve*2.6;
  // staying out on slicks in the rain and hoping is a gamble too
  if(b.tire.slick&&!P.tire.slick&&WX.wet<.3)need+=(b.gam||0)**2*16;
  // cover a rival who has just stopped, undercut one we are stuck behind, and avoid dropping into a queue
  if(P.tire.slick===b.tire.slick){const S=standings(),i=S.indexOf(b),near=[S[i-1],S[i+1]].filter(o=>o&&!o.dnf&&Math.abs(o.gap-b.gap)<3+W.pitLoss);if(near.some(o=>o.outT&&W.t-o.outT<W.L0*.9))need-=1.6;else if(S[i-1]&&b.gap-S[i-1].gap<1.2)need-=.8;const r=rejoin(b);if(r.a&&b.gap+W.pitLoss-r.a.gap<1.5)need+=1.3}
  if(b.order&&!neutral()&&n>=1)why='order';else if(b.wing||b.need||b.bo)why='wing';else if(gain>need)why=P.tire.slick!==b.tire.slick?'wx':'wear';
  if(why&&why!=='wing'&&why!=='order'&&W.bots.some(o=>o!==b&&o.box===b.box&&!o.dnf&&(o.wantPit||o.ps))&&gain<need+14&&(b.c.wear||0)<.95)why=null;
  // nobody throws away a healthy set early just because another compound looks a little better on paper
  if(why==='wear'&&(b.c.wear||0)<.45&&!neutral())why=null;
  if(why){b.wantPit=why;b.next=P.tire;if(!P.tire.slick&&WX.wet<.14&&WX.rain<.1&&!seen('gmb',25)){Comm.say('gamble',{a:sur(b),t:P.tire.name.toLowerCase()+'s'},3);rc(`${b.code} · pitting early for ${P.tire.name.toLowerCase()} tires`)}}
}
function refreshModel(b){const old=b.m;scene.remove(old.g);disposeTree(old.g);const m=makeCar(b.liv,0,b.tire.col);scene.add(m.g);b.m=m;const i=botMdls.indexOf(old);if(i>=0)botMdls[i]=m}
function onPitIn(b){const S=standings(),p=S.indexOf(b)+1,o={a:sur(b),p,y:(b.next||b.tire).name.toLowerCase()+'s'};
  if(p<=8||b===W.follow)Comm.say(b.wantPit==='wx'?'pitWx':b.wantPit==='wing'?'pitWing':'pitIn',o,2);
  if(b.eng)W.pitEvent={b,done:false};else if(p<=6&&!W.pitEvent)W.pitEvent={b,done:false};else if(p<=6&&W.pitEvent.done)W.pitEvent={b,done:false}}
function servedPen(b){if(!b.order)return;rc(`${b.code} · ${PNAME[b.order.k]} served`,'ok');b.order=null;b.srv=0}
function finishStop(b){const was=b.tire;b.tire=b.next||chooseTire(b);(W.stopL=W.stopL||[]).push({b,at:Math.max(0,b.prog/T.L),l:Math.min(W.laps,b.lapsDone+(b.c.s>T.L/2?1:0)+(b.c.s>T.L/2?0:0)),f:was,t:b.tire,s:b.stopLen});b.c.tire=b.tire;b.c.T=b.tire.start;b.c.wear=0;if(b.eng&&E)sysStop(b);b.stops=(b.stops||0)+1;b.fitP=b.prog;
  b.outT=W.t;if(b.eng&&E){E.chk=W.t+14;E.pitted=1}if(b.me){$('#tring').setAttribute('stroke',b.tire.col);$('#tlet').textContent=b.tire.id;$('#tname').textContent=b.tire.name}
  logTire(b);b.bo=null;refreshModel(b);repair(b);
  const st=b.stopLen,S=standings();if(S.indexOf(b)<8||b===W.follow)Comm.say(b.exT?'pitLong':st>4.5?'pitSlow':'pitOut',{a:sur(b),t:st.toFixed(1),y:b.tire.name.toLowerCase()+'s'},st-(b.exT||0)>4.5?3:2)}
/* ---------------- pit lane: every car follows a set path in, to its box and out again. Each one looks along its own path and stops for whoever is on it,
   so nobody drives through anybody, and a car only leaves its box into a gap ---------------- */
const PV=22.2;
const pitQ=c=>{let fo=c.s-T.S[c.idx];if(fo>T.L/2)fo-=T.L;else if(fo<-T.L/2)fo+=T.L;return pitIdx(c)+fo/T.ds};
function pitIn(b){const c=b.c;b.ps=2;c.pit=true;b.pq=pitQ(c);b.po=b.po0=c.off;b.pv=Math.min(c.v,30);b.pa=0;b.held=0;b.rel=0;b.wait=0;b.pw=0;b.mrg=0;b.sd=b.so=null;b.srv=0;b.hs=0;b.ph0=c.h-Math.atan2(T.tx[c.idx],T.tz[c.idx]);b.ph0=Math.atan2(Math.sin(b.ph0),Math.cos(b.ph0));onPitIn(b)}
// where this car wants to be, sideways, at any point of the lane
function pitOff(b,q){const P=T.pit,sp=(P.box[1]-P.box[0])*T.ds,sw=clamp(2*(sp-5.8),14,24);let o=q<P.ib-20?lerp(b.po0,P.lane,sm01((q-P.ia)/16)):lerp(P.lane,HW-1.3,sm01((q-(P.ib-20))/17));
  if(b.rel)return lerp(P.bay,o,sm01((q-P.box[b.box])*T.ds/sw));if(b.ps===5||b.ps===6)return o;
  const d=(P.box[b.box]-q)*T.ds;return b.wait?lerp((P.lane+P.bay)/2,o,sm01((d-6.6)/10)):lerp(P.bay,o,sm01(d/sw))}
// who goes first where the cars merge into the lane. One answer for every pair, so two cars can never wait for each other: clear of each other side by side,
// the one nearer the lane goes; otherwise the one in front. A car let out of a stopped queue (mrg) goes before everybody
const pitMrg=b=>b.ps===2&&b.pq<T.pit.ia+18;
function pitFirst(o,b){if(!o.mrg!==!b.mrg)return !!o.mrg;const d=(o.pq-b.pq)*T.ds,w=o.po-b.po;if(Math.abs(d)<6.4&&Math.abs(w)>1.9)return w>0;return d>0||d===0&&W.bots.indexOf(o)<W.bots.indexOf(b)}
function pitStep(b){const c=b.c,P=T.pit,box=P.box[b.box],near=o=>{let d=(o.pq-b.pq)*T.ds;return d},L=W.bots.filter(o=>o!==b&&!o.gone&&o.ps>=2&&o.pq!=null);
  const srv=b.order&&(!neutral()||b.srv)?b.order.k:null;
  if(b.ps===2&&!b.dnf&&srv==='dt'&&b.pq>P.ia+17){b.ps=5;b.srv=1}if(b.ps===2&&b.pq>P.ia+16&&(box-b.pq)*T.ds<70)b.ps=3;
  let v=PV,go=1e9;const dist=(box-b.pq)*T.ds;
  if(b.ps<=3){const mate=L.find(o=>o.box===b.box&&(o.ps===4||o.ps<=3&&near(o)>0||o.ps===5&&o.rel&&(o.pq-box)*T.ds<7));b.wait=mate&&dist>5?1:0;go=dist-(b.wait?6.6:0);
    if(!mate&&go<.3&&b.pv<.9){if(b.dnf){b.gone=true;b.m.g.visible=false;return}
      b.ps=4;b.pq=box;b.pv=0;b.held=0;b.stopT=b.stopLen=2.3+Math.random()*.9+(Math.random()<.06?3+Math.random()*3:0);const ex=repairTime(b)+(b.pen||0);if(b.eng&&b.late){b.stopT+=1.4;b.stopLen+=1.4;engSay('We called that late. The crew is still running out.',3)}b.exT=ex;b.stopT+=ex;b.stopLen+=ex;
      if(srv==='sg'){b.srv=1;b.stopT=b.stopLen=10;b.exT=0;rc(`${b.code} · serving stop-and-go`)}else if(b.pen){rc(`${b.code} · serving ${b.pen} seconds`);if(b.me||b.eng)flash(`Serving ${b.pen} seconds, then the stop`);b.pen=0}}}
  if(b.ps===4){b.stopT-=PDT;b.pv=0;if(b.stopT<=0){b.held+=PDT;
      // the crew holds the car until there is a hole in the traffic; a slow queue will let it in, and after a long wait they take a smaller hole
      let bad=false;const no=L.some(o=>{const fd=near(o);if(o.ps<=3&&o.po>P.lane+1.1&&fd>0&&fd<24&&o.box!==b.box)return true;if(o.ps===4||o.box===b.box&&o.wait||o.po>P.bay-1.9&&o.pv<1||o.ps<=3&&P.box[o.box]<box-1)return false;const d=near(o);if(d>-8.5&&d<7)return true;if(d>=0)return false;if(d>-9-o.pv*1.35){if(b.held>6&&d<-12-o.pv*.55){bad=bad||o.pv>14;return false}return true}return false});
      if(!no){if(bad)givePen(b,5,'unsafe release',1);if(b.srv)servedPen(b);else finishStop(b);b.ps=5;b.rel=1}}}
  if(b.ps===5&&b.pq>=P.ib-24)b.ps=6;
  if(b.ps!==4){v=Math.min(v,Math.sqrt(2*6.5*Math.max(0,go-.12))+.05);
    // look along the path: anything on it, or pulling onto it, sets the speed
    // at the entry everybody is heading for the same strip, so it is one queue: whoever is behind gives way at once. If it has stopped, the car at the front pulls out
    const mrg=pitMrg(b);if(!mrg)b.mrg=0;else if(b.pw>1&&!L.some(o=>pitMrg(o)&&(o.mrg||near(o)>0||near(o)===0&&W.bots.indexOf(o)<W.bots.indexOf(b))))b.mrg=1;
    if(mrg)for(const o of L){const d=near(o);if(o.ps>3||d>40||d<-6.4||!pitFirst(o,b))continue;v=Math.min(v,d<6.4?o.pv*.55:Math.sqrt(o.pv*o.pv*.96+2*6.5*Math.max(0,d-7)))}
    // a car staying out may be on the pit side of the road: do not cut across it. Whoever is ahead when they meet goes first, and that is decided once
    b.sd=null;if(mrg)for(const o of W.bots){if(o===b||o.gone||o.ps||o.c.v<.5)continue;const d=(pitQ(o.c)-b.pq)*T.ds,w=o.c.off-b.po;if(d<-6.2||d>6.2||w<=0||w>4.5)continue;if(b.so!==o){b.so=o;b.pgo=d<-1&&o.c.v<18}if(!b.pgo)v=Math.min(v,o.c.v*.6,Math.max(3,Math.sqrt(12*Math.max(0,20-(b.pq-P.ia)*T.ds))));if(w<2.3)b.sd=o}
    if(!(b.pw>14))for(const o of L){const d=near(o);if(d<=.5||d>46||d-5.9>go||mrg&&pitMrg(o)&&!pitFirst(o,b))continue;const his=o.ps===5&&o.rel&&o.po>P.lane+.3?Math.max(P.lane,o.po-2.2):o.po;let hit=false;for(const z of[-5.6,-2.8,0,2.8]){const at=Math.min(go,Math.max(0,d+z)),m=pitOff(b,b.pq+at/T.ds);if(m>his-2.08&&m<o.po+2.08&&Math.abs(d-at)<5.9){hit=true;break}}if(!hit)continue;
      v=Math.min(v,Math.sqrt(o.pv*o.pv*.96+2*6.5*Math.max(0,d-7)))}
    // and at the exit, the ones already back on the track may be braking for the first corner
    if(b.pq>P.ib-55)for(const o of W.bots){if(o===b||o.gone||o.ps>=2||o.c.off<HW-5)continue;let d=(pitQ(o.c)-b.pq)*T.ds;if(d<=0||d>60)continue;v=Math.min(v,Math.sqrt(o.c.v*o.c.v*.92+2*6.5*Math.max(0,d-8.5)))}
    b.pw=v<.3&&go>1?(b.pw||0)+PDT:b.pw>14&&b.pw<17?b.pw+PDT:0}
  // not across to the lane yet: stop short of where the wall begins, and the same before it ends on the way out
  if(b.ps===2||b.ps===3){const e=P.lane-1.7-b.po;if(e>0&&b.pq<P.ia+16){v=Math.min(v,Math.max(1.6,Math.sqrt(2*7*Math.max(0,(P.ia+14.5-b.pq)*T.ds-e*1.3))+1.6));if((P.ia+14.5-b.pq)*T.ds<e*1.1)v=0,b.hs=1}}
  // leaving: slot in behind a car that is already alongside at the end of the lane
  if(v<.08)v=0;const a=b.ps===4?0:clamp((v-b.pv)*6,-13,9.5);b.pa+=(a-b.pa)*Math.min(1,PDT*14);if(b.ps===4||b.pv+b.pa*PDT<=0&&v<.3){b.pv=0;b.pa=0}else b.pv=Math.max(0,b.pv+(v<b.pv?Math.min(b.pa,a):b.pa)*PDT);
  b.pq+=b.pv*PDT/T.ds;const want=b.ps===4?P.bay:pitOff(b,b.pq),dm=(b.hs?Math.max(.85*b.pv,1.4):.85*b.pv)*PDT,o0=b.po;b.po+=clamp(want-b.po,-dm,dm);b.hsT=b.hs?(b.hsT||0)+PDT:0;if(b.hs&&b.po>P.lane-1.7)b.hs=0;
  // never slide sideways into a car that is alongside
  if(b.sd&&b.po>o0)b.po=o0;
  if(b.ps!==4&&b.po!==o0&&!(b.hsT>12))for(const o of L){const d=near(o),g0=Math.abs(o.po-o0),g1=Math.abs(o.po-b.po);if(Math.abs(d)<5.9&&g1<2.12&&g1<g0){b.po=o0;break}}
 
  const N=T.N,f=Math.floor(b.pq),u=b.pq-f,i=((f%N)+N)%N,j=(i+1)%N,ox=T.X[i]+T.nx[i]*b.po,oz=T.Z[i]+T.nz[i]*b.po,x=lerp(ox,T.X[j]+T.nx[j]*b.po,u),z=lerp(oz,T.Z[j]+T.nz[j]*b.po,u);
  let h=Math.atan2(lerp(T.tx[i],T.tx[j],u),lerp(T.tz[i],T.tz[j],u));const sl=b.pv>.4?Math.atan2(b.po-o0,b.pv*PDT):0;b.psl=(b.psl??-b.ph0)+(sl-(b.psl??-b.ph0))*Math.min(1,PDT*Math.min(12,1+b.pv*1.2));if(b.ps===4)b.psl=0;h-=b.psl;
  c.px=c.x;c.pz=c.z;c.ph=c.h;let dh=h-c.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));c.h+=dh;c.x=x;c.z=z;const s=Math.sin(c.h),k=Math.cos(c.h);
  Object.assign(c,{v:b.pv,vF:b.pv,vx:s*b.pv,vz:k*b.pv,w:0,kick:0,slip:0,spin:0,latA:0,surf:0,hit:0,aero:false,aT:Math.max(0,b.pa),aB:Math.max(0,-b.pa),thr:b.pa>.5?.7:b.pv>3?.25:0,sa:0});c.steer=clamp(dh/PDT*.12*(b.pv>1?6/Math.max(4,b.pv):0),-.5,.5);
  if(b.ps!==4)c.T+=(env.trackT+25-c.T)*PDT*.02;locate(c,T);
  if(b.ps===6&&b.pq>P.ib-4||b.pq>P.ib+4){if(b.srv)servedPen(b);b.ps=0;c.pit=false;b.wantPit=null;b.next=null;b.pq=null;b.psl=null;b.rel=0;b.srv=0;b.stuck=0;b.mg=W.t+10;b.dl=b.dlT=c.off-T.lo[c.idx]}}
// on the way to the lane it is still on the track, slowing for the line
function pitAI(b){const P=T.pit,q=pitQ(b.c);if(q>=P.ia)pitIn(b);else b.pcap=Math.sqrt(25*25+2*(env.wet>.3?11:19)*Math.max(0,(P.ia-q)*T.ds-4));return null}

/* ---------------- race engineer: the driver does the driving, you make the calls ---------------- */
const EPACE={'-1':['Save',.965,.55],0:['Normal',1.005,1],1:['Push',1.04,1.45]},ERACE={'-1':'Defend',0:'Race',1:'Attack'},EBAT={'-1':'Charge',0:'Neutral',1:'Deploy'};
function engInit(b){E={b,mood:.6,bat:.7,log:[],ask:null,last:-20,pal:'drive',tab:'all',data:innerWidth>=1100,cd:{},laps:[],chk:0,html:{},was:b.grid,behind:0};Object.assign(b,{pace:0,race:0,ers:0,hold:false});b.br=null;
  $('#engp').hidden=false;document.body.classList.add('engm');engSay(pickL(['Radio check. I hear you loud and clear.','Radio check, all good this end.']))}
function engClose(){E=null;$('#engd').hidden=true;$('#engd').innerHTML='';document.body.classList.remove('dopen');$('#engp').hidden=true;$('#engp').innerHTML='';document.body.classList.remove('engm')}
function engSay(t,you){if(!E)return;E.log.push([you||0,t]);if(E.log.length>40)E.log.shift();if(!you&&Snd.on&&state!=='wgrid')Snd.beep(980,.05)}
const mood=d=>{E.mood=clamp(E.mood+d,.15,1)};
function engHold(){E.b.race=0;E.b.hold=true;E.b.brT=0}
function engSet(k,v,quiet){const b=E.b;if(k==='race')b.hold=false;if(k!=='race'){E.go=0;if(!E.until)E.prev={pace:b.pace,ers:b.ers};E.until=null}if(b[k]===v)return;b[k]=v;b.brT=0;if(!quiet&&W.t-(E.ack||-9)>3){E.ack=W.t;engSay(pickL(k==='pace'?(v>0?['Copy, pushing now.','Understood. Head down.']:v<0?['Copy, looking after the tires.','Okay, lifting and coasting.']:['Copy, normal pace.']):k==='race'?(v>0?['Good. I want this one.','Copy, going for it.']:v<0?['Copy, covering the inside.','They are not coming past.']:['Copy, racing.','Good, I will pick my moments.']):v>0?['Deploying.','Full power, copy.']:v<0?['Charging the battery.']:['Battery neutral, copy.']))}updEng()}
// each question has an opener and up to three answers; every answer changes something on the car or in the driver's head
function engAsk(){const b=E.b,c=b.c,S=standings().filter(o=>!o.dnf&&o.fin==null),i=S.indexOf(b),up=S[i-1],dn=S[i+1],gu=up?b.gap-up.gap:99,gd=dn?dn.gap-b.gap:99,left=W.laps-b.lapsDone-1,w=c.wear||0,box=['Box this lap',()=>{mood(.03);askPit()}];
  E.behind=gu<1.3&&!b.ps?E.behind+1:0;const Q=[];
  const q=(k,cd,cond,say,ans)=>{if(cond&&W.t-(E.cd[k]??-1e9)>cd)Q.push({k,say:pickL(say),ans})};
  q('dmg',60,b.need||b.wing,['Something is broken. The car is all over the place!','I felt that. Is the car damaged?'],[box,['Bring it home, stay out',()=>{engSet('pace',-1,1);mood(-.05)}],['You are fine, keep going',()=>mood(-.1)]]);
  q('sc',45,(fm()==='sc'||fm()==='vsc')&&!b.ps&&left>=1&&W.t-W.fl.t>2,[fm()==='sc'?'Safety car is out. Do we box?':'Virtual safety car. Is this our window?','Everyone is slow. Cheap stop if we want it.'],[box,['Stay out, keep track position',()=>mood(.02)],['Stay out and charge the battery',()=>engSet('ers',-1,1)]]);
  q('rain',55,!b.ps&&b.tire.slick&&WX.rain>.12&&WX.wet<.4,['It is raining out here. What do we do?','I have drops on the visor. Talk to me about tires.'],[['Box for wet-weather tires',()=>{mood(.03);askPit()}],['Stay out, it will pass',()=>{E.bet=[W.t+45,'out'];mood(0)}],['Your call, tell me how it feels',()=>{const g=paceOf(b.tire,WX.wet)>bestPace(WX.wet)*1.05;engSay(g?'I am already sliding. These are the wrong tires.':'Still fine on these for now.')}]]);
  q('slip',30,!b.ps&&b.tire.slick&&WX.wet>=.4,['I cannot keep it on the road on these!','This is ice! I need proper tires!'],[box,['One more lap',()=>mood(-.08)],['Slow down and keep it safe',()=>engSet('pace',-1,1)]]);
  q('dry',50,!b.ps&&!b.tire.slick&&WX.wet<.2&&WX.rain<.1,['The track is drying. These tires are cooking.','There is a dry line now. Slicks?'],[['Box for slicks',()=>{mood(.04);askPit()}],['Cool them in the damp patches',()=>{engSet('pace',-1,1)}],['Wait, more rain on the radar',()=>mood(rainNear(140)?.02:-.05)]]);
  if(E.sy){const S=E.sy,f=fuelSt();
   q('fuel',90,f.d<-.12&&left>=1&&W.t>40,['The dash says we are short on fuel.','Fuel light is on. What is the plan?'],[['Lean mode',()=>sysSet('mode',-1)],['Lift and coast',()=>engSet('pace',-1,1)],['Keep pushing, we find it later',()=>mood(.02)]]);
   q('eng',90,S.eT>118,['Engine temperature is high. I am losing power.','I have a hot engine warning.'],[['Lean mode, cool it',()=>sysSet('mode',-1)],['Get out of the dirty air',()=>{engHold();engSet('pace',-1,1);E.until={t:W.t+25}}],['Ignore it, stay on them',()=>mood(.02)]]);
   q('brk',90,Math.max(...S.bk)>575||Math.max(...S.bw)>.82&&left>1,['The brake pedal is getting long.','Brakes are fading. I can feel it.'],[['Lift earlier, save them',()=>engSet('pace',-1,1)],[S.bk[0]>S.bk[1]?'Move the bias rearward':'Move the bias forward',()=>sysSet('bias',S.bk[0]>S.bk[1]?-1:1)],['They will last, keep going',()=>mood(-.02)]]);
   q('bal',110,Math.abs(S.bal)>.38,[S.bal<0?'The front will not turn in. Big understeer.':'The rear is all over the place. Big oversteer.'],[[S.bal<0?'Open the diff':'Tighten the diff',()=>sysSet('diff',S.bal<0?1:-1)],[S.bal<0?'More front wing at the stop':'Less front wing at the stop',()=>{sysSet('nw',S.bal<0?1:-1);mood(.03)}],['Drive around it',()=>mood(-.04)]])}
  q('wear',70,!b.ps&&w>.6&&left>=1,['The rears are going away from me.','These tires are nearly finished.'],[box,['Nurse them to the end',()=>engSet('pace',-1,1)],['Push through it',()=>{engSet('pace',1,1);mood(-.03)}]]);
  q('def',55,gd<1&&!b.ps&&W.t>25,[`${dn&&dn.code} is all over me!`,'They are right on my gearbox. What do you want?'],[['Defend',()=>{engSet('race',-1,1);mood(.02)}],['Use the battery',()=>engSet('ers',1,1)],['Let them go, save the tires',()=>{engHold();engSet('pace',-1,1);mood(-.06)}]]);
  q('stuck',70,E.behind>18,[`I am stuck behind ${up&&up.code}. I am so much faster!`,`I cannot get past ${up&&up.code}. Give me something.`],[['Attack, use the battery',()=>{engSet('race',1,1);engSet('ers',1,1);mood(.04)}],['We will undercut them, box',()=>{mood(.03);askPit()}],['Drop back and cool the tires',()=>{engHold();engSet('pace',-1,1)}]]);
  q('pen',40,b.pen&&!E.penS,['A penalty? What for?!','You have to be joking. A penalty?'],[['Forget it, we make it up on pace',()=>{E.penS=1;mood(.05);engSet('pace',1,1)}],['That was avoidable. Clean from here',()=>{E.penS=1;mood(-.04)}],['We serve it at the stop',()=>{E.penS=1}]]);
  q('last',999,left===0&&b.lapsDone>0,['Last lap. What do you need from me?'],[['Everything you have got',()=>{engSet('pace',1,1);engSet('ers',1,1);mood(.05)}],['Bring it home safely',()=>engSet('pace',-1,1)],['Fastest lap, go for it',()=>{engSet('pace',1,1);engSet('ers',1,1)}]]);
  q('hot',90,!b.ps&&c.T>b.tire.opt+b.tire.win+4&&W.t>30,['The tires are overheating.','I am sliding on hot rubber here.'],[['Cool them down',()=>{engSet('pace',-1,1);E.until={t:W.t+30}}],['Keep pushing',()=>mood(-.02)],['Box this lap',()=>askPit()]]);
  q('fly',120,gu>3&&E.mood>.7&&w<.5&&W.t>60,['The car is flying! Let me go for the fastest lap.','I have so much pace. Can I push?'],[['Go for it',()=>{engSet('pace',1,1);engSet('ers',1,1);E.until={lap:b.lapsDone+1};mood(.06)}],['No, manage the race',()=>mood(-.04)],['Save it for later',()=>engSet('ers',-1,1)]]);
  q('sky',110,WX.dyn&&!b.ps&&rainNear(120),['The sky looks dark over there. What do you see?','I can see clouds coming. Is that for us?'],[['Yes, rain is on the way',()=>{E.wx={say:1,t:W.t+130};mood(.03)}],['No, it should miss us',()=>{E.wx={say:0,t:W.t+110}}],['We are watching it',()=>{}]]);
  q('mate',150,(()=>{const m=mateOf(b);return m&&m===up&&gu<1.6&&W.t>40})(),['My teammate is holding me up! Do something!','I am quicker than my teammate. Let me past.'],[['We will swap you',()=>engTalk('race',5)],['No team orders, race them clean',()=>{engSet('race',1,1);mood(-.02)}],['Hold position behind them',()=>{engHold();mood(-.08)}]]);
  q('calm',80,W.t>40&&gu>1.5&&gd>1.5&&!b.ps,['How are we looking?','It is quiet out here. Where are we?','Talk to me. What is the plan?'],[[`P${i+1}, great job. Keep it there`,()=>mood(.07)],[up?`${gu.toFixed(1)} to ${up.code}. Go and get them`:'You are leading. Manage the gap',()=>{mood(.05);if(up)engSet('pace',1,1)}],['Leave you alone, focus',()=>mood(Math.random()<.5?.04:-.02)]]);
  if(!Q.length)return;const a=Q[0];E.cd[a.k]=W.t;E.last=W.t;E.ask={...a,t:W.t};engSay(a.say)}
function engAnswer(i){const a=E&&E.ask;if(!a||!a.ans[i])return;E.ask=null;engSay(a.ans[i][0],1);a.ans[i][1]();updEng()}
function engTick(dt){const b=E.b,c=b.c;
  if(b.ers>0&&E.sy&&E.sy.dOn===false)E.bat=Math.min(1,E.bat+dt/120);else if(b.ers>0){E.bat-=dt/42;if(E.bat<=0){E.bat=0;b.ers=0;engSay('Battery is empty.')}}else E.bat=Math.min(1,E.bat+dt/(b.ers<0?38:170));
  c.ers=b.ers>0?(E.sy&&E.sy.dOn===false?1:1.075):b.ers<0?.95:1;c.wr=b.wr=EPACE[b.pace][2];if(state==='wrace')sysTick(dt);if(E.sy)E.sy.tId=b.tire.id;b.aggr=b.race>0?1:b.race<0?.6:.5;
  if(state!=='wrace'||b.dnf||b.fin!=null){E.ask=null;return}
  if(b.lapsDone!==E.lap){E.lap=b.lapsDone;if(b.lapsDone>0&&E.lt!=null){const t=W.t-E.lt;E.laps.push({t,ty:b.tire.col,p:E.pitted});E.pitted=0;if(E.laps.length>16)E.laps.shift()}E.lt=b.lapStart}
  if((E.wk=(E.wk||0)-dt)<=0){E.wk=10;(E.wetH=E.wetH||[]).push(WX.wet)}
  if(E.rq&&E.rq.length&&W.t>=E.rq[0].at)engSay(E.rq.shift().t);
  if(E.until&&(E.until.lap!=null&&b.lapsDone>=E.until.lap||E.until.t&&W.t>E.until.t)){E.until=null;const pv=E.prev||{pace:0,ers:0};if(E.go){E.go=0;b.pace=pv.pace;b.ers=1;b.race=1;b.hold=false;engSay('Last lap. Using everything in the battery!');return}b.pace=pv.pace;b.ers=pv.ers;engSay('Done. Back to '+(b.pace>0?'pushing.':b.pace<0?'saving tires.':'normal pace.'))}
  if((E.tk=(E.tk||0)-dt)>0)return;E.tk=1;
  if(E.wx&&(W.t>E.wx.t||E.wx.say===1&&WX.rain>.12||E.wx.say===0&&WX.rain>.12||E.wx.say===2&&WX.rain<.08)){const q=E.wx,wet=WX.rain>.12;E.wx=null;const ok=q.say===1?wet:q.say===0?!wet:!wet;if(ok&&(q.say===1||WX.dyn&&q.say===2)){mood(.08);engSay(pickL(['You called that weather perfectly.','Spot on with the weather. Nice.']))}else if(!ok){mood(-.1);engSay(q.say===1?'So where is this rain?':q.say===0?'You said no rain! It is raining!':'It is still pouring! You said it would ease!')}}
  {const L=near2();for(const o of [L.up,L.dn])if(o&&o.wantPit&&!o.hrd&&Math.abs(o.gap-b.gap)<12){o.hrd=1;if(Math.random()<.7)engSay(`Rival radio: ${o.code} has been told to box.`,2)}for(const o of W.bots)if(!o.wantPit)o.hrd=0}
  if(E.chk&&W.t>E.chk){E.chk=0;const r=paceOf(b.tire,WX.wet)/bestPace(WX.wet);if(r>1.08){mood(-.12);engSay(pickL(['These are the wrong tires! Who made that call?','No grip at all. This is the wrong tire.']))}else{mood(.06);engSay(pickL(['Oh, that is much better. Good call.','Tires feel great. Nice work.']))}}
  if(E.bet&&W.t>E.bet[0]){E.bet=null;if(b.tire.slick){const bad=WX.wet>.32;mood(bad?-.12:.1);engSay(bad?'You said it would pass! I am losing seconds here!':'Rain has eased. Good call staying out.')}}
  const p=standings().indexOf(b)+1;const bh=standings()[p];if(E.p&&p<E.p&&!b.ps&&bh&&!bh.ps&&!bh.dnf&&W.t-(bh.outT||-99)>25&&W.t>15&&W.t-(E.pT||-99)>25){E.pT=W.t;mood(.03);engSay(pickL(['Yes! Got them!','That is one more down.','P'+p+'. Who is next?']))}E.p=p;
  if(fm()==='red')E.ask=null;if(E.ask){if(W.t-E.ask.t>15){E.ask=null;mood(-.04);engSay(pickL(['No answer. Staying out and carrying on.','Okay, nothing heard. I keep going as we are.']))}}
  else if(W.t>6&&W.t-E.last>22&&!b.wantPit&&!W.pp)engAsk()}
const put=(id,h)=>{if(E.html[id]===h)return;E.html[id]=h;$('#'+id).innerHTML=h};
function updEng(){if(!E||!W)return;const b=E.b,c=b.c,S=standings(),i=S.indexOf(b),up=S[i-1],dn=S[i+1],g=(a,o)=>Math.max(0,a.gap-o.gap).toFixed(1),P=$('#engp');
  if(!$('#eT'))P.innerHTML='<div class="ec" id="eT"></div><div class="ec" id="eR"><div id="eL" aria-live="polite"></div><div id="eQ"></div><div id="eK"></div><div id="eP"></div></div><div class="ec" id="eC"></div>';
  const w=c.wear||0,TT=Math.round(c.T/2)*2,tr=b.tire,ts=TT<tr.opt-tr.win?'cold':TT>tr.opt+tr.win?'overheating':'in window',bar=(v,col)=>`<i class="eb"><i style="width:${Math.round(v*100)}%;background:${col}"></i></i>`,z=b.z,hurtS=[b.wing||Math.max(...z.fw)>.5?'front wing':'',z.rw>.5?'rear wing':'',z.flat.some(Boolean)?'puncture':'',Math.max(...z.w)>.4?'suspension':'',Math.max(...z.pod)>.5?'sidepod':''].filter(Boolean).join(', ');
  const togo=Math.max(0,W.laps-b.lapsDone-1),lf=lifeLeft(b),ends=lf>=togo;
  const rj=T.pit&&state==='wrace'&&!b.ps?rejoin(b):null;
  put('eT',`<div class="eh"><b>P${b.dnf?'–':i+1}</b><span>${b.name}<small>${up?`${up.code} +${g(b,up)}`:'Leading'} · ${dn&&!dn.dnf?`${dn.code} −${g(dn,b)}`:'nobody behind'}</small></span><button id="eData" aria-pressed="${!!E.data}">Data</button></div><div class="er"><span>${tr.id==='I'?'Inter':tr.name} tires</span>${bar(Math.max(0,1-w),w>.75?'#ff1e3c':w>.5?'#ffd319':'#27c46b')}<b>${Math.round(Math.max(0,1-w)*100)}%</b></div><div class="er"><span>Battery</span>${bar(E.bat,'#19c3ff')}<b>${Math.round(E.bat*100)}%</b></div><div class="er"><span>Confidence</span>${bar(E.mood,'#d9a6ff')}<b>${Math.round(E.mood*100)}%</b></div><small${ends?'':' class="wn"'}>${b.fin!=null||b.dnf?'':togo===0?'Last lap':`Tires good for ${lf>=1?'about '+Math.floor(lf)+(Math.floor(lf)===1?' lap':' laps'):'less than a lap'}, ${togo} to go`}</small>${ts==='in window'?'':`<small class="wn">Tires ${ts}, ${TT}°C</small>`}${hurtS?`<small class="wn">Damage: ${hurtS}</small>`:''}${(b.tl||0)>1?`<small class="wn">Track limits: ${b.tl} strikes</small>`:''}${b.order?`<small class="wn">To serve: ${PNAME[b.order.k]}</small>`:b.pen?`<small class="wn">Penalty: ${b.pen} s</small>`:''}<small class="now">Now: ${b.dnf?'out of the race':b.fin!=null?'finished':(b.br&&b.br.say)||'on the grid'}</small>`);
  put('eL','<b>Team radio</b>'+E.log.slice(-14).map(([y,t])=>`<p class="${y===1?'y':y>1?'r':''}"><i>${y===1?'You':y===2?'Intel':y===3?'Pit wall':b.code}</i> ${t}</p>`).join(''));
  put('eQ',E.ask&&!W.pp?E.ask.ans.map((a,k)=>`<button data-a="${k}"><kbd>${k+1}</kbd>${a[0]}</button>`).join(''):'');
  const open=E.pal&&!(E.ask&&!W.pp);put('eK',Object.entries(TALK).map(([k,v])=>`<button data-c="${k}" aria-pressed="${open&&E.pal===k}">${v[0]}</button>`).join(''));put('eP',open&&b.fin==null&&!b.dnf&&state==='wrace'?TALK[E.pal][1].map((m,k)=>!m[3]||m[3]()?`<button data-m="${k}">${m[0]}</button>`:'').join(''):'');
  {const q=$('#eL');if(E.ln!==E.log.length+E.log[E.log.length-1]?.[1]){E.ln=E.log.length+E.log[E.log.length-1]?.[1];q.scrollTop=q.scrollHeight}}
  updData();
  const seg=(k,M,t)=>`<div class="es"><span>${t}</span>${[-1,0,1].map(v=>`<button data-k="${k}" data-v="${v}" aria-pressed="${b[k]===v&&!(k==='race'&&b.hold)}">${Array.isArray(M[v])?M[v][0]:M[v]}</button>`).join('')}</div>`;
  put('eC',seg('pace',EPACE,'Pace')+seg('race',ERACE,'Racing')+seg('ers',EBAT,'Battery')+(T.pit?`<button id="eBox" class="${b.wantPit?'on':''}">${b.ps?'In the pits':b.wantPit?`Boxing · ${(b.next||b.tire).name} · Tap to cancel`:'Box, box'} <kbd>P</kbd></button><small>${rj?`Stop now: about P${rj.p}${rj.a?', behind '+rj.a.code:''}${rj.d?', ahead of '+rj.d.code:''}`:b.ps?'Stop in progress':''}</small>`:'<small>No pit lane here</small>'))}
$('#engp').addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x||!E)return;if(!x.dataset.m&&!x.dataset.c)e.preventDefault();if((x.dataset.m||x.dataset.c)&&e.pointerType==='touch')return;engTap(x)});
// on touch the message lists scroll, so those buttons wait for a real tap
$('#engp').addEventListener('click',e=>{const x=e.target.closest('button');if(x&&E&&(x.dataset.m||x.dataset.c)&&e.pointerType==='touch')engTap(x)});
function engTap(x){if(x.id==='eBox'){if(E.b.wantPit&&!E.b.ps)cancelBox('Pit stop cancelled, stay out');else askPit()}else if(x.id==='eData'){E.data=!E.data;updEng()}else if(x.dataset.c){E.pal=E.pal===x.dataset.c&&!E.ask?'':x.dataset.c;if(E.ask){E.ask=null}updEng()}else if(x.dataset.m)engTalk(E.pal,+x.dataset.m);else if(x.dataset.a)engAnswer(+x.dataset.a);else engSet(x.dataset.k,+x.dataset.v)}
/* ---------------- pit wall data: what a race engineer has on the screens ---------------- */
function timing(b){const c=b.c,x=Math.min(2,Math.floor(c.s/T.L*3));if(x===b.sx)return;const o=b.sx;b.sx=x;if(o!=null&&x===(o+1)%3&&b.lapsDone+(x===0?1:0)>=0&&!b.noLap&&b.sxT){const t=W.t-b.sxT;(b.sec=b.sec||[])[o]=t;(b.secB=b.secB||[])[o]=Math.min(t,b.secB[o]||1e9);const B=W.secB||(W.secB=[1e9,1e9,1e9]);if(t<B[o])B[o]=t}b.sxT=W.t}
const lifeLeft=b=>Math.max(0,(.88-(b.c.wear||0))/wearRate(b));
const age=b=>Math.max(0,Math.floor((b.prog-(b.fitP??0))/T.L+.02)),chip=t=>`<i class="tl" style="border-color:${t.col}">${t.id}</i>`,s1=t=>t==null?'–':t.toFixed(1),sgn=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(1);
const avgPace=(b,n=3)=>{const L=(b.lapL||[]).filter(l=>!l.p).slice(-n);return L.length?L.reduce((a,l)=>a+l.t,0)/L.length:null};
function wearRate(b){const t=b.tire,w=WX.wet;return W.L0*paceOf(t,w)/(t.life*LK)*(t.id==='I'&&w<.25?4:t.id==='W'&&w<.35?5:1)*(b.wr||1)}
const lossAt=w=>W.L0*(wearF(Math.min(1.2,w))**-.55-1);
// what each tire is really doing today, measured from every driver's clean laps
function dPace(){const live=W.bots.filter(b=>!b.dnf&&!b.gone),win=Math.max(200,W.L0*2.6),A=[];for(const b of W.bots)for(const l of b.lapL||[])if(!l.p)A.push(l);const rec=A.filter(l=>W.t-l.at<win),av=L=>L.length?L.reduce((a,l)=>a+l.t,0)/L.length:null,tm=t=>t==null?'–':fmt(t).replace(/\.(\d)\d+$/,'.$1');
  const rows=TIRES.map(t=>{const L=rec.filter(l=>l.ty===t.id),on=live.filter(b=>b.tire===t).length;return {t,on,n:L.length,best:L.length?Math.min(...L.map(l=>l.t)):null,av:av(L)}}).filter(r=>r.on||r.n);
  const mx=Math.min(8,Math.max(1,...A.map(l=>l.a))),me=W.eng;
  let h=`<h4>Lap times by tire, last few laps</h4><table class="dt"><thead><tr><th></th><th>Tire</th><th>Cars</th><th>Best</th><th>Average</th><th>Laps</th></tr></thead><tbody>`+rows.map(r=>`<tr class="${r.t===me.tire?'me':''}"><td>${chip(r.t)}</td><td>${r.t.name}</td><td>${r.on}</td><td>${tm(r.best)}</td><td>${tm(r.av)}</td><td>${r.n}</td></tr>`).join('')+'</tbody></table>';
  if(!rec.length)h+='<p>No clean laps yet. Lap 1, pit laps and laps behind a safety car are left out.</p>';
  h+=`<h4>Average lap by tire age</h4><div class="scx"><table class="dt"><thead><tr><th></th><th>Tire</th>${Array.from({length:mx},(_,i)=>`<th>${i+1}</th>`).join('')}</tr></thead><tbody>`+TIRES.map(t=>{const L=A.filter(l=>l.ty===t.id);return L.length?`<tr><td>${chip(t)}</td><td>${t.id==='I'?'Inter':t.name}</td>${Array.from({length:mx},(_,i)=>{const v=av(L.filter(l=>l.a===i+1));return `<td>${v==null?'–':v.toFixed(1)}</td>`}).join('')}</tr>`:''}).join('')+'</tbody></table></div><p>Seconds, with the age in laps across the top. Whole race so far, all drivers.</p>';
  return h}
function dSky(){const w=WX.wet,C=[],DR=['east','south-east','south','south-west','west','north-west','north','north-east'],dn=(x,y)=>DR[Math.round(((Math.atan2(y,x)+6.2832)%6.2832)/.7854)%8];if(WX.dyn)for(const c of WX.cells){const x=c.x+c.vx*W.t,y=c.y+c.vy*W.t,d=Math.hypot(x,y);if(d-c.r>1)continue;C.push({d,k:c.k,over:cellAt(c,0,0,W.t)>.06,dir:dn(x,y),to:x*c.vx+y*c.vy<0})}C.sort((a,b)=>a.d-b.d);
  const H=E.wetH||[],av=ids=>{const L=[];for(const b of W.bots)for(const l of b.lapL||[])if(!l.p&&W.t-l.at<W.L0*1.7&&ids.includes(l.ty))L.push(l.t);return L.length?fmt(L.reduce((a,t)=>a+t,0)/L.length).replace(/\.(\d)\d+$/,'.$1')+` (${L.length})`:'nobody'};
  return `<dl><dt>Track</dt><dd>${trackWord()}, ${Math.round(w*100)}% wet</dd><dt>Two minutes ago</dt><dd>${H.length>11?Math.round(H[H.length-12]*100)+'% wet':'–'}</dd><dt>Track temperature</dt><dd>${Math.round(env.trackT)}°C${env.ta?Math.abs(env.ta)<1.5?', steady':env.trackT>(env.tl??env.trackT)+.02?', rising':env.trackT<(env.tl??env.trackT)-.02?', falling':', steady':''}</dd><dt>Rain drifts towards the</dt><dd>${WX.dyn?dn(Math.cos(WX.wind),Math.sin(WX.wind)):'nowhere, the sky is settled'}</dd><dt>Wind</dt><dd>${windSay()}</dd><dt>Racing line</dt><dd>${lineSay()}</dd><dt>Rain now</dt><dd>${WX.rain<.08?'None':WX.rain<.45?'Light':WX.rain<.7?'Steady':'Heavy'}</dd></dl><h4>Lap times this past lap</h4><dl><dt>Cars on slicks</dt><dd>${av(['S','M','H'])}</dd><dt>Cars on intermediates</dt><dd>${av(['I'])}</dd><dt>Cars on full wets</dt><dd>${av(['W'])}</dd></dl><p>Average, with the number of laps in brackets.</p><h4>Rain cells on the radar</h4>${C.length?C.map(c=>`<div class="pr"><span>${c.k>.66?'Heavy':c.k>.4?'Steady':'Light'}, ${c.over?'over the track':c.dir}</span><b>${c.over?'':c.to?'Getting closer':'Moving away'}</b></div>`).join(''):'<p>None in range.</p>'}`}
/* ---------------- the car under the engineer: every number on the screens is simulated here and costs or gains real lap time ---------------- */
const EMODE={'-1':['Lean',.978,.93,-6],0:['Standard',1,1,0],1:['Rich',1.018,1.08,7]},SEG=['Slow corners','Fast corners','Straights'],WN=['Front left','Front right','Rear left','Rear right'];
function sysInit(b){let l=0,r=0;for(let i=0;i<T.N;i++)T.k[i]>0?r+=T.k[i]:l-=T.k[i];const k=(r-l)/(r+l||1)*.2,kg=T.L/1000*.34,q=()=>(Math.random()-.5);
  const S=E.sy={kg,full:kg*W.laps*1.012,fuel:W.laps*1.012,mode:0,bias:0,diff:0,wing:0,psi:0,nw:0,np:0,dep:0,cmp:'up',eT:92,eH:1,bk:[420,360],bw:[0,0],bkS:1,
    wf:[1+k,1-k,1+k,1-k],cw:[0,0,0,0],ct:[0,0,0,0],gr:0,bl:0,trim:q()*.36,bal:0,foc:.95,err0:0,R:{},cur:new Float32Array(160),ctm:new Float32Array(160),best:null,bt:null,lap:-9,k:0,gH:{},pw0:0,sets:null};
  // which kind of track each of the 160 slices is: slow corner, fast corner or straight
  S.seg=Array.from({length:160},(_,i)=>{let m=0;for(let j=0;j<6;j++)m=Math.max(m,Math.abs(T.lk[Math.floor((i+j/6)/160*T.N)%T.N]));return m>1/75?0:m>1/330?1:2});
  // where the hard braking is decides how much work the brakes get on this circuit
  b.c.um=b.c.pk=1;b.c.wg=0}
const wearTot=()=>Math.max(60,W.laps*W.L0);
function sysTick(dt){const b=E.b,c=b.c,S=E.sy||(sysInit(b),E.sy),D=wearTot(),r=dt/D,run=state==='wrace'&&!b.dnf&&b.fin==null,z=b.z,psh=b.pace,slow=neutral(),t=b.tire;
  if(!S.sets){S.sets=[];for(const id of['S','M','H'])S.sets.push({t:id,w:0},{t:id,w:.1});for(const id of['I','W'])S.sets.push({t:id,w:0},{t:id,w:0});const i=S.sets.findIndex(s=>s.t===t.id);if(i>=0)S.sets.splice(i,1)}
  if(!run)return;
  // fuel, counted in laps of normal running
  const dp=Math.max(0,b.prog-(S.pp??b.prog));S.pp=b.prog;S.fuel-=dp/T.L*EMODE[S.mode][2]*(psh>0?1.035:psh<0?.955:1)*(slow?.55:1)*(1-.05*(c.tow||0));
  if(S.fuel<=0&&!S.dry){S.dry=1;engSay('No power! I am out of fuel!');rc(`${b.code} · out of fuel`,'noted')}
  // engine temperature and what the heat does to it
  const pod=Math.max(...z.pod),want=101+EMODE[S.mode][3]+psh*3+(b.ers>0?2:0)+(c.tow||0)*15+pod*16+(env.trackT-24)*.16-(slow?9:0)-(c.v<20?-4:0);
  S.eT+=(want-S.eT)*Math.min(1,dt/9);S.eH=Math.max(0,S.eH-r*.6*(1+Math.max(0,S.eT-109)*.15));const hot=Math.max(0,S.eT-117);
  if(S.eH<=0&&!S.blown){S.blown=1;b.dnf=true;b.mech=Math.sign(c.off)||1;b.dnfT=W.t;b.fire=1.6;c.pw=0;Comm.say('mech',{a:sur(b),p:standings().indexOf(b)+1},4);rc(`${b.code} · stopped with an engine failure`,'noted');engSay('Engine, engine! It is gone.')}
  c.pk=EMODE[S.mode][1]*(1-Math.min(.07,hot*.006))*(S.eH<.12?.97:1)*(S.dry?.28:1);
  // brakes: heat from stopping, cooling from clean air. The bias moves the work forwards or backwards
  if(W.n%6===0){let m=0,k=0;for(const o of W.bots)if(!o.dnf&&!o.ps&&o.fin==null){m+=(o.c.aB||0)*o.c.v;k++}if(k&&!slow&&W.t-W.goT>12){S.rn=(S.rn||0)+dt*6;S.ref=(S.ref||240)+(m/k-(S.ref||240))*Math.min(1,dt*6/Math.min(60,20+S.rn*.5))}}
  const P=(c.aB||0)*c.v*165/Math.max(80,S.ref||240),sh=.56+S.bias*-.05,cool=(.035+c.v*.0015)*(1-.42*(c.tow||0));for(const i of[0,1])S.bk[i]+=(P*(i?1-sh:sh)*(i?.5:.42)-(S.bk[i]-90)*cool)*dt*.22;
  // the first laps teach the wall what is normal for this circuit, so 100% wear means a hard race anywhere
  for(const i of[0,1])S.bw[i]=Math.min(1.1,S.bw[i]+r*.62*(S.bk[i]>470?1+(S.bk[i]-470)/90:S.bk[i]<200?.7:1)*(psh>0?1.15:psh<0?.8:1));
  const fade=Math.max(0,Math.max(...S.bk)-560)*.00012,bwx=Math.max(...S.bw);S.bkS=1-Math.min(.03,fade)-(bwx>1?.09:bwx>.85?(bwx-.85)*.12:0);
  if(bwx>1&&!S.bko){S.bko=1;engSay('The brakes are gone! The pedal goes to the floor!')}
  // each tire wears at its own speed: the circuit, the balance, the bias and the differential decide which one goes first
  const w=c.wear||0,dw=Math.max(0,w-(S.w0??w));if(w<(S.w0||0)-.02){S.cw=[w,w,w,w];S.gr=S.bl=0}S.w0=w;const F=S.wf.map((f,i)=>Math.max(.5,f+(i<2?-S.bias*.09-S.bal*.16:S.bias*.05+S.bal*.16+(S.diff*.03)))),A=F.reduce((a,x)=>a+x,0)/4;for(let i=0;i<4;i++)S.cw[i]=Math.min(1.25,S.cw[i]+dw*F[i]/A);
  const lat=clamp((c.vF||0)*(c.w||0)/40,-1,1);for(let i=0;i<4;i++){const sd=i%2?-1:1,tt=lat*sd*-7+(i<2?c.aB*.1-S.bal*9:(c.aT||0)*.16+S.bal*9)+(S.wf[i]-1)*22;S.ct[i]+=(tt-S.ct[i])*Math.min(1,dt*.7)}
  const lo=t.opt-t.win,hi=t.opt+t.win,mx=Math.max(...S.cw);
  S.gr=clamp(S.gr+dt/60*(c.T<lo-14&&t.slick&&WX.wet<.2&&!slow?clamp((lo-14-c.T)/8,0,1)*(psh>0?1.6:psh<0?.3:.8):c.T>lo+3?-.9:-.4),0,1);S.bl=clamp(S.bl+dt/80*(c.T>hi+1?1:psh<0&&c.T<hi-2?-.35:0),0,1);
  if(mx>1&&!z.flat.some(Boolean)&&sel.dmg==='full'&&Math.random()<dt/W.L0*1.2){z.flat[S.cw.indexOf(mx)]=1;dmgFx(b);Comm.say('punct',{a:sur(b)},3)}
  // balance: worn or broken fronts give understeer (minus), worn rears oversteer (plus)
  const bal=S.trim+(S.cw[2]+S.cw[3]-S.cw[0]-S.cw[1])*.75+S.wing*.2+S.diff*.17-S.bias*.05-Math.max(...z.fw.map(f=>Math.min(1,f)))*.4+Math.min(1,z.rw)*.4;S.bal+=(clamp(bal,-1,1)-S.bal)*Math.min(1,dt/3);
  c.um=(1-.045*S.gr)*(1-.05*S.bl)*(1-.09*Math.max(0,mx-w-.1));c.wg=S.wing;c.tO=S.psi>0?6:S.psi<0?-5:0;c.wr*=S.psi>0?.96:S.psi<0?1.04:1;
  // the driver: pressure and pushing use concentration, quiet laps bring it back
  const nr=near2(),pr=(psh>0?.26:psh<0?-.06:.04)+(nr.gd<1?.16:0)+(nr.gu<1?.08:0)+WX.wet*.18+(1-E.mood)*.14+Math.abs(S.bal)*.15;S.foc+=((1-pr)-S.foc)*Math.min(1,dt/(W.L0*.8));
  E.sk=S.bkS*(1-Math.min(.02,Math.max(0,Math.abs(S.bal)-.12)*.035));
  // battery spent only where you ask for it: elsewhere it charges a little
  const sec=Math.min(2,Math.floor(c.s/T.L*3))+1;S.dOn=!S.dep||S.dep===sec;
  // speed traces: ours, and the neighbours as they pass the same slice
  if(b.lapsDone!==S.lap){const L=b.lapL&&b.lapL[b.lapL.length-1];if(L&&!L.p&&L.t<=(S.bT||1e9)){S.bT=L.t;S.best=S.cur.slice();S.bt=S.ctm.slice()}S.last=S.cur.slice();S.cur.fill(0);S.ctm.fill(0);S.lap=b.lapsDone}
  const k=Math.min(159,Math.floor(c.s/T.L*160));S.cur[k]=c.v*3.6;S.ctm[k]=W.t-b.lapStart;S.k=k;
  if(W.n%6===0)for(const o of[nr.up,nr.dn])if(o){const R=S.R[o.code]||(S.R[o.code]=new Float32Array(160));R[Math.min(159,Math.floor(o.c.s/T.L*160))]=o.c.v*3.6}
  if((S.gt=(S.gt||0)-dt)<=0){S.gt=3;for(const o of W.bots)if(o!==b&&!o.dnf){const H=S.gH[o.code]||(S.gH[o.code]=[]);H.push([W.t,o.gap-b.gap]);if(H.length>70)H.shift()}}}
function sysStop(b){const S=E&&E.sy;if(!S)return;let k=S.pick!=null&&S.sets[S.pick]&&S.sets[S.pick].t===b.tire.id?S.pick:-1;if(k<0)S.sets.forEach((s,i)=>{if(s.t===b.tire.id&&(k<0||s.w<S.sets[k].w))k=i});
  const old={t:S.tId||'M',w:S.w0||0},s=k>=0?S.sets.splice(k,1)[0]:{w:.5};S.sets.push(old);S.pick=null;b.c.wear=s.w;S.w0=s.w;S.cw=S.cw.map(()=>s.w);S.gr=S.bl=0;S.wing=S.nw;S.psi=S.np;b.c.T+=S.psi>0?7:S.psi<0?-5:0;S.gH={};
  if(s.w>.05)engSay(`That is the used set, ${Math.round((1-s.w)*100)}% left on them.`,3)}
// everything that can be set on the car. Wing and pressures wait for the next stop
function sysSet(k,v){const S=E&&E.sy,b=E&&E.b;if(!S||b.dnf)return;if(k==='pick'){const s=S.sets[v];if(!s)return;S.pick=S.pick===v?null:v;if(S.pick!=null&&b.wantPit&&b.ps<4){b.next=TBY[s.t];updCap()}updEng();return}if(S[k]===v)return;S[k]=v;
  if(k!=='cmp'&&k!=='nw'&&k!=='np'&&W.t-(E.ack||-9)>1.5){E.ack=W.t;const y={mode:v>0?'Engine mode rich.':v<0?'Engine mode lean.':'Engine mode standard.',bias:v>0?'Brake balance forward.':v<0?'Brake balance rearward.':'Brake balance to the middle.',diff:v>0?'Diff more open, more rotation.':v<0?'Diff tighter, more stable.':'Diff to the middle.',dep:v?`Use the battery in sector ${v} only.`:'Battery free around the whole lap.'}[k];if(y){engSay(y,1);engReply(pickL(['Copy, done.','Switched.','Okay, changed.']))}}
  updEng()}
/* ---------------- pit wall screens ---------------- */
const DTABS=[['all','Overview'],['race','Rivals'],['time','Timing'],['car','Car'],['tyre','Tires'],['trace','Telemetry'],['pit','Strategy'],['sky','Weather'],['log','Control']];
const ln=(n,v,st,why)=>`<div class="ln ${st||''}"><span>${n}</span><b>${v}</b>${why?`<small>${why}</small>`:''}</div>`,pct=v=>Math.round(clamp(v,0,1)*100)+'%',lapsW=n=>n<1?'under a lap':n<10?n.toFixed(1)+' laps':Math.round(n)+' laps';
// is the gap growing or shrinking? measured over the last lap, in seconds a lap; plus means they are getting closer to us
function trend(o){const H=E.sy&&E.sy.gH[o.code];if(!H||H.length<5)return null;const n=Math.min(H.length-1,Math.max(6,Math.round(W.L0/3))),a=H[H.length-1-n],z=H[H.length-1],dt=z[0]-a[0];return dt<8?null:(Math.abs(a[1])-Math.abs(z[1]))/dt*W.L0}
const spark=(o,w=96,h=22)=>{const H=((E.sy&&E.sy.gH[o.code])||[]).map(q=>Math.abs(q[1]));if(H.length<4)return '';const a=Math.min(...H),z=Math.max(...H,a+.6);return `<svg class="spk" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="M${H.map((v,i)=>`${(i/(H.length-1)*w).toFixed(1)} ${(h-2-(v-a)/(z-a)*(h-4)).toFixed(1)}`).join('L')}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`};
const fuelSt=()=>{const S=E.sy,b=E.b,need=W.laps-b.prog/T.L,use=EMODE[S.mode][2]*(b.pace>0?1.035:b.pace<0?.955:1);return {need,left:S.fuel/use,d:S.fuel/use-need}};
const balW=v=>Math.abs(v)<.12?'neutral':(Math.abs(v)<.35?'slight ':'strong ')+(v<0?'understeer':'oversteer');
function toEntry(b){if(!T.pit)return 0;const N=T.N,d=(((T.pit.ia-8-b.c.idx)%N)+N)%N;return d/N*W.L0}
const entryTxt=b=>{const t=toEntry(b);return b.ps?'in the pits':t<1.5?'passing now':t.toFixed(0)+' s away'};
function dAll(){const b=E.b,c=b.c,S=E.sy,t=b.tire,w=c.wear||0,f=fuelSt(),lf=lifeLeft(b),tg=Math.max(0,W.laps-b.lapsDone-1),nr=near2(),rj=T.pit&&!b.ps?rejoin(b):null,L=(b.lapL||[]).filter(l=>!l.p),l=L[L.length-1],gp=(o,ah)=>{if(!o)return ln(ah?'Car ahead':'Car behind','none');const v=trend(o),g=Math.abs(o.gap-b.gap);return ln(`${ah?'Ahead':'Behind'}: ${o.code}`,g.toFixed(1)+' s',v==null?'':ah?(v>.05?'ok':v<-.05?'wn':''):v>.05?'bad':v<-.05?'ok':'',v==null?'Measuring the gap':Math.abs(v)<.05?'Gap is holding':ah?(v>0?`Gaining ${v.toFixed(1)} s a lap, there in ${lapsW(g/v)}`:`Losing ${(-v).toFixed(1)} s a lap`):v>0?`They gain ${v.toFixed(1)} s a lap, here in ${lapsW(g/v)}`:`Pulling away ${(-v).toFixed(1)} s a lap`)},mxi=S.cw.indexOf(Math.max(...S.cw));
  return `<div class="lns">${gp(nr.up,1)}${gp(nr.dn,0)}`+ln('Last lap',l?fmt(l.t):'–',l&&b.best&&l.t<=b.best+.001?'ok':'',b.best?`Best ${fmt(b.best)}${W.fastest?`, race best ${fmt(W.fastest.t)}`:''}`:'')+ln('Fuel to the flag',(f.d>=0?'+':'−')+Math.abs(f.d).toFixed(2)+' laps',f.d<-.05?'bad':f.d<.05?'wn':'ok',f.d<0?'Runs dry before the flag at this rate':'Reaches the flag at this rate')+ln('Tires',pct(1-w),w>.75?'bad':w>.5?'wn':'ok',`${t.name}, good for ${lapsW(lf)}, ${tg} to go. ${WN[mxi]} is the most worn`)+ln('Tire temperature',Math.round(c.T)+'°C',c.T>t.opt+t.win?'bad':c.T<t.opt-t.win?'cold':'ok',`Window ${t.opt-t.win} to ${t.opt+t.win}°C`)+ln('Engine',Math.round(S.eT)+'°C',S.eT>117?'bad':S.eT>109?'wn':'ok',`${pct(S.eH)} life left${S.eT>117?', cutting power':S.eT>109?', wearing faster':''}`)+ln('Brakes',Math.round(Math.max(...S.bk)/10)*10+'°C',Math.max(...S.bk)>560?'bad':Math.max(...S.bk)>470?'wn':'ok',`Front ${pct(1-S.bw[0])}, rear ${pct(1-S.bw[1])} left`)+ln('Battery',pct(E.bat),E.bat<.15?'wn':'',`${EBAT[b.ers]}${S.dep?`, sector ${S.dep} only`:''}`)+ln('Balance',balW(S.bal),Math.abs(S.bal)>.35?'bad':Math.abs(S.bal)>.12?'wn':'ok',`Costing ${((1-(1-Math.min(.02,Math.max(0,Math.abs(S.bal)-.12)*.035)))*W.L0*.6).toFixed(2)} s a lap`)+ln('Driver focus',pct(S.foc),S.foc<.55?'bad':S.foc<.7?'wn':'ok',`${Math.round(128+58*(1-S.foc)+(b.pace>0?12:0))} beats a minute, ${b.errs||0} mistakes`)+(rj?ln('If we stop now','P'+rj.p,'',`${rj.a?'Behind '+rj.a.code:'Clear road'}${rj.d?', ahead of '+rj.d.code:''}. Pit entry ${entryTxt(b)}`):'')+ln('Rain',WX.rain<.08?'none':WX.rain<.45?'light':WX.rain<.7?'steady':'heavy',WX.rain>.12&&t.slick?'bad':'',`Track ${Math.round(WX.wet*100)}% wet, ${Math.round(env.trackT)}°C`)+'</div>'}
function dRace(){const S=standings(),me=E.b,mine=avgPace(me),nr=near2();
  const live=[nr.up,nr.dn].filter(Boolean).map(o=>{const ah=o===nr.up,g=Math.abs(o.gap-me.gap),v=trend(o),dv=(me.c.v-o.c.v)*3.6*(ah?1:-1),sec=[0,1,2].map(i=>{const a=me.sec&&me.sec[i],z=o.sec&&o.sec[i];return `<td class="${a&&z?(a<z-.02?'gr':a>z+.02?'bad':''):''}">${a&&z?(a<=z?'−':'+')+Math.abs(a-z).toFixed(2):'–'}</td>`}).join('');
    return `<div class="rv"><div><b>P${S.indexOf(o)+1} ${o.code}</b><em>${ah?'ahead':'behind'}</em>${spark(o)}<span>${g.toFixed(2)} s</span></div><small>${v==null?'Measuring the gap':Math.abs(v)<.05?'Gap is holding steady':v>0?(ah?`<u class="gr">We gain ${v.toFixed(2)} s a lap</u>, on them in ${lapsW(g/v)}`:`<u class="bad">They gain ${v.toFixed(2)} s a lap</u>, here in ${lapsW(g/v)}`):ah?`<u class="bad">We lose ${(-v).toFixed(2)} s a lap</u>`:`<u class="gr">We pull away ${(-v).toFixed(2)} s a lap</u>`} · right now ${Math.abs(dv)<2?'same speed':Math.abs(dv).toFixed(0)+' km/h '+(dv>0?(ah?'closing':'pulling away'):(ah?'dropping back':'being closed'))}</small><table class="dt"><tbody><tr><td>Us by sector</td>${sec}<td>Top ${Math.round((o.vt||0)*3.6)||'–'}</td></tr></tbody></table></div>`}).join('');
  return (live||'<p>Nobody near you.</p>')+`<h4>Who can do what</h4>`+dRiv()+`<h4>Everyone against us</h4><table class="dt"><thead><tr><th></th><th>Car</th><th>Gap</th><th>Trend a lap</th><th>Tire</th><th>Pace</th><th>Stops</th></tr></thead><tbody>`+S.map((b,i)=>{const p=avgPace(b),d=p!=null&&mine!=null&&b!==me?p-mine:null,v=b===me||b.dnf?null:trend(b),ah=i<S.indexOf(me),good=v!=null&&(ah?v>.05:v<-.05),bd=v!=null&&(ah?v<-.05:v>.05);return `<tr class="${b===me?'me':''}${b.dnf?' out':''}"><td>${i+1}</td><td>${b.code}</td><td>${b.dnf?'Out':b===me?'–':b.ps>=2?'Pit':sgn(b.gap-me.gap)}</td><td class="${good?'gr':bd?'bad':''}">${v==null?'–':Math.abs(v)<.05?'steady':(v>0?'closer ':'apart ')+Math.abs(v).toFixed(1)}</td><td>${chip(b.tire)}${age(b)}</td><td class="${d==null?'':d<-.1?'bad':d>.1?'gr':''}">${d==null?'–':sgn(d)}</td><td>${b.stops||0}${b.pen?` +${b.pen}s`:''}</td></tr>`}).join('')+'</tbody></table><p>Green is good for us, red is bad. Pace is their average lap minus ours over the last three clean laps. The number beside a tire is its age in laps.</p>'}
function dRiv(){const b=E.b,S=standings(),i=S.indexOf(b),mt=W.bots.find(o=>o!==b&&o.team===b.team),L=[S[i-2],S[i-1],S[i+1],S[i+2]].filter(o=>o&&!o.dnf);if(mt&&!mt.dnf&&!L.includes(mt))L.push(mt);
  return L.map(o=>{const k=S.indexOf(o),ah=k<i,g=Math.abs(o.gap-b.gap),ow=o.c.wear||0,end=Math.min(W.laps,Math.floor(o.lapsDone+1+lifeLeft(o))),bt=o.br&&o.br.bat,uc=Math.max(0,lossAt(ow)-.2+.5);return `<div class="rv"><div><b>P${k+1} ${o.code}</b>${o===mt?'<em>Teammate</em>':''}<span>${ah?'+':'−'}${g.toFixed(1)} s</span></div><small>${chip(o.tire)} ${age(o)} laps old, ${pct(1-ow)} left, ${end>=W.laps?'can reach the flag':`worn out about lap ${end}`} · ${o.stops||0} ${o.stops===1?'stop':'stops'}${o.wantPit&&!o.ps?' · <u class="bad">boxing this lap</u>':''}</small><small>${bt!=null?`Battery ${pct(bt)} · `:''}${o.tl?`${o.tl} track limit ${o.tl===1?'strike':'strikes'} · `:''}${o.pen?`<u class="gr">${o.pen} s penalty to come</u> · `:''}${o.wing||o.need?'<u class="gr">damaged</u> · ':''}${csSay(o)}${ah&&T.pit?`undercut worth about ${uc.toFixed(1)} s, gap is ${g.toFixed(1)}`:`${o.liv.n}`}</small></div>`}).join('')||'<p>Nobody near you.</p>'}
function dCar(){const b=E.b,c=b.c,S=E.sy,f=fuelSt(),z=b.z,left=Math.max(0,1-(b.prog/T.L)/W.laps),eN=S.eH/(.6*(1+Math.max(0,S.eT-109)*.15)),bN=i=>(1-S.bw[i])/(.62*(S.bk[i]>470?1+(S.bk[i]-470)/90:1)*(b.pace>0?1.15:b.pace<0?.8:1)),en=(n)=>n>=left?'Lasts to the flag at this rate':`Gone by lap ${Math.min(W.laps,Math.max(1,Math.floor((1-left+n)*W.laps)+1))} at this rate`,[g]=gearRpm(c.v),dm=[...z.fw.map((v,i)=>[['Front wing left','Front wing right'][i],v]),['Rear wing',z.rw],...z.pod.map((v,i)=>[['Sidepod left','Sidepod right'][i],v]),...z.w.map((v,i)=>[WN[i]+' suspension',v])].filter(q=>q[1]>.12);
  return `<div class="g3"><div><b>Speed</b><span>${Math.round(c.v*3.6)}</span><small>km/h, gear ${g}</small></div><div><b>Power</b><span>${Math.round((c.pw??1)*(c.pk||1)*(c.ers||1)*100)}%</span><small>${c.aero?'aero open':'aero closed'}</small></div><div><b>Grip</b><span>${Math.round((c.dg||1)*(c.um||1)*wearF(c.wear||0)*100)}%</span><small>of a new car</small></div></div>
  <h4>Fuel</h4><div class="lns">${ln('In the tank',(S.fuel*S.kg).toFixed(1)+' kg','',`${S.fuel.toFixed(2)} laps' worth, ${f.need.toFixed(2)} laps left`)}${ln('At the flag',(f.d>=0?'+':'−')+Math.abs(f.d*S.kg).toFixed(1)+' kg',f.d<-.05?'bad':f.d<.05?'wn':'ok','Rich mode, pushing and clean air burn more. Lean, saving and a tow burn less')}${ln('Weight still costs',((1-(c.fm||1))*.6*W.L0).toFixed(2)+' s a lap')}</div>
  <h4>Engine</h4><div class="lns">${ln('Temperature',Math.round(S.eT)+'°C',S.eT>117?'bad':S.eT>109?'wn':'ok',S.eT>117?`Losing ${(Math.min(.07,(S.eT-117)*.006)*100).toFixed(1)}% power`:S.eT>109?'Above 109 it wears faster, above 117 it loses power':(c.tow>.3?'Hot air from the car ahead':'Running clean'))}${ln('Life left',pct(S.eH),eN<left?'bad':eN<left*1.12?'wn':'ok',en(eN))}</div>
  <h4>Brakes</h4><div class="lns">${[0,1].map(i=>ln(i?'Rear':'Front',Math.round(S.bk[i]/10)*10+'°C',S.bk[i]>560?'bad':S.bk[i]>470?'wn':S.bk[i]<200?'cold':'ok',`${pct(1-S.bw[i])} left. ${en(bN(i))}`)).join('')}</div><p>Above 470°C they wear faster, above 560°C they fade. Following closely cuts the cooling.</p>
  <h4>Balance</h4><div class="balb"><i style="left:${50+S.bal*48}%"></i></div><p>${balW(S.bal).replace(/^./,q=>q.toUpperCase())}. Left is understeer and eats the front tires, right is oversteer and eats the rears and causes spins.</p>
  <h4>Damage</h4>${dm.length?`<div class="lns">${dm.map(([n,v])=>ln(n,v>=1?'broken':v>.5?'badly bent':'scuffed',v>.5?'bad':'wn')).join('')}</div>${repairTime(b)?`<p>Repairs would add ${repairTime(b).toFixed(1)} s to a stop. The damage costs about ${((1-(c.dg||1))*.6*W.L0).toFixed(1)} s a lap.</p>`:''}`:'<p>None.</p>'}`}
function dTyre(){const b=E.b,c=b.c,t=b.tire,S=E.sy,w=c.wear||0,r=wearRate(b),lim=.88,tg=Math.max(0,W.laps-b.lapsDone-1),n=Math.max(4,Math.min(12,tg+1)),at=p=>Math.max(0,(lim-w)/(r/EPACE[b.pace][2]*EPACE[p][2])),nm={'-1':'Saving',0:'Normal pace',1:'Pushing'};
  const cell=i=>{const x=c.T+S.ct[i],cl=x<t.opt-t.win?'#5fb4ff':x>t.opt+t.win?'#ff5a4a':'#27c46b';return `<div><b>${WN[i]}</b><span style="color:${cl}">${b.z.off[i]?'Gone':Math.round(x)+'°'}</span><small>${b.z.flat[i]?'Puncture':pct(1-S.cw[i])+' left'}<br>${(21+(x-60)*.05+S.psi*.8).toFixed(1)} psi</small></div>`};
  let ch='';for(let k=0;k<n;k++)ch+=`<i title="${k} laps" style="height:${Math.min(100,6+94*lossAt(w+r*k)/Math.max(.5,lossAt(Math.min(1.2,w+r*(n-1)))))}%;background:${w+r*k>lim?'#ff5a4a':'#ffd319'}"></i>`;
  return `<div class="g4">${[0,1,2,3].map(cell).join('')}</div><div class="lns">${ln('Window',`${t.opt-t.win} to ${t.opt+t.win}°C`,'',`${t.name}, ${age(b)} laps old. Saving cools them, pushing heats them`)}${ln('Graining',pct(S.gr),S.gr>.5?'bad':S.gr>.15?'wn':'ok','Comes from working cold tires. Clears when they warm up or you save')}${ln('Blistering',pct(S.bl),S.bl>.5?'bad':S.bl>.15?'wn':'ok','Comes from overheating. Barely heals')}${ln('Most worn corner',pct(1-Math.max(...S.cw)),Math.max(...S.cw)>.9?'bad':Math.max(...S.cw)>.7?'wn':'ok','Past 100% worn it can puncture')}</div>
  <h4>How long they last, ${tg} ${tg===1?'lap':'laps'} to go</h4><table class="dt"><tbody>${[-1,0,1].map(p=>`<tr class="${b.pace===p?'me':''}"><td>${nm[p]}</td><td>${lapsW(at(p))}</td><td class="${at(p)>=tg?'gr':'bad'}">${at(p)>=tg?'reaches the end':'needs a stop'}</td></tr>`).join('')}</tbody></table><h4>Time lost to wear, next ${n} laps</h4><div class="bars">${ch}</div><p>From ${lossAt(w).toFixed(1)} s this lap to ${lossAt(w+r*(n-1)).toFixed(1)} s. Red means worn out.</p>`+dPace()}
function cmpTrace(){const S=E.sy,nr=near2(),o=S.cmp==='up'?nr.up:S.cmp==='dn'?nr.dn:null;return S.cmp==='best'?{a:S.best,n:'our best lap'}:{a:o&&S.R[o.code],n:o?o.code:'nobody',o}}
function dTrace(){const S=E.sy,q=cmpTrace(),ds=T.L/160,m=S.last||S.cur,L=[0,0,0],X=[];if(q.a)for(let k=0;k<160;k++){if(m[k]<20||q.a[k]<20)continue;const d=ds/(m[k]/3.6)-ds/(q.a[k]/3.6);L[S.seg[k]]+=d;X[k]=d}
  const cu=S.bt&&S.bt[S.k]&&S.ctm[S.k]?S.ctm[S.k]-S.bt[S.k]:null,mx=Math.max(.12,...L.map(Math.abs)),max=a=>a?Math.round(Math.max(...a)):null;
  return `<canvas id="trc" width="800" height="270" role="img" aria-label="Speed around the lap"></canvas><p><i class="k" style="background:#fff"></i>This lap <i class="k" style="background:#7fc8ff"></i>${q.n}</p><div class="lns">${ln('This lap against our best',cu==null?'–':sgn(cu).replace(/(\d)$/,'$1')+' s',cu==null?'':cu<0?'ok':'wn')}${ln('Top speed, us and '+q.n,`${max(m)||'–'} / ${max(q.a)||'–'}`,'','Wing angle, engine mode and battery change this')}</div><h4>Where the time goes against ${q.n}</h4>${q.a?SEG.map((n,i)=>`<div class="wt"><span>${n}</span><i><u style="${L[i]>0?'left:50%':'right:50%'};width:${Math.abs(L[i])/mx*48}%;background:${L[i]>0?'#ff5a4a':'#27c46b'}"></u></i><b class="${L[i]>0?'bad':'gr'}">${(L[i]>0?'+':'−')+Math.abs(L[i]).toFixed(2)}</b></div>`).join(''):'<p>No trace yet.</p>'}<p>Green is time we gain, red is time we lose. Straights answer to the engine, battery and less wing. Fast corners answer to more wing. Slow corners answer to balance, brakes and rear tires.</p>`}
function drawTrace(){const cv=$('#trc');if(!cv||!E||!E.sy)return;const g=cv.getContext('2d'),A=cv.width,H=cv.height,S=E.sy,q=cmpTrace();g.fillStyle='#0b0c12';g.fillRect(0,0,A,H);
  for(let k=0;k<160;k++)if(S.seg[k]<2){g.fillStyle=S.seg[k]?'rgba(127,200,255,.07)':'rgba(255,211,25,.08)';g.fillRect(44+k/160*(A-44),0,(A-44)/160+1,H)}
  g.lineWidth=2;g.font='20px sans-serif';for(const v of[100,200,300]){const y=H-12-v/380*(H-20);g.strokeStyle='#2a2d3b';g.beginPath();g.moveTo(44,y);g.lineTo(A,y);g.stroke();g.fillStyle='#9aa0b4';g.fillText(v,2,y+7)}for(const k of[1,2]){const x=44+k/3*(A-44);g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
  const l=(a,col,to,al)=>{if(!a)return;g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=3.5;g.beginPath();let st=-9;for(let k=0;k<=to;k++){if(!a[k])continue;const x=44+k/160*(A-44),y=H-12-a[k]/380*(H-20);k-st<4?g.lineTo(x,y):g.moveTo(x,y);st=k}g.stroke();g.globalAlpha=1};l(S.last,'#fff',159,.28);l(q.a,'#7fc8ff',159,1);l(S.cur,'#fff',S.k||0,1)}
function dTime(){const S=standings(),B=W.secB||[1e9,1e9,1e9],me=E.b,best=W.fastest?W.fastest.t:1e9,tr=[...S].filter(b=>b.vt).sort((a,z)=>z.vt-a.vt);
  return `<div class="scx"><table class="dt"><thead><tr><th></th><th>Car</th><th>Int</th><th>Last</th><th>Best</th><th>S1</th><th>S2</th><th>S3</th><th>Top</th></tr></thead><tbody>`+S.map((b,i)=>{const l=b.lapL&&b.lapL[b.lapL.length-1],sc=k=>{const t=b.sec&&b.sec[k];return `<td class="${t&&t<=B[k]+.0005?'pu':t&&b.secB&&t<=b.secB[k]+.0005?'gr':''}">${s1(t)}</td>`},f1=t=>fmt(t).replace(/\.(\d)\d+$/,'.$1');return `<tr class="${b===me?'me':''}${b.dnf?' out':''}"><td>${i+1}</td><td>${b.code}</td><td>${b.dnf?'Out':b.ps>=2?'Pit':i?Math.max(0,b.gap-S[i-1].gap).toFixed(1):'–'}</td><td class="${l&&l.t<=best+.0005?'pu':l&&b.best&&l.t<=b.best+.0005?'gr':''}">${l?f1(l.t):'–'}</td><td>${b.best?f1(b.best):'–'}</td>${sc(0)+sc(1)+sc(2)}<td class="${tr[0]===b?'pu':''}">${b.vt?Math.round(b.vt*3.6):'–'}</td></tr>`}).join('')+`</tbody></table></div><p>Purple is the best of the race, green a personal best. Top is last lap's top speed in km/h.</p><h4>Our laps</h4><div class="scx"><table class="dt"><thead><tr><th></th><th>Lap</th><th>Time</th><th>Tire</th><th>To best</th></tr></thead><tbody>`+((me.lapL||[]).slice(-10).reverse().map((l,i)=>`<tr><td></td><td>${me.lapsDone-i}</td><td>${fmt(l.t)}</td><td>${chip(TBY[l.ty])}${l.a}</td><td>${l.p?'slow lap':sgn(l.t-(me.best||l.t))}</td></tr>`).join('')||'<tr><td></td><td>No laps yet</td></tr>')+'</tbody></table></div>'}
// how likely a safety car is per lap: what the wall can see, not what the game knows
function scRisk(){const hurtN=W.bots.filter(b=>!b.dnf&&(b.need||b.wing)).length,near=W.bots.filter(b=>!b.dnf&&!b.ps&&W.bots.some(o=>o!==b&&!o.dnf&&Math.abs(o.gap-b.gap)<.7)).length,base=(circ().street?.05:.025)+WX.wet*.09+hurtN*.03+near*.003+(W.t<W.L0?.06:0);return clamp(base,0,.6)}
function dPits(){const b=E.b;if(!T.pit)return '<p>No pit lane here.</p>';const pc=pitCost(),A=standings(),i=A.indexOf(b),up=A[i-1],dn=A[i+1],L=(W.stopL||[]).slice().reverse(),mt=mateOf(b),tg=Math.max(0,W.laps-b.lapsDone-1);let h='';
  if(b.fin==null&&!b.dnf){const rj=rejoin(b),g=b.gap+pc,uc=up?Math.max(0,lossAt(up.c.wear||0)+.3):0,rk=scRisk(),free=dn&&!dn.dnf?dn.gap-b.gap-pc:null,nl=t=>{const w=WX.wet,k=W.L0*paceOf(t,w)/(t.life*LK)*(t.id==='I'&&w<.25?4:t.id==='W'&&w<.35?5:1);return .88/k};
    h+=`<div class="lns">${ln('Laps to go after this one',tg)}${ln('A stop costs',pc.toFixed(0)+' s',pc<W.pitLoss?'ok':'',pc<W.pitLoss?'Cheap now, the field is slow':'Normal racing speed')}${ln('We come out','P'+rj.p,rj.a&&g-rj.a.gap<1.5?'wn':'ok',`${rj.a?`${(g-rj.a.gap).toFixed(1)} s behind ${rj.a.code}`:'Nobody in front'}${rj.d?`, ${(rj.d.gap-g).toFixed(1)} s ahead of ${rj.d.code}`:''}`)}${free!=null?ln('Free stop',free>0?'yes':(-free).toFixed(1)+' s short',free>0?'ok':'','A free stop means keeping our place'):''}${up&&!up.dnf?ln('Undercut on '+up.code,uc.toFixed(1)+' s a lap',b.gap-up.gap<uc?'ok':'',`Gap is ${(b.gap-up.gap).toFixed(1)} s. ${b.gap-up.gap<uc?'One lap is enough':'One lap is not enough'}`):''}${ln('Pit entry',entryTxt(b),toEntry(b)<6&&!b.ps?'wn':'','Call it at least 6 s before the entry or the crew is late, about 1.4 s lost')}${mt&&(mt.wantPit||mt.ps)?ln('Teammate','boxing too','wn','Same box, so we would queue'):''}${ln('Safety car risk',pct(rk)+' a lap',rk>.2?'bad':rk>.1?'wn':'','From damaged cars, close packs, rain and walls. Stops are cheap behind it')}${repairTime(b)?ln('Repairs add',repairTime(b).toFixed(1)+' s','wn'):''}${b.order||b.pen?ln('Penalty to serve',b.order?PNAME[b.order.k]:b.pen+' s','bad'):''}${twoRule()?ln('Two dry compounds',b.usedWet?'not needed':needTwo(b)?'still to do':'done',needTwo(b)&&!b.usedWet?'wn':'ok','Miss it and we are disqualified'):''}</div><h4>How far each new tire would go</h4><table class="dt"><tbody>${TIRES.map(t=>{const n=nl(t);return `<tr class="${t===b.tire?'me':''}"><td>${chip(t)}</td><td>${t.name}</td><td>${lapsW(n)}</td><td class="${n>=tg?'gr':'bad'}">${n>=tg?'reaches the end':'needs another stop'}</td><td>${sgn((paceOf(t,WX.wet)-paceOf(b.tire,WX.wet))*W.L0)} s a lap</td></tr>`}).join('')}</tbody></table><p>Speed is new tires against the same age of what we have on, for the track as it is now.</p>`}
  h+='<h4>What new tires gave the others</h4>';h+=L.length?`<table class="dt"><thead><tr><th>Lap</th><th>Car</th><th>Change</th><th>Still</th><th>Before</th><th>After</th></tr></thead><tbody>`+L.slice(0,16).map(x=>{const q=x.b.lapL||[],C=q.filter(l=>!l.p),bf=C.filter(l=>l.ty===x.f.id&&l.a).slice(-1)[0],af=C.find(l=>l.ty===x.t.id&&l.at>(bf?bf.at:0));return `<tr class="${x.b===b?'me':''}"><td>${x.l}</td><td>${x.b.code}</td><td>${chip(x.f)}${chip(x.t)}</td><td>${x.s.toFixed(1)}</td><td>${bf?bf.t.toFixed(1):'–'}</td><td>${af?af.t.toFixed(1):'–'}</td></tr>`}).join('')+'</tbody></table><p>Still is seconds stopped. Before and after are the last clean lap on the old tires and the first on the new ones.</p>':'<p>Nobody has stopped yet.</p>';
  const now=W.bots.filter(o=>o.ps>=1&&!o.dnf),so=W.bots.filter(o=>o.wantPit&&!o.ps&&!o.dnf&&o!==b);if(now.length)h+='<p>In the pits now: '+now.map(o=>o.code).join(', ')+'</p>';if(so.length)h+='<p>Boxing this lap: '+so.map(o=>o.code).join(', ')+'</p>';return h}
function dLog(){const L=(W.rc||[]).slice().reverse(),T3=standings().filter(b=>!b.dnf&&(b.tl||b.pen||b.order||b.pp));return ln('Track status',neutral()?FLN[fm()]:W.fl.z.length?`Yellow, sector ${secOf(W.fl.z[0])+1}`:'Green',neutral()||W.fl.z.length?'wn':'ok')+(T3.length?`<h4>Under watch</h4><table class="dt"><thead><tr><th></th><th>Car</th><th>Limits</th><th>To come</th><th>Points</th></tr></thead><tbody>${T3.map(b=>`<tr class="${b===E.b?'me':''}"><td>${standings().indexOf(b)+1}</td><td>${b.code}</td><td>${b.tl||0}</td><td>${b.order?PNAME[b.order.k]:b.pen?b.pen+' s':'–'}</td><td>${b.pp||0}</td></tr>`).join('')}</tbody></table><p>A driver on several track limit strikes has to back off or take a penalty.</p>`:'')+'<h4>Messages</h4>'+(L.length?L.map(m=>`<div class="lg2 ${m.kind}"><i></i><span>${m.msg}</span></div>`).join(''):'<p>Race control has been quiet so far.</p>')}
// the switches that belong to each screen live in their own strip, so they never move under your finger
function dCtl(){const S=E.sy,sg=(k,t,o)=>`<div class="es" style="grid-template-columns:78px repeat(${o.length},minmax(0,1fr))"><span>${t}</span>${o.map(([v,n])=>`<button data-q="${k},${v}" aria-pressed="${String(S[k])===String(v)}">${n}</button>`).join('')}</div>`,o3=(a,b,c)=>[[-1,a],[0,b],[1,c]];if(!S)return '';
  const eng=sg('mode','Engine',o3('Lean','Standard','Rich')),dep=sg('dep','Battery in',[[0,'All'],[1,'S1'],[2,'S2'],[3,'S3']]),bd=sg('bias','Brake bias',o3('Rear','Middle','Front'))+sg('diff','Diff',o3('Stable','Middle','Loose'));
  return E.tab==='car'||E.tab==='all'?eng+bd:E.tab==='trace'?sg('cmp','Compare',[['up','Ahead'],['dn','Behind'],['best','Our best']])+eng+dep:E.tab==='race'||E.tab==='time'?eng+dep:E.tab==='tyre'?sg('np','Next set',o3('Low psi','Normal','High psi'))+bd:E.tab==='pit'?sg('nw','Next wing',o3('Less','Same','More'))+sg('np','Next set',o3('Low psi','Normal','High psi'))+`<div class="sets"><span>Sets</span>${S.sets.map((s,i)=>[s,i]).sort((a,z)=>'SMHIW'.indexOf(a[0].t)-'SMHIW'.indexOf(z[0].t)||a[0].w-z[0].w).map(([s,i])=>`<button data-q="pick,${i}" aria-pressed="${S.pick===i}">${chip(TBY[s.t])}${s.w<.02?'New':Math.round((1-s.w)*100)+'%'}</button>`).join('')}</div>`:''}
const DFN={all:dAll,race:dRace,time:dTime,car:dCar,tyre:dTyre,trace:dTrace,pit:dPits,sky:dSky,log:dLog};
function updData(){const p=$('#engd');if(!E||!W){p.hidden=true;return}p.hidden=!E.data;document.body.classList.toggle('dopen',!!E.data);if(!E.data)return;if(!E.sy)sysInit(E.b);if(!$('#dB'))p.innerHTML='<div id="dT"></div><div id="dC"></div><div id="dB"></div>';
  put('dT',DTABS.map(([k,t])=>`<button data-d="${k}" aria-pressed="${E.tab===k}">${t}</button>`).join('')+'<button data-d="x" aria-label="Close data">Close</button>');put('dC',E.sy.sets?dCtl():'');
  if((E.dk=(E.dk||0)+1)%2&&E.dt===E.tab)return;E.dt=E.tab;put('dB',DFN[E.tab]());if(E.tab==='trace')drawTrace()}
$('#engd').addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x||!E)return;e.preventDefault();if(x.dataset.q){const [k,v]=x.dataset.q.split(',');sysSet(k,k==='cmp'?v:+v);return}if(x.dataset.d==='x')E.data=false;else{E.tab=x.dataset.d;E.dt=null;$('#dB').scrollTop=0}updData()});

/* ---------------- team radio: everything the engineer can say ---------------- */
// each entry: button text, what is said, what it does (returning the driver's answer), and when it makes sense to say it.
// Anything the pace, racing, battery and box buttons already do is not repeated here.
const near2=()=>{const S=standings().filter(o=>!o.dnf&&o.fin==null),i=S.indexOf(E.b);return {S,i,up:S[i-1],dn:S[i+1],gu:S[i-1]?E.b.gap-S[i-1].gap:99,gd:S[i+1]?S[i+1].gap-E.b.gap:99}},mateOf=b=>W.bots.find(o=>o!==b&&o.team===b.team&&!o.dnf&&o.fin==null);
const hotT=()=>E.b.c.T>E.b.tire.opt+E.b.tire.win,coldT=()=>E.b.c.T<E.b.tire.opt-E.b.tire.win,togo=()=>W.laps-E.b.lapsDone-1,isMate=o=>o&&o.team===E.b.team;
const TALK={
 drive:['Driving',[
  ['One all-out lap','Give me one qualifying lap. Everything.',()=>{engSet('pace',1,1);engSet('ers',1,1);E.until={lap:E.b.lapsDone+1};return E.bat<.2?['With what battery? Okay, trying.']:['One lap, flat out. Watch this.','Full send. See you in a lap.']}],
  ['Lift and coast for a lap','Lift and coast into the big stops for a lap.',()=>{engSet('pace',-1,1);engSet('ers',-1,1);E.until={lap:E.b.lapsDone+1};return ['Lift and coast, copy.','Saving everything for a lap.']}],
  ['Cool the tires','Tires are hot. Thirty seconds of cooling.',()=>{engSet('pace',-1,1);E.until={t:W.t+30};return ['Yes, I can feel them sliding. Cooling them.']},hotT],
  ['Warm the tires up','Tires are cold. Work them hard for a bit.',()=>{engSet('pace',1,1);E.until={t:W.t+25};return ['Copy, no grip at all right now. Working them.']},coldT],
  ['No mistakes, mind the limits','Keep it tidy. Leave a margin and mind the track limits.',()=>{E.care=W.t+80;mood(E.mood<.5?.04:0);return ['Copy, no mistakes.','Yes, yes. Inside the lines.']}],
  ['Make these last to the end','These tires are going to the end. Drive to that.',()=>{const need=(E.b.c.wear||0)+wearRate(E.b)/EPACE[E.b.pace][2]*togo(),p=need>.8?-1:need<.5?1:0;engSet('pace',p,1);if(need*.55>.95){mood(-.04);return ['No chance. They will not last that long, but I will nurse them.']}return [p<0?'Then I need to nurse them. Copy.':p>0?'Easily. I can even push.':'That works at this pace.']},()=>togo()>1&&T.pit]]],
 race:['Racing',[
  ['Hold position','Hold position. No risks.',()=>{engHold();return ['Copy, holding.','Fine. Holding station.']},()=>!E.b.hold],
  ['Let the car behind through',()=>`${near2().dn.code} is faster. Let them through on the straight.`,()=>{E.b.yield=W.t+40;E.b.yieldTo=near2().dn;mood(-.06);return ['I do not like it. Okay.','Are you serious? Fine.']},()=>near2().gd<3],
  ['Ask your teammate to move over',()=>`We are asking ${near2().up.code} to let you past.`,()=>{const m=near2().up;m.yield=W.t+40;m.yieldTo=E.b;mood(.05);return ['Good. Thank you.','About time.']},()=>isMate(near2().up)&&near2().gu<3],
  ['Close up for the undercut',()=>`We can undercut ${near2().up.code}. Close right up.`,()=>{engSet('race',1,1);engSet('pace',1,1);return ['Closing in. Call it when you want.','Pushing now. Be ready.']},()=>T.pit&&near2().gu<4&&togo()>1&&!E.b.wantPit],
  ['They have a penalty, just stay close',()=>`${near2().up.code} has ${near2().up.pen} seconds to come. Just stay close.`,()=>{engHold();mood(.05);return ['Perfect. I will sit here and wait.']},()=>near2().up&&near2().up.pen>0],
  ['Save the battery for the last lap','Charge the battery. We attack with it on the last lap.',()=>{engSet('ers',-1,1);E.until={lap:W.laps-1};E.go=1;mood(.02);return ['Love it. Saving it.','Copy. One big attack at the end.']},()=>togo()>0]]],
 sky:['Weather',[
  ['Rain is coming','Rain on the radar, heading for us.',()=>{const y=rainNear(150)||WX.rain>.08;E.wx={say:1,t:W.t+130};E.care=W.t+60;return y?['I can see the clouds. Ready.']:['It looks dry to me, but okay.']},()=>WX.dyn&&WX.rain<.1],
  ['It will miss us','There is a cell close by, but it will miss us.',()=>{E.wx={say:0,t:W.t+110};return ['I hope you are right.','Copy, staying on the dry plan.']},()=>WX.dyn&&WX.rain<.1],
  ['The rain will ease','Rain is easing soon. Hang on.',()=>{E.wx={say:2,t:W.t+80};mood(.02);return ['Please be right. It is horrible.']},()=>WX.dyn&&WX.rain>.08],
  ['How wet is it out there?','Tell me how wet it is out there.',()=>{const w=WX.wet;return [w<.05?'Bone dry.':w<.2?'A bit greasy, but slicks are fine.':w<.35?'It is right on the edge between slicks and inters.':w<.62?'Properly wet. This is inter weather.':'There is standing water. I want full wets.']}]]],
 mind:['Confidence',[
  ['Great job','Great job, keep it up.',()=>{const n=E.gj=(E.gj||0)+1;mood(n<4?.05:.01);return n<4?['Thank you.','Appreciate it.','Thanks, feeling good.']:['You say that every lap.','Yes, yes. Thank you.']}],
  ['Forget it, move on','Forget that one. Next corner.',()=>{mood(.07);return ['Yes. You are right.','Already gone.']},()=>E.mood<.55],
  ['We need more from you','We need more. Come on.',()=>{engSet('pace',1,1);if(E.mood>.5){mood(.03);return ['You want more? Here is more.','Copy, finding more.']}mood(-.05);return ['Okay, okay. Pushing.','I am trying! Pushing now.']}],
  ['Leave you to it','I will leave you alone. Shout if you need me.',()=>{E.last=W.t+45;mood(.03);return ['Perfect.','Thank you.']}]]],
 ask:['Ask',[
  ['Do you need tires?','How are the tires? Do you want to come in?',()=>{const n=togo(),w=E.b.c.wear||0;return [n<1?'On the last lap? No!':(w<.35?'They feel good. I can stay out.':w<.6?'Fading, but I can keep going.':w<.8?'Rears are sliding. Not many laps left.':'They are finished. Box me.')+(WX.wet>.3&&E.b.tire.slick?' And I want something with grooves in it.':WX.wet<.15&&!E.b.tire.slick?' And I want slicks.':'')]}],
  ['Can you pass them?',()=>`Can you pass ${near2().up.code}?`,()=>{const {up}=near2(),a=avgPace(E.b),p=avgPace(up);return a&&p&&p-a>.4?['Yes. I am much faster.']:a&&p&&a-p>.2?['Honestly, no. They are quicker.']:['Maybe, if I get a good exit and some battery.']},()=>near2().gu<4],
  ['How bad is the damage?','How bad is the damage?',()=>{const z=E.b.z,p=[E.b.wing||Math.max(...z.fw)>.3?'the front will not turn in':'',z.rw>.3?'the rear is loose':'',z.flat.some(Boolean)?'I have a puncture':'',Math.max(...z.w)>.3?'the steering is bent':'',Math.max(...z.pod)>.4?'I am down on power':''].filter(Boolean);return [p.length?p.join(', ').replace(/^./,c=>c.toUpperCase())+'.':'Only scratches. I can live with it.']},()=>E.b.dmg>4||E.b.wing||repairTime(E.b)>0]]]};
function engTalk(k,i){const m=TALK[k]&&TALK[k][1][i];if(!m||!E||m[3]&&!m[3]())return;const b=E.b;if(b.dnf||b.fin!=null)return;
  engSay(typeof m[1]==='function'?m[1]():m[1],1);E.tk2=(E.tk2||[]).filter(t=>W.t-t<30);E.tk2.push(W.t);E.last=Math.max(E.last,W.t-6);
  const id=k+i;E.said=E.said||{};const again=W.t-(E.said[id]??-99)<20;E.said[id]=W.t;const r=m[2]();
  if(E.tk2.length>6){mood(-.05);E.tk2=[];return engReply(pickL(['Too much talking! Let me drive!','Please, not in the braking zones!','Enough. I need to concentrate.']))}
  engReply(again?pickL(['You just told me that.','Yes, I heard you the first time.']):pickL(r));updEng()}
function engReply(t){(E.rq=E.rq||[]).push({t,at:W.t+.9+Math.random()*.8})}
function engKey(e){if(!E||state==='wdone')return false;const k=e.code,n=/^Digit([1-5])$/.exec(k);if(n){if(W.pp)boxFor(TIRES[+n[1]-1]);else engAnswer(+n[1]-1);return true}if(k==='KeyP'){askPit();return true}if(k==='KeyT'){E.data=!E.data;updEng();return true}if(k==='ArrowUp'||k==='ArrowDown'){engSet('pace',clamp(E.b.pace+(k==='ArrowUp'?1:-1),-1,1));return true}return false}

/* ---------------- flags: local yellows, virtual safety car, safety car, red flag and restart ---------------- */
// modes: green, vsc, sc (phase 0 collecting the field, 1 coming in), red. F.z holds the places where a car is stopped.
const newFlags=()=>({m:'green',t:0,z:[],hist:[],yT:-99,gT:-99,next:null,n:0});
const FLN={vsc:'Virtual safety car',sc:'Safety car',red:'Red flag'};
const fm=()=>W&&W.fl?W.fl.m:'green',neutral=()=>fm()!=='green';
// a caution makes a stop cheaper, because everyone else is lapping slowly
const pitCost=()=>W.pitLoss*(fm()==='sc'?.45:fm()==='vsc'?.62:1);
const secOf=s=>Math.min(2,Math.floor(s/T.L*3));
function inYellow(c){const z=W.fl.z;for(let i=0;i<z.length;i++){const d=relS(z[i],c.s);if(d>-20&&d<170)return true}return false}
// the pace a road car could hold, used by the safety car itself
function scProfile(){const N=T.N,a=new Float32Array(N),g=env.wet>.3?9:14;for(let i=0;i<N;i++)a[i]=clamp(Math.sqrt(g/Math.max(1e-5,Math.abs(T.lk[i]))),12,60);for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--)a[i]=Math.min(a[i],Math.sqrt(a[(i+1)%N]**2+2*6*T.ds));return a}
let scMdl=null,recMdl=null;
function flagModels(){if(scMdl)return;
  {const b=new CB(),body=C3(0xc9d0d6),gl=C3(0x20262e),gr=C3(0x17a05a),bk=C3(0x16171b),g=new THREE.Group(),
    q=(t,w,y0,y1,tw)=>({t,p:[[-w/2,y0],[w/2,y0],[w/2,y0+(y1-y0)*.6],[tw/2,y1],[-tw/2,y1],[-w/2,y0+(y1-y0)*.6]]}),z=(p,t)=>[p[0],p[1],t];
    b.loft([q(2.3,1.6,.28,.62,1.3),q(1.9,1.88,.2,.78,1.6),q(.8,1.92,.18,.9,1.62),q(-1.4,1.94,.18,.96,1.66),q(-2.2,1.84,.28,.92,1.6)],z,(i,s)=>i===0?bk:(i===1||i===5)&&s===2?gr:body);
    b.loft([q(.95,1.5,.86,.9,1.4),q(.1,1.5,.86,1.32,1.12),q(-.7,1.5,.86,1.34,1.1),q(-1.75,1.5,.86,.95,1.36)],z,i=>i===3?body:gl);
    b.add(new THREE.BoxGeometry(1.7,.06,.36),bk,[0,1.2,-2.05]);for(const s of[-1,1]){b.add(new THREE.BoxGeometry(.06,.26,.2),bk,[s*.6,1.07,-2.02]);b.add(new THREE.BoxGeometry(.36,.12,.06),C3(0xffffff),[s*.62,.62,2.18]);b.add(new THREE.BoxGeometry(.4,.1,.06),C3(0xd8202c),[s*.6,.74,-2.2]);for(const Z of[1.4,-1.4]){b.add(new THREE.CylinderGeometry(.35,.35,.26,10),bk,[s*.88,.35,Z],[0,0,Math.PI/2]);b.add(new THREE.CylinderGeometry(.2,.2,.28,8),C3(0x9aa0aa),[s*.88,.35,Z],[0,0,Math.PI/2])}}
    g.add(b.mesh(carMat));const L=[];for(const s of[-1,1]){const m=new THREE.MeshBasicMaterial({color:0xff9a1f});const o=new THREE.Mesh(new THREE.BoxGeometry(.5,.13,.24),m);o.position.set(s*.3,1.42,-.3);g.add(o);L.push(m)}
    scMdl={g,L};g.visible=false;scene.add(g)}
  {const b=new CB(),y=C3(0xf2b400),bk=C3(0x1b1c20),gl=C3(0x35506a);b.add(new THREE.BoxGeometry(1.7,.8,3),y,[0,1.1,0]);b.add(new THREE.BoxGeometry(1.6,1.3,1.4),gl,[0,2.1,-.5]);b.add(new THREE.BoxGeometry(1.7,.14,1.6),y,[0,2.8,-.5]);for(const s of[-1,1]){b.rod([s*.6,1.4,-.2],[s*.6,3.1,3.2],.1,y);for(const Z of[1.1,-1.1])b.add(new THREE.CylinderGeometry(.68,.68,.45,10),bk,[s*1.02,.68,Z],[0,0,Math.PI/2])}b.add(new THREE.BoxGeometry(1.7,.16,.16),bk,[0,3.1,3.2]);b.rod([0,3.1,3.2],[0,1.5,3.2],.04,bk);
    recMdl=b.mesh(carMat);recMdl.visible=false}
}
// a recovery truck drives in from the barrier, lifts the wreck and takes it away
function recover1(b){const r=b.rec;if(!r){const i=b.c.idx,sd=Math.sign(b.c.off)||1,wall=(sd>0?T.wOR:T.wOL)[i]+6;flagModels();const m=recMdl.clone();m.visible=true;scene.add(m);botMdls.push({g:m});b.rec={m,sd,i,o0:b.c.off,far:Math.max(wall,Math.abs(b.c.off)+7),t:W.t};return}
  const t=W.t-r.t,near=Math.abs(r.o0)+4.6,e=u=>u*u*(3-2*u);let o=t<4?lerp(r.far,near,e(t/4)):t<6?near:lerp(near,r.far+5,e(Math.min(1,(t-6)/5)));
  const i=r.i,put=k=>[T.X[i]+T.nx[i]*k*r.sd,T.Z[i]+T.nz[i]*k*r.sd],p=put(o),dir=Math.atan2(-T.nx[i]*r.sd,-T.nz[i]*r.sd);r.m.position.set(p[0],T.E(p[0],p[1]),p[1]);r.m.rotation.y=dir;
  if(t>4.4){b.ghost=1e9;b.c.lift=Math.min(.75,(t-4.4)*.6);if(t>6){const q=put(o-4.6);b.c.x=q[0];b.c.z=q[1];b.c.vx=b.c.vz=0}}
  if(t>11){b.gone=true;b.m.g.visible=false;r.m.visible=false}}
function setFlag(m){const F=W.fl;F.np=0;F.m=m;F.t=W.t;F.next=null;F.ov=null;const me=W.me;F.ahead=me&&me.fin==null&&!me.dnf?W.bots.filter(o=>o!==me&&!o.dnf&&o.fin==null&&!o.ps&&o.prog>me.prog):[];
  if(m==='green'){F.gT=W.t;W.calmT=W.t+22;if(scMdl)scMdl.g.visible=false;F.sc=null}}
function spawnSC(){const F=W.fl,S=running().filter(b=>!b.ps),ld=S[0];if(!ld)return setFlag('green');flagModels();const L=T.L,m=q=>(q%L+L)%L,vs=scProfile();
  // it waits at the pit exit when that is a sensible distance ahead of the leader, otherwise it pulls out of a gateway beside the road
  let s=null,off=0,pit=0;if(T.pit){const e=m((T.pit.ib-14)*T.ds),d=m(e-ld.c.s);if(d>Math.max(260,ld.c.v*4)&&d<Math.min(1900,L*.5)){s=e;off=T.pit.lane;pit=1}}
  if(s==null){s=m(ld.c.s+Math.max(340,ld.c.v*5.5));for(let q=0;q<40&&Math.abs(T.k[Math.floor(m(s)/T.ds)%T.N])>1/300;q++)s=m(s+T.ds*3);off=T.wOR[Math.floor(s/T.ds)%T.N]-1.2}
  F.sc={s,off,v:pit?0:4,vs,ph:0,t:W.t,pit,a:0,h:null,x:null};scMdl.g.visible=true}
// driven like a quick road car: on the racing line, with room to brake, easing off so the queue can catch up
function stepSC(dt){const F=W.fl,q=F.sc;if(!q)return;const N=T.N,i=Math.floor(q.s/T.ds)%N,S=running().filter(b=>!b.ps);let gap=1e9;for(const b of S){const d=((q.s-b.c.s)%T.L+T.L)%T.L;if(d<gap)gap=d}
  let k=i;if(k>N/2)k-=N;const P=T.pit,ref=q.vs[i];let tgt,want=T.lo[(i+4)%N],rate=.09;
  if(!q.ph)tgt=q.pit&&gap>760&&W.t-q.t<30?0:ref*lerp(1,.5,clamp((gap-34)/90,0,1))*(gap<15?1.05:1);else tgt=ref*1.2;
  if(q.pit&&k>=P.ib-16&&k<P.ib+6){want=k<P.ib-2?P.lane:HW-2.4;tgt=Math.min(tgt,22)}else if(q.pit)q.pit=0;
  if(q.ph){if(P){const d=((P.ia-6)*T.ds-q.s+T.L*2)%T.L;if(d<420)tgt=Math.min(tgt,Math.sqrt(484+2*4.5*Math.max(0,d-8)));if(d<150||k>P.ia-8&&k<P.ib)want=d<150&&d>40?HW-2.2:P.lane;if(k>P.ia-10&&k<P.ib)tgt=Math.min(tgt,22);if(k>P.ib-30&&k<P.ib)q.done=1}
    else if(W.t-q.t1>9){want=T.wOR[i]-1.3;tgt=Math.min(tgt,18);if(q.off>HW+1.5&&q.v<20)q.done=1}}
  const a=clamp((tgt-q.v)*1.4,-7.5,lerp(6,2.6,clamp(q.v/60,0,1)));q.a+=(a-q.a)*Math.min(1,dt*4);q.v=Math.max(0,q.v+q.a*dt);q.s=(q.s+q.v*dt)%T.L;
  // steering: the sideways drift builds and fades smoothly instead of snapping
  const vo=clamp((want-q.off)*1.1,-1,1)*Math.min(4.2,q.v*rate+.3);q.vo=(q.vo||0)+(vo-(q.vo||0))*Math.min(1,dt*3);q.off+=q.vo*dt;
  if(q.done||q.ph&&W.t-q.t1>110){F.sc=null;scMdl.g.visible=false}}
function poseSC(){const q=W&&W.fl&&W.fl.sc;if(!q||!scMdl)return;const f=q.s/T.ds,i=Math.floor(f)%T.N,j=(i+1)%T.N,u=f-Math.floor(f),L=(a)=>a[i]+(a[j]-a[i])*u,x=L(T.X)+L(T.nx)*q.off,z=L(T.Z)+L(T.nz)*q.off,h=Math.atan2(L(T.tx),L(T.tz))-Math.atan2(q.vo||0,Math.max(q.v,4)),E=T.E,s=Math.sin(h),k=Math.cos(h),g=scMdl.g,up=(X,Z)=>E(X,Z)+upAt({idx:i},X,Z);
  if(q.h==null)q.h=h;let dh=h-q.h;while(dh>Math.PI)dh-=6.28319;while(dh<-Math.PI)dh+=6.28319;const pt=performance.now(),pd=Math.min(.1,(pt-(q.pt||pt-16))/1000);q.pt=pt;q.h+=dh*(1-Math.exp(-pd*17));const lat=clamp(T.k[i]*q.v*q.v/14,-1,1);q.r=(q.r||0)+(lat*.035-(q.r||0))*(1-Math.exp(-pd*5));
  g.position.set(x,up(x,z),z);g.rotation.set(-Math.atan((up(x+s*2,z+k*2)-up(x-s*2,z-k*2))/4)-(q.a||0)*.003,q.h,Math.atan((up(x+k,z-s)-up(x-k,z+s))/2)+q.r,'YXZ');const on=(performance.now()/160|0)%2;scMdl.L.forEach((m,n)=>m.color.set(!q.ph&&(n^on)?0xffa21f:0x40280a))}
function raceCtl(dt){const F=W.fl,on=sel.flags!=='off';
  for(const b of W.bots)if(b.dnf&&!b.gone){const wait=!on?6:F.m==='sc'||F.m==='vsc'?(W.t-F.t>6?0:99):F.next||F.m==='red'?99:7;if(!b.rec&&W.t-b.dnfT>Math.max(5,wait)&&b.c.v<1.5||b.rec)recover1(b)}
  if(F.sc)stepSC(dt);
  if((F.k=(F.k||0)+1)%60===0)watchOvertakes();if(F.k%12)return;
  F.z=[];if(!on)return;
  // now and then an engine lets go: the car smokes, pulls to the side and stops
  if(W.mech==null){const D=W.laps*W.lapEst,r=Math.random();W.mech=Array.from({length:(r<.4?0:r<.85?1:2)+(LK>3?Math.floor(Math.random()*3):0)},()=>D*(.1+Math.random()*.65)).sort((a,b)=>a-b)}
  if(W.mech.length&&W.t>W.mech[0]&&F.m==='green'){W.mech.shift();const C=running().filter(b=>!b.me&&!b.eng&&!b.ps&&b.lapsDone>=0);if(C.length>4){const b=pickL(C);b.dnf=true;b.mech=Math.sign(b.c.off)||1;b.dnfT=W.t;b.fire=1.6;b.c.pw=.0;Comm.say('mech',{a:sur(b),p:standings().indexOf(b)+1},4);rc(`${b.code} · stopped with an engine failure`,'noted')}}const S=running(),ld=S[0];
  if(!ld||W.leaderDone!=null){if(F.m!=='green')setFlag('green');return}
  for(const b of W.bots)if(!b.gone&&!b.ps&&b.fin==null&&W.t-W.goT>9&&(b.dnf&&b.c.v<14||b.c.v<4&&(b.slow=(b.slow||0)+.1)>.6))F.z.push(b.c.s);else if(b.c.v>8)b.slow=0;
  if(F.z.length&&F.m==='green'&&!F.next&&W.t-F.yT>14){F.yT=W.t;rc(`Yellow flag · sector ${secOf(F.z[0])+1}`,'noted');Comm.say('yellow',{n:NUM[secOf(F.z[0])+1]},3)}
  const left=W.laps-ld.lapsDone-1;
  for(const b of W.bots)if(b.dnf&&!b.fl&&(b.c.v<8||W.t-b.dnfT>(b.mech?9:2.5))){b.fl=1;F.hist.push(W.t);if(F.m==='red')continue;
    const rec=F.hist.filter(t=>W.t-t<16).length,r=Math.random(),road=Math.abs(b.c.off)<HW+4;let m=null;
    if(left>=1&&(rec>=4||rec===3&&r<.55))m='red';else if(F.m==='sc')m=null;else if(rec>=2||road)m=left>=2&&(r<.62||rec>=2)?'sc':left>=1?'vsc':null;else m=r<.24&&left>=2?'sc':r<.6&&left>=1?'vsc':null;
    const rank={vsc:1,sc:2,red:3};if(m&&(rank[m]>(rank[F.m]||0))&&(!F.next||rank[m]>rank[F.next.m]))F.next={m,t:W.t+(m==='red'?1:1.8)}}
  if(F.next&&W.t>=F.next.t){const m=F.next.m;setFlag(m);F.n=(F.n||0)+1;rc(m==='red'?'Red flag · race suspended':FLN[m]+' deployed',m==='red'?'pen':'noted');Comm.say(m,{a:sur(ld)},5);flash(m==='red'?'Red flag. Slow down, race suspended':m==='sc'?'Safety car. No overtaking':'Virtual safety car. No overtaking',m==='red');Snd.beep(m==='red'?300:520,.3);if(m==='sc'){spawnSC();if(!W.eng&&!W.me)W.story={type:'leader',car:ld,t0:W.rt,len:14}}if(m!=='sc'){F.sc=null;if(scMdl)scMdl.g.visible=false}}
  const wreck=W.bots.some(b=>b.dnf&&!b.gone),age=W.t-F.t;
  if(F.m==='vsc'){if(!F.end&&(age>15&&!wreck||age>34)){F.end=W.t+4;rc('Virtual safety car ending','noted');flash('Virtual safety car ending')}if(F.end&&W.t>F.end){F.end=0;setFlag('green');Comm.say('green',{a:sur(ld)},3);flash('Green flag');rc('Green flag','ok')}}
  if(F.m==='sc'){const Q=S.filter(b=>!b.ps),q=F.sc;
    if(q&&!q.ph){const D=Q.map(b=>((q.s-b.c.s)%T.L+T.L)%T.L).sort((a,b)=>a-b),packed=D.length&&D[Math.max(0,D.length-3)]<Q.length*24+130,toLine=T.L-ld.c.s;
      if(age>30&&!wreck&&(packed||age>80)&&toLine>480&&toLine<Math.max(1600,T.L*.7)||age>125){q.ph=1;q.t1=W.t;rc('Safety car in this lap','noted');flash('Safety car in this lap');Comm.say('scin',{a:sur(ld)},4);F.lap=ld.lapsDone}}
    else if(ld.lapsDone>F.lap){setFlag('green');Comm.say('green',{a:sur(ld)},5);flash('Green flag. Go!');rc('Green flag','ok')}}
  if(F.m==='red'&&age>8)return regrid();
  // no passing past a waved yellow, and never past the safety car
  {const me=W.me;if(me&&!window.__auto&&penOn()&&!me.dnf&&me.fin==null&&!me.ps){if(F.m==='green'&&F.z.length&&inYellow(me.c)){const A=F.ya||(F.ya=W.bots.filter(o=>o!==me&&!o.dnf&&!o.ps&&o.prog>me.prog));const o=A.find(o=>!o.dnf&&!o.ps&&!o.need&&!o.wing&&o.c.v>14&&o.c.v>me.c.v*.55&&me.prog>o.prog+4);if(o){F.ya=A.filter(x=>x!==o);const dbl=W.bots.some(q=>q.dnf&&!q.gone&&Math.abs(q.c.off)<HW+1);givePen(me,dbl?'sg':10,`overtaking under ${dbl?'double ':''}yellow flags`,3)}}else F.ya=null;
    if(F.sc&&!F.sc.ph){const d=relS(F.sc.s,me.c.s);if(F.sd!=null&&F.sd>0&&F.sd<40&&d<-6&&d>-60)givePen(me,'sg','overtaking the safety car',3);F.sd=d}else F.sd=null}}
  // the player must not gain places while the race is neutralised
  const me=W.me;if(me&&neutral()&&F.m!=='red'&&me.fin==null&&!me.dnf&&!me.ps&&sel.pen!=='off'){
    if(F.ov){const o=F.ov.o;if(o.prog>me.prog||o.dnf||o.ps)F.ov=null;else if(W.t-F.ov.t>11){F.ahead=F.ahead.filter(x=>x!==o);F.ov=null;F.np=(F.np||0)+1;passPen(me,F.np,`overtaking under the ${F.m==='sc'?'safety car':'virtual safety car'}`)}}
    else{const o=F.ahead.find(o=>!o.dnf&&!o.ps&&!o.need&&!o.wing&&o.fin==null&&o.ghost<=0&&o.c.v>Math.max(9,me.c.v*.6)&&Math.abs(o.c.off)<HW+1&&me.prog>o.prog+4);if(o){F.ov={o,t:W.t};flash(`Give the place back to ${o.code}`,true)}}}}
// how fast a driver may go under the current flag; 0 means no limit
function flagCap(b){const F=W.fl,c=b.c,m=F.m;if(b.ps||b.fin!=null)return 0;
  if(m==='red')return 24;if(m==='green')return inYellow(c)?Math.max(16,Math.min(b.vp||60,75)*.8):0;
  const pace=Math.max(13,Math.min(b.vp||60,m==='vsc'?72:98)*(m==='vsc'?.62:.92));if(m==='vsc')return pace;
  // behind the safety car: catch the queue, then sit about ten metres off the car in front
  let g=1e9,vf=0;const q=F.sc;for(const o of W.bots){if(o===b||o.gone||o.dnf||o.ps||o.fin!=null)continue;const d=relS(o.c.s,c.s);if(d>0&&d<g){g=d;vf=o.c.vF}}if(q&&!q.ph&&(q.v>8||q.off<HW+1)){const d=relS(q.s,c.s);if(d>0&&d<g+4){g=d-4;vf=q.v}}
  let v=pace;if(g<130)v=Math.min(pace,Math.max(0,vf+(g-13)*.42));
  // once the safety car is in, the leader sets the pace until the line
  if(q==null||q.ph){const ld=running()[0];if(b===ld){v=Math.min(pace*.85,T.L-c.s<260?200:44);if(q&&q.off<HW+1.5){const d=relS(q.s,c.s);if(d>-20&&d<500)v=Math.min(v,Math.max(8,q.v*.9+(d-55)*.12))}}}
  return Math.max(g<9?2:5,v)}
// red flag: everybody back to the grid in race order, repairs and tires are free, then a standing start
function placeGrid(order,K){const N=T.N;order.forEach((b,k)=>{const d=6+k*7,off=(k%2?1:-1)*3.2,i=((N-Math.round(d/T.ds))%N+N)%N,c=b.c;
  Object.assign(c,{x:T.X[i]+T.nx[i]*off,z:T.Z[i]+T.nz[i]*off,h:Math.atan2(T.tx[i],T.tz[i]),idx:i,kick:0,vx:0,vz:0,w:0,steer:0,v:0,vF:0,aero:false,pit:false,hit:0,slip:0,spin:0,lift:0});locate(c,T);c.px=c.x;c.pz=c.z;c.ph=c.h;
  b.prevS=c.s;b.prog=(K-1)*T.L+c.s;b.lapsDone=K-1;b.mk=Math.floor(b.prog/10);b.gap=0;b.a0=off;b.dl=b.dlT=off-T.lo[c.idx];b.lock=6+Math.random()*2;b.react=b.me?0:.18+Math.random()*.14;b.ps=0;b.wantPit=b.next=null;b.decLap=null;b.noLap=1;b.stuck=b.slow=0;b.ghost=0;b.ex=null;b.err=null;b.launch=null;b.push=0;b.fitP=b.prog;b.sx=null})}
function regrid(){const S=running(),K=S[0].lapsDone;for(const b of W.bots)if(b.dnf){b.gone=true;b.m.g.visible=false;if(b.rec)b.rec.m.visible=false}
  clearDebris();closePit();W.firstAt={};W.red=(W.red||0)+1;W.incident=W.pitEvent=null;W.order=null;setFlag('green');W.fl.gT=-99;W.fl.hist=[];W.fl.z=[];W.rc=[];drawRC();$('#msg').className='';msgT=0;
  placeGrid(S,Math.max(0,K));
  for(const b of S){b.tire=b.me||b.eng?b.tire:startTire(b);b.c.tire=b.tire;b.c.T=b.tire.start;b.c.wear=0;refreshModel(b);repair(b);b.dents=[];b.scuffs=[];b.dmg=0;refreshModel(b);dmgFx(b)}
  if(E){E.lt=null;E.lap=S[0].lapsDone;E.ask=null}hudLast.dm=null;
  const f=W.eng&&!W.eng.dnf?W.eng:W.me&&!W.me.dnf?W.me:S[0];W.follow=f;W.story={type:'start',car:f,t0:W.rt,len:12};W.shot={type:'tv',car:f,cam:W.gridCam,t0:W.rt,min:7,max:14};W.auto=true;W.snap=true;camYaw=f.c.h;
  lightsT=-1.5;lit=0;holdT=.4+Math.random()*.9;$('#lights').querySelectorAll('i').forEach(i=>i.className='');lightMats.forEach(m=>m.color.set(0x2a0a0e));
  const mine=W.me&&!W.me.dnf||W.eng&&!W.eng.dnf;state=mine?'wgrid':'wlights';$('#lights').hidden=!!mine;Comm.say('regrid',{a:sur(S[0])},4);if(mine){openGrid()}updTower();updCap()}
// tower strip, screen edge, map markers and the trackside light panels
function flagUI(){const F=W.fl,m=F.m,q=F.sc,g=m==='green'&&!F.z.length&&W.t-F.gT<5&&W.t>6;let c='',t='';
  if(m==='red')c='red',t='Red flag';else if(m==='sc')c='yel',t=q&&!q.ph?'Safety car':'Safety car in this lap';else if(m==='vsc')c='yel',t=F.end?'Virtual safety car ending':'Virtual safety car';else if(F.z.length)c='yel',t=`Yellow flag · Sector ${[...new Set(F.z.map(s=>secOf(s)+1))].sort().join(', ')}`;else if(g)c='grn',t='Green flag';
  const ec=!c&&W.me&&W.me.blue&&!W.me.dnf?'blu':c,e=$('#fedge');if(e.className!==ec)e.className=ec;F.txt=t;F.cls=c;
  const y=$('#wyel');if(y){let d='';for(const s of F.z){const i=Math.floor(s/T.ds);for(let k=-56;k<=8;k+=4){const j=((i+k)%T.N+T.N)%T.N,p=W.mapF(T.X[j],T.Z[j]);d+=(k===-56?'M':'L')+p[0].toFixed(1)+' '+p[1].toFixed(1)}}y.setAttribute('d',m==='green'?d:'');y.parentNode.classList.toggle('cau',m==='sc'||m==='vsc');y.parentNode.classList.toggle('rd',m==='red');
    const w=$('#wsc');if(q&&!q.ph){const i=Math.floor(q.s/T.ds)%T.N,p=W.mapF(T.X[i],T.Z[i]);w.setAttribute('cx',p[0]);w.setAttribute('cy',p[1]);w.setAttribute('r',6)}else w.setAttribute('r',0)}
  const bl=(performance.now()/350|0)%2,secs=F.z.map(secOf);panelMats.forEach((p,i)=>p.color.set(m==='red'?(bl?0xff2030:0x400a10):m==='sc'||m==='vsc'||secs.includes(i)?(bl?0xffd319:0x4a3d06):0x1fd26a))}

/* ---------------- damage: panels crumple where they are hit, parts tear off as real pieces ---------------- */
let DEB=[];const DMG={full:['Realistic',1],light:['Light',.55],off:['Off',0]};
const hsh=(x,y,z)=>{const q=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return q-Math.floor(q)};
const newZ=()=>({fw:[0,0],nose:0,rw:0,pod:[0,0],w:[0,0,0,0],off:[0,0,0,0],flat:[0,0,0,0]});
const toWorld=(c,x,y,z)=>{const s=Math.sin(c.h),k=Math.cos(c.h),X=c.x+x*k+z*s,Z=c.z-x*s+z*k;return [X,T.E(X,Z)+y+upAt(c,X,Z),Z]};
function debrisStep(){for(let i=DEB.length-1;i>=0;i--){const d=DEB[i],p=d.o.position;if(d.t>50){scene.remove(d.o);disposeTree(d.o);DEB.splice(i,1);continue}if(!d.rest||d.t<1.5)continue;
  for(const b of W.bots){const c=b.c;if(b.gone||c.v<10||b.ghost>0||Math.abs(c.x-p.x)>1.6||Math.abs(c.z-p.z)>1.6||Math.hypot(c.x-p.x,c.z-p.z)>1.3)continue;d.rest=false;d.vx=c.vx*.5+(Math.random()-.5)*6;d.vz=c.vz*.5+(Math.random()-.5)*6;d.vy=2+Math.random()*3;d.wx=d.wz=9;
    if(sel.dmg==='full'&&b.fin==null&&Math.random()<.0025){const w=Math.floor(Math.random()*4);if(!b.z.flat[w]&&!b.z.off[w]){b.z.flat[w]=1;dmgFx(b);Comm.say('punct',{a:sur(b)},3)}}break}}}
const hideDebris=h=>DEB.forEach(d=>d.o.visible=!h);
function clearDebris(){DEB.forEach(d=>{scene.remove(d.o);disposeTree(d.o)});DEB=[]}
function toss(o,p,vx,vy,vz,spin,r,roll){o.position.set(...p);scene.add(o);DEB.push({o,vx,vy,vz,wx:(Math.random()-.5)*spin,wy:(Math.random()-.5)*spin,wz:(Math.random()-.5)*spin,r,roll,t:0});if(DEB.length>110){const d=DEB.shift();scene.remove(d.o);disposeTree(d.o)}}
function updDebris(dt){for(const d of DEB){d.t+=dt;if(d.rest)continue;const o=d.o,p=o.position;d.vy-=9.8*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;o.rotation.x+=d.wx*dt;o.rotation.y+=d.wy*dt;o.rotation.z+=d.wz*dt;
  const g=T.E(p.x,p.z)+d.r;if(p.y<g){p.y=g;if(Math.abs(d.vy)>1.2){d.vy=-d.vy*(d.roll?.55:.32);d.wx*=.7;d.wz*=.7}else d.vy=0;const f=Math.exp(-dt*(d.roll?.45:3.2));d.vx*=f;d.vz*=f;if(d.vy===0&&!d.roll){const q=Math.exp(-dt*7);d.wx*=q;d.wy*=q;d.wz*=q}if(d.roll)d.wx=Math.hypot(d.vx,d.vz)/d.r;
    if(d.vy===0&&Math.hypot(d.vx,d.vz)<.4)d.rest=true}}}
function shards(c,x,y,z,n,cols,imp){for(let i=0;i<n;i++){const a=.05+Math.random()*.16,p=[];const v=[[0,0,0],[a,0,a*(.3+Math.random())],[a*(Math.random()-.3),a*.25,a*1.3]];p.push(...v[0],...v[1],...v[2]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const q=C3(cols[Math.floor(Math.random()*cols.length)]);g.setAttribute('color',new THREE.Float32BufferAttribute([q.r,q.g,q.b,q.r,q.g,q.b,q.r,q.g,q.b],3));g.computeVertexNormals();
  toss(new THREE.Mesh(g,carMat),toWorld(c,x,y,z),c.vx*.55+(Math.random()-.5)*imp*.9,1.5+Math.random()*imp*.35,c.vz*.55+(Math.random()-.5)*imp*.9,22,.02)}}
// split every face in four so a flat panel has something to fold along
function refine(me){if(me.userData.fine)return;me.userData.fine=1;const g=me.geometry,P=g.attributes.position.array,C=g.attributes.color.array,p=new Float32Array(P.length*4),c=new Float32Array(P.length*4),V=new Float64Array(18),F=[0,3,5,3,1,4,5,4,2,3,4,5];
  for(let i=0,o=0;i<P.length;i+=9){for(let k=0;k<9;k++)V[k]=P[i+k];for(let k=0;k<3;k++){V[9+k]=(V[k]+V[3+k])/2;V[12+k]=(V[3+k]+V[6+k])/2;V[15+k]=(V[6+k]+V[k])/2}
    for(const f of F)for(let k=0;k<3;k++,o++){p[o]=V[f*3+k];c[o]=C[i+k]}}
  const n=new THREE.BufferGeometry();n.setAttribute('position',new THREE.BufferAttribute(p,3));n.setAttribute('color',new THREE.BufferAttribute(c,3));n.computeVertexNormals();if(!g.userData.keep)g.dispose();me.geometry=n}
// push bodywork in around the hit; the offset depends only on position, so joined faces stay joined
function crumple(me,d){refine(me);const g=me.geometry,P=g.attributes.position.array,C=g.attributes.color.array;
  for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],r=Math.hypot(x-d.x,(y-d.y)*.7,z-d.z);if(r>d.r)continue;const cell=Math.abs(x)<.36&&y>.45&&z>-.2&&z<.95?.12:1,f=(1-r/d.r)**1.3*cell,n=hsh(Math.round(x*50),Math.round(y*50),Math.round(z*50)),q=d.k*f*(.45+n);
    P[i]+=d.nx*q+(n-.5)*d.k*f*.5;P[i+2]+=d.nz*q+(hsh(z,x,y)-.5)*d.k*f*.4;P[i+1]=Math.max(.06,y+(n-.55)*d.k*f*.7);
    const s=1-Math.min(.75,f*d.k*1.9)*(n>.35?1:.4);C[i]=C[i]*s+.02;C[i+1]=C[i+1]*s+.02;C[i+2]=C[i+2]*s+.025}
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals()}
// lift the faces a test picks out of a mesh; thrown=true sends them down the road as one piece
function cutFaces(me,test){own(me);const g=me.geometry,P=g.attributes.position.array,C=g.attributes.color.array,p=[],c=[];
  for(let i=0;i<P.length;i+=9){const x=(P[i]+P[i+3]+P[i+6])/3,y=(P[i+1]+P[i+4]+P[i+7])/3,z=(P[i+2]+P[i+5]+P[i+8])/3;if((!x&&!y&&!z)||!test(x,y,z))continue;for(let k=0;k<9;k++){p.push(P[i+k]);c.push(C[i+k]);P[i+k]=0}}
  if(p.length)g.attributes.position.needsUpdate=true;return {p,c}}
function piece(q,o){const p=q.p;for(let i=0;i<p.length;i+=3){p[i]-=o[0];p[i+1]-=o[1];p[i+2]-=o[2]}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(q.c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,partMat);m.castShadow=true;return m}
const partMat=lam({vertexColors:true,side:THREE.DoubleSide});KEEP.add(partMat);
function tear(b,me,test,thrown,imp){const q=cutFaces(me,test),n=q.p.length/3;if(!n)return false;if(!thrown)return true;let o=[0,0,0];for(let i=0;i<q.p.length;i++)o[i%3]+=q.p[i]/n;
  const m=piece(q,o),w=new THREE.Group();w.add(m);w.rotation.y=b.c.h;toss(w,toWorld(b.c,o[0],o[1]+.1,o[2]),b.c.vx*.6+(Math.random()-.5)*imp*.5,2+Math.random()*imp*.22,b.c.vz*.6+(Math.random()-.5)*imp*.5,9,.09);return true}
// a broken part first hangs from its last mount, shaking in the wind and scraping the road, and rips off once the speed is too much for it
function hang(b,key,q,pv,rot,life){if(!q.p.length)return null;const o=new THREE.Group();o.add(piece(q,pv));o.position.set(...pv);o.rotation.set(...rot);b.m.n.add(o);(b.m.hang=b.m.hang||{})[key]={o,rot,life,t:Math.random()*9};return o}
function letGo(b,key){const h=b.m.hang&&b.m.hang[key];if(!h)return false;delete b.m.hang[key];const c=b.c,p=h.o.position,x=p.x,y=p.y,z=p.z;b.m.n.remove(h.o);h.o.rotation.y+=c.h;toss(h.o,toWorld(c,x,y+.15,z),c.vx*.55+(Math.random()-.5)*5,3.5+Math.random()*4,c.vz*.55+(Math.random()-.5)*5,11,.09);shards(c,x,y,z,6,[b.liv.b,0x1b1c21],7);return true}
// what sits under the bodywork: radiators, engine, exhausts, gearbox and the front crash structure
function innards(b){if(b.m.inn)return;const g=new CB(),pipe=C3(0xa8703c),al=C3(0x9aa1aa),dk=C3(0x121317);
  for(const s of[-1,1]){g.add(new THREE.BoxGeometry(.24,.28,1.5),dk,[s*.43,.29,-.1]);g.add(new THREE.BoxGeometry(.05,.3,.85),al,[s*.6,.31,.2],[0,s*.12,s*-.32]);for(let k=0;k<6;k++)g.add(new THREE.BoxGeometry(.06,.31,.02),C3(0x4b5058),[s*.605,.31,-.12+k*.13],[0,s*.12,s*-.32]);g.rod([s*.56,.4,-.25],[s*.3,.46,-.75],.035,al);g.rod([s*.6,.2,-.3],[s*.34,.24,-1],.03,C3(0x2c62b8));g.add(new THREE.BoxGeometry(.14,.12,.24),C3(0x2f9e58),[s*.5,.24,-.62]);
    for(let k=0;k<3;k++)g.rod([s*.16,.6,-.72-k*.17],[s*.27,.42,-.95-k*.12],.027,pipe);g.rod([s*.27,.42,-.95],[s*.1,.56,-1.85],.04,pipe)}
  g.add(new THREE.BoxGeometry(.3,.36,.72),C3(0x3d4149),[0,.46,-.88]);g.add(new THREE.BoxGeometry(.2,.08,.6),al,[0,.68,-.88]);g.add(new THREE.BoxGeometry(.2,.26,.7),C3(0x2a2c32),[0,.36,-1.6]);g.rod([0,.74,-.45],[0,.7,-1.1],.06,dk);
  g.add(new THREE.BoxGeometry(.2,.15,.12),C3(0xb9a04a),[0,.27,2.02]);
  const m=g.mesh(carMat);b.m.inn=m;b.m.n.add(m)}
// scrapes: long streaks of bare carbon and of the other car's paint, or the wall's concrete
function scuff(b,d,live){if(live){(b.scuffs=b.scuffs||[]).push(d);if(b.scuffs.length>12)b.scuffs.shift()}const o=C3(d.col);
  for(const me of[b.m.body,b.m.wing]){refine(me);const P=me.geometry.attributes.position.array,C=me.geometry.attributes.color.array;let hit=false;
    for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(Math.abs(z-d.z)>d.l||Math.abs(x-d.x)>.36||Math.abs(y-d.y)>.2)continue;const n=hsh(Math.round(y*34),Math.round(z*4),d.s);if(n<.38)continue;const k=(1-Math.abs(z-d.z)/d.l)*.9,q=n>.68?o:_scC;C[i]=lerp(C[i],q.r,k);C[i+1]=lerp(C[i+1],q.g,k);C[i+2]=lerp(C[i+2],q.b,k);hit=true}
    if(hit)me.geometry.attributes.color.needsUpdate=true}}
const _scC=C3(0x2a2b30);
function grime(b,col){const me=b.m.body,q=C3(col);refine(me);const p2=me.geometry.attributes.position.array,c2=me.geometry.attributes.color.array;for(let i=0;i<p2.length;i+=3){const k=clamp((.62-p2[i+1])/.5,0,1)*hsh(Math.round(p2[i]*22),Math.round(p2[i+1]*22),Math.round(p2[i+2]*14))*.34;c2[i]=lerp(c2[i],q.r,k);c2[i+1]=lerp(c2[i+1],q.g,k);c2[i+2]=lerp(c2[i+2],q.b,k)}me.geometry.attributes.color.needsUpdate=true}
const inRW=(x,y,z)=>z<-2&&y>.4,inNose=(x,y,z)=>z>2.05;
function loseWheel(b,i,imp){const z=b.z,w=b.m.wheels[i];if(z.off[i])return;z.off[i]=1;const c=b.c,p=w.st.position;b.m.n.remove(w.st);const o=new THREE.Group();o.add(w.st);w.st.position.set(0,0,0);w.st.rotation.set(0,0,0);o.rotation.y=c.h;o.rotation.order='YXZ';
  const sd=Math.sign(p.x);{const k=new CB(),d=C3(0x2b2d33);k.add(new THREE.CylinderGeometry(.17,.17,.05,10),C3(0xff6a24),[p.x-sd*.12,p.y-.02,p.z],[0,0,Math.PI/2]);k.add(new THREE.BoxGeometry(.1,.26,.12),d,[p.x-sd*.18,p.y,p.z]);k.rod([p.x-sd*.16,p.y+.08,p.z],[p.x+sd*.14,p.y-.24,p.z-.18],.018,d);b.m.n.add(k.mesh(carMat))}toss(o,toWorld(c,p.x+sd*.3,p.y+.2,p.z),c.vx*.85+Math.cos(c.h)*sd*4,3+Math.random()*4,c.vz*.85-Math.sin(c.h)*sd*4,0,w.r,true);shards(c,p.x,.4,p.z,8,[0x1b1c21,0x474a52],imp);Comm.say('wheel',{a:sur(b)},4)}
function dent(b,d,live){b.dents.push(d);if(b.dents.length>14)b.dents.shift();crumple(b.m.body,d);if(live&&b.m.wing.visible)crumple(b.m.wing,d)}
// one impact at world x,z, pushing along nx,nz into this car
function hurt(b,x,z,nx,nz,raw,col=0xb9bec6){const S=DMG[sel.dmg]||DMG.full;if(!S[1]||b.gone)return;const imp=raw*S[1]*(W&&W.bots.length>2&&W.t-W.goT<45?.72:1);if(imp<1)return;
  const c=b.c,s=Math.sin(c.h),k=Math.cos(c.h),dx=x-c.x,dz=z-c.z,lx=clamp(dx*k-dz*s,-1.05,1.05),lz=clamp(dx*s+dz*k,-2.7,3.05),ix=nx*k-nz*s,iz=nx*s+nz*k,Z=b.z,sd=lx>=0?0:1,fine=b.me?.8:1,q=imp*fine;
  if(W.t-(b.scT??-9)>.3){b.scT=W.t;scuff(b,{x:lx*.85,y:.2+Math.random()*.25,z:clamp(lz,-2.3,2.6),l:.35+Math.min(.9,imp*.07),col,s:Math.floor(Math.random()*99)},true)}
  if(imp<3.5)return;
  if(W.t-(b.hitT||-9)<.12&&imp<(b.hitI||0)*1.15)return;b.hitT=W.t;b.hitI=imp;
  if(b.me)shake=Math.min(1,imp/14);b.dmg+=Math.max(0,imp-7)*(b.me?.9:1.8);
  const deep=Math.min(.55,(imp-2)*.03);if(imp>4.5)dent(b,{x:lx*.8,y:.35,z:clamp(lz,-2.3,2.4),nx:ix,nz:iz,k:deep,r:.65+deep*.9},true);
  shards(c,lx,.35,lz,Math.min(16,Math.round(imp*.8)),[b.liv.a,b.liv.b,0x1b1c21,0x1b1c21],imp);if(imp>6)for(let k=0;k<Math.min(9,imp*.5);k++){const w=toWorld(c,lx,.4,lz);emit(w[0],.4,w[2],c.vx*.3+(Math.random()-.5)*4,1+Math.random()*2,c.vz*.3+(Math.random()-.5)*4,.8,.35,[.2,.2,.22])}
  // a hard hit punches ragged holes through the skin
  if(imp>9&&Math.abs(lz)<1.9){innards(b);const s0=Math.floor(Math.random()*99);refine(b.m.body);tear(b,b.m.body,(X,Y,Zz)=>Math.hypot(X-lx*.75,(Y-.4)*.8,Zz-lz)<.2+imp*.012&&!(Math.abs(X)<.34&&Y>.42&&Zz>-.15&&Zz<.95)&&hsh(Math.round(X*30),Math.round(Y*30),Math.round(Zz*30)+s0)>.42,true,imp)}
  if(lz>1.7){const both=Math.abs(lx)<.45||q>13;for(const i of[0,1])if(both||i===sd){Z.fw[i]+=q/7.5;const sg=i?-1:1;const half=X=>X*sg>=-.02;if(Z.fw[i]>=1&&Z.fw[i]<90){Z.fw[i]=99;if((letGo(b,'fw'+i)||tear(b,b.m.wing,half,true,imp))&&!b.wing){b.wing=true;Comm.say('wing',{a:sur(b)},3)}}
      else if(Z.fw[i]>.22&&Z.fw[i]<1){refine(b.m.wing);const pl=(b.plate=b.plate||[]);if(!pl[i]){pl[i]=1;tear(b,b.m.wing,X=>X*sg>.93,true,imp)}if(Z.fw[i]>.5&&!(b.droop&&b.droop[i])){(b.droop=b.droop||[])[i]=1;hang(b,'fw'+i,cutFaces(b.m.wing,half),[sg*.1,.2,2.6],[.05,sg*.2,-sg*.13],14)}}}
    if(q>15&&!Z.nose){Z.nose=1;b.wing=true;for(const i of[0,1])if(Z.fw[i]<90){Z.fw[i]=99}letGo(b,'fw0');letGo(b,'fw1');tear(b,b.m.wing,()=>true,true,imp);innards(b);refine(b.m.body);tear(b,b.m.body,inNose,true,imp)}}
  if(lz<-1.7){Z.rw+=q/11;if(Z.rw>=1&&Z.rw<90){Z.rw=99;if(!letGo(b,'rw')){tear(b,b.m.body,inRW,true,imp);b.m.flap.visible=false}Comm.say('rearw',{a:sur(b)},3)}else if(Z.rw>.5&&Z.rw<1&&!(b.m.hang&&b.m.hang.rw)){const o=hang(b,'rw',cutFaces(b.m.body,inRW),[0,.5,-2.15],[-.3,0,lx>0?-.16:.16],18);if(o){const f=b.m.flap;f.position.sub(o.position);o.add(f)}}}
  if(Math.abs(lz)<1.4&&Math.abs(lx)>.4){const o=Z.pod[sd];Z.pod[sd]=Math.min(1,o+Math.max(0,q-5)/14);const sg=sd?-1:1;refine(b.m.body);if(o<.42&&Z.pod[sd]>=.42){innards(b);tear(b,b.m.body,(X,Y,Zz)=>X*sg>.5&&Y>.16&&Math.abs(Zz-lz)<.55,true,imp)}if(Z.pod[sd]>.8&&!b.cov){b.cov=1;innards(b);tear(b,b.m.body,(X,Y,Zz)=>Y>.6&&Zz<-.45&&Zz>-1.7&&Math.abs(X)<.5,true,imp)}}
  if(lz<-1.2&&q>14&&!b.cov){b.cov=1;innards(b);refine(b.m.body);tear(b,b.m.body,(X,Y,Zz)=>Y>.6&&Zz<-.45&&Zz>-1.7&&Math.abs(X)<.5,true,imp)}
  if(Math.abs(lx)>.45){let wi=-1;if(lz>.6)wi=sd;else if(lz<-.5)wi=2+sd;if(wi>=0){Z.w[wi]+=Math.max(0,q-(lz>2.2||lz<-2.3?7:5))/13;if(q>9&&Math.random()<.03+.012*(q-9)&&!Z.flat[wi]){Z.flat[wi]=1;Comm.say('punct',{a:sur(b)},3)}if(Z.w[wi]>=1&&q>11){loseWheel(b,wi,imp);if(!b.dnf){b.dnf=true;b.dnfT=W.t;Comm.say('out',{a:sur(b)},4)}}}}
  if(raw>27&&S[1]===1&&!b.dnf&&!b.me){b.dnf=true;b.dnfT=W.t}
  if(imp>19)b.fire=Math.max(b.fire||0,imp>25?6:2.5);
  dmgFx(b)}
// what the damage does to the way the car drives
function dmgFx(b){const Z=b.z,c=b.c,lost=Z.fw.map(f=>f>=90?1:Math.min(.5,f*.5)),sh=b.sh||[0,0,0,0],flat=Z.flat.reduce((a,f,i)=>a+f*(sh[i]>=7?1.5:1),0),off=Z.off.reduce((a,f)=>a+f,0),bent=Z.w.map((w,i)=>Z.off[i]?0:w>.25?Math.min(1,w):0);
  c.dg=Math.max(.45,(1-.055*(lost[0]+lost[1]))*(Z.rw>=90?.85:1-Math.min(.06,Z.rw*.06))*(1-.13*flat)*(1-.05*bent.reduce((a,f)=>a+f,0))*(off?.6:1));
  c.pw=1-.28*Math.max(...Z.pod);c.dr=.055*flat+(Z.rw>=90?-.004:0)+off*.4;
  c.pull=clamp((bent[1]+bent[3]*.5-bent[0]-bent[2]*.5)*.09+(Z.flat[1]-Z.flat[0])*.07,-.16,.16);
  c.lz=-(Z.off[0]+Z.off[2]-Z.off[1]-Z.off[3])*.075-(Z.flat[0]+Z.flat[2]-Z.flat[1]-Z.flat[3])*.018-[1,-1,1,-1].reduce((a,g,i)=>a+(sh[i]>=7?g:0),0)*.045;c.lx=(Z.off[0]+Z.off[1]-Z.off[2]-Z.off[3])*.035;
  b.need=flat>0||Z.rw>=90||bent.some(w=>w>.55);
  b.m.wheels.forEach((w,i)=>{if(Z.off[i])return;const sg=i%2?-1:1;w.st.rotation.z=bent[i]*.38*sg;w.cam=bent[i];const rim=sh[i]>=7,fl=Z.flat[i]&&!rim;w.st.scale.set(fl?1.12:1,fl?.84:1,1);w.st.position.y=w.r*(rim?.55:fl?.84:1);
    // bent wishbones push the wheel back and tuck it in
    if(w.x0==null){w.x0=w.st.position.x;w.z0=w.st.position.z}w.st.position.x=w.x0-sg*bent[i]*.09;w.st.position.z=w.z0-bent[i]*(i<2?.17:.1);w.toe=bent[i]*.16*sg})}
// smoke, steam, fire and dragging sparks from a hurt car
function dmgSmoke(b,dt){const Z=b.z,c=b.c;if(!Z||b.gone)return;
  const HG=b.m.hang;if(HG)for(const k in HG){const h=HG[k],vv=c.v/60;h.t+=dt*(14+c.v*.5);h.life-=dt*vv*vv*2.2;const a=Math.min(1,c.v/55)*(k==='rw'?.05:.045)*(h.life<4?1.9:1);h.o.rotation.set(h.rot[0]+Math.sin(h.t*1.3)*a,h.rot[1]+Math.sin(h.t*.9+1)*a*.7,h.rot[2]+Math.sin(h.t)*a);
    if(h.life<=0){letGo(b,k);if(k==='rw'){Z.rw=99;Comm.say('rearw',{a:sur(b)},3)}else{Z.fw[+k[2]]=99;if(!b.wing){b.wing=true;Comm.say('wing',{a:sur(b)},3)}}dmgFx(b)}}
  // a punctured tire strips itself, strip by strip, until the car is running on the rim
  b.m.wheels.forEach((w,i)=>{if(!Z.flat[i]||Z.off[i])return;const q=b.sh||(b.sh=[0,0,0,0]);if(q[i]<8&&c.v>16){const o=Math.floor(q[i]);q[i]+=dt*c.v/60*.75;if(Math.floor(q[i])>o){const me=w.sp.children[0];cutFaces(me,(X,Y,Zz)=>Math.hypot(Y,Zz)>w.r*.56&&Math.floor((Math.atan2(Y,Zz)+Math.PI)/6.2832*8)%8===o*3%8);const sx=i%2?-.84:.84,g=new CB();g.add(new THREE.BoxGeometry(.3,.05,.3),C3(0x1d1d20),[0,0,0],[.2,0,0]);g.add(new THREE.BoxGeometry(.28,.04,.2),C3(0x26262a),[0,-.04,-.22],[.6,0,0]);toss(g.mesh(carMat),toWorld(c,sx,.4,w.z0??0),c.vx*.35+(Math.random()-.5)*6,3+Math.random()*4,c.vz*.35+(Math.random()-.5)*6,14,.05);dmgFx(b)}}
    if(q[i]>=7&&c.v>8&&Math.random()<dt*40){const e=toWorld(c,i%2?-.84:.84,.05,w.z0??0);emit(e[0],.06,e[2],c.vx*.5+(Math.random()-.5)*5,1+Math.random()*3,c.vz*.5+(Math.random()-.5)*5,.5,.07,[1,.75,.35])}});
  if(sel.dmg!=='off'&&c.surf>=2&&c.v>12&&(b.gr||0)<6&&(b.grT=(b.grT||0)+dt)>.35){b.grT=0;b.gr=(b.gr||0)+1;grime(b,c.surf===3?0xb59a68:0x5a5233)}
  if(b.m.wheels.some(w=>w.cam))b.m.wheels.forEach((w,i)=>{if(w.cam&&!Z.off[i])w.st.rotation.z=(w.cam*.38+Math.sin(w.sp.rotation.x)*.05*w.cam)*(i%2?-1:1)});
  const R=(p)=>Math.random()<p*dt*60,at=(x,y,z)=>toWorld(c,x,y,z),em=(q,vy,l,s,col)=>emit(q[0],q[1]-T.E(q[0],q[2]),q[2],c.vx*.25+(Math.random()-.5),vy,c.vz*.25+(Math.random()-.5),l,s,col);
  if(b.mech&&W.t-b.dnfT<14&&R(.55))em(at((Math.random()-.5)*.4,.6,-1.9),1.6,2.4,.9,Math.random()<.5?[.8,.82,.86]:[.3,.3,.33]);
  Z.pod.forEach((p,i)=>{if(p>.3&&R(p*.35))em(at(i?-.6:.6,.5,-.6),1.4,1.5,.5+p*.6,p>.7?[.32,.32,.34]:[.86,.88,.9])});
  if(b.fire>0){b.fire-=dt;if(R(.7))em(at((Math.random()-.5)*.6,.6,-1.2),2.4,.45,.55,[.99,.45+Math.random()*.25,.08]);if(R(.6))em(at(0,.9,-1.3),2.8,2.2,1.1,[.09,.09,.1])}
  if(c.v>9&&(Z.off.some(Boolean)||(b.droop&&(b.droop[0]||b.droop[1])&&!b.wing))&&R(.5)){const i=Z.off.indexOf(1),q=i>=0?at(i%2?-.7:.7,.05,i<2?1.7:-1.6):at(b.droop[0]?.8:-.8,.05,2.7);emit(q[0],.06,q[2],c.vx*.5+(Math.random()-.5)*5,1+Math.random()*2.5,c.vz*.5+(Math.random()-.5)*5,.45,.07,[1,.75,.35])}
  if(c.v>14)Z.flat.forEach((f,i)=>{if(f&&!Z.off[i]&&R(.1))shards(c,i%2?-.84:.84,.2,i<2?1.7:-1.6,1,[0x1c1c1f],4)})}
function repairTime(b){const Z=b.z;return (b.wing?3.5:0)+(Z.rw>=90?7:0)+(Z.w.some(w=>w>.55)?4:0)}
function repair(b){const keep=b.dents;b.z=newZ();b.droop=b.plate=b.sh=null;b.cov=0;b.gr=0;(b.scuffs||[]).forEach(d=>scuff(b,d));b.wing=false;b.need=false;b.fire=0;b.dmg=Math.max(0,b.dmg-35);b.dents=[];keep.forEach(d=>{b.dents.push(d);crumple(b.m.body,d)});dmgFx(b)}
function dmgHUD(b){const Z=b.z,k=JSON.stringify([Z,sel.dmg]);if(hudLast.dm===k)return;hudLast.dm=k;const col=v=>v>=90||v>=1?'#ff1e3c':v>.5?'#ff8a1f':v>.12?'#ffd319':'#4a4f60',r=(x,y,w,h,v)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${col(v)}"/>`;
  $('#dmgm').innerHTML=r(4,3,14,5,Z.fw[0])+r(20,3,14,5,Z.fw[1])+r(16,9,6,14,Z.nose||Math.max(...Z.fw.map(f=>Math.min(f,.2))))+r(9,28,6,17,Z.pod[0])+r(23,28,6,17,Z.pod[1])+r(16,24,6,28,0)+r(8,55,22,5,Z.rw)+[[2,12],[31,12],[1,42],[31,42]].map(([x,y],i)=>r(x,y,6,11,Z.off[i]?1:Math.max(Z.w[i],Z.flat[i]))).join('')}

const running=()=>W.bots.filter(b=>!b.dnf&&!b.gone&&b.fin==null).sort((a,b)=>b.prog-a.prog);
/* ---------------- race control: penalties follow the FIA 2026 sporting regulations and penalty guidelines ---------------- */
function rc(msg,kind=''){if(!W)return;const L=W.rc||(W.rc=[]);L.push({msg,kind,t:W.rt});if(L.length>40)L.shift();W.log=(W.log||0)+1;drawRC()}
function drawRC(){const L=(W.rc||[]).filter(m=>W.rt-m.t<8).slice(-3),h=L.length?'<b>Race control</b>'+L.map(m=>`<div class="${m.kind}"><i></i><span>${m.msg}</span></div>`).join(''):'',e=$('#rc');if(e._h!==h){e._h=h;e.innerHTML=h}}
const PNAME={5:'5 second penalty',10:'10 second penalty',dt:'drive-through penalty',sg:'10 second stop-and-go',dsq:'disqualified'},UNSERVED={dt:20,sg:30},penOn=()=>sel.pen!=='off';
// 5 and 10 second penalties are served at the next stop or added at the flag. A drive-through or stop-and-go must be served
// before the line is crossed a third time; in the last three laps it becomes 20 or 30 seconds instead.
function givePen(b,k,why,pts=0){if(!penOn()||b.dq)return;const sec=typeof k==='number'?k:UNSERVED[k]||0;b.pp=(b.pp||0)+pts;(b.penL=b.penL||[]).push([k,why]);
  rc(`${b.code} · ${PNAME[k]} · ${why}`,'pen');Comm.say(k==='dsq'?'dsq':'pen',{a:sur(b),t:PNAME[k],w:why},k==='dsq'?5:3);if(k==='dsq')return black(b);
  b.penT=(b.penT||0)+sec;if(b.fin!=null){b.fin+=sec;return}
  if(typeof k==='number')b.pen=(b.pen||0)+k;else b.order={k:b.order?'sg':k,n:0};
  if(b.me)flash(typeof k==='number'?`${k} second penalty · ${why}`:`${k==='dt'?'Drive-through':'Stop-and-go'} · ${why}. Press P to serve it`,true);else if(b.eng&&E)engSay(`Penalty for us: ${PNAME[k]}, ${why}.`,2)}
function black(b){b.dq=true;b.order=null;b.pen=0;if(b.fin==null){b.dnf=true;b.dnfT=W.t;b.fl=1;b.mech=Math.sign(b.c.off)||1}else{b.dnf=true}if(b.me)flash('Black flag. You are disqualified',true)}
const seen=(k,s)=>{const q=W.cz||(W.cz={});if(W.t-(q[k]??-99)<s)return true;q[k]=W.t;return false};
function inquiry(b,o,why,fn,pts=0){rc(`${b.code} · under investigation · ${why}`,'noted');(W.inv=W.inv||[]).push({t:W.t+6+Math.random()*5,b,o,why,fn,pts})}
// who ran into whom: contact is only punished when one driver is clearly to blame and it cost the other something
function collideRule(A,B,imp,x,z){if(!penOn()||imp<4.5||A.dnf||B.dnf||A.ps||B.ps)return;const loc=b=>{const c=b.c,dx=x-c.x,dz=z-c.z;return dx*Math.sin(c.h)+dz*Math.cos(c.h)};
  if(seen([A.key,B.key].sort().join(),9))return;const d=relS(A.c.s,B.c.s),[f,r]=d>0?[A,B]:[B,A],rj=[A,B].find(b=>b.ex&&b.ex.back&&W.t-b.ex.back<2.5);
  if(rj){const o=rj===A?B:A;return inquiry(rj,o,`rejoining unsafely in front of ${o.code}`,()=>imp>14?'dt':5,2)}
  const fault=Math.abs(d)>1.4&&loc(r)>1.3&&loc(f)<1.2&&r.c.v>8,first=W.t-W.goT<25;if(imp<8&&!fault)return;
  if(!fault){rc(`${A.code} and ${B.code} · incident noted, no investigation necessary`,'noted');return}
  const pos=running().indexOf(f);inquiry(r,f,`causing a collision with ${f.code}`,()=>{const lost=f.dnf||f.wing||f.need||running().indexOf(f)>pos+1;if(!lost&&imp<12)return 0;if(imp>26&&!first)return 'sg';if(imp>19&&f.dnf&&!first)return 'dt';return first?5:10},imp>26?3:imp>14?2:0)}
// passing under a caution: one car 10 s, two a drive-through, more a stop-and-go
function passPen(b,n,what){givePen(b,n>2?'sg':n>1?'dt':10,what,n>2?3:2)}
function stewards(dt,all){if(!W)return;
  if(penOn()&&W.inv)for(const q of W.inv.slice())if(all||W.t>=q.t){W.inv.splice(W.inv.indexOf(q),1);const k=q.fn();if(!k||q.b.dq)rc(`${q.b.code}${q.o?' and '+q.o.code:''} · no further action`);else givePen(q.b,k,q.why,q.pts)}
  if(all||!penOn())return;const S=running();
  for(const b of S){const c=b.c,out=Math.abs(c.off)>HW+1.05&&!(c.off>0&&T.pitM[c.idx])&&!b.ps,mine=b.me&&!window.__auto;
    // track limits: three strikes with a black and white flag on the third, then 5 seconds every time
    if(out&&!b.ex&&W.t>6&&c.v>12){const i=S.indexOf(b);b.ex={t:W.t,up:S[i-1]||null,hit:W.t-(b.hitT??-9)<2||W.t-(b.touch??-9)<2,v:c.v};
      // pushed wide by the car beside them
      for(const o of S){if(o===b||o.ps)continue;const ds=relS(o.c.s,c.s),gap=c.off-o.c.off,lv=o.c.vx*T.nx[c.idx]+o.c.vz*T.nz[c.idx];if(Math.abs(ds)<4.5&&Math.abs(gap)<3.4&&Math.sign(gap)===Math.sign(c.off)&&lv*Math.sign(c.off)>1.6){b.ex.hit=true;if(!seen('f'+o.key+b.key,20))inquiry(o,b,`forcing ${b.code} off the track`,()=>W.t-W.goT<40?5:10);break}}}
    else if(!out&&b.ex&&!b.ex.back&&Math.abs(c.off)<HW)b.ex.back=W.t;
    if(b.ex&&b.ex.back&&W.t-b.ex.back>1){const e=b.ex;b.ex=null;if(!e.hit){b.tl=(b.tl||0)+1;
      if(b.tl<3){if(b.me||b.eng||b===W.follow)rc(`${b.code} · track limits, strike ${b.tl}`,'noted');if(b.me)flash(`Track limits · strike ${b.tl} of 3`)}
      else if(b.tl===3){rc(`${b.code} · black and white flag, track limits`,'bw');if(b.me)flash('Black and white flag · next one is 5 seconds',true)}
      else givePen(b,5,'track limits');
      const o=e.up;if(o&&!o.dnf&&!o.ps&&!o.wantPit&&o.fin==null&&b.prog>o.prog+1&&W.t-(o.hitT??-9)>4&&Math.abs(o.c.off)<HW+1){b.give={o,t:W.t+12};rc(`${b.code} · left the track and gained an advantage on ${o.code}`,'noted');if(b.me)flash(`Give the place back to ${o.code} within 12 seconds`,true)}}}
    if(b.give){const g=b.give;if(g.o.dnf||g.o.ps||g.o.prog>b.prog){b.give=null;rc(`${b.code} · position returned`)}else if(W.t>g.t){b.give=null;givePen(b,10,'leaving the track and gaining a lasting advantage')}else if(!mine)b.yield=W.t+.5,b.yieldTo=g.o}
    // wrong way round
    const fw=c.vx*T.tx[c.idx]+c.vz*T.tz[c.idx];if(fw<-7&&c.surf<2){b.ww=(b.ww||0)+dt;if(b.ww>2.5){b.ww=-20;givePen(b,10,'potentially dangerous driving',3)}}else if(!(b.ww<0))b.ww=0;
    // black and orange flag: a loose part has to be fixed
    const loose=b.m.hang&&Object.keys(b.m.hang).length>0;if(loose&&!b.ps){b.lo=(b.lo||0)+dt;if(b.lo>5&&!b.bo){b.bo={n:0};rc(`${b.code} · black and orange flag, damaged car must pit`,'bo');if(b.me)flash('Black and orange flag · pit for repairs',true);else if(b.eng&&E)engSay('Black and orange flag for us. The loose part has to be fixed.',2)}}else{b.lo=0;if(b.bo&&!loose){b.bo=null;rc(`${b.code} · black and orange flag withdrawn`)}}
    if(mine)defence(b,S,dt)}
  W.blT=(W.blT||0)-dt;if(W.blT<=0){W.blT=.2;blueFlags(S)}}
// moving under braking and weaving, watched for the player's own car
function defence(b,S,dt){const c=b.c;let near=null;for(const o of S){if(o===b||o.ps||Math.abs(o.prog-b.prog)>T.L*.5)continue;const d=relS(c.s,o.c.s);if(d>5.5&&d<18&&o.c.v>c.v-4)near=o}
  const brk=c.aB>12&&c.v>30;if(brk){if(b.bk==null)b.bk=c.off;else if(near&&!b.bkD&&Math.abs(c.off-b.bk)>2.4&&Math.sign(c.off-b.bk)===Math.sign(near.c.off-b.bk)&&Math.abs(T.k[c.idx])<1/160){b.bkD=1;b.mub=(b.mub||0)+1;if(b.mub===1){rc(`${b.code} · black and white flag, moving under braking`,'bw');flash('Black and white flag · do not move under braking',true)}else givePen(b,5,'moving under braking',2)}}else{b.bk=null;b.bkD=0}
  if(!near||brk||Math.abs(T.k[c.idx])>1/250){b.wv=null;return}const q=b.wv||(b.wv={ref:c.off,dir:0,n:0});const m=c.off-q.ref;if(Math.abs(m)>2.6){const dir=Math.sign(m);if(q.dir&&dir!==q.dir&&++q.n>=2){b.wv=null;if(!seen('wv'+b.key,25))givePen(b,5,'more than one change of direction to defend',1);return}q.dir=dir;q.ref=c.off}else if(q.dir&&Math.sign(m)===q.dir)q.ref=c.off}
// blue flags: a car about to be lapped has to let the leader through
function blueFlags(S){const L=T.L,off=neutral();for(const b of S){let o=null,d0=1e9;if(!b.ps&&!off&&W.t-W.goT>30)for(const q of S){if(q===b||q.ps||q.prog-b.prog<L*.5)continue;const d=relS(b.c.s,q.c.s);if(d>0&&d<Math.max(28,q.c.v*1.25)&&d<d0){d0=d;o=q}}
  if(!o){if(b.blue){b.blue=null;b.blueT=0}continue}
  if(!b.blue||b.blue.o!==o){b.blue={o,t:W.t};b.blueT=0;if(!seen('bl'+b.key+o.key,40)){if(b.me)flash(`Blue flag · let ${o.code} through`,true);else if(b.eng&&E)engSay(`Blue flag. ${o.code} is about to lap us.`,2);if(b.me||b.eng||b===W.follow||o===S[0]){if(o===S[0])Comm.say('blue',{a:sur(o),b:sur(b)},1);rc(`${b.code} · blue flag, ${o.code} is lapping`,'blu')}}}
  if(d0<Math.max(16,o.c.v*.55)&&b.c.v>15){b.blueT+=.2;if(b.blueT>(b.me&&!window.__auto?9:14)){b.blueT=-12;b.bln=(b.bln||0)+1;givePen(b,b.bln>2?'dt':b.bln>1?10:5,'ignoring blue flags')}}}}
// laps count down for anything that has to be served; called when a car crosses the line
function penLine(b){if(neutral())return;const o=b.order;if(o&&W.laps-b.lapsDone>0&&++o.n>2&&!(o.late=o.late||W.laps-b.lapsDone<3))givePen(b,'dsq',`${PNAME[o.k]} not served in time`);if(b.bo&&++b.bo.n>3)givePen(b,'dsq','black and orange flag ignored',5)}
// both dry compounds: compulsory in races of eight laps or more, unless it was wet enough for grooved tires
const twoRule=()=>!W.Q&&penOn()&&W.laps>=8&&!!T.pit,needTwo=b=>twoRule()&&!b.usedWet&&(b.used?b.used.size:1)<2;
function logTire(b){(b.used=b.used||new Set());if(b.tire.slick)b.used.add(b.tire.id);else b.usedWet=true}

/* ---------------- main loop ---------------- */
let paused=false;const RUNST=['race','lights','wrace','wlights'];
function pauseGame(on){if(on===paused||on&&!RUNST.includes(state))return;paused=on;$('#paus').hidden=!on;if(on){for(const k in K)K[k]=false;for(const k in TK)TK[k]=false;Comm.stop();$('#pFps').textContent=`Running at ${Math.round(1000/fpsA)} fps`;$('#pSnd').textContent=Snd.on?'Sound on':'Sound off';$('#pGo').focus({preventScroll:true})}else last=performance.now();if(Snd.ctx)on?Snd.ctx.suspend():Snd.ctx.resume()}
const escKey=()=>paused?pauseGame(false):RUNST.includes(state)?pauseGame(true):state!=='menu'&&showMenu();
const restart=()=>{pauseGame(false);W?startWatch():startRace()};
$('#pGo').onclick=()=>pauseGame(false);$('#pRe').onclick=restart;$('#pMe').onclick=()=>{pauseGame(false);showMenu()};$('#pSnd').onclick=e=>{Snd.set(!Snd.on);e.target.textContent=Snd.on?'Sound on':'Sound off'};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame(true)});
let layT=0;const LAY={eh:0,mw:0,mh:0,eng:false};
function layout(){const m=$('#menu'),e=$('#engp');LAY.mw=m.offsetWidth;LAY.mh=m.offsetHeight;LAY.eng=!e.hidden;LAY.eh=LAY.eng?e.offsetHeight:0}
function resize(){const w=innerWidth,h=innerHeight,q=qRatio(QL);if(renderer.getPixelRatio()!==q)renderer.setPixelRatio(q);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();pMat.uniforms.scale.value=h*.6*renderer.getPixelRatio()/Math.min(devicePixelRatio||1,2);layT=0;if(W)W.twF=null}
addEventListener('resize',resize);
const v3=new THREE.Vector3(),camPos=new THREE.Vector3(),look=new THREE.Vector3();let acc=0,last=performance.now(),stepN=0;
function stepGame(){
  const inp=state==='race'?(window.__auto?aiInput(car,T,env):driveInput(car)):Object.assign(aiInput(car,T,env,22),{aero:false});
  const wasCp=run.cp;
  phys(car,inp,T,env,PDT);
  if(state==='race'){raceT+=PDT;lapTick(run,car,T,raceT,PDT);record(run,car,T);
    if(run.cp!==wasCp&&(run.cp===3||run.cp===6)){const i=run.cp/3-1;showSector(i,secTime(run.splits,0,i))}
    if(!run.invalid&&run.crossed&&Math.abs(car.off)>HW+1.6){run.invalid=true;flash('Track limits · lap invalidated',true)}
    if(car.hit>4){Snd.thud(car.hit);shake=Math.min(1,car.hit/15)}
    if(run.done)finish()}
  if(stepN++%2===0)emitFor(car);
}
function emitFor(car){EO=upAt(car,car.x,car.z);emitFor2(car);EO=0}
function emitFor2(car){const sh=Math.sin(car.h),ch=Math.cos(car.h),v=car.v;
    for(const s of[-1,1]){const x=car.x-sh*1.6+ch*-s*.82,z=car.z-ch*1.6-sh*-s*.82;
      if(env.wet>0&&v>8&&Math.random()<env.wet*clamp(v/50,0,1)*1.2)emit(x,.4,z,car.vx*.3+(Math.random()-.5)*3,1+Math.random()*1.5,car.vz*.3+(Math.random()-.5)*3,.7,.6+.7*env.wet,[.85,.88,.92]);
      if((car.slip>3||car.spin>.6&&v>2||car.lockT)&&env.wet<.3&&Math.random()<.6)emit(x,.3,z,(Math.random()-.5)*2,.6,(Math.random()-.5)*2,1.4,1,[.8,.8,.82]);
      skid(car,s,x,z,(car.lockT||car.slip>2.2||(car.spin>.75&&v>3&&v<30))&&car.surf<2&&env.wet<.4);
      if(car.surf>=2&&v>6&&Math.random()<.5)emit(x,.3,z,car.vx*.2,1.2,car.vz*.2,.9,1,car.surf===3?[.82,.72,.5]:[.45,.55,.3])}
    // titanium skid block sparks at top speed
    if(v>84&&car.surf<2&&env.wet<.4&&Math.sin(car.s*.021)>.55&&Math.random()<.5)emit(car.x-sh*2.3+(Math.random()-.5)*.5,.07,car.z-ch*2.3+(Math.random()-.5)*.5,car.vx*.45+(Math.random()-.5)*7,1+Math.random()*3.5,car.vz*.45+(Math.random()-.5)*7,.5,.05+Math.random()*.05,[1,.75,.35])}
let ALPHA=1;
function rs(c){if(c.px==null){c.rx=c.x;c.rz=c.z;c.rh=c.h;return}let dh=c.h-c.ph;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;c.rx=c.px+(c.x-c.px)*ALPHA;c.rz=c.pz+(c.z-c.pz)*ALPHA;c.rh=c.ph+dh*ALPHA}
function frame(now){
  requestAnimationFrame(frame);
  const raw=now-last,dt=Math.min(.1,raw/1000);last=now;padIn=pad();if(paused)return;if(state!=='menu')autoQ(raw);if((layT-=raw)<=0){layT=350;layout()}if(aeroTap>0)aeroTap-=dt;
  if(state==='race'||state==='done'){acc+=dt;let n=0;while(acc>=PDT&&n<14){stepGame();acc-=PDT;n++}if(n>=14)acc=0}
  else if(state==='lights'){lightsTick(dt);const p=playerInput();car.thr=p.thr;}
  else if(state==='wrace'||state==='wdone'){const sp=driving()?1:W.sp||1;acc+=dt*sp;let n=0;const t1=performance.now();while(acc>=PDT&&n<14*sp&&(sp===1||performance.now()-t1<24)){wStep();acc-=PDT;n++}if(acc>=PDT)acc=0;if(W&&W.ff&&state==='wrace'){const t0=performance.now();while(performance.now()-t0<14&&state==='wrace')wStep()}}
  else if(state==='wlights')lightsTick(dt);
  ALPHA=(state==='race'||state==='done'||state==='wrace'||state==='wdone')?clamp(acc/PDT,0,1):1;
  if(W&&state[0]==='w')wRender(dt);else render(dt);
}
function playerCam(c,dt,inst){const E=T.E,x=c.rx,z=c.rz,h=c.rh,sh=Math.sin(h),ch=Math.cos(h),y=E(x,z),sp=clamp(c.v/90,0,1);
  if(inst)camYaw=h;let d=h-camYaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;camYaw+=d*Math.min(1,dt*(camMode===2?3:5));
  const cs=Math.sin(camYaw),cc=Math.cos(camYaw);
  if(K.back){camera.position.set(x+sh*3.4,y+1.9,z+ch*3.4);look.set(x-sh*25,E(x-sh*25,z-ch*25)+.8,z-ch*25);camera.fov=62;playerCam.b=1}
  else if(camMode===3)tCam(c,x,z,h,sp);
  else if(camMode===1){camera.position.set(x+sh*.1,y+1.2,z+ch*.1);look.set(x+sh*20,E(x+sh*20,z+ch*20)+.9,z+ch*20);camera.fov=72+sp*8}
  else{const D=camMode===2?13:6.8,H=camMode===2?4.6:2.25;v3.set(x-cs*D,Math.max(y+H*.9,E(x-cs*D,z-cc*D)+H),z-cc*D);if(inst||playerCam.b)camera.position.copy(v3);else camera.position.lerp(v3,Math.min(1,dt*12));look.set(x+cs*5,E(x+cs*5,z+cc*5)+1,z+cc*5);camera.fov=60+sp*14;playerCam.b=0}
  if(shake>0){camera.position.x+=(Math.random()-.5)*shake*.4;camera.position.y+=(Math.random()-.5)*shake*.25;shake=Math.max(0,shake-dt*3)}
  tilt(c,h,camMode===1||camMode===3?1:0);camera.lookAt(look);camera.up.set(0,1,0)}
function render(dt){
  if(!T)return;
  rs(car);poseCar(carMdl,car,dt);
  for(const w of carMdl.wheels){w.sp.rotation.x+=clamp(car.vF/w.r,-16,16)*dt;if(w.f)w.st.rotation.y=-(car.sa||0)}
  carMdl.flap.rotation.x=lerp(carMdl.flap.rotation.x,car.aero?-.7:0,Math.min(1,dt*10));
  if(carMdl.rl)carMdl.rl.color.set(env.wet>0&&(performance.now()/250|0)%2?0xff2020:0x330000);
  // ghosts
  for(const [gm,rec] of [[ghostPB,pbRec],[ghostRef,refRec]]){const gh=rec&&ghostsOn&&(state==='race'||state==='done')?ghostAt(rec,state==='done'?Math.min(raceT,run.done):raceT):null;gm.g.visible=!!gh;if(gh){gm.c=gm.c||{idx:0};if(raceT<.2)gm.c.idx=T.N-2;gm.c.x=gh[0];gm.c.z=gh[1];locate(gm.c,T);gm.g.position.set(gh[0],T.E(gh[0],gh[1])+upAt(gm.c,gh[0],gh[1]),gh[1]);gm.g.rotation.y=gh[2]}}
  if(state==='done')raceT+=dt;
  // camera
  if(state==='menu'){orbit+=dt*.18;
    const od=9.5*clamp(1.3/camera.aspect,1,2.4);camPos.set(car.rx+Math.sin(orbit)*od,2.6,car.rz+Math.cos(orbit)*od);camera.position.copy(camPos);look.set(car.rx,.7,car.rz);camera.lookAt(look);camera.fov=50;
    const wide=innerWidth>760;camera.setViewOffset(innerWidth,innerHeight,wide?-LAY.mw/2:0,wide?0:innerHeight*.29,innerWidth,innerHeight)}
  else{camera.clearViewOffset();
    EO=upAt(car,car.rx,car.rz);playerCam(car,dt,state==='lights');EO=0}
  camera.updateProjectionMatrix();haloHUD(state!=='menu'&&camMode===3&&!K.back?car:null,dt);
  sky.position.copy(camera.position);stars.position.copy(camera.position);sunSp.position.copy(camera.position).addScaledVector(SUNDIR,3000);
  sunAt(car.rx,car.rz);
  updParts(dt);
  if(rainLines.visible)updRain(dt,camera.position.x,camera.position.y,camera.position.z,car.vx,car.vz);
  if(state!=='menu'){updHUD(dt);const [,rpm]=gearRpm(car.v);Snd.update(state==='lights'?(car.thr?11000:5000):4000+rpm*8000,car.thr||0,car.slip,car.v,env.wet,true)}
  else Snd.update(4000,0,0,0,0,false);
  cullFar();renderer.render(scene,camera);
}

/* ---------------- boot ---------------- */
function start(data){
  setTimeout(()=>{
    const s=(data&&data.sel)||DB.opt.sel;
    if(s&&CIRCUITS.some(c=>c.id===s.circuit)&&WEATHER[s.weather]&&TBY[s.tire])sel=Object.assign(sel,s);
    if(!DB.opt.v7){DB.opt.v7=1;sel.mode='race'}if(!CIRCUITS.some(c=>c.id===sel.circuit))sel.circuit='monza';if(sel.mode==='race'&&sel.circuit===CIRCUITS[0].id)sel.circuit='monza';
    if(sel.mode==='daily'){sel.circuit=CIRCUITS[0].id;sel.weather=CIRCUITS[0].weather;sel.tod=CIRCUITS[0].tod}champSel();
    resize();loadSelection(true);
    findHz(()=>{$('#load').hidden=true;$('#menu').hidden=false;fpsA=refMs;last=performance.now();requestAnimationFrame(frame)});
  },30);
}
window.claude?.hot?.snapshot?.(()=>({sel}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
window.__apex={visible,get EO(){return EO},THREE,hz:()=>[refMs,fpsA,QL],autoQ,applyGfx,setRef(v){refMs=v},Comm,Snd,Info,castVoices,accent,get cards(){return {iBattle,iTyre,iPlan,iUnder,iPace,iMove,iCrew,iTrap,iWet,iCar,iStop,running}},wRender,LINES,EXP,sysSet,engSet,fuelSt,DFN,qAct,DB,circOf:circ,launch(m,c,w,l,n){sel.mode=m;sel.champ=false;sel.circuit=c;sel.weather=w;if(l)sel.laps=l;if(n)sel.bots=n;loadSelection();startWatch()},get LK(){return LK},makeCar,LIVERIES,givePen,blueFlags,stewards2:()=>W.inv,showMenu,setQ,get QL(){return QL},pauseGame,get paused(){return paused},CH:()=>CHUNKS.length,scene,engTalk,TALK,updData,updEng,raceCtl,setFlag,spawnSC,flagUI,regrid,dmgSmoke,plan,rainAt,WX,rejoin,engAnswer,get E(){return E},sideRoom,hurt,stewards,camera,DEBn:()=>DEB.length,render3:()=>renderer.render(scene,camera),hold(k,v){K[k]=v},driveInput,checkTrack,groundAt,GPX:()=>world,get T(){return T},sel,renderer,get W(){return W},wStep,director,showClass,phys,newCar,aiInput,CIRCUITS,simLap,TBY,WEATHER,prepCircuit,getRef,get state(){return state},get car(){return car},get run(){return run},get raceT(){return raceT}};
}
