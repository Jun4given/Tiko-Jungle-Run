// Play log. One entry per visit to a game: {g:game, t:start time, s:seconds of real play, d:rounds finished, x:1 if removed}
// Each day on each device is one record, saved on the device and, when the page can, to the owner's private database.
const dayOf=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const track={e:null,seen:0,mark:0,
 touch(){this.seen=performance.now()},
 begin(n){this.end();this.touch();this.e={g:n,t:Date.now(),s:0,d:0};this.kept=false},
 // time stops counting when the screen is off or nobody has touched it for a minute
 tick(ms){const e=this.e;if(!e||document.hidden||performance.now()-this.seen>60000)return;e.s+=ms/1000;this.mark+=ms;if(this.mark>10000){this.mark=0;this.save()}},
 done(){if(this.e){this.e.d++;this.save()}},
 save(){const e=this.e;if(!e||!store.count||(e.s<4&&!e.d))return;if(!this.kept){const k=dayOf(e.t);(store.days[k]=store.days[k]||[]).push(e);this.kept=true}e.s=Math.round(e.s*10)/10;keep();cloud.dirty.add(dayOf(e.t))},
 end(){this.save();this.e=null;cloud.push()}};
addEventListener('pointerdown',()=>track.touch(),true);
const joinLogs=(a,b)=>{const m=new Map();for(const e of[...a||[],...b||[]]){if(!e||typeof e.t!=='number'||!(e.g in NAMES))continue;const o=m.get(e.t);m.set(e.t,o?{g:e.g,t:e.t,s:Math.max(o.s,e.s),d:Math.max(o.d,e.d),...(o.x||e.x?{x:1}:{})}:{g:e.g,t:e.t,s:+e.s||0,d:+e.d||0,...(e.x?{x:1}:{})})}return[...m.values()].sort((p,q)=>p.t-q.t)};
// days that this device has not yet sent are remembered, so nothing is lost if he plays with no internet
const cloud={db:null,state:'wait',dirty:new Set(store.unsent||Object.keys(store.days)),busy:false,docs:{},heard:null,
 async start(){try{this.db=window.claude&&claude.use?await claude.use('db'):null}catch{this.db=null}if(!this.db){this.state='local';this.heard&&this.heard();return}this.state='on';
  try{const s=await this.db.doc('save/main').get();if(s.exists&&!s.metadata?.fromCache){const p=s.data().prog||{};for(const k in NAMES)store.prog[k]=Math.max(level(k),+p[k]||0);keep()}this.read=!s.metadata?.fromCache}catch{this.state='local'}
  try{this.db.collection('days').onSnapshot(q=>{this.docs={};for(const d of q.docs)this.docs[d.id]=d.data();this.heard&&this.heard()},()=>{this.state='local';this.heard&&this.heard()})}catch{}this.push()},
 async push(){store.unsent=[...this.dirty];keep();if(!this.db||this.busy||!this.dirty.size&&!this.prog())return;this.busy=true;
  try{for(const k of[...this.dirty]){this.dirty.delete(k);const ref=this.db.doc(`days/${k}_${store.dev}`);try{const s=await ref.get(),log=joinLogs(store.days[k],s.exists?s.data().log:[]);await ref.set({day:k,dev:store.dev,log});this.state='on';const live=track.e;store.days[k]=log.map(e=>live&&e.t===live.t?Object.assign(live,{x:e.x}):e)}catch(e){this.dirty.add(k);this.state='local';break}}
   if(this.read&&this.prog()){const ref=this.db.doc('save/main'),s=await ref.get(),o=s.exists?s.data().prog||{}:{};for(const k in NAMES)store.prog[k]=Math.max(level(k),+o[k]||0);const p=JSON.stringify(store.prog);await ref.set({prog:JSON.parse(p)});this.sent=p}}catch{}
  this.busy=false;store.unsent=[...this.dirty];keep()},
 prog(){return this.sent!==JSON.stringify(store.prog)},
 // every play from every device, newest first
 all(){const by={};for(const id in this.docs){const d=this.docs[id];by[id]=Array.isArray(d.log)?d.log:[]}for(const k in store.days){const id=`${k}_${store.dev}`;by[id]=joinLogs(by[id],store.days[k])}return Object.entries(by).flatMap(([id,l])=>l.filter(e=>!e.x&&e.g in NAMES).map(e=>({...e,id}))).sort((a,b)=>b.t-a.t)},
 async remove(e){const k=e.id.split('_')[0],mine=(store.days[k]||[]).find(o=>o.t===e.t);if(mine){mine.x=1;keep();this.dirty.add(k);return this.push()}
  const d=this.docs[e.id];if(d){const log=d.log.map(o=>o.t===e.t?{...o,x:1}:o);this.docs[e.id]={...d,log};try{await this.db.doc('days/'+e.id).set({...d,log})}catch{}}}};
setInterval(()=>cloud.push(),30000);
