/* Drawings. Every picture is the same trail to the same campus, in flat shapes from one palette. */
const ink={night:'#2b1f63',deep:'#1f1650',violet:'#4b34a8',mid:'#6a52c6',lilac:'#a597e6',mist:'#d9d2f6',blue:'#2b62bf',sky:'#7fa9ec',air:'#dce9fc',rose:'#b0356d',pink:'#ec92b5',blush:'#fbe1eb',sun:'#ffb92e',pale:'#ffe3a6',white:'#ffffff'};
const n1=v=>Math.round(v*10)/10;
/* A hill is any height function, filled to the bottom of the picture. */
function drawHill(y,color,w,h,x0=0){let d='M'+x0+' '+h;for(let x=x0;x<=w;x+=16)d+='L'+x+' '+n1(y(x));return '<path d="'+d+'L'+w+' '+h+'Z" fill="'+color+'"/>';}
const drawPine=(x,y,s,c)=>'<g transform="translate('+x+' '+n1(y)+') scale('+s+')"><path d="M-2 0h4v-10h-4z" fill="'+ink.deep+'"/><path d="M0-58 15-30H8L20-8H-20L-8-30H-15z" fill="'+c+'"/></g>';
const drawTree=(x,y,s,c)=>'<g transform="translate('+x+' '+n1(y)+') scale('+s+')"><path d="M-2.500 0h5v-22h-5z" fill="'+ink.deep+'"/><path d="M0-56c13 0 20 10 18 20 5 9-4 20-18 20s-23-11-18-20c-2-10 5-20 18-20z" fill="'+c+'"/></g>';
const drawCloud=(x,y,s,c)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 20a11 11 0 0 1 3-21 18 18 0 0 1 34-5 14 14 0 0 1 24 7 10 10 0 0 1 1 19z" fill="'+c+'"/>';
const drawSun=(x,y,r,halo,c=ink.sun)=>'<circle cx="'+x+'" cy="'+y+'" r="'+n1(r*1.55)+'" fill="'+halo+'"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
/* The campus: hall with columns, clock tower, two wings. Its base sits at 0,0. */
function drawCampus(x,y,s,lit=ink.sun,wall=ink.mist,shade=ink.lilac,roof=ink.rose){
 const windows=[-92,-76,-60,52,68,84].map(i=>'<path d="M'+i+'-12v-14a4 4 0 0 1 8 0v14z" fill="'+lit+'"/>').join('');
 return '<g transform="translate('+x+' '+n1(y)+') scale('+s+')"><path d="M-102 0v-36h204v36z" fill="'+shade+'"/><path d="M-108-36h216l-10-12H-98z" fill="'+roof+'"/>'+windows
 +'<path d="M-15-60h30v-62h-30z" fill="'+wall+'"/><path d="M-19-122h38l-6-10h-26z" fill="'+shade+'"/><path d="M-12-132h24a12 16 0 0 0-24 0z" fill="'+roof+'"/><path d="M-1-168h2v22h-2z" fill="'+ink.deep+'"/><path d="M1-168l20 5-20 6z" fill="'+ink.sun+'"/><circle cy="-103" r="9" fill="'+ink.white+'"/><path d="M0-109v6l4 3" fill="none" stroke="'+ink.night+'" stroke-width="2" stroke-linecap="round"/>'
 +'<path d="M-42 0v-46h84v46z" fill="'+wall+'"/><path d="M-50-46h100L0-74z" fill="'+roof+'"/><circle cy="-56" r="5" fill="'+lit+'"/>'
 +[-34,-20,14,28].map(i=>'<path d="M'+i+' 0v-42h6V0z" fill="'+ink.white+'"/>').join('')+'<path d="M-8 0v-22a8 8 0 0 1 16 0V0z" fill="'+ink.night+'"/><path d="M-50 0h100v5H-50zM-56 5H56v5H-56z" fill="'+ink.white+'"/></g>';
}
function drawSignpost(x,y,s){return '<g transform="translate('+x+' '+n1(y)+') scale('+s+')"><path d="M-4 0h8v-128a4 4 0 0 0-8 0z" fill="'+ink.deep+'"/><path d="M-46-118h74l14 12-14 12h-74z" fill="'+ink.sun+'"/><path d="M42-86h-72l-14 12 14 12h72z" fill="'+ink.rose+'"/><path d="M-36-54h58l14 11-14 11h-58z" fill="'+ink.violet+'"/></g>';}
function drawTelescope(x,y,s){return '<g transform="translate('+x+' '+n1(y)+') scale('+s+')"><path d="M0-52-24 0M0-52 24 0M0-52V-4" stroke="'+ink.deep+'" stroke-width="5" stroke-linecap="round" fill="none"/><g transform="rotate(-24 0 -58)"><path d="M-46-66h58v18h-58z" fill="'+ink.violet+'"/><path d="M12-70h32v26H12z" fill="'+ink.night+'"/><path d="M44-73h7v32h-7z" fill="'+ink.sun+'"/><path d="M-56-63h10v12h-10z" fill="'+ink.night+'"/></g></g>';}
function drawMailbox(x,y,s){return '<g transform="translate('+x+' '+n1(y)+') scale('+s+')"><path d="M-5 0h10v-60h-10z" fill="'+ink.deep+'"/><path d="M-40-58v-30a22 22 0 0 1 22-22h52a22 22 0 0 1 22 22v30z" fill="'+ink.violet+'"/><path d="M-40-58v-30a22 22 0 0 1 44 0v30z" fill="'+ink.night+'"/><path d="M34-100v-38h28v16H40v22z" fill="'+ink.sun+'"/><g transform="rotate(-10 -34 -84)"><path d="M-74-100h52v34h-52z" fill="'+ink.white+'"/><path d="m-74-100 26 20 26-20" fill="none" stroke="'+ink.rose+'" stroke-width="3" stroke-linejoin="round"/></g></g>';}
/* The bridge that closes the gap in the trail. */
function drawBridge(x,y,w){const p=w/3;let arches='';for(let i=0;i<3;i++)arches+='M'+n1(x+i*p+10)+' '+(y+74)+'v-26a'+n1(p/2-10)+' 30 0 0 1 '+n1(p-20)+' 0v26z';return '<path d="M'+x+' '+y+'h'+w+'v74h-'+w+'z" fill="'+ink.lilac+'"/><path d="'+arches+'" fill="'+ink.deep+'"/><path d="M'+(x-8)+' '+(y-7)+'h'+(w+16)+'v9h-'+(w+16)+'z" fill="'+ink.mist+'"/>'+[0,1,2,3].map(i=>{const lx=n1(x+i*p);return '<path d="M'+(lx-1.5)+' '+(y-34)+'h3v28h-3z" fill="'+ink.mist+'"/><circle cx="'+lx+'" cy="'+(y-37)+'" r="6" fill="'+ink.sun+'"/>';}).join('');}
const drawing=(w,h,body,align='xMaxYMax slice',cls='')=>'<svg class="scene'+(cls?' '+cls:'')+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="'+align+'" aria-hidden="true" focusable="false">'+body+'</svg>';
const trailBand=(f,w,x0,color,width)=>{let d='';for(let x=x0;x<=w;x+=16)d+=(d?'L':'M')+x+' '+n1(f(x));return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';};

/* Hills stay low on the left, behind the words. */
const lowLeft=(x,by)=>by*(1-(t=>t*t*(3-2*t))(Math.min(1,x/680)));
/* One picture per module, a time of day each. Objects stay on the right so words fit on the left. */
const moduleScenes={
 discover(){const far=x=>168-38*Math.sin(x/190+.4)-14*Math.sin(x/70)+lowLeft(x,62),mid=x=>200-24*Math.sin(x/150+2)+lowLeft(x,30),near=x=>228-16*Math.sin(x/210+.9);
  return '<path d="M0 0h1120v260H0z" fill="'+ink.air+'"/>'+drawSun(690,92,34,'#eef4ff')+drawCloud(780,40,1.1,ink.white)+drawCloud(560,58,.8,ink.white)+drawCloud(1010,64,.9,ink.white)+drawHill(far,ink.sky,1120,260)+drawCampus(824,far(824)+4,.34,ink.sun,ink.white,ink.mist,ink.rose)+drawHill(mid,'#4c82d8',1120,260)+drawTree(724,mid(724)+4,.8,ink.blue)+drawTree(756,mid(756)+4,1.05,ink.violet)+drawPine(1076,mid(1076)+4,1.1,ink.blue)+drawPine(1040,mid(1040)+4,.8,ink.violet)+drawHill(near,ink.blue,1120,260)+trailBand(x=>near(x)+22+5*Math.sin(x/60),1136,0,ink.pale,7)+drawSignpost(936,near(936)+12,1.18);},
 explore(){const far=x=>160-34*Math.sin(x/170+1.7)+lowLeft(x,62),mid=x=>196-26*Math.sin(x/190+.2)+lowLeft(x,30),near=x=>230-18*Math.sin(x/230+2.4);
  return '<path d="M0 0h1120v260H0z" fill="#ece8fb"/>'+drawSun(860,62,30,'#f8f6ff')+drawCloud(640,44,1,ink.white)+drawCloud(960,34,.9,ink.white)+drawHill(far,ink.lilac,1120,260)+drawCampus(1046,far(1046)+4,.3,ink.sun,ink.white,ink.mist,ink.rose)+drawCampus(858,far(858)+6,.42,ink.sun,ink.white,ink.mist,ink.blue)+drawHill(mid,ink.mid,1120,260)+drawCampus(690,mid(690)+6,.46,ink.sun,ink.white,ink.mist,ink.violet)+drawPine(1082,mid(1082)+4,1,ink.violet)+drawPine(776,mid(776)+4,.7,ink.violet)+drawHill(near,ink.violet,1120,260)+trailBand(x=>near(x)+22+5*Math.sin(x/60),1136,0,ink.pale,7)+drawTelescope(948,near(948)+10,1.5);},
 apply(){const far=x=>166-34*Math.sin(x/180+2.6)+lowLeft(x,62),mid=x=>202-22*Math.sin(x/160+.8)+lowLeft(x,30),near=x=>230-16*Math.sin(x/220+1.6);
  return '<path d="M0 0h1120v260H0z" fill="'+ink.blush+'"/>'+drawSun(800,118,46,'#fdd0df')+drawCloud(610,48,1,'#fff4f8')+drawCloud(980,40,1.1,'#fff4f8')+drawHill(far,ink.pink,1120,260)+drawHill(mid,'#cf5a8d',1120,260)+drawCampus(780,mid(780)+6,.74,ink.sun,ink.white,ink.mist,ink.violet)+drawTree(1072,mid(1072)+4,1.1,ink.violet)+drawTree(896,mid(896)+4,.8,ink.rose)+drawTree(674,mid(674)+4,.8,ink.rose)+drawHill(near,ink.rose,1120,260)+trailBand(x=>near(x)+22+5*Math.sin(x/60),1136,0,ink.pale,7)+drawMailbox(986,near(986)+12,1.06);},
 fund(){const far=x=>168-36*Math.sin(x/170+.9)+lowLeft(x,62),mid=x=>206-20*Math.sin(x/170+2.2)+lowLeft(x,30),stars=[[560,34],[628,72],[704,28],[760,84],[836,40],[904,90],[1040,30],[1088,86],[660,120],[590,104]];
  return '<path d="M0 0h1120v260H0z" fill="'+ink.night+'"/><circle cx="966" cy="58" r="26" fill="'+ink.pale+'"/><circle cx="977" cy="51" r="23" fill="'+ink.night+'"/>'+stars.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i%3?1.6:2.4)+'" fill="'+ink.mist+'"/>').join('')+drawHill(far,'#3c2c86',1120,260)+drawHill(mid,ink.violet,1120,260,0)+drawCampus(1040,206,.6)+'<path d="M700 260c10-34 14-50 12-72h196c-4 24 0 40 14 72z" fill="'+ink.deep+'"/>'+drawBridge(712,190,196)+drawPine(660,mid(660)+6,.9,ink.mid)+drawPine(626,mid(626)+8,.7,ink.mid)+drawPine(944,212,.7,ink.mid);}
};
const moduleScene=id=>drawing(1120,260,moduleScenes[id](),'xMaxYMax slice');

