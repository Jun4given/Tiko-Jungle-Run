// Shared engine: drawing, touch, sound, voice, saving, and the scene switcher.
// The stage is 1180 x 760. `view` is the part of the world the screen can see, so tall screens see more above and below.
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d'),INK='#2a1420',W=1180,H=760;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,view={x:0,y:0,w:W,h:H,k:1};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t),back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},near=(p,x,y,r)=>Math.hypot(p.x-x,p.y-y)<r;
let now=0,speed=1,dpr=1;                       // now: game clock in ms
function size(){const w=innerWidth||W,h=innerHeight||H;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);view.k=Math.min(w/W,h/H);view.w=w/view.k;view.h=h/view.k;view.x=(W-view.w)/2;view.y=(H-view.h)/2}
addEventListener('resize',size);size();

/* ---------- saving on this device ---------- */
const KEY='tiko-world-1';let store={prog:{},days:{},count:true,mute:false};
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');store={...store,...s,prog:{...s.prog},days:{...s.days}}}catch{}
store.dev=store.dev||Math.random().toString(36).slice(2,8);
function keep(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
const level=n=>store.prog[n]||0;

/* ---------- pictures ---------- */
const img={},tint={};let loaded=0;const total=Object.keys(SPR).length;
for(const n in SPR){const i=new Image;i.onload=i.onerror=()=>loaded++;i.src=SPR[n][4];img[n]=i}
function spr(n,x,y,o={}){const s=SPR[n];if(!s)return;g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);const k=o.s||1;g.scale((o.flip?-1:1)*k*(o.sx||1),k*(o.sy||1));if(o.a!=null)g.globalAlpha*=o.a;g.drawImage(o.tint?shade(n,o.tint):img[n],s[0],s[1],s[2],s[3]);g.restore()}
function shade(n,c){const k=n+c;if(!tint[k]){const i=img[n],t=document.createElement('canvas');t.width=i.width;t.height=i.height;const q=t.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,t.width,t.height);tint[k]=t}return tint[k]}
function rr(x,y,w,h,r,fill,line=INK,lw=6){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=lw;g.stroke()}}
function ball(x,y,r,fill,lw=0){g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fillStyle=fill;g.fill();if(lw){g.strokeStyle=INK;g.lineWidth=lw;g.stroke()}}
function txt(s,x,y,z,c='#fff',al='center',w=.2){g.font=z+'px Lil,"Arial Rounded MT Bold",sans-serif';g.textAlign=al;g.textBaseline='alphabetic';g.lineJoin='round';if(w){g.strokeStyle=INK;g.lineWidth=z*w;g.strokeText(s,x,y+z*.04)}g.fillStyle=c;g.fillText(s,x,y)}
function sky(th){const c=SKY[th],q=g.createLinearGradient(0,view.y,0,view.y+view.h);c.forEach(([v,o])=>q.addColorStop(o,v));g.fillStyle=q;g.fillRect(view.x,view.y,view.w,view.h)}
function hills(th,y,cam=0){for(const[n,k]of[['far_',.2],['mid_',.45]]){const w=1600;let x=-(((cam*k)%w)+w)%w;while(x>view.x)x-=w;for(;x<view.x+view.w;x+=w)g.drawImage(img[n+th],x,y-760,w+1,760)}}
function land(x0,x1,y,th){const s=96;g.save();g.beginPath();g.rect(x0,y-20,x1-x0,view.y+view.h-y+40);g.clip();for(let x=Math.floor(x0/s)*s;x<x1;x+=s)for(let yy=y;yy<view.y+view.h;yy+=s)g.drawImage(img['dirt_'+th],x,yy,s+.6,s+.6);for(let x=Math.floor(x0/s)*s;x<x1;x+=s)g.drawImage(img['grass_'+th],x,y-10,s+.6,40);g.restore();g.strokeStyle=INK;g.lineWidth=6;for(const x of[x0,x1])if(x>view.x&&x<view.x+view.w){g.beginPath();g.moveTo(x,y+4);g.lineTo(x,view.y+view.h);g.stroke()}}
function panel(x,y,w,h){const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#d99a5a');q.addColorStop(1,'#a5642f');rr(x,y,w,h,30,q,INK,7);g.save();g.beginPath();g.roundRect(x,y,w,h,30);g.clip();g.strokeStyle='#8a502880';g.lineWidth=5;for(let i=y+48;i<y+h;i+=62){g.beginPath();g.moveTo(x-10,i);g.bezierCurveTo(x+w*.3,i-9,x+w*.7,i+9,x+w+10,i);g.stroke()}g.restore();rr(x+13,y+13,w-26,h-26,20,null,'#f0c58c99',4)}
function wave(y,amp,len,c,sp,line){g.beginPath();const o=calm?0:(now*sp/1000)%len;g.moveTo(view.x-len,view.y+view.h+9);for(let x=view.x-len*2-((view.x%len)+len)%len+o;x<view.x+view.w+len;x+=len/2){const u=Math.round((x-o)/(len/2))&1;g.quadraticCurveTo(x+len/4,y+(u?amp:-amp),x+len/2,y)}g.lineTo(view.x+view.w+len,view.y+view.h+9);g.closePath();g.fillStyle=c;g.fill();if(line){g.strokeStyle=INK;g.lineWidth=line;g.stroke()}}
// a pointing hand that shows what to do when he stops: hand(x,y) taps, hand(x,y,x2,y2) drags
function hand(x,y,x2,y2){const c=(now%1900)/1900;let px=x,py=y,down=c>.35&&c<.65;if(x2!=null){const q=ease(clamp((c-.15)/.6,0,1));px=x+(x2-x)*q;py=y+(y2-y)*q;down=c<.8}g.save();if(down){g.globalAlpha=.5;ball(px,py,34,'#fff')}g.globalAlpha=x2!=null&&c>.9?(1-c)*10:1;g.translate(px+4,py+(down?4:-10));g.rotate(-.35);g.beginPath();g.moveTo(-12,6);g.quadraticCurveTo(0,-14,12,6);g.lineTo(12,40);g.quadraticCurveTo(46,38,50,58);g.lineTo(44,104);g.lineTo(-8,104);g.quadraticCurveTo(-42,72,-34,58);g.quadraticCurveTo(-24,50,-12,64);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle=INK;g.lineWidth=6;g.lineJoin='round';g.stroke();g.restore()}
function tiko(p,x,y,o={}){spr(p+'_'+(o.pose||((now%3200)<150?'blink':'idle0')),x,y,o)}

/* ---------- sound ---------- */
let ac,out,mus,nb,beat=0,nextBeat=0;const raw={},clip={};let talking=null;
function wake(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();const c=ac.createDynamicsCompressor();c.connect(ac.destination);out=ac.createGain();out.gain.value=store.mute?0:.7;out.connect(c);mus=ac.createGain();mus.gain.value=.4;mus.connect(out);
 for(const k in raw)raw[k].then(b=>b&&ac.decodeAudioData(b.slice(0),d=>clip[k]=d,()=>{}))}if(ac.state!=='running')ac.resume()}catch{}}
