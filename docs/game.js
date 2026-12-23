'use strict';
const $=id=>document.getElementById(id), N=30, TS=64;
const canvas=$('c'), gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){$('tag').textContent='Este navegador não oferece WebGL 2. Ative a aceleração gráfica ou use uma versão recente do Chrome ou do Firefox.';$('play').hidden=$('new').hidden=true;throw Error('sem WebGL2');}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ---------- Texturas: todas desenhadas aqui ---------- */
const tiles=[],T={};
function tile(name,base,draw,flat){
  const c=document.createElement('canvas');c.width=c.height=TS;
  const g=c.getContext('2d',{willReadFrequently:true}),r=rng(tiles.length*977+5);
  if(base){g.fillStyle=base;g.fillRect(0,0,TS,TS)}
  g.lineCap=g.lineJoin='round';draw&&draw(g,r);
  if(!flat){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,0,TS,3);g.fillRect(0,3,3,TS-3);
    g.fillStyle='rgba(42,20,60,.2)';g.fillRect(0,TS-3,TS,3);g.fillRect(TS-3,0,3,TS-3)}
  T[name]=tiles.length;tiles.push(c);
}
const line=(g,col,w,...p)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const blob=(g,col,x,y,a,b=a,rot=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,rot,0,7);g.fill()};
const soil=(g,r)=>{for(let i=0;i<9;i++)blob(g,i%2?'#9c5240':'#cb7f5f',6+r()*52,8+r()*50,3+r()*3,2+r()*2,r()*3)};
const rock=g=>{line(g,'#a6a0c0',3,8,20,24,12,38,22,56,14);line(g,'#756f92',3,10,46,26,38,40,50,55,42);line(g,'#756f92',3,24,12,26,38)};
tile('grass','#5cc79c',(g,r)=>{for(let i=0;i<10;i++){const x=8+r()*46,y=12+r()*44;line(g,i%2?'#86e0b9':'#43a983',3,x-4,y-4,x,y,x+4,y-4)}});
tile('grassSide','#b5654a',(g,r)=>{soil(g,r);g.fillStyle='#5cc79c';g.fillRect(0,0,64,14);for(let i=0;i<4;i++)blob(g,'#5cc79c',8+i*16,14,8,i%2?11:6)});
tile('dirt','#b5654a',soil);
tile('stone','#8d87a9',rock);
tile('sand','#f0d79a',g=>{for(let y=14;y<60;y+=17)line(g,'#d9b973',3,6,y,18,y-5,32,y,46,y+5,58,y)});
tile('log','#74475f',(g,r)=>{for(let x=9;x<62;x+=11){const k=r()*8-4;line(g,x%2?'#5b3449':'#935f78',4,x,2,x+k,24,x-k,44,x,62)}});
tile('logTop','#e0ab7d',g=>{for(const[a,c]of[[29,'#74475f'],[20,'#bd8259'],[11,'#bd8259'],[3,'#74475f']]){g.strokeStyle=c;g.lineWidth=a>25?6:3;g.beginPath();g.arc(32,32,a,0,7);g.stroke()}});
tile('leaves','#ef7a62',(g,r)=>{for(let i=0;i<16;i++)blob(g,['#ff9d7c','#d65a50','#ffb77f'][i%3],4+r()*56,4+r()*56,7,3.5,r()*6)});
tile('planks','#dc9c5c',(g,r)=>{for(let i=0;i<4;i++){const y=i*16;line(g,'#a86a3b',3,0,y+15,64,y+15);line(g,'#c98747',2,6+r()*10,y+7,30+r()*26,y+7);const x=i%2?18:46;line(g,'#a86a3b',3,x,y,x,y+15)}});
tile('brick','#f2c9a8',g=>{g.fillStyle='#c94f48';for(let y=0;y<4;y++)for(let x=-1;x<3;x++){g.beginPath();g.roundRect(x*32+(y%2)*16+2,y*16+2,28,12,3);g.fill()}});
tile('glass','',g=>{g.fillStyle='rgba(190,240,245,.16)';g.fillRect(0,0,64,64);g.strokeStyle='rgba(235,255,255,.95)';g.lineWidth=7;g.strokeRect(2,2,60,60);line(g,'rgba(255,255,255,.55)',5,16,34,34,16);line(g,'rgba(255,255,255,.4)',4,20,46,46,20)},1);
tile('plaster','#f6ecd9',g=>{line(g,'#e6d6ba',3,10,18,34,16);line(g,'#e6d6ba',3,30,36,54,34);line(g,'#e6d6ba',3,12,52,28,50)});
tile('roof','#35607f',g=>{for(let y=4;y>=0;y--)for(let x=-1;x<5;x++){g.beginPath();g.arc(x*16+(y%2)*8+8,y*16-6,9.5,0,7);g.fillStyle=(x+y)%2?'#4d82a6':'#437497';g.fill();g.strokeStyle='#28506d';g.lineWidth=2;g.stroke()}});
tile('lamp','#ffd670',g=>{blob(g,'#fff4c4',32,32,17);g.strokeStyle='#8a4b3c';g.lineWidth=7;g.strokeRect(4,4,56,56);line(g,'#8a4b3c',4,32,4,32,14);line(g,'#8a4b3c',4,32,50,32,60)});
tile('crystal','#8d87a9',g=>{rock(g);for(const[x,y,s]of[[20,24,11],[44,36,13],[22,50,7]]){g.fillStyle='#4fe0e6';g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s*.7,y);g.lineTo(x,y+s);g.lineTo(x-s*.7,y);g.fill();line(g,'#d5ffff',2,x,y-s+3,x-s*.35,y)}});
tile('core','#3a2a4d',g=>{for(let i=-64;i<64;i+=16)line(g,'#52406a',5,i,64,i+64,0)});
const moldura=g=>{g.strokeStyle='#23565c';g.lineWidth=11;g.strokeRect(5.5,-20,53,104);line(g,'#3f8f8f',2,12,0,12,64);line(g,'#1b454b',2,52,0,52,64)};
tile('doorLow','#2f7a7d',g=>{moldura(g);g.fillStyle='#23565c';g.fillRect(0,53,64,11);line(g,'#6cc0b4',4,18,20,32,34,46,20);line(g,'#6cc0b4',4,18,32,32,46,46,32);blob(g,'#ffd670',47,7,4.5)},1);
tile('doorTop','#2f7a7d',g=>{moldura(g);g.fillStyle='#23565c';g.fillRect(0,0,64,11);blob(g,'#23565c',32,33,17);blob(g,'#ffe3b0',32,33,12.5);line(g,'#fff6df',3,26,35,35,26);blob(g,'#ffd670',47,60,4.5)},1);
const forno=g=>{for(const[x,y,w,h,c]of[[3,3,26,15,'#75698f'],[33,3,28,15,'#695d82'],[3,22,16,17,'#695d82'],[45,22,16,17,'#75698f'],[3,43,16,18,'#75698f'],[45,43,16,18,'#695d82']]){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,5);g.fill()}};
const boca=(g,on)=>{forno(g);g.fillStyle='#d98a4e';g.beginPath();g.arc(32,40,20,Math.PI,0);g.lineTo(52,61);g.lineTo(12,61);g.fill();g.fillStyle=on?'#7a2b22':'#2a1c38';g.beginPath();g.arc(32,41,14,Math.PI,0);g.lineTo(46,61);g.lineTo(18,61);g.fill();
  if(on)for(const[x,h,c]of[[25,20,'#f0705a'],[38,22,'#f0705a'],[32,27,'#ff9f45'],[32,15,'#ffe58a']]){g.fillStyle=c;g.beginPath();g.moveTo(x-7,61);g.quadraticCurveTo(x-6,61-h*.6,x,61-h);g.quadraticCurveTo(x+6,61-h*.6,x+7,61);g.fill()}
  else{line(g,'#74475f',5,22,58,42,54);line(g,'#935f78',5,22,54,42,58)}};
