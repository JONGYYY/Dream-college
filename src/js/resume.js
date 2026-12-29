/* Way 3: build the profile from a resume. Choose a file, review what was found, add what is right.
   resume-read.js does the reading. Nothing changes in the profile until saveResume. */
let resumeError='',resumeStage='pick',resumeJob=0,resumeSample=false,resumeEditing=null,resumeFocus=null,resumeText='';
const resumeErrors={
 locked:'This PDF has a password. Save a copy without one, then try again.',
 unreadable:'We could not find text in this file. It may be a scan or a picture. Try the Word version, or paste the text below.',
 large:'This file is too big. Use one that is under 10 MB and 20 pages.',
 damaged:'We could not open this file. Save it again as a PDF or Word file, then try again.',
 nothing:'We could read this, but found no profile details in it. Check that it is your resume, or fill in the form.',
 short:'Paste more of your resume, then try again.'
};
/* Closing the picker keeps the earlier choice. */
async function resumePick(file){
 if(!file)return;const job=++resumeJob;resumeFilename=file.name;resumeSample=false;resumeFocus=null;
 resumeError=!/\.(pdf|docx|txt)$/i.test(file.name)?file.name+' is not a PDF, DOCX or TXT file. Choose one of those.':!file.size?file.name+' is empty. Choose a different file.':'';
 if(resumeError){resumeStage='pick';resumeFocus='#resume-file';renderResume();return;}
 resumeStage='reading';renderResume();let found=[];
 try{found=resumeDetails(await resumeLines(file));if(!found.length)throw resumeFail('nothing');}
 catch(err){if(!err.resume)console.warn('Resume reading failed',err);if(job===resumeJob&&mode==='resume'){resumeStage='pick';resumeError=resumeErrors[err.resume]||resumeErrors.damaged;resumeFocus='#resume-file';renderResume();}return;}
 if(job===resumeJob&&mode==='resume')resumeReview(found);
}
/* Pasting works for scans and for files this page cannot open. */
function resumePaste(){
 resumeText=$('resume-text').value;resumeJob++;resumeFilename='';resumeSample=false;let found=[];
 try{found=resumeDetails(resumeTextLines(resumeText));resumeError=found.length?'':resumeErrors.nothing;}catch(err){resumeError=resumeErrors.short;}
 if(resumeError){resumeFocus='#resume-text';renderResume();}else resumeReview(found);
}
function sampleResume(){
 resumeJob++;resumeSample=true;resumeFilename='';
 resumeReview(resumeDetails(['Alex Morgan','EDUCATION','Northfield High School','Unweighted GPA: 3.8/4.0','TEST SCORES','SAT: 1450','ACTIVITIES','Community Library, Reading Mentor, 2025 - Present','• Helped younger students with reading, 3 hours per week','AWARDS','Regional STEM Award, 2026','REFERENCES','Mr. Okafor, Biology Teacher'].map(t=>({t,x:0}))));
}
function resumeReview(found){
 resumeCandidates=found;for(const c of found)c.checked=candidateState(c).state==='new';
 resumeStage='review';resumeError='';resumeEditing=null;resumeFocus='#workspace h1';renderResume();window.scrollTo(0,0);
}