/* The dashboard picture. The campus gets closer every year. */
const trailW=1120,trailH=470;
const trailY=x=>400-118*(t=>t*t*(3-2*t))(Math.min(1,Math.max(0,(x-430)/520)))+9*Math.sin(x/88);
const trailStops=n=>Array.from({length:n},(_,i)=>{const x=n===1?500:100+i*(816/(n-1));return [x,trailY(x)];});
function journeyScene(grade,states){
 const s={6:.5,7:.56,8:.62,9:.72,10:.84,11:.98,12:1.14}[grade]||.98,early=grade<=8,late=grade>=11;
 const far=x=>262-58*Math.sin(x/210+4.1)-16*Math.sin(x/80),mid=x=>312-46*Math.sin(x/250+3.7),near=x=>trailY(x)-34-6*Math.sin(x/60);
 const band=early?'#355fb4':late?'#8a3b86':'#5a3fae',glow=early?'#4f7fd6':late?'#c8517f':'#7c5fd0',at=trailStops(states.length),now=states.includes('now')?states.indexOf('now'):states.length-1,seg=(a,b)=>{let d='';for(let x=a;x<=b;x+=8)d+=(d?'L':'M')+n1(x)+' '+n1(trailY(x));return d;};
 return drawing(trailW,trailH,'<path d="M0 0h1120v470H0z" fill="'+ink.night+'"/><circle cx="880" cy="238" r="250" fill="'+(early?'#2f3f8c':late?'#4d2a73':'#3b2a80')+'"/><circle cx="880" cy="238" r="172" fill="'+band+'"/><circle cx="880" cy="238" r="106" fill="'+glow+'"/><g class="scene-sun"><circle cx="880" cy="214" r="56" fill="'+ink.sun+'"/></g>'
 +drawCloud(1010,70,1,'#6b4a9c')+drawCloud(690,96,.8,'#4a3790')
 +drawHill(far,early?'#4469b8':'#5b45b4',1120,470)+drawHill(mid,'#432f98',1120,470)
 +drawPine(690,mid(690)+5,.9,'#6a52c6')+drawPine(724,mid(724)+5,.7,'#6a52c6')+drawTree(1090,mid(1090)+4,1,'#6a52c6')
 +drawHill(near,ink.deep,1120,470)+drawCampus(976,near(976)+6,s)+drawTree(826,near(826)+6,.8,'#6a52c6')+drawTree(1086,near(1086)+6,1.05,ink.violet)+drawPine(588,near(588)+6,.8,ink.violet)+drawPine(560,near(560)+6,.6,'#6a52c6')
 +'<path d="'+seg(0,976)+'" fill="none" stroke="#4a3b91" stroke-width="12" stroke-linecap="round"/><path d="'+seg(at[now][0],976)+'" fill="none" stroke="'+ink.lilac+'" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/><path class="trail-done" pathLength="1" d="'+seg(0,at[now][0])+'" fill="none" stroke="'+ink.mist+'" stroke-width="5" stroke-linecap="round"/>','xMidYMax slice','journey');
}

