/* Profile: one set of data, three ways to fill it.
   Way 1 is the check before a tool (startPreflight). Way 2 is the full form (editor). Way 3 is the resume (resume.js). */
const profKinds={
 tests:{add:'Add a test score',save:'Save test score',none:'I don’t have test scores yet',need:'Add a test score, or check the box if you have none yet.',more:['details']},
 activities:{add:'Add an activity',save:'Save activity',none:'I don’t have activities to add yet',need:'Add an activity, or check the box if you have none yet.',more:[]},
 awards:{add:'Add an award',save:'Save award',none:'I don’t have awards to add yet',need:'Add an award, or check the box if you have none yet.',more:['type','grade']},
 references:{add:'Add a reference',save:'Save reference',none:'I don’t have anyone in mind yet',need:'Add a reference, or check the box if you have none yet.',more:[]}
};
/* What each tool is called on its check page, and which optional details are worth offering. */
const profPreflight={
 career:{title:'Before we start career discovery',cta:'Save and start career discovery'},
 major:{title:'Before we find your best-fit majors',cta:'Save and see my majors',extras:[{id:'academic',keys:['unweighted_gpa','gpa_scale','course_history'],why:'Shows which subjects you are already strong in.'},{kind:'tests',why:'Adds subject strengths beyond your grades.'}]},
 roadmap:{title:'Before we build your course plan',cta:'Save and build my course plan',extras:[{id:'academic',keys:['course_history'],title:'Courses so far',why:'Helps you avoid planning a course you have already taken.'}]},
 activities:{title:'Before we plan your activities',cta:'Save and plan my activities',extras:[{kind:'awards',why:'Shows where you already stand out.'}]},
 testplan:{title:'Before we build your test plan',cta:'Save and build my test plan',extras:[{kind:'tests',why:'Lets you plan from scores you already have.'}]},
 assessment:{title:'Before we assess your profile',cta:'Save and see my assessment',extras:[{kind:'tests',why:'Adds testing to your assessment.'},{kind:'activities',why:'Adds leadership and involvement to your assessment.'},{kind:'awards',why:'Supports the strengths in your assessment.'}]},
 college:{title:'Before we build your college list',cta:'Save and build my college list',sub:'A good list looks at your whole profile. Your answers are saved, so you enter them once.',whys:{tests:'Helps sort colleges into likely, target and reach. A planned test counts too.',activities:'Helps find colleges that suit what you do outside class.',awards:'Adds to the picture of your strengths.',references:'Teachers or counselors who could recommend you. This does not change your list, but you will need it when you apply.'}},
 chances:{title:'Before we look at your chances',cta:'Save and see how to improve',extras:[{id:'academic',keys:['course_history'],title:'Courses so far',why:'Helps you compare your courses with what colleges expect.'}]},
 applications:{title:'Before we open your application tracker',cta:'Save and open my tracker'},
 eaed:{title:'Before we compare application rounds',cta:'Save and compare rounds'},
 essay:{title:'Before we start your essay',cta:'Save and start my essay',whys:{activities:'Gives you real experiences to write about. A job, a hobby or helping at home counts.'}},
 recommendation:{title:'Before we prepare your recommendation letters',cta:'Save and prepare my materials',whys:{references:'Who could write a letter for you? A teacher or counselor who knows you well is a good start.'},extras:[{kind:'activities',why:'Gives your recommenders examples to draw on.'},{kind:'awards',why:'Gives your recommenders results to mention.'}]},
 scholarships:{title:'Before we find scholarships',cta:'Save and find scholarships',extras:[{id:'academic',keys:['unweighted_gpa','gpa_scale'],why:'Some scholarships ask for a minimum GPA.'},{kind:'awards',why:'Some scholarships look for specific achievements.'},{id:'college',keys:['family_income','financial_aid_importance'],title:'Financial preferences',why:'Some scholarships are based on need. Share only what you are comfortable with.'}]}
};
/* Values that belong on one line when a tool shows what is already on file. */
const profFacts=[
 {label:'Grade',sec:'basic',keys:['current_school_year']},{label:'Graduation year',sec:'basic',keys:['expected_graduation_year']},
 {label:'School',sec:'basic',keys:['education','country_school'],show:()=>[data.education,data.country_school].filter(Boolean).join(', ')},
 {label:'GPA',sec:'academic',keys:['unweighted_gpa','gpa_scale'],show:()=>profHas('unweighted_gpa')?profGpa():gpaUnavailable?'Not available yet':''},
 {label:'Fields of interest',sec:'college',keys:['interested']},{label:'Career interests',sec:'college',keys:['career_clusters']},
 {label:'Location preference',sec:'college',keys:['location_preference']}
];
/* How the full form splits long sections. fold = few students need these, so they start closed. */
const profGroups={
 basic:[{title:'About you',keys:['first_name','middle_name','last_name','current_school_year','expected_graduation_year']},{title:'Your school',keys:['education','city_school','state_school','country_school']},{title:'Background (optional)',fold:true,keys:['gender','first_gen','intl_res']}],
 academic:[{title:'Grades',keys:['unweighted_gpa','gpa_scale','weighted_gpa'],gpa:true},{title:'Class standing',keys:['class_ranking','class_size']},{title:'Courses',keys:['course_history']}],
 college:[{title:'Interests',keys:['interested','career_clusters']},{title:'Kind of college',keys:['location_preference','student_body','type_of_institution','academic_program_strength']},{title:'More college preferences (optional)',fold:true,keys:['location_country','location_state','geography_area','special_designation','campus_culture','preference_other','preference']},{title:'Paying for college (optional)',fold:true,note:'Share only what you are comfortable with.',keys:['family_income','financial_aid_importance']}]
};
/* The fields named on the overview when they are still empty. */
const profKeyFields={basic:[['education','school'],['expected_graduation_year','graduation year']],academic:[['unweighted_gpa','GPA'],['course_history','courses']],college:[['interested','interests'],['location_preference','location'],['student_body','college size'],['type_of_institution','institution type']]};
const profErrors={unweighted_gpa:'Enter your GPA, or check the box if you don’t have one yet.',gpa_scale:'Choose the scale your school uses.',interested:'Enter at least one field. “Undecided” is fine.',location_preference:'Choose one. “No preference” is fine.',score:'Enter the score, or set the status to Planned.'};