/* ---------- Comparing with the profile ---------- */
const resumeKey=v=>normalized(v).normalize('NFKD').replace(/[^\p{L}\p{N}.]+/gu,' ').trim();
const resumeSame=(a,b)=>resumeKey(a)===resumeKey(b)||(resumeKey(a)!==''&&Number(a)===Number(b));
const resumeFilled=o=>Object.entries(o).filter(([,v])=>String(v??'').trim()!=='');
const resumeMatch=c=>records[c.kind].find(r=>c.kind==='tests'?resumeSame(r.type,c.record.type)&&resumeSame(r.subject,c.record.subject)&&resumeSame(r.score,c.record.score):resumeSame(r.name,c.record.name));
/* new, existing (nothing to add) or conflict (the student chooses). A saved activity with new details is a conflict, not a duplicate. */
function candidateState(c){
 if(c.fields){const diff=resumeFilled(c.fields).filter(([k,v])=>!resumeSame(data[k],v));return !diff.length?{state:'existing',diff}:diff.every(([k])=>!profHas(k))&&!resumeFilled(c.fields).some(([k])=>profHas(k))?{state:'new',diff}:{state:'conflict',diff};}
 const match=resumeMatch(c);if(!match)return {state:'new',diff:[]};
 const diff=resumeFilled(c.record).filter(([k,v])=>k!=='name'&&!(c.kind==='activities'&&k==='type')&&!resumeSame(match[k],v));
 return {state:diff.length?'conflict':'existing',diff,match};
}
const resumeLabel=(c,k)=>(c.fields?profFieldDef(k):recordFields[c.kind].find(d=>d[0]===k))[1].replace(/ \(optional\)$/i,'');
function resumeProblem(c){
 const v=c.fields||c.record;
 if(c.fields&&!resumeFilled(v).length)return 'Fill this in, or uncheck it.';
 if(c.record&&'name' in c.record&&!String(c.record.name).trim())return 'Add a name, or uncheck this one.';
 if('unweighted_gpa' in v){const max={'4.0':4,'5.0':5,'7-point':7,'100-point':100}[v.gpa_scale];if(!v.gpa_scale)return 'Choose the GPA scale your school uses.';if(!(Number(v.unweighted_gpa)>=0)||max&&Number(v.unweighted_gpa)>max)return 'This GPA does not fit the scale. Check both.';}
 if(v.expected_graduation_year&&!/^20\d\d$/.test(v.expected_graduation_year))return 'Enter a four-digit year, like 2028.';
 if(c.kind==='tests'&&(!v.type||!String(v.score??'').trim()))return 'Add the test and the score.';
 if(c.kind==='activities'&&!v.type)return 'Choose the activity type.';
 if(c.kind==='references'&&!v.relationship)return 'Choose how you know this person.';
 return '';
}

