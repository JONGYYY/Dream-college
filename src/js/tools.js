/* ---------- Shared patterns for every tool ---------- */
/* Shorter descriptions, one line under each title. Names come from toolNames in shell.js. */
const toolBlurbs={career:'Find career directions that match who you are.','career-clusters':'The career directions you have saved.','career-fit':'How your interests and strengths connect to your saved careers.','career-explore':'Browse all 14 career clusters.',roadmap:'Plan courses, activities and milestones for grades 9 to 12.',activities:'Find activities that fit your interests and goals.',testplan:'Plan the exams you want to take and when.',assessment:'Where you stand today and what to work on next.',major:'Majors to research, based on your interests and academics.',college:'Build a list with likely, target and reach colleges.',chances:'Steps that strengthen your application to a college on your list.',applications:'Your colleges, rounds, deadlines and status in one place.',eaed:'Decide which colleges to apply to early.',essay:'Plan, draft and revise essays in your own voice.',recommendation:'Get your materials ready for the people who will write for you.',scholarships:'Find scholarships and keep a shortlist.','aid-tracking':'Record where you are with your financial aid form.'};
Object.keys(toolBlurbs).forEach(id=>{const t=toolMeta(id);if(t)t.description=toolBlurbs[id];});
const tidyText=s=>String(s??'').replace(/\s+—\s+/g,', ');
const tx=s=>e(tidyText(s));
/* Draw a tool screen. Redrawing the same screen keeps the scroll position and keyboard focus. */
function toolView(id,screen,body){
 const root=$('workspace'),key=id+'/'+screen,same=root.querySelector('.tool-view')?.dataset.screen===key,y=window.scrollY,active=same&&root.contains(document.activeElement)&&document.activeElement!==root?document.activeElement:null;
 const selector=active?[...active.attributes].filter(a=>a.name.startsWith('data-')).map(a=>'['+a.name+'="'+CSS.escape(a.value)+'"]').join(''):'';
 toolFrame(id,'<div class="tool-view" data-screen="'+e(key)+'">'+body+'</div>',screen);
 if(same){window.scrollTo(0,y);if(selector)root.querySelector(selector)?.focus({preventScroll:true});}else root.focus({preventScroll:true});
 const tab=root.querySelector('.tool-tabs [aria-pressed=true]');if(tab)tab.parentElement.scrollLeft=tab.offsetLeft-tab.parentElement.offsetLeft-(tab.parentElement.clientWidth-tab.offsetWidth)/2; // Keep the chosen tab in view on phones.
}
const toolPanel=(body,cls='')=>'<section class="card tool-panel'+(cls?' '+cls:'')+'">'+body+'</section>';
const toolActions=(...buttons)=>'<div class="tool-actions">'+buttons.filter(Boolean).join('')+'</div>';
const toolBtn=(kind,attrs,label,disabled=false)=>'<button class="btn '+kind+'" '+attrs+(disabled?' disabled':'')+'>'+label+'</button>';
const toolLink=(attrs,label)=>'<button class="linkbtn" '+attrs+'>'+label+'</button>';
const toolBack=(attrs,label)=>'<button class="btn quiet tool-back" '+attrs+'>'+ico('left')+e(label)+'</button>';
const toolTag=(kind,label)=>'<span class="tag'+(kind?' '+kind:'')+'">'+ico({good:'check',warn:'alert',current:'check'}[kind]||'clock')+e(label)+'</span>';
const toolFacts=(rows,cls='')=>'<dl class="tool-facts'+(cls?' '+cls:'')+'">'+rows.map(([k,v])=>'<div><dt>'+tx(k)+'</dt><dd>'+tx(v)+'</dd></div>').join('')+'</dl>';
/* A list row: title, one line of text, optional state, then its actions. */
const toolRow=(title,text,actions='',state='')=>'<li class="tool-row"><div class="tool-row-copy"><h3>'+tx(title)+'</h3>'+(text?'<p>'+tx(text)+'</p>':'')+state+'</div>'+(actions?'<div class="tool-row-actions">'+actions+'</div>':'')+'</li>';
/* A choice the student picks. The mark shows selection without relying on color. */
const toolChoice=(attrs,on,title,text='')=>'<button class="tool-choice" '+attrs+' aria-pressed="'+on+'"><span class="tool-mark" aria-hidden="true">'+ico('check')+'</span><span><strong>'+e(title)+'</strong>'+(text?'<span class="tool-choice-text">'+e(text)+'</span>':'')+'</span></button>';
const toolTabs=(label,names,current,attr)=>'<div class="tool-tabs" role="group" aria-label="'+e(label)+'">'+names.map((n,i)=>'<button '+attr+'="'+i+'" aria-pressed="'+(i===current)+'">'+e(n)+'</button>').join('')+'</div>';
const toolFold=(title,body,meta='',open=false)=>'<details class="tool-fold"'+(open?' open':'')+'><summary><span class="tool-fold-title">'+e(title)+'</span>'+(meta?'<span class="tool-fold-meta">'+e(meta)+'</span>':'')+ico('down')+'</summary><div class="tool-fold-body">'+body+'</div></details>';
const toolField=(label,control,opt=false,hint='')=>'<label class="field"><span>'+label+(opt?' <span class="opt">optional</span>':'')+'</span>'+control+(hint?'<span class="hint">'+e(hint)+'</span>':'')+'</label>';
/* One quiet line that links a tool to what was already saved. */
function toolSaved(id,label){const r=portfolioResults[id];const next=nextToolId();return r?'<p class="tool-saved">'+(resultNeedsUpdate(id)?toolTag('warn','Needs update'):toolTag('good','Saved '+displayDate(r.updatedAt)))+toolLink('data-result="'+id+'"',label)+(next&&next!==dashStep(id)&&!resultNeedsUpdate(id)?'<span>Next stop: '+toolLink('data-tool-open="'+next+'"',e(toolName(next)))+'</span>':'')+'</p>':'';}
/* Wizard steps reuse the route: filled is done, ringed is here, open is later. */
const toolSteps=(names,current)=>'<div class="tool-steps"><p>Step '+(current+1)+' of '+names.length+'<span>: '+e(names[current])+'</span></p><ol class="route-line" aria-hidden="true">'+names.map((n,i)=>{const s=i<current?'done':i===current?'now':'todo';return '<li class="'+s+'">'+stopMark(s)+'</li>';}).join('')+'</ol></div>';

