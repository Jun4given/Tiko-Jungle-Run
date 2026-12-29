// Bridge builder: fill the gap so the dino can walk over. Teaches length, supports and slopes.
GAMES.bridge=()=>{const n=level('bridge'),GY=430,kind=['slots','slots','size','post','size','ramp','post','size','ramp','post'][n%10],th=['jungle','dusk','cave'][Math.floor(n/2)%3];
 let L,R,up=0,spans=[],posts=[],pcs=[],dino={x:0,f:0},egg=null,baby=null,busy=true,drag=null,tries=0;const TY=664;
 const setup=()=>{if(kind==='slots'){const k=n===0?2:3,w=130;L=W/2-k*w/2;R=W/2+k*w/2;for(let i=0;i<k;i++)spans.push({x0:L+i*w,x1:L+i*w+w,len:w});for(let i=1;i<k;i++)posts.push({x:L+i*w,ok:true,fixed:true});for(let i=0;i<k;i++)pcs.push({t:'plank',len:w})}
  if(kind==='size'){const a=[150,250,350],len=a[Math.floor(n/2)%3];L=W/2-len/2;R=W/2+len/2;spans.push({x0:L,x1:R,len});pcs=mix(a.map(len=>({t:'plank',len})))}
  if(kind==='post'){const k=n%10===9?3:2,w=k===3?130:165;L=W/2-k*w/2;R=W/2+k*w/2;for(let i=0;i<k;i++)spans.push({x0:L+i*w,x1:L+i*w+w,len:w});for(let i=1;i<k;i++)posts.push({x:L+i*w,ok:false});for(let i=0;i<k;i++)pcs.push({t:'plank',len:w});for(let i=1;i<k;i++)pcs.push({t:'post',len:60});mix(pcs)}
  if(kind==='ramp'){up=96;const len=270;L=W/2-len/2-20;R=L+len;spans.push({x0:L,x1:R,len,up});pcs=mix([{t:'plank',len},{t:'ramp',len}])}
  const tw=pcs.reduce((s,p)=>s+p.len+36,-36),k=Math.min(1,1010/tw);let x=W/2-tw*k/2;for(const p of pcs){p.hx=x+p.len*k/2;p.hy=TY;p.x=p.hx;p.y=TY;p.k=k*(p.t==='ramp'?.8:1);x+=(p.len+36)*k}dino.x=L-150;if(n%4===3)egg={x:R+190,q:0}};
 const ground=x=>{if(x<=L)return GY;if(x>=R)return GY-up;const s=spans.find(s=>x>=s.x0&&x<=s.x1);return s&&s.up?GY-s.up*(x-s.x0)/(s.x1-s.x0):GY};
 const slotAt=p=>{const o=[];if(p.t==='post')for(const s of posts)if(!s.ok)o.push({s,x:s.x,y:GY+92,post:1});if(p.t!=='post')for(const s of spans)if(!s.ok)o.push({s,x:(s.x0+s.x1)/2,y:GY+16-(s.up||0)/2});return o};
 const home=p=>{p.fly=true;const x=p.x,y=p.y,r=p.r||0;return tween(380,q=>{const e=ease(q);p.x=x+(p.hx-x)*e;p.y=y+(p.hy-y)*e;p.r=r*(1-e)}).then(()=>{p.fly=false})};
 const fall=async(p,line)=>{busy=true;p.fly=true;tries++;fx.no();const y=p.y,x=p.x;await tween(260,q=>{p.r=Math.sin(q*18)*.07});await tween(480,q=>{p.y=y+(GY+112-y)*q*q;p.r=.55*q});fx.splash();puff(x,GY+84,16,['#bfeeff','#fff'],{v:330,up:260});say(line);p.x=x;await wait(250);await home(p);busy=false};
 const place=async(p,o)=>{busy=true;p.fly=true;const x=p.x,y=p.y;await tween(170,q=>{p.x=x+(o.x-x)*q;p.y=y+(o.y-y)*q;p.r=0});p.fly=false;const s=o.s;
  if(!o.post){const held=q=>q===L||q===R||posts.some(k=>k.x===q&&k.ok);if(!held(s.x0)||!held(s.x1)){return fall(p,'b_needpost')}if(!!s.up!==(p.t==='ramp'))return fall(p,'b_ramp');if(p.len<s.len)return fall(p,'b_short');if(p.len>s.len){fx.no();tries++;say('b_long');await tween(260,q=>{p.r=Math.sin(q*18)*.07});await home(p);busy=false;return}}
  s.ok=true;p.done=true;p.k=1;p.x=o.x;p.y=o.y;fx.snap();puff(o.x,o.y,8,GOLD,{v:180});busy=false;if(spans.every(s=>s.ok)&&posts.every(s=>s.ok))cross()};
 const cross=async()=>{busy=true;await wait(250);say('b_go');const x0=dino.x,x1=egg?egg.x-105:Math.min(R+215,W-90),d=x1-x0;await tween(d/.24,q=>{dino.x=x0+d*q;dino.f=dino.x/24;const k=Math.floor(dino.x/60);if(k!==dino.k){dino.k=k;if(dino.x>L&&dino.x<R)tone(170+k%3*30,.07,{v:.2})}});dino.f=0;
  if(egg){fx.click();await tween(900,q=>{egg.r=Math.sin(q*34)*.16*q});egg.open=true;puff(egg.x,GY-up-40,16,['#fff3d8','#e8bd86'],{});fx.peep();baby={h:0};say('b_egg');await tween(1500,q=>{baby.h=Math.abs(Math.sin(q*9.42))*40})}else{praise();await tween(900,q=>{dino.j=Math.abs(Math.sin(q*6.28))*34})}win()};
 const plank=(len,r=0)=>{g.save();g.rotate(r);const q=g.createLinearGradient(0,-17,0,17);q.addColorStop(0,'#e8a765');q.addColorStop(1,'#a8683a');rr(-len/2+3,-19,len-6,38,10,q);g.strokeStyle='#8a5028aa';g.lineWidth=4;g.beginPath();g.moveTo(-len/2+26,-4);g.quadraticCurveTo(0,-9,len/2-30,-3);g.moveTo(-len/2+40,7);g.quadraticCurveTo(0,3,len/2-22,8);g.stroke();ball(-len/2+18,0,4.5,INK);ball(len/2-18,0,4.5,INK);g.restore()};
 const ramp=len=>{const h=96;g.lineWidth=20;g.lineCap='round';for(const[c,w]of[[INK,22],['#a5642f',12]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const f of[.38,.68,.96]){g.moveTo(-len/2+len*f,h/2-h*f+10);g.lineTo(-len/2+len*f,h/2+14)}g.moveTo(-len/2+20,h/2+14);g.lineTo(len/2-10,h/2+14);g.stroke()}g.save();g.rotate(-Math.atan2(h,len));g.restore();g.save();plank(Math.hypot(len,h)+6,-Math.atan2(h,len));g.restore()};
 const post=()=>{const q=g.createLinearGradient(-20,0,20,0);q.addColorStop(0,'#c98a4e');q.addColorStop(1,'#8a5028');rr(-19,-60,38,124,8,q);rr(-29,-68,58,20,7,'#e0a566')};
 const piece=p=>{g.save();g.translate(p.x,p.y);g.scale(p.k,p.k);if(p.r)g.rotate(p.r);p.t==='post'?post():p.t==='ramp'?ramp(p.len):plank(p.len);g.restore()};
 const ghost=(x,y,len,s)=>{const a=.55+.35*Math.sin(now/300);g.save();g.translate(x,y);if(s)g.rotate(-Math.atan2(s,len));g.globalAlpha=a;g.setLineDash([16,12]);rr(-len/2+5,-16,len-10,32,9,'#ffffff30','#fff',5);g.restore()};
 const S={song:'bridge',dbg:{get pcs(){return pcs},slotAt,get busy(){return busy},kind},
 async start(){setup();const x=dino.x;dino.x=view.x-120;const d=x-dino.x,x0=dino.x;tween(1100,q=>{dino.x=x0+d*ease(q);dino.f=dino.x/24}).then(()=>dino.f=0);await wait(500);busy=false;await talk(kind==='size'?'b_size':kind==='post'?'b_post':kind==='ramp'?'b_ramp':'b_start')},
 tick(){if(!busy&&idle>9000){idle=2500;say(kind==='size'?'b_size':kind==='post'&&posts.some(s=>!s.ok)?'b_post':kind==='ramp'?'b_ramp':'b_start')}},
 down(p){if(busy)return;const q=pcs.filter(q=>!q.done&&!q.fly).find(q=>Math.abs(p.x-q.x)<q.len*q.k/2+18&&Math.abs(p.y-q.y)<74);if(q){drag=q;p.q=q;p.dx=q.x-p.x;p.dy=q.y-p.y;p.sx=p.x;p.sy=p.y;fx.grab();q.fly=true}},
 move(p){if(p.q){p.q.x=p.x+p.dx;p.q.y=p.y+p.dy-14}},
 up(p){const q=p.q;if(!q)return;p.q=null;drag=null;q.fly=false;const o=slotAt(q);if(!o.length)return home(q);const tap=near(p,p.sx,p.sy,16);const b=tap?o[0]:o.sort((a,c)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(c.x-q.x,c.y-q.y))[0];if(!tap&&Math.hypot(b.x-q.x,b.y-q.y)>150)return home(q);place(q,b)},
 draw(){sky(th);hills(th,GY+60);const wy=GY+74;g.save();g.beginPath();g.rect(L-4,GY-140,R-L+8,view.h+400);g.clip();wave(wy,9,150,'#58c4f2',40);wave(wy+22,9,190,'#2f9fe0',-34);wave(wy+66,8,230,'#2383c4',26);g.restore();
  for(const s of posts)if(s.fixed){g.save();g.translate(s.x,GY+92);post();g.restore()}
  for(const p of pcs)if(p.done&&p.t==='post')piece(p);
  land(view.x-9,L,GY,th);land(R,view.x+view.w+9,GY-up,th);
  for(const p of pcs)if(p.done&&p.t!=='post')piece(p);
  if(!busy||drag){for(const s of posts)if(!s.ok){const a=.55+.35*Math.sin(now/300);g.save();g.globalAlpha=a;g.setLineDash([14,11]);rr(s.x-21,GY+32,42,124,8,'#ffffff30','#fff',5);g.restore()}for(const s of spans)if(!s.ok)ghost((s.x0+s.x1)/2,GY+16-(s.up||0)/2,s.up?Math.hypot(s.len,s.up):s.len,s.up)}
  const ey=GY-up+2;if(egg){if(!egg.open)spr('egg',egg.x,ey,{rot:egg.r||0});else{spr('shell',egg.x,ey-2);}if(baby)spr('baby',egg.x+46,ey-baby.h)}
  spr('d'+((Math.floor(dino.f)%8+8)%8),dino.x,ground(dino.x)+2-(dino.j||0),{s:.92});
  panel(W/2-550,TY-78,1100,156);for(const p of pcs)if(!p.done&&p!==drag)piece(p);if(drag)piece(drag);
  if(!busy&&!drag&&idle>4500){const q=pcs.filter(p=>!p.done).map(p=>({p,o:slotAt(p)[0]})).find(({p,o})=>o&&(o.post||(kind!=='post'||posts.every(s=>s.ok))&&p.len===o.s.len&&!!o.s.up===(p.t==='ramp')));if(q)hand(q.p.x,q.p.y,q.o.x,q.o.y)}}};return S};
