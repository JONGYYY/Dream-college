/* Directions. Every screen says what to do now; every finished step points to the next one. */
/* Used instead when a check page also asks for tests, activities, awards or references. */
const detailRecords='Fill in any marked boxes. For each other part, add what you have or check the box that says you don’t have any yet. Then select the yellow button.';
const detailStep=['Add your details','Fill in the marked boxes, then select the yellow button. We save your answers to your profile.'];
/* steps: [name, what to do]. at(screen): the step the student is on. Tools with one screen only need "say". */
const toolGuides={
 career:{steps:[['Answer 24 statements','Rate how much each statement sounds like you. There are no wrong answers, and you can stop and come back.'],['Choose your directions','Keep the directions you want to explore, then save them.']],at:s=>s==='results'?1:0,home:'Select the yellow button to answer the statements, or pick any slice of the compass to look around first.'},
 'career-clusters':{say:'Open a cluster to learn more about it, then use your favorite in your course plan.'},
 'career-fit':{say:'Ask yourself the question under each cluster. Keep the ones where you have a good answer.'},
 'career-explore':{say:'Look for something that sounds interesting and open it. You can save it from there.',cluster:'Read through the ideas below. Save the cluster if you like it, or build a course plan around it.'},
 highschool:{say:'Make your course plan first, then do the others. They use the direction you choose there.'},
 roadmap:{steps:[['Set your starting point','Answer the short questions below. Your best guess is fine, because you can change it later.'],['Fill in your plan','Select any box to change it. Start with your current grade, then save the plan.']],at:s=>s==='grid'?1:0},
 activities:{steps:[detailStep,['Shortlist activities','Open the ones that interest you and shortlist at least one.'],['Save your plan','You have something on your shortlist. Save your activity plan to finish.']],at:s=>s==='inputs'?0:discoveryUi.activities.saved.length&&s==='list'?2:1,inputs:'Tell us what you would like to do, then see activity ideas.'},
 testplan:{steps:[['Add your exams','Select “Add an exam”, or check the box if you have none planned.'],['Set dates and save','Choose each exam and add a target date if you have one. Then save your test plan.']],at:()=>testPlan.rows.length||testPlan.noTests?1:0},
 assessment:{steps:[detailStep,['Read your report','Start with “What to fix first” and pick one thing to do this month. Then save the report.']],at:()=>1},
 major:{steps:[detailStep,['Get your majors','Select the yellow button to see example majors. You can research each one from the result.']],at:()=>1},
 college:{steps:[detailStep,['Choose colleges','Add colleges you like. Try to have at least one likely, one target and one reach.'],['Save your list','You have a balanced list. Save it, and the next steps will use it.']],at:s=>s==='inputs'?0:s==='list'&&['Likely','Target','Reach'].every(t=>collegeUi.saved.some(i=>sampleColleges[i].type===t))?2:1,inputs:'Tell us what you are looking for, then see example colleges.',college:'Look through the tabs. If you like this college, add it to your list.'},
 chances:{say:'Read the three steps for this college, then save them as your improvement plan.'},
 applications:{say:'For each college, choose a round, copy the deadline from its website and set your status. Save when you finish.'},
 eaed:{say:'Look over the round for each college, then create your checklist to compare your options.'},
 essay:{say:'Create an outline to brainstorm from. Write the essay in your own words.'},
 recommendation:{say:'Create your checklist, then talk to one teacher or counselor about writing for you.'},
 scholarships:{steps:[['Answer one question','Choose your income range, or prefer not to answer. Then see scholarships.'],['Shortlist scholarships','Open the ones you might fit and shortlist at least one.'],['Save your shortlist','You have something on your shortlist. Save it to finish.']],at:s=>s==='inputs'?0:discoveryUi.scholarships.saved.length&&s==='list'?2:1},
 'aid-tracking':{say:'Ask your counselor which form applies to you. Choose it here, then record your status and target date.'}
};
/* The direction strip under a tool title. */
function guideStrip(id,screen){
 const g=toolGuides[id];if(!g||['needs-college','missing','empty'].includes(screen))return '';
 const item=/^item-/.test(screen),i=g.steps?g.at(screen):-1;
 const say=screen==='details'?(pre?.kinds.length?detailRecords:detailStep[1]):item?'Read about this one. If it suits you, add it to your shortlist.':(/^(cluster|college)-/.test(screen)&&g[screen.split('-')[0]])||g[screen]||(g.steps?g.steps[i][1]:g.say);
 let steps=g.steps||null,now=i;if(screen==='details'){steps=steps&&steps[0]===detailStep?steps:[detailStep,['Get your result','']];now=0;}
 return '<section class="guide" aria-label="What to do here">'+(steps?'<ol class="guide-steps">'+steps.map(([name],n)=>{const s=n<now?'done':n===now?'now':'todo';return '<li class="'+s+'"'+(s==='now'?' aria-current="step"':'')+'>'+stopMark(s)+'<span>'+e(name)+(s==='done'?'<span class="sr-only">, done</span>':'')+'</span></li>';}).join('')+'</ol>':'')+'<p class="guide-now">'+ico('sign')+'<span><strong>Do this now:</strong> '+e(say)+'</span></p></section>';
}
/* One direction line for pages that are not tools. */
const guideLine=text=>'<p class="guide guide-now">'+ico('sign')+'<span>'+text+'</span></p>';