let profView='overview',profShown=null,profEditId=null,profDraft=null,profFocus=null,profRemoved=null,profNotice=null,pre=null;
const profOpen=new Set();
const profHas=key=>String(data[key]??'').trim()!=='';
const profGpa=()=>data.unweighted_gpa+(profHas('gpa_scale')?(/^\d/.test(data.gpa_scale)?' on a '+data.gpa_scale+' scale':''):'');
const profLower=s=>/^[A-Z]{2}/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1);
const profKindOf=rec=>Object.keys(records).find(k=>records[k].includes(rec));
const profSecOfKind=kind=>sections.find(s=>s.recordType===kind).id;
const profSecOfKey=key=>sections.find(s=>s.fields?.some(f=>f[0]===key)).id;
const profBlank=rec=>Object.keys(rec).every(k=>k==='id'||!String(rec[k]??'').trim());
const profFieldDef=key=>sections.flatMap(s=>s.fields||[]).find(f=>f[0]===key);
/* The section a control belongs to; a check page shows several sections at once. */
function profSectionOf(el){return el.closest('[data-prof-section]')?.dataset.profSection||current;}
function profPrune(){for(const k of Object.keys(records))records[k]=records[k].filter(r=>!profBlank(r));}
function profCloseRecord(){profEditId=null;profDraft=null;profPrune();}

/* ---------- Fields ---------- */
const profAuto={first_name:'given-name',middle_name:'additional-name',last_name:'family-name'};
function field(f,rec=null){
 const [key,label,type='text',options=[]]=f,val=rec?rec[key]??'':data[key]??'',required=isRequired(key,rec),id=(rec?'r-'+rec.id+'-':'f-')+key;
 const attrs='id="'+e(id)+'" '+(rec?'data-record-field':'data-field')+'="'+e(key)+'" aria-required="'+required+'"';
 const control=type==='select'?'<select '+attrs+'><option value="">Choose one</option>'+options.map(o=>'<option value="'+e(o)+'"'+(String(val)===o?' selected':'')+'>'+e(o)+'</option>').join('')+'</select>'
  :type==='textarea'?'<textarea '+attrs+' rows="3">'+e(val)+'</textarea>'
  :'<input '+attrs+' type="'+type+'"'+(type==='number'?' min="0" step="any" inputmode="decimal"':'')+' autocomplete="'+(profAuto[key]||'off')+'" value="'+e(val)+'">';
 return '<div class="field'+(type==='textarea'||['interested','career_clusters'].includes(key)?' wide':'')+'"><label for="'+e(id)+'">'+e(label.replace(/ \(optional\)$/i,''))+(required?' <span class="req" aria-label="required">*</span>':' <span class="opt">(Optional)</span>')+'</label>'+control+'</div>';
}
const profFields=(keys,rec=null,defs=null)=>'<div class="fields">'+keys.map(k=>field(defs?defs.find(d=>d[0]===k):profFieldDef(k),rec)).join('')+'</div>';
function profFold(id,title,body,note=''){return '<details class="prof-fold" data-prof-fold="'+id+'"'+(profOpen.has(id)?' open':'')+'><summary>'+ico('right')+'<span>'+e(title)+'</span></summary><div class="prof-fold-body">'+(note?'<p class="muted small">'+e(note)+'</p>':'')+body+'</div></details>';}
const profGpaCheck=()=>'<label class="prof-check"><input type="checkbox" id="prof-gpa-none" data-gpa-none'+(gpaUnavailable?' checked':'')+'><span>I don’t have a GPA yet</span></label>';