/* ---------- Career compass ---------- */
const clusterIcons=['<path d="M5 20c0-9 5-14 15-15 0 10-5 15-13 14M5 20c2-5 5-8 9-10"/>','<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200"/>','<path d="M12 3a9 9 0 1 0 0 18c2 0 2-2 1.500-3-.5-1.500.5-3 2.500-3h2a3 3 0 0 0 3-3c0-5-4-9-9-9z"/><path d="M8 11h.01M11 7.500h.01M15.500 8.500h.01"/>','<path d="M4 20h16M6 20V9h12v11M6 9l6-5 6 5M10 20v-6h4v6"/>','<path d="M3 5h18v11H3zM9 20h6M12 16v4"/>','<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>','<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>','<path d="M4 20h16M6 16v-5M11 16V5M16 16v-8"/>','<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/>','<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 10V7M10 7h4M4 20h16"/>','<path d="M3 8h18v11H3zM9 8V5h6v3M3 13h18"/>','<path d="M4 10v4h3l9 5V5l-9 5zM19 9.500a4 4 0 0 1 0 5M8 14l1 6h2"/>','<path d="M12 3 4 6v6c0 5 3.500 7.500 8 9 4.500-1.500 8-4 8-9V6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>','<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'];
const clusterShort=['Agriculture','Manufacturing','Arts & design','Construction','Digital tech','Education','Energy','Finance','Healthcare','Hospitality','Management','Marketing','Public service','Transport'];
const dialFamilies=[{name:'Building and making',color:ink.blue,tint:'#dce9fc',ids:[0,1,3,6,13]},{name:'Helping people',color:ink.rose,tint:'#fbe1eb',ids:[5,8,9,12]},{name:'Ideas and business',color:ink.violet,tint:'#e4dffa',ids:[2,4,7,10,11]}];
const dialOrder=dialFamilies.flatMap(f=>f.ids),dialFamily=i=>dialFamilies.find(f=>f.ids.includes(i)),dialAngle=i=>dialOrder.indexOf(i)*360/14;
let dialPick=null,dialTurn=0;
const dialPoint=(r,deg)=>[n1(320+r*Math.sin(deg*Math.PI/180)),n1(238-r*Math.cos(deg*Math.PI/180))];
const dialWedge=(a,r0,r1,pad)=>{const p=(r,d)=>dialPoint(r,d).join(' '),k=360/28;return 'M'+p(r0,a-k+pad*r1/r0)+'L'+p(r1,a-k+pad)+'A'+r1+' '+r1+' 0 0 1 '+p(r1,a+k-pad)+'L'+p(r0,a+k-pad*r1/r0)+'A'+r0+' '+r0+' 0 0 0 '+p(r0,a-k+pad*r1/r0)+'z';};
/* lit: clusters to show in full color. The needle points at the chosen one. */
function careerDial(lit,label){
 if(dialPick===null)dialPick=lit[0]??dialOrder[0];
 const goal=dialAngle(dialPick);dialTurn+=((goal-dialTurn)%360+540)%360-180;
 const ticks=Array.from({length:56},(_,i)=>{const a=i*360/56,b=dialPoint(200,a),c=dialPoint(i%4?205:209,a);return 'M'+b.join(' ')+'L'+c.join(' ');}).join('');
 const wedges=dialOrder.map(i=>{const f=dialFamily(i),a=dialAngle(i),on=lit.includes(i),here=i===dialPick,[x,y]=dialPoint(146,a),[lx,ly]=dialPoint(222,a),side=Math.abs(lx-320)<24?'middle':lx>320?'start':'end';
  return '<g class="dial-sector'+(on?' lit':'')+'" role="radio" aria-checked="'+here+'" aria-label="'+e(careerCategories[i])+(on?', saved':'')+'" tabindex="'+(here?0:-1)+'" data-dial="'+i+'" style="--c:'+f.color+';--t:'+f.tint+'"><path class="dial-wedge" d="'+dialWedge(a,92,194,.7)+'"/><g transform="translate('+n1(x-13)+' '+n1(y-13)+') scale(1.080)" class="dial-icon">'+clusterIcons[i]+'</g><text x="'+lx+'" y="'+n1(ly+5+(side==='middle'?(ly<238?-4:6):0))+'" text-anchor="'+side+'">'+e(clusterShort[i])+'</text></g>';}).join('');
 return '<svg class="dial" viewBox="0 0 640 476" role="radiogroup" aria-label="'+e(label)+'"><path d="'+ticks+'" stroke="'+ink.lilac+'" stroke-width="1.500" stroke-linecap="round"/>'+wedges+'<circle cx="320" cy="238" r="82" fill="'+ink.night+'"/><circle cx="320" cy="238" r="70" fill="none" stroke="#5b45b4" stroke-width="1.500"/><g class="dial-needle" style="transform:rotate('+n1(dialTurn)+'deg)"><path d="M320 174l11 64h-22z" fill="'+ink.sun+'"/><path d="M320 302l11-64h-22z" fill="'+ink.lilac+'"/></g><circle cx="320" cy="238" r="7" fill="'+ink.white+'"/></svg>';
}
const dialKey=()=>'<ul class="dial-key">'+dialFamilies.map(f=>'<li><span style="background:'+f.color+'"></span>'+f.name+'</li>').join('')+'</ul>';
function dialPanel(){const i=dialPick,f=dialFamily(i);return '<span class="dial-chip" style="--c:'+f.color+'"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+clusterIcons[i]+'</svg></span><h3>'+e(careerCategories[i])+'</h3><p>'+e(careerDescriptions[i])+'</p><button class="btn secondary" data-cluster="'+i+'">Explore this cluster</button>';}
function dialSelect(i,focus){
 dialPick=i;const goal=dialAngle(i);dialTurn+=((goal-dialTurn)%360+540)%360-180;
 document.querySelectorAll('[data-dial]').forEach(g=>{const on=Number(g.dataset.dial)===i;g.setAttribute('aria-checked',on);g.setAttribute('tabindex',on?0:-1);if(on&&focus)g.focus({preventScroll:true});});
 const needle=document.querySelector('.dial-needle'),panel=$('dial-panel');if(needle)needle.style.transform='rotate('+n1(dialTurn)+'deg)';if(panel)panel.innerHTML=dialPanel();
}
document.addEventListener('click',ev=>{const g=ev.target.closest('[data-dial]');if(g)dialSelect(Number(g.dataset.dial),true);});
document.addEventListener('keydown',ev=>{const g=ev.target.closest?.('[data-dial]');if(!g)return;const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[ev.key],i=Number(g.dataset.dial);if(step){ev.preventDefault();dialSelect(dialOrder[(dialOrder.indexOf(i)+step+14)%14],true);}else if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();dialSelect(i,true);}});
/* The quiz shows a small compass that turns a little with each question. */
let quizTurn=0;
function quizDial(done,total){const from=quizTurn,to=quizTurn=n1(done/total*360),c=2*Math.PI*44;return '<svg class="quiz-dial" viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="44" fill="none" stroke="'+ink.mist+'" stroke-width="7"/><circle cx="56" cy="56" r="44" fill="none" stroke="'+ink.violet+'" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+n1(c*done/total)+' '+n1(c)+'" transform="rotate(-90 56 56)"/><circle cx="56" cy="56" r="34" fill="'+ink.night+'"/><g class="quiz-needle" style="--from:'+from+'deg;--to:'+to+'deg"><path d="M56 28l6 28H50z" fill="'+ink.sun+'"/><path d="M56 84l6-28H50z" fill="'+ink.lilac+'"/></g><circle cx="56" cy="56" r="3.500" fill="#fff"/></svg>';}