/* ---------- My Portfolio ---------- */
const resultName=id=>toolName(id==='career'?'career-clusters':id);
function resultCard(r){const stale=resultNeedsUpdate(r.id);return '<li><button class="tool-result" data-result="'+r.id+'"><span class="tool-row-copy"><strong>'+e(resultName(r.id))+'</strong><span>'+tx(r.summary)+'</span></span>'+(stale?toolTag('warn','Needs update'):toolTag('good','Saved '+displayDate(r.updatedAt)))+ico('right')+'</button></li>';}

function portfolioGroups(){return journeyPhases.map(p=>({p,results:p.ids.map(id=>portfolioResults[id]).filter(Boolean)})).filter(g=>g.results.length).map(({p,results})=>'<section class="tool-group"><h2>'+e(moduleNames[p.id])+'</h2><ul class="card tool-list">'+results.map(resultCard).join('')+(p.id==='discover'&&portfolioResults.career?'<li><button class="tool-result" data-tool-action="career-fit"><span class="tool-row-copy"><strong>'+e(toolName('career-fit'))+'</strong><span>Based on your saved career clusters</span></span>'+ico('right')+'</button></li>':'')+'</ul></section>').join('');}

function openPortfolio(){
 mode='portfolio';feature=null;nav();crumb('My Portfolio');
 const results=orderedResults(),stale=results.filter(r=>resultNeedsUpdate(r.id)).length;
 $('workspace').innerHTML=pageHead('My Portfolio',results.length?results.length+' saved '+(results.length===1?'result':'results')+(stale?', '+stale+' to update because your profile or college list changed':'')+'.':'Results you save in a tool are kept here.')+(results.length?guideLine(stale?'<strong>Start with anything marked “Needs update”.</strong> Open it, check the details and save it again.':'<strong>Open a result to use it.</strong> You can review it, download it for your counselor or change it.')+portfolioGroups():'<div class="empty tool-empty"><h2>Nothing saved yet</h2><p>Finish a step in any tool and save it. It will show up here.</p>'+toolBtn('primary','data-action="dashboard"','Go to your next step')+'</div>')+'<p class="tool-note">Saved results are examples and last for this session only.</p>';window.scrollTo(0,0);
}

function resultBody(r){
 if(r.id==='assessment'&&r.assessment)return assessmentReportViews(r.assessment);
 const cells=r.id==='roadmap'?planCellsFromRows(r.rows):null;
 return cells?planYears(cells,null):toolPanel(toolFacts(r.rows));
}

function openResult(id){
 const r=portfolioResults[id];if(!r){openFeature(id,true);return;}
 mode='result';feature=null;nav();const stale=resultNeedsUpdate(id),name=resultName(id);
 $('breadcrumb').innerHTML='<button data-nav="portfolio">My Portfolio</button>'+ico('right')+'<strong aria-current="page">'+e(name)+'</strong>';
 $('workspace').innerHTML=pageHead(name,tidyText(r.summary))+'<div class="tool-view"><div class="tool-result-state">'+(stale?toolTag('warn','Needs update'):toolTag('good','Up to date'))+'<span>Saved '+e(displayDate(r.updatedAt))+', version '+r.version+'</span></div>'+(stale?'<p class="tool-lead">Your profile or college list changed after you saved this. Review it and save again.</p>':'')+(stale?'':stepDone(id))+resultBody(r)+toolActions(toolBtn(stale?'primary':'secondary','data-result-edit="'+id+'"',stale?'Review and update':'Open '+e(toolName(id))),toolBtn('secondary','data-result-download="'+id+'"',ico('download')+'Download'),toolBtn('secondary','data-result-copy="'+id+'"','Copy summary'))+'</div><p class="tool-note">Example result. No live recommendation was created.</p>';window.scrollTo(0,0);
}

/* ---------- Profile assessment ---------- */
/* Shown above the profile editor when the student came from the assessment. */

function renderAssessment(showReport=false){
 if(!showReport||!assessmentCanGenerate()){openAssessmentEditor();return;}
 feature=selectedFeature('assessment');
 toolView('assessment','report',assessmentReportViews(assessmentSnapshot(),toolActions(toolBtn('primary','data-action="complete-demo"',portfolioResults.assessment?'Update saved assessment':'Save to My Portfolio'),toolBtn('secondary','data-action="relevant"','Edit profile')))+toolSaved('assessment','View saved assessment'));
}

