// node build-run.js  ->  ../run/run.js   (run build.js first)
// Takes the finished Jungle Run page as it is and wraps it so it can live inside Tiko World.
const fs=require('fs'),src=fs.readFileSync(__dirname+'/../run/jungle-run.html','utf8');
let js=[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const swap=(a,b)=>{if(js.split(a).length!==2)throw Error('expected exactly once: '+a);js=js.replace(a,()=>b)};
swap("document.getElementById('c')",'cv_');
swap('function frame(now){requestAnimationFrame(frame);','function frame(now){requestAnimationFrame(frame);if(!api.on){last=now;return}');
swap("if(near(p,[50,50],48))return go(()=>mode='title')","if(near(p,[50,50],48))return go(()=>api.exit())");
swap("let mode='title'","let mode='map'");
swap("document.addEventListener(n,e=>e.preventDefault(),{passive:false})","cv.addEventListener(n,e=>e.preventDefault(),{passive:false})");
swap("addEventListener('keydown',e=>{audio();","addEventListener('keydown',e=>{if(!api.on)return;audio();");
swap("for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{audio();","for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(!api.on)return;audio();");
swap("if(LV.boss)result.stars=","api.done();if(LV.boss)result.stars=");
swap('const hot=window.claude&&claude.hot;','const hot=null;');
swap('window.__t={','api.getMuted=()=>muted;api.show=()=>{mode="map";paused=false;wipe=1;size();if(muted!==api.muted())mute()};window.__t={');
fs.writeFileSync(__dirname+'/../run/run.js','// built by source/build-run.js from Tiko Jungle Run\nwindow.JungleRun=function(cv_,api){\n'+js+'\n};\n');
console.log((fs.statSync(__dirname+'/../run/run.js').size/1e6).toFixed(2)+' MB');