tile('kiln','#4d4363',g=>{forno(g);g.fillStyle='#75698f';g.beginPath();g.roundRect(23,22,18,39,5);g.fill()});
tile('kilnTop','#4d4363',g=>{forno(g);blob(g,'#d98a4e',32,32,17);blob(g,'#2a1c38',32,32,11)});
tile('kilnOff','#4d4363',g=>boca(g,false));tile('kilnOn','#4d4363',g=>boca(g,true));
const tampa=g=>{line(g,'#a8557a',3,0,20,64,20);line(g,'#6d2f50',3,0,44,64,44);g.fillStyle='#f2c879';g.fillRect(11,0,6,64);g.fillRect(47,0,6,64)};
tile('chest','#8e4368',g=>tampa(g));
tile('chestFront','#8e4368',g=>{tampa(g);g.fillStyle='#f2c879';g.beginPath();g.moveTo(32,13);g.lineTo(43,26);g.lineTo(32,39);g.lineTo(21,26);g.fill();blob(g,'#4a1f38',32,26,4)});
tile('chestIn','#3a1a2e',g=>{g.strokeStyle='#8e4368';g.lineWidth=12;g.strokeRect(6,6,52,52)},1);
tile('blanket','#f2b544',g=>{for(const y of[10,32,54])line(g,y===32?'#fff3e0':'#e2683f',5,0,y+5,11,y-5,21,y+5,32,y-5,43,y+5,53,y-5,64,y+5)},1);
tile('sheet','#fdf3e2',g=>{for(let x=8;x<64;x+=16)line(g,'#a9dcc6',3,x,0,x,64)},1);
tile('picket','#ecd6b4',g=>{line(g,'#cdae83',2,27,0,29,30,27,64);line(g,'#cdae83',2,37,0,35,34,37,64);line(g,'#cdae83',2,0,26,64,24);line(g,'#cdae83',2,0,42,64,44)},1);
tile('cloud','#fff6ea',null,1);

const B=[null,
 {n:'Relva',t:['grass','grassSide','dirt'],h:.35,c:[.36,.78,.61]},{n:'Terra',t:'dirt',h:.35,c:[.71,.4,.29]},
 {n:'Pedra',t:'stone',h:.9,c:[.55,.53,.66]},{n:'Areia',t:'sand',h:.3,c:[.94,.84,.6]},
 {n:'Tronco',t:['logTop','log','logTop'],h:.7,c:[.55,.34,.45]},{n:'Folhas',t:'leaves',h:.15,c:[.94,.48,.38]},
 {n:'Tábuas',t:'planks',h:.6,c:[.86,.61,.36]},{n:'Tijolos',t:'brick',h:.9,c:[.79,.31,.28]},
 {n:'Vidro',t:'glass',h:.2,c:[.8,.96,.97]},{n:'Reboco',t:'plaster',h:.6,c:[.96,.92,.85]},
 {n:'Telhas',t:'roof',h:.7,c:[.27,.46,.6]},{n:'Lanterna',t:'lamp',h:.3,c:[1,.84,.44]},
 {n:'Cristal',t:'crystal',h:1.2,c:[.31,.88,.9]},{n:'Núcleo',t:'core',h:Infinity,c:[.3,.2,.4]}];
// Peças que não ocupam o cubo todo. Direções na ordem de D: +X, -X, +Z, -Z.
const STAIR=15,DOOR=19,FULL=[[0,0,0,1,1,1]],DT=.18,OPEN=[2,3,1,0],HINGE=[[1,1],[0,0],[0,1],[1,0]];
const half=(d,t)=>[[1-t,0,0,1,1,1],[0,0,0,t,1,1],[0,0,1-t,1,1,1],[0,0,0,1,1,t]][d];
for(let d=0;d<4;d++){const hi=half(d,.5);hi[1]=.5;B[STAIR+d]={n:'Escada',t:'planks',h:.6,c:[.86,.61,.36],base:STAIR,box:[[0,0,0,1,.5,1],hi]}}
for(let k=0;k<16;k++){const d=k&3,open=!!(k&4),up=!!(k&8);B[DOOR+k]={n:'Porta',t:up?'doorTop':'doorLow',h:.5,c:[.2,.5,.5],base:DOOR,door:true,open,up,hinge:HINGE[d],box:[half(open?OPEN[d]:d,DT)]}}
// turn: caixa desenhada com o comprimento apontando para a direção d. O 7º valor troca as texturas [topo, lado, base].
const turn=(d,[a,y,w,A,Y,Q,t])=>[[a,y,w,A,Y,Q,t],[1-A,y,w,1-a,Y,Q,t],[w,y,a,Q,Y,A,t],[w,y,1-A,Q,Y,1-a,t]][d],skin=n=>[T[n],T[n],T[n]];
const FURN=35,CHEST=43,BED=51,FENCE=59,POST=[.38,0,.38,.62,1,.62];
for(let k=0;k<8;k++){const d=k&3,on=!!(k&4);
  B[FURN+k]={n:'Fornalha',t:['kilnTop','kiln','kiln'],h:.9,c:[.44,.39,.54],base:FURN,front:d,fl:T[on?'kilnOn':'kilnOff'],glow:on?13:0,swap:FURN+(k^4)};
  B[CHEST+k]={n:'Baú',t:'chest',h:.6,c:[.56,.26,.41],base:CHEST,front:d,fl:T.chestFront,swap:CHEST+(k^4),
    box:on?[[.06,0,.06,.94,.6,.94,[T.chestIn]],turn(d^1,[.72,.6,.06,.94,1,.94,skin('chest')])]:[[.06,0,.06,.94,.6,.94],[.06,.6,.06,.94,.86,.94]]};
  B[BED+k]={n:'Cama',t:'planks',h:.4,c:[.95,.71,.27],base:BED,mate:D4(on?d^1:d),
    box:(on?[[0,0,0,1,.22,1],[0,.22,.03,.3,.5,.97,skin('blanket')],[.3,.22,.03,.92,.5,.97,skin('sheet')],[.5,.5,.18,.86,.62,.82,skin('sheet')],[.92,.22,0,1,.9,1]]:[[0,0,0,1,.22,1],[0,.22,.03,1,.5,.97,skin('blanket')]]).map(q=>turn(d,q))}}