function tone(f,d=.15,o={}){if(!ac||ac.state!=='running')return;const t=o.at||ac.currentTime+(o.wait||0),s=ac.createOscillator(),v=ac.createGain();s.type=o.type||'triangle';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(o.v||.2,t+.01);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(v).connect(o.out||out);s.start(t);s.stop(t+d+.02)}
function hiss(d=.15,o={}){if(!ac||ac.state!=='running')return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const q=nb.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1}const t=o.at||ac.currentTime+(o.wait||0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=nb;s.loop=true;f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);v.gain.setValueAtTime(o.v||.3,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(v).connect(o.out||out);s.start(t,Math.random()*.5);s.stop(t+d)}
const fx={tap:()=>tone(660,.08,{v:.14,type:'square'}),grab:()=>tone(330,.09,{to:520,v:.2}),snap:()=>{tone(520,.08,{v:.24});tone(780,.16,{v:.22,wait:.07});hiss(.05,{f:2600,v:.2})},no:()=>tone(300,.26,{to:170,v:.2}),splash:()=>{hiss(.4,{f:1000,to:200,v:.4});tone(240,.25,{to:80,v:.2})},jump:()=>tone(300,.22,{to:760,v:.2,type:'square'}),land:()=>{tone(120,.12,{to:60,v:.35,type:'sine'})},star:()=>[784,988,1319].forEach((f,i)=>tone(f,.16,{wait:i*.07,v:.17,type:'square'})),dig:()=>{hiss(.32,{f:900,to:250,v:.45});tone(90,.3,{to:60,v:.25,type:'sawtooth'})},engine:()=>tone(70,.18,{to:82,v:.12,type:'sawtooth'}),step:()=>{tone(420,.07,{v:.15,type:'square'});tone(560,.07,{v:.13,type:'square',wait:.09})},bonk:()=>{tone(200,.2,{to:80,v:.35,type:'square'});hiss(.1,{f:700,v:.3})},click:()=>{hiss(.05,{f:3000,v:.25});tone(240,.07,{v:.25})},roar:()=>{tone(110,.9,{to:60,v:.34,type:'sawtooth'});hiss(.8,{f:600,to:150,v:.3})},peep:()=>[900,1200,1000].forEach((f,i)=>tone(f,.12,{to:f*1.3,wait:i*.14,v:.18})),rumble:()=>hiss(1.1,{f:220,to:90,v:.4}),win:()=>[523,659,784,659,784,1047].forEach((f,i)=>tone(f,i==5?.6:.16,{wait:i*.12,v:.2,type:'square'}))};
const SONG={hub:[196,.15,[0,-9,4,7,-9,9,7,4,2,-9,4,-9,0,-9,-9,-9,5,-9,9,12,-9,9,7,5,7,-9,4,2,4,-9,-9,-9],[0,0,5,7]],bridge:[220,.17,[0,-9,4,-9,7,-9,4,-9,9,-9,7,-9,4,-9,-9,-9,5,-9,9,-9,7,-9,4,-9,2,-9,4,-9,0,-9,-9,-9],[0,5,0,7]],dig:[164.8,.15,[0,0,-9,7,-9,7,5,-9,4,4,-9,2,-9,2,0,-9,0,0,-9,7,-9,9,7,-9,5,4,-9,2,0,-9,-9,-9],[0,0,5,7]],robot:[261.6,.14,[0,-9,7,-9,0,-9,7,-9,4,-9,11,-9,4,-9,-9,-9,2,-9,9,-9,2,-9,9,-9,7,-9,11,-9,12,-9,-9,-9],[0,0,2,7]],gears:[196,.16,[0,4,7,4,0,4,7,4,2,5,9,5,2,5,9,5,0,4,7,12,-9,7,4,-9,5,-9,2,-9,0,-9,-9,-9],[0,2,0,7]],race:[220,.115,[0,-9,0,7,-9,7,4,-9,0,-9,0,9,-9,7,4,-9,5,-9,5,12,-9,9,5,-9,7,-9,7,11,-9,14,12,-9],[0,0,5,7]],math:[261.6,.16,[0,-9,2,-9,4,-9,5,-9,7,-9,-9,-9,4,-9,-9,-9,5,-9,4,-9,2,-9,4,-9,0,-9,-9,-9,-9,-9,-9,-9],[0,5,7,0]],abc:[220,.155,[0,-9,0,-9,7,-9,7,-9,9,-9,9,-9,7,-9,-9,-9,5,-9,5,-9,4,-9,4,-9,2,-9,2,-9,0,-9,-9,-9],[0,5,5,0]],lava:[146.8,.13,[0,-9,0,3,-9,5,-9,3,0,-9,0,3,-9,7,-9,-9,0,-9,0,3,-9,5,-9,7,8,-9,7,-9,5,-9,3,-9],[0,0,-4,-2]]};
function music(){if(!ac||ac.state!=='running'||run.on)return;if(nextBeat<ac.currentTime-.5)nextBeat=ac.currentTime+.05;const[r,sp,m,b]=SONG[scene&&scene.song]||SONG.hub;
 while(nextBeat<ac.currentTime+.2){const k=beat%32,bar=(beat>>4)%4,at=nextBeat,n=m[k],bn=r/2*2**(b[bar]/12),up=(beat>>5)%4==3?12:0;if(n>-9)tone(r*2*2**((n+up)/12),.24,{at,v:.13,out:mus});if(k%16==0||k%16==6||k%16==10)tone(bn,.26,{at,v:.26,out:mus});if(k%8==0)tone(120,.13,{at,to:42,type:'sine',v:.4,out:mus});if(k%8==4)hiss(.08,{at,f:2600,type:'highpass',v:.07,out:mus});if(k%2==1)hiss(.03,{at,f:6500,type:'highpass',v:.03,out:mus});beat++;nextBeat+=sp}}