/* ---------- Screens ---------- */
function resumeRow(c){
 const {state,diff,match}=candidateState(c),words={new:['plus','New',' good'],existing:['check','Already saved',''],conflict:['alert','Different from your profile',' warn']}[state],open=resumeEditing===c.id;
 const tag='<span class="tag'+words[2]+'">'+ico(words[0])+words[1]+'</span>',copy=c.record&&profRecordCopy(c.kind,c.record),title=c.fields?c.label:copy[0],text=list=>list.map(([k,v])=>(list.length>1||c.record?resumeLabel(c,k)+': ':'')+(v||'empty')).join('; ');
 const value=c.fields?(c.label==='Name'?resumeFilled(c.fields).map(x=>x[1]).join(' '):'city_school' in c.fields?c.fields.city_school+', '+c.fields.state_school:'class_ranking' in c.fields?c.fields.class_ranking+' of '+c.fields.class_size:'unweighted_gpa' in c.fields?c.fields.unweighted_gpa+(c.fields.gpa_scale?', scale '+c.fields.gpa_scale:', no scale given'):Object.values(c.fields)[0]):[[...new Set(copy[1].split(', '))].join(', '),c.record.grade,c.record.hours&&!/hours? (?:per|a) week/i.test(c.record.description)&&c.record.hours+' hours a week',c.record.description].filter(Boolean).join('. ').replace(/\.\. /g,'. ');
 const problem=c.checked&&c.tried?resumeProblem(c):'',id='imp-'+c.id;
 const src='<details class="prof-source"><summary>'+ico('right')+'<span>Where we found it</span></summary><q>'+e(c.src)+'</q></details>';
 const form=open?'<div class="prof-import-form" data-resume-form="'+c.id+'"><div class="fields">'+(c.fields?Object.keys(c.fields):recordFields[c.kind].map(d=>d[0]).filter(k=>k!=='details')).map(k=>{const def=c.fields?profFieldDef(k):recordFields[c.kind].find(d=>d[0]===k),v=(c.fields||c.record)[k]??'',a='id="'+id+'-'+k+'" data-resume-edit="'+k+'"',long=def[2]==='textarea';return '<div class="field'+(long?' wide':'')+'"><label for="'+id+'-'+k+'">'+e(resumeLabel(c,k))+'</label>'+(def[2]==='select'?'<select '+a+'><option value="">Choose one</option>'+def[3].map(o=>'<option'+(o===v?' selected':'')+'>'+e(o)+'</option>').join('')+'</select>':long?'<textarea '+a+' rows="3">'+e(v)+'</textarea>':'<input '+a+' type="'+(def[2]==='number'||def[2]==='date'?def[2]:'text')+'"'+(def[2]==='number'?' min="0" step="any" inputmode="decimal"':'')+' value="'+e(v)+'">')+'</div>';}).join('')+'</div><button class="btn secondary" data-resume-done>Done</button></div>':'';
 const more=(c.note&&state!=='existing'&&!c.fixed&&!problem?'<p class="prof-warn">'+ico('alert')+e(c.note)+'</p>':'')+(problem?'<p class="field-error" role="alert">'+e(problem)+'</p>':'')+(state==='existing'?'':'<div class="prof-import-more"><button class="linkbtn" id="'+id+'-edit" data-resume-open="'+c.id+'" aria-expanded="'+open+'">'+(open?'Close':'Edit')+'<span class="sr-only"> '+e(title)+'</span></button>'+src+'</div>')+form;
 let main;
 if(state==='existing')main='<div class="prof-import-copy"><strong>'+e(title)+'</strong><span>'+e(value)+'</span></div>';
 else if(state==='conflict'){const old=diff.map(([k])=>[k,(c.fields?data:match)[k]]);main='<fieldset><legend>'+e(title)+'</legend><div class="prof-choices">'+[['keep','Keep your profile',text(old),!c.checked],['use','Use the resume',text(diff),c.checked]].map(([v,l,x,on])=>'<label class="prof-choice"><input type="radio" id="'+id+'-'+v+'" name="'+id+'" value="'+v+'" data-import="'+c.id+'"'+(on?' checked':'')+'><span><small>'+l+'</small><strong>'+e(x)+'</strong></span></label>').join('')+'</div></fieldset>';}
 else main='<label class="prof-check"><input type="checkbox" id="'+id+'" data-import="'+c.id+'"'+(c.checked?' checked':'')+'><span class="prof-import-copy"><strong>'+e(title)+'</strong><span>'+e(value)+'</span></span></label>';
 return '<li class="prof-import-item"><div class="prof-import">'+main+tag+'</div>'+more+'</li>';
}
function renderResume(){
 const held=document.activeElement?.id,from=resumeOrigin?.mode==='progressive'?toolName(resumeOrigin.feature.id):['comprehensive','profile-start'].includes(resumeOrigin?.mode)?'My Profile':resumeOrigin?.mode==='dashboard'?'Dashboard':'Back',cancel='<button class="btn quiet" data-action="resume-cancel">Cancel</button>';
 nav();$('breadcrumb').innerHTML='<button data-action="resume-cancel">'+e(from)+'</button>'+ico('right')+'<strong aria-current="page">Resume</strong>';
 const input='<input class="sr-only" type="file" id="resume-file" data-resume-file accept=".pdf,.docx,.txt"'+(resumeError?' aria-invalid="true" aria-describedby="resume-error"':'')+'>';
 if(resumeStage==='pick')$('workspace').innerHTML='<div class="prof-page">'+pageHead('Use your resume','We find the details in it. You check them and choose what goes into your profile.')+'<div class="prof-upload">'+ico('file')+'<p>PDF, DOCX or TXT, up to 10 MB</p>'+input+'<label class="btn primary" for="resume-file">Choose a file</label></div>'+(resumeError?'<p id="resume-error" class="field-error" role="alert">'+e(resumeError)+'</p>':'')+'<p class="prof-honest">'+ico('info')+'<span>Your resume is read on this device. It is not uploaded or saved anywhere.</span></p><details class="prof-fold"'+(resumeText||resumeError?' open':'')+'><summary>'+ico('right')+'<span>Paste the text instead</span></summary><div class="prof-fold-body"><div class="field wide"><label for="resume-text">Resume text</label><textarea id="resume-text" rows="8">'+e(resumeText)+'</textarea></div><button class="btn secondary" data-resume-paste>Find my details</button></div></details><div class="prof-actions prof-end">'+(resumeError?'<button class="btn secondary" data-nav="profile">Fill in the form</button>':'<button class="btn secondary" data-action="resume-sample">Try an example resume</button>')+cancel+'</div></div>';
 else if(resumeStage==='reading')$('workspace').innerHTML='<div class="prof-page">'+pageHead('Reading your resume','This usually takes a moment.')+'<div class="prof-upload" role="status">'+ico('file')+'<p><strong>'+e(resumeFilename)+'</strong></p></div><div class="prof-actions prof-end">'+cancel+'</div></div>';
 else{
  const items=resumeCandidates.map(c=>({c,st:candidateState(c).state})),n=items.filter(x=>x.c.checked&&x.st!=='existing').length,count=st=>items.filter(x=>x.st===st).length;
  const sum=[count('new')&&count('new')+' new',count('conflict')&&count('conflict')+' different from your profile',count('existing')&&count('existing')+' already saved'].filter(Boolean).join(', '),none=sections.filter(s=>s.id!=='college'&&!items.some(x=>x.c.section===s.id)).map(s=>profLower(s.name));
  $('workspace').innerHTML='<div class="prof-page">'+pageHead(resumeSample?'Review the example resume':'Check what we found',sum+'. Nothing changes in your profile until you add it.')
  +'<p class="prof-honest">'+ico('info')+'<span>'+(resumeSample?'This is an example, so these details are made up.':(resumeFilename?'From '+e(resumeFilename)+'. ':'')+'We can miss or misread things, so check each one. Select Edit to fix it.')+(none.length&&!resumeSample?' We found nothing for '+e(dashJoin(none))+'.':'')+'</span></p>'
  +sections.filter(s=>items.some(x=>x.c.section===s.id)).map(s=>'<section class="prof-block"><h2>'+e(s.name)+'</h2><ul class="rows">'+items.filter(x=>x.c.section===s.id).map(x=>resumeRow(x.c)).join('')+'</ul></section>').join('')
  +'<div class="prof-actions prof-end"><button class="btn primary" data-action="resume-save"'+(n?'':' disabled')+'>'+(n?'Add '+n+(n===1?' detail':' details')+' to my profile':'Nothing selected to add')+'</button><button class="btn secondary" data-resume-again>Choose a different file</button>'+cancel+'</div></div>';
 }
 const target=(resumeFocus&&document.querySelector(resumeFocus))||(held&&held!=='workspace'?document.getElementById(held):null);
 if(target){if(target.tagName==='H1')target.tabIndex=-1;target.focus({preventScroll:!resumeFocus?.startsWith('#imp')});}resumeFocus=null;
}