function D4(d){return[[1,0],[-1,0],[0,1],[0,-1]][d]}
B[FENCE]={n:'Cerca',t:'picket',h:.5,c:[.92,.84,.7],base:FENCE,box:[POST]};
function fence(x,y,z,tall){ // liga nas cercas e nos blocos inteiros ao lado; tall: altura que barra o pulo
  const o=[tall?[.38,0,.38,.62,1.5,.62]:POST];
  for(let d=0;d<4;d++){const[a,c]=D4(d),n=get(x+a,y,z+c);if(n!==FENCE&&!opaque(n))continue;
    if(tall)o.push(turn(d,[.62,0,.42,1,1.5,.58]));else o.push(turn(d,[.62,.3,.44,1,.44,.56]),turn(d,[.62,.68,.44,1,.82,.56]))}
  return o}
const GLASS=9,LEAF=6,LAMP=12,CORE=14;
for(const b of B)if(b){const t=Array.isArray(b.t)?b.t:[b.t,b.t,b.t];b.l=t.map(x=>T[x])}
const OPQ=B.map((b,i)=>!!b&&!b.box&&i!==GLASS),STP=B.map(b=>!!b&&(b.base===STAIR||!!b.door&&!b.open)),GLOW=B.map((b,i)=>i===LAMP?15:b&&b.glow||0);
const opaque=id=>OPQ[id],stops=id=>STP[id]; // stops: recebe luz, mas não deixa passar

/* ---------- Mundo ---------- */
const W=new Uint8Array(N*N*N),sky=new Uint8Array(N*N*N),lamp=new Uint8Array(N*N*N);
const I=(x,y,z)=>x+N*(z+N*y), inW=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N;
const get=(x,y,z)=>inW(x,y,z)?W[I(x,y,z)]:0;
const boxes=(x,y,z)=>{if(x<0||z<0||x>=N||z>=N||y<0)return FULL;const id=get(x,y,z);return id===FENCE?fence(x,y,z):id?B[id].box||FULL:null};
const solids=(x,y,z)=>get(x,y,z)===FENCE?fence(x,y,z,true):boxes(x,y,z);
function generate(seed){
  const r=rng(seed),grid=n=>Array.from({length:n*n},r),g1=grid(6),g2=grid(12);W.fill(0);
  const nz=(g,n,x,z)=>{x*=(n-1)/N;z*=(n-1)/N;const a=x|0,b=z|0,s=t=>t*t*(3-2*t),u=s(x-a),v=s(z-b),q=(i,j)=>g[i+j*n];
    return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v};
  const H=[];
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    let h=7.5+nz(g1,6,x,z)*7+nz(g2,12,x,z)*2;
    const d=Math.hypot(x-15,z-15),k=Math.max(0,Math.min(1,(d-4)/5));   // clareira plana no centro
    h=Math.round(11*(1-k)+h*k);H[x+z*N]=h;
    for(let y=0;y<=h;y++)W[I(x,y,z)]=y===0?CORE:y<h-2?(r()<.03?13:3):h<=9?4:y===h?1:2;
  }
  const trees=[];
  for(let k=0;k<500&&trees.length<8;k++){
    const x=3+(r()*24|0),z=3+(r()*24|0),h=H[x+z*N];
    if(h<=9||Math.hypot(x-15,z-15)<6||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5))continue;
    trees.push([x,z]);const th=4+(r()*2|0),top=h+th;W[I(x,h,z)]=2;
    for(let dy=-1;dy<=2;dy++){const R=[2,2.3,1.5,0][dy+1];
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.hypot(a,b)<=R&&!get(x+a,top+dy,z+b))W[I(x+a,top+dy,z+b)]=LEAF}
    for(let y=1;y<=th;y++)W[I(x,h+y,z)]=5;
  }
}
const D=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
function flood(L,q){
  for(let i=0;i<q.length;i++){const c=q[i],l=L[c],x=c%N,z=(c/N|0)%N,y=c/(N*N)|0;if(l<2||stops(W[c]))continue;
    for(const[a,b,d]of D){const X=x+a,Y=y+b,Z=z+d;if(!inW(X,Y,Z))continue;const n=I(X,Y,Z),id=W[n];
      if(opaque(id)&&id!==LEAF)continue;const v=l-(id===LEAF?3:1);if(v>L[n]){L[n]=v;q.push(n)}}}
}
function relight(){
  sky.fill(0);lamp.fill(0);const q=[],p=[];
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){let l=15;for(let y=N-1;y>=0&&l>0;y--){const c=I(x,y,z),id=W[c];if(id===LEAF)l-=3;else if(opaque(id))break;if(l>0){sky[c]=l;q.push(c)}if(stops(id))break}}
  for(let c=0;c<W.length;c++)if(GLOW[W[c]]){lamp[c]=GLOW[W[c]];p.push(c)}
  flood(sky,q);flood(lamp,p);
}

