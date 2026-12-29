/* What each step is called as an action, and the noun its button uses. */
const dashActions={career:['Find careers that fit your interests','career discovery'],roadmap:['Plan your high school courses','course plan'],activities:['Plan your activities','activity plan'],testplan:['Plan your tests','test plan'],buildprofile:['Build your profile','profile'],assessment:['See where you stand today','profile assessment'],major:['Explore majors that fit you','major search'],college:['Build your college list','college list'],chances:['Improve your admission chances','improvement plan'],applications:['Set up your application tracker','application tracker'],eaed:['Decide where to apply early','EA/ED decision'],recommendation:['Prepare for recommendation letters','recommendation prep'],essay:['Work on your application essays','essay work'],scholarships:['Find scholarships','scholarship search'],'aid-tracking':['Record your FAFSA or TASFA status','aid tracker']};
const dashYear={6:'Sixth grade',7:'Seventh grade',8:'Eighth grade',9:'Freshman year',10:'Sophomore year',11:'Junior year',12:'Senior year'};
const dashGrade=()=>Number(data.current_school_year)||11;
const dashLower=s=>s[0].toLowerCase()+s.slice(1);
const dashJoin=list=>list.length<2?list.join(''):list.slice(0,-1).join(', ')+' and '+list[list.length-1];
/* An action the student can read on its own. A saved result that no longer matches the profile asks for an update. */
const dashTitle=id=>resultNeedsUpdate(id)?'Update your '+dashActions[id][1]:dashActions[id][0];
const dashStep=id=>['roadmap','testplan'].includes(id)?'highschool':id;
const dashDated=id=>taskDefs.some(t=>t.id===id);
const dashRealDate=id=>taskDates[id]?.date&&!taskDates[id].sample?taskDates[id].date:null;

/* Open work in the order that suits the grade. Dates the student set come first; a step that others wait for moves ahead of them. */
function dashOpenTasks(){
 const j=gradeJourney(),order=[...new Set([j.primary,...j.next,...j.priority,...journeyMilestones.map(m=>m.id)])];
 const open=order.filter(id=>milestoneEligible(id)&&needsAction(id));
 const dated=open.filter(dashRealDate).sort((a,b)=>dateDistance(dashRealDate(a))-dateDistance(dashRealDate(b)));
 return [...new Set([...dated,...open.map(id=>missingPrerequisite(id)||id),...open])];
}

function dashWhy(id,focus){
 const j=gradeJourney(),date=dashRealDate(id),days=dateDistance(date);
 if(days<=14)return days<0?'The due date you set, '+displayDate(date)+', has passed.':'You set a due date of '+displayDate(date)+'.';
 if(focus?.reason)return focus.reason.match(/[^.!?]+[.!?]?/g).pop().trim();
 if(id==='chances'&&portfolioResults.college)return 'Find your gaps and make a plan for the colleges on your list.';
 if(id==='roadmap')return 'Connect your courses to graduation requirements and career goals.';
 return id===j.primary?j.intro:dashboardFeature(id,dashGrade()).description;
}

function dashNeeds(id){
 if(id==='assessment')return assessmentCanGenerate()?'Everything it needs is already in your profile.':'Still needed: one detail about your grades, tests, activities, awards or interests.';
 const list=selectedFeature(id).sections;if(!list.length)return 'It does not need anything from your profile.';
 const words={basic:'school details',academic:'GPA',tests:'test scores',activities:'activities',awards:'awards',references:'references',college:id==='college'?'college preferences':'career interests'};
 const missing=list.filter(s=>readinessMissing(s,id).length).map(s=>words[s]);
 return missing.length?'Still needed: '+dashJoin(missing)+'. You add '+(missing.length>1?'these':'this')+' when you start.':profileHasStarted()?'Everything it needs is already in your profile.':'You can start now. Nothing else is needed.';
}

