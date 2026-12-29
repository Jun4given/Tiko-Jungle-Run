// Hop across the lava to the right stone. The number and letter games both use it.
// o: {pack, intro, win, voices, dots, steps:[{ask, good, right, all}], wrong:label=>voice line}
function hopGame(o){const GAP=344,X0=70,BANK=420,cx=i=>X0+300+i*GAP,ROWS={2:[452,648],3:[372,534,696]},endX=cx(o.steps.length-1)+GAP+60,COL=['#ffd23c','#7cf0ff','#ffffff','#ffb1c8','#b8ff8a'];
 const h={x:X0,y:BANK+2,dir:1,ow:0};let cam=-260,i=-1,busy=true,old=[],cur_=[],miss=0,open=false,asked=0;const flat=(s,p)=>Math.abs(p.x+cam-s.x)<132&&p.y>s.y-96&&p.y<s.y+74;
 const ask=()=>{asked=now;return say(o.steps[i].ask)};
 const next=async()=>{i++;miss=0;if(i>=o.steps.length)return finish();const st=o.steps[i],ys=ROWS[st.all.length];cur_=st.all.map((l,k)=>({l,x:cx(i)+[-14,26,-8][k],y:ys[k],up:0,c:COL[(i+k)%COL.length],right:l===st.right}));fx.rumble();await tween(520,q=>cur_.forEach((s,k)=>s.up=back(clamp(q*1.35-k*.12,0,1))));busy=false;idle=0;ask()};
 const jump=async(x,y)=>{const x0=h.x,y0=h.y;h.jump=true;fx.jump();await tween(600,q=>{h.x=x0+(x-x0)*q;h.y=y0+(y-y0)*q-4*(110+Math.abs(y-y0)*.2)*q*(1-q);h.rot=Math.sin(q*3.14)*.12});h.rot=0;h.jump=false;fx.land()};
 const right=async s=>{busy=true;s.ok=true;const ms=say(o.steps[i].good);cur_.forEach(z=>{if(z!==s)z.gone=true});await jump(s.x,s.y+8);s.sq=1;h.s=s;fx.star();puff(s.x-cam,s.y-40,14,GOLD,{v:300});puff(s.x-cam,s.y+30,8,['#ffd23c','#ff6414'],{v:170,up:120});old.push(...cur_);cur_=[];await wait(Math.max(420,ms-1050));next()};
 // a wrong stone just sinks. He never falls in, and he hears what it was
 const wrong=async s=>{busy=true;miss++;s.gone=true;fx.no();await tween(420,q=>s.shake=Math.sin(q*26)*8*(1-q));await talk(o.wrong(s.l));busy=false;idle=0;ask()};
 const finish=async()=>{await jump(endX+90,BANK+2);h.s=null;h.run=true;const x0=h.x;await tween(420,q=>h.x=x0+130*q);h.run=false;open=true;fx.star();puff(endX+380-cam,BANK-90,28,GOLD,{v:430});h.cheer=true;await talk(o.win);win()};
 return{song:'lava',dbg:{h,get stones(){return cur_.map(s=>({...s,sx:s.x-cam}))},get busy(){return busy},get i(){return i}},
 async start(){await prep(o.pack,o.voices);await tween(500,()=>{});await talk(o.intro);next()},
 tick(dt){const to=h.x-310;cam+=(to-cam)*Math.min(1,dt*3);for(const s of[...old,...cur_])if(s.gone)s.up=Math.max(-.6,s.up-dt*1.7);old=old.filter(s=>s.up>-.5&&s.x>cam-400);if(h.s&&!h.jump)h.y=h.s.y+8;if(!busy&&now-asked>8000){idle=Math.max(idle,3000);ask()}},
 down(p){if(busy)return;const s=cur_.filter(s=>!s.gone).sort((a,b)=>Math.hypot(p.x+cam-a.x,p.y-a.y)-Math.hypot(p.x+cam-b.x,p.y-b.y))[0];if(!s||!flat(s,p)){ask();return}s.right?right(s):wrong(s)},
 draw(){sky('cave');hills('cave',300,cam);const lv=(y,a,l,c,s,w)=>{g.save();g.translate(-(((cam%l)+l)%l),0);wave(y,a,l,c,s,w);g.restore()};g.fillStyle='rgba(255,90,20,.14)';g.fillRect(view.x,view.y,view.w,view.h);
  lv(286,6,120,'#ffd84a',20,6);lv(300,7,150,'#ffb02a',-16);lv(350,8,190,'#ff951f',20);lv(440,9,240,'#ff7a1a',-20);lv(560,11,300,'#f9601a',22);lv(690,12,360,'#ea4518',-20);
  for(let k=0;k<9;k++){const q=((calm?.4:now/2400)+k*.23)%1,x=(((k*431+Math.floor(now/2400+k*.23)*173-cam)%view.w)+view.w)%view.w+view.x;if(q<.85)ball(x,350+k*137%390,q*17,'#ffe07a')}
  if(X0+70-cam>view.x)land(view.x-9,X0+70-cam,BANK,'cave');if(endX-cam<view.x+view.w){land(endX-cam,view.x+view.w+9,BANK,'cave');spr(open?'chest1':'chest0',endX+380-cam,BANK+4,{s:1.2})}
  const all=[...old,...cur_].sort((a,b)=>a.y-b.y);let drawn=false;const me=()=>{drawn=true;hero(h,h.x-cam,h.y+2)};
  for(const s of all){if(!drawn&&!h.jump&&h.s&&s.y>h.s.y)me();const b=calm||s.gone?0:Math.sin(now/600+s.x)*3,u=1-clamp(s.up,-.6,1.2),x=s.x-cam+(s.shake||0),y=s.y+u*96+b;s.sq=Math.max(0,(s.sq||0)-.06);g.save();g.beginPath();g.rect(x-160,s.y-260,320,260+66);g.clip();if(s.right&&!s.ok&&!busy&&(miss||idle>7000)){g.globalAlpha=.5+.3*Math.sin(now/180);g.beginPath();g.ellipse(x,y+4,118,66,0,0,7);g.strokeStyle='#7cf08c';g.lineWidth=12;g.stroke();g.globalAlpha=1}
   spr(s.ok?'slabg':'slab',x,y+s.sq*8);txt(s.l,x,y+19,94,s.c);if(o.dots)for(let d=0;d<s.l;d++)ball(x+(d-(s.l-1)/2)*(s.l>6?15:19),y+41,s.l>6?5.5:7,'#fff',2.5);g.restore();g.beginPath();g.ellipse(x,s.y+62,96*clamp(s.up+.2,0,1),9,0,0,7);g.fillStyle='#ffd84a88';g.fill()}
  if(!drawn)me();
  if(!busy&&idle>9500){const s=cur_.find(s=>s.right);if(s)hand(s.x-cam,s.y+4)}
  // how far he still has to go
  const n=o.steps.length,w=Math.min(44,460/n);for(let k=0;k<n;k++)ball(W/2+(k-(n-1)/2)*w,view.y+58,k<i||open?14:k===i?16:11,k<i||open?'#7cf08c':k===i?'#ffd23c':'#ffffff55',5)}}}