/* ---------- Careers ---------- */
function renderCompass(){
 feature=selectedFeature('career');if(quizState.view==='quiz'){renderQuiz();return;}if(quizState.view==='results'){renderCareerResults();return;}
 const answered=quizState.answers.filter(x=>x!==undefined).length,partial=answered>0&&answered<24;
 toolView('career','home','<div class="dial-wrap"><div class="dial-stage">'+careerDial(careerSaved().map(n=>careerCategories.indexOf(n)).filter(i=>i>=0),'Career clusters')+dialKey()+'</div><div class="dial-side">'+toolPanel('<h2>'+(partial?'Pick up where you stopped':'Find your direction')+'</h2><p class="muted">24 short statements about your interests, strengths, character and values lead to three career directions.</p>'+(partial?'<div class="tool-progress"><p>'+answered+' of 24 answered</p><div class="progress-line"><span style="width:'+Math.round(answered/24*100)+'%"></span></div></div>':'')+toolActions(toolBtn('primary','data-tool-action="quiz-start"',partial?'Continue quiz':answered===24||portfolioResults.career?'Retake quiz':'Start quiz')))+'<section class="dial-panel" id="dial-panel" aria-live="polite">'+dialPanel()+'</section></div></div>'+toolSaved('career','View saved career clusters'));
}
function renderQuiz(){
 const i=quizState.index,q=questions[i],answer=quizState.answers[i];
 toolView('career','quiz-'+i,toolPanel('<div class="quiz-top"><div class="tool-progress"><p>'+e(q[0])+', question '+(i+1)+' of 24</p><div class="progress-line" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="24" aria-valuenow="'+(i+1)+'"><span style="width:'+Math.round((i+1)/24*100)+'%"></span></div><h2 class="tool-question">'+e(q[1])+'</h2></div>'+quizDial(i+1,24)+'</div><div class="tool-choices" role="group" aria-label="'+e(q[1])+'">'+quizChoices.map((v,j)=>toolChoice('data-quiz-answer="'+j+'"',answer===j,v)).join('')+'</div>'+toolActions(toolBtn('primary','data-tool-action="quiz-next"',i===23?'See example results':'Next question',answer===undefined),toolBtn('secondary','data-tool-action="'+(i===0?'quiz-home':'quiz-back')+'"','Back'),toolBtn('quiet','data-tool-action="quiz-pause"','Save and exit'))));
}
function renderCareerResults(){
 const chosen=quizState.chosen;
 toolView('career','results','<p class="tool-lead">Three example directions, not a scored result. Select the ones you want to save.</p><div class="dial-wrap results"><div class="dial-stage">'+careerDial(sampleCareerMatches,'Career clusters, with your three directions lit up')+'</div><ul class="card tool-list">'+sampleCareerMatches.map(x=>toolRow(careerCategories[x],careerDescriptions[x],keepButton('data-career-choice="'+x+'"',chosen.includes(x),careerCategories[x],'Select','Selected')+'<button class="btn quiet" data-cluster="'+x+'">Details</button>')).join('')+'</ul></div>'+toolActions(toolBtn('primary','data-tool-action="save-career"','Save '+(chosen.length?chosen.length+' ':'')+'to My Portfolio',!chosen.length),toolBtn('secondary','data-tool-action="quiz-home"','Back to Compass')));
}
/* One control for save and keep, everywhere. */
function keepButton(attrs,on,name,off='Save',onWord='Saved'){return '<button class="btn secondary tool-keep" '+attrs+' aria-pressed="'+on+'">'+ico(on?'check':'plus')+(on?onWord:off)+'<span class="sr-only"> '+e(name)+'</span></button>';}

function renderSavedCareerClusters(){
 feature=null;const saved=careerSaved();
 toolView('career-clusters','list',saved.length?'<ul class="card tool-list">'+saved.map(n=>{const i=careerCategories.indexOf(n);return toolRow(n,careerDescriptions[i]||'',i>=0?'<button class="btn secondary" data-cluster="'+i+'">Details</button>':'');}).join('')+'</ul>'+toolActions(toolBtn('primary','data-tool-open="roadmap"','Use in course plan'),toolBtn('secondary','data-tool-open="career-fit"','Career fit report'),toolBtn('secondary','data-tool-open="career-explore"','Browse all careers')):'<div class="empty tool-empty"><h2>No saved clusters yet</h2><p>Take the career quiz, or browse the clusters and save the ones you like.</p>'+toolActions(toolBtn('primary','data-tool-open="career"','Open Compass'),toolBtn('secondary','data-tool-open="career-explore"','Browse all careers'))+'</div>');
}
function renderCareerFitReport(){
 feature=null;const saved=careerSaved(),ready=!!portfolioResults.career&&journeyState.career==='complete';
 toolView('career-fit',ready?'report':'empty',ready?'<p class="tool-lead">Example report. Use each question to test how well a direction suits you.</p><ul class="card tool-list">'+saved.map(n=>{const i=careerCategories.indexOf(n);return toolRow(n,'Which of your interests, strengths and values does this match?',i>=0?'<button class="btn secondary" data-cluster="'+i+'">Details</button>':'');}).join('')+'</ul>'+toolActions(toolBtn('primary','data-tool-open="career-clusters"','See saved clusters'),toolBtn('secondary','data-tool-open="career"','Open Compass')):'<div class="empty tool-empty"><h2>Take the career quiz first</h2><p>The report uses your quiz answers and the clusters you save.</p>'+toolActions(toolBtn('primary','data-tool-open="career"','Open Compass'),toolBtn('secondary','data-tool-open="career-clusters"','Saved clusters'))+'</div>');
}
function renderCareerExplore(){
 feature=null;
 toolView('career-explore','all','<label class="field tool-search"><span>Find a cluster</span><input type="search" data-career-search placeholder="Health, business, design" value="'+e(careerDetail.search)+'"></label><ul class="card tool-list tool-list-links" id="career-cluster-grid">'+careerClusterTiles(careerDetail.search.toLowerCase())+'</ul>');
}
function careerClusterTiles(search){return careerCategories.map((n,i)=>({n,i})).filter(o=>o.n.toLowerCase().includes(search)||careerDescriptions[o.i].toLowerCase().includes(search)).map(o=>'<li><button class="tool-result" data-cluster="'+o.i+'"><span class="tool-row-copy"><strong>'+e(o.n)+'</strong><span>'+e(careerDescriptions[o.i])+'</span></span>'+ico('right')+'</button></li>').join('')||'<li class="tool-none">No cluster matches that word. Try a shorter one.</li>';}
function renderCareerDetail(){
 feature=null;const i=careerDetail.index,n=careerCategories[i],saved=careerSaved().includes(n),fromQuiz=quizState.view==='results';
 toolView('career-explore','cluster-'+i,toolBack('data-tool-open="'+(fromQuiz?'career':'career-explore')+'"',fromQuiz?'Your quiz results':'All careers')+toolPanel('<h2>'+e(n)+'</h2><p class="tool-lead">'+e(careerDescriptions[i])+'</p><h3>Ways to explore it</h3>'+toolFacts([['Careers','Look up roles, what they do and what they require.'],['Day in the life','Read about a workday, or ask someone in the field about theirs.'],['Skills','List the skills you would need and the ones you already have.'],['Majors','See related programs in Best-fit majors.'],['Fit','Compare it with your interests, strengths, character and values.'],['Next step','Pick one class, activity, interview or project to try it out.']])+toolActions(toolBtn('primary','data-tool-action="plan-cluster"','Use in course plan'),keepButton('data-tool-action="save-cluster"',saved,n,'Save cluster','Saved'))));
}

