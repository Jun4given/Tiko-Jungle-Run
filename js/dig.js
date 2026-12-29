// Dino dig: scoop the dirt with a real two-part digger arm, then build the skeleton.
GAMES.dig=()=>{const n=level('dig'),who=['rex','tri','long'][n%3],parts5=['tail','legs','ribs','arms','skull'],B=BONES[who],SY=352,CW=128,CH=98,X0=W/2-3*CW,YB=SY+22,DS=.92;
 let phase='dig',cells=[],dx=W/2-330,arm={x:0,y:0},load=null,busy=true,next=null,found=[],flying=[],dragD=null,pcs=[],sel=null,alive=0,say2=0;const OX=W/2+20,OY=560,BS=who==='tri'?1.42:1.22,TY=668;
 for(let r=0;r<3;r++)for(let c=0;c<6;c++)cells.push({r,c,seed:Math.random()});
 {const cols=mix([0,1,2,3,4,5]),deep=Math.min(2,Math.floor(n/2)+1);parts5.forEach((p,i)=>{const r=i===0?0:Math.floor(rnd(0,deep+.99));cells.find(k=>k.c===cols[i]&&k.r===Math.min(r,2)).bone=p})}
 const bx=()=>dx+60*DS,by=SY-92*DS,LA=212*DS,LB=176*DS,rest=()=>({x:dx+215,y:SY-60});const cx=c=>X0+c*CW+CW/2,top=c=>cells.filter(k=>k.c===c&&!k.gone).sort((a,b)=>a.r-b.r)[0];
 const slot=i=>({x:W/2-210+i*105,y:view.y+66});
 const drive=async x=>{x=clamp(x,view.x+130,view.x+view.w-60);const x0=dx,d=x-x0;if(Math.abs(d)<4)return;const a0={...arm};let k=0;await tween(Math.min(1300,Math.abs(d)*2.2),q=>{dx=x0+d*ease(q);arm.x=a0.x+(rest().x-a0.x)*Math.min(1,q*2);arm.y=a0.y+(rest().y-a0.y)*Math.min(1,q*2);if(++k%9===0)fx.engine()})};
 const reach=(x,y,ms)=>{const a={...arm};return tween(ms,q=>{const e=ease(q);arm.x=a.x+(x-a.x)*e;arm.y=a.y+(y-a.y)*e})};
 const dig=async c=>{const k=top(c);if(!k){fx.no();return}busy=true;await drive(cx(c)-128);const y=YB+k.r*CH;fx.engine();await reach(cx(c)-10,y-38,420);fx.dig();shake=5;await reach(cx(c)+6,y+20,220);k.gone=true;puff(cx(c),y+30,14,['#c4683a','#8e3f25','#e8a070'],{v:300,up:220});load=k.bone?'bone':'dirt';
  if(k.bone){found.push(k.bone);fx.star();const s=slot(parts5.indexOf(k.bone)),f={p:k.bone,x:cx(c),y:y+20,s:.4};flying.push(f);say(['d_found0','d_found1','d_found2'][found.length%3]);const y0=f.y;reach(rest().x,rest().y,520);await tween(480,q=>{f.y=y0-(y0-300)*back(q);f.s=.4+.85*back(q)});await wait(420);const x1=f.x,y1=f.y;await tween(420,q=>{const e=ease(q);f.x=x1+(s.x-x1)*e;f.y=y1+(s.y-y1)*e;f.s=1.25-.8*e});f.in=true;fx.snap()}
  else{await reach(arm.x+30,by-40,360);load=null;puff(arm.x+10,arm.y+50,9,['#c4683a','#8e3f25'],{v:120,up:20});hiss(.2,{f:700,to:200,v:.25});await reach(rest().x,rest().y,220)}load=null;busy=false;
  if(found.length===5)return build();if(next!=null){const t=next;next=null;dig(t)}};
 const build=async()=>{busy=true;fx.win();confetti();await talk('d_all');await tween(300,q=>say2=q);phase='build';pcs=mix([...parts5]).map((p,i)=>({p,hx:W/2-400+i*200,hy:TY,x:W/2-400+i*200,y:TY,s:small(p)}));await tween(300,q=>say2=1-q);busy=false};
 const small=p=>p==='skull'||p==='ribs'?.62:who==='rex'&&p==='arms'?1.1:.85;const target=p=>({x:OX+B[p][0]*BS,y:OY+B[p][1]*BS});
 const bone=(p,x,y,s,o={})=>spr(`bn_${who}_${p}`,x-B[p][0]*s,y-B[p][1]*s,{s,...o});
 const back2=q=>{q.fly=true;const x=q.x,y=q.y,s=q.s,h=small(q.p);return tween(320,t=>{const e=ease(t);q.x=x+(q.hx-x)*e;q.y=y+(q.hy-y)*e;q.s=s+(h-s)*e}).then(()=>q.fly=false)};
 const fit=async q=>{const t=target(q.p),x=q.x,y=q.y,s=q.s;q.fly=true;await tween(180,k=>{q.x=x+(t.x-x)*k;q.y=y+(t.y-y)*k;q.s=s+(BS-s)*k});q.done=true;q.fly=false;sel=null;fx.snap();puff(t.x,t.y,10,GOLD,{v:220});const l=say('d_'+q.p);if(pcs.every(q=>q.done)){busy=true;await wait(l+250);fx.roar();shake=9;await tween(700,k=>alive=k);puff(OX,OY-180,30,GOLD,{v:520});say('d_'+who);await tween(1700,k=>{alive=1+k});win()}};
 const S={song:'dig',dbg:{cells,get phase(){return phase},get busy(){return busy},cx,YB,CH,get pcs(){return pcs},target},
 async start(){Object.assign(arm,rest());await wait(450);busy=false;say('d_start')},
 tick(){if(!busy&&idle>9500){idle=3000;say(phase==='dig'?'d_start':'d_all')}},
 down(p){if(phase==='dig'){if(Math.abs(p.x-dx)<140&&p.y<SY+20&&p.y>SY-230&&!busy){dragD=p.id;p.o=dx-p.x;p.sx=p.x;fx.engine();return}const c=Math.floor((p.x-X0)/CW);if(c<0||c>5||p.y<SY-230)return;if(busy)next=c;else dig(c);return}
  if(busy)return;const q=pcs.filter(q=>!q.done&&!q.fly).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(q&&near(p,q.x,q.y,105)){p.q=q;p.sx=p.x;p.sy=p.y;q.fly=true;fx.grab()}},
 move(p){if(p.id===dragD){const x=clamp(p.x+p.o,view.x+130,view.x+view.w-60);arm.x+=x-dx;dx=x;return}const q=p.q;if(q){q.x=p.x;q.y=p.y-22;q.s+=(BS-q.s)*.3}},
 up(p){if(p.id===dragD){dragD=null;const c=clamp(Math.floor((dx+128-X0)/CW),0,5);if(!busy){if(top(c))dig(c);else{const o=[0,1,2,3,4,5].filter(top).sort((a,b)=>Math.abs(a-c)-Math.abs(b-c))[0];if(o!=null)dig(o)}}return}
  const q=p.q;if(!q)return;p.q=null;q.fly=false;const t=target(q.p);if(near(p,p.sx,p.sy,16)){if(sel===q)return fit(q);sel=q;fx.tap();return back2(q)}if(Math.hypot(q.x-t.x,q.y-t.y)<150)return fit(q);fx.no();if(q.y<TY-110)say('oops'+Math.floor(Math.random()*2));back2(q)},
 draw(){sky('dusk');if(phase==='dig'){hills('dusk',SY+30);land(view.x-9,view.x+view.w+9,SY,'dusk');
   const w=6*CW,h=3*CH;rr(X0-12,YB-8,w+24,h+24,22,'#4a1c26');
   for(const k of cells){const x=X0+k.c*CW,y=YB+k.r*CH;if(k.gone)continue;g.save();g.beginPath();g.roundRect(x+3,y+3,CW-6,CH-6,20);g.clip();g.drawImage(img.dirt_dusk,x-40*k.seed,y-40*k.seed,190,190);g.fillStyle=`rgba(255,190,130,${.16*(2-k.r)})`;g.fillRect(x,y,CW,CH);g.restore();if(k.bone){g.save();g.translate(x+CW/2,y+CH/2+4);g.rotate(k.seed-.5);for(const[c,z]of[[INK,8],['#fff6e2',0]]){g.fillStyle=c;for(const[a,b]of[[-24,-8],[-24,8],[24,-8],[24,8]]){g.beginPath();g.arc(a,b,10+z/2,0,7);g.fill()}g.fillRect(-24-z/2,-7-z/2,48+z,14+z)}g.restore()}rr(x+3,y+3,CW-6,CH-6,20,null,INK,5)}
   for(let x=view.x-9;x<view.x+view.w+9;x+=70)spr('plank',x,SY-4,{s:1.06});
   const P={x:clamp(arm.x,bx()+20,bx()+LA+LB),y:arm.y},ax=P.x-bx(),ay=P.y-by,d=Math.min(LA+LB-3,Math.max(70,Math.hypot(ax,ay))),base=Math.atan2(ay,ax),A=Math.acos(clamp((LA*LA+d*d-LB*LB)/(2*LA*d),-1,1)),e1=base-A,ex=bx()+Math.cos(e1)*LA,ey=by+Math.sin(e1)*LA,hx=bx()+Math.cos(base)*d,hy=by+Math.sin(base)*d;
   spr('dig_body',dx,SY-(calm?0:Math.abs(Math.sin(now/90))*(busy?1.6:.8)),{s:DS});const a2=Math.atan2(hy-ey,hx-ex);
   if(load==='dirt'){ball(hx-6,hy+4,20,'#a8543a',5);ball(hx+14,hy+2,16,'#c4683a',5)}spr('dig_bucket',hx,hy,{s:.86*DS,rot:(a2-1.57)*.4});spr('dig_boom',bx(),by,{s:DS,rot:e1+1.5708});spr('dig_arm',ex,ey,{s:DS,rot:a2-1.5708});
   if(phase==='dig'){panel(W/2-275,view.y+10,550,112);parts5.forEach((p,i)=>{const s=slot(i),k=BONEFIT[who][p]*.82;if(flying.some(f=>f.p===p&&f.in))bone(p,s.x,s.y,k);else bone(p,s.x,s.y,k,{tint:'#5a2f14',a:.4})})}for(const f of flying)if(!f.in)bone(f.p,f.x,f.y,f.s);
   if(!busy&&idle>4500){const k=cells.filter(k=>k.bone&&!k.gone).sort((a,b)=>a.r-b.r)[0];if(k){const t=top(k.c);hand(cx(k.c),YB+t.r*CH+44)}}}
  else{hills('dusk',H+30);const q=g.createLinearGradient(0,0,0,600);q.addColorStop(0,'#fff0c9');q.addColorStop(1,'#f3cf86');rr(W/2-450,view.y>-20?52:30,900,view.y>-20?530:552,38,q,INK,8);
   if(alive<1){for(const q of pcs){const t=target(q.p),on=sel===q||q.fly;bone(q.p,t.x,t.y,BS,{tint:on?'#e07a1a':'#8a5a2c',a:q.done?0:on?.55+.3*Math.sin(now/160):.32})}for(const q of pcs)if(q.done)bone(q.p,q.x,q.y,BS)}
   if(alive>0){const k=alive<1?alive:1,h=alive>1&&!calm?Math.abs(Math.sin((alive-1)*9.42))*36:0;spr('dn_'+who,OX,OY-h,{s:BS*(alive<1?.9+.1*back(k):1),a:k})}
   if(alive===0){panel(W/2-510,TY-82,1020,164);const l=pcs.filter(q=>!q.done&&!q.fly);for(const q of[...l,...pcs.filter(q=>!q.done&&q.fly)])bone(q.p,q.x,q.y,q.s*(sel===q?1.08+.04*Math.sin(now/120):1));if(!busy&&idle>4500&&l.length){const t=target(l[0].p);hand(l[0].x,l[0].y,t.x,t.y)}}
   spr('m_'+(alive>0?(Math.floor(now/260)%2?'cheer0':'cheer1'):(now%3200<150?'blink':'idle0')),W/2-430,TY-104,{s:.92})}
  if(say2>0){g.fillStyle=`rgba(18,48,63,${say2})`;g.fillRect(view.x,view.y,view.w,view.h)}}};return S};
// how big each bone can be drawn inside a small tray slot
const BONEFIT={rex:{tail:.6,legs:.68,ribs:.62,arms:1.1,skull:.5},tri:{tail:.7,legs:.85,ribs:.42,arms:.85,skull:.42},long:{tail:.58,legs:.9,ribs:.52,arms:.9,skull:.4}};