function hush(){try{talking&&talking.stop()}catch{}talking=null}
function say(k){hush();const b=clip[k];lastSaid=now;if(!b||!ac||ac.state!=='running')return 900;talking=ac.createBufferSource();talking.buffer=b;talking.connect(out);talking.start();const v=mus.gain,t=ac.currentTime;v.cancelScheduledValues(t);v.setTargetAtTime(.13,t,.04);v.setTargetAtTime(.4,t+b.duration,.25);return b.duration*1000}
// the race, number and letter games keep their lines in one file each. prep() gets a game's lines ready before it starts, and stops if he has left by then
const PACKS=['race','math','abc'],extra={},packs={},pack=n=>packs[n]||(packs[n]=fetch('voice/'+n+'.json').then(r=>r.ok?r.json():null).catch(()=>null).then(o=>{if(!o){delete packs[n];return}for(const k in o)extra[k]=Uint8Array.from(atob(o[k]),c=>c.charCodeAt(0)).buffer}));
const prep=(n,list)=>{const s=scene;return Promise.race([wait(3500),pack(n).then(()=>Promise.all(list.map(k=>extra[k]&&ac&&!clip[k]&&new Promise(r=>ac.decodeAudioData(extra[k].slice(0),d=>{clip[k]=d;r()},r)))))]).then(()=>s===scene?0:new Promise(()=>{}))};
const talk=k=>wait(say(k)+120),praise=()=>say('yes'+Math.floor(Math.random()*5));let lastSaid=0;
function setMute(v){store.mute=v;keep();if(out)out.gain.value=v?0:.7;if(v)hush()}