/* ---------- Course plan ---------- */
const planCellsFromRows=rows=>{const cells=roadmapRows.map(()=>['','','','']);let found=0;rows.forEach(([k,v])=>{const m=/^Grade (\d+) · (.+)$/.exec(k),r=m?roadmapRows.indexOf(m[2]):-1;if(r>=0&&cells[r][m[1]-9]!==undefined){cells[r][m[1]-9]=v;found++;}});return found?cells:null;};
/* One column per grade on wide screens, one block per grade on phones. Pass a grade to make boxes editable. */
const planUnfilled='Add completed experience or course history';
function planYears(cells,grade,editing=null){
 const narrow=window.matchMedia('(max-width: 640px)').matches; // On phones past grades fold away so the current one comes first.
 return '<div class="card tool-plan">'+[0,1,2,3].map(c=>{const y=c+9,past=grade!==null&&y<Number(grade),now=grade!==null&&y===Number(grade),fold=past&&narrow,open=editing?.[1]===c||document.querySelector('details[data-year="'+y+'"]')?.open;
  const heading='<h2>Grade '+y+(past?' <span>Past</span>':now?' <span>Current</span>':'')+'</h2>',boxes=roadmapRows.map((name,r)=>{const value=cells[r][c]===planUnfilled?'':cells[r][c],copy='<strong>'+name+'</strong><span'+(value?'':' class="muted"')+'>'+tx(value||(past?'Not added yet':'Not planned yet'))+'</span>';
   if(grade===null)return '<div class="tool-plan-cell">'+copy+'</div>';
   if(editing&&editing[0]===r&&editing[1]===c)return '<div class="tool-plan-cell editing"><label class="field"><span>'+name+'<span class="sr-only">, grade '+y+'</span></span><textarea rows="5" data-plan-cell-text>'+e(value)+'</textarea></label>'+toolActions(toolBtn('primary','data-tool-action="plan-save-cell"','Save change'),toolBtn('quiet','data-tool-action="plan-cancel-cell"','Cancel'))+'</div>';
   return '<button class="tool-plan-cell" data-plan-cell="'+r+','+c+'"><span class="sr-only">Edit grade '+y+' </span>'+copy+ico('edit')+'</button>';}).join('');
  return fold?'<details class="tool-plan-year past" data-year="'+y+'"'+(open?' open':'')+'><summary>'+heading+ico('down')+'</summary>'+boxes+'</details>':'<section class="tool-plan-year'+(past?' past':'')+'">'+heading+boxes+'</section>';}).join('')+'</div>';
}
function renderRoadmap(){
 feature=selectedFeature('roadmap');planInit();if(planState.cells&&planState.step===4){renderPlanGrid();return;}
 const s=planState.step,pick=n=>toolChoice('data-plan-cluster="'+e(n)+'"',planState.cluster===n,n);let body='';
 if(s===0){const first=[...new Set([...careerSaved(),planState.cluster])].filter(n=>careerCategories.includes(n)),rest=careerCategories.filter(n=>!first.includes(n));
  body='<h2>Choose a career direction</h2><p class="muted">'+(first.length?'Start with a cluster you saved, or pick another.':'Pick the cluster that interests you most. You can change it later.')+'</p>'+(first.length?'<div class="tool-choices">'+first.map(pick).join('')+'</div>'+toolFold('Other clusters','<div class="tool-choices two">'+rest.map(pick).join('')+'</div>'):'<div class="tool-choices two">'+rest.map(pick).join('')+'</div>')+'<p>'+toolLink('data-tool-open="career"','Not sure? Take the career quiz')+'</p>';}
 if(s===1)body='<h2>How challenging should it be?</h2><div class="tool-choices">'+[['Stretch','A harder plan. Check prerequisites and talk it through with your counselor.'],['Strong','Solid classes with room for your interests.'],['Practical','A manageable plan built around graduation requirements.']].map(([x,d])=>toolChoice('data-plan-ambition="'+x+'"',planState.ambition===x,x,d)).join('')+'</div>';
 if(s===2)body='<h2>Check your starting point</h2><p class="muted">Filled in from your profile where we could.</p><div class="fields">'+toolField('Current grade','<select data-plan-field="grade">'+inputOptions(['6','7','8','9','10','11','12'],planState.grade)+'</select>')+toolField('Latest math course','<select data-plan-field="math">'+inputOptions(['','Pre-algebra','Algebra I','Geometry','Algebra II','Precalculus','Calculus','Statistics','Other / unsure'],planState.math)+'</select>')+toolField('Unweighted GPA','<input type="number" step="0.01" min="0" data-plan-field="gpa" value="'+e(planState.gpa)+'">',true)+toolField('Financial considerations','<input data-plan-field="notes" value="'+e(planState.notes)+'">',true)+'</div><p class="muted">School: '+e(data.education||'not added')+'. '+toolLink('data-action="relevant"','Edit profile')+'</p>';
 if(s===3)body='<h2>Create your plan</h2><p class="muted">'+e(planState.cluster)+', '+e(planState.ambition.toLowerCase())+', starting in grade '+e(planState.grade)+'. Every box can be edited afterwards.</p>'+(planState.cells?'<p class="tool-warn">'+ico('alert')+'<span>A new draft or blank plan replaces the one you have now.</span></p>':'');
 const back=toolBtn('secondary','data-tool-action="plan-prev"','Back');
 toolView('roadmap','step-'+s,toolPanel(toolSteps(['Career direction','Challenge','Starting point','Create plan'],s)+body+(s<3?toolActions(toolBtn('primary','data-tool-action="plan-next"','Continue',(s===0&&!planState.cluster)||(s===1&&!planState.ambition)),s?back:''):toolActions(toolBtn('primary','data-tool-action="plan-draft"','Start from a sample draft'),toolBtn('secondary','data-tool-action="plan-blank"','Start blank'),back)))+(planState.cells?'<p class="tool-saved">'+toolLink('data-tool-local="plan-return"','Return to your current plan')+'</p>':toolSaved('roadmap','View saved plan')));
}
function renderPlanGrid(){
 feature=selectedFeature('roadmap');
 toolView('roadmap','grid','<div class="tool-bar"><p>'+e(planState.cluster)+(planState.ambition?', '+e(planState.ambition.toLowerCase())+' plan':'')+'. Select a box to change it.</p>'+toolBtn('secondary','data-tool-action="plan-edit-inputs"','Edit starting point')+'</div>'+planYears(planState.cells,planState.grade,planState.editing)+'<p class="muted">Example coursework, not your school’s catalog. Review it with your counselor.</p>'+(planState.editing?'':toolActions(toolBtn('primary','data-tool-action="plan-save"','Save to My Portfolio')))+toolSaved('roadmap','View saved plan'));
}

