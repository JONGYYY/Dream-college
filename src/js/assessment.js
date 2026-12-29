/* ---------- Profile assessment report ---------- */
/* Structure follows the admissions evaluation: overall score and radar, then numbered sections a student can jump between.
   Scores, tiers and comparisons exist only for the sample student. Anyone else sees their own evidence and no invented numbers. */
const reportOutOf5=x=>(x.score/2).toFixed(1);
const reportWord=x=>x.score===null?(x.available?'Information added':'Nothing added yet'):x.score>=9?'Very strong':x.score>=8?'Strong':x.score>=7?'Growing':'Early';
/* Keyed by the titles in the saved snapshot. level 1 comes first. */
const reportFixes={
 'Make impact measurable':{level:1,why:['Your dance club entry says you organized performances and fundraising, but gives no numbers.','Readers look for how many people, how many events and how much money.'],how:'Set goals for members, performances and fundraising, and write down the results. Then add the numbers to your profile.',go:['data-profile-section="activities"','Add numbers to your activities']},
 'Deepen one initiative':{level:1,why:['Three of your five activities are short programs you took part in.','Two things you lead say more than several you attended.'],how:'Put this year’s time into the dance club or your teaching. Keep each program to one line.',go:['data-tool-open="activities"','Open Activity plan']},
 'Build applied career evidence':{level:1,why:['You are interested in business and finance, but the evidence so far is classes and programs.'],how:'Lead one business or service project with a clear goal and an end date.',go:['data-tool-open="activities"','Find a project idea']},
 'Plan senior-year rigor and recommendations':{level:2,why:['Colleges look at senior-year courses, and teachers write better letters when they know your work.'],how:'Keep your courses challenging, and choose two teachers to stay in touch with.',go:['data-tool-open="roadmap"','Open Course plan']},
 'Prepare your personal story thoughtfully':{level:2,why:['Teaching, dance and business can sound like three separate stories.'],how:'Write down specific moments from each one. Look for what they have in common.',go:['data-tool-open="essay"','Open Essay tutor']},
 'Add academic context':{level:1,go:['data-profile-section="academic"','Add academic records']},
 'Review academic direction':{level:2,go:['data-tool-open="roadmap"','Open Course plan']},
 'Add meaningful experiences':{level:1,go:['data-profile-section="activities"','Add an activity']},
 'Show sustained impact':{level:2,go:['data-profile-section="activities"','Update your activities']},
 'Explore career interests':{level:2,go:['data-tool-open="career"','Open the career compass']},
 'Connect interests with action':{level:2,go:['data-tool-open="activities"','Open Activity plan']}
};
const reportTiers={1:'You lead it, and few students do it',2:'You had real responsibility',3:'You took part and learned',4:'You were a member'};
const reportTierWhy={'demo-dance':'You founded it and you run it. Numbers would make it even stronger.','demo-teaching':'You wrote the lessons yourself, which few high school students do.','demo-social':'It supports your interest in service. Use what you learned in the dance club.','demo-business':'It shows interest. A project of your own would show more.','demo-finance':'It is a good start in finance. You took part rather than led.'};
const reportMetrics={
 'Leadership ownership':{avg:60,text:'You started a club and lead it, which counts for more than a title. Show how it grew while you ran it.'},
 'Community contribution':{avg:62,text:'Teaching and charity performances both help other people. Adding who you helped, and how many, would make this clearer.'},
 'Cross-cultural perspective':{avg:45,text:'Writing and teaching your own lessons on English and culture is uncommon. This is your most unusual strength.'},
 'Documented long-term impact':{avg:58,text:'This is your lowest result. The work is real, but nothing in your profile shows what changed because of it.'}
};
const reportCareer=[['What you are doing well','check',['You have taken programs in business, finance and social enterprise.','Your classes in economics, statistics and computer science support the same direction.']],['What sets you apart','bookmark',['You connect business with the arts and service, which most business applicants do not.','You have already run something: a club with performances and fundraising.']],['Where this is heading','map',['Your activities point toward social enterprise, where business serves a community.','One project that you lead would turn that interest into proof.']]];