/* After a result is saved: the route with this stop filled in, and a button to the next stop. */
let justSaved=null;
const engineSaveDemoResult=saveDemoResult;
saveDemoResult=function(id){engineSaveDemoResult(id);if(portfolioResults[id])justSaved=id;};
const guideHome=id=>moduleForTool(id)||journeyPhases.find(p=>MODSTEPS[p.id].includes(id));
function stepDone(id){
 const fresh=justSaved===id,next=nextToolId(),home=guideHome(id);justSaved=null;if(!home)return '';
 const target=next==='highschool'?modTarget('highschool'):next,steps=MODSTEPS[home.id],here=dashStep(id);
 return '<section class="step-done'+(fresh?' fresh':'')+'" aria-label="What to do next"><div><h2>'+(fresh?'Saved. That step is done.':'This step is done')+'</h2><p>'+(next?'Next stop: '+e(dashLower(dashActions[target]?.[0]||toolName(target)))+'.':'You have finished every step for your grade.')+'</p>'
 +(next?'<button class="btn primary" data-tool-open="'+target+'">Go to '+e(toolName(target))+ico('arrow')+'</button>':'<button class="btn primary" data-nav="dashboard">Back to your dashboard</button>')+'</div><ol class="step-done-route">'+steps.map(s=>{const st=stepState(s);return '<li class="'+st+(s===here?' here':'')+'">'+stopMark(st)+'<span>'+e(toolName(s))+(st==='done'?'<span class="sr-only">, done</span>':'')+'</span></li>';}).join('')+'</ol></section>';
}

/* ---------- Show me around: a short tour, only when the student asks ---------- */
const tours={
 dashboard:[['.dash-next','Your next step','The yellow button is always the best thing to do now. The trail shows how far along you are.'],['.dash-plan','The four parts of your plan','Each picture is one part. Open it to see its steps and what you have saved.'],['.dash-coming','Coming up','When you finish your next step, choose from here. Anything with a due date moves to the top.'],['#navigation','Your own pages','My Profile holds your details, My Tasks lists everything to do and My Portfolio keeps your results.'],['#susan-launcher','Stuck?','Ask Susan a question from any page.']],
 module:[['.mod-step.open','Start here','This is the step to work on. It shows what you need and has the button to begin.'],['.mod-route','Your route','Go from top to bottom. You can open any step early, and go back to finished ones.'],['.mod-panel','What you have so far','Everything you save in this part of your plan shows up here.']],
 tasks:[['.dash-task','Start at the top','Tasks are in the order we suggest. Select one to open it.'],['.dash-date input','Add your own dates','A task due in the next two weeks moves to “Due soon”.'],['.dash-fold','The rest','Open these lists to see later tasks and the ones you finished.']],
 portfolio:[['.tool-result','Your results','Open one to read it, download it or change it.'],['.tool-tag-warn,.tag.warn','Needs update','Your profile changed after you saved this. Open it and save it again.']],
 result:[['.step-done','Where to go next','This button takes you to the next step in your plan.'],['.tool-actions','Use this result','Open it to make changes, or download a copy.']],
 profile:[['.page-head .btn.primary','Continue here','This opens the first section that still needs something.'],['.prof-overview','Your sections','Select any row to add or change details.'],['.page-head .btn.secondary','Have a resume?','Upload it and choose which details to keep.']],
 start:[['.prof-ways','Three ways to begin','They fill in the same profile. Start with whichever is easiest for you.']],
 section:[['.prof-nav','Sections','Move between sections in any order. A check means the section is done.'],['.prof-main .btn.primary','Save as you go','This saves the section and opens the next one.']],
 tool:[['.guide','Your directions','These steps show where you are and what to do now.'],['.prof-need','What we still need','Fill in these boxes. A red star means the box is required.'],['.report-top','Your overall result','The score sums up your profile. The shape shows which areas are strongest.'],['.report-nav','The sections','Select a number to jump to that part of the report.'],['#report-fix','Start here','Each item says why it matters and how to fix it. Pick one.'],['.dial-wrap','The compass','Select a part of the compass and the needle turns to it. Read about it on the right.'],['.workspace .btn.primary','Then select this','The yellow button moves you forward.'],['#breadcrumb button','Go back','This returns you to the full route.']]
};
const tourKey=()=>mode==='comprehensive'?(profView==='overview'?'profile':'section'):mode==='profile-start'?'start':['feature','progressive','resume'].includes(mode)?'tool':mode;
const tourSeen=el=>el&&el.checkVisibility()&&el.getBoundingClientRect().width>0;
let tour=null;
function tourStart(){const stops=(tours[tourKey()]||tours.tool).filter(([sel])=>tourSeen(document.querySelector(sel)));if(!stops.length)return;susanShow(false,false);tour={stops,i:0};
 document.body.insertAdjacentHTML('beforeend','<div class="tour" id="tour"><div class="tour-spot"></div><div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text" tabindex="-1"></div></div>');tourShow();}