/* ---------- Test plan ---------- */
function renderTestPlan(){
 feature=selectedFeature('testplan');const rows=testPlan.rows,past=records.tests.filter(r=>r.type&&r.score).map(r=>[r.type,r.subject,r.score].filter(Boolean).join(' '));
 const at=(i,f)=>'data-testplan-row="'+i+'" data-testplan-field="'+f+'"';
 const exam=(r,i)=>'<section class="card tool-panel"><div class="tool-bar"><h2>Exam '+(i+1)+'</h2><button class="linkbtn danger" data-testplan-remove="'+i+'">Remove<span class="sr-only"> exam '+(i+1)+'</span></button></div><div class="fields">'+toolField('Exam','<select '+at(i,'type')+'><option value="">Select an exam</option>'+inputOptions(plannedTestOptions,r.type)+'</select>')+toolField('Target date','<input type="date" '+at(i,'date')+' value="'+e(r.date||'')+'">',true)+toolField('Status','<select '+at(i,'status')+'>'+inputOptions(['Exploring','Planned','Preparing','Registered','Completed'],r.status||'Planned')+'</select>')+'</div>'+toolFold('Subject, target score and preparation','<div class="fields">'+toolField('Subject','<input placeholder="Calculus AB" '+at(i,'subject')+' value="'+e(r.subject||'')+'">',true)+toolField('Target score or grade','<input '+at(i,'target')+' value="'+e(r.target||'')+'">',true)+toolField('Preparation notes','<input '+at(i,'prep')+' value="'+e(r.prep||'')+'">',true)+'</div>','',!!(r.subject||r.target||r.prep))+'</section>';
 toolView('testplan','plan',(rows.length?rows.map(exam).join(''):'<div class="empty tool-empty"><h2>No exams planned</h2><p>Add only the exams that matter for your goals.</p><label class="tool-check"><input type="checkbox" data-testplan-none '+(testPlan.noTests?'checked':'')+'>I don’t plan to take any exams right now</label></div>')+toolActions(rows.length||testPlan.noTests?toolBtn('primary','data-testplan-save','Save test plan'):'',toolBtn(rows.length||testPlan.noTests?'secondary':'primary','data-testplan-add',rows.length?'Add another exam':'Add an exam'))+'<p class="muted">Confirm official test dates and registration yourself.</p>'+(past.length?'<p class="muted">Scores already in your profile: '+e(past.slice(0,4).join(', '))+(past.length>4?' and '+(past.length-4)+' more':'')+'. '+toolLink('data-profile-section="tests"','View scores')+'</p>':'')+toolSaved('testplan','View saved test plan'));
}

/* ---------- College list ---------- */
const collegeGroups=[['Likely','You are a strong match for what they usually ask for.'],['Target','You are close to what they usually ask for.'],['Reach','Hard to get into, even with a strong application.']];
function renderColleges(id){
 feature=selectedFeature(id);if(portfolioResults.college&&!collegeUi.editing)collegeUi.generated=true;if(id==='chances'&&collegeUi.selected===null)collegeUi.selected=collegeUi.saved[0]??0;
 if(!collegeUi.generated){toolView('college','inputs',toolPanel('<h2>What are you looking for?</h2><p class="muted">We combine this with your academic profile.</p><div class="fields">'+toolField('Major or area of interest','<input data-college-field="major" value="'+e(collegeUi.major||data.interested||'')+'">',true)+toolField('Location','<input data-college-field="location" value="'+e(collegeUi.location||data.location_preference||'')+'">',true)+'</div>'+toolActions(toolBtn('primary','data-tool-action="college-generate"','See example colleges'),toolBtn('secondary','data-action="relevant"','Edit profile')))+toolSaved('college','View saved college list'));return;}
 if(collegeUi.selected!==null){
  const i=collegeUi.selected,c=sampleColleges[i],tab=id==='chances'?4:collegeUi.tab,soon=t=>'<p>'+t+'</p><p class="muted">Verified college data is not connected in this prototype.</p>';
  const content=['<p>'+e(c.focus)+'. Compare its programs, campus, location and cost with your other choices.</p>',soon('Admission criteria, selectivity, test policy and application requirements will be listed here with their sources.'),soon('Graduation rate, retention and career outcomes will be listed here with their dates.'),'<p>Ask yourself three things: does your preparation match, does it lead toward your career direction, and would you like living there?</p>',reportPoints([['Check the prerequisites','Compare your courses with what this college currently asks for.'],['Go deeper in one activity','Choose one you care about and build a longer record of contribution.'],['Prepare your materials early','Gather records, essays and recommendations before the deadline.']])];
  toolView(id,'college-'+i,toolBack('data-tool-action="college-back"','College list')+toolPanel('<div class="tool-bar"><div><h2>'+e(c.name)+'</h2><p class="muted">'+e(c.type)+' college, example only</p></div>'+keepButton('data-tool-action="college-toggle-save"',collegeUi.saved.includes(i),c.name,'Add to list','On your list')+'</div>'+toolTabs('College details',['Overview','Admissions','Outcomes','Fit','Improve your chances'],tab,'data-college-tab')+'<div class="tool-tab-body">'+content[tab]+'</div>'+toolActions(tab===4?toolBtn('primary','data-tool-action="save-chances"','Save improvement plan'):toolBtn('primary','data-college-tab="4"','See how to improve your chances')))+(id==='chances'?toolSaved('chances','View saved improvement plan'):''));return;}
 const groups=collegeGroups.filter(([t])=>collegeUi.filter==='All'||collegeUi.filter===t).map(([t,d])=>'<section class="tool-group"><h2>'+t+'</h2><p class="muted">'+d+'</p><ul class="card tool-list">'+sampleColleges.map((c,i)=>({c,i})).filter(o=>o.c.type===t).map(({c,i})=>toolRow(c.name,c.focus,keepButton('data-college-keep="'+i+'"',collegeUi.saved.includes(i),c.name,'Add','Added')+'<button class="btn quiet" data-college-open="'+i+'">Details<span class="sr-only"> for '+e(c.name)+'</span></button><button class="btn quiet" data-college-chance="'+i+'">Improve chances<span class="sr-only"> at '+e(c.name)+'</span></button>')).join('')+'</ul></section>').join('');
 toolView('college','list','<div class="tool-bar"><div class="tool-filter" role="group" aria-label="Show colleges">'+['All','Likely','Target','Reach'].map(x=>'<button data-college-filter="'+x+'" aria-pressed="'+(collegeUi.filter===x)+'">'+x+'</button>').join('')+'</div>'+toolBtn('secondary','data-tool-action="college-edit"','Edit preferences')+'</div>'+groups+toolActions(toolBtn('primary','data-tool-action="college-save"','Save '+(collegeUi.saved.length||'')+' '+(collegeUi.saved.length===1?'college':'colleges'),!collegeUi.saved.length))+'<p class="muted">Example colleges. The groups are not admission odds.</p>'+toolSaved('college','View saved college list'));
}