/* The picture and the next step. Stops sit on the trail, so their positions come from the drawing. */
function dashJourney(states,names,copy,label){
 return '<section class="dash-next" aria-label="Your next step"><div class="dash-next-in">'+journeyScene(dashGrade(),states)+'<div class="dash-next-copy">'+copy+'</div><div class="dash-trail"><p>'+e(label)+'</p><ol>'+trailStops(states.length).map(([x,y],i)=>{const st=states[i],now=st==='now',inner=stopMark(st)+'<span class="dash-stop-name">'+(now?'<span class="dash-here">You are here</span>':'')+e(toolName(names[i]))+(st==='done'?'<span class="sr-only">, done</span>':'')+'</span>';return '<li class="'+st+'" style="--x:'+(x/trailW*100).toFixed(2)+'%;--y:'+(y/trailH*100).toFixed(2)+'%"'+(now?' aria-current="step">'+inner:'><button data-tool-open="'+names[i]+'">'+inner+'</button>')+'</li>';}).join('')+'</ol></div></div></section>';
}
function dashNextPanel(focus){
 if(!focus){const m=journeyPhases.find(p=>dashGrade()>=Number(p.grades.match(/\d+/)[0])&&p.id!=='fund')||journeyPhases[0],ids=MODSTEPS[m.id];return dashJourney(ids.map(()=>'done'),ids,'<h2>You are up to date</h2><p>Every step for your grade is done. Keep your profile current so your plans stay useful.</p><button class="btn primary" data-action="full">Review your profile</button>',moduleNames[m.id]+', all steps done');}
 const id=focus.id,stale=resultNeedsUpdate(id),step=dashStep(id),module=journeyPhases.find(p=>MODSTEPS[p.id].includes(step)),steps=MODSTEPS[module.id];
 const button=(stale?'Update ':stateOf(id)==='started'?'Continue ':'Start ')+dashActions[id][1],states=steps.map(s=>s===step?'now':stateOf(s)==='complete'?'done':'todo');
 return dashJourney(states,steps,'<h2>Next: '+e(dashLower(dashTitle(id)))+'</h2><p>'+e(dashWhy(id,focus))+'</p><p class="dash-needs">'+e(dashNeeds(id))+'</p><button class="btn primary" '+(stale?'data-result-edit':'data-tool-open')+'="'+id+'">'+e(button)+ico('arrow')+'</button>','Step '+(steps.indexOf(step)+1)+' of '+steps.length+' in '+moduleNames[module.id]);
}

/* Date or state, as words. An overdue or close date also gets an icon. */
function dashWhen(id){
 const date=dashRealDate(id);
 if(!date){if(missingPrerequisite(id))return 'Needs your college list';return stateOf(id)==='started'?'In progress':dashDated(id)?'No date set':'Not started';}
 const days=dateDistance(date);return days<0?'<span class="tag warn">'+ico('alert')+'Overdue, '+e(displayDate(date))+'</span>':days<=14?'<span class="tag warn">'+ico('clock')+'Due '+e(displayDate(date))+'</span>':'Due '+e(displayDate(date));
}

function dashComing(focus){
 const open=dashOpenTasks().filter(id=>id!=='buildprofile'),next=open.filter(id=>id!==focus?.id),rows=next.slice(0,3);
 return '<section class="dash-block" aria-labelledby="dash-coming"><div class="dash-block-head"><h2 id="dash-coming">Coming up</h2>'+(next.length>rows.length?'<button class="linkbtn small" data-action="tasks">See all tasks</button>':'')+'</div>'+(rows.length?'<p class="muted small">After your next step, choose from here.</p><ul class="rows dash-rows">'+rows.map(id=>'<li><button class="dash-row" '+(resultNeedsUpdate(id)?'data-result-edit':'data-tool-open')+'="'+id+'"><span class="dash-row-main"><strong>'+e(dashTitle(id))+'</strong><span>'+e(moduleNames[moduleForTool(id).id])+'</span></span><span class="dash-row-side">'+dashWhen(id)+'</span></button></li>').join('')+'</ul>':'<p class="muted">Nothing else for your grade right now.</p>')+'</section>';
}