/* ---------- Malha ---------- */
const F=[ // cantos em ordem anti-horária vistos de fora
 [[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],
 [[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],
 [[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]];
const SH=[.86,.7,.8,.64,1,.5],UV=[[0,1],[1,1],[1,0],[0,0]];
const layerOf=(b,f,q)=>{const k=f===4?0:f===5?2:1,t=q&&q[6]?q[6][k]:-1;return t>=0?t:f===b.front?b.fl:b.l[k]};
function quad(out,v,flip){for(const i of flip?[1,2,3,1,3,0]:[0,1,2,0,2,3])out.push(...v[i])}
const TUV=[(x,y,z)=>[1-z,1-y],(x,y,z)=>[z,1-y],(x,y,z)=>[x,1-y],(x,y,z)=>[1-x,1-y],(x,y,z)=>[x,z],(x,y,z)=>[x,1-z]];
function shape(out,id,pos,light,bx=B[id].box){ // desenha as peças que não são cubos inteiros; light(face, encostada na borda) devolve [céu, lanterna] ou null
  const b=B[id];
  for(const q of bx)for(let f=0;f<6;f++){
    const ax=f<2?0:f<4?2:1,l=light(f,f%2?q[ax]===0:q[ax+3]===1);if(!l)continue;
    const flip=b.door&&TUV[f](b.hinge[0],0,b.hinge[1])[0]===1&&f<4;
    quad(out,F[f].map(c=>{const x=c[0]?q[3]:q[0],y=c[1]?q[4]:q[1],z=c[2]?q[5]:q[2],t=TUV[f](x,y,z);return[...pos(x,y,z),flip?1-t[0]:t[0],t[1],layerOf(b,f,q),SH[f],l[0],l[1]]}));
  }
}
function buildWorld(){
  relight();const op=[],tr=[];
  for(let y=0;y<N;y++)for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    const id=W[I(x,y,z)];if(!id)continue;const b=B[id],out=id===GLASS?tr:op;
    if(b.box){shape(op,id,(a,c,e)=>[x+a,y+c,z+e],(f,edge)=>{
      const p=edge?[x+D[f][0],y+D[f][1],z+D[f][2]]:[x,y,z];if(edge&&opaque(get(...p)))return null;
      return inW(...p)?[sky[I(...p)]/15,lamp[I(...p)]/15]:[1,0]},boxes(x,y,z));continue}
    for(let f=0;f<6;f++){
      const n=D[f],px=x+n[0],py=y+n[1],pz=z+n[2],nb=get(px,py,pz);
      if(opaque(nb)||(nb===GLASS&&id===GLASS))continue;
      const ax=n[0]?0:n[1]?1:2,u=(ax+1)%3,w=(ax+2)%3,ao=[],vs=[];
      for(let k=0;k<4;k++){
        const c=F[f][k],a=[px,py,pz],e=[px,py,pz],g=[px,py,pz],du=c[u]*2-1,dw=c[w]*2-1;
        a[u]+=du;e[w]+=dw;g[u]+=du;g[w]+=dw;
        let s=0,l=0,m=0;const o=[];
        for(const p of[[px,py,pz],a,e,g]){const isO=opaque(get(...p));o.push(isO);if(!isO){const i=inW(...p);s+=i?sky[I(...p)]:15;l+=i?lamp[I(...p)]:0;m++}}
        const A=o[1]&&o[2]?0:3-o[1]-o[2]-o[3];ao.push(A);
        const glow=id===LAMP||(b.glow&&f===b.front);
        vs.push([x+c[0],y+c[1],z+c[2],UV[k][0],UV[k][1],layerOf(b,f),glow?1:SH[f]*(.52+.16*A),s/m/15,glow?1:l/m/15]);
      }
      quad(out,vs,ao[0]+ao[2]<ao[1]+ao[3]);
    }
  }
  worldM.n=op.length/9;worldM.nt=tr.length/9;upload(worldM,op.concat(tr));
}
function box(out,x,y,z,s,layers,sy=s){for(let f=0;f<6;f++)quad(out,F[f].map((c,k)=>[x+c[0]*s,y+c[1]*sy,z+c[2]*s,UV[k][0],UV[k][1],layers(f),SH[f],1,0]))}

/* ---------- WebGL ---------- */
function prog(v,f,names){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={p};for(const n of names)u[n]=gl.getUniformLocation(p,n);return u}
const PW=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 t;layout(location=2)in vec3 l;uniform mat4 m;out vec3 T,L;void main(){T=t;L=l;gl_Position=m*vec4(p,1.);}`,
`precision mediump sampler2DArray;in vec3 T,L;uniform sampler2DArray s;uniform vec2 amb;out vec4 o;
void main(){vec4 c=texture(s,T);float k=clamp(L.y,0.,1.)*amb.x,b=max(clamp(L.z,0.,1.),amb.y);
vec3 li=mix(vec3(.13,.11,.2),vec3(1.04,1.,.95),pow(k,1.5))+vec3(1.,.72,.4)*pow(b,1.7);o=vec4(c.rgb*min(li,vec3(1.12))*L.x,c.a);}`,['m','s','amb']);
const PF=prog(`layout(location=0)in vec3 p;layout(location=1)in vec4 c;layout(location=2)in float z;uniform mat4 m;uniform float h;out vec4 C;void main(){C=c;gl_Position=m*vec4(p,1.);gl_PointSize=z*h/gl_Position.w;}`,`in vec4 C;out vec4 o;void main(){o=C;}`,['m','h']);
const PS=prog(`out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,.9999,1.);}`,
`in vec2 q;uniform vec3 r,u,f;out vec4 o;void main(){vec3 d=normalize(f+q.x*r+q.y*u);float h=d.y;
vec3 c=mix(vec3(1.,.82,.66),vec3(.42,.71,.82),smoothstep(-.05,.45,h));c=mix(c,vec3(.25,.45,.68),smoothstep(.4,1.,h));c=mix(c,vec3(.62,.44,.62),smoothstep(0.,-.8,h));
float s=dot(d,normalize(vec3(.75,.42,.35)));c+=vec3(1.,.75,.45)*(.28*pow(max(s,0.),24.));c=mix(c,vec3(1.,.96,.84),smoothstep(.9972,.9978,s));o=vec4(c,1.);}`,['r','u','f']);
function mesh(attrs,stride){const m={vao:gl.createVertexArray(),b:gl.createBuffer(),n:0};gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);let o=0;attrs.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,stride*4,o*4);o+=s});return m}
function upload(m,a){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW)}
const worldM=mesh([3,3,3],9),cloudM=mesh([3,3,3],9),handM=mesh([3,3,3],9),flatM=mesh([3,4,1],8),emptyVAO=gl.createVertexArray();
{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,7,gl.RGBA8,TS,TS,tiles.length);
 tiles.forEach((c,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,TS,TS,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(c.getContext('2d').getImageData(0,0,TS,TS).data.buffer)));
 gl.generateMipmap(gl.TEXTURE_2D_ARRAY);const P=(a,b)=>gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);
 P(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);P(gl.TEXTURE_MAG_FILTER,gl.LINEAR);P(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);P(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)P(e.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
{const r=rng(42),o=[]; // nuvens: sempre dentro dos 30 × 30 × 30
 for(const[x,z,a,b]of[[6,7,4.6,3],[22,5,3.4,2.6],[14,15,3,2.4],[24,21,4,3.2],[7,24,4.4,2.8]]){const y=25.4+r()*1.4;
  for(let i=-3;i<3;i++)for(let k=-2;k<2;k++){const e=Math.hypot((i*2+1)/a,(k*2+1)/b),X=x+i*2,Z=z+k*2;if(X<.5||Z<.5||X>27.5||Z>27.5)continue;
    if(e<1.05)box(o,X,y,Z,2,()=>T.cloud,1.3);if(e<.6)box(o,X+.3,y+1.3,Z,2,()=>T.cloud,1)}}
 for(let i=6;i<o.length;i+=9)o[i]=.72+.28*o[i];upload(cloudM,o);cloudM.n=o.length/9}

const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const persp=(fov,asp,n,f,sh=0)=>{const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,-sh,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};

/* ---------- Configurações ---------- */
const cfg=Object.assign({res:'native',cap:0,showfps:true,fov:75,sens:100,vol:60,music:true,mvol:50,full:false},store.get('blocks.cfg'));
function resize(){
  const w=innerWidth,h=innerHeight,nat=Math.round(h*devicePixelRatio),H=cfg.res==='native'?nat:+cfg.res;
  canvas.height=Math.max(1,H);canvas.width=Math.max(1,Math.round(H*w/h));
  const s=$('res');s.innerHTML='';
  for(const v of['native','360','480','720','1080','1440']){const q=v==='native'?nat:+v,o=new Option(`${Math.round(q*w/h)} × ${q}${v==='native'?' (nativa)':''}`,v);s.add(o)}
  s.value=cfg.res;
}
function syncCfg(){$('cap').value=cfg.cap;$('showfps').checked=cfg.showfps;$('full').checked=!!document.fullscreenElement;
  for(const k of['fov','sens','vol','mvol']){$(k).value=cfg[k];$(k+'O').textContent=cfg[k]+(k==='fov'?'°':'%')}
  $('music').checked=cfg.music;$('fps').hidden=!cfg.showfps;setMusic();store.set('blocks.cfg',cfg)}
$('res').onchange=e=>{cfg.res=e.target.value;resize();syncCfg()};
$('cap').onchange=e=>{cfg.cap=+e.target.value;syncCfg()};
$('music').onchange=e=>{cfg.music=e.target.checked;syncCfg()};
$('showfps').onchange=e=>{cfg.showfps=e.target.checked;syncCfg()};
for(const k of['fov','sens','vol','mvol'])$(k).oninput=e=>{cfg[k]=+e.target.value;syncCfg()};
async function setFull(on){try{if(on&&!document.fullscreenElement){await document.documentElement.requestFullscreen();navigator.keyboard?.lock?.(['Escape']).catch(()=>{})}else if(!on&&document.fullscreenElement)await document.exitFullscreen()}catch{}cfg.full=!!document.fullscreenElement;syncCfg()}
$('full').onchange=e=>setFull(e.target.checked);
document.addEventListener('fullscreenchange',()=>{cfg.full=!!document.fullscreenElement;syncCfg();resize()});
addEventListener('resize',resize);

/* ---------- Som ---------- */
let ac;
function snd(freq,dur,vol){if(!cfg.vol)return;try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();
  const n=ac.sampleRate*dur|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq*(.9+Math.random()*.2);f.Q.value=1.2;g.gain.value=vol*cfg.vol/60;s.connect(f).connect(g).connect(ac.destination);s.start()}catch{}}
const pitch=id=>[3,8,13,14].includes(id)||(id>=FURN&&id<CHEST)?1500:id===GLASS?3200:id>=STAIR||[5,7].includes(id)?650:380;

/* ---------- Música: composição própria, tocada nota a nota pelo navegador ---------- */
const BEAT=60/70,CHORDS=[[38,45,54,57,64],[35,47,54,57,62],[43,50,54,59,62],[45,52,57,59,64],[42,49,57,61,64],[43,50,57,59,66],[40,52,55,59,66],[45,52,55,62,64]];
const TUNES=[ // por compasso: [tempo, nota, ...]
 [[0,78,1.5,76,2,74],[1,81,2.5,78],[0,83,1.5,81,3,78],[.5,76],[0,81,1.5,78,2.5,76],[0,74,2,78],[0,79,1,78,2.5,74],[0,76,2,69]],
 [[0,69,1,74,2,78,3,81],[1,83],[0,86,1.5,83,2.5,81],[1,81,2.5,76],[0,73,1,76,2,81],[.5,83,2.5,78],[0,79,1.5,76,3,74],[0,74,2,76]],null]; // null: só acordes, para respirar
let bus=null,nextBar=0,barN=0;
function note(m,t,len,vol,pad){
  const f=440*2**((m-69)/12),g=ac.createGain();g.connect(bus.dry);if(!pad)g.connect(bus.echo);
  if(pad){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+len*.35);g.gain.linearRampToValueAtTime(0,t+len)}
  else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+len)}
  for(const[k,a,type]of pad?[[1,1,'triangle'],[1.003,.6,'sine']]:[[1,1,'sine'],[3.01,.13,'sine']]){const o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.value=f*k;q.gain.value=a;o.connect(q).connect(g);o.start(t);o.stop(t+len+.05)}
}
function playMusic(){ // agenda os próximos compassos
  if(!bus||!cfg.music||ac.state!=='running')return;const now=ac.currentTime;if(nextBar<now)nextBar=now+.15;
  while(nextBar<now+2){
    const c=CHORDS[barN%8],tune=TUNES[[0,1,2,0,2,1][(barN>>3)%6]],t=nextBar,R=Math.random;
    c.forEach((m,i)=>note(m,t,BEAT*5.2,i?.028:.06,true));
    for(let i=0;i<8;i++)if(R()<(tune?.32:.6))note(c[1+(i*3+(R()*2|0))%4]+12,t+i*BEAT/2+R()*.015,1.8,.035+R()*.02);
    const l=tune?tune[barN%8]:[];for(let i=0;i<l.length;i+=2)note(l[i+1],t+l[i]*BEAT+R()*.012,2.8,.12+R()*.03);
    nextBar+=BEAT*4;barN++;
  }
}
function setMusic(){if(bus)bus.out.gain.setTargetAtTime(cfg.music?(cfg.mvol/100)**1.5*1.6:0,ac.currentTime,.15)}
function startMusic(){ // o navegador só libera som depois de um clique ou tecla
  try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();if(bus)return;
    const out=ac.createGain(),dry=ac.createBiquadFilter(),echo=ac.createDelay(2),fb=ac.createGain(),wet=ac.createGain();
    out.gain.value=0;dry.type='lowpass';dry.frequency.value=2600;echo.delayTime.value=BEAT*.75;fb.gain.value=.34;wet.gain.value=.38;
    echo.connect(fb).connect(echo);echo.connect(wet).connect(dry);dry.connect(out).connect(ac.destination);bus={out,dry,echo};setMusic();setInterval(playMusic,300)}catch{}}
for(const e of['pointerdown','keydown'])addEventListener(e,startMusic);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});

/* ---------- Jogador ---------- */
const P={x:15.5,y:12,z:15.5,vx:0,vy:0,vz:0,yaw:.6,pitch:-.1,ground:false,fly:false},HW=.3,HT=1.75,EYE=1.6;
let bar=[7,5,8,9,10,11,12,STAIR,DOOR],sel=0,state='menu',started=false,parts=[],target=null,prog0=0,progKey='',placeT=0,swing=0,walk=0,lastStep=0,dirty=0;
const keys=new Set(),mouse={l:false,r:false};
let stepO=0; // suaviza a câmera ao subir e descer degraus
function touching(){ // caixas que encostam no jogador
  const o=[];for(let y=Math.floor(P.y-.5);y<=Math.floor(P.y+HT);y++)for(let z=Math.floor(P.z-HW);z<=Math.floor(P.z+HW);z++)for(let x=Math.floor(P.x-HW);x<=Math.floor(P.x+HW);x++)
    for(const q of solids(x,y,z)||[])if(P.x+HW>x+q[0]&&P.x-HW<x+q[3]&&P.z+HW>z+q[2]&&P.z-HW<z+q[5]&&P.y+HT>y+q[1]&&P.y<y+q[4])o.push([x+q[0],y+q[1],z+q[2],x+q[3],y+q[4],z+q[5]]);
  return o}
const hits=()=>touching().length>0;
function slide(k,v,d){ // anda num eixo horizontal; no chão, sobe degraus de até meio bloco
  if(!d)return;P[k]+=d;const o=touching(),E=1e-4,i=k==='x'?0:2;if(!o.length)return;
  if(P.ground&&!P.fly){P.y+=.501;if(!hits()){stepO-=.501;return}P.y-=.501}
  P[k]=d>0?Math.min(...o.map(q=>q[i]))-HW-E:Math.max(...o.map(q=>q[i+3]))+HW+E;P[v]=0;
}
function move(dt){
  slide('x','vx',P.vx*dt);slide('z','vz',P.vz*dt);
  const was=P.ground;P.ground=false;P.y+=P.vy*dt;let o=touching();
  if(o.length){if(P.vy>0)P.y=Math.min(...o.map(q=>q[1]))-HT-1e-4;else{P.y=Math.max(...o.map(q=>q[4]));P.ground=true}P.vy=0}
  else if(was&&!P.fly&&P.vy<=0){const y=P.y;P.y-=.52;o=touching();if(o.length){P.y=Math.max(...o.map(q=>q[4]));stepO+=y-P.y;P.ground=true;P.vy=0}else P.y=y} // desce degraus sem cair
  if(P.y>N+5){P.y=N+5;P.vy=0}
}
const eyeY=()=>P.y+EYE+stepO;
function respawn(){P.x=P.z=15.5;let y=N;while(y>0&&!get(15,y-1,15))y--;P.y=y;P.vx=P.vy=P.vz=0;P.yaw=.6;P.pitch=-.1;P.fly=false}
const look=()=>{const c=Math.cos(P.pitch);return[-Math.sin(P.yaw)*c,Math.sin(P.pitch),-Math.cos(P.yaw)*c]};
function ray(o,d,max){
  const p=o.map(Math.floor),st=d.map(Math.sign),dl=d.map(v=>v?Math.abs(1/v):Infinity),t=o.map((v,i)=>d[i]>0?(p[i]+1-v)*dl[i]:d[i]<0?(v-p[i])*dl[i]:Infinity);
  for(;;){
    if(get(...p)){let best=null;for(const q of boxes(...p)){let a=-Infinity,b=Infinity,ax=0;for(let i=0;i<3;i++){const k=d[i]||1e-9,u=(p[i]+q[i]-o[i])/k,v=(p[i]+q[i+3]-o[i])/k,lo=Math.min(u,v);if(lo>a){a=lo;ax=i}b=Math.min(b,Math.max(u,v))}
        if(a<=b&&b>=0&&a<=max&&(!best||a<best.a))best={a,ax}}
      if(best){const prev=[...p];prev[best.ax]-=st[best.ax]||1;return{p,prev:best.a<0?null:prev}}}
    const i=t[0]<t[1]?(t[0]<t[2]?0:2):(t[1]<t[2]?1:2);if(t[i]>max)return null;p[i]+=st[i];t[i]+=dl[i]}
}
function burst(p,id,n){for(let i=0;i<n;i++)parts.push({x:p[0]+Math.random(),y:p[1]+Math.random(),z:p[2]+Math.random(),vx:(Math.random()-.5)*4,vy:Math.random()*4,vz:(Math.random()-.5)*4,t:.4+Math.random()*.4,s:.07+Math.random()*.09,c:B[id].c,k:.7+Math.random()*.4})}
const say=t=>{const n=$('name');n.textContent=t;n.style.opacity=1;clearTimeout(n.t);n.t=setTimeout(()=>n.style.opacity=0,1600)};
const lower=p=>B[get(...p)].up?[p[0],p[1]-1,p[2]]:p;
function toggle(p){ // abre ou fecha as duas metades
  const[x,y,z]=lower(p),a=I(x,y,z),b=I(x,y+1,z),old=[W[a],W[b]];
  W[a]=DOOR+(old[0]-DOOR^4);W[b]=DOOR+(old[1]-DOOR^4);
  if(hits()){[W[a],W[b]]=old;say('Saia do vão para mexer na porta');return}
  buildWorld();dirty=1;swing=1;snd(420,.16,.7);
}
function place(){
  if(!target)return;if(B[get(...target.p)].door){mouse.r=false;return toggle(target.p)}
  const t=B[get(...target.p)];if(t.swap){ // baú abre e fecha, fornalha acende e apaga
    const c=I(...target.p),old=W[c];mouse.r=false;W[c]=t.swap;if(hits()){W[c]=old;return}
    buildWorld();dirty=1;swing=1;return snd(t.base===FURN?900:420,.2,.7)}
  if(!target.prev||!inW(...target.prev))return;const[x,y,z]=target.prev,item=bar[sel];if(get(x,y,z))return;
  const l=look(),d=Math.abs(l[0])>Math.abs(l[2])?(l[0]>0?0:1):(l[2]>0?2:3),cells=[[x,y,z,item]]; // d: para onde você olha
  if(item===STAIR)cells[0][3]=STAIR+d;
  if(item===FURN||item===CHEST){cells[0][3]=item+(d^1);mouse.r=false}
  if(item===BED){const[a,b]=D4(d);mouse.r=false;if(!inW(x+a,y,z+b)||get(x+a,y,z+b))return say('A cama precisa de 2 blocos livres à frente');cells[0][3]=BED+d;cells.push([x+a,y,z+b,BED+d+4])}
  if(item===DOOR){const u=get(x,y-1,z);if(y+1>=N||get(x,y+1,z)||!u||B[u].box){mouse.r=false;return say('A porta precisa de chão e de 2 blocos de altura')}
    cells[0][3]=DOOR+(d^1);cells.push([x,y+1,z,DOOR+(d^1)+8]);mouse.r=false}
  for(const[a,b,c,id]of cells)W[I(a,b,c)]=id;
  if(hits()){for(const[a,b,c]of cells)W[I(a,b,c)]=0;return}
  buildWorld();dirty=1;swing=1;snd(pitch(item)*.8,.12,.5);
}
function breakBlock(p){
  const cut=[p],door=q=>{const[x,y,z]=lower(q);cut.push([x,y,z],[x,y+1,z])},up=[p[0],p[1]+1,p[2]];
  const m=B[get(...p)].mate;if(m)cut.push([p[0]+m[0],p[1],p[2]+m[1]]);
  if(B[get(...p)].door)door(p);else{const u=B[get(...up)];if(u&&u.door)door(up)} // sem chão, a porta cai junto
  for(const q of cut){const id=get(...q);if(id){burst(q,id,18);W[I(...q)]=0}}
  buildWorld();dirty=1;
}
function update(dt){
  const f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),r=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
  const run=keys.has('ShiftLeft')||keys.has('ShiftRight'),jump=keys.has('Space'),l=Math.hypot(f,r)||1,sp=(P.fly?8:run?6.4:4.4)/l;
  const tx=(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r)*sp,tz=(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r)*sp,k=1-Math.exp(-dt*(P.ground||P.fly?14:6));
  P.vx+=(tx-P.vx)*k;P.vz+=(tz-P.vz)*k;
  const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
  for(let i=0;i<n;i++){if(P.fly)P.vy=((jump?1:0)-(run?1:0))*7;else{if(jump&&P.ground)P.vy=8.4;P.vy=Math.max(-32,P.vy-26*h)}move(h)}
  if(P.ground&&!P.fly){walk+=Math.hypot(P.vx,P.vz)*dt;if(walk-lastStep>2.1){lastStep=walk;const u=get(Math.floor(P.x),Math.floor(P.y-.1),Math.floor(P.z));if(u)snd(pitch(u)*.6,.07,.18)}}
  stepO=Math.max(-1,Math.min(1,stepO*Math.exp(-dt*16)));
  target=ray([P.x,eyeY(),P.z],look(),5.5);
  const key=target?target.p.join():'';if(key!==progKey||!mouse.l){prog0=0;progKey=key}
  if(mouse.l&&target){const id=get(...target.p);swing=Math.max(swing,.02);if(swing<.1)swing=1;prog0+=dt/B[id].h;if(Math.random()<dt*14)burst(target.p,id,1);
    if(prog0>=1){prog0=0;snd(pitch(id),.18,.8);breakBlock(target.p);target=null}}
  placeT-=dt;if(mouse.r&&placeT<=0){place();placeT=.22}
  swing=Math.max(0,swing-dt*4.5);
  $('cross').style.setProperty('--p',Math.min(100,prog0*100));
  if(dirty&&(dirty+=dt)>2)save();
}
function save(){dirty=0;if(!started)return;let s='';for(const v of W)s+=String.fromCharCode(65+v);store.set('blocks.world',{w:s,p:[P.x,P.y,P.z,P.yaw,P.pitch,P.fly],bar,sel})}
function load(){const s=store.get('blocks.world');if(!s||typeof s.w!=='string'||s.w.length!==W.length)return false;for(let i=0;i<W.length;i++){const v=s.w.charCodeAt(i)-65;W[i]=B[v]?v:0}
  [P.x,P.y,P.z,P.yaw,P.pitch,P.fly]=s.p;if(hits())respawn();bar=s.bar;sel=s.sel;return true}
addEventListener('beforeunload',()=>{if(state!=='menu')save()}); // uma aba parada no menu não grava por cima de outra

/* ---------- Desenho ---------- */
let menuA=.7,handId=-1;
function render(dt){
  const w=canvas.width,h=canvas.height,asp=w/h,menu=state==='menu';let eye,f,fov=cfg.fov*Math.PI/180,sh=0;
  if(menu){menuA+=dt*.09;fov=.72;const d=Math.max(1,1.35/asp)*64;eye=[15+Math.cos(menuA)*d,38,15+Math.sin(menuA)*d];f=norm([15-eye[0],12-eye[1],15-eye[2]]);sh=asp>1.2?.36:0}
  else{eye=[P.x,eyeY(),P.z];f=look()}
  const r=norm(cross(f,[0,1,0])),u=cross(r,f),V=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1]),M=mul(persp(fov,asp,.05,400,sh),V),t=Math.tan(fov/2);
  gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  gl.useProgram(PS.p);gl.uniform3fv(PS.r,r.map(v=>v*t*asp));gl.uniform3fv(PS.u,u.map(v=>v*t));gl.uniform3fv(PS.f,f);gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.useProgram(PW.p);gl.uniformMatrix4fv(PW.m,false,M);gl.uniform2f(PW.amb,1,0);
  gl.bindVertexArray(cloudM.vao);gl.drawArrays(gl.TRIANGLES,0,cloudM.n);
  gl.bindVertexArray(worldM.vao);gl.drawArrays(gl.TRIANGLES,0,worldM.n);
  // linhas (limite do cubo só no menu, bloco mirado) e partículas
  const v=[],L=(a,b,c)=>v.push(...a,...c,1,...b,...c,1),cube=(o,s,c)=>{const q=(i,j,k)=>[o[0]+i*s,o[1]+j*s,o[2]+k*s];for(const[i,j]of[[0,0],[0,1],[1,0],[1,1]]){L(q(0,i,j),q(1,i,j),c);L(q(i,0,j),q(i,1,j),c);L(q(i,j,0),q(i,j,1),c)}};
  if(menu)cube([0,0,0],N,[1,.96,.88,.4]);if(!menu&&target){
    const id=get(...target.p),o=id&&B[id].door?lower(target.p):target.p,c=[.16,.1,.22,.9],e=.003;
    const all=id?boxes(...target.p):[],one=B[id]&&B[id].base===STAIR||all.length<2?all:[[0,1,2,3,4,5].map(i=>(i<3?Math.min:Math.max)(...all.map(q=>q[i])))];
    for(const q of one){const g=i=>o[i]+q[i]-e,k=i=>o[i]+q[i+3]+e+(i===1&&B[id].door?1:0),v=(i,j,l)=>[i?k(0):g(0),j?k(1):g(1),l?k(2):g(2)];
      for(const[i,j]of[[0,0],[0,1],[1,0],[1,1]]){L(v(0,i,j),v(1,i,j),c);L(v(i,0,j),v(i,1,j),c);L(v(i,j,0),v(i,j,1),c)}}}
  const nl=v.length/8;
  for(const p of parts){p.t-=dt;p.vy-=16*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(get(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))&&p.vy<0){p.y-=p.vy*dt;p.vy=0;p.vx*=.8;p.vz*=.8}v.push(p.x,p.y,p.z,p.c[0]*p.k,p.c[1]*p.k,p.c[2]*p.k,1,p.s)}
  parts=parts.filter(p=>p.t>0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PF.p);gl.uniformMatrix4fv(PF.m,false,M);gl.uniform1f(PF.h,h/(2*t));gl.bindVertexArray(flatM.vao);upload(flatM,v);
  gl.drawArrays(gl.LINES,0,nl);gl.drawArrays(gl.POINTS,nl,v.length/8-nl);
  if(worldM.nt){gl.depthMask(false);gl.useProgram(PW.p);gl.bindVertexArray(worldM.vao);gl.drawArrays(gl.TRIANGLES,worldM.n,worldM.nt);gl.depthMask(true)}
  if(!menu){ // bloco na mão
    const id=bar[sel];if(id!==handId){handId=id;const o=[],lit=()=>[1,0];
      if(id===DOOR)for(const u of[0,8])shape(o,DOOR+2+u,(x,y,z)=>[(x-.5)*.75,(y+(u?1:0)-1)*.75+.1,(z-.9)*.75],lit);
      else if(id===BED)for(const u of[0,4])shape(o,BED+u,(x,y,z)=>[(x+u/4-1)*.62,(y-.3)*.62,(z-.5)*.62],lit);
      else if(id===FENCE)shape(o,FENCE,(x,y,z)=>[x-.5,y-.5,z-.5],lit,[[.02,0,.38,.26,1,.62],[.74,0,.38,.98,1,.62],[.26,.3,.44,.74,.44,.56],[.26,.68,.44,.74,.82,.56]]);
      else if(B[id].box)shape(o,id===STAIR?STAIR+3:id+2,(x,y,z)=>[x-.5,y-.5,z-.5],lit);else box(o,-.5,-.5,-.5,1,x=>layerOf(B[id===FURN?FURN+2:id],x));upload(handM,o);handM.n=o.length/9}
    gl.clear(gl.DEPTH_BUFFER_BIT);const c=[P.x,eyeY(),P.z].map(Math.floor),i=inW(...c),sl=i?sky[I(...c)]/15:1,bl=i?lamp[I(...c)]/15:0,sw=Math.sin(swing*Math.PI),a=.62+sw*.35,s=.29,C=Math.cos(a)*s,S=Math.sin(a)*s,tl=.18-sw*.5,ct=Math.cos(tl),stt=Math.sin(tl);
    const X=Math.min(.78,.5*asp)-sw*.18,Y=-.56+Math.sin(walk*3)*.018+sw*.1,Z=-1.15-sw*.2;
    const m=new Float32Array([C,S*stt,-S*ct,0,0,s*ct,s*stt,0,S,-C*stt,C*ct,0,X,Y,Z,1]);
    gl.useProgram(PW.p);gl.uniformMatrix4fv(PW.m,false,mul(persp(1.2,asp,.05,10),m));gl.uniform2f(PW.amb,sl,id===LAMP?.8:bl);gl.bindVertexArray(handM.vao);gl.drawArrays(gl.TRIANGLES,0,handM.n);
  }
}
let last=performance.now(),next=0,fc=0,ft=last;
function frame(now){
  requestAnimationFrame(frame);
  if(cfg.cap){const iv=1000/cfg.cap;if(now<next-1)return;next=Math.max(next+iv,now-iv)}
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(state==='play')update(dt);render(state==='pause'||state==='palette'?0:dt);
  fc++;if(now-ft>=500){$('fps').textContent=Math.round(fc*1000/(now-ft))+' FPS';fc=0;ft=now}
}

/* ---------- Interface ---------- */
function icon(id){
  const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),b=B[id];
  if(b.door){g.drawImage(tiles[T.doorTop],27,6,42,42);g.drawImage(tiles[T.doorLow],27,48,42,42);return c}
  const K=.62,H=.682,at=(a,b,h)=>[8.3+39.7*(a+b),27+19.84*(a-b)+43.6*(1-h)],
    face=(l,o,ux,uy,vx,vy,u0,v0,u1,v1,s)=>{const r=[u0*64,v0*64,(u1-u0)*64,(v1-v0)*64];g.setTransform(ux,uy,vx,vy,...o);g.drawImage(tiles[l],...r,...r);if(s){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(42,20,60,${s})`;g.fillRect(...r);g.globalCompositeOperation='source-over'}};
  const k=n=>[T[n],T[n],T[n]],parts={[STAIR]:[[0,0,0,1,1,.5],[0,.5,.5,1,1,1]],[FURN]:[[0,0,0,1,1,1,[b.fl]]],[CHEST]:[[.06,.06,0,.94,.94,.6,[b.fl]],[.06,.06,.6,.94,.94,.86,[b.fl]]],
    [FENCE]:[[.04,.39,0,.28,.61,1],[.28,.44,.3,.72,.56,.44],[.28,.44,.68,.72,.56,.82],[.72,.39,0,.96,.61,1]],
    [BED]:[[0,.18,0,.07,.82,.8],[.07,.18,0,1,.82,.18],[.07,.2,.18,.45,.8,.42,k('sheet')],[.12,.28,.42,.34,.72,.52,k('sheet')],[.45,.2,.18,1,.8,.42,k('blanket')]]}[id]||[[0,0,0,1,1,1]];
  for(const[a0,b0,h0,a1,b1,h1,t=[]]of parts){
    face(t[0]??b.l[1],at(0,b0,1),K,K/2,0,H,a0,1-h1,a1,1-h0,.12);face(t[1]??b.l[1],at(a1,0,1),K,-K/2,0,H,b0,1-h1,b1,1-h0,.3);face(t[2]??b.l[0],at(0,0,h1),K,-K/2,K,K/2,b0,a0,b1,a1,0)}
  return c}