/* ---------- Activities and scholarships ---------- */
function renderDiscovery(id){
 feature=selectedFeature(id);const st=discoveryUi[id],act=id==='activities',items=discoverySamples[id],kind=r=>r.kind.replace(' · Sample','').replace(' / ',' or ');
 if(st.selected!==null){const r=items[st.selected];toolView(id,'item-'+st.selected,toolBack('data-tool-action="discovery-back"',act?'All activities':'All scholarships')+toolPanel('<h2>'+e(r.title)+'</h2><p class="muted">'+e(kind(r))+', example only</p><p class="tool-lead">'+e(r.description)+'</p>'+toolFacts(act?[['What you could gain','Skills, a contribution you can describe, and a sense of what you enjoy.'],['Before you commit','Check the cost and schedule.']]:[['Are you a fit?','Compare the eligibility rules with your profile and confirm them with the sponsor.'],['Improve your chances','Read the required documents, essay prompts and deadlines before you apply.']])+toolActions('<button class="btn primary" data-tool-action="discovery-toggle">'+(st.saved.includes(st.selected)?'Remove from shortlist':'Add to shortlist')+'</button>')));return;}
 if(!st.generated){const at=f=>'data-discovery-field="'+f+'"';toolView(id,'inputs',toolPanel('<h2>'+(act?'What would you like to do?':'One question first')+'</h2><p class="muted">We use the rest from your profile.</p><div class="fields">'+(act?toolField('Major or career interest','<input '+at('major')+' value="'+e(st.fields.major||data.interested||'')+'">',true)+toolField('Activity type','<select '+at('type')+'>'+inputOptions(['All types','Summer program','Volunteer / service','Internship','Research','Club / competition'],st.fields.type||'All types')+'</select>')+toolField('Target school','<input '+at('school')+' value="'+e(st.fields.school||'')+'" placeholder="Any school">',true):toolField('Yearly household income','<select '+at('income')+'>'+inputOptions(['Prefer not to answer','Under $30,000','$30,000–$59,999','$60,000–$99,999','$100,000–$149,999','$150,000+'],st.fields.income||data.family_income||'Prefer not to answer')+'</select>',true,'Helps find need-based awards.'))+'</div>'+toolActions(toolBtn('primary','data-tool-action="discovery-generate"',act?'See example activities':'See example scholarships'),toolBtn('secondary','data-action="relevant"','Edit profile')))+toolSaved(id,act?'View saved activity plan':'View saved shortlist'));return;}
 toolView(id,'list','<div class="tool-bar"><p>'+items.length+' examples, '+st.saved.length+' on your shortlist</p>'+toolBtn('secondary','data-tool-action="discovery-edit"','Edit preferences')+'</div><ul class="card tool-list">'+items.map((r,i)=>toolRow(r.title,kind(r),keepButton('data-discovery-save="'+i+'"',st.saved.includes(i),r.title,'Shortlist','Shortlisted')+'<button class="btn quiet" data-discovery-open="'+i+'">Details<span class="sr-only"> for '+e(r.title)+'</span></button>')).join('')+'</ul>'+toolActions(toolBtn('primary','data-tool-action="discovery-portfolio"',act?'Save activity plan':'Save shortlist',!st.saved.length))+(st.saved.length?'':'<p class="muted">Shortlist at least one to save.</p>')+toolSaved(id,act?'View saved activity plan':'View saved shortlist'));
}

