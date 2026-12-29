// Gear garage: put gears on the pegs so the motor's turn reaches the machine on the right.
GAMES.gears=()=>{const n=level('gears'),M=14,PR=t=>t*M/2,BY=300,X1=view.w>1250?150:176;
 // chain: teeth of each gear from the motor to the machine. loose: which ones he has to place. extra: gears that do not fit
 const SET=[[[12,12,12],[1],[]],[[12,12,12,12],[1,2],[]],[[12,16,12],[1],[8,12]],[[12,8,16,12],[1,2],[]],[[12,8,12],[1],[12,16]],[[12,16,8,12],[1,2],[12]],[[12,12,16,8],[1,2],[8]]];
 const[chain,loose,extra]=SET[n]||pick([[[12,16,12],[1],mix([8,12])],[[12,8,16,12],[1,2],[pick([12,8])]],[[12,16,8,12],[1,2],[pick([12,16])]],[[8,16,12,8],[1,2],[8]],[[16,8,12,8],[1,2],[16]],[[12,8,12,12],[1,2],[16]]]),end=['gate','lift','robot'][n%3];
 const COL={8:['#b99cff','#7650d0'],12:['#6fe0d6','#1f9a96'],16:['#ffb05e','#ee7426']},xs=[];chain.forEach((t,i)=>xs.push(i?xs[i-1]+PR(chain[i-1])+PR(t):X1+20));
 const on=chain.map((t,i)=>loose.includes(i)?null:{t,fixed:true}),free=mix([...loose.map(i=>chain[i]),...extra]).map(t=>({t}));let ang=0,q=0,busy=true,drag=null,won=false,walk=0;const TY=640,gap=free.reduce((s,f)=>s+PR(f.t)*2+44,-44);{let x=W/2-gap/2;for(const f of free){const r=PR(f.t);f.hx=x+r;f.hy=TY;f.x=f.hx;f.y=TY;f.k=Math.min(1,66/r);x+=r*2+44}}
 const path={};const shape=t=>{if(path[t])return path[t];const r=PR(t),p=new Path2D;for(let i=0;i<t;i++)for(const[o,k]of[[-.29,r-9],[-.15,r+8],[.15,r+8],[.29,r-9]]){const a=(i+o)/t*6.2832;p[i||o>-.29?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}p.closePath();return path[t]=p};
 const gear=(t,x,y,a=0,k=1)=>{g.save();g.translate(x,y);g.scale(k,k);g.rotate(a);const r=PR(t),c=COL[t],f=g.createLinearGradient(0,-r,0,r);f.addColorStop(0,c[0]);f.addColorStop(1,c[1]);g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=9;g.stroke(shape(t));g.fillStyle=f;g.fill(shape(t));if(t>8)for(let i=0;i<4;i++){g.save();g.rotate(i*1.5708+.785);g.beginPath();g.arc(r*.52,0,r*.17,0,7);g.fillStyle='#0003';g.fill();g.restore()}ball(0,0,r*.24+4,'#fff',5);ball(0,0,7,INK);ball(r*.78-4,0,6,'#ffffffcc');g.restore()};
 // the angle each gear must have so its teeth sit in the next one's gaps
 const angles=()=>{const o=[ang];for(let i=1;i<chain.length;i++){if(!on[i])break;const p=6.28319/chain[i-1],r=6.28319/chain[i];o[i]=Math.PI+r/2-(o[i-1]/p)*r}return o};
 const home=f=>{f.fly=true;const x=f.x,y=f.y;return tween(360,t=>{const e=ease(t);f.x=x+(f.hx-x)*e;f.y=y+(f.hy-y)*e;f.big=1-e}).then(()=>{f.fly=false;f.big=0})};
 const drop=async(f,i)=>{busy=true;f.fly=true;const x=f.x,y=f.y;await tween(150,t=>{f.x=x+(xs[i]-x)*t;f.y=y+(BY-y)*t;f.big=1});
  if(f.t!==chain[i]){fx.no();say(f.t<chain[i]?'g_small':'g_big');if(f.t<chain[i])await tween(900,t=>{f.rot=Math.sin(t*20)*.05});else{fx.bonk();await tween(420,t=>{f.x=xs[i]+Math.sin(t*30)*7})}f.rot=0;await home(f);busy=false;return}
  f.done=true;f.fly=false;on[i]={t:f.t};fx.snap();puff(xs[i],BY,12,GOLD,{v:260});if(on.every(Boolean))return finish();busy=false;praise()};
 const finish=async()=>{won=true;fx.win();say(end==='gate'?'g_gate':end==='lift'?'g_lift':'g_robot');let k=0;await tween(end==='robot'?3200:1900,t=>{q=t;if(++k%8===0)tone(120+t*160,.05,{v:.12,type:'square'})});if(end==='gate'){await tween(1700,t=>{walk=t})}else if(end==='lift')fx.star();win()};
 const open=()=>loose.filter(i=>!on[i]);
 const S={song:'gears',dbg:{get free(){return free},chain,xs,BY,open,get busy(){return busy}},
 async start(){await wait(500);busy=false;say(extra.length||n===3?'g_size':'g_start')},
 tick(dt){if(!calm||won)ang+=dt*1.15;else ang+=dt*.3;if(!busy&&idle>9000){idle=3000;say(extra.length?'g_size':'g_start')}},
 down(p){if(busy)return;const f=free.find(f=>!f.done&&!f.fly&&near(p,f.x,f.y,PR(f.t)*f.k+24));if(f){p.f=f;drag=f;f.fly=true;p.sx=p.x;p.sy=p.y;fx.grab()}},
 move(p){const f=p.f;if(f){f.x=p.x;f.y=p.y-16;f.big=Math.min(1,(f.big||0)+.25)}},
 up(p){const f=p.f;if(!f)return;p.f=null;drag=null;f.fly=false;const o=open();if(!o.length)return home(f);if(near(p,p.sx,p.sy,16))return drop(f,o[0]);const i=o.sort((a,b)=>Math.hypot(xs[a]-f.x,BY-f.y)-Math.hypot(xs[b]-f.x,BY-f.y))[0];if(Math.hypot(xs[i]-f.x,BY-f.y)<130)drop(f,i);else home(f)},
 draw(){sky('jungle');const GY=532,MX=W-172;hills('jungle',GY+30);land(view.x-9,view.x+view.w+9,GY,'jungle');const lx=xs.at(-1),bw=lx+PR(chain.at(-1))+36;
  panel(44,BY-172,bw-30,344);spr('motor',xs[0],BY+128,{s:.82});
  // belt from the last gear to the machine's wheel
  const wy=96,wr=34,a=angles(),la=a[chain.length-1],spin=la==null?0:la;g.strokeStyle=INK;for(const[c,w]of[[INK,13],['#5a5068',6]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();const t=Math.atan2(wy-BY,MX-lx),ox=-Math.sin(t),oy=Math.cos(t);g.moveTo(lx+ox*22,BY+oy*22);g.lineTo(MX+ox*wr*.8,wy+oy*wr*.8);g.moveTo(lx-ox*22,BY-oy*22);g.lineTo(MX-ox*wr*.8,wy-oy*wr*.8);g.stroke()}
  if(end==='gate'){const w=116;rr(MX-w-16,150,34,GY-148,8,'#9aa3b5');rr(MX+w-18,150,34,GY-148,8,'#9aa3b5');
    const dino=()=>spr('d'+(walk?Math.floor(walk*20)%8:0),MX-24+walk*(view.x+view.w-MX+260),GY+2,{s:.86});if(!walk)dino();const up=ease(q)*(GY-196);g.save();g.beginPath();g.rect(MX-w-20,166,w*2+40,GY-166);g.clip();for(const[c,k]of[[INK,17],['#b9c1d2',9]]){g.strokeStyle=c;g.lineWidth=k;g.lineCap='round';g.beginPath();for(let i=-1;i<2;i++){g.moveTo(MX+i*66,166-up);g.lineTo(MX+i*66,GY-6-up)}for(const y of[226,508]){g.moveTo(MX-w+20,y-up);g.lineTo(MX+w-20,y-up)}g.stroke()}g.restore();if(walk)dino();rr(MX-w-30,132,w*2+60,42,12,'#c9d0dc')}
  if(end==='lift'){const y=GY-14-ease(q)*250;for(const s of[-74,74]){g.strokeStyle=INK;g.lineWidth=9;g.beginPath();g.moveTo(MX+s,wy+20);g.lineTo(MX+s,y);g.stroke()}spr('star',MX,wy+104-(q>=1?14:0),{s:1.3+(calm?0:.08*Math.sin(now/220))});rr(MX-94,y-6,188,24,10,'#e0a566');spr('g_'+(q>.97?(Math.floor(now/240)%2?'cheer0':'cheer1'):now%3200<150?'blink':'idle0'),MX,y-6,{s:.74});rr(MX-104,wy-10,208,24,10,'#c9d0dc')}
  if(end==='robot'){const s=won&&q<1?1:0,d=Math.floor(now/210)%2;rr(MX-104,GY-30,208,36,16,'#ffd23c');for(let i=0;i<7;i++)ball(MX-84+i*28,GY-12,7,(i+Math.floor(now/200))%2&&won?'#fff':'#e08a14',3);spr('bot_'+(won?(d?'yay':'r1'):'blink'),MX,GY-30-(won&&!calm?Math.abs(Math.sin(now/140))*26:0),{s:1.02,flip:won&&Math.floor(now/420)%2===1})}
  g.save();g.translate(MX,wy);g.rotate(won?spin:0);ball(0,0,wr,'#ff6a5a',6);ball(0,0,9,'#fff',4);ball(18,0,5,'#fff');g.restore();
  xs.forEach((x,i)=>{if(on[i])return;const s=.5+.35*Math.sin(now/280);g.save();g.globalAlpha=s;g.setLineDash([14,11]);g.beginPath();g.arc(x,BY,PR(chain[i]),0,7);g.strokeStyle='#fff';g.lineWidth=5;g.stroke();g.restore();spr('peg',x,BY,{s:1.1})});
  xs.forEach((x,i)=>{if(on[i])gear(chain[i],x,BY,a[i]??0)});
  panel(W/2-Math.max(330,gap/2+60),TY-84,Math.max(660,gap+120),168);for(const f of[...free.filter(f=>f!==drag),...(drag?[drag]:[])])if(!f.done)gear(f.t,f.x,f.y,f.rot||0,f.k+(1-f.k)*(f.big||0));
  if(!busy&&!drag&&idle>4500){const i=open()[0],f=free.find(f=>!f.done&&f.t===chain[i]);if(f)hand(f.x,f.y,xs[i],BY)}}};return S};