/* ---------- time: tweens and particles belong to the scene, so leaving a game stops them ---------- */
let anims=[],parts=[],shake=0;
const tween=(ms,f)=>new Promise(r=>anims.push({t:0,ms:Math.max(1,ms),f,r})),wait=ms=>tween(ms,()=>{});
const puff=(x,y,n,cs,o={})=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(.4,1)*(o.v||260);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up??160),l:rnd(.5,.9),m:.9,c:cs[i%cs.length],r:rnd(5,o.r||11),g:o.g??900})}};
const GOLD=['#ffd23c','#fff3b0','#ff9f1c'];
function confetti(x=W/2,y=200){for(let i=0;i<(calm?14:46);i++)parts.push({x:x+rnd(-60,60),y,vx:rnd(-520,520),vy:rnd(-620,-120),l:2.4,m:2.4,c:pick(['#ffd23c','#4fd3d6','#ff6a5a','#7cf08c','#b99cff']),r:rnd(9,15),g:620,box:1,a:rnd(0,6),va:rnd(-9,9)})}

/* ---------- scenes ---------- */
const GAMES={};let scene=null,card=null,iris=0,irisTo=null,idle=0,cur='hub';
const NAMES={lava:'The floor is lava',race:'Race cars',math:'Number games',abc:'Letter games',bridge:'Bridge builder',dig:'Dino dig',robot:'Robot road',gears:'Gear garage',run:'Jungle run'};
function enter(n){scene&&scene.stop&&scene.stop();anims=[];parts=[];shake=0;card=null;idle=0;hush();cur=n;if(n==='run'){scene=null;startRun();return}scene=GAMES[n]();if(n!=='hub')track.begin(n);if(scene.start)scene.start()}
function go(n){if(irisTo)return;track.end();irisTo=n;iris=.001;fx.tap()}
// he finished a round: one star, then two big buttons, so there is always a good place to stop
function win(){track.done();store.prog[cur]=level(cur)+1;keep();cloud.push();fx.win();confetti();card={t:0};say('round')}
const cardBtns=()=>[['b_play',W/2+130,500,1.45,()=>go(cur)],['b_home',W/2-130,500,1.2,()=>go('hub')]];
function drawCard(){const q=clamp(card.t/420,0,1);g.fillStyle=`rgba(20,10,30,${.55*q})`;g.fillRect(view.x,view.y,view.w,view.h);g.save();g.translate(W/2,H/2-40);g.scale(back(q),back(q));g.translate(-W/2,-H/2+40);panel(W/2-290,120,580,480);
 const n=level(cur),s=clamp((card.t-350)/420,0,1);if(s>0)spr('star',W/2,250,{s:3.1*back(s),rot:calm?0:Math.sin(now/600)*.09});const row=(n-1)%5+1;for(let i=0;i<5;i++)spr(i<row?'star':'star0',W/2-120+i*60,392,{s:.78});
 for(const[b,x,y,k]of cardBtns())spr(b,x,y,{s:k*(b==='b_play'?1+.05*Math.sin(now/220):1)});g.restore()}

