/* Module pages: one shared route of steps, plus one panel of real state per module. */
const moduleOutcomes={
 discover:'You end up with career directions you like and a high school plan that supports them.',
 explore:'You end up with majors to consider and a balanced list of colleges that fit you.',
 apply:'You end up with a plan for each application, plus your essays and recommendation materials.',
 fund:'You end up with a scholarship shortlist and a clear record of your aid application.'
};
/* Per step: outcome in one line, what happens inside, and the button label. */
const moduleStepCopy={
 career:['Find career directions that fit you','Rate short statements about your interests, strengths, character and values. You then choose which suggested career clusters to save.','Find my career directions'],
 'career-clusters':['Compare the career clusters you saved','Review your saved clusters and open any of them to see careers, skills and related majors.','Open my career clusters'],
 highschool:['Plan your courses and tests',null,null],
 roadmap:['Plan courses for each year of high school','Pick a career cluster and a goal, then edit a year-by-year plan of courses, activities and milestones.','Plan my courses'],
 activities:['Choose activities worth your time','Look through activity ideas, see what each involves and save the ones you want to try.','Plan my activities'],
 testplan:['Decide which exams to take and when','List the exams you expect to take with target dates and preparation notes. You can also record that you have none planned.','Plan my tests'],
 buildprofile:['Add the details your recommendations use','Fill in what you have now, or upload a resume. Later steps reuse it, so you enter each detail once.','Build my profile'],
 assessment:['See your strengths and what to work on','Review your academics, testing, activities, story and career direction together. It works with a partial profile.','Assess my profile'],
 major:['Shortlist majors that suit you','Compare majors against your interests and academic record, then save the ones you want to research.','Explore majors'],
 college:['Build a list of likely, target and reach colleges','Set your preferences, look through matching colleges and save a balanced list.','Build my college list'],
 chances:['Find what to strengthen for each college','Open a college on your list, see where your profile has gaps and save a plan to improve.','Improve my chances'],
 applications:['Track rounds, deadlines and status','Set an application round, a deadline and a status for every college on your list.','Track my applications'],
 eaed:['Choose when to apply to each college','Compare early action, early decision, restrictive early action and regular decision for your colleges.','Compare application rounds'],
 essay:['Draft and revise your essays','Brainstorm, draft and revise in your own voice, with feedback along the way.','Work on my essay'],
 recommendation:['Give your recommenders what they need','Collect the accomplishments and examples you want your teachers or counselor to know about.','Prepare my materials'],
 scholarships:['Save scholarships you can apply for','Look through scholarships, check whether you fit and save a shortlist.','Find scholarships'],
 'aid-tracking':['Record where your aid application stands','Choose FAFSA, TASFA or your school opt-out process, then record its status and target date.','Update my aid status']
};
const modFocusId=()=>journeyFocus()?.id||null;
/* The roadmap step is a hub, so open the unfinished plan inside it directly. */
function modTarget(id){if(id!=='highschool')return id;const next=modFocusId();return ['roadmap','testplan'].includes(next)?next:stateOf('roadmap')==='complete'?'testplan':'roadmap';}
function modStale(id){return id==='highschool'?['roadmap','testplan'].some(resultNeedsUpdate):resultNeedsUpdate(id==='career-clusters'?'career':id);}
function modState(word){const mark={'Done':'check','Submitted':'check','Decision received':'check','Opt-out submitted to school':'check','Ready to submit':'check','In progress':'clock','Discussing with counselor':'clock','Needs update':'alert','Follow-up needed':'alert'}[word],tone={check:' good',alert:' warn'}[mark]||'';return '<span class="mod-state'+tone+'">'+(mark?ico(mark):'<span class="stop" aria-hidden="true"></span>')+e(word)+'</span>';}
const modCase=s=>s.charAt(0)+s.slice(1).toLowerCase();