function drawBar(show){const e=$('bar');e.innerHTML='';bar.forEach((id,i)=>{const s=document.createElement('div');s.className='slot'+(i===sel?' on':'');s.innerHTML=`<i>${i+1}</i>`;s.append(icon(id));e.append(s)});
  if(show)say(B[bar[sel]].n)}
const pick=i=>{sel=(i+9)%9;drawBar(true)};
B.forEach((b,id)=>{if(!b||id===CORE||(b.base&&b.base!==id))return;const e=document.createElement('button');e.append(icon(id),b.n);e.onclick=()=>{bar[sel]=id;drawBar(true);resume()};$('grid').append(e)});

let locked=false,lockFails=0;
let pausedAt=0;
function lock(quiet){if(document.pointerLockElement)return;const bad=()=>{if(quiet)return;lockFails++;if(state==='play')$('hint').hidden=lockFails>3};
  try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(bad)}catch{bad()}}
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===canvas;if(locked){lockFails=0;$('hint').hidden=true;if(state!=='play')document.exitPointerLock()}else if(was&&state==='play')pause()});
function release(){keys.clear();mouse.l=mouse.r=false;prog0=0}
function show(id){for(const s of['main','settings','keys','palette'])$(s).hidden=s!==id;$('hud').hidden=state!=='play'}
let escHeld=false; // ESC fechou a lista ou o menu: só prende o mouse ao soltar a tecla
function resume(){state='play';document.activeElement?.blur();release();show(null);$('hint').hidden=true;$('mode').hidden=!P.fly;if(!escHeld)lock()}
function mainMenu(){const p=state==='pause';$('title').textContent=p?'Pausado':'BLOCKS';$('tag').textContent=p?'Seu mundo é salvo sozinho neste navegador.':'Um mundo de 30 × 30 × 30 cubos. Ele é todo seu.';
  $('play').textContent=p||started?'Continuar':'Jogar';$('new').hidden=p||!started;$('quit').hidden=!p;$('new').textContent='Novo mundo';show('main')}