/* ---------- Applications ---------- */
/* Soonest deadline first, colleges without one last. */
function renderApplications(){
 feature=selectedFeature('applications');const rows=applicationRows().sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999')),none=rows.filter(r=>!r.deadline).length;
 if(!rows.length){toolView('applications','empty','<div class="empty tool-empty"><h2>No colleges to track yet</h2><p>Save colleges to your list and they appear here.</p>'+toolBtn('primary','data-feature="college"','Open College list')+'</div>');return;}
 const at=(r,f,label)=>'aria-label="'+e(r.name)+' '+label+'" data-app-name="'+e(r.name)+'" data-app-field="'+f+'"';
 toolView('applications','table','<div class="tool-bar"><p>'+rows.length+' '+(rows.length===1?'college':'colleges')+', soonest deadline first'+(none?'. '+none+' without a deadline':'')+'</p>'+toolBtn('secondary','data-feature="college"','Open College list')+'</div><div class="card tool-list"><table class="tool-table"><thead><tr><th>College</th><th>Round</th><th>Deadline</th><th>Status</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+e(r.name)+'</th><td data-label="Round"><select '+at(r,'round','round')+'>'+inputOptions(['Undecided','Early Action (EA)','Early Decision (ED)','Restrictive Early Action (REA)','Regular Decision (RD)','Rolling'],r.round)+'</select></td><td data-label="Deadline"><input type="date" '+at(r,'deadline','deadline')+' value="'+e(r.deadline)+'"></td><td data-label="Status"><select '+at(r,'status','status')+'>'+inputOptions(['Not started','In progress','Ready to submit','Submitted','Decision received'],r.status)+'</select></td></tr>').join('')+'</tbody></table></div>'+toolActions(toolBtn('primary','data-app-save','Save tracker'),toolBtn('secondary','data-feature="eaed"','Compare EA and ED'))+'<p class="muted">Confirm each deadline with the college. Nothing is submitted from here. The order updates when you save.</p>'+toolSaved('applications','View saved tracker'));
}

/* ---------- Financial aid ---------- */
function renderExtraTool(id){const story=id==='positioning';toolView(id,'intro',toolPanel('<h2>'+(story?'Your story is part of your assessment':'Plan for college costs')+'</h2><p class="muted">'+(story?'Open the assessment to see how your activities and interests connect.':'Scholarship matching uses the financial preferences in your profile.')+'</p>'+toolActions(story?toolBtn('primary','data-feature="assessment"','Open Profile assessment'):toolBtn('primary','data-feature="scholarships"','Find scholarships'),story?'':toolBtn('secondary','data-profile-section="college"','Edit financial preferences'))));}
function renderAidTracking(){
 feature=selectedFeature('aid-tracking');const done=aidTrackingDone(),options=(items,value)=>items.map(([v,l])=>'<option value="'+e(v)+'"'+(v===value?' selected':'')+'>'+e(l)+'</option>').join('');
 toolView('aid-tracking','form',toolPanel('<h2>'+(done?'You reported this as submitted':'Your status')+'</h2><p class="muted">Not sure which form applies to you? Ask your counselor.</p><div class="fields">'+toolField('Form','<select data-aid-track="path">'+options(aidTrackingPaths,aidTracking.path)+'</select>')+toolField('Status','<select data-aid-track="status">'+options(aidTrackingStatuses().map(x=>[x,x]),aidTracking.status)+'</select>')+toolField('Target date','<input type="date" data-aid-track="target" value="'+e(taskDates['aid-tracking']?.date||'')+'">',true)+(done?toolField('Date submitted','<input type="date" data-aid-track="submitted" value="'+e(aidTracking.submitted)+'">',true):'')+'</div>'+toolActions(toolBtn('primary','data-aid-track-save','Save status')))+'<p class="muted">This is your own record. Your school or the official portal confirms completion. Never enter Social Security numbers, financial details or passwords here.</p>'+toolSaved('aid-tracking','View saved status'));
}

/* ---------- Tools without their own screen: majors, EA/ED, essay, recommendations ---------- */
const toolStarts={major:['Majors that connect to your interests','You get example majors with a short note on what each one covers.'],eaed:['Compare rounds for your colleges','You get a checklist of rounds, restrictions and commitments to go through.'],essay:['Start with your own experiences','You get an outline for brainstorming, drafting and reviewing.'],recommendation:['Help people write a strong letter','You get a checklist for choosing recommenders, sharing accomplishments and tracking requests.']};
/* engine.js keeps this as originalFeatureReady and routes the other tools before it. */
function featureReady(){
 const id=feature.id;if(id==='assessment'){renderAssessment();return;}if(missingPrerequisite(id)){openFeature(id,true);return;}
 const missing=feature.sections.flatMap(x=>readinessMissing(x,id)),saved=portfolioResults[id];
 if(missing.length){toolView(id,'missing',toolPanel('<h2>A few details are missing</h2><ul class="tool-bullets">'+missing.map(m=>'<li>'+e(m)+'</li>').join('')+'</ul>'+toolActions(toolBtn('primary','data-action="required"','Add details'))));return;}
 const [title,text]=toolStarts[id]||['Ready to start',feature.description],uses=feature.sections.map(x=>section(x)?.name).filter(Boolean),colleges=id==='eaed'?applicationRows():[];
 toolView(id,'start',toolPanel('<h2>'+e(title)+'</h2><p class="muted">'+e(text)+'</p>'+(colleges.length?'<h3>Your colleges</h3>'+toolFacts(colleges.map(r=>[r.name,r.round+(r.deadline?', due '+displayDate(r.deadline):', no deadline set')]))+'<p>'+toolLink('data-feature="applications"','Edit rounds in Application tracker')+'</p>':'')+'<p class="muted">Uses from your profile: '+e(uses.join(', ').toLowerCase())+'. '+toolLink('data-action="relevant"','Edit')+'</p>'+toolActions(toolBtn('primary','data-action="complete-demo"',saved?'Update sample result':'Create sample result')))+toolSaved(id,'View saved result'));
}
/* A tool that depends on the college list explains why and links straight to it. */
const engineOpenFeature=openFeature;
openFeature=function(id,forceEdit=false){
 if(!missingPrerequisite(id)){engineOpenFeature(id,forceEdit);return;}
 feature=selectedFeature(id);optionalEditMode=false;
 toolView(id,'needs-college','<div class="empty tool-empty"><h2>Start with your college list</h2><p>'+e({chances:'Improvement steps depend on the colleges you choose.',applications:'The tracker follows the colleges you save.',eaed:'You compare rounds for the colleges you save.'}[id]||'This tool uses the colleges you save.')+'</p>'+toolBtn('primary','data-feature="college"','Open College list')+'</div>');
};
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.toolLocal==='plan-return'){planState.step=4;planState.editing=null;renderPlanGrid();}
 if(b.dataset.collegeKeep!==undefined){const i=Number(b.dataset.collegeKeep);collegeUi.saved=collegeUi.saved.includes(i)?collegeUi.saved.filter(x=>x!==i):[...collegeUi.saved,i].sort();renderColleges('college');}
});