const reportSections=r=>[
 {id:'fix',name:'What to fix first',tone:'apply',meta:r.detail.fullPriorities.length+' to work on'},
 {id:'strengths',name:'Strengths',tone:'explore',meta:r.detail.fullStrengths.length+' found'},
 {id:'academics',name:'Academics',tone:'discover',dim:0},{id:'testing',name:'Testing',tone:'discover',dim:1},
 {id:'activities',name:'Activities',tone:'explore',dim:2},{id:'career',name:'Career',tone:'explore',dim:4},
 {id:'awards',name:'Awards',tone:'apply',meta:r.detail.awards.length?r.detail.awards.length+' added':'None yet'},{id:'story',name:'Your story',tone:'apply',dim:3}
].map(s=>{const x=s.dim===undefined?null:r.dimensions[s.dim];return {...s,x,meta:x?(x.score!==null?reportOutOf5(x)+' out of 5':x.available?'Added':'Not added'):s.meta};});

/* Radar on the sample score, or a plain checklist of what the profile holds. */
const reportPoints=rows=>'<ul class="tool-points">'+rows.map(([t,b])=>'<li><strong>'+tx(t)+'</strong><span>'+tx(b)+'</span></li>').join('')+'</ul>';
const reportShort=['Academics','Testing','Activities','Your story','Career'];
function reportRadar(r){
 const n=5,cx=190,cy=152,R=104,pt=(i,v)=>{const a=(i/n*360-90)*Math.PI/180;return [cx+Math.cos(a)*R*v/5,cy+Math.sin(a)*R*v/5];},f=p=>p.map(v=>v.toFixed(1)).join(' '),ring=v=>'M'+reportShort.map((_,i)=>f(pt(i,v))).join('L')+'z',val=r.dimensions.map(x=>x.score/2);
 return '<svg class="report-radar" viewBox="0 0 380 300" role="img" aria-label="'+e('Scores out of 5: '+r.dimensions.map((x,i)=>reportShort[i]+' '+reportOutOf5(x)).join(', '))+'"><path class="radar-back" d="'+ring(5)+'"/><path class="radar-ring" d="'+[1,2,3,4].map(ring).join('')+reportShort.map((_,i)=>'M'+cx+' '+cy+'L'+f(pt(i,5))).join('')+'"/><g class="radar-shape"><path d="M'+val.map((v,i)=>f(pt(i,v))).join('L')+'z"/>'+val.map((v,i)=>{const p=pt(i,v);return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="5"/>';}).join('')+'</g>'
 +reportShort.map((name,i)=>{const [x,y]=pt(i,5.9),anchor=Math.abs(x-cx)<8?'middle':x>cx?'start':'end',dx=anchor==='start'?-6:anchor==='end'?6:0;return '<text x="'+(x+dx).toFixed(1)+'" y="'+(y-(i?2:8)).toFixed(1)+'" text-anchor="'+anchor+'">'+name+'<tspan class="radar-score" x="'+(x+dx).toFixed(1)+'" dy="17">'+reportOutOf5(r.dimensions[i])+'</tspan></text>';}).join('')+'</svg>';
}
const reportCoverage=r=>'<div class="report-coverage"><h3>'+r.coverage+' of 5 areas have something in them</h3><ul>'+r.dimensions.map((x,i)=>'<li>'+stopMark(x.available?'done':'todo')+'<span>'+reportShort[i]+'</span><span class="muted">'+(x.available?'Added':'Not added')+'</span></li>').join('')+'</ul></div>';
function assessmentHeader(r,actions=''){
 return '<section class="report-top" aria-labelledby="report-title"><div class="report-top-copy"><h2 id="report-title">'+(r.overall!==null?'<span class="report-score">'+r.overall.toFixed(1)+'<small> out of 5</small></span>':'')+e(r.stage)+'</h2><p>'+tx(r.strategy)+'</p>'+actions+'<p class="report-honest">'+(r.sample?'Sample scores from an example report. They do':'This prototype does not calculate scores. This report does')+' not predict admission.</p></div>'+(r.sample?reportRadar(r):reportCoverage(r))+'</section>';
}

/* A number, how strong it is and one line about it. */
const reportStats=rows=>'<div class="report-stats">'+rows.map(([k,v,word,text])=>'<div><h4>'+e(k)+'</h4><p class="report-figure">'+tx(v)+'</p>'+(word?'<p class="report-word">'+e(word)+'</p>':'')+(text?'<p class="muted">'+tx(text)+'</p>':'')+'</div>').join('')+'</div>';
const reportCompare=rows=>'<div class="report-compare"><h4>You and your school</h4><p class="muted small">School averages are made-up examples.</p>'+rows.map(([k,you,avg,a,b])=>'<div class="report-bars"><strong>'+e(k)+'</strong><dl><div><dt>You</dt><dd><span class="report-bar" style="--w:'+a+'%"></span>'+e(you)+'</dd></div><div class="avg"><dt>School average</dt><dd><span class="report-bar" style="--w:'+b+'%"></span>'+e(avg)+'</dd></div></dl></div>').join('')+'</div>';
const reportNote=t=>t?'<p class="report-note">'+tx(t)+'</p>':'';
const reportBullets=l=>'<ul class="tool-bullets">'+l.map(t=>'<li>'+tx(t)+'</li>').join('')+'</ul>';
const reportEmpty=(text,section,label)=>'<div class="empty"><p>'+e(text)+'</p>'+toolLink('data-profile-section="'+section+'"',e(label))+'</div>';
const tierMark=t=>'<span class="report-tier t'+t+'"><span class="tier-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Tier '+t+'</span>';

const reportBodies={
 fix(r){
  const rows=r.detail.fullPriorities.map(([t,b])=>({t,b,...(reportFixes[t]||{level:2})})),list=(level,title)=>{const l=rows.filter(x=>x.level===level);return l.length?'<h4 class="report-sub">'+title+'</h4><ol class="report-fixes">'+l.map(x=>'<li class="l'+level+'"><h5>'+tx(x.t)+'</h5>'+(r.sample&&x.why?reportBullets(x.why)+'<p><strong>How to fix it:</strong> '+tx(x.how)+'</p>':'<p>'+tx(x.b)+'</p>')+(x.go?toolLink(x.go[0],e(x.go[1])):'')+'</li>').join('')+'</ol>':'';};
  return list(1,'Matters most')+list(2,'Do these after');
 },
 strengths:r=>'<ol class="report-strengths">'+r.detail.fullStrengths.map(([t,b],i)=>'<li><span class="report-num" aria-hidden="true">'+(i+1)+'</span><div><h4>'+tx(t)+'</h4><p>'+tx(b)+'</p></div></li>').join('')+'</ol>',
 academics(r){
  const d=r.detail,has=d.academic.filter(x=>x[1]!=='Not provided');if(!has.length&&!d.coursework)return reportEmpty('No academic records yet. Add a GPA, class rank or your courses.','academic','Add academic records');
  const extra=r.sample?[['Nearly perfect','Strong grades in demanding classes.'],['Above a 4.0','You took advanced classes and did well in them.'],['Top 5% of the class','A clear strength in a large class.']]:[];
  return (has.length?reportStats(d.academic.map((x,i)=>[...x,...(extra[i]||[])]).filter(x=>x[1]!=='Not provided')):'')+(d.coursework?'<p><strong>Courses:</strong> '+tx(d.coursework)+'</p>':'')+(r.sample?reportCompare([['Unweighted GPA','3.9','3.4',97,85],['Class rank','Top 5%','Middle',95,50]]):'')+reportNote(d.academicTakeaway);
 },
 testing(r){
  const d=r.detail;if(!d.tests.length)return reportEmpty('No tests yet, and that is fine. A missing score is not a weakness.','tests','Add a test');
  const ap=d.tests.filter(t=>t.type==='AP'),other=d.tests.filter(t=>t.type!=='AP'),score=t=>t.status==='Planned'?'Planned':String(t.score??'')+(t.status==='Predicted'?' (predicted)':'');
  return (other.length?reportStats([...other.map(t=>[[t.type,t.subject].filter(Boolean).join(' '),score(t),r.sample?'Strong for most colleges':'']),...d.satSections.map(x=>[...x,'Out of 800'])]):'')+(ap.length?'<h4 class="report-sub">AP exams</h4><ul class="report-exams">'+ap.map(t=>'<li><span>'+tx(t.subject||'AP exam')+'</span><strong>'+e(score(t))+'</strong></li>').join('')+'</ul>':'')+(r.sample?reportCompare([['SAT','1520','1150',93,63]]):'')+reportNote(d.testingTakeaway);
 },
 activities(r){
  const d=r.detail;if(!d.activities.length)return reportEmpty('No activities yet. Clubs, jobs, family duties and projects all count.','activities','Add an activity');
  const tier=a=>Number(String(d.tierById[a.id]||'').replace(/\D/g,''))||0,item=a=>'<li><h5>'+tx(a.name)+'</h5><p class="muted small">'+tx([a.type,a.role,a.grade?'grades '+a.grade:'',a.hours?a.hours+' hours a week':''].filter(Boolean).join(', '))+'</p>'+(a.description?'<p>'+tx(a.description)+'</p>':'')+(r.sample&&reportTierWhy[a.id]?'<p class="report-why">'+e(reportTierWhy[a.id])+'</p>':'')+'</li>';
  const groups=[1,2,3,4].map(t=>[t,d.activities.filter(a=>tier(a)===t)]).filter(g=>g[1].length),rest=d.activities.filter(a=>!tier(a));
  return (groups.length?'<p class="muted">Tiers show how much an activity tells a college about you. Tier 1 says the most, tier 4 the least.</p>':'')+groups.map(([t,l])=>'<div class="report-tier-group"><div>'+tierMark(t)+'<p class="muted small">'+reportTiers[t]+'</p></div><ul>'+l.map(item).join('')+'</ul></div>').join('')+(rest.length?'<ul class="report-plain">'+rest.map(item).join('')+'</ul>':'')+(r.sample?reportNote('Two things you lead, both about teaching and performing for others. That is a clear theme, and more depth will help more than new activities.'):'');
 },
 career(r){
  const d=r.detail;if(!r.dimensions[4].available)return reportEmpty('No career interests yet. It is fine to be undecided.','college','Add your interests');
  return (r.sample?'<div class="report-three">'+reportCareer.map(([t,ic,l])=>'<div>'+ico(ic)+'<h4>'+t+'</h4>'+reportBullets(l)+'</div>').join('')+'</div>':'')+toolFacts(d.careerRows.filter(x=>x[1]!=='Not provided').filter(x=>!r.sample||x[0]!=='Applied learning'))+reportNote(d.careerTakeaway);
 },
 awards(r){
  const l=r.detail.awards;if(!l.length)return reportEmpty('No awards yet. School and local ones count too.','awards','Add an award');
  const place=a=>{const v=String(a.level||'').toLowerCase();return /national/.test(v)?0:/state/.test(v)?1:/region/.test(v)?2:3;};
  return '<div class="report-awards">'+['National or higher','State','Regional','Local and school'].map((t,i)=>{const x=l.filter(a=>place(a)===i);return '<div class="'+(x.length?'has':'')+'"><h4>'+t+'<span>'+x.length+'</span></h4>'+(x.length?'<ul>'+x.map(a=>'<li>'+tx(a.name)+'</li>').join('')+'</ul>':'<p class="muted small">None yet</p>')+'</div>';}).join('')+'</div>'+(r.sample?reportNote('A national result in dance is outside proof of your talent. An award in business or service would support the rest of your story.'):'');
 },
 story(r){
  const d=r.detail,m=d.narrativeMetrics;if(!d.positioningStatement&&!r.dimensions[3].available)return reportEmpty('Add your interests or activities, and a first draft of your story will appear here.','activities','Add an activity');
  return '<div class="report-spike"><h4>'+(r.sample?'What stands out about you':'A first draft of your story')+'</h4><p>'+(r.sample?'A teacher and performer who turns creative work into service':tx(d.positioningStatement))+'</p></div>'
  +(r.sample?'<h4 class="report-sub">How an admissions reader might describe you</h4><ol class="tool-points numbered"><li>'+e(r.name.split(' ')[0])+' is a strong student who started a dance club that puts on performances and raises money.</li><li>'+e(r.name.split(' ')[0])+' also writes and teaches lessons across cultures, and is starting to connect that work with business.</li></ol><p><strong>How you could say it:</strong> '+tx(d.positioningStatement)+'</p>':'')
  +(m.length?'<h4 class="report-sub">What supports your story</h4><p class="muted">Select one to see why.</p><div class="report-fit"><div class="report-fit-tabs" role="group" aria-label="What supports your story">'+m.map(([n,p],i)=>'<button data-report-fit="'+i+'" aria-pressed="'+(i===0)+'"><strong>'+p+'%</strong><span>'+e(n)+'</span></button>').join('')+'</div>'+m.map(([n,p],i)=>{const x=reportMetrics[n]||{avg:50,text:''};return '<div class="report-fit-panel"'+(i?' hidden':'')+'><h5>'+e(n)+'</h5><div class="report-scale" style="--v:'+p+'%;--a:'+x.avg+'%"><span></span><i></i></div><p class="muted small">You '+p+'%, average applicant '+x.avg+'% (made-up example)</p><p>'+e(x.text)+'</p></div>';}).join('')+'</div>':'')
  +reportNote(d.narrativeTakeaway.replace('The student’s own','Your own').replace('listing summer','only listing summer'));
 }
};
function assessmentReportViews(r,actions=''){
 const list=reportSections(r),old=Number(r.grade)>=10;
 return assessmentHeader(r,actions)+'<div class="report"><nav class="report-nav" aria-label="Report sections"><ol>'+list.map((s,i)=>'<li data-tone="'+s.tone+'"><button data-report-go="'+s.id+'"'+(i?'':' aria-current="true"')+'><span class="report-stop" aria-hidden="true">'+(i+1)+'</span><span><strong>'+s.name+'</strong><small>'+e(s.meta)+'</small></span></button></li>').join('')+'</ol></nav><div class="report-main">'
 +list.map(s=>'<section class="report-section" id="report-'+s.id+'" data-tone="'+s.tone+'" tabindex="-1" aria-labelledby="report-h-'+s.id+'"><div class="report-head"><h3 id="report-h-'+s.id+'">'+s.name+'</h3>'+(s.x&&s.x.score!==null?'<span>'+reportWord(s.x)+', '+reportOutOf5(s.x)+' out of 5</span>':'')+'</div>'+reportBodies[s.id](r)+'</section>').join('')
 +'<section class="report-section"><div class="report-head"><h3>Use this report</h3></div><p>'+tx(r.detail.collegeRange).replace(/College List Builder/g,'the College list')+'</p><p class="report-links">'+toolLink('data-tool-open="'+(old?'major':'activities')+'"',old?'Explore best-fit majors':'Explore activities')+toolLink('data-tool-open="college"','Open College list')+'</p></section></div></div>';
}

document.addEventListener('click',ev=>{
 const go=ev.target.closest('[data-report-go]'),fit=ev.target.closest('[data-report-fit]');
 if(go){const el=$('report-'+go.dataset.reportGo);el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});el.focus({preventScroll:true});}
 if(fit){const box=fit.closest('.report-fit'),i=Number(fit.dataset.reportFit);box.querySelectorAll('[data-report-fit]').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));box.querySelectorAll('.report-fit-panel').forEach((p,n)=>p.hidden=n!==i);}
});
/* The numbered stops follow the student down the page. */
window.addEventListener('scroll',()=>{
 const nav=document.querySelector('.report-nav');if(!nav)return;const all=[...document.querySelectorAll('.report-section[id]')],end=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
 let at=all.filter(s=>s.getBoundingClientRect().top<200).pop()||all[0];if(end)at=all.at(-1);
 nav.querySelectorAll('button').forEach(b=>{const on='report-'+b.dataset.reportGo===at.id;if(on===b.hasAttribute('aria-current'))return;if(on){b.setAttribute('aria-current','true');const ol=nav.firstElementChild;if(ol.scrollWidth>ol.clientWidth)ol.scrollLeft=b.parentElement.offsetLeft-16;}else b.removeAttribute('aria-current');});
},{passive:true});