/* ---------- Saving ---------- */
function saveResume(){
 const chosen=resumeCandidates.filter(c=>c.checked&&candidateState(c).state!=='existing'),bad=chosen.find(resumeProblem);
 if(bad){for(const c of chosen)c.tried=true;resumeEditing=bad.id;const v=bad.fields||bad.record,key='unweighted_gpa' in v&&!v.gpa_scale?'gpa_scale':bad.kind==='references'&&v.name?'relationship':Object.keys(v)[0];resumeFocus='#imp-'+bad.id+'-'+key;renderResume();return;}
 const touched=new Set(),was=new Set(reviewed);let made=0;
 for(const c of chosen){
  if(c.fields){for(const [k,v] of resumeFilled(c.fields))data[k]=v;if('unweighted_gpa' in c.fields||'weighted_gpa' in c.fields)gpaUnavailable=false;if('first_name' in c.fields)data.name=[data.first_name,data.last_name].filter(Boolean).join(' ');}
  else{const match=resumeMatch(c),clean=Object.fromEntries(resumeFilled(c.record));if(match){if(c.kind==='activities')delete clean.type;Object.assign(match,clean);}else records[c.kind].push({...clean,id:'resume-'+Date.now()+'-'+made++});noRecords[c.kind]=false;}
  touched.add(c.section);
 }
 for(const id of touched)if((was.has(id)||section(id).recordType)&&!missingRequired(id,'comprehensive',null).length)reviewed.add(id);else reviewed.delete(id);
 const n=chosen.length;profileBuildChoiceMade=true;profNotice={count:n,sample:resumeSample};resumeCandidates=[];resumeText='';closeResume(true);if(mode!=='comprehensive')message(n+(n===1?' detail':' details')+' added to your profile.');
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b||mode!=='resume')return;
 if(b.dataset.resumeOpen){const id=b.dataset.resumeOpen,open=resumeEditing!==id;resumeEditing=open?id:null;resumeFocus=open?'[data-resume-form] input,[data-resume-form] select':'#imp-'+id+'-edit';renderResume();}
 else if(b.hasAttribute('data-resume-done')){const c=resumeCandidates.find(x=>x.id===resumeEditing);c.tried=true;if(!resumeProblem(c)){resumeFocus='#imp-'+c.id+'-edit';resumeEditing=null;}renderResume();}
 else if(b.hasAttribute('data-resume-paste'))resumePaste();
 else if(b.hasAttribute('data-resume-again')){resumeStage='pick';resumeCandidates=[];resumeSample=false;resumeFocus='#resume-file';renderResume();window.scrollTo(0,0);}
});
for(const type of ['input','change'])document.addEventListener(type,ev=>{
 const key=ev.target.dataset?.resumeEdit;if(!key||mode!=='resume')return;const c=resumeCandidates.find(x=>x.id===resumeEditing);if(!c)return;
 (c.fields||c.record)[key]=ev.target.value;c.checked=true;c.fixed=true;
});