function dashModuleRow(p,focus){
 const grade=dashGrade(),steps=MODSTEPS[p.id],done=steps.filter(id=>stateOf(id)==='complete').length,step=focus&&dashStep(focus.id),starts=Number(p.grades.match(/\d+/)[0]);
 const early=grade<starts&&!steps.some(id=>id!=='buildprofile'&&stateOf(id)==='complete')&&!steps.includes(step);
 let next='Starts in grade '+starts;
 if(!early){
  const open=steps.filter(id=>stateOf(id)!=='complete'),ready=steps.includes(step)?step:open.find(id=>grade>=MS(id).start&&!missingPrerequisite(id));
  next=ready?'Next: '+toolName(ready):!open.length?'All steps done':grade<MS(open[0]).start?toolName(open[0])+' starts in grade '+MS(open[0]).start:'Needs your college list first';
 }
 const here=steps.includes(step);
 return '<li><button class="dash-tile'+(early?' early':'')+'" data-tone="'+p.id+'" data-module="'+p.id+'"><span class="dash-tile-art">'+moduleScene(p.id)+(here?'<span class="dash-tile-here">Your next step</span>':'')+'</span><span class="dash-tile-copy"><strong>'+e(moduleNames[p.id])+'</strong><span>'+e(next)+'</span>'+(early?'':'<span class="dash-tile-route"><span aria-hidden="true">'+routeLine(p.id)+'</span><span>'+done+' of '+steps.length+' done</span></span>')+'</span></button></li>';
}

function dashProfileBar(){const n=sections.filter(x=>reviewed.has(x.id)).length;return '<div class="dash-profile-bar"><div class="progress-line"><span style="width:'+Math.round(n/sections.length*100)+'%"></span></div><span>'+n+' of '+sections.length+' sections done</span></div>';}
function dashProfileLine(){
 const gaps=sections.filter(s=>!reviewed.has(s.id)),names=gaps.map(s=>s.name.toLowerCase()),started=profileHasStarted();
 const text=!gaps.length?'All '+sections.length+' sections are reviewed.':!started?'Nothing added yet. Tools ask for what they need as you go.':gaps.length>3?gaps.length+' of '+sections.length+' sections still to review, starting with '+names[0]+'.':'Still to review: '+dashJoin(names)+'.';
 return '<section class="dash-block dash-profile" aria-labelledby="dash-profile"><h2 id="dash-profile">Your profile</h2>'+dashProfileBar()+'<p class="muted">'+e(text)+' <button class="linkbtn" data-action="full">'+(!gaps.length?'Edit profile':started?'Continue profile':'Start your profile')+'</button></p></section>';
}

function dashboard(){
 mode='dashboard';feature=null;railActiveTool=null;syncProfileMilestone();nav();crumb();
 const grade=dashGrade(),focus=journeyFocus(),name=[data.first_name,data.last_name].filter(Boolean).join(' '),year=data.expected_graduation_year;
 $('workspace').innerHTML='<div class="dash">'+pageHead((dashYear[grade]||'Your')+' plan',[name,year?'class of '+year:''].filter(Boolean).join(', '))+dashNextPanel(focus)+'<section class="dash-block dash-plan" aria-labelledby="dash-plan"><h2 id="dash-plan">Your plan has four parts</h2><p class="muted small">Open one to see its steps and what you have saved.</p><ul class="dash-tiles">'+journeyPhases.map(p=>dashModuleRow(p,focus)).join('')+'</ul></section><div class="dash-columns">'+dashComing(focus)+dashProfileLine()+'</div></div>';
 firstVisit=false;justSaved=null;
}