function pause(){state='pause';pausedAt=performance.now();release();if(document.pointerLockElement)document.exitPointerLock();save();mainMenu()}
$('play').onclick=()=>{started=true;if(cfg.full)setFull(true);drawBar();resume();dirty=1};
$('new').onclick=e=>{if(!e.target.armed){e.target.armed=true;e.target.textContent='Apagar o mundo atual? Clique de novo';setTimeout(()=>{e.target.armed=false;e.target.textContent='Novo mundo'},3500);return}
  e.target.armed=false;generate(Math.random()*1e9|0);respawn();buildWorld();parts=[];$('play').onclick()};
$('quit').onclick=()=>{save();state='menu';mainMenu()};
$('openSet').onclick=()=>{syncCfg();show('settings')};$('openKeys').onclick=()=>show('keys');
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=mainMenu);

addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(e.repeat||escHeld)return;if(state==='play')pause();else if(state==='palette'){escHeld=true;resume()}else if($('main').hidden)mainMenu();else if(state==='pause'&&performance.now()-pausedAt>200){escHeld=true;resume()}return}
  if(state==='palette'){if(e.code==='KeyE')resume();return}
  if(state!=='play')return;
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^F\d/.test(e.code))e.preventDefault();
  if(e.repeat)return;keys.add(e.code);if(!locked&&e.code!=='KeyE')lock(true); // depois do ESC, o Chrome só devolve o mouse com uma tecla ou clique
  if(/^Digit[1-9]$/.test(e.code))pick(+e.code[5]-1);
  if(e.code==='KeyF'){P.fly=!P.fly;P.vy=0;$('mode').hidden=!P.fly}
  if(e.code==='KeyE'){state='palette';release();document.exitPointerLock?.();show('palette')}
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Escape'&&escHeld){escHeld=false;if(state==='play')lock()}});
addEventListener('blur',()=>{escHeld=false;if(state==='play')pause()});
addEventListener('mousemove',e=>{if(state!=='play'||(!locked&&!lockFails))return;const k=.0022*cfg.sens/100;P.yaw-=e.movementX*k;P.pitch=Math.max(-1.55,Math.min(1.55,P.pitch-e.movementY*k))});
canvas.addEventListener('mousedown',e=>{if(state!=='play')return;e.preventDefault();if(!locked){lock();if(lockFails<=3)return}
  if(e.button===0)mouse.l=true;if(e.button===2){mouse.r=true;placeT=0}
  if(e.button===1&&target){let id=get(...target.p);if(id&&id!==CORE){id=B[id].base||id;const i=bar.indexOf(id);if(i>=0)sel=i;else bar[sel]=id;drawBar(true)}}});
addEventListener('mouseup',e=>{if(e.button===0)mouse.l=false;if(e.button===2)mouse.r=false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(state==='play'&&e.deltaY)pick(sel+Math.sign(e.deltaY))},{passive:true});

started=load();if(!started){generate(Math.random()*1e9|0);respawn()}
resize();syncCfg();buildWorld();mainMenu();requestAnimationFrame(frame);