/* What this step reads from the profile: on file, missing, and optional. */
function modNeeds(id){
 const f=selectedFeature(id),have=[],need=[],later=[],evidence=['assessment','buildprofile'].includes(id)&&!assessmentEvidence().any;
 for(const secId of f?.sections||[]){const s=section(secId),missing=readinessMissing(secId,id);
  if(missing.length)need.push(...(s.recordType?[modCase(s.name)+' (or tell us you have none)']:missing));
  else if(hasData(secId))have.push(modCase(s.name));else later.push(modCase(s.name));}
 if(evidence){need.push('At least one of: grades, a test score, an activity, an award or a career interest');later.length=0;}
 if(!have.length&&!need.length&&!later.length)return '<p class="mod-needs-none">This step does not use your profile.</p>';
 const row=(icon,label,items,tone='')=>items.length?'<div class="'+tone+'"><dt>'+ico(icon)+label+'</dt><dd>'+e(items.map((x,i)=>i?x.replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()):x).join(', '))+'</dd></div>':'';
 return '<dl class="mod-needs" aria-label="What this step uses from your profile">'+row('check','On file',have,'good')+row('alert','Missing',need,'warn')+row('plus','Optional',later)+'</dl>'+(need.length?'<p class="mod-needs-none">You add the missing details when you start.</p>':'');
}

function modStepLink(id){
 if(id==='buildprofile')return stateOf(id)==='complete'?'<button class="linkbtn" data-nav="profile">Edit profile</button>':'';
 return portfolioResults[id]?'<button class="linkbtn" data-result="'+id+'">View result<span class="sr-only"> for '+e(toolName(id))+'</span></button>':'';
}

function modStep(id,featured,isNext){
 const copy=moduleStepCopy[id],done=stateOf(id)==='complete',stale=done&&modStale(id),state=isNext?'now':done?'done':'todo',word=stale?'Needs update':stepWord(id,state),open=id===featured,target=modTarget(id),blocked=!done&&missingPrerequisite(id);
 const outcome=id==='highschool'&&!done&&stateOf('roadmap')==='complete'?'Course plan done, test plan left':id==='career-clusters'&&careerSaved().length?careerSaved().length+' saved':done&&portfolioResults[id]?portfolioResults[id].summary:copy[0];
 const head='<div class="mod-step-head"><h3><button class="mod-step-name" data-tool-open="'+id+'">'+e(toolName(id))+'</button></h3><span class="mod-step-word'+(isNext?' now':'')+'">'+word+'</span></div><div class="mod-step-line"><p class="mod-step-outcome">'+e(outcome)+'</p>'+(open||blocked?'':modStepLink(id))+'</div>';
 let body=head;
 if(open){
  const detail=moduleStepCopy[target],label=stale?'Update '+toolName(target).replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()):detail[2],kind='primary';
  body='<div class="card mod-open"><p class="mod-start">'+(isNext?'Do this next':done?'Update this':'Start here')+'</p>'+head+'<p class="mod-open-detail">'+e(detail[1])+'</p>'+(blocked
   ?'<p class="mod-blocked">'+ico('info')+'<span>This step works from your college list, so save one first.</span></p><button class="btn '+kind+'" data-tool-open="college">Build my college list</button>'
   :modNeeds(target)+'<div class="mod-open-actions"><button class="btn '+kind+'" data-tool-open="'+target+'">'+e(label)+'</button>'+modStepLink(id)+'</div>')+'</div>';
 }else if(blocked)body+='<p class="mod-step-outcome">Needs a college list first</p>';
 return '<li class="mod-step '+state+(open?' open':'')+'"'+(isNext?' aria-current="step"':'')+'>'+stopMark(state)+'<div class="mod-step-body">'+body+'</div></li>';
}

/* One route, used by the module pages and the roadmap hub. */
function moduleWorkflow(ids,next){
 const inRoute=ids.includes(next),featured=inRoute?next:ids.find(id=>stateOf(id)!=='complete')||null,done=ids.filter(id=>stateOf(id)==='complete').length,focus=modFocusId(),home=focus&&moduleForTool(focus);
 return '<section class="mod-route-area" aria-labelledby="mod-route-title"><div class="mod-section-head"><h2 id="mod-route-title">Your route</h2><span class="muted small">'+done+' of '+ids.length+' steps done</span></div><p class="mod-note">'+(done===ids.length?'You have finished this part. Open any step to review or change it.':!inRoute&&focus?'Your best next step is <button class="linkbtn" data-tool-open="'+focus+'">'+e(toolName(focus))+'</button>'+(home?' in '+e(moduleNames[home.id]):'')+'. To work here instead, begin with “Start here”.':'Work from top to bottom. You can open any step early or go back to a finished one.')+'</p>'
 +'<ol class="mod-route">'+ids.map(id=>modStep(id,featured,id===next)).join('')+'</ol></section>';
}