/* My Tasks */
function dashTaskStatus(id){
 if(!needsAction(id))return 'Done';
 if(taskDates[id]?.sample)return 'Example date';
 return dashRealDate(id)&&dateDistance(dashRealDate(id))>14?(stateOf(id)==='started'?'In progress':'Not started'):dashRealDate(id)?dashWhen(id):id===journeyFocus()?.id?'Next step':dashWhen(id).replace('No date set','Not started');
}
function dashTaskRow(id){
 const done=!needsAction(id),state=done?'done':id===journeyFocus()?.id?'now':'todo',title=dashTitle(id);
 return '<li class="dash-task"><button class="dash-row" '+(resultNeedsUpdate(id)?'data-result-edit':'data-tool-open')+'="'+id+'">'+stopMark(state)+'<span class="dash-row-main"><strong>'+e(title)+'</strong><span>'+e(moduleNames[moduleForTool(id).id])+'</span></span><span class="dash-row-side" data-dash-status="'+id+'">'+dashTaskStatus(id)+'</span></button>'+(dashDated(id)&&!done?'<label class="dash-date"><span>Due<span class="sr-only"> date for '+e(dashLower(title))+'</span></span><input type="date" data-task-date="'+id+'" value="'+e(taskDates[id]?.date||'')+'"></label>':'<span class="dash-date"></span>')+'</li>';
}
function openTasks(){
 mode='tasks';feature=null;railActiveTool=null;syncProfileMilestone();nav();crumb('My Tasks');
 const focus=journeyFocus()?.id,open=dashOpenTasks(),soon=open.filter(id=>dashRealDate(id)&&dateDistance(dashRealDate(id))<=14),waits=id=>missingPrerequisite(id)&&!soon.includes(id),blocked=open.filter(waits),ready=open.filter(id=>!soon.includes(id)&&!waits(id)).sort((a,b)=>Number(b===focus)-Number(a===focus)),done=journeyMilestones.map(m=>m.id).filter(id=>milestoneEligible(id)&&!needsAction(id)),sample=open.some(id=>taskDates[id]?.sample);
 const fold=(title,ids)=>ids.length?'<details class="dash-block dash-fold"><summary><h2>'+title+' ('+ids.length+')</h2>'+ico('down')+'</summary><ul class="rows dash-rows">'+ids.map(dashTaskRow).join('')+'</ul></details>':'';
 const group=(title,ids)=>ids.length?'<section class="dash-block"><h2>'+title+'</h2><ul class="rows dash-rows">'+ids.map(dashTaskRow).join('')+'</ul></section>':'';
 $('workspace').innerHTML='<div class="dash dash-tasks">'+pageHead('My Tasks',sample?'Example dates are placeholders, not official deadlines. Replace them with your own.':open.some(dashDated)?'Add your own due dates. Confirm official deadlines with each college or program.':'Everything you can work on in your grade.')+(open.length?guideLine('<strong>Start at the top.</strong> Select a task to open it.'+(open.some(dashDated)?' Add a due date, and anything due in the next two weeks moves up.':'')):'<p class="muted">Every task for your grade is done.</p>')+group('Due soon',soon)+group('Ready now',ready.slice(0,4))+group('After your college list',blocked)+fold('More for your grade',ready.slice(4))+fold('Done',done)+'</div>';
 window.scrollTo(0,0);
}
/* Update the row in place after a date change, so nothing jumps while the student is still typing. */
document.addEventListener('change',ev=>{const id=ev.target.dataset?.taskDate;if(!id||mode!=='tasks')return;const status=document.querySelector('[data-dash-status="'+id+'"]');if(status)status.innerHTML=dashTaskStatus(id);});

/* First run: one question on one screen. */
function onboarding(){
 const refocus=document.activeElement?.dataset?.onboardGrade;
 mode='onboarding';feature=null;susanRefresh();document.body.classList.add('is-onboarding');document.body.dataset.view=mode;crumb();
 const j=gradeJourneys[onboardingGrade],choice=g=>'<button class="dash-grade" data-onboard-grade="'+g+'" aria-label="Grade '+g+'" aria-pressed="'+(g===onboardingGrade)+'">'+g+'</button>';
 const group=(title,grades)=>'<div class="dash-grade-group" role="group" aria-label="'+title+'"><h2>'+title+'</h2><div>'+grades.map(choice).join('')+'</div></div>';
 $('workspace').innerHTML='<div class="dash-start"><div class="dash-start-art">'+journeyScene(Number(onboardingGrade)||9,['now','todo','todo','todo'])+'</div><h1>What grade are you in?</h1><p class="muted">Your plan starts with what matters for your grade. You can add the rest of your information later.</p><div class="dash-grades">'+group('Middle school',['6','7','8'])+group('High school',['9','10','11','12'])+'</div><p class="dash-start-focus" aria-live="polite">'+(j?'<strong>'+e(j.focus)+'.</strong> '+e(j.intro):'')+'</p><button class="btn primary" data-action="onboard-continue"'+(j?'':' disabled')+'>'+(j?'Continue to your grade '+onboardingGrade+' plan':'Choose a grade to continue')+'</button>'+(Number(onboardingGrade)>=11?'<p class="muted small">Or begin with your profile: <button class="linkbtn" data-onboard-profile="full">fill in the form</button> or <button class="linkbtn" data-onboard-profile="resume">upload a resume</button></p>':'')+'<p class="muted small dash-start-preview">Prototype previews: <button class="linkbtn" data-action="school-demo">School Edition, grade 9</button> or <button class="linkbtn" data-action="returning-preview">returning student</button></p></div>';
 if(refocus)document.querySelector('[data-onboard-grade="'+refocus+'"]')?.focus();
}