function profRecordOf(el){const box=el.closest('[data-record-id]');return box&&records[box.dataset.recordKind].find(r=>r.id===box.dataset.recordId);}
/* What is wrong with one value, in words, or an empty string. */
function profProblem(el){
 const rec=el.dataset.recordField?profRecordOf(el):null,key=el.dataset.recordField||el.dataset.field,raw=String((rec?rec[key]:data[key])??'').trim();
 const def=rec?recordFields[profKindOf(rec)].find(d=>d[0]===key):profFieldDef(key),label=profLower(def[1].replace(/ \(optional\)$/i,''));
 if(el.validity?.badInput)return 'Enter a number.';
 if(!raw)return isRequired(key,rec)?profErrors[key]||(def[2]==='select'?'Choose the '+label+'.':'Enter the '+label+'.'):'';
 if(def[2]==='number'&&Number(raw)<0)return 'Enter 0 or more.';
 if(key==='unweighted_gpa'){const max={'4.0':4,'5.0':5,'7-point':7,'100-point':100}[data.gpa_scale];if(max&&Number(raw)>max)return 'This is higher than your GPA scale ('+data.gpa_scale+'). Check both.';}
 if(key==='expected_graduation_year'&&!/^20\d\d$/.test(raw))return 'Enter a four-digit year, like 2028.';
 if(key==='class_size'&&Number(data.class_ranking)>Number(raw))return 'Class size should be at least your class rank.';
 if(key==='year'&&!/^(19|20)\d\d$/.test(raw))return 'Enter a four-digit year.';
 if(key==='hours'&&Number(raw)>168)return 'A week has 168 hours.';
 if(key==='weeks'&&Number(raw)>52)return 'A year has 52 weeks.';
 if(key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw))return 'Enter a full email address, like name@school.org.';
 return '';
}
function profShowError(el,text){
 const host=el.closest('.field')||el.closest('[data-prof-need]')||el.parentElement,id='err-'+el.id;let node=document.getElementById(id);
 if(!text){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');node?.remove();return;}
 if(!node){node=document.createElement('p');node.className='field-error';node.id=id;host.appendChild(node);}
 node.textContent=text;el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',id);
}
/* Check everything on screen, explain each problem beside its field, and move to the first one. */
function profCheck(box=null){
 if(!box){
  const kinds=mode==='progressive'?Object.keys(records):[section(current).recordType].filter(Boolean),bad=kinds.flatMap(k=>records[k].filter(r=>!profBlank(r)&&!completeRecord(k,r)))[0];
  const open=profEditId&&Object.values(records).flat().find(r=>r.id===profEditId);
  if(open&&profBlank(open)){profCloseRecord();editor();}
  else if(bad&&bad.id!==profEditId){profEditId=bad.id;profDraft={...bad};if(mode==='progressive'){pre.open.add(profKindOf(bad));profOpen.add('extras');}editor();}
 }
 const root=box||$('workspace');let first=null;
 root.querySelectorAll('[data-field],[data-record-field]').forEach(el=>{const p=profProblem(el);profShowError(el,p);if(p&&!first)first=el;});
 root.querySelectorAll('[data-prof-need]').forEach(need=>{const kind=need.dataset.profNeed,el=need.querySelector('[data-none]');if(!el)return;const lacking=!noRecords[kind]&&!records[kind].length;profShowError(el,lacking?profKinds[kind].need:'');if(lacking&&!first)first=el;});
 if(!first)return true;
 for(let d=first.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
 first.focus({preventScroll:true});first.scrollIntoView({block:'center'});return false;
}

/* ---------- Records: a list of rows, one open at a time ---------- */
const profDate=v=>v?displayDate(v):'';
function profRecordCopy(kind,r){
 const join=(...x)=>x.filter(v=>String(v??'').trim()).join(', ');
 if(kind==='tests')return [r.type?r.type+(r.subject?' '+r.subject:''):'Untitled test',r.status==='Planned'?join('Planned',profDate(r.date)):join(r.score?r.score+(r.scale?' of '+r.scale:''):'',r.status==='Final'?'':r.status,profDate(r.date))];
 if(kind==='activities')return [r.name||'Untitled activity',join(r.role,r.type)];
 if(kind==='awards')return [r.name||'Untitled award',join(r.level,r.year)];
 return [r.name||'Unnamed reference',join(r.relationship,r.subject,r.status)];
}
function profRecordForm(kind,rec){
 const k=profKinds[kind],defs=recordFields[kind],main=defs.map(d=>d[0]).filter(x=>!k.more.includes(x)&&!(kind==='tests'&&rec.status==='Planned'&&x==='score'));
 return '<div class="prof-record-form" data-record-id="'+e(rec.id)+'" data-record-kind="'+kind+'">'+profFields(main,rec,defs)+(k.more.length?profFold('rec-'+kind,'More details (optional)',profFields(k.more,rec,defs)):'')+'<div class="prof-actions"><button class="btn secondary" data-prof-record="save">'+k.save+'</button><button class="btn quiet" data-prof-record="cancel">Cancel</button></div></div>';
}
function renderRecords(kind,askNone=true){
 const k=profKinds[kind],list=records[kind],gone=profRemoved?.kind===kind?profRemoved:null;
 return '<div class="prof-records">'+(list.length?'<ul class="rows">'+list.map(r=>{if(r.id===profEditId)return '<li>'+profRecordForm(kind,r)+'</li>';const [title,meta]=profRecordCopy(kind,r),ok=completeRecord(kind,r);return '<li class="prof-record"><div class="prof-record-copy"><strong>'+e(title)+'</strong>'+(meta?'<span>'+e(meta)+'</span>':'')+(ok?'':'<span class="prof-warn">'+ico('alert')+'Needs a few details</span>')+'</div><div class="prof-record-actions"><button class="linkbtn" id="edit-'+e(r.id)+'" data-prof-edit="'+e(r.id)+'">Edit<span class="sr-only"> '+e(title)+'</span></button><button class="linkbtn danger" data-remove="'+e(r.id)+'" data-kind="'+kind+'">Remove<span class="sr-only"> '+e(title)+'</span></button></div></li>';}).join('')+'</ul>':'')
 +(gone?'<p class="prof-undo" role="status">Removed '+e(profRecordCopy(kind,gone.rec)[0])+'. <button class="linkbtn" id="prof-undo" data-prof-undo>Undo</button></p>':'')
 +(profEditId&&list.some(r=>r.id===profEditId)?'':'<button class="btn secondary" id="add-'+kind+'" data-add="'+kind+'">'+ico('plus')+k.add+'</button>')
 +(askNone&&!list.length?'<label class="prof-check"><input type="checkbox" id="none-'+kind+'" data-none="'+kind+'"'+(noRecords[kind]?' checked':'')+'><span>'+k.none+'</span></label>':'')+'</div>';
}

/* Redraw whichever form is open, keeping keyboard focus where it was or moving it to profFocus. */
function editor(){
 const held=document.activeElement?.id;
 if(mode==='progressive')renderPreflight();else renderSection();
 const target=(profFocus&&document.querySelector(profFocus))||(held&&held!=='workspace'?document.getElementById(held):null);profFocus=null;target?.focus({preventScroll:true});
}

/* ---------- Way 1: a tool checks what it needs ---------- */
function startPreflight(id,edit=false){
 feature=selectedFeature(id);mode='progressive';activeModule=moduleForTool(id)?.id||null;profCloseRecord();
 const any=id==='assessment'&&!assessmentEvidence().any,extras=profPreflight[id]?.extras||[];
 /* The lists are fixed while the page is open, so a field does not jump away as it is filled in. */
 const need=any?['unweighted_gpa','gpa_scale','interested']:feature.sections.filter(s=>!section(s).recordType).flatMap(s=>profileFieldsFor(s,id).map(f=>f[0]).filter(k=>isRequired(k,null,'progressive',id)&&!profHas(k)));
 const kinds=feature.sections.filter(s=>section(s).recordType&&readinessMissing(s,id).length).map(s=>section(s).recordType);
 pre={id,edit,any,need,kinds,extraKinds:extras.map(x=>x.kind).filter(k=>k&&!records[k].length&&!kinds.includes(k)),open:new Set(),was:new Set(reviewed)};
 profRemoved=null;profShown=null;if(edit)profOpen.add('extras');else profOpen.delete('extras');
 editor();window.scrollTo(0,0);
}
function profKindSummary(kind){const list=records[kind];if(!list.length)return noRecords[kind]?'None to add yet':'';const first=profRecordCopy(kind,list[0])[0]+(kind==='tests'&&list[0].score?' '+list[0].score:'');return list.length===1?first:first+' and '+(list.length-1)+' more';}
function profFactRows(){
 const secs=feature.sections,rows=[];
 for(const f of profFacts){
  if(!secs.includes(f.sec)||(f.sec==='college'&&!profileFieldsFor('college',pre.id).some(d=>f.keys.includes(d[0]))))continue;
  const keys=f.keys.filter(k=>!pre.need.includes(k)),id=f.keys[0],value=f.show?f.show():data[id];
  if(!keys.length||(id==='unweighted_gpa'&&pre.need.includes(id))||(!String(value??'').trim()&&!pre.open.has(id)))continue;
  rows.push({id,label:f.label,value,sec:f.sec,form:()=>(id==='unweighted_gpa'&&gpaUnavailable?'':profFields(keys))+(id==='unweighted_gpa'?profGpaCheck():'')});
 }
 const kinds=[...new Set([...secs.map(s=>section(s).recordType),...(profPreflight[pre.id]?.extras||[]).map(x=>x.kind)].filter(Boolean))];
 for(const kind of kinds){if(pre.kinds.includes(kind)||pre.extraKinds.includes(kind)||(!records[kind].length&&!noRecords[kind]&&!pre.open.has(kind)))continue;const sec=profSecOfKind(kind);rows.push({id:kind,label:section(sec).name,value:profKindSummary(kind),sec,form:()=>renderRecords(kind)});}
 return rows;
}
function renderPreflight(){
 nav();const spec=profPreflight[pre.id]||{title:'A few details first',cta:'Save and continue'},p=moduleForTool(pre.id),name=toolName(pre.id);crumb(name,p?.id);
 const rows=profFactRows(),gpa=pre.need.includes('unweighted_gpa'),asked=k=>pre.need.includes(k)&&!(gpaUnavailable&&['unweighted_gpa','gpa_scale'].includes(k));
 const facts=rows.length?'<section class="prof-block" aria-labelledby="pre-have"><h2 id="pre-have">Already in your profile</h2><ul class="rows prof-facts">'+rows.map(r=>{const open=pre.open.has(r.id);return '<li data-prof-section="'+r.sec+'"><div class="prof-fact">'+(r.value?ico('check','prof-ok'):ico('alert'))+'<span class="prof-fact-label">'+e(r.label)+'</span><span class="prof-fact-value">'+e(r.value||'Empty')+'</span><button class="linkbtn" id="fact-'+r.id+'" data-prof-open="'+r.id+'" aria-expanded="'+open+'">'+(open?'Close':'Edit')+'<span class="sr-only"> '+e(profLower(r.label))+'</span></button></div>'+(open?'<div class="prof-fact-form">'+r.form()+'</div>':'')+'</li>';}).join('')+'</ul></section>':'';
 const groups=[...new Set(pre.need.map(profSecOfKey))].map(id=>{const keys=pre.need.filter(k=>profSecOfKey(k)===id&&asked(k));return '<div class="prof-need" data-prof-section="'+id+'">'+(keys.length?profFields(keys):'')+(id==='academic'&&gpa&&!pre.any?profGpaCheck():'')+'</div>';}).join('');
 const need=pre.need.length||pre.kinds.length?'<section class="prof-block" aria-labelledby="pre-need"><div class="prof-block-head"><h2 id="pre-need">'+(pre.any?'Add at least one of these':'Still needed')+'</h2><button class="linkbtn small" data-action="resume">Use my resume instead</button></div>'+groups+(pre.any?'<p id="pre-any" class="field-error" role="alert" hidden>Add a GPA, an interest, or something from the optional list below.</p>':'')+pre.kinds.map(kind=>'<div class="prof-need" data-prof-section="'+profSecOfKind(kind)+'" data-prof-need="'+kind+'"><h3>'+e(section(profSecOfKind(kind)).name)+'</h3>'+(spec.whys?.[kind]?'<p class="muted small prof-why">'+e(spec.whys[kind])+'</p>':'')+renderRecords(kind)+'</div>').join('')+'</section>':'';
 const extraKeys=x=>x.keys.filter(k=>!pre.need.includes(k)&&!(rows.some(r=>r.id==='unweighted_gpa')&&['unweighted_gpa','gpa_scale'].includes(k)));
 const extras=(spec.extras||[]).filter(x=>x.kind?pre.extraKinds.includes(x.kind):extraKeys(x).length);
 const more=extras.length?profFold('extras','Improve your results (optional)','<div class="rows">'+extras.map(x=>{const id=x.kind?profSecOfKind(x.kind):x.id;return '<section class="prof-extra" data-prof-section="'+id+'"><h3>'+e(x.title||section(id).name)+'</h3><p class="muted small">'+e(x.why)+'</p>'+(x.kind?renderRecords(x.kind,false):profFields(extraKeys(x)))+'</section>';}).join('')+'</div>'):'';
 const sub=pre.edit?'Changes here also update your profile.':pre.any?'One detail is enough to start. You can add more later.':spec.sub||'We only ask for what this step needs. Your answers are saved to your profile, so you enter them once.';
 $('workspace').innerHTML='<div class="prof-page tool-page" data-tone="'+(p?.id||'explore')+'">'+toolHead(pre.id,pre.edit?'Details behind your '+profLower(name):spec.title,sub)+(pre.edit?'':guideStrip(pre.id,'details'))+need+facts+more+'<div class="prof-actions prof-end"><button class="btn primary" data-action="next">'+e(pre.edit?'Save and go back':spec.cta)+'</button>'+(pre.edit?'':'<button class="btn quiet" '+(p?'data-module="'+p.id+'"':'data-nav="dashboard"')+'>Not now</button>')+'</div></div>';
}
/* Save the check page and open the tool it belongs to. */
function profSavePreflight(){
 if(!profCheck())return;
 if(pre.id==='assessment'&&!assessmentCanGenerate()){profAssessmentError();return;}
 profCloseRecord();const id=pre.id;
 if(feature.sections.some(s=>readinessMissing(s,id).length)){startPreflight(id);profCheck();return;}
 const asked=new Set([...pre.need.map(profSecOfKey),...pre.kinds.map(profSecOfKind)]);
 for(const s of sections){const recorded=s.recordType&&(records[s.recordType].length||noRecords[s.recordType]);if((pre.was.has(s.id)||recorded||(asked.has(s.id)&&hasData(s.id)&&(s.id!=='college'||id==='college')))&&!missingRequired(s.id,'comprehensive',null).length)reviewed.add(s.id);}
 if(id==='assessment'){generateAssessment();message('Saved to your profile.');return;}
 /* The check page already asked for the inputs, so open the result rather than a second form. */
 if(!pre.edit){if(id==='college')collegeUi.generated=true;if(discoveryUi[id])discoveryUi[id].generated=true;}
 featureReady();window.scrollTo(0,0);message('Saved to your profile.');
}
function profAssessmentError(){const n=$('pre-any');if(n)n.hidden=false;else message('Add a GPA, test score, activity, award or interest first.');document.querySelector('.prof-need [data-field]')?.focus();}

/* ---------- Way 2: the full form ---------- */
const profState=id=>reviewed.has(id)?'done':hasData(id)?'started':'todo';
const profStateWord={done:'Done',started:'In progress',todo:'Not started'};
function profCrumb(name){$('breadcrumb').innerHTML='<button data-nav="dashboard">Dashboard</button>'+ico('right')+(name?'<button data-action="full">My Profile</button>'+ico('right')+'<strong aria-current="page">'+e(name)+'</strong>':'<strong aria-current="page">My Profile</strong>');}
function renderSectionFields(sec){return profGroups[sec.id].map((g,i)=>{const keys=g.gpa&&gpaUnavailable?[]:g.keys,body=(keys.length?profFields(keys):'')+(g.gpa?profGpaCheck():'');return g.fold?profFold(sec.id+'-'+i,g.title,body,g.note):'<section class="prof-group"><h3>'+e(g.title)+'</h3>'+body+'</section>';}).join('');}
function renderSection(){
 const moved=profShown!==current;if(moved){profCloseRecord();profRemoved=null;profNotice=null;}profView='section';profShown=current;nav();
 const s=section(current),i=scope.indexOf(current),last=i===scope.length-1,back=assessmentProfileContext;profCrumb(s.name);
 const items=scope.map(id=>{const st=profState(id),here=id===current;return '<li><button class="prof-nav-item'+(here?' active':'')+'" data-section="'+id+'"'+(here?' aria-current="step"':'')+'>'+stopMark(st==='done'?'done':here?'now':'todo')+'<span><span class="prof-nav-name">'+e(section(id).name)+'</span><span class="prof-nav-state">'+profStateWord[st]+'</span></span></button></li>';}).join('');
 $('workspace').innerHTML='<div class="prof-form"><nav class="prof-nav" aria-label="Profile sections"><ol>'+items+'</ol></nav><div class="field prof-jump"><label for="prof-jump">Section '+(i+1)+' of '+scope.length+'</label><select id="prof-jump" data-prof-jump>'+scope.map(id=>'<option value="'+id+'"'+(id===current?' selected':'')+'>'+e(section(id).name)+' ('+profStateWord[profState(id)].toLowerCase()+')</option>').join('')+'</select></div><div class="prof-main" data-prof-section="'+current+'">'+pageHead(s.name,s.description)+guideLine(s.recordType?'<strong>Check what is listed and add anything missing.</strong> Then save and continue.':'<strong>Fill in what you know.</strong> Only boxes with a red star are required, and you can come back later.')+(s.recordType?renderRecords(s.recordType):renderSectionFields(s))+'<div class="prof-actions prof-end">'+(back?'<button class="btn primary" data-action="save-assessment">Save and see my assessment</button>':'<button class="btn primary" data-action="next">'+(last?'Save and finish':'Save and continue')+'</button>')+(i>0&&!back?'<button class="btn secondary" data-action="previous">Previous</button>':'')+(back?'':'<button class="btn quiet" data-action="skip">Skip for now</button>')+'</div></div></div>';
 if(moved)window.scrollTo(0,0);
}

/* ---------- My Profile: start page and overview ---------- */
function renderProfileStart(){
 mode='profile-start';feature=null;profView='start';profShown=null;nav();profCrumb('');
 const suggested=nextToolId(),next=!suggested||suggested==='buildprofile'?'career':suggested,row=(icon,title,text,action)=>'<li class="prof-way">'+ico(icon)+'<div><h2>'+title+'</h2><p>'+text+'</p></div>'+action+'</li>';
 $('workspace').innerHTML='<div class="prof-page">'+pageHead('Build your profile','Pick whichever way suits you. They all fill in the same profile, so you can switch at any time.')+'<ul class="rows prof-ways">'
 +row('upload','Use your resume','We suggest details from it. You choose what to keep.','<button class="btn primary" data-action="profile-start-resume">Upload a resume</button>')
 +row('edit','Fill in the form','Go through '+sections.length+' sections in any order, and skip what you don’t have yet.','<button class="btn secondary" data-action="profile-start-manual">Open the form</button>')
 +row(toolIcons[next]||'compass','Just start a tool','Each tool asks only for what it needs and saves it here. A good first one is '+e(toolName(next))+'.','<button class="btn secondary" data-tool-open="'+next+'">Start the tool</button>')+'</ul></div>';
}
function profSummary(id){
 const s=section(id);if(s.recordType)return profKindSummary(s.recordType);
 const list=id==='basic'?[[data.first_name,data.last_name].filter(Boolean).join(' '),profHas('current_school_year')?(data.current_school_year==='Gap year'?'gap year':'grade '+data.current_school_year):'',data.education]:id==='academic'?[profHas('unweighted_gpa')?'GPA '+profGpa():gpaUnavailable?'No GPA yet':'',profHas('class_ranking')?'rank '+data.class_ranking+(profHas('class_size')?' of '+data.class_size:''):'']:[data.interested||data.career_clusters,profHas('location_preference')?'location: '+profLower(data.location_preference):''];
 return list.filter(Boolean).join(', ')||(hasData(id)?'Some details added':'');
}
function profGaps(id){const s=section(id);if(s.recordType)return records[s.recordType].some(r=>!completeRecord(s.recordType,r))?'Some entries need more details':'';const gaps=profKeyFields[id].filter(([k])=>!profHas(k)&&!(k==='unweighted_gpa'&&gpaUnavailable)).map(x=>x[1]);return gaps.length?'Not added: '+gaps.join(', '):'';}
function renderProfileOverview(){
 profCloseRecord();mode='comprehensive';feature=null;profView='overview';profShown=null;nav();profCrumb('');
 const done=completed(),next=sections.find(s=>!reviewed.has(s.id)),notice=profNotice;profNotice=null;
 const missing=sections.filter(s=>!hasData(s.id)||profGaps(s.id));
 const note=notice?'<section class="prof-notice" role="status">'+ico('check','prof-ok')+'<div><strong>'+notice.count+(notice.count===1?' detail':' details')+' added from '+(notice.sample?'the example resume':'your resume')+'</strong><p>'+(missing.length?'Still missing details: '+missing.map(s=>'<button class="linkbtn" data-section="'+s.id+'">'+e(profLower(s.name))+'</button>').join(', '):'Every section now has something in it.')+'</p></div></section>':'';
 const cta=next?'<button class="btn primary" data-section="'+next.id+'">'+(hasData(next.id)?'Continue ':'Add ')+e(profLower(next.name))+'</button>':Number(data.current_school_year)>=10&&assessmentCanGenerate()?'<button class="btn primary" data-tool-open="assessment">Open my assessment</button>':'';
 $('workspace').innerHTML='<div class="prof-page prof-wide">'+pageHead('My Profile',done+' of '+sections.length+' sections done. Every tool uses what you save here, and asks if it needs more.',cta+'<button class="btn secondary" data-action="resume">Upload a resume</button>')+note+guideLine(next?'<strong>Start with '+e(profLower(next.name))+'.</strong> '+e(profGaps(next.id)||'Open it, check what is there and save it')+'.':'<strong>Your profile is complete.</strong> Come back when something changes, such as a new score or award.')+'<ul class="rows prof-overview">'+sections.map(s=>{const st=profState(s.id),sum=profSummary(s.id),gap=profGaps(s.id);return '<li><button class="prof-row" data-section="'+s.id+'">'+stopMark(st==='done'?'done':s===next?'now':'todo')+'<span class="prof-row-name">'+e(s.name)+'</span><span class="prof-row-copy"><span>'+e(sum||'Nothing added yet')+'</span>'+(gap&&hasData(s.id)?'<span class="prof-row-gap">'+e(gap)+'</span>':'')+'</span><span class="prof-row-state">'+profStateWord[st]+'</span>'+ico('right')+'</button></li>';}).join('')+'</ul></div>';
}

/* ---------- Interactions that only exist on these screens ---------- */
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.profOpen){if(pre.open.has(d.profOpen))pre.open.delete(d.profOpen);else pre.open.add(d.profOpen);editor();return;}
 if(d.profEdit){profCloseRecord();const rec=Object.values(records).flat().find(r=>r.id===d.profEdit);profEditId=rec.id;profDraft={...rec};profFocus='.prof-record-form input,.prof-record-form select';editor();return;}
 if(d.profRecord){
  const box=b.closest('[data-record-id]'),kind=box.dataset.recordKind,id=box.dataset.recordId,i=records[kind].findIndex(r=>r.id===id);
  if(d.profRecord==='save'){if(!profCheck(box))return;}
  else if(profDraft)records[kind][i]=profDraft;else records[kind].splice(i,1);
  profEditId=null;profDraft=null;profFocus='#add-'+kind;editor();return;
 }
 if(b.hasAttribute('data-prof-undo')&&profRemoved){const {kind,rec,index}=profRemoved;records[kind].splice(index,0,rec);noRecords[kind]=false;profRemoved=null;profFocus='[data-prof-edit="'+rec.id+'"]';editor();}
});
document.addEventListener('change',ev=>{const t=ev.target;if(t.hasAttribute('data-prof-jump')){current=t.value;editor();return;}if(t.dataset.none&&t.getAttribute('aria-invalid'))profShowError(t,'');});
/* Once a field is flagged, clear the message as soon as it is right. Check format when leaving a field. */
document.addEventListener('input',ev=>{const t=ev.target;if(!(t.dataset.field||t.dataset.recordField))return;if(t.isConnected&&t.getAttribute('aria-invalid')&&!profProblem(t))profShowError(t,'');const gpa=t.dataset.field==='gpa_scale'&&$('f-unweighted_gpa');if(gpa&&gpa.getAttribute('aria-invalid')&&!profProblem(gpa))profShowError(gpa,'');if($('pre-any'))$('pre-any').hidden=true;});
/* A click on a button does its own check; adding a message first would move the button away from the pointer. */
document.addEventListener('focusout',ev=>{const t=ev.target;if(!(t.dataset?.field||t.dataset?.recordField)||!t.isConnected||!ev.relatedTarget||ev.relatedTarget.closest('button,label,summary,[type=checkbox]'))return;if(t.dataset.recordField&&!profRecordOf(t))return;if(String(t.value).trim()||t.validity?.badInput)profShowError(t,profProblem(t));});
document.addEventListener('toggle',ev=>{const id=ev.target.dataset?.profFold;if(id){if(ev.target.open)profOpen.add(id);else profOpen.delete(id);}},true);