function tourShow(){
 const [sel,title,text]=tour.stops[tour.i],last=tour.i===tour.stops.length-1,card=document.querySelector('.tour-card');
 card.innerHTML='<p class="tour-count">'+(tour.i+1)+' of '+tour.stops.length+'</p><h2 id="tour-title">'+e(title)+'</h2><p id="tour-text">'+e(text)+'</p><div class="tour-actions"><button class="btn violet" data-tour="next">'+(last?'Got it':'Next')+'</button>'+(tour.i?'<button class="btn quiet" data-tour="back">Back</button>':'')+(last?'':'<button class="btn quiet" data-tour="end">Close</button>')+'</div>';
 const el=document.querySelector(sel),box=el.getBoundingClientRect();if(getComputedStyle(el).position!=='fixed')window.scrollTo(0,Math.max(0,window.scrollY+box.top-Math.max(88,(innerHeight-Math.min(box.height,innerHeight*.5))/2-60)));
 tourPlace();card.focus({preventScroll:true});
}
function tourPlace(){
 if(!tour)return;const b=document.querySelector(tour.stops[tour.i][0])?.getBoundingClientRect(),spot=document.querySelector('.tour-spot'),card=document.querySelector('.tour-card');if(!b){tourEnd();return;}
 const top=Math.max(4,b.top-8),bottom=Math.min(innerHeight-4,b.bottom+8),left=Math.max(4,b.left-8),right=Math.min(innerWidth-4,b.right+8);
 Object.assign(spot.style,{top:top+'px',left:left+'px',width:right-left+'px',height:bottom-top+'px'});
 const w=card.offsetWidth,h=card.offsetHeight;let x=left,y=bottom+12;
 if(y+h>innerHeight-8)y=top-h-12;
 if(y<8){if(right+12+w<innerWidth-8){x=right+12;y=Math.min(top,innerHeight-h-8);}else if(left-12-w>8){x=left-12-w;y=Math.min(top,innerHeight-h-8);}else y=innerHeight-h-16;}
 card.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';card.style.top=Math.max(8,y)+'px';
}
function tourEnd(){if(!tour)return;tour=null;$('tour')?.remove();$('tour-open').focus({preventScroll:true});}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-tour]');if(!b)return;const d=b.dataset.tour;if(d==='open')tourStart();else if(d==='end'||(d==='next'&&tour.i===tour.stops.length-1))tourEnd();else{tour.i+=d==='next'?1:-1;tourShow();}});
document.addEventListener('keydown',ev=>{if(!tour)return;if(ev.key==='Escape'){tourEnd();return;}if(ev.key!=='Tab')return;const list=[...document.querySelectorAll('.tour-card button')],at=list.indexOf(document.activeElement);ev.preventDefault();list[(at+(ev.shiftKey?-1:1)+list.length)%list.length].focus();});
window.addEventListener('resize',tourPlace);window.addEventListener('scroll',tourPlace,{passive:true});
