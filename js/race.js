// Race cars: he drags his car anywhere on the road with a finger. Three rivals, and every place gets a cheer.
const WHEELS={racer:[72,30],truck:[76,44],buggy:[80,35],bot:[72,30],dino:[76,44],lava:[80,35]};
function carPic(n,x,y,k,roll=0,rot=0,bob=0){const[a,r]=WHEELS[n];g.save();g.translate(x,y);g.scale(k,k);g.rotate(rot);spr('car_'+n,0,bob);for(const s of[-a,a])spr('tyre',s,-r,{s:r/37,rot:roll/r});g.restore()}
const TRACKS=[{sky:'jungle',road:'#697089',curb:['#ff5a4a','#fff'],side:'#5cbf4e',dark:'#3f9a3c',mess:'mud',deco:['fern','rock']},{sky:'cave',road:'#4d4766',curb:['#ffb52e','#3a2a4a'],side:'#ff8a1f',dark:'#e8491a',mess:'pit',deco:['rock','stone2']},{sky:'dusk',road:'#7d6272',curb:['#ffd23c','#a83c5a'],side:'#eda75c',dark:'#c97a3c',mess:'mud',deco:['rock','fern']},{sky:'night',road:'#434c74',curb:['#4fd3d6','#fff'],side:'#2f7a68',dark:'#1f5a50',mess:'pit',deco:['fern','rock']}];
let edge=.75; // how far ahead the rivals try to stay: more after he wins, less after he comes in last
GAMES.race=()=>{const lv=level('race'),T=TRACKS[lv%4],V=440+Math.min(6,lv)*26,L=V*36,RT=378,RB=708,LANES=[456,566,676],YT=436,YB=692,HOME=330;
 const me={n:'racer',x:HOME,y:566,z:0,vz:0,tx:HOME,ty:566,roll:0,rot:0};let mode='pick',cam=0,C=0,boost=0,slow=0,skill=0,stars=0,finger=null,moved=false,place=0,lights=0,told={},over=0,ends=[],items=[],spin=0,rise=0;
 const foes=[['bot',640,456],['dino',470,676],['lava',290,456]].map(([n,aim,y],i)=>({n,aim:aim*edge,y,y0:y,x:HOME+[290,270,-215][i],roll:0,v:0,w:i*2.1,push:0}));
 // the road ahead: stars, green speed arrows, ramps, and things to steer around
 {const plan=[];while(plan.length<30)plan.push(...mix(['stars','zoom','mess','ramp','cones','zoom','stars','mess']));let x=1150;const add=(k,x,y,o={})=>items.push({k,x,y,...o});
  for(const p of plan){if(x>L-900)break;const a=mix([0,1,2]),y=LANES[a[0]],y2=LANES[a[1]],y3=LANES[a[2]];
   if(p==='stars'){for(let i=0;i<6;i++)add('star',x+i*92,y+(y2-y)*ease(i/5));x+=760}
   if(p==='zoom'){add('zoom',x,y);for(let i=1;i<4;i++)add('star',x+150+i*92,y);x+=780}
   if(p==='mess'){add(T.mess,x,y);if(lv>0)add(T.mess,x+150,y2);for(let i=0;i<4;i++)add('star',x-60+i*92,y3);x+=lv>2?620:720}
   if(p==='cones'){add('cone',x,y);add('cone',x+(lv>1?130:0),y2);for(let i=0;i<3;i++)add('star',x-20+i*92,y3);x+=lv>2?600:700}
   if(p==='ramp'){add('ramp',x,y);for(let i=0;i<4;i++)add('star',x+130+i*(V*.17),y,{z:70+Math.sin((i+.7)/4.4*3.14)*88});x+=820}}}
 const deco=[...Array(Math.ceil(L/520)+4)].map((_,i)=>({k:pick(T.deco),x:i*520+rnd(-90,90)}));
 const wx=()=>cam+me.x,once=(k,l)=>{if(!told[k]){told[k]=1;say(l||k)}};
 const count=async()=>{mode='grid';await wait(350);if(lv<2)await talk('rc_start');for(const n of[3,2,1]){lights=4-n;tone(330,.2,{v:.2,type:'square'});say('c'+n);await wait(820)}lights=4;tone(660,.5,{v:.24,type:'square'});say('rc_go');mode='race';C=V*.5;idle=0;await wait(900);lights=0};
 const steer=p=>{me.tx=clamp(p.x,170,W-250);me.ty=clamp(p.y+30,YT,YB)};
 const finish=async()=>{mode='end';place=foes.filter(f=>f.fin||f.x>wx()).length+1;ends=[...foes].sort((a,b)=>b.x-a.x).map(f=>f.n);ends.splice(place-1,0,me.n);edge=clamp(edge*[1.25,1,.85,.7][place-1],.5,1.6);fx.win();confetti(me.x+80,me.y-160);await wait(1500);await tween(340,q=>over=q);mode='podium';over=0;rise=0;if(place===1)confetti();const l=say('rc_p'+place);tween(700,q=>rise=q);tween(2600,q=>spin=q);await wait(Math.max(2700,l+300));win()};
 const hit=f=>{f.hit=true;puff(f.x-cam,f.y-20,8,f.k==='pit'?['#ffd23c','#ff6414']:['#8a5a3a','#c08a5c'],{v:240})};
 return{song:'race',dbg:{me,foes,items,L,get cam(){return cam},get mode(){return mode},get place(){return place},get skill(){return skill},get stars(){return stars}},
 async start(){await prep('race',['rc_pick','rc_start','rc_go','rc_zoom','rc_mud','rc_hot','rc_end','rc_p1','rc_p2','rc_p3','rc_p4']);say('rc_pick')},
 down(p){if(mode==='pick'){const i=['racer','truck','buggy'].findIndex((_,i)=>Math.abs(p.x-(W/2+(i-1)*360))<180&&Math.abs(p.y-470)<230);if(i>=0){me.n=['racer','truck','buggy'][i];fx.star();puff(W/2+(i-1)*360,430,18,GOLD,{v:340});count()}else say('rc_pick');return}finger=p.id;moved=true;steer(p)},
 move(p){if(p.id===finger)steer(p)},up(p){if(p.id===finger){finger=null;me.tx=HOME}},
 tick(dt){if(mode==='pick'){if(idle>8000){idle=0;say('rc_pick')}return}if(mode==='podium')return;
  const oy=me.y;me.x+=(me.tx-me.x)*Math.min(1,dt*6);me.y+=(me.ty-me.y)*Math.min(1,dt*9);me.rot=me.z>0?-clamp(me.vz/2600,-.2,.22):clamp((me.y-oy)*.018,-.13,.13);
  if(mode==='grid'){for(const f of foes)f.roll=0;return}
  boost=Math.max(0,boost-dt);slow=Math.max(0,slow-dt);const want=mode==='end'?V*.75:V*(boost>0?1.55:slow>0?.5:1);C+=(want-C)*Math.min(1,dt*(boost>0?6:3));cam+=C*dt;me.roll+=C*dt;
  if(me.z>0||me.vz>0){me.z+=me.vz*dt;me.vz-=1500*dt;if(me.z<=0){me.z=me.vz=0;fx.land();puff(me.x-60,me.y,8,['#fff','#d9d0e0'],{v:180,up:60})}}
  for(const f of foes){f.w+=dt;const gap=mode==='end'?f.x-cam-HOME:f.aim-Math.min(780,skill)+Math.sin(f.w*.9)*36,v=mode==='end'?V*.75:V+clamp((cam+HOME+gap-f.x)*.9,-280,280);f.x+=v*dt;f.roll+=v*dt;f.push*=1-Math.min(1,dt*1.4);
   const ob=items.find(o=>(o.k===T.mess||o.k==='cone'||o.k==='ramp')&&!o.hit&&o.x>f.x-40&&o.x<f.x+330&&Math.abs(o.y-f.y0)<50);f.y+=((ob?f.y0+(f.y0>560?-84:f.y0<500?84:f.w%2>1?84:-84):f.y0)+Math.sin(f.w)*9+f.push-f.y)*Math.min(1,dt*2.6);f.y=clamp(f.y,YT,YB);
   if(mode==='race'&&me.z<30&&Math.abs(f.x-wx())<175&&Math.abs(f.y-me.y)<38&&Math.abs(f.push)<20){f.push=(f.y>=me.y?1:-1)*(f.y>=me.y?(YB-f.y>50?90:-150):(f.y-YT>50?90:-150));fx.bonk();shake=6}
   if(f.x>L&&!f.fin)f.fin=true}
  if(mode!=='race')return;const X=wx();
  for(const o of items){if(o.hit||o.x<X-260||o.x>X+260)continue;const dx=Math.abs(o.x-X),dy=Math.abs(o.y-me.y);
   if(o.k==='star'){if(dx<96&&(o.z?me.z>24&&dy<120:dy<62&&me.z<70)){o.hit=true;stars++;skill+=9;tone(784+(stars%5)*110,.12,{v:.16,type:'square'});puff(o.x-cam,o.y-40-(o.z||0),5,GOLD,{v:190})}}
   else if(o.k==='ramp'){if(o.x-X<70&&o.x-X>-30&&dy<52&&me.z<=0){o.hit=true;me.vz=620;me.z=1;skill+=30;fx.jump()}}
   else if(me.z>16)continue;
   else if(o.k==='zoom'){if(dx<110&&dy<48){o.hit=true;boost=1.15;slow=0;skill+=65;tone(260,.5,{to:1040,v:.2,type:'sawtooth'});hiss(.5,{f:600,to:3000,v:.2});once('rc_zoom')}}
   else if(o.k==='cone'){if(dx<92&&dy<40){o.hit=true;o.fly=0;o.vy=me.y>o.y?-1:1;slow=.35;skill-=30;fx.bonk();shake=7}}
   else if(dx<100&&dy<40){hit(o);slow=.8;boost=0;skill-=45;o.k==='pit'?fx.splash():hiss(.3,{f:500,to:160,v:.4});o.k==='pit'?once('rc_hot'):once('rc_mud')}}
  for(const o of items)if(o.fly!=null)o.fly+=dt;
  if(boost>0&&!calm&&Math.random()<.6)parts.push({x:me.x-120,y:me.y-26-me.z,vx:rnd(-380,-160),vy:rnd(-50,40),l:.4,m:.4,c:pick(['#ffd23c','#ff7a1a','#fff3b0']),r:rnd(7,14),g:0});
  if(X>L*.84)once('rc_end');if(!moved&&idle>5200){idle=-4000;say('rc_start')}if(X+130>L)finish()},
 draw(){if(mode==='pick')return this.pick();if(mode==='podium')return this.podium();
  sky(T.sky);hills(T.sky,RT-14,cam*.55);const vb=view.y+view.h+9;g.fillStyle=T.side;g.fillRect(view.x-9,RT-46,view.w+18,vb-RT+46);g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(view.x-9,RT-46);g.lineTo(view.x+view.w+9,RT-46);g.stroke();
  const st=(y,h,step,w,c)=>{g.fillStyle=c;for(let x=view.x-(((cam-view.x*0)%step)+step)%step-step;x<view.x+view.w+step;x+=step)g.fillRect(x,y,w,h)};
  st(RT-30,8,190,90,T.dark);st(RT-14,6,260,120,T.dark);st(RB+34,9,230,120,T.dark);if(vb>800)for(let y=RB+84;y<vb;y+=56)st(y,10,250+(y%3)*40,110,T.dark);
  for(const d of deco){const x=d.x-cam;if(x>view.x-200&&x<view.x+view.w+200)spr(d.k,x,RT-20,{s:.86})}
  g.fillStyle=INK;g.fillRect(view.x-9,RT-6,view.w+18,RB-RT+30);g.fillStyle=T.curb[1];g.fillRect(view.x-9,RT,view.w+18,18);g.fillRect(view.x-9,RB,view.w+18,18);st(RT,18,120,60,T.curb[0]);st(RB,18,120,60,T.curb[0]);g.fillStyle=T.road;g.fillRect(view.x-9,RT+18,view.w+18,RB-RT-18);g.fillStyle='#00000022';g.fillRect(view.x-9,RT+18,view.w+18,10);st(505,8,170,84,'#ffffffaa');st(617,8,170,84,'#ffffffaa');
  for(const X of[HOME+440,L]){const x=X-cam;if(x>view.x-80&&x<view.x+view.w+80)for(let r=0;r<11;r++)for(let c=0;c<3;c++){g.fillStyle=(r+c)&1?'#1c1626':'#fff';g.fillRect(x+c*22,RT+18+r*28.4,22,28.4)}}
  const on=x=>x>view.x-160&&x<view.x+view.w+160,z=y=>.8+(y-YT)/(YB-YT)*.2;
  for(const o of items){const x=o.x-cam;if(on(x)&&(o.k==='mud'||o.k==='pit'||o.k==='zoom'))spr(o.k,x,o.y-8,{s:o.k==='zoom'&&!calm&&!o.hit?1+.05*Math.sin(now/110):1,sx:o.k!=='zoom'&&o.hit?1.1:1})}
  const list=[...items.filter(o=>on(o.x-cam)&&(o.k==='cone'||o.k==='ramp'||o.k==='star'&&!o.hit)&&!(o.fly>1)).map(o=>[o.k==='ramp'?o.y-60:o.y,()=>{const x=o.x-cam;if(o.k==='star'){if(!o.z){g.globalAlpha=.25;g.beginPath();g.ellipse(x,o.y+4,24,7,0,0,7);g.fillStyle='#000';g.fill();g.globalAlpha=1}spr('star',x,o.y-40-(o.z||0)+(calm?0:Math.sin(now/200+o.x)*4),{s:.95,sx:calm?1:.75+.25*Math.cos(now/260+o.x)})}else if(o.fly!=null)spr('cone',x+o.fly*560,o.y-Math.sin(Math.min(1,o.fly)*3.14)*190+o.fly*60*o.vy,{rot:o.fly*9});else spr(o.k,x,o.y+(o.k==='ramp'?24:0),{s:o.k==='ramp'?1.1:1})}]),
   ...foes.filter(f=>on(f.x-cam)).map(f=>[f.y,()=>{const x=f.x-cam,k=z(f.y);g.globalAlpha=.3;g.beginPath();g.ellipse(x,f.y+2,130*k,13,0,0,7);g.fillStyle='#000';g.fill();g.globalAlpha=1;carPic(f.n,x,f.y,k,f.roll,0,calm?0:Math.sin(f.roll/34)*2)}]),
   [me.y+1,()=>{const k=z(me.y)*1.04;g.globalAlpha=.3;g.beginPath();g.ellipse(me.x,me.y+2,(130-me.z*.25)*k,13,0,0,7);g.fillStyle='#000';g.fill();g.globalAlpha=1;if(finger!=null&&mode==='race'){g.globalAlpha=.35;g.beginPath();g.ellipse(me.x,me.y,150,24,0,0,7);g.strokeStyle='#fff';g.lineWidth=6;g.stroke();g.globalAlpha=1}carPic(me.n,me.x,me.y-me.z,k,me.roll,me.rot,calm?0:Math.sin(me.roll/30)*2)}]].sort((a,b)=>a[0]-b[0]);for(const[,f]of list)f();
  const fx_=L-cam+33;if(on(fx_)||on(fx_-200)){for(const y of[RT-4])rr(fx_-12,y-250,24,256,6,'#e3e8f0',INK,6);rr(fx_-90,RT-300,180,74,14,'#ff5a4a',INK,6);for(let r=0;r<2;r++)for(let c=0;c<7;c++){g.fillStyle=(r+c)&1?'#1c1626':'#fff';g.fillRect(fx_-77+c*22,RT-285+r*22,22,22)}}
  if(boost>0&&!calm){g.strokeStyle='#ffffff88';g.lineWidth=6;g.lineCap='round';g.beginPath();for(let i=0;i<9;i++){const y=RT-180+i*62,x=view.x+view.w-((now*2.4+i*397)%(view.w+300));g.moveTo(x,y);g.lineTo(x+150,y)}g.stroke()}
  this.hud();if(over){g.fillStyle=`rgba(18,48,63,${over})`;g.fillRect(view.x,view.y,view.w,view.h)}
  if(!moved&&mode!=='end')hand(me.x+20,me.y-30,me.x+60,me.y>560?LANES[0]-20:LANES[2]-20)},
 hud(){const x0=W/2-300,y=view.y+54,w=600,X=wx(),p=v=>x0+w*clamp(v/L,0,1);rr(x0-14,y-13,w+28,26,13,'#12303fcc',INK,5);rr(x0-6,y-6,Math.max(12,w*clamp(X/L,0,1)+6),12,6,'#7cf08c',null);for(let r=0;r<4;r++)for(let c=0;c<2;c++){g.fillStyle=(r+c)&1?'#1c1626':'#fff';g.fillRect(x0+w-4+c*9,y-18+r*9,9,9)}for(const f of foes)carPic(f.n,p(f.x),y+12,.24);carPic(me.n,p(X),y+14,.34);
  if(mode==='race'&&!lights){const n=foes.filter(f=>f.x>X).length;txt(['1st','2nd','3rd','4th'][n],view.x+view.w-190,view.y+94,74,['#ffd23c','#e3e8f0','#ff9b3d','#fff'][n])}
  if(lights){rr(W/2-170,120,340,112,30,'#2a2438',INK,7);for(let i=0;i<3;i++)ball(W/2+(i-1)*100,176,38,lights===4?'#5cff7a':i<lights?['#ff4a4a','#ff9b2c','#ffd23c'][i]:'#4a4258',6);if(lights<4)txt(4-lights,W/2+250,232,150,'#fff')}},
 pick(){sky(T.sky);hills(T.sky,610);land(view.x-9,view.x+view.w+9,580,T.sky==='night'?'jungle':T.sky);['racer','truck','buggy'].forEach((n,i)=>{const x=W/2+(i-1)*360,b=calm?0:Math.sin(now/420+i*2)*3;rr(x-150,556,300,44,20,['#ff7a6a','#5fb4ff','#ffe04a'][i],INK,6);carPic(n,x,560,1.28,0,0,b);if(Math.floor(now/900)%3===i){spr('star',x-128,300+b*2,{s:.7});spr('star',x+128,330-b*2,{s:.5})}});if(idle>4000)hand(W/2+(Math.floor(now/1900)%3-1)*360,470)},
 podium(){sky(T.sky);hills(T.sky,664);land(view.x-9,view.x+view.w+9,640,T.sky==='night'?'jungle':T.sky);const P=[[W/2,240,'#ffd23c'],[W/2-300,160,'#e3e8f0'],[W/2+300,100,'#ff9b3d']];P.forEach(([x,h,c],i)=>{const u=back(clamp(rise*1.3-i*.1,0,1)),y=644-h*u,n=ends[i],mine=n===me.n,j=mine&&!calm?Math.abs(Math.sin(spin*16))*34*(1-spin*.5):0;rr(x-145,y,290,h*u+4,14,c,INK,7);if(u>.5)txt(i+1,x,y+Math.min(h*u-14,96),92,'#fff');carPic(n,x,y-2-j,mine?1.1:.92,0,0,0);if(mine&&i===0)spr('cup',x+190,y-60-j,{s:1.05*u})});
  if(place===4)carPic(me.n,W/2,734,1.1,0,0,calm?0:-Math.abs(Math.sin(now/200))*6)}}};
