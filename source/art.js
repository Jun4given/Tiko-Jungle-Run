// Drawing kit: every sprite is an SVG string, bold dark outline + soft shading.
const INK='#2a1420';let uid=0;const defs=[];
const lg=(stops,x1=0,y1=0,x2=0,y2=1)=>{const id='g'+(++uid);defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);return`url(#${id})`};
const rg=(stops,cx=.5,cy=.5,r=.5)=>{const id='g'+(++uid);defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`);return`url(#${id})`};
const P=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const L=(d,c,w,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const E=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const G=(x,y,c,r=0,sx=1,sy=sx)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})">${c}</g>`;
const op=(a,c)=>`<g opacity="${a}">${c}</g>`;
// shape with outline; `inner` is painted clipped inside it (shade, shine, pattern)
const S=(d,f,inner='',w=4.5)=>{const id='c'+(++uid);return L(d,INK,w*2)+P(d,f)+(inner?`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`:'')};
const el=(x,y,a,b=a)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`;
const rad=a=>a*Math.PI/180,pt=(x,y,a,l)=>[x+Math.sin(rad(a))*l,y+Math.cos(rad(a))*l];
// limb: list of [points,width,color,shade]; outlines first so the joints stay clean
const limb=segs=>segs.map(([p,w])=>L('M'+p.map(q=>q.join(' ')).join('L'),INK,w+9)).join('')+segs.map(([p,w,c,s])=>L('M'+p.map(q=>q.join(' ')).join('L'),c,w)+(s?L('M'+p.map(q=>(q[0]-w*.22)+' '+(q[1]+w*.1)).join('L'),s,w*.5):'')).join('');

// his look: skin (light, dark, shadow, near arm, far arm) and hair
const SK=['#fbd3ae','#efb386','#d0885f','#f5c096','#dda37a'],HR=['#4a2a1c','#754a31'];
const skin=lg([[0,SK[0]],[1,SK[1]]]),skinS=SK[2],red=lg([[0,'#f5474d'],[1,'#c4223a']]),redS='#97152f',hair=HR[0],jean=lg([[0,'#3f6ac4'],[1,'#2b4c9c']]),jeanS='#1f3978',boot=lg([[0,'#34528f'],[1,'#1f3466']]),gold=lg([[0,'#fff08a'],[.5,'#ffcb2e'],[1,'#e8921a']]);

function heroHead(ex,fit='classic'){ // drawn around the neck (0,0)
 let o='';
 o+=S('M-72 -92 C-90 -58 -78 -26 -56 -14 L-24 -20 L-30 -96Z',hair,'',4.5);
 o+=S('M-66 -98 C-78 -40 -52 6 6 8 C58 10 88 -10 88 -44 C88 -56 85 -66 84 -76 L80 -108Z',skin,P('M-90 -50 C-60 14 30 14 100 -30 L100 40 L-90 40Z',skinS,'opacity=".38"')+E(30,-22,20,10,'#f7805f','opacity=".4"'),4.5);
 o+=S('M84 -56 C99 -55 100 -38 85 -37',skin,'',4)+P('M72 -58 L85.500 -58 L86.500 -34 L72 -34Z','#f3bf96');
 o+=P('M-66 -98 L82 -108 L86 -92 C74 -96 64 -86 54 -94 C42 -84 26 -96 10 -84 C2 -80 0 -72 2 -60 C4 -46 -2 -34 -10 -36 C-18 -40 -16 -50 -28 -52 C-44 -52 -60 -46 -66 -40Z',hair)+P('M-44 -86 C-20 -92 -6 -90 0 -86 C-8 -76 -6 -62 -6 -50 C-14 -58 -26 -62 -40 -62Z',HR[1],'opacity=".9"');
 o+=S(el(-46,-38,19,20),skin,L('M-56 -40 Q-50 -54 -38 -46 M-48 -30 Q-40 -34 -42 -42','#b8704c',4),4.5);
 if(ex=='ow')o+=L('M26 -66 L46 -54 L26 -44',INK,7)+L('M80 -66 L64 -54 L80 -44',INK,7)+S('M36 -18 Q52 -32 70 -18 Q54 -8 36 -18Z','#7c1f28','',3.5);
 else{
  o+=ex=='blink'?L('M26 -50 Q36 -44 46 -50 M66 -50 Q73 -44 80 -50',INK,6):E(37,-51,10,16.5,'#2a1218')+E(73,-51,8.5,16,'#2a1218')+E(40,-57,3.6,5.5,'#fff')+E(75.5,-57,3,5.2,'#fff')+E(35,-42,3,3.6,'#7a4a44')+E(71.500,-42,2.6,3.4,'#7a4a44');
  o+=S('M10 -80 C22 -92 44 -90 54 -82 C56 -76 54 -72 50 -71 C38 -76 26 -74 16 -69 C10 -70 8 -76 10 -80Z',hair,'',2)+S('M64 -84 C74 -91 84 -88 86 -82 C87 -76 84 -73 81 -73 C76 -76 72 -76 67 -73 C62 -76 62 -81 64 -84Z',hair,'',2);
  o+=ex=='happy'?S('M36 -26 Q56 -20 76 -28 Q72 -2 54 -2 Q38 -4 36 -26Z','#7c1f28',E(54,-2,14,9,'#ff7b74')+P('M34 -30 L78 -32 L76 -21 Q56 -14 38 -20Z','#fff'),3.5):L('M46 -20 Q60 -11 74 -23',INK,5);
 }
 return o+HATS[fit]()}
// ---------- headgear, one per outfit ----------
const tip=c=>'<g transform="translate(0 -13) rotate(-5)">'+c+'</g>';
const hairTop=()=>S('M-78 -84 C-100 -146 -56 -186 6 -184 C48 -190 98 -160 92 -92 C82 -104 74 -100 66 -92 C56 -106 44 -106 34 -92 C24 -104 8 -106 -2 -92 C-26 -108 -60 -102 -78 -84Z',hair,P('M-60 -150 C-30 -178 20 -180 50 -166 C20 -164 -20 -154 -40 -128Z',HR[1])+L('M-20 -100 C-24 -120 -14 -140 4 -150 M40 -100 C42 -118 38 -134 30 -146',HR[1],5,'opacity=".8"'),4.5);
const leafy=(x,y,a,k,c1='#7be05a',c2='#1f8f45')=>G(x,y,S('M0 4 C-17 -10 -15 -38 0 -54 C15 -38 17 -10 0 4Z',lg([[0,c1],[1,c2]]),L('M0 0 V-40','#0f6a34',3),4),a,k);
const HATS={
classic:()=>{let o=''; const dome='M-80 -88 C-112 -100 -116 -136 -84 -150 C-60 -160 -44 -162 -30 -174 C2 -204 68 -200 86 -158 C94 -138 96 -118 92 -98 C40 -118 -30 -114 -80 -88Z';
 o+=S(dome,red,P('M-130 -100 C-90 -108 -50 -128 -26 -176 L-140 -190Z',redS,'opacity=".25"')+P('M-100 -74 C-40 -124 50 -126 100 -100 L100 -80 L-80 -66Z',redS,'opacity=".5"')+L('M-34 -170 C-38 -158 -36 -150 -30 -142',redS,5,'opacity=".8"')+L('M62 -120 L58 -132',redS,4,'opacity=".7"')+P('M-24 -172 C6 -194 40 -194 60 -180 C34 -184 6 -178 -14 -162Z','#ff9a94','opacity=".85"')+E(-88,-128,9,6,'#ff9a94','opacity=".7" transform="rotate(-50 -88 -128)"'),4.5);
 o+=S('M-80 -88 C-34 -114 48 -116 94 -98 L95 -82 C44 -98 -34 -96 -76 -72Z',lg([[0,'#a81a32'],[1,'#790f27']]),'',4);
 o+=S('M6 -90 C50 -112 116 -112 138 -84 C146 -72 138 -64 124 -66 C90 -74 44 -76 10 -78Z',red,P('M0 -84 C60 -88 110 -84 146 -70 L140 -50 L0 -66Z',redS,'opacity=".75"')+L('M40 -99 C76 -105 108 -100 124 -88','#ff9a94',4.500,'opacity=".85"'),4.5);
 o+=S(el(44,-146,22,28),gold,'',4.5)+S(el(50,-146,20,27),'#ffd23c',E(50,-146,14,20,'#f0a820')+E(50.500,-147,12.5,18,'#ffdc58')+G(50,-146,P('M0 -14 L4 -5 L11 -4 L5.500 3 L7 12 L0 7 L-7 12 L-5.500 3 L-11 -4 L-4 -5Z','#fff6c0'))+L('M37 -158 Q42 -170 50 -170','#fffbe0',3.5),2.500);return tip(o)},
ranger:()=>tip(S('M-74 -92 C-84 -150 -70 -190 -30 -190 C-12 -190 -4 -178 8 -178 C22 -178 30 -192 50 -190 C88 -186 96 -146 90 -96Z',lg([[0,'#d9a866'],[1,'#a8703a']]),P('M-90 -80 C-88 -130 -84 -170 -50 -196 L-100 -200Z','#6b421f','opacity=".35"')+P('M-34 -184 C-10 -176 30 -176 56 -184 C60 -170 30 -164 8 -164 C-14 -164 -36 -170 -34 -184Z','#6b421f','opacity=".45"')+P('M52 -180 C76 -172 84 -150 82 -126 C74 -146 66 -162 46 -170Z','#f7d9a4','opacity=".8"'))
 +S('M-77 -104 C-30 -124 44 -124 92 -108 L92 -90 C44 -104 -30 -104 -77 -84Z',lg([[0,'#f5622f'],[1,'#b8331a']]),'',4)+[-48,-20,10,40].map((x,i)=>S(`M${x-7} ${-106-(i%3?4:0)} L${x+9} ${-107-(i%3?4:0)} L${x+2} ${-86-(i%3?4:0)}Z`,'#fffaf0','',2.5)).join('')
 +S('M-128 -92 C-96 -112 -80 -98 -60 -98 C-10 -108 50 -108 84 -98 C112 -100 134 -110 150 -92 C146 -72 110 -68 70 -76 C20 -86 -30 -84 -70 -70 C-100 -62 -128 -72 -128 -92Z',lg([[0,'#e0b06c'],[1,'#a8703a']]),P('M-130 -84 C-70 -60 40 -90 150 -80 L150 -50 L-130 -50Z','#6b421f','opacity=".4"')+L('M-104 -92 C-80 -96 -50 -92 -20 -95','#f7d9a4',4,'opacity=".8"'))),
miner:()=>tip(S('M-82 -88 C-100 -150 -50 -196 10 -194 C70 -194 104 -150 94 -92Z',lg([[0,'#ffe04a'],[1,'#ee9f12']]),P('M-100 -80 C-90 -130 -70 -170 -30 -200 L-110 -200Z','#b86a08','opacity=".35"')+P('M-14 -198 L18 -198 L28 -90 L-20 -90Z','#fff3a0','opacity=".45"')+L('M-16 -194 C-22 -160 -22 -120 -20 -92 M20 -194 C28 -160 30 -120 28 -92','#c97c0c',4,'opacity=".8"')+P('M-62 -140 C-56 -162 -44 -172 -30 -178 C-38 -162 -46 -150 -48 -134Z','#fff7c8','opacity=".9"'))
 +S('M-92 -94 C-40 -112 50 -114 110 -98 C132 -92 138 -76 122 -74 C60 -88 -20 -86 -84 -72 C-100 -72 -104 -88 -92 -94Z',lg([[0,'#ffd23c'],[1,'#d9820e']]),L('M-60 -94 C-10 -102 40 -102 88 -95','#fff3a0',4,'opacity=".8"'))
 +S('M44 -146 L84 -152 L92 -116 L48 -112Z','#5a6078','',4)+S(el(76,-132,20,22),lg([[0,'#e8edf5'],[1,'#8a94ab']]),E(79,-132,14,16,'#fff9c8')+E(82,-134,8,9,'#fff'),4)),
leaf:()=>hairTop()+[[-76,-108,-66,1],[-56,-118,-40,1.15],[-28,-124,-22,1.25],[4,-126,-4,1.4],[36,-124,14,1.25],[64,-118,34,1.1],[86,-106,58,.95]].map(([x,y,a,k],i)=>leafy(x,y,a,k,i%2?'#7be05a':'#b4f06a',i%2?'#1f8f45':'#4aa83a')).join('')
 +S('M-82 -104 C-34 -126 46 -126 94 -108 L93 -94 C46 -110 -34 -110 -80 -88Z',lg([[0,'#b87840'],[1,'#7a4526']]),L('M-70 -100 C-60 -104 -50 -96 -40 -106 C-30 -112 -22 -102 -12 -110 C0 -116 8 -104 18 -112 C28 -114 36 -104 48 -110 C60 -110 66 -100 80 -104','#e8b878',3.500),4)+[-30,12,54].map((x,i)=>S(el(x,-108-(i==1?4:0),8),['#ff5a4a','#ffd23c','#ff5a4a'][i],'',3)).join(''),
knight:()=>{const st=lg([[0,'#f4f7fd'],[.55,'#b4bfd4'],[1,'#77829c']]);return S('M-20 -186 C-60 -226 -120 -204 -136 -150 C-146 -112 -126 -84 -104 -66 C-108 -96 -98 -120 -76 -138 C-62 -150 -40 -160 -10 -164Z',lg([[0,'#ff5a5e'],[1,'#b01c34']]),L('M-30 -190 C-80 -196 -108 -160 -116 -104 M-34 -176 C-72 -176 -92 -150 -102 -110','#7d1028',4.5,'opacity=".7"'))
 +S('M-84 -28 C-104 -70 -104 -140 -66 -170 C-30 -198 50 -198 80 -164 C96 -146 100 -122 96 -98 C50 -116 4 -112 -8 -92 C-14 -70 -10 -44 -22 -12 C-46 -2 -72 -8 -84 -28Z',st,P('M-110 -60 C-90 -20 -40 -10 -10 -20 L-20 20 L-110 10Z','#4a5570','opacity=".45"')+P('M-60 -150 C-30 -180 20 -182 50 -170 C14 -166 -24 -150 -44 -120Z','#fff','opacity=".9"')+L('M10 -192 C6 -160 6 -130 8 -106','#6a7590',5,'opacity=".8"')+[-70,-56,-40].map((x,i)=>L(`M${x} ${-60+i*6} v18`,'#4a5570',5)).join(''))
 +tip(S('M-14 -128 C30 -158 104 -146 128 -108 C104 -92 60 -98 4 -88 C-14 -92 -22 -112 -14 -128Z',lg([[0,'#ffe07a'],[1,'#d9861c']]),[24,50,76].map(x=>L(`M${x} -128 l4 20`,'#8a4c10',5.500)).join('')+L('M2 -130 C34 -146 80 -142 104 -122','#fffbe0',4,'opacity=".9"'))+S(el(-14,-108,13),st,E(-14,-108,5,5,'#6a7590'),4))},
king:()=>hairTop()+tip(S('M-72 -100 L-88 -172 L-48 -142 L-28 -200 L6 -152 L38 -204 L60 -146 L102 -178 L94 -104 C44 -122 -26 -120 -72 -100Z',gold,P('M-90 -118 C-30 -142 50 -142 110 -120 L110 -90 L-90 -80Z','#c46a12','opacity=".55"')+L('M-74 -154 L-66 -118 M-24 -180 L-18 -146 M38 -182 L38 -148','#fffbe0',5,'opacity=".8"'))+[[-88,-174],[-28,-202],[38,-206],[102,-180]].map(([x,y])=>S(el(x,y,8),'#ff5a5e','',3.5)).join('')
 +S('M-76 -102 C-30 -124 46 -124 96 -106 L95 -88 C46 -106 -30 -104 -73 -84Z',lg([[0,'#fff'],[1,'#d9dfef']]),[-50,-20,14,48,78].map(x=>E(x,-104,3.500,5,'#2a1420')).join(''),4)+S('M10 -146 L22 -128 L10 -112 L-2 -128Z','#4fd6f0',P('M10 -146 L22 -128 L10 -128Z','#d0f8ff'),3.5))};
// ---------- clothes. p/f = pants near/far, d = shade, b = boots, sl = sleeve, v = vest ----------
const FITS={
classic:{name:'Classic',p:'#3a62ba',f:'#27468c',d:jeanS,b:boot,bf:'#1f3466',sole:'#c9d6ee',cuff:'#6d90dd',cf:'#4566ab',sl:'#fbfbff',slf:'#c9cfe0',shirt:['#ffffff','#d9dfef'],v:['#f5474d','#c4223a',redS],belt:'#7a4a26'},
ranger:{name:'Dino ranger',p:'#a98a5a',f:'#7d6440',d:'#6b5230',b:lg([[0,'#8a5230'],[1,'#5a3018']]),bf:'#4f2a16',sole:'#e8c998',cuff:'#d9bd88',cf:'#a58c60',sl:'#f0d9a8',slf:'#c9b382',shirt:['#f7e4b8','#dcc088'],v:['#6fae4a','#3f7a30','#285a20'],belt:'#5a3018',
 over:()=>S('M-26 -66 C-8 -52 14 -52 26 -66 L20 -54 L6 -34 L-6 -50Z',lg([[0,'#ff7a3c'],[1,'#d9431f']]),E(2,-52,3,3,'#fff')+E(12,-56,2.500,2.5,'#fff')+E(-10,-58,2.5,2.5,'#fff'),4)+S('M-28 -34 h16 v14 h-16Z','#5c9a3e',L('M-28 -29 h16','#285a20',3),3)},
miner:{name:'Cave miner',p:'#3f7fc4',f:'#2b5a94',d:'#234a7c',b:lg([[0,'#c98a3c'],[1,'#8a5420']]),bf:'#6b401a',sole:'#3a2a24',cuff:'#7ab4ec',cf:'#4f86bc',sl:'#ff8a2c',slf:'#c9661a',shirt:['#ff9a3c','#e06a1a'],v:null,belt:'#5a3018',
 over:()=>S('M-22 -44 L20 -44 L28 -6 L-32 -6Z',lg([[0,'#4a90d9'],[1,'#2f68ac']]),P('M-40 -14 h80 v14 h-80Z','#234a7c','opacity=".5"')+L('M-8 -34 h18 v12 h-18Z','#234a7c',3),4)+S('M-27 -62 L-18 -62 L-12 -40 L-22 -40Z','#4a90d9','',3.5)+S('M18 -62 L25 -62 L22 -40 L13 -40Z','#4a90d9','',3.5)+S(el(-16,-42,4),'#ffd23c','',2.5)+S(el(17,-42,4),'#ffd23c','',2.5)},
leaf:{name:'Leaf hero',p:'#9a6436',f:'#6f4524',d:'#573418',b:lg([[0,'#7ac04a'],[1,'#3a7a2c']]),bf:'#2c5f24',sole:'#d9c48a',cuff:'#c08a52',cf:'#8a6038',sl:'#5cc84a',slf:'#3a8f3a',shirt:['#a5e86a','#5cb84a'],v:['#4fc05a','#1f8a45','#0f5f34'],belt:'#7a4526',
 over:()=>[-30,-16,0,16,30].map((x,i)=>G(x,-2,leafy(0,0,180,.52,i%2?'#1f8f45':'#4aa83a',i%2?'#7be05a':'#b4f06a'),x*-.4)).join('')+S('M-26 -66 C-8 -46 14 -46 26 -66 L24 -56 C10 -38 -8 -38 -25 -56Z','#b87840',[-14,0,13].map(x=>E(x,-51,4,4,'#ffd23c')).join(''),3.5)},
knight:{name:'Royal knight',cape:['#4a7af0','#23409e'],p:'#8f9ab4',f:'#667089',d:'#4a5570',b:lg([[0,'#d9e0ee'],[1,'#7d89a3']]),bf:'#5a657f',sole:'#4a5570',cuff:'#ffd23c',cf:'#c9921c',sl:'#dfe6f2',slf:'#9aa5bd',shirt:['#f4f7fd','#98a4bd'],v:null,belt:'#7d1028',
 over:()=>S('M-20 -62 L18 -62 L24 -4 L-26 -4Z',lg([[0,'#4a7af0'],[1,'#2c50c0']]),P('M-40 -16 h80 v20 h-80Z','#1c3488','opacity=".5"')+G(0,-34,P('M0 -15 L4.500 -5 L15 -4 L7 3 L10 14 L0 8 L-10 14 L-7 3 L-15 -4 L-4.500 -5Z','#ffd23c'),0,.95),4)},
king:{name:'Jungle king',cape:['#a04ae0','#5a1f9a'],p:'#f0f0fa',f:'#b9bcd4',d:'#a5a9c6',b:lg([[0,'#ffd95a'],[1,'#d98a14']]),bf:'#b06c10',sole:'#8a4c10',cuff:'#b06af0',cf:'#7a3ab8',sl:'#a04ae0',slf:'#6f2cab',shirt:['#ffffff','#d9dfef'],v:['#b25cf0','#7a2cc0','#4a1486'],belt:'#c4223a',
 over:()=>S('M-32 -66 C-12 -46 16 -46 30 -66 L30 -52 C14 -34 -12 -34 -34 -52Z',lg([[0,'#fff'],[1,'#d9dfef']]),[-18,-2,14].map(x=>E(x,-50,2.500,4,'#2a1420')).join(''),4)+S(el(-1,-38,7),gold,E(-1,-38,3.5,3.5,'#ff5a5e'),3)}};
/* pose: lean, bob, head tilt, near/far arm [shoulder,elbow], near/far leg [hip,knee], expression */
function hero(p,fit='classic'){const F_=FITS[fit],{lean=0,bob=0,tilt=0,na=[10,30],fa=[-10,30],nl=[6,6],fl=[-10,6],ex='',noLegs,hold}=p;let o='';const hx=0,hy=-70+bob;
 const leg=([a,k],x,far)=>{const K=pt(hx+x,hy,a,28),F=pt(...K,a-k,27),r=-(a-k)*.75,pc=far?F_.f:F_.p;return limb([[[[hx+x,hy],K],36,pc,F_.d],[[K,F],31,pc,F_.d]])
  +G(F[0],F[1],S('M-17 -14 L15 -14 C18 -4 36 -4 40 8 C42 16 38 19 32 19 L-16 19 C-22 19 -21 0 -17 -14Z',far?F_.bf:F_.b,P('M-24 12 L44 12 L44 24 L-24 24Z',F_.sole)+L('M4 -6 Q18 2 28 5','#fff',4,'opacity=".4"'),5)+S('M-19 -20 L17 -20 L17 -11 L-19 -11Z',far?F_.cf:F_.cuff,'',3.5),r)};
 const sh=pt(hx,hy,180-lean,54);
 const arm=([a,k],x,far)=>{const s=[sh[0]+x,sh[1]+9],K=pt(...s,a,30),H=pt(...K,a+k,31);
  return limb([[[K,H],22,far?SK[4]:SK[3],skinS],[[s,K],24,far?SK[4]:SK[3],skinS]])+limb([[[s,pt(...s,a,9)],29,far?F_.slf:F_.sl,'#1a1030" stroke-opacity=".16']])
   +G(H[0],H[1],(hold&&!far?boomerang(1.0):'')+S(el(2,2,16,15),far?SK[4]:skin,E(-4,8,12,9,skinS,'opacity=".5"'),5)+L('M6 -6 Q13 -2 11 6',skinS,4),a+k<90?0:-(a+k)*.4)};
 if(F_.cape){const w=noLegs===undefined?1:0,sw=lean*1.6+(p.run||0)*16;o+=G(hx,hy,S(`M-26 -62 C-50 -40 ${-62-sw} -6 ${-70-sw*1.5} ${44-sw*.35} C${-46-sw} ${56-sw*.2} ${-26-sw*.5} ${46} ${-8} ${52} L20 -56Z`,lg([[0,F_.cape[0]],[1,F_.cape[1]]]),L(`M-26 -46 C-36 -20 ${-44-sw} 10 ${-46-sw} 46 M-10 -40 C-16 -10 -20 20 -22 46`,'#0004',5)),0)}
 o+=arm(fa,16,1);
 if(!noLegs)o+=leg(fl,8,1)+leg(nl,-7,0);
 const T=c=>G(hx,hy,c,lean);
 o+=T(S('M-33 -6 C-32 12 32 12 33 -6 L31 -20 L-31 -20Z',F_.p,P('M-40 2 L40 2 L40 20 L-40 20Z',F_.d,'opacity=".5"'),5)
  +S('M-28 -62 C-38 -36 -36 -18 -33 -10 L33 -10 C38 -30 34 -46 27 -62Z',lg([[0,F_.shirt[0]],[1,F_.shirt[1]]]),'',5)
  +(F_.v?S('M-28 -62 C-40 -36 -37 -14 -34 -4 L2 -4 C-8 -20 -6 -46 2 -62Z',lg([[0,F_.v[0]],[1,F_.v[1]]]),P('M-50 -30 C-30 -16 -20 -10 6 -14 L6 4 L-50 4Z',F_.v[2],'opacity=".55"')+L('M-24 -24 h15',F_.v[2],5)+L('M-22 -56 Q-28 -44 -28 -34','#fff',4,'opacity=".35"'),4.5)
  +S('M27 -62 C35 -46 38 -24 34 -4 L23 -4 C26 -22 24 -46 18 -62Z',lg([[0,F_.v[0]],[1,F_.v[1]]]),P('M20 -14 h20 v14 h-20Z',F_.v[2],'opacity=".55"'),4.5):'')
  +(fit=='leaf'?'':F_.over?F_.over():'')+S('M-34 -8 L34 -8 L34 1 L-34 1Z',F_.belt,'',3.5)+S('M6 -11 h15 v14 h-15Z',gold,'',3)+(fit=='leaf'?F_.over():''));
 o+=G(pt(hx,hy,180-lean,63)[0]+2,pt(hx,hy,180-lean,63)[1]+3,heroHead(ex,fit),tilt);
 o+=arm(na,-20,0);
 return o}
const boomerang=(s=1)=>G(6,-8,S('M-34 18 C-22 -22 14 -38 42 -26 C48 -22 46 -12 38 -12 C14 -16 -8 -2 -18 24 C-22 32 -36 28 -34 18Z',lg([[0,'#ffb347'],[1,'#c9691f']]),L('M-14 -8 L-2 4 M8 -24 L12 -10','#fff3d0',6)+L('M-26 14 C-16 -14 12 -30 38 -22','#ffe0a0',3,'opacity=".8"'),5),0,s);
const RUN=[...Array(8)].map((_,i)=>{const f=i/8*2*Math.PI,c=Math.cos(f),s=Math.sin(f);return{run:1,lean:9,bob:-5*Math.abs(Math.sin(f+.5)),tilt:2+2*Math.sin(2*f),nl:[46*c+6,10+72*Math.max(0,-s)],fl:[-46*c+6,10+72*Math.max(0,s)],na:[-62*c-4,48+18*c],fa:[66*c+10,54+20*c]}});
const POSES={...Object.fromEntries(RUN.map((p,i)=>['run'+i,p])),
 idle0:{na:[-24,34],fa:[34,30],nl:[-6,2],fl:[8,2]},idle1:{bob:2,na:[-28,38],fa:[38,34],nl:[-8,5],fl:[10,6]},blink:{bob:2,ex:'blink',na:[-28,38],fa:[38,34],nl:[-8,5],fl:[10,6]},
 jump:{lean:6,tilt:-6,na:[-70,-10],fa:[128,24],nl:[-26,46],fl:[52,74],ex:'happy'},fall:{lean:2,tilt:4,na:[-112,-20],fa:[108,20],nl:[-14,26],fl:[34,34]},
 throw0:{lean:-6,tilt:-4,na:[-120,-30],fa:[50,30],nl:[-18,6],fl:[24,10],hold:1},throw1:{lean:12,tilt:4,na:[78,6],fa:[-40,40],nl:[-26,6],fl:[30,16],ex:'happy'},
 ow:{lean:-12,tilt:-8,na:[-110,-20],fa:[110,30],nl:[30,20],fl:[50,30],ex:'ow'},cheer0:{na:[-140,-16],fa:[128,26],nl:[-12,4],fl:[14,4],ex:'happy',tilt:-4},cheer1:{bob:-10,na:[-150,-16],fa:[138,26],nl:[-22,40],fl:[34,50],ex:'happy',tilt:-6}};
module.exports={FITS,INK,lg,rg,P,L,E,G,S,el,op,limb,pt,rad,defs,hero,heroHead,boomerang,POSES,gold,red,redS,skin,skinS};