/* ---------- touch ---------- */
const pos=e=>({x:e.clientX/view.k+view.x,y:e.clientY/view.k+view.y,id:e.pointerId}),ptr=new Map();
const corner=()=>({hx:view.x+66,hy:view.y+66,mx:view.x+view.w-66,my:view.y+66});
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();track.touch();idle=0;if(!scene||irisTo||loaded<total)return;const p=pos(e),c=corner();
 if(card){if(card.t>700)for(const[,x,y,k,f]of cardBtns())if(near(p,x,y,72*k))return f();return}
 if(near(p,c.mx,c.my,58)){setMute(!store.mute);return}
 if(cur!=='hub'&&near(p,c.hx,c.hy,64))return go('hub');
 ptr.set(p.id,p);try{cv.setPointerCapture(p.id)}catch{}scene.down&&scene.down(p)});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;idle=0;Object.assign(p,pos(e));scene&&scene.move&&scene.move(p)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{wake();const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);Object.assign(p,n==='pointerup'?pos(e):{});scene&&scene.up&&scene.up(p)});
for(const n of['touchstart','touchmove','touchend'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
for(const n of['gesturestart','contextmenu','dblclick'])cv.addEventListener(n,e=>e.preventDefault());
addEventListener('touchend',wake);addEventListener('click',wake);
addEventListener('keydown',e=>{if(e.key==='Escape'&&scene&&cur!=='hub')go('hub')});
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();ac&&ac.suspend();track.save();cloud.push()}else ac&&ac.resume()});
addEventListener('pagehide',()=>{track.save();cloud.push()});

/* ---------- jungle run lives in its own big file and is loaded the first time he picks it ---------- */
const run={on:false,muted:()=>store.mute,exit(){this.on=false;$('r').hidden=true;cv.hidden=false;if(this.getMuted&&this.getMuted()!==store.mute)setMute(this.getMuted());track.end();enter('hub');say('back')},done(){track.done();store.prog.run=level('run')+1;keep();cloud.push()}};
function startRun(){const begin=()=>{if(cur!=='run')return;run.on=true;$('r').hidden=false;cv.hidden=true;track.begin('run');if(!run.up){run.up=true;JungleRun($('r'),run)}run.show()};
 if(window.JungleRun)return begin();const s=document.createElement('script');s.src='run/run.js';s.onload=begin;s.onerror=()=>{s.remove();cur='hub';enter('hub')};document.head.append(s)}

/* ---------- the loop ---------- */
let last=0;
function frame(ms){requestAnimationFrame(frame);const real=Math.min(50,ms-last||16),dt=real*speed;last=ms;track.tick(real);if(run.on||!$('stats').hidden)return;now+=dt;idle+=dt;
 g.setTransform(dpr*view.k,0,0,dpr*view.k,-view.x*dpr*view.k,-view.y*dpr*view.k);
 if(loaded<total||!scene){g.fillStyle='#12303f';g.fillRect(view.x,view.y,view.w,view.h);const a=now/300;g.lineWidth=16;g.lineCap='round';g.strokeStyle='#ffd23c';g.beginPath();g.arc(W/2,H/2,54,a,a+4.4);g.stroke();return}
 music();for(const a of[...anims]){a.t+=dt;a.f(Math.min(1,a.t/a.ms));if(a.t>=a.ms){const i=anims.indexOf(a);if(i>=0){anims.splice(i,1);a.r()}}}
 scene.tick&&scene.tick(dt/1000);if(card)card.t+=dt;
 g.save();if(shake>.2&&!calm){g.translate(rnd(-shake,shake),rnd(-shake,shake));shake*=.88}scene.draw();
 for(const p of parts){p.l-=dt/1000;p.vy+=p.g*dt/1000;if(p.box)p.vy=Math.min(p.vy,260);p.x+=p.vx*dt/1000;p.y+=p.vy*dt/1000;g.globalAlpha=clamp(p.l/p.m*2,0,1);if(p.box){p.a+=p.va*dt/1000;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);g.restore()}else ball(p.x,p.y,p.r,p.c)}g.globalAlpha=1;parts=parts.filter(p=>p.l>0);g.restore();
 if(card)drawCard();const c=corner();if(cur!=='hub'&&!card)spr('b_home',c.hx,c.hy,{s:.8});spr(store.mute?'b_mute':'b_snd',c.mx,c.my,{s:.72});
 if(card&&parts.length){for(const p of parts)if(p.box){g.save();g.globalAlpha=clamp(p.l/p.m*2,0,1);g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);g.restore()}}
 if(iris>0){iris+=dt/(irisTo?340:-340);if(irisTo&&iris>=1){iris=1;const n=irisTo;irisTo=null;enter(n)}iris=Math.max(0,iris);const R=Math.hypot(view.w,view.h)/2*(1-ease(clamp(iris,0,1)));g.fillStyle='#12303f';g.beginPath();g.rect(view.x-9,view.y-9,view.w+18,view.h+18);g.arc(W/2,H/2,R,0,7,true);g.fill()}
}