/* The video is not recorded yet, so only the proposed narration is available. */
function moduleIntro(id){return '<details class="mod-watch"><summary>'+ico('play')+'<span>Watch: how it works</span><span class="muted">Video not recorded yet</span></summary><div><h3>Proposed narration</h3><p>'+e(moduleGuides[id].script.replace(/!/g,'.'))+'</p></div></details>';}

const modPanelHead=(title,example)=>'<div class="mod-section-head"><h2>'+title+'</h2>'+(example?'<span class="tag">Example data</span>':'')+'</div>';
const modEmpty=(text,action='')=>'<div class="empty mod-empty"><p>'+text+'</p>'+action+'</div>';
const modOpen=(id,label)=>'<button class="linkbtn" data-tool-open="'+id+'">'+label+'</button>';

const modulePanels={
 discover(){
  const saved=careerSaved();
  return modPanelHead('Your career clusters')
  +(saved.length?'<ul class="rows mod-list">'+saved.map(n=>{const i=careerCategories.indexOf(n);return '<li>'+(i<0?e(n):'<button class="linkbtn" data-cluster="'+i+'">'+e(n)+'</button>')+'</li>';}).join('')+'</ul>':modEmpty('Clusters you save will appear here. Find them with the compass, or browse every career.'))
  +'<p class="mod-panel-links">'+modOpen('career-explore','Explore all careers')+modOpen('career-fit','Career fit report')+'</p>'
  +'<h3 class="mod-subhead">High school plans</h3><ul class="rows mod-list">'+highSchoolToolIds.map(id=>{const done=stateOf(id)==='complete';return '<li class="mod-pair">'+modOpen(id,e(toolName(id)))+modState(done&&resultNeedsUpdate(id)?'Needs update':done?'Done':stateOf(id)==='started'?'In progress':'Not started')+'</li>';}).join('')+'</ul>';
 },
 explore(){
  const result=portfolioResults.college,names=result?(result.rows||[]).map(r=>r[0]).filter(n=>n&&n!=='Planning note'):collegeUi.generated?collegeUi.saved.map(i=>sampleColleges[i].name):[],majors=(portfolioResults.major?.rows||[]).map(r=>r[0]);
  const typeOf=n=>sampleColleges.find(c=>c.name===n)?.type,unsorted=names.filter(n=>!typeOf(n)),sorted=names.length>unsorted.length;
  const item=n=>{const i=sampleColleges.findIndex(c=>c.name===n);return '<li>'+(i<0?e(n):'<button class="linkbtn" data-college-open="'+i+'">'+e(n)+'</button>')+'</li>';};
  const group=(label,list)=>'<div class="mod-band"><dt>'+label+'</dt><dd>'+(list.length?'<ul>'+list.map(item).join('')+'</ul>':'<span class="muted">None yet</span>')+'</dd></div>';
  return modPanelHead('Your college list',names.length)
  +(names.length?(result?'':'<p class="mod-note">Not saved yet. Open the list to save it.</p>')+'<dl class="rows mod-bands">'+(sorted?['Likely','Target','Reach'].map(t=>group(t,names.filter(n=>typeOf(n)===t))).join(''):'')+(unsorted.length?group('Not sorted',unsorted):'')+'</dl>'+(sorted?'':'<p class="mod-note">Open the list and save it again to see which are likely, target or reach.</p>')+'<p class="mod-panel-links">'+modOpen('college','Open college list')+'</p>'
   :modEmpty('Colleges you save will appear here, grouped as likely, target and reach.'))
  +(majors.length?'<h3 class="mod-subhead">Your majors</h3><p>'+e(majors.join(', '))+'</p>':'');
 },
 apply(){
  const rows=applicationRows().sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999')),unset=rows.filter(r=>!r.deadline).length;
  const when=r=>{if(!r.deadline)return 'No deadline set';const d=dateDistance(r.deadline);return displayDate(r.deadline)+(['Submitted','Decision received'].includes(r.status)?'':d<0?', passed':d===0?', today':', in '+d+(d===1?' day':' days'));};
  return modPanelHead('Your deadlines',rows.length)
  +(rows.length?'<ul class="rows mod-list">'+rows.map(r=>'<li class="mod-app"><div><strong>'+e(r.name)+'</strong>'+modState(r.status)+'</div><div><span class="mod-app-when'+(r.deadline?'':' muted')+'">'+e(when(r))+'</span><span class="muted">'+e(r.round==='Undecided'?'Round undecided':r.round)+'</span></div></li>').join('')+'</ul>'+(unset?'<p class="mod-note">'+(unset===rows.length?'No deadlines are set yet.':unset+(unset===1?' college has':' colleges have')+' no deadline yet.')+' Confirm each date with the college, then add it to your tracker.</p>':'')+'<p class="mod-panel-links">'+modOpen('applications','Edit rounds and deadlines')+'</p>'
   :modEmpty('Once you save a college list, each college appears here with its round, deadline and status. The soonest deadline comes first.'));
 },
 fund(){
  const target=taskDates['aid-tracking']?.date,touched=aidTracking.path||aidTracking.status!=='Not started'||target,row=(k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>',saved=discoveryUi.scholarships.saved.map(i=>discoverySamples.scholarships[i]),stored=portfolioResults.scholarships?.rows||[],names=saved.length?saved.map(s=>s.title):stored.map(r=>r[0]);
  return modPanelHead('Your aid application')
  +(touched?'<dl class="rows mod-facts">'+row('Form',e(aidTracking.path||'Not decided'))+row('Status',modState(aidTracking.status))+row('Target date',e(displayDate(target)))+(aidTracking.submitted?row('Submitted',e(displayDate(aidTracking.submitted))):'')+'</dl><p class="mod-note">You report this status. Confirm it with your school or the official site.</p>'
   :modEmpty('Your form, its status and your target date will appear here. Ask your counselor whether FAFSA or TASFA applies to you, then record it in the tracker.'))
  +'<div class="mod-section-head mod-subhead"><h2>Your scholarships</h2>'+(names.length?'<span class="tag">Example data</span>':'')+'</div>'
  +(names.length?'<ul class="rows mod-list">'+names.map(n=>'<li>'+e(n)+'</li>').join('')+'</ul>'+(stored.length?'':'<p class="mod-note">Not saved to My Portfolio yet.</p>')+'<p class="mod-panel-links">'+modOpen('scholarships','Open shortlist')+'</p>'
   :modEmpty('Scholarships you save will appear here.'));
 }
};
const modPage=(route,panel)=>'<div class="mod-page">'+route+'<section class="mod-panel" aria-label="Your saved information">'+panel+'</section></div>';

function openModule(id){
 if(id==='school')id='discover'; // Older High School Planning links open the combined module.
 syncProfileMilestone();const phase=journeyPhases.find(p=>p.id===id);if(!phase)return;
 activeModule=id;expandedModules.clear();expandedModules.add(id);railActiveTool=null;mode='module';feature=null;nav();crumb(moduleNames[id]);
 const [from,to]=phase.grades.match(/\d+/g),early=Number(data.current_school_year)<Number(from);
 $('workspace').innerHTML='<div class="mod-banner" data-tone="'+id+'">'+moduleScene(id)+pageHead(moduleNames[id],moduleOutcomes[id]+(early?' It is planned for grades '+from+' to '+to+', and you can look around now.':''))+'</div>'+modPage(moduleWorkflow(MODSTEPS[id],nextToolId()),modulePanels[id]())+moduleIntro(id);$('workspace').querySelector('.mod-page').dataset.tone=id;
 window.scrollTo(0,0);
}

/* Roadmap hub: the three plans on the same route, beside the saved course plan by grade. */
function renderHighSchoolPlan(){
 const byGrade={};for(const [label,text] of portfolioResults.roadmap?.rows||[]){const g=/^Grade (\d+)/.exec(label)?.[1];if(g&&!byGrade[g])byGrade[g]=text;}
 const grades=Object.keys(byGrade);
 toolFrame('highschool',modPage(moduleWorkflow(highSchoolToolIds,modFocusId()),modPanelHead('Courses by grade',grades.length)
 +(grades.length?'<dl class="rows mod-bands">'+grades.map(g=>'<div class="mod-band"><dt>Grade '+g+'</dt><dd>'+e(byGrade[g])+'</dd></div>').join('')+'</dl><p class="mod-note">Confirm credits and graduation requirements with your counselor.</p>':modEmpty('Once you save a course plan, each grade appears here with its courses.'))));
}