/* ---------- Ask Susan ---------- */
/* Use the same tool names as the rest of the portal. */
const engineSusanContext=susanContext;
susanContext=function(){const c=engineSusanContext();if(['feature','progressive'].includes(mode)){const id=feature?.id||railActiveTool;if(id)c.label=toolName(id);}else if(mode==='module'&&moduleNames[activeModule])c.label=moduleNames[activeModule];else if(mode==='tasks')c.label='My Tasks';return c;};
[['career',1,'Open Career clusters or Career fit report in Career & High School Plan. Your saved clusters are also in My Portfolio.'],['roadmap',1,'Yes. Reopen Course plan and adjust it as your interests and school options change.'],['activities',1,'Use Activity plan to explore opportunities. Add the activities you actually take part in to My Profile.'],['testplan',0,'Start with the tests relevant to your grade, school and college goals. Use Test plan to record dates and preparation.'],['testplan',1,'Open Test Scores in My Profile for completed exams. Test plan is for exams you have not taken yet.'],['major',1,'Save a result in Best-fit majors. You can come back to it in My Portfolio.'],['applications',0,'Add a round, deadline and status for each college in Application tracker. Check the next deadline often.'],['eaed',1,'Record the round for each college in Application tracker. Use EA/ED decision to compare your options.']].forEach(([id,i,text])=>{if(susanGuides[id]?.[i])susanGuides[id][i][1]=text;});

function susanRefresh(){if(!susanOpen)return;const c=susanContext();$('susan-context').textContent=(c.grade?'Grade '+c.grade+', ':'')+c.label;$('susan-suggestions').innerHTML=susanGuides[c.id].map((item,i)=>'<button type="button" class="susan-suggestion" data-susan-question="'+i+'">'+e(item[0])+'</button>').join('');}

function susanShow(open,restoreFocus=true){susanOpen=!!open;$('susan-dialog').hidden=!susanOpen;document.body.classList.toggle('susan-open',susanOpen);$('susan-launcher').setAttribute('aria-expanded',String(susanOpen));if(susanOpen){closeMobileRail();if(susanMessages.length<2){const c=susanContext();susanMessages=[];susanMessages.push({role:'assistant',text:'Hi '+c.name+'. Ask me about '+(c.label==='Dashboard'?'your next step':c.label)+', or pick a question below.'});}susanRefresh();susanRenderLog();$('susan-input').focus();}else if(restoreFocus)$('susan-launcher').focus();}

/* ---------- Download and copy ---------- */
/* Same names as on screen, one item per line, so the text reads well in a file or an email. */
function assessmentText(a){
 const d=a.detail,pairs=x=>(x||[]).map(([l,b])=>'- '+l+': '+b),pct=x=>(x||[]).map(([l,p])=>'- '+l+': '+p+'%'),score=i=>{const x=a.dimensions[i];return [(x.score!==null?(x.score/2).toFixed(1)+' out of 5. ':'')+x.headline];};
 return [['Overall',[a.overall!==null?a.overall.toFixed(1)+' out of 5, '+a.stage.toLowerCase()+' (example rating)':'Not rated in this prototype']],
  ['Academics',[...score(0),...pairs(d.academic),d.coursework&&'- Coursework: '+d.coursework,d.academicTakeaway]],
  ['Testing',[...score(1),...d.tests.map(t=>'- '+[t.type,t.subject,t.score].filter(Boolean).join(' ')+(t.status&&t.status!=='Final'?' ('+t.status.toLowerCase()+')':'')),...pairs(d.satSections),...pct(d.benchmark),d.testingTakeaway]],
  ['Activities',[...score(2),...d.activities.map(x=>'- '+[(d.tierById[x.id]?d.tierById[x.id]+': ':'')+x.name,x.role,x.description].filter(Boolean).join(', ')),...d.awards.map(x=>'- Award: '+x.name+(x.level?' ('+x.level.toLowerCase()+')':''))]],
  ['Career',[...score(4),...pairs(d.careerRows),d.careerTakeaway]],
  ['Strengths',pairs(d.fullStrengths)],['Areas to strengthen',pairs(d.fullPriorities)],
  ['Strategy',[a.strategy,d.collegeRange,...pairs(d.actionPlan),d.bottomLine]],
  ['My Story & Positioning',[d.positioningStatement||'Not ready yet.',d.narrative,...pct(d.narrativeMetrics),d.narrativeTakeaway]]
 ].map(([h,l])=>h+'\n'+l.filter(Boolean).map(tidyText).join('\n')).join('\n\n');
}
function resultText(id){
 const r=portfolioResults[id];if(!r)return '';const next=nextToolId();
 return [resultName(id)+'\nSaved '+displayDate(r.updatedAt)+', version '+r.version+(resultNeedsUpdate(id)?'\nNeeds update: your profile or college list changed after you saved this.':''),
  r.assessment?.detail?assessmentText(r.assessment):r.rows.map(([l,b])=>l+': '+tidyText(b).replace(/ · /g,', ')).join('\n'),
  'Next step: '+(next?toolName(next):'none, you are up to date'),'Example result from the DreamCollege.ai prototype. No live recommendation was created.'].join('\n\n')+'\n';
}
function downloadResult(id){
 const value=resultText(id);if(!value)return;const a=document.createElement('a'),url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download=resultName(id).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Downloading '+a.download);
}
/* Some browsers block the clipboard call, so a hidden text box is the second try. */
async function copyResult(id){
 const value=resultText(id);let ok=true;
 try{await navigator.clipboard.writeText(value);}catch{const held=document.activeElement,t=document.createElement('textarea');t.value=value;t.className='sr-only';document.body.appendChild(t);t.select();try{ok=document.execCommand('copy');}catch{ok=false;}t.remove();held?.focus({preventScroll:true});}
 message(ok?'Summary copied.':'Your browser blocked copying. Select “Download” instead.');
}
