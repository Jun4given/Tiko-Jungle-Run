// Robot road: line up arrow cards, press go, and the robot does exactly what the cards say. First coding.
GAMES.robot=()=>{const n=level('robot'),CO=5,RO=3,TW=124,TH=108,gx=c=>W/2+(c-2)*TW,gy=r=>150+r*TH,D={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]};
 // [start, star, arrows he gets, crates]
 const SET=[[[1,1],[3,1],['right']],[[0,1],[3,1],['right']],[[1,0],[2,1],['right','down']],[[1,0],[3,1],['right','down']],[[1,2],[3,1],['up','right'],[[2,2]]],[[3,0],[1,1],['left','down'],[[2,0]]],[[0,1],[3,1],['up','right','down'],[[1,1]]],[[4,2],[2,0],['left','up'],[[4,0]]]];
 const dist=(a,b,bad)=>{const q=[[...a,0]],s={[a]:1};while(q.length){const[c,r,d]=q.shift();if(c===b[0]&&r===b[1])return d;for(const k in D){const x=c+D[k][0],y=r+D[k][1];if(x<0||y<0||x>=CO||y>=RO||s[[x,y]]||bad.some(o=>o[0]===x&&o[1]===y))continue;s[[x,y]]=1;q.push([x,y,d+1])}}return 99};
 let lv=SET[n];if(!lv){const want=n%3===0?5:n%3===1?3:4;for(;;){const a=[Math.floor(rnd(0,5)),Math.floor(rnd(0,3))],b=[Math.floor(rnd(0,5)),Math.floor(rnd(0,3))],bad=[];for(let i=0;i<3;i++){const o=[Math.floor(rnd(0,5)),Math.floor(rnd(0,3))];if(String(o)!==String(a)&&String(o)!==String(b))bad.push(o)}if(dist(a,b,bad)===want){lv=[a,b,['left','up','down','right'],bad];break}}}
 const[A,Z,arrows,bad=[]]=lv,need=dist(A,Z,bad),cards=[];let bot={x:gx(A[0]),y:gy(A[1]),pose:null,j:0},at=-1,busy=true,badCard=-1,got=0,trail=[];
 const SY=506,sx=i=>W/2+(i-(need-1)/2)*122,CY=656,keys=()=>{const w=arrows.length*150+230,x=W/2-w/2;return[...arrows.map((a,i)=>({a,x:x+75+i*150,y:CY})),{go:1,x:x+arrows.length*150+115,y:CY}]};
 const walk=async()=>{busy=true;badCard=-1;trail=[];say('r_go');fx.peep();await wait(650);let c=[...A],d0=need;
  for(let i=0;i<cards.length;i++){at=i;const k=cards[i].a,x=c[0]+D[k][0],y=c[1]+D[k][1],out=x<0||y<0||x>=CO||y>=RO,box=bad.some(o=>o[0]===x&&o[1]===y),x0=bot.x,y0=bot.y;bot.flip=k==='left';
   if(out||box){await tween(230,q=>{bot.x=x0+D[k][0]*44*q;bot.y=y0+D[k][1]*38*q});fx.bonk();shake=8;bot.pose='ow';puff(bot.x+D[k][0]*40,bot.y-40,9,['#fff','#ffe14d'],{v:240});badCard=i;say('r_bonk');await tween(320,q=>{bot.x=x0+D[k][0]*44*(1-q);bot.y=y0+D[k][1]*38*(1-q)});await wait(1300);return reset(i)}
   fx.step();trail.push([x0,y0]);await tween(520,q=>{const e=ease(q);bot.x=x0+(gx(x)-x0)*e;bot.y=y0+(gy(y)-y0)*e;bot.pose=Math.floor(q*4)%2?'r1':'r2';bot.j=Math.sin(q*Math.PI)*12});bot.pose=null;c=[x,y];const d=dist(c,Z,bad);if(d>=d0&&badCard<0)badCard=i;d0=Math.min(d,d0);
   if(c[0]===Z[0]&&c[1]===Z[1]){at=-1;badCard=-1;fx.star();puff(bot.x,bot.y-60,20,GOLD,{v:380});say('r_win');bot.pose='yay';await tween(1800,q=>{got=Math.min(1,q*3);bot.j=Math.abs(Math.sin(q*12.6))*34});return win()}await wait(110)}
  at=-1;if(badCard<0){say('r_more');bot.pose='blink';await wait(1500);return reset(cards.length)}say('r_bonk');fx.no();bot.pose='ow';await wait(1500);reset(badCard)};
 // go back to the start and take away only the cards from the first mistake on
 const reset=async i=>{at=-1;const x0=bot.x,y0=bot.y;bot.pose=null;cards.splice(i);badCard=-1;trail=[];await tween(420,q=>{const e=ease(q);bot.x=x0+(gx(A[0])-x0)*e;bot.y=y0+(gy(A[1])-y0)*e;bot.j=Math.sin(q*Math.PI)*40});bot.j=0;bot.flip=false;busy=false;idle=0};
 const ghost=()=>{let c=[...A];const o=[];for(const k of cards){const x=c[0]+D[k.a][0],y=c[1]+D[k.a][1];if(x<0||y<0||x>=CO||y>=RO)break;c=[x,y];o.push(c)}return o};
 // the next right card, for the hint hand
 const good=()=>{const c=ghost().at(-1)||A,d=dist(c,Z,bad);return Object.keys(D).find(k=>{const o=[c[0]+D[k][0],c[1]+D[k][1]];return o[0]>=0&&o[1]>=0&&o[0]<CO&&o[1]<RO&&!bad.some(b=>String(b)===String(o))&&dist(o,Z,bad)<d})};
 const S={song:'robot',dbg:{keys,good,get cards(){return cards},get busy(){return busy},need},
 async start(){await wait(500);busy=false;say('r_start')},
 tick(){if(!busy&&idle>10000){idle=3500;say('r_start')}},
 down(p){if(busy)return;for(const k of keys()){if(k.go){if(Math.abs(p.x-k.x)<112&&Math.abs(p.y-k.y)<72&&cards.length)return walk()}else if(near(p,k.x,k.y,74)){if(cards.length>=need){fx.no();return}const c={a:k.a,x:k.x,y:k.y,s:1.1},i=cards.length;cards.push(c);fx.tap();say('r_'+k.a);tween(240,q=>{const e=ease(q);c.x=k.x+(sx(i)-k.x)*e;c.y=k.y+(SY-k.y)*e-Math.sin(q*Math.PI)*30;c.s=1.1-.12*e}).then(()=>fx.click());return}}
  const i=cards.findIndex((c,i)=>near(p,sx(i),SY,62));if(i>=0){cards.splice(i,1);cards.forEach((c,j)=>{c.x=sx(j)});fx.no()}},
 draw(){const q=g.createLinearGradient(0,view.y,0,view.y+view.h);q.addColorStop(0,'#2b2a6e');q.addColorStop(1,'#6a5fd0');g.fillStyle=q;g.fillRect(view.x,view.y,view.w,view.h);for(let i=0;i<46;i++){const a=(i*397.7)%view.w,b=(i*223.3)%view.h,t=calm?.6:.4+.5*Math.abs(Math.sin(now/900+i));g.globalAlpha=t;ball(view.x+a,view.y+b,i%5?2.5:4.5,'#fff3c4')}g.globalAlpha=1;
  rr(gx(0)-TW/2-20,gy(0)-TH/2-18,TW*5+40,TH*3+40,34,'#191a4a',INK,8);
  for(let r=0;r<RO;r++)for(let c=0;c<CO;c++)spr(c===Z[0]&&r===Z[1]?'tileg':(r+c)%2?'tile1':'tile0',gx(c),gy(r),{s:1.12});
  if(!busy)for(const[c,r]of ghost())ball(gx(c),gy(r),15,'#2f7fe0aa');for(const[x,y]of trail)ball(x,y,11,'#ffffffbb');
  const things=[...bad.map(([c,r])=>({y:gy(r)+30,f:()=>spr('crate',gx(c)-46,gy(r)-52,{s:1.42})})),{y:gy(Z[1])+20,f:()=>{if(got<1)spr('star',gx(Z[0]),gy(Z[1])-6-got*110,{s:1.25*(1-got*.4)+(calm?0:.07*Math.sin(now/260)),a:1-got})}},{y:bot.y+34,f:()=>{g.globalAlpha=.3;g.beginPath();g.ellipse(bot.x,bot.y+34,38,10,0,0,7);g.fillStyle='#000';g.fill();g.globalAlpha=1;spr('bot_'+(bot.pose||(now%3400<150?'blink':'idle')),bot.x,bot.y+34-bot.j,{s:.6,flip:bot.flip})}}];things.sort((a,b)=>a.y-b.y).forEach(t=>t.f());
  for(let i=0;i<need;i++)if(!cards[i])spr('card_slot',sx(i),SY,{s:.98,a:i===cards.length&&!busy?.7+.3*Math.sin(now/250):.55});
  cards.forEach((c,i)=>{const on=at===i,b=badCard===i&&busy&&at!==i||badCard===i&&bot.pose==='ow';if(on)ball(c.x,c.y,72,'#ffd23c99');if(b)ball(c.x,c.y,72,'#ff5a4aaa');spr('card_'+c.a,c.x+(b?Math.sin(now/40)*6:0),c.y-(on?10:0),{s:c.s*(on?1.12:1)})});
  for(const k of keys()){if(k.go){const on=cards.length&&!busy,s=cards.length===need&&on?1.06+.05*Math.sin(now/180):1;g.globalAlpha=on?1:.45;spr('go',k.x,k.y,{s});txt('GO',k.x,k.y+21,62*s);g.globalAlpha=1}else spr('card_'+k.a,k.x,k.y,{s:1.12,a:busy||cards.length>=need?.5:1})}
  if(!busy&&idle>4500){const k=cards.length>=need?keys().at(-1):keys().find(k=>k.a===good());if(k)hand(k.x,k.y+6)}}};return S};
