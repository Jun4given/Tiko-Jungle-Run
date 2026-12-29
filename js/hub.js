// The map he sees first: six big pictures, and a grown-up button that needs a long press.
GAMES.hub=()=>{const list=['lava','bridge','dig','robot','gears','run'];let hold=0,holding=null,pressed=null;
 const spots=()=>{const tall=view.h>view.w*1.02,c=tall?2:3,dx=tall?450:330,dy=tall?Math.min(430,(view.h-330)/3):Math.min(312,(view.h-170)/2),s=tall?Math.min(1.5,dy/300):Math.min(1.12,dy/272),y0=tall?view.y+250+dy*.42:view.y+158+dy*.4;return list.map((n,i)=>({n,x:W/2+(i%c-(c-1)/2)*dx,y:y0+Math.floor(i/c)*dy,s}))};
 const gear=()=>({x:view.x+view.w-70,y:view.y+view.h-70});
 return{song:'hub',
 tick(dt){if(holding){hold+=dt/1.5;if(hold>=1){hold=0;holding=null;ptr.clear();openStats()}}else hold=Math.max(0,hold-dt*3)},
 down(p){const q=gear();if(near(p,q.x,q.y,64)){holding=p.id;return}const s=spots().find(s=>near(p,s.x,s.y,118*s.s));if(!s&&!pressed)say('hello');if(s&&!pressed){pressed=s.n;fx.star();const l=say('n_'+s.n);tween(clamp(l*.55,350,900),()=>{}).then(()=>go(s.n))}},
 up(p){if(p.id===holding)holding=null},move(p){const q=gear();if(p.id===holding&&!near(p,q.x,q.y,90))holding=null},
 draw(){sky('jungle');const gy=view.y+view.h-96;hills('jungle',gy+34);land(view.x-9,view.x+view.w+9,gy,'jungle');
  const tz=Math.min(92,view.w/9);txt('Tiko World',W/2,view.y+36+tz*.66,tz,'#ffd23c');
  for(const[i,s]of spots().entries()){const b=calm?0:Math.sin(now/700+i)*5,k=s.s*(pressed===s.n?1.1+.04*Math.sin(now/60):1);spr('n_'+s.n,s.x,s.y+b,{s:k});txt(NAMES[s.n],s.x,s.y+b+134*s.s,Math.max(30,32*s.s));const n=level(s.n);if(n){spr('star',s.x+82*s.s,s.y+b-78*s.s,{s:1*s.s});txt(n>99?'99':n,s.x+82*s.s,s.y+b-66*s.s,30*s.s)}}
  if(view.w/view.h>1.05){spr('fern',view.x+70,gy+4,{s:.8})}
  const q=gear();g.save();g.translate(q.x,q.y);ball(0,0,40,'#12303fcc',5);g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++)for(const[o,r]of[[-.3,17],[-.17,24],[.17,24],[.3,17]]){const a=(i+o)/8*6.2832;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();ball(0,0,8,'#12303f');if(hold>0){g.beginPath();g.arc(0,0,48,-1.57,-1.57+hold*6.283);g.strokeStyle='#ffd23c';g.lineWidth=10;g.stroke()}g.restore();txt(hold>0?'Keep holding':'Parents: hold',q.x-54,q.y+48,24,'#fff','right',.24)}}};
