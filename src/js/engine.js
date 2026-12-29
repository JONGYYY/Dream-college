/* Each profile section is defined once; both flows render these same definitions. */
/* The six-step profile combines career, college and financial preferences without changing their saved field keys. */
const collegePreferenceGroups={interests:[['interested','Fields or majors you are interested in, or Undecided'],['career_clusters','Career interests']],college:[['location_preference','Location preference','select',['No preference','Near home','In-state','Out-of-state','International']],['location_country','Preferred country or countries'],['location_state','Preferred states or provinces'],['geography_area','Geographic region'],['student_body','Student body size','select',['No preference','Small','Medium','Large']],['type_of_institution','Institution type','select',['No preference','Public','Private','Two-year','Four-year']],['special_designation','Special designation'],['academic_program_strength','Academic program priorities','textarea'],['campus_culture','Campus culture','textarea'],['preference_other','Other college preferences','textarea'],['preference','General preferences','textarea']],financial:[['family_income','Family income range (optional)','select',['Under $30,000','$30,000–$59,999','$60,000–$99,999','$100,000–$149,999','$150,000+','Prefer not to answer']],['financial_aid_importance','Importance of financial aid','select',['Essential','Very important','Somewhat important','Not a deciding factor','Not sure']]]};
const sections=[
{id:'basic',name:'Basic information',description:'Who you are and where you go to school.',fields:[['first_name','First name'],['middle_name','Middle name'],['last_name','Last name'],['education','School name'],['current_school_year','Current grade','select',['6','7','8','9','10','11','12','Gap year']],['expected_graduation_year','Expected graduation year','number'],['country_school','School country'],['state_school','School state or province'],['city_school','School city'],['gender','Gender (optional)','select',['Female','Male','Nonbinary','Self-describe','Prefer not to answer']],['first_gen','First-generation college student?','select',['Yes','No','Not sure','Prefer not to answer']],['intl_res','Residency status','select',['Domestic','International','Other / unsure','Prefer not to answer']]]},
{id:'academic',name:'Academic records',description:'Your grades and courses. Add what you have.',fields:[['unweighted_gpa','Unweighted GPA','number'],['gpa_scale','GPA scale','select',['4.0','5.0','100-point','7-point','Other','Not available']],['weighted_gpa','Weighted GPA','number'],['class_ranking','Class rank'],['class_size','Class size','number'],['course_history','Completed and current courses','textarea']]},
{id:'tests',name:'Test scores',description:'SAT, ACT, AP, IB, English tests and others. Final, predicted or planned.',recordType:'tests'},
{id:'activities',name:'Activities and experience',description:'Clubs, volunteering, jobs, research and personal projects.',recordType:'activities'},
{id:'awards',name:'Awards and honors',description:'Recognition you have received, in or out of school.',recordType:'awards'},
{id:'references',name:'References',description:'Teachers, counselors and others who could write you a recommendation letter.',recordType:'references'},
{id:'college',name:'College preferences',description:'What you want to study and the kind of college you would like.',fields:[...collegePreferenceGroups.interests,...collegePreferenceGroups.college,...collegePreferenceGroups.financial]}
];
/* Reuse the original field keys without passing irrelevant preferences to other tools. */
function preferenceGroupsForFeature(id){if(!id||id==='college')return ['interests','college','financial'];if(['scholarships'].includes(id))return ['financial'];return ['interests'];}
function profileFieldsFor(id,featureId){const sec=section(id);if(id!=='college')return sec?.fields||[];return preferenceGroupsForFeature(featureId).flatMap(group=>collegePreferenceGroups[group]);}
/* The feature registry determines which sections are relevant, not which UI is rendered. */
const features=[
{id:'career',name:'Career Discovery Compass',icon:'⌖',description:'Discover career clusters that match your interests and strengths.',sections:['basic'],action:'Start Career Discovery'},
{id:'major',name:'Best-fit Majors',icon:'✧',description:'Explore majors aligned with your interests and academic strengths.',sections:['basic','college','academic'],action:'Explore Majors'},
{id:'roadmap',name:'Northstar Roadmap™ — Four-Year Plan',icon:'↗',description:'Create a personalized high school plan.',sections:['basic','college','academic'],action:'Build My Roadmap'},
{id:'activities',name:'Activity Planning',icon:'◇',description:'Find meaningful activities and enrich your experiences.',sections:['basic','college','activities','awards'],action:'Explore Activities'},
{id:'testplan',name:'Test Planning',icon:'▣',description:'Plan future exams, testing dates, preparation and personal targets.',sections:['basic','tests','academic'],action:'Build My Test Plan'},
 {id:'buildprofile',name:'Build Profile',icon:'',description:'One profile for personalized recommendations across DreamCollege.ai. Fill in the form or upload your resume.',sections:['basic'],action:'Build My Profile'},
 {id:'assessment',name:'Profile Assessment',icon:'✓',description:'Understand your academic preparation, strengths, areas to strengthen, and your personal story and positioning.',sections:['basic','academic','tests','activities','awards','college'],action:'Assess My Profile'},
{id:'college',name:'Build College List',icon:'▤',description:'Build a balanced college list and explore ways to improve your admission chances.',sections:['basic','academic','tests','activities','awards','references','college'],action:'Build College List'},
{id:'chances',name:'Increase Your Chances',icon:'↑',description:'Identify college-specific profile gaps and build a plan to strengthen your academic, activity and application preparation.',sections:['basic','academic','tests','activities','awards'],action:'Improve My Chances'},
{id:'applications',name:'Application Management',icon:'▣',description:'Manage your colleges, application rounds, deadlines and status in one place.',sections:['basic'],action:'Manage Applications'},
{id:'eaed',name:'EA/ED Decision',icon:'↪',description:'Compare Early Action, Early Decision, Restrictive Early Action and Regular Decision to create a college-specific application-round strategy.',sections:['basic','academic','tests','activities','awards'],action:'Explore EA/ED Options'},
{id:'essay',name:'AI Essay Tutor',icon:'✎',description:'Develop and revise your own application essays with personalized feedback.',sections:['basic','college','activities'],action:'Start Essay Coaching'},
{id:'recommendation',name:'Recommendation Letters',icon:'✉',description:'Prepare relevant accomplishments and materials for your recommenders.',sections:['basic','activities','awards','references'],action:'Prepare Recommendation Materials'},
{id:'scholarships',name:'Discover Scholarships',icon:'$',description:'Find scholarships that fit you.',sections:['basic','academic','awards','college'],action:'Find Scholarships'},


{id:'aid-tracking',name:'FAFSA/TASFA Tracker',icon:'✓',description:'Track your financial aid application or school opt-out process, status and target dates.',sections:[],action:'Update Aid Status'}
];

/* The grade journey chooses the next best action and the order of useful tools. All tools remain accessible. */
const gradeJourneys={
 6:{focus:'Discover your interests and strengths',intro:'Explore what you enjoy, what you do well, and the careers that might fit you.',primary:'career',next:['activities','major'],priority:['career','activities','major'],stage:'Career Exploration',action:'Discover My Careers'},
 7:{focus:'Explore career possibilities',intro:'Connect your interests with real career possibilities and meaningful activities.',primary:'career',next:['activities','major'],priority:['career','activities','major'],stage:'Career Exploration',action:'Explore My Career Interests'},
 8:{focus:'Get ready for high school',intro:'Discover careers you could enjoy and begin planning the high school courses and activities that support your goals.',primary:'career',next:['roadmap','activities','testplan'],priority:['career','roadmap','activities','testplan'],stage:'High School Preparation',action:'Discover My Careers'},
 9:{focus:'Build your high school foundation',intro:'Create a personalized high school plan that connects courses, graduation requirements and career goals.',primary:'roadmap',next:['career','activities','testplan','scholarships'],priority:['roadmap','career','activities','testplan','scholarships'],stage:'High School Planning',action:'Build My High School Plan'},
 10:{focus:'Understand your strengths and explore future majors',intro:'Assess your profile, explore best-fit majors, build an exploratory college list, and improve your future admission chances.',primary:'assessment',next:['major','college','chances','testplan','activities','scholarships'],priority:['assessment','major','college','chances','testplan','activities','roadmap','scholarships','career'],stage:'Academic & Career Direction',action:'Assess My Profile'},
 11:{focus:'Prepare for college applications',intro:'Build or upload your profile, create a balanced college list, strengthen your activities and prepare for scholarship opportunities.',primary:'profile',next:['college','chances','testplan','applications','eaed','activities','scholarships','assessment'],priority:['college','chances','testplan','assessment','major','applications','eaed','recommendation','essay','scholarships'],stage:'College Preparation',action:'Build My Profile'},
 12:{focus:'Manage your college applications',intro:'Organize your colleges and deadlines, review EA/ED decisions, prepare recommendations and essays, and plan college funding.',primary:'applications',next:['eaed','recommendation','essay','scholarships','college','assessment'],priority:['applications','eaed','recommendation','essay','scholarships','college','chances','assessment','activities'],stage:'College Application Planning',action:'Manage My Applications'}
};
/* The demo uses one standard US graduation-year calculation for school year 2026–27; production should use actual school data. */
let onboardingGrade='',firstVisit=true;
function demoGraduation(grade){return String(2027+12-Number(grade));}
function gradeJourney(){return gradeJourneys[Number(data.current_school_year)]||gradeJourneys[11];}
/* Dashboard copy changes with grade, but feature identifiers, data requirements and routes are shared. */
const gradeFeatureOverrides={
 6:{activities:{description:'Try activities that match your interests, strengths and curiosity.',action:'Explore Activities'}},
 7:{activities:{description:'Discover new experiences, clubs and projects that help you explore your interests.',action:'Find Meaningful Activities'}},
 8:{activities:{description:'Explore clubs, projects and activities you could pursue in high school.',action:'Explore High School Activities'}},
 9:{activities:{description:'Build an extracurricular foundation aligned with your interests.',action:'Build My Activities'},scholarships:{description:'Learn about scholarships and the experiences that may help you prepare.',action:'Explore Scholarships'}},
 10:{chances:{description:'Identify college-specific profile gaps and build an improvement plan.',action:'Improve My Chances'},college:{description:'Start an exploratory college list and learn about schools, majors and fit.',action:'Start My College List'},activities:{description:'Develop leadership, skills and sustained involvement in meaningful activities.',action:'Strengthen My Activities'},scholarships:{description:'Discover scholarship opportunities and understand their eligibility requirements.',action:'Explore Scholarships'}},
 11:{chances:{description:'Identify college-specific profile gaps and create a practical improvement plan.',action:'Improve My Chances'},college:{description:'Build a balanced Likely, Target and Reach college list as you prepare to apply.',action:'Build My College List'},activities:{description:'Strengthen accomplishments, leadership and impact; update your activity records.',action:'Strengthen My Activities'},scholarships:{description:'Research scholarships matched to your profile and track relevant opportunities.',action:'Find Matching Scholarships'}},
 12:{eaed:{description:'Compare EA, ED, REA and RD and review application round decisions for your colleges.',action:'Review EA/ED Decision'},chances:{description:'Review college-specific profile gaps and application competitiveness.',action:'Improve My Chances'},college:{description:'Finalize your application college list and review fit and priorities.',action:'Finalize My College List'},activities:{description:'Update activities, leadership and achievements for your college applications.',action:'Update My Activities'},scholarships:{description:'Find eligible scholarships and financial aid opportunities as you apply.',action:'Find Eligible Scholarships'}}
};
function dashboardFeature(id,grade){const f=selectedFeature(id);return f?{...f,...(gradeFeatureOverrides[grade]?.[id]||{})}:null;}

function setDemoGrade(grade){if(!gradeJourneys[grade])return;resetJourneyView();data.current_school_year=String(grade);data.expected_graduation_year=demoGraduation(grade);reviewed.delete('basic');}
/* Onboarding presents one grade question and leads directly to the grade-aware dashboard. */
/* A first-time demo begins with minimal known data. Returning-student sample data remains available through a separate preview action. */
function startFirst(grade,school=false){susanReset();profileBuildChoiceMade=false;assessmentSampleFingerprint='';for(const k of Object.keys(data))delete data[k];Object.assign(data,{first_name:'Alex',last_name:'Morgan'});setDemoGrade(grade);if(school)Object.assign(data,{education:'Westfield High School',country_school:'United States',state_school:'Texas',city_school:'Plano'});for(const k of Object.keys(records)){records[k]=[];noRecords[k]=false;}gpaUnavailable=false;reviewed.clear();for(const k of Object.keys(journeyState))delete journeyState[k];resetPortfolio();resetTasks(false);firstVisit=true;dashboard();}
function returningPreview(){susanReset();profileBuildChoiceMade=true;resetJourneyView();for(const key of Object.keys(data))delete data[key];for(const key of Object.keys(records)){records[key]=[];noRecords[key]=false;}gpaUnavailable=false;reviewed.clear();Object.assign(data,{first_name:'Alex',last_name:'Morgan',current_school_year:'11',expected_graduation_year:'2028',education:'Westfield High School',country_school:'United States',state_school:'Texas',city_school:'Plano',interested:'Management, entrepreneurship, finance, marketing',career_clusters:'Management & Entrepreneurship; Business & Finance',unweighted_gpa:'3.9',gpa_scale:'4.0',weighted_gpa:'4.35',class_ranking:'60',class_size:'1380',course_history:'Economics, statistics, calculus, computer science, English and art',location_preference:'No preference'});records.tests=[{id:'demo-sat',type:'SAT',score:'1520',scale:'1600',status:'Final'},...([['Calculus AB',4],['Computer Science A',4],['European History',5],['English Language',5],['Human Geography',4],['Macroeconomics',5],['Statistics',5],['Microeconomics',4],['3-D Art and Design',5],['Art History',5]].map(([subject,score],i)=>({id:'demo-ap-'+i,type:'AP',subject,score:String(score),scale:'5',status:'Final'})))];records.activities=[{id:'demo-dance',type:'Extracurricular',name:'High School Dance Club',role:'Founder and president',description:'Organized performances and fundraising.'},{id:'demo-teaching',type:'Volunteer',name:'Cross-cultural teaching',role:'Lead teacher',description:'Developed curriculum and taught English and culture.'},{id:'demo-social',type:'Extracurricular',name:'Social Entrepreneurship and Philanthropy Training',role:'Participant',description:'Explored social enterprise and philanthropy through structured learning.'},{id:'demo-business',type:'Extracurricular',name:'Business and Entrepreneurship Leadership Program',role:'Participant',description:'Explored leadership and entrepreneurship.'},{id:'demo-finance',type:'Extracurricular',name:'Finance and Investment Management Summer Program',role:'Participant',description:'Developed an introduction to finance and investment management.'}];records.awards=[{id:'demo-dance-award',name:'Dance competition recognition',level:'National',description:'Reference example recognition.'}];records.references=[{id:'demo-reference',name:'Ms. Rivera',relationship:'Teacher',subject:'AP Economics',status:'Not asked'}];['basic','academic','tests','activities','awards','references'].forEach(id=>reviewed.add(id));for(const k of Object.keys(journeyState))delete journeyState[k];resetPortfolio();resetTasks(true);assessmentSampleFingerprint=profileFingerprint('assessment');['career','roadmap','activities','assessment','major','college'].forEach(saveDemoResult);portfolioResults.college.summary=collegeUi.saved.length+' example colleges saved';portfolioResults.college.rows=collegeUi.saved.map(i=>[sampleColleges[i].name,sampleColleges[i].type+' · Illustrative, not actual admissions odds']);journeyState.chances='started';firstVisit=false;dashboard();}


/* Thirteen milestone definitions specify a meaningful saved outcome; preflight alone never completes a milestone. */
const journeyMilestones=[
 {id:'career',label:'Career Discovery Compass',detail:'Complete career assessment and save results',short:'Career Discovery Compass',start:6},
 {id:'roadmap',label:'Northstar Roadmap™ — Four-Year Plan',detail:'Create and save a high school plan',short:'Northstar Roadmap™',start:8},
 {id:'activities',label:'Activity Planning',detail:'Save an activity development plan',short:'Activity Planning',start:6},
 {id:'testplan',label:'Test Planning',detail:'Save a personalized testing and preparation plan, or indicate no exams currently planned',short:'Test Planning',start:8},
 {id:'buildprofile',label:'Build Profile',detail:'Add enough information to begin your assessment; the remaining sections can be completed later',short:'Build Profile',start:10},
 {id:'assessment',label:'Profile Assessment',detail:'Review your strengths, areas to strengthen, strategy and My Story & Positioning',short:'Profile Assessment',start:10},
 {id:'major',label:'Best-fit Majors',detail:'Explore and save a best-fit major shortlist',short:'Best-fit Majors',start:10},
 {id:'college',label:'Build College List',detail:'Save an exploratory or balanced college list',short:'Build College List',start:10},
 {id:'chances',label:'Increase Your Chances',detail:'Save a personalized college-specific profile improvement plan',short:'Increase Your Chances',start:10},
 {id:'applications',label:'Application Management',detail:'Create and save an application tracker for your college list',short:'Application Management',start:11},
 {id:'eaed',label:'EA/ED Decision',detail:'Save a college-specific application-round decision (EA, ED, REA or RD)',short:'EA/ED Decision',start:11},
 {id:'recommendation',label:'Recommendation Letter Assistant',detail:'Prepare a brag sheet or recommendation request',short:'Recommendation Letters',start:11},
 {id:'essay',label:'AI Essay Tutor',detail:'Complete a draft-feedback or revision milestone',short:'AI Essay Tutor',start:11},
 {id:'scholarships',label:'Discover Scholarships',detail:'Find and save scholarship opportunities',short:'Discover Scholarships',start:11},


 {id:'aid-tracking',label:'FAFSA/TASFA Tracker',detail:'Record your reported financial aid application status',short:'FAFSA/TASFA Tracker',start:11}
];
/* The preview tracks saved milestones independently of profile review or data readiness. */
const journeyState={};
/* Saved outcomes are separate from profile inputs and milestone progress. This prototype stores fictional results in memory. */
const resultTemplates={
 career:{title:'My Career Clusters',summary:'2 career clusters and career fit insights',rows:[['Career clusters','Management & Entrepreneurship; Business & Finance'],['Career fit report','Explore how your interests and strengths connect to these career directions.'],['Next exploration','Investigate roles in management, finance and entrepreneurship.']]},
 roadmap:{title:'My High School Plan',summary:'Four-year planning outline',rows:[['Grade 9','Build a foundation in core subjects and explore electives.'],['Grade 10','Continue core courses; explore business and economics electives.'],['Grade 11','Review academic rigor and college prerequisites with a counselor.'],['Grade 12','Finalize graduation requirements and application preparation.'],['Planning note','Illustrative outline only. Confirm credits, prerequisites and graduation requirements with your school.']]},
 activities:{title:'My Activities Plan',summary:'3 development priorities',rows:[['Explore','Develop business, creative leadership or community service activities.'],['Develop','Select one or two meaningful interests and set achievable milestones.'],['Reflect','Track time, skills, contributions and impact throughout the year.']]},
 testplan:{title:'My Test Plan',summary:'Planned exams and preparation targets',rows:[]},
 assessment:{title:'My Profile Assessment',summary:'Strengths and areas to strengthen',rows:[['Strengths to explore','Career interests are identified in the fictional student profile.'],['Information to review','Confirm academic records, test information, activities and awards.'],['Next step','Review available records and create a personalized improvement plan.']]},
 major:{title:'My Majors',summary:'3 illustrative majors to research',rows:[['Finance','Explore financial markets, financial analysis and investment.'],['Entrepreneurship','Explore business creation and social enterprise.'],['Business Administration','Explore management, entrepreneurship and organizational leadership.']]},
 college:{title:'My College List',summary:'3 illustrative college choices',rows:[['College A','Research program fit, academic expectations and affordability.'],['College B','Compare location, campus culture and academic opportunities.'],['College C','Confirm application requirements and build a balanced list.'],['Planning note','Placeholder institutions; no actual college or admissions recommendation is generated.']]},
 chances:{title:'My Admission Improvement Plan',summary:'3 college-specific improvement priorities',rows:[['Academic preparation','Review course choices, readiness and academic goals.'],['Activities','Identify meaningful opportunities to deepen involvement and contribution.'],['Application preparation','Gather records and verify each college’s current requirements.']]},
 applications:{title:'My Applications',summary:'Application management tracker',rows:[]},
 eaed:{title:'My Application Strategy',summary:'Application-round planning draft',rows:[['Application rounds','Compare EA, ED, REA and RD for each target college.'],['Decision checklist','Verify restrictions, deadlines, affordability and intended application commitments.'],['Planning note','No school-specific decision or binding commitment has been made.']]},
 recommendation:{title:'My Recommendation Materials',summary:'Recommender preparation checklist',rows:[['Recommenders','Identify teachers or counselors who know your work.'],['Brag sheet','Prepare accomplishments, interests, and examples of contributions.'],['Requests','Track requests and deadlines; confidential letters remain with authorized recommenders.']]},
 essay:{title:'My Essays',summary:'Essay planning and revision outline',rows:[['Brainstorm','Identify meaningful personal experiences and what you learned.'],['Draft','Develop your own essay in your own voice.'],['Review','Use feedback to revise clarity, structure and authenticity.']]},
 scholarships:{title:'My Scholarship Shortlist',summary:'Saved scholarship opportunities',rows:[]},


 'aid-tracking':{title:'My FAFSA/TASFA Status',summary:'Student-reported financial aid application status',rows:[]}
};
const portfolioResults={};let portfolioSequence=0;
const taskDates={};
const taskDefs=[
 {id:'college',title:'Finalize my college list',lead:14},
 {id:'eaed',title:'Finalize application strategy',lead:7},
 {id:'recommendation',title:'Prepare recommendation materials',lead:21},
 {id:'essay',title:'Complete my essay draft',lead:30},
 {id:'scholarships',title:'Review scholarship deadlines',lead:35},
 {id:'aid-tracking',title:'Update FAFSA/TASFA status',lead:null}
];
// Format a local date for date inputs, without assuming an official college deadline.
function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function resetTasks(sample=false){for(const k of Object.keys(taskDates))delete taskDates[k];if(sample)for(const task of taskDefs){if(task.lead===null)continue;const d=new Date();d.setDate(d.getDate()+task.lead);taskDates[task.id]={date:dateKey(d),sample:true};}}
function dateDistance(value){if(!value)return Infinity;const today=dateKey(new Date());return Math.round((Date.parse(value+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);}
function displayDate(value){return value?new Date(value+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'Not scheduled';}
function taskStatus(id){const date=taskDates[id],days=dateDistance(date?.date);if(journeyState[id]==='complete'&&portfolioResults[id]&&!resultNeedsUpdate(id))return ['Completed','good'];if(!date?.date)return ['Set a deadline',''];if(date.sample)return ['Example date',''];return days<0?['Overdue','attention']:days<=14?['Due soon','attention']:journeyState[id]==='started'?['In progress','']:['Upcoming',''];}
// Only relevant profile changes or linked prerequisite revisions can make a saved outcome stale.
function profileFingerprint(id){const f=selectedFeature(id);/* References do not change a college list, so editing one must not mark it out of date. */return JSON.stringify({profile:(f?.sections||[]).filter(x=>!(id==='college'&&x==='references')).map(secId=>{const sec=section(secId);return sec.recordType?[secId,records[sec.recordType],noRecords[sec.recordType]]:[secId,profileFieldsFor(secId,id).filter(([key])=>!['first_name','middle_name','last_name'].includes(key)).map(([key])=>data[key]??''),secId==='academic'?gpaUnavailable:null];}),collegeVersion:['chances','applications','eaed'].includes(id)?portfolioResults.college?.version||0:null});}
function resultNeedsUpdate(id){const r=portfolioResults[id];return Boolean(r&&r.fingerprint!==profileFingerprint(id));}
const resultNext={career:'Explore your career clusters',roadmap:'Review courses and graduation requirements',activities:'Update activities and impact',testplan:'Update planned exams, dates and preparation',assessment:'Review priorities to strengthen',major:'Research your best-fit majors',college:'Review college choices and fit',chances:'Track improvement actions',applications:'Review your application status, rounds and deadlines',eaed:'Review application rounds and deadlines',recommendation:'Update your recommender materials',essay:'Revise your essay draft',scholarships:'Review funding opportunities and deadlines','aid-tracking':'Confirm your reported status and any follow-up with your school counselor or the appropriate official portal'};
// Return the prerequisite result ID only when the selected feature depends on it.
function missingPrerequisite(id){return ['chances','applications','eaed'].includes(id)&&!portfolioResults.college?'college':null;}
function milestoneEligible(id,grade=Number(data.current_school_year)){const m=journeyMilestones.find(x=>x.id===id);return Boolean(m&&grade>=m.start);}
function needsAction(id){if(id==='buildprofile')return !assessmentCanGenerate();return journeyState[id]!=='complete'||resultNeedsUpdate(id);}

function resetPortfolio(){for(const id of Object.keys(portfolioResults))delete portfolioResults[id];portfolioSequence=0;}
function saveDemoResult(id){const template=resultTemplates[id];if(!template)return;const previous=portfolioResults[id];const report=id==='assessment'&&assessmentEvidence().any?assessmentSnapshot():null;if(id==='assessment'&&!report)return;portfolioResults[id]={...template,...(report?{rows:assessmentPreviewRows(report),assessment:report,summary:'Profile rating, strengths and next steps'}:{}),id,sequence:++portfolioSequence,version:(previous?.version||0)+1,updatedAt:dateKey(new Date()),fingerprint:profileFingerprint(id)};journeyState[id]='complete';}
function orderedResults(){return Object.values(portfolioResults).sort((a,b)=>b.sequence-a.sequence);}
 // Share only by student-controlled copy or local download; the prototype does not transmit any data.
 function resultText(id){const r=portfolioResults[id];return r?[r.title,'Saved '+displayDate(r.updatedAt)+' | Version '+r.version,'Fictional example result',...r.rows.map(row=>row[0]+': '+row[1]),'Next action: '+resultNext[id]].join('\n\n'):'';}
 function downloadResult(id){const value=resultText(id);if(!value)return;const a=document.createElement('a'),url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));a.href=url;a.download=id+'-portfolio-result.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);message('Result downloaded.');}
 async function copyResult(id){const value=resultText(id);try{await navigator.clipboard.writeText(value);message('Summary copied.');}catch{message('Copy is unavailable in this preview. Use Download Result instead.');}}


/* Grade ranges suggest where to focus; they do not restrict feature access. */
const journeyPhases=[{id:'discover',title:'Career & High School Planning',grades:'Grades 6–11',ids:['career','roadmap','activities','testplan']},{id:'explore',title:'College Planning',grades:'Grades 10–12',ids:['buildprofile','assessment','major','college','chances']},{id:'apply',title:'College Application',grades:'Grades 11–12',ids:['applications','eaed','recommendation','essay']},{id:'fund',title:'Scholarship & Financial Aid',grades:'Grades 11–12',ids:['scholarships','aid-tracking']}];
/* Exact module icons extracted from the supplied school dashboard; the fourth module is new. */
let selectedJourneyPhase=null,showFullJourney=false;
function resetJourneyView(){selectedJourneyPhase=null;showFullJourney=false;}

/* Profile readiness is a dynamic milestone; no saved portfolio result is required or created. */
function syncProfileMilestone(){if(assessmentCanGenerate())journeyState.buildprofile='complete';else if(journeyState.buildprofile==='complete')journeyState.buildprofile='started';}
const journeyCount=()=>{syncProfileMilestone();return journeyMilestones.filter(s=>journeyState[s.id]==='complete').length;};
/* Each milestone retains its own icon even after completion. */
/* Shared heading for all submenu and personal tool pages; use a decorative icon only once. */
/* Identify the current stop from actual work in progress; otherwise identify the grade-appropriate recommended stop. */
function journeyFocus(){
 syncProfileMilestone();const grade=Number(data.current_school_year),j=gradeJourney();
 // Respect an upcoming deadline chosen by the student, not an illustrative date.
 const urgent=grade>=11?taskDefs.filter(t=>taskDates[t.id]?.date&&!taskDates[t.id].sample&&dateDistance(taskDates[t.id].date)<=14&&needsAction(t.id)).sort((a,b)=>dateDistance(taskDates[a.id].date)-dateDistance(taskDates[b.id].date)):[]; 
 if(urgent.length){const prerequisite=missingPrerequisite(urgent[0].id);return {id:prerequisite||urgent[0].id,label:'Next step',reason:prerequisite?'Build a college list before completing your time-sensitive application strategy.':'You have a deadline approaching: '+urgent[0].title+'.'};}
 // For students starting college planning, prompt for the minimum usable profile; deadlines still take precedence.
 if(grade>=10&&!assessmentCanGenerate())return {id:'assessment',label:'Next step',reason:'See where you stand today. The assessment asks only for the few details it needs.'};
 if(grade===11&&!portfolioResults.assessment&&!portfolioResults.college)return {id:'assessment',label:'Next step',reason:'Understand your profile, strengths and personal story before developing your college list.'};
 // Applicants cannot create college-specific strategies before identifying colleges.
 if(grade>=11&&!portfolioResults.college)return {id:'college',label:'Next step',reason:'Start with a balanced college list so your application strategy can be personalized to your schools.'};if(grade>=11&&resultNeedsUpdate('college'))return {id:'college',label:'Next step',reason:'Your profile or preferences have changed. Refresh your college list before refining application strategy.'};
 const order=grade===12?['applications','eaed','recommendation','essay','scholarships','aid-tracking','chances','assessment','major','testplan','activities','roadmap','career']:grade===11?['chances','testplan','applications','eaed','recommendation','essay','scholarships','aid-tracking','assessment','major','activities','roadmap','career']: [...new Set([j.primary,...j.next,...j.priority,...journeyMilestones.map(m=>m.id)])];
 const ids=order.filter(id=>id!=='buildprofile'&&milestoneEligible(id,grade)&&needsAction(id)&&!missingPrerequisite(id));
 // Resume work already started when it is part of the current age-appropriate priority set.
 const active=ids.find(id=>journeyState[id]==='started');
 const next=active||ids.find(id=>!portfolioResults[id])||ids[0];
 return next?{id:next,label:'Next step',reason:resultNeedsUpdate(next)?'Your profile has changed since this result was saved. Update it to keep your plan relevant.':null}:null;
}
/* A connected seventeen-stop flow visually represents the entire journey without imposing a mandatory sequence. */

/* In-memory fictional student data demonstrates reuse without collecting or transmitting real information. */
const data={first_name:'Alex',last_name:'Morgan',education:'Westfield High School',current_school_year:'11',expected_graduation_year:'2028',country_school:'United States',state_school:'Texas',city_school:'Plano',interested:'Computer Science, Business',career_clusters:'Management & Entrepreneurship; Business & Finance'};
const records={tests:[],activities:[],awards:[],references:[]};
/* A separate review set distinguishes explicitly reviewed or inapplicable sections from untouched forms. */
const reviewed=new Set(['basic']);
const noRecords={tests:false,activities:false,awards:false,references:false};
/* GPA availability is an explicit UX state, not a fabricated score or a new confirmed production field. */
let gpaUnavailable=false;
/* Required fields are defined by the current use case; every unlisted field remains optional. */
const fullRequired=new Set(['first_name','last_name','current_school_year','expected_graduation_year']);
const featureRequired={
 career:new Set(['current_school_year']),
 major:new Set(['current_school_year']),
 roadmap:new Set(['current_school_year','education','country_school']),
 activities:new Set(['current_school_year']),
 testplan:new Set(['current_school_year']),
 assessment:new Set(['current_school_year']),
 college:new Set(['current_school_year','expected_graduation_year','interested','location_preference']),
 chances:new Set(['current_school_year','expected_graduation_year']),
 applications:new Set(['current_school_year','expected_graduation_year']),
 eaed:new Set(['current_school_year','expected_graduation_year']),
 essay:new Set(['current_school_year']),
 recommendation:new Set(['current_school_year']),
 scholarships:new Set(['current_school_year','expected_graduation_year'])
};
/* A student may explicitly report that GPA is unavailable; the feature can then explain reduced precision. */
const gpaFeatures=new Set(['college','chances','eaed']);
const needsGpa=(entry=mode,f=feature?.id)=>entry==='progressive'&&gpaFeatures.has(f);
function isRequired(key,rec=null,entry=mode,f=feature?.id){
 if(rec){{const kind=Object.keys(records).find(k=>records[k].includes(rec));if(kind==='references')return ['name','relationship'].includes(key);if(kind==='tests')return ['type','status'].includes(key)||(key==='score'&&rec.status!=='Planned');if(kind==='activities')return ['type','name'].includes(key);if(kind==='awards')return key==='name';}return false;}
 if(key==='interested'&&entry==='progressive'&&['major','activities','roadmap'].includes(f)&&!String(data.career_clusters??'').trim())return true;
 if(key==='unweighted_gpa')return needsGpa(entry,f)&&!gpaUnavailable;
 if(key==='gpa_scale')return Boolean(String(data.unweighted_gpa??'').trim()||String(data.weighted_gpa??'').trim()||(needsGpa(entry,f)&&!gpaUnavailable));
 return (entry==='comprehensive'?fullRequired:featureRequired[f]||new Set()).has(key);
}
/* Record and field validation reports missing requirements, never demands nonexistent optional achievements. */
function missingRequired(id,entry=mode,f=feature?.id){const s=section(id);if(!s)return [];if(s.recordType){const kind=s.recordType;return records[kind].flatMap((r,i)=>{const fields=kind==='tests'?['type','status',...(r.status==='Planned'?[]:['score'])]:kind==='activities'?['type','name']:kind==='references'?['name','relationship']:['name'];return fields.filter(k=>!String(r[k]??'').trim()).map(k=>({type:'Test / activity type',status:'Result status',score:'Score / grade',name:'Record name',relationship:'Relationship'}[k])+' (record '+(i+1)+')');});}return profileFieldsFor(id,entry==='progressive'?f:null).filter(([k])=>isRequired(k,null,entry,f)&&!String(data[k]??'').trim()).map(([,label])=>label);}

/* The feature preflight asks only for essential information. Optional sections and review status never block access. */
/* College list asks for every area up front; each one can be answered with "I don't have this yet". */
const availabilityRequired={activities:new Set(['activities']),college:new Set(['tests','activities','awards','references']),essay:new Set(['activities']),recommendation:new Set(['references']),chances:new Set(['tests','activities','awards']),eaed:new Set(['tests','activities','awards'])};
const completeRecord=(kind,r)=>kind==='tests'?Boolean(r.type&&r.status&&(r.status==='Planned'||String(r.score??'').trim())):kind==='activities'?Boolean(r.type&&String(r.name??'').trim()):kind==='references'?Boolean(r.relationship&&String(r.name??'').trim()):Boolean(String(r.name??'').trim());
function readinessMissing(id,f){
 const s=section(id);if(!s)return [];
 if(f==='assessment')return []; // Assessment accepts partial profiles; editing still validates entered records.
 if(s.recordType){const kind=s.recordType;if(!(availabilityRequired[f]?.has(kind)))return [];return noRecords[kind]||records[kind].some(r=>completeRecord(kind,r))?[]:[{tests:'Add an available test record or confirm no tests yet',activities:'Add an activity or confirm no activities yet',awards:'Add an award or confirm no awards yet',references:'Add a reference or confirm none yet'}[kind]];}
 const needs=missingRequired(id,'progressive',f);
 // The required-interest field already captures interests or an undecided response.
 return needs;
}
function stepMissing(){const required=missingRequired(current);if(mode==='progressive')for(const x of readinessMissing(current,feature.id))if(!required.includes(x))required.push(x);return required;}

/* The prototype starts at the dashboard; editor entry sets its scope once. */
let mode='dashboard',feature=null,scope=[],current='basic';
const $=id=>document.getElementById(id);
/* Escape all editable content before writing markup. */
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const section=id=>sections.find(x=>x.id===id);
const selectedFeature=id=>features.find(x=>x.id===id);
const completed=()=>sections.filter(s=>reviewed.has(s.id)).length;
const status=id=>reviewed.has(id)?'Reviewed':(hasData(id)?'In progress':'Not started');
function hasData(id){const s=section(id);return s.recordType?records[s.recordType].length>0||noRecords[s.recordType]:s.fields.some(f=>String(data[f[0]]??'').trim()!=='');}
/* Navigation always offers the direct full-profile entry and feature entrances. */
/* On mobile the same navigation collapses into a compact, accessible menu. */
function closeAccountMenu(){const menu=$('account-dropdown');if(menu)menu.open=false;}
/* Keep the icon rail and its toggle state consistent after navigation and viewport changes. */

/* Progress indicators report review status, not an obligation to supply sensitive or unavailable data. */
/* The dashboard exposes both entry experiences without requiring a mode-selection screen. */
// Profile completion is encouraging for younger learners and explicit for applicants.
/* Guide progressive profile growth using only grade-relevant, unreviewed sections. */
/* The one-time builder tracks steps reviewed; blank optional fields do not reduce progress. */
/* Shared navigation keeps existing values visible and lets students revisit any scoped section. */
/* Short step labels keep the horizontal navigation compact; the full names remain available to assistive technology. */
/* Build a single row of clickable milestones; completed, current and pending states are visibly distinct. */
/* Progressive entry uses the same visual stepper, scoped to the data needed by the current tool. */
/* Keep the active milestone visible on narrower screens without moving the form vertically. */
/* Shared field renderer provides identical labels, validation, and prepopulation across both entry modes. */
/* Record definitions support multiple entries, including distinct testing systems and predicted results. */
const testOptions=['SAT','ACT','AP','IB – Higher Level (HL)','IB – Standard Level (SL)','IB Core – TOK','IB Core – Extended Essay','IB Core – CAS','A-Level','AS-Level','French Baccalaureate','Baccalauréat Français International (BFI)','TOEFL iBT','IELTS','Duolingo English Test','Cambridge English','Other English proficiency test','Other examination'];
const recordFields={
tests:[['type','Test type','select',testOptions],['subject','Subject or section'],['score','Score'],['scale','Highest possible score'],['status','Result status','select',['Final','Predicted','Planned']],['date','Test date','date'],['details','Section scores or notes','textarea']],
activities:[['type','Activity type','select',['Extracurricular','Volunteer','Work experience','Research','Personal project','Other']],['name','Activity or organization'],['role','Your role'],['grade','Grades or dates'],['hours','Hours per week','number'],['weeks','Weeks per year','number'],['description','What you did and what came of it','textarea']],
awards:[['name','Award or honor name'],['type','Award category'],['level','Recognition level','select',['School','Local','Regional','State','National','International']],['year','Year received','number'],['grade','Grade level'],['description','Why it matters','textarea']],
references:[['name','Name'],['relationship','Relationship','select',['Teacher','Counselor','Coach','Employer','Other']],['subject','Subject or role'],['email','Email','email'],['status','Request status','select',['Not asked','Asked','Agreed']]]
};
/* The repeatable record list shares its format across modes and preserves multiple entries. */
// The same field renderer serves both modes; progressive entry initially hides optional fields.
let optionalEditMode=false;
/* Entry-point context changes only the guidance and return action of the shared My Profile editor. */
let assessmentProfileContext=false;
/* Remember the student's initial build choice for this demo session. */
let profileBuildChoiceMade=false;
 /* A student who has already provided profile information should never repeat the method selection. */
function profileHasStarted(){return profileBuildChoiceMade||reviewed.size>0||gpaUnavailable||sections.some(sec=>sec.id!=='basic'&&hasData(sec.id));}

/* Full profile shows the three preference groups; feature entry shows only relevant groups. */
/* All data-entry screens use this one editor. Only navigation scope and save destination differ. */
/* The two optional starting paths share the exact same profile components and data. */
/* The first-time choice page does not render the profile editor until the student selects a method. */
/* Comprehensive access exposes every section; progressive access shows only unreviewed relevant sections. */
function openFull(forAssessment=false,sectionId,fromBuildProfile=false){assessmentProfileContext=forAssessment===true;optionalEditMode=false;mode='comprehensive';feature=null;scope=sections.map(s=>s.id);const direct=scope.includes(sectionId);current=direct?sectionId:(scope.find(id=>!reviewed.has(id))||scope[0]);if(direct){profileBuildChoiceMade=true;profShown=null;editor();}else if(profileHasStarted())renderProfileOverview();else renderProfileStart();window.scrollTo(0,0);}
function openFeature(id,forceEdit=false){
 feature=selectedFeature(id);if(!feature)return;activeModule=moduleForTool(id)?.id||null;optionalEditMode=false;const hasSavedOutcome=Boolean(portfolioResults[id]);
 if(missingPrerequisite(id)){mode='feature';nav();crumb(toolName(id),activeModule);$('workspace').innerHTML=pageHead('Start with your college list',toolName(id)+' works from the colleges on your list, so build that first.')+'<button class="btn primary" data-feature="college">Build my college list</button>';window.scrollTo(0,0);return;}
 if(id==='buildprofile'){syncProfileMilestone();if(journeyState[id]!=='complete')journeyState[id]='started';/* Build Profile always starts at Basic Info; first-time method selection remains intact. */openFull(false,undefined,true);return;}if(id==='assessment'){if(journeyState[id]!=='complete')journeyState[id]='started';if(assessmentCanGenerate()){renderAssessment(true);return;}openAssessmentEditor();return;}if(hasSavedOutcome&&!forceEdit){featureReady();return;}if(journeyMilestones.some(m=>m.id===id)&&journeyState[id]!=='complete')journeyState[id]='started';const needed=feature.sections.filter(x=>readinessMissing(x,id).length);if(!needed.length){featureReady();return;}scope=needed;current=scope[0];startPreflight(id);
}
/* The destination screen demonstrates that a progressive save leads back to the original feature. */
// Profile Assessment uses the existing shared profile and a transparent fictional preview.
// Determine the available evidence independently of the full-profile completion percentage.
function assessmentEvidence(){
 const filled=k=>String(data[k]??'').trim(); // Interpret blank values as unavailable, not as negative credentials.
 const tests=records.tests.filter(r=>completeRecord('tests',r)&&r.status!=='Planned'); // Only actual or predicted results support a testing evaluation.
 const activities=records.activities.filter(r=>completeRecord('activities',r)); // Retain only meaningful activity entries.
 const awards=records.awards.filter(r=>completeRecord('awards',r)); // Retain optional awards as supporting evidence.
 const academic=Boolean(filled('unweighted_gpa')||filled('weighted_gpa')||filled('course_history')||filled('class_ranking')); // Coursework or class standing may suffice without a GPA.
 const career=Boolean(filled('interested')||filled('career_clusters')); // Career interests are useful but not an admission prerequisite.
 return {academic,tests,activities,awards,career,any:academic||tests.length>0||activities.length>0||awards.length>0||career}; // A preliminary assessment can use any meaningful evidence.
}
// Keep the existing assessment engine's scores distinct from the illustrative browser prototype.
let assessmentSampleFingerprint=''; // Preserves the reference report only for its matching example profile.
const assessmentDimensionLabels=['Academics','Testing','Activities','My Story & Positioning','Career']; // Existing five scored sections, followed by strengths, development and strategy.
function assessmentSnapshot(){
 const v=assessmentEvidence(),sample=Boolean(assessmentSampleFingerprint&&profileFingerprint('assessment')===assessmentSampleFingerprint); // Never reuse the sample rating after the underlying evidence changes.
 const text=k=>String(data[k]??'').trim(); // Normalize optional input values for display.
 const gpa=text('unweighted_gpa')?text('unweighted_gpa')+(text('gpa_scale')?' / '+text('gpa_scale'):''):'Not provided'; // Preserve the original grading scale.
 const sat=v.tests.find(r=>r.type==='SAT'),ap=v.tests.filter(r=>r.type==='AP'); // Extract facts from the profile rather than a new scoring formula.
 const testSummary=v.tests.slice(0,3).map(r=>[r.type,r.subject,r.score+(r.scale?' / '+r.scale:'')].filter(Boolean).join(' · ')).join('; '); // Limit overview text; the full profile retains every record.
 const activitySummary=v.activities.slice(0,3).map(r=>r.name+(r.role?' — '+r.role:'')).join('; '); // Surface selected evidence without reproducing the entire résumé.
 const awardSummary=v.awards.slice(0,2).map(r=>r.name).join('; '); // Awards remain supporting evidence, not a separate mandatory score.
 const coverage=[v.academic,v.tests.length>0,v.activities.length>0,v.activities.length>0||v.awards.length>0,v.career]; // Narrative may draw from experiences and recognition.
 const descriptions=sample?['Strong grades, class standing and advanced coursework.','A strong SAT result is already in hand.','Initiative, service and creative leadership are emerging.','Teaching, service and creative leadership form a promising theme.','Business interests are clear; applied experience can grow.']:[v.academic?'Academic records are available for review.':'Academic information not yet provided.',v.tests.length?'Recorded results are available for review.':'No test results provided; assessment is still available.',v.activities.length?'Activities provide evidence of interests and involvement.':'Activity evidence not yet provided.',coverage[3]?'Experiences and achievements can help reveal your personal story.':'More background may help reveal your story.',v.career?'Career interests are available for review.':'Career interests not yet provided.']; // Use descriptive evidence without inventing unseen AI findings.
 const details=['GPA on file: '+gpa+(text('weighted_gpa')?' · Weighted GPA '+text('weighted_gpa'):'')+(text('class_ranking')?' · Rank '+text('class_ranking')+(text('class_size')?' / '+text('class_size'):''):'')+(text('course_history')?' · '+text('course_history'):''),testSummary||'No available test scores recorded.',(activitySummary||'No activity records yet.')+(awardSummary?' · Recognition: '+awardSummary:''),sample?'Cross-cultural teaching, dance and entrepreneurial learning connect service with creative leadership.':'Reflect on what your experiences reveal about your interests, values and contribution.',text('interested')||text('career_clusters')||'Career interests are optional and may be added anytime.']; // The report includes short, expandable supporting evidence.
 const dimensions=assessmentDimensionLabels.map((label,i)=>({label,score:sample?[9,9.5,7.5,7.5,7][i]:null,available:coverage[i],headline:descriptions[i],evidence:details[i]})); // Exact reference-demo scores from the supplied assessment; no synthetic scoring of new student inputs.
 const strengths=sample?[['Strong academic preparation','3.9 GPA with demanding coursework and strong class standing.'],['Strong testing foundation','1520 SAT with ten AP results.'],['Leadership and service','Dance club leadership and cross-cultural teaching stand out.']]:[[v.academic?'Academic evidence':v.career?'Career direction recorded':'Profile evidence available',v.academic?'Your academic records provide a starting point.':v.career?'Your interests are recorded for exploration.':'Your existing information supports a preliminary review.'],...(v.tests.length?[['Testing evidence','Recorded results provide context for planning.']]:[]),...(v.activities.length?[['Activities and experience','Your recorded experiences can help demonstrate contribution and initiative.']]:[]),...(v.awards.length?[['Recognition','Recorded awards provide additional context.']]:[])].slice(0,3); // A compact list highlights at most three important strengths.
 const priorities=sample?[['Make impact measurable','Track club participation, service outcomes and fundraising.'],['Deepen one initiative','Prioritize sustained leadership over more short-term programs.'],['Build applied career evidence','Try a hands-on business, service or entrepreneurial project.']]:[...(!v.academic?[['Add academic context','Include courses, GPA or class standing when available.']]:[['Review academic direction','Choose courses that support your learning goals.']]),...(!v.activities.length?[['Add meaningful experiences','Record clubs, projects, service, jobs or other activities.']]:[['Show sustained impact','Document contributions, role and measurable outcomes.']]),...(!v.career?[['Explore career interests','Identify subjects and fields you would like to explore.']]:[['Connect interests with action','Explore projects that relate to your possible majors.']])].slice(0,3); // Missing data suggests optional enrichment rather than a deficiency or penalty.
 const strategy=sample?'Use junior year to turn academic strength into distinction: deepen sustained leadership, record measurable impact and protect senior-year academic rigor.':Number(data.current_school_year)>=11?'Use the evidence you already have to investigate well-fit majors and build or refine a balanced college list. Add details when available and reassess.':'Explore interests, choose purposeful courses and activities, and revisit your assessment as your profile grows.'; // Strategy is grade-aware without claiming an admissions prediction.
 return {detail:assessmentDetailSnapshot(v,sample,strengths,priorities,strategy),name:[data.first_name,data.last_name].filter(Boolean).join(' ')||'Student',grade:data.current_school_year||'—',overall:sample?4.1:null,stage:sample?'Building stage':coverage.filter(Boolean).length<5?'Preliminary assessment':'Profile review',sample,coverage:coverage.filter(Boolean).length,dimensions,strengths,priorities,strategy,metrics:[['GPA',gpa],['SAT',sat?sat.score:'Not provided'],['Class rank',text('class_ranking')?(text('class_ranking')+(text('class_size')?' / '+text('class_size'):'')):'Not provided'],['AP results',ap.length?String(ap.length):'Not provided']]}; // The complete structured snapshot can be saved in My Portfolio.
}
// Serialize all six sections and the overall rating for the existing download / copy feature.
function assessmentPreviewRows(snapshot=assessmentSnapshot()){
 const d=snapshot.detail,joinList=items=>items.map(([label,body])=>label+': '+body).join(' '); // Export the full stored assessment, not only the overview.
 const extra=[joinList(d.academic)+(d.coursework?' Coursework: '+d.coursework: '')+' '+d.academicTakeaway,'Tests: '+d.tests.map(t=>[t.type,t.subject,t.score,t.status].filter(Boolean).join(' ')).join('; ')+' '+joinList(d.satSections)+' '+d.benchmark.map(([name,pct])=>name+' '+pct+'%').join('; ')+' '+d.testingTakeaway,d.activities.map(a=>[a.name,d.tierById[a.id],a.role,a.description].filter(Boolean).join(' — ')).join('; ')+' Awards: '+d.awards.map(a=>a.name).join('; '),d.narrative+' '+d.narrativeMetrics.map(([name,pct])=>name+' '+pct+'%').join('; ')+' '+d.narrativeTakeaway,joinList(d.careerRows)+' '+d.careerTakeaway]; // Capture detailed evidence for all scored dimensions.
 return [['Overall assessment',snapshot.overall!==null?snapshot.overall.toFixed(1)+' / 5 · '+snapshot.stage+' (reference demo rating)':'Preliminary profile review · AI rating not calculated in this prototype'],...[0,1,2,4].map(i=>{const x=snapshot.dimensions[i];return [x.label,(x.score!==null?x.score.toFixed(1)+' / 10 · ':'')+x.headline+' '+extra[i]];}),['Strengths',joinList(d.fullStrengths)],['Areas to strengthen',joinList(d.fullPriorities)],['Strategy',snapshot.strategy+' '+d.collegeRange+' '+joinList(d.actionPlan)+' '+d.bottomLine],['My Story & Positioning',(d.positioningStatement||'Positioning statement not ready yet.')+' '+extra[3]]]; // One assessment still has the same eight report sections and overall rating.
}
// Render one compact reusable report; saved results use the same snapshot rather than reading changed live data.

// The overview uses the compact, previously approved presentation.
/* The story follows the strategy so it summarizes the assessment instead of becoming another task. */
 // Preserve source evidence and reference analysis in the same immutable assessment snapshot.
function assessmentDetailSnapshot(v,sample,strengths,priorities,strategy){
 const value=k=>String(data[k]??'').trim(); // Use only recorded fields for personalized evidence.
 const academic=[['Unweighted GPA',value('unweighted_gpa')?value('unweighted_gpa')+(value('gpa_scale')?' / '+value('gpa_scale'):''):'Not provided'],['Weighted GPA',value('weighted_gpa')||'Not provided'],['Class standing',value('class_ranking')?value('class_ranking')+(value('class_size')?' / '+value('class_size'):''):'Not provided']]; // Retain the three academic metrics from the current product.
 const tests=records.tests.filter(r=>completeRecord('tests',r)).map(r=>({...r})); // Copy all available exams, including planned and predicted records.
 const activities=v.activities.map(r=>({...r})),awards=v.awards.map(r=>({...r})); // Freeze evidence rather than reading the live profile after saving.
 const fullStrengths=sample?[['Strong academic standing','A 3.9 unweighted GPA and rank 60 of 1,380 create a strong academic foundation.'],['Excellent standardized testing','The 1520 SAT provides a strong existing benchmark.'],['Founder-level leadership','Organizing a dance club demonstrates initiative, leadership and community engagement.'],['Cross-cultural teaching','Curriculum development and teaching provide distinctive experiences to reflect on.'],['Range across analytical and creative work','Economics, statistics, calculus, computer science, writing and art show varied academic interests.']]:[...strengths]; // Restore the five strengths displayed in the reference report.
 const fullPriorities=sample?[...priorities,['Plan senior-year rigor and recommendations','Maintain a challenging schedule and cultivate teacher relationships grounded in meaningful work.'],['Prepare your personal story thoughtfully','Connect teaching, service, creative leadership and business interests through authentic examples.']]:[...priorities,...(!v.tests.length?[['Add testing context if available','Record tests or plans when appropriate; missing results are not a penalty.']]:[]),...(!v.awards.length?[['Record recognition if available','Include relevant honors or certifications if you have them.']]:[])]; // Missing evidence suggests enrichment, never an invented weakness.
 const benchmark=sample?[['Quantitative preparation',93],['Reading and writing preparation',89],['Overall test readiness',91]]:[]; // Reference-report metrics only; these are not recalculated by the prototype.
 const narrativeMetrics=sample?[['Leadership ownership',82],['Community contribution',80],['Cross-cultural perspective',86],['Documented long-term impact',64]]:[]; // Use the percentages shown in the supplied current report.
 const actionPlan=sample?[['Expand the dance club’s measurable impact','Set goals for participation, performances, partnerships and fundraising; keep a record of results.'],['Choose one applied business or service project','Use your interests to lead a sustained initiative with a defined outcome.'],['Collect meaningful personal stories','Record specific experiences from teaching, dance, service and entrepreneurship.'],['Protect senior-year academic momentum','Maintain meaningful course rigor while preparing applications and relationships with recommenders.']]:[...fullPriorities.slice(0,3)]; // Preserve the forward strategy rather than turning the report into a college list.
 const careerRows=[['Primary interests',value('interested')||'Not provided'],['Career clusters',value('career_clusters')||'Not provided'],['Relevant coursework',value('course_history')||'Not provided'],['Applied learning',activities.length?activities.map(r=>r.name).join('; '):'Not provided']]; // Reflect current student data, not inferred preferences.
 /* Only a grounded draft is shown; an incomplete profile can still show the assessment without a positioning claim. */
 const positioningStatement=sample?'I connect creative leadership, cross-cultural teaching and entrepreneurial learning through service and community impact.':(value('interested')||value('career_clusters')||activities.length)?[value('interested')||value('career_clusters')?'I am exploring '+(value('interested')||value('career_clusters'))+'.':'',activities.length?'My experiences include '+activities.slice(0,2).map(r=>r.name+(r.role?' ('+r.role+')':'')).join(' and ')+'.':''].filter(Boolean).join(' '):'';
 const tierById=sample?{'demo-dance':'Tier 1','demo-teaching':'Tier 2','demo-social':'Tier 3','demo-business':'Tier 3','demo-finance':'Tier 3'}:{}; // Only the supplied reference example has activity-tier evaluations.
 return {academic,coursework:value('course_history'),tests,activities,awards,fullStrengths,fullPriorities,benchmark,narrativeMetrics,actionPlan,careerRows,tierById,positioningStatement,satSections:sample?[['SAT math','770'],['Reading & writing','750']]:[],academicTakeaway:sample?'Transcript indicators are a clear asset. Senior-year rigor and continued grade consistency are the next priorities.':'Review academic preparation in the context of the school’s course offerings and the information available.',testingTakeaway:sample?'The current SAT is already strong; consider additional testing only if it supports your goals and does not displace more valuable preparation.':'Review test results and plans in context when available. A missing test score is not a weakness.',narrative:sample?'Teaching, dance, service and entrepreneurial learning can form an authentic story of connection and community impact.':'Your personal story should emerge from your own experiences. More evidence may help identify a meaningful theme.',narrativeTakeaway:sample?'Choose concrete examples of your contribution rather than listing summer programs. The student’s own sustained leadership is especially meaningful.':'Reflect on specific examples of your contribution, growth, values and interests.',careerTakeaway:sample?'Business and finance exposure is credible. The next step is to translate interest into sustained, measurable real-world action.':'Use your recorded interests and experiences to explore possible majors and practical experiences.',collegeRange:sample?'Explore a balanced list of selective, target and likely options. Highly selective institutions remain reaches; use College List Builder for school-specific fit, competitiveness and affordability.':'A profile assessment alone does not establish college-specific competitiveness. Use College List Builder to explore suitable options when ready.',bottomLine:sample?'Build on academic strength through deeper ownership, clearer impact and an authentic story connecting service, creativity and leadership.':strategy}; // Keep every detailed section together with the overview’s original report.
}
// Render the five dimension evaluations plus strengths, areas to strengthen, and strategy.
// Two native radio controls share one result and also work in the HTML’s script-free preview.

// An optional profile editor can return to the assessment after any one section is saved.
/* The review screen is always the first entry; the existing shared profile remains the only data source. */
function assessmentCanGenerate(){return Boolean(String(data.current_school_year||'').trim()&&assessmentEvidence().any);}
/* Two steps describe the assessment interaction without adding a journey milestone. */
/* Only the contextual guidance and optional jump to assessment differ from ordinary My Profile. */
/* Assessment and My Profile share the full six-section editor, progress, records and résumé import. */
function openAssessmentEditor(id){if(section(id))openFull(true,id);else{assessmentProfileContext=false;scope=[...selectedFeature('assessment').sections];current=scope[0];startPreflight('assessment',assessmentCanGenerate());}}
/* Assessment readiness intentionally does not require every comprehensive-profile field or section. */
function generateAssessment(){if(!assessmentCanGenerate()){if(mode!=='progressive'||feature?.id!=='assessment')openAssessmentEditor();profAssessmentError();return false;}if(mode==='comprehensive'&&assessmentProfileContext&&validate())reviewed.add(current);assessmentProfileContext=false;feature=selectedFeature('assessment');renderAssessment(true);window.scrollTo(0,0);return true;}
function featureReady(){
 if(feature.id==='assessment'){renderAssessment();return;}
 const id=feature.id,saved=portfolioResults[id];if(missingPrerequisite(id)){openFeature(id,true);return;}if(feature.sections.some(x=>readinessMissing(x,id).length)){startPreflight(id);return;}
 mode='feature';nav();crumb(toolName(id),moduleForTool(id)?.id);
 $('workspace').innerHTML=pageHead(toolName(id),toolMeta(id).description)+'<p>Your profile has what this step needs.</p><div class="prof-actions"><button class="btn primary" data-action="complete-demo">'+(saved?'Preview an updated example':'Preview an example result')+'</button><button class="btn secondary" data-action="relevant">Review the details used</button>'+(saved?'<button class="btn quiet" data-result="'+id+'">View saved result</button>':'')+'</div><p class="tool-note">Prototype with example results. No live AI output is generated.</p>';
}
/* Avoid silently labeling blank sections complete; explicit "no records" counts as reviewed. */
function validate(){return stepMissing().length===0;}
function message(msg){$('toast').textContent=msg;$('toast').classList.remove('hide');clearTimeout(message.timer);message.timer=setTimeout(()=>$('toast').classList.add('hide'),2500);}
/* Save controls update review state and then navigate within the chosen entry path. */
function advance(mark){if(mode==='progressive'){profSavePreflight();return;}if(mark){if(!profCheck())return;profCloseRecord();if(hasData(current))reviewed.add(current);}const i=scope.indexOf(current);if(i<scope.length-1){current=scope[i+1];editor();if(mark)message('Saved to your profile.');}else{openFull();message(mark?'Profile saved.':'You can finish this later.');}}
/* Save the shared profile and explicitly enter the independent assessment feature. */
function saveProfileAndAssess(){ // Do not use this route to interrupt other progressive feature flows.
 if(mode!=='comprehensive')return;
 if(!profCheck())return;profCloseRecord();if(hasData(current))reviewed.add(current); // Explain problems beside the field before leaving.
 syncProfileMilestone();
 if(generateAssessment())message('Saved to your profile.'); // The readiness check allows partial information and explains what is still needed.
}
/* Refresh the visible marker and accessibility state without rebuilding the form. */
function refreshRequired(control,required){if(!control)return;control.setAttribute('aria-required',String(required));const label=document.querySelector('label[for="'+control.id+'"]');const marker=label?.querySelector('.req,.opt');if(marker){marker.className=required?'req':'opt';marker.textContent=required?'*':'(Optional)';if(required)marker.setAttribute('aria-label','required');else marker.removeAttribute('aria-label');}}
/* All editable form controls update a single in-memory model, never a duplicate feature profile. */
function update(ev){const t=ev.target;
 // Changing a detailed section never regenerates the assessment or navigates away.
 if(t.hasAttribute('data-assessment-section')){if(ev.type==='change'){const report=t.closest('.assessment-detailed-report');if(report&&report.getBoundingClientRect().top<0)report.scrollIntoView({block:'start',behavior:'auto'});}return;} // When the menu is pinned mid-scroll, return only to the top of this report so controls stay available.
if(t.hasAttribute('data-task-date')&&ev.type==='change'){const id=t.dataset.taskDate;if(t.value)taskDates[id]={date:t.value,sample:false};else delete taskDates[id];if(mode!=='tasks')dashboard();return;}if(t.hasAttribute('data-dashboard-grade')&&ev.type==='change'){railLastActive=undefined;startFirst(t.value);return;}if(t.hasAttribute('data-gpa-none')&&ev.type==='change'){if(t.checked&&(normalized(data.unweighted_gpa)||normalized(data.weighted_gpa))){t.checked=false;message('Remove the entered GPA before marking it unavailable.');return;}gpaUnavailable=t.checked;reviewed.delete(profSectionOf(t));editor();return;}if(t.hasAttribute('data-resume-file')&&ev.type==='change'){resumePick(t.files?.[0]);return;}if(t.hasAttribute('data-import')&&ev.type==='change'){const c=resumeCandidates.find(x=>x.id===t.dataset.import);if(c)c.checked=t.type==='radio'?t.value==='use':t.checked;renderResume();return;}if(t.hasAttribute('data-field')){if(['comprehensive','progressive'].includes(mode))profileBuildChoiceMade=true;data[t.dataset.field]=t.value;if(['first_name','middle_name','last_name'].includes(t.dataset.field))data.name=[data.first_name,data.middle_name,data.last_name].filter(Boolean).join(' ');reviewed.delete(profSectionOf(t));if(['unweighted_gpa','weighted_gpa'].includes(t.dataset.field)){if(normalized(t.value)&&gpaUnavailable){gpaUnavailable=false;const cb=document.querySelector('[data-gpa-none]');if(cb)cb.checked=false;}refreshRequired(document.getElementById('f-unweighted_gpa'),isRequired('unweighted_gpa'));refreshRequired(document.getElementById('f-gpa_scale'),isRequired('gpa_scale'));}}if(t.hasAttribute('data-record-field')){const box=t.closest('[data-record-id]');const rec=records[box.dataset.recordKind].find(x=>x.id===box.dataset.recordId);rec[t.dataset.recordField]=t.value;reviewed.delete(profSectionOf(t));if(box.dataset.recordKind==='tests'&&t.dataset.recordField==='status'&&ev.type==='change'){editor();return;}}if(t.hasAttribute('data-none')&&ev.type==='change'){if(t.checked&&records[t.dataset.none].length){t.checked=false;message('Remove existing records before marking this section as not applicable.');return;}noRecords[t.dataset.none]=t.checked;reviewed.delete(profSectionOf(t));}}
document.addEventListener('input',update);
document.addEventListener('change',update);
/* One event handler dispatches the preview's accessible button interactions. */
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.journeyPhase){openModule(b.dataset.journeyPhase);return;}if(b.dataset.onboardGrade){onboardingGrade=b.dataset.onboardGrade;onboarding();return;}if(b.dataset.nav){closeAccountMenu();if(b.dataset.nav==='dashboard')dashboard();else if(b.dataset.nav==='profile')openFull();else if(b.dataset.nav==='portfolio')openPortfolio();else if(b.dataset.nav==='tasks')openTasks();else openFeature(b.dataset.nav);return;}if(b.dataset.resultDownload){downloadResult(b.dataset.resultDownload);return;}if(b.dataset.resultCopy){copyResult(b.dataset.resultCopy);return;}if(b.dataset.result){openResult(b.dataset.result);return;}if(b.dataset.resultEdit){openFeature(b.dataset.resultEdit,true);return;}if(b.dataset.assessmentEdit){openAssessmentEditor(b.dataset.assessmentEdit);return;}if(b.dataset.feature){openFeature(b.dataset.feature);return;}if(b.dataset.section){current=b.dataset.section;editor();return;}if(b.dataset.add){const k=b.dataset.add;noRecords[k]=false;profCloseRecord();profRemoved=null;profEditId='rec-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);records[k].push({id:profEditId});reviewed.delete(profSectionOf(b));profFocus='.prof-record-form input,.prof-record-form select';editor();return;}if(b.dataset.remove){const k=b.dataset.kind;profCloseRecord();const index=records[k].findIndex(r=>r.id===b.dataset.remove);profRemoved={kind:k,index,rec:records[k][index]};records[k].splice(index,1);reviewed.delete(profSectionOf(b));profFocus='#prof-undo';editor();return;}switch(b.dataset.action){case'toggle-full-journey':showFullJourney=!showFullJourney;if(!showFullJourney)selectedJourneyPhase=null;dashboard();break;case'toggle-menu':{const menu=$('account-dropdown');if(menu)menu.open=!menu.open;break;}case'onboarding':onboardingGrade='';onboarding();break;case'onboard-continue':if(onboardingGrade)startFirst(onboardingGrade);break;case'school-demo':startFirst('9',true);break;case'returning-preview':returningPreview();break;case'profile-start-resume':openResume();break;case'profile-start-manual':profileBuildChoiceMade=true;mode='comprehensive';editor();window.scrollTo(0,0);break;case'resume':if(mode==='comprehensive')profileBuildChoiceMade=true;openResume();break;case'resume-sample':sampleResume();break;case'resume-save':saveResume();break;case'resume-cancel':closeResume();break;case'dashboard':dashboard();break;case'portfolio':openPortfolio();break;case'tasks':openTasks();break;case'full':openFull();break;case'assessment-now':if(generateAssessment())message('Profile information saved.');break;case'save-assessment':saveProfileAndAssess();break;case'next':advance(true);break;case'skip':advance(false);break;case'previous':current=scope[Math.max(0,scope.indexOf(current)-1)];editor();break;case'later':dashboard();message('Draft changes kept for this session.');break;case'complete-demo':if(feature&&(feature.id==='assessment'?assessmentEvidence().any:feature.sections.every(x=>!readinessMissing(x,feature.id).length))){const id=feature.id;saveDemoResult(id);openResult(id);message('Demo result saved to My Portfolio.');}break;case'required':openFeature(feature.id,true);break;case'relevant':if(!feature){openFull();break;}if(feature.id==='assessment'){openAssessmentEditor();break;}scope=[...feature.sections];current=scope[0];startPreflight(feature.id,true);break;}});

/* A résumé-import session remembers where the student entered from. */
let resumeOrigin=null,resumeCandidates=[],resumeFilename='';
const normalized=v=>String(v??'').trim().toLowerCase();
function openResume(){resumeError='';resumeOrigin={mode,feature,scope:[...scope],current,assessmentProfileContext,view:profView,edit:mode==='progressive'&&pre.edit};window.scrollTo(0,0);mode='resume';resumeCandidates=[];resumeFilename='';resumeText='';resumeStage='pick';resumeJob++;renderResume();}
/* Return to where the student came from. A tool picks up again; everything else lands on the profile overview. */
function closeResume(imported=false){const prior=resumeOrigin||{mode:'dashboard'};resumeOrigin=null;feature=prior.feature||null;scope=prior.scope||[];current=prior.current||'basic';assessmentProfileContext=prior.assessmentProfileContext===true;
 if(prior.mode==='progressive'){if(imported)profNotice=null;startPreflight(feature.id,prior.edit);}
 else if(imported)openFull();
 else if(prior.mode==='profile-start'||(prior.mode==='comprehensive'&&prior.view!=='section'))openFull();
 else if(prior.mode==='comprehensive'){mode='comprehensive';editor();}
 else if(prior.mode==='feature'&&feature)featureReady();
 else if(prior.mode==='module'&&activeModule)openModule(activeModule);
 else dashboard();}

/* A module registry keeps navigation and the existing feature workflow independent. */
const modularCatalog={
 discover:{description:'Explore your career interests and turn them into a plan for high school courses, activities and exams.',tools:['career','career-clusters','career-fit','career-explore','roadmap','activities','testplan']},
 explore:{description:'Build your profile, understand your strengths and story, explore majors and create a balanced college list.',tools:['buildprofile','assessment','major','college','chances']},
 apply:{description:'Prepare a thoughtful application strategy and complete your application materials.',tools:['applications','eaed','recommendation','essay']},
 fund:{description:'Find scholarships and track your FAFSA/TASFA status.',tools:['scholarships','aid-tracking']}
};
/* Extra production capabilities are accessible tools, not additional journey milestones. */
/* The three independent planning tools share one navigation entry. */
const highSchoolToolIds=['roadmap','activities','testplan'];
function stateOf(id){if(id==='career-clusters')return journeyState.career;if(id!=='highschool')return journeyState[id];const st=['roadmap','testplan'].map(x=>journeyState[x]);return st.every(x=>x==='complete')?'complete':st.some(x=>x==='complete'||x==='started')?'started':undefined;}
const MODSTEPS={discover:['career','career-clusters','highschool','activities'],explore:['buildprofile','assessment','major','college','chances'],apply:['applications','eaed','essay','recommendation'],fund:['scholarships','aid-tracking']};const CCM={id:'career-clusters',label:'Best-Fit Career Clusters',short:'Best-Fit Career Clusters',detail:'See your best-fit clusters and explore every career.',start:6};function MS(id){return id==='highschool'?HSM:id==='career-clusters'?CCM:journeyMilestones.find(m=>m.id===id);}const HSM={id:'highschool',label:'Northstar Roadmap',short:'Northstar Roadmap',detail:'Plan your courses and tests.',start:8};
const extraTools={
 'highschool':{name:'Northstar Roadmap',description:'Plan your courses, activities and future tests in one place.',action:'Open High School Plan',icon:'roadmap'}, // Grouped entry; no new journey milestone.
 // Saved-result shortcuts use the student's existing career data, not a second portfolio.
 'career-clusters':{name:'Best-Fit Career Clusters',description:'Review the career directions you have saved.',action:'View saved clusters',icon:'career-result'},
 'career-fit':{name:'Career Fit Report',description:'Review how your strengths and interests connect to your career directions.',action:'View fit report',icon:'career-result'},
 'career-explore':{name:'Explore All Careers',description:'Browse the career clusters, compare occupations, skills and related majors.',action:'Explore careers',icon:'career-explore'}
};
/* Feature names remain consistent across the current site and new portal navigation. */
selectedFeature('roadmap').name='Course Planning';selectedFeature('roadmap').description='Build your Northstar Roadmap™ — a personalized four-year high school course and activity plan.';
journeyMilestones.find(m=>m.id==='roadmap').label='Course Planning';
journeyMilestones.find(m=>m.id==='roadmap').short='Course Planning';
resultTemplates.career.summary='Saved career clusters and career fit report';
const moduleForTool=id=>journeyPhases.find(p=>modularCatalog[p.id].tools.includes(id==='highschool'?'roadmap':id)); // Map the grouped landing page to the existing career module.
const toolMeta=id=>extraTools[id]||selectedFeature(id);
let activeModule=null;
let expandedModules=new Set();
/* The sidebar tracks the open accordion and the active subtool independently of the page. */
let railLastActive,railActiveTool=null;
/* Standard buttons use the original card, font, color and premium icon system. */

/* Module journeys explain the existing production workflow, without creating extra completion milestones. */
const moduleGuides={
 discover:{
  intro:'Explore your career interests and build a high school plan around them.',
  script:'Welcome to Career & High School Planning! Begin with the Career Discovery Compass to discover your interests, strengths and career directions. Explore all careers, review your fit report and save the clusters that interest you. Then turn your interests into a high school course plan with the Northstar Roadmap, explore meaningful activities and plan future tests and preparation. Work at your own pace and revisit any tool whenever your plans change. Your saved career clusters, high school plan, activity plan and test plan are all available in My Portfolio.',
  steps:[
   {id:'career',do:'Discover best-fit career directions.',result:'My Career Clusters & Career Fit Report',secondary:'career-explore'},
   {id:'roadmap',do:'Build your four-year course and activity roadmap.',result:'My High School Plan'},
   {id:'activities',do:'Choose meaningful extracurricular experiences.',result:'My Activities Plan'},
   {id:'testplan',do:'Plan future exams and preparation goals.',result:'My Test Plan'}
  ]
 },
 explore:{
  intro:'Build your profile, assess your strengths and personal story, explore best-fit majors, build a balanced college list, and strengthen your preparation for the colleges on it.',
  script:'Welcome to College Planning! Start by building your profile from a résumé or adding the information you have. You do not need to fill every section to get useful guidance. Next, review your Profile Assessment, including your strengths, areas to improve and My Story & Positioning. Then discover majors that match your interests. Use your profile and preferences to build a balanced list of colleges. For each college, explore your fit and the actions you can take to improve your preparation. Your saved results stay together in My Portfolio.',
  steps:[
   {id:'buildprofile',do:'Build or review the information you have. A complete profile is not required.',result:'My Profile'},
   {id:'assessment',do:'Review your strengths, areas to improve, strategy and My Story & Positioning.',result:'My Profile Assessment'},
   {id:'major',do:'Explore majors aligned with your interests, strengths and career goals.',result:'My Majors'},
   {id:'college',do:'Compare colleges and save a balanced list of likely, target and reach schools.',result:'My College List'},
   {id:'chances',do:'Open a college on your saved list and identify practical ways to strengthen your profile.',result:'My Admission Improvement Plan'}
  ]
 },
 apply:{
  intro:'Organize your colleges and deadlines first, then decide when to apply, gather recommendation materials, and develop your essays. Work on letters and essays in parallel to meet your deadlines.',
  script:'Welcome to College Application! Start with Application Management to organize your saved colleges, status and deadlines. Then compare application rounds such as Early Action, Early Decision and Regular Decision. Confirm each college’s requirements and deadlines. Next, use the Recommendation Letter Assistant to organize examples of your accomplishments for your recommenders. Work on your essays at the same time with the AI Essay Tutor or your counselor. Keep your strategy, recommendation materials and essay work organized in My Portfolio.',
  steps:[
   {id:'applications',do:'Organize your saved colleges, application rounds, dates and status.',result:'My Applications'},
   {id:'eaed',do:'Review the colleges on your list and compare their application rounds and deadlines.',result:'My Application Strategy'},
   {id:'recommendation',do:'Prepare your accomplishments and materials for the teachers or counselors you choose.',result:'My Recommendation Materials'},
   {id:'essay',do:'Brainstorm, draft and revise essays in your own voice with feedback.',result:'My Essays'}
  ]
 },
 fund:{
  intro:'Find scholarships that fit you and track your FAFSA/TASFA status.',
  script:'Welcome to Scholarship & Financial Aid! Start with Scholarship Finder to find and save opportunities that fit you. Use FAFSA/TASFA Tracking to record your application status and target date, or your school opt-out process when applicable. You can work on either step whenever it is relevant and review your saved results in My Portfolio.',
  steps:[{id:'scholarships',do:'Find scholarships that fit you.',result:'My Scholarship Shortlist'},{id:'aid-tracking',do:'Track your FAFSA/TASFA status.',result:'My FAFSA/TASFA Status'}]
 }

};
/* A concise message and optional avatar introduction explain the module. */
/* Use the same milestones, icons, arrows and state labels as the dashboard journey. */
/* Plain-language one-line summaries are used only inside module workflows. */
/* Open a module without forcing the user to enter its first feature. */
/* Central routing keeps feature activation and profile readiness in the original shared flow. */
function toolOpen(id){if(id==='positioning'){openFeature('assessment');return;}railActiveTool=id;if(extraTools[id]){activeModule=moduleForTool(id)?.id||null;mode='feature';feature=null;nav();if(id==='highschool'){renderHighSchoolPlan();return;}if(id==='career-explore'){renderCareerExplore();return;}if(id==='career-clusters'){renderSavedCareerClusters();return;}if(id==='career-fit'){renderCareerFitReport();return;}renderExtraTool(id);return;}activeModule=moduleForTool(id)?.id||null;openFeature(id);}
/* The High School Plan hub opens the original tools individually and never duplicates profile data. */
/* Reusable tool page framing avoids a separate dashboard or duplicated feature menus. */
/* Preserve original feature flow and swap only the destination for supported tool previews. */
const originalFeatureReady=featureReady;
featureReady=function(){const id=feature?.id;if(!id)return;const missing=feature.sections.flatMap(s=>readinessMissing(s,id));if(missing.length||missingPrerequisite(id)||id==='assessment'){originalFeatureReady();return;}if(id==='career'){renderCompass();return;}if(id==='roadmap'){renderRoadmap();return;}if(id==='testplan'){renderTestPlan();return;}if(id==='applications'){renderApplications();return;}if(id==='college'||id==='chances'){renderColleges(id);return;}if(id==='activities'||id==='scholarships'){renderDiscovery(id);return;}if(id==='aid-tracking'){renderAidTracking();return;}originalFeatureReady();};
/* The 14 sample career categories and 24 illustrative items represent the production workflow, not its proprietary scoring. */
const careerCategories=['Agriculture','Advanced Manufacturing','Arts, Entertainment & Design','Construction','Digital Technology','Education','Energy & Natural Resources','Business & Finance','Healthcare & Human Services','Hospitality & Tourism','Management & Entrepreneurship','Marketing & Sales','Public Service & Safety','Transportation & Logistics'];
const careerDescriptions=['Explore food systems, sustainability and agricultural technology.','Discover design, production and technical operations.','Explore creative expression, visual media and design.','Learn how buildings and infrastructure are planned and built.','Explore software, data, computing and digital systems.','Explore teaching, learning and helping others grow.','Explore energy, the environment and natural resources.','Discover finance, accounting and economic decision-making.','Explore health, patient care and community wellbeing.','Explore travel, service and event experiences.','Explore leadership, business creation and organizations.','Explore communication, customers and market research.','Explore service, safety and public institutions.','Explore supply chains, logistics and transportation systems.'];
const questions=[
['Interests','I enjoy learning how things work.'],['Interests','I enjoy creating or designing original things.'],['Interests','I like exploring business ideas and how organizations operate.'],['Interests','I enjoy helping other people learn or solve problems.'],['Interests','I like investigating scientific, technical or environmental questions.'],['Interests','I enjoy communicating ideas to others.'],
['Strengths','I am comfortable organizing information and spotting patterns.'],['Strengths','I can explain complex ideas in a simple way.'],['Strengths','I enjoy working with tools, technology or materials.'],['Strengths','I find creative solutions when the first approach does not work.'],['Strengths','I can coordinate a group to complete a project.'],['Strengths','I listen carefully to understand other people’s needs.'],
['Character','I persist when learning something challenging.'],['Character','I prefer taking initiative on projects.'],['Character','I enjoy working as part of a team.'],['Character','I like tasks that require careful attention to detail.'],['Character','I am curious about unfamiliar ideas.'],['Character','I enjoy taking responsibility for shared goals.'],
['Values','Making a positive impact is important to me.'],['Values','I value opportunities to be creative.'],['Values','I value continued learning and personal growth.'],['Values','I value working with people from different backgrounds.'],['Values','I value independence and taking ownership of my work.'],['Values','I value practical experiences and seeing the results of my work.']];
const quizChoices=['Strongly disagree','Disagree','Neutral / not sure','Agree','Strongly agree'];
let quizState={view:'home',index:0,answers:[],chosen:[]},careerDetail={index:0,tab:0,search:''};
const sampleCareerMatches=[10,7,11];
const careerSaved=()=>String(data.career_clusters||'').split(';').map(s=>s.trim()).filter(Boolean);
/* Exploration and saved career directions are separate from the assessment itself. */
// Display the canonical saved career clusters without creating a duplicate result.
 // Both the sidebar and the portfolio open this same report; never invent results for a new student.
const careerTabs=['Snapshot','What it means','Careers','Day in the life','Skills','Majors','Fit check','Next steps'];
function saveCareerClusters(clusters,complete=false){data.career_clusters=clusters.join('; ');reviewed.delete('college');if(clusters.length){saveDemoResult('career');portfolioResults.career.summary=clusters.length+' saved '+(clusters.length===1?'career cluster':'career clusters');portfolioResults.career.rows=[['Career clusters',clusters.join('; ')],['Career fit report',complete?'Sample assessment result: review interests, strengths, character and values.':'Explored career directions; complete the Compass assessment for your personal fit report.']];if(!complete)journeyState.career='started';}else{delete portfolioResults.career;journeyState.career='started';}}
/* Roadmap wizard preserves input state when reopening Edit inputs and uses known shared profile values. */
const roadmapRows=['Academics','Activities','Experiences','Milestones'];
let planState={step:0,cluster:'',ambition:'',grade:'',math:'',gpa:'',notes:'',cells:null,editing:null};
function planInit(){if(!planState.grade){planState.grade=String(data.current_school_year||'9');planState.gpa=String(data.unweighted_gpa||'');planState.cluster=careerSaved()[0]||'';}}
function inputOptions(options,chosen){return options.map(x=>'<option value="'+e(x)+'" '+(chosen===x?'selected':'')+'>'+e(x)+'</option>').join('');}
function makePlan(blank){planState.cells=Array.from({length:4},(_,r)=>Array.from({length:4},(_,c)=>{const yr=c+9;if(yr<Number(planState.grade))return 'Add completed experience or course history';if(blank)return '';return [['Confirm graduation requirements; choose core and elective courses','Review course prerequisites and academic goals','Discuss rigorous coursework and college preparation','Confirm graduation and remaining coursework'],['Explore interests and join a club','Deepen involvement in one or two activities','Build leadership and meaningful impact','Reflect on contributions and document achievements'],['Explore careers and talk with professionals','Try a related project or job shadow','Explore an internship, research or service experience','Prepare for the transition beyond high school'],['Discuss your plan with a school counselor','Review progress and adjust goals','Build a college list and review application readiness','Complete applications and financial planning']][r][c];}));planState.step=4;planState.editing=null;renderPlanGrid();}


/* Test Planning stores future preparation intentions separately from shared completed test score records. */
let testPlan={rows:[],noTests:false};
const plannedTestOptions=['PSAT 8/9','PSAT 10','PSAT/NMSQT','PreACT',...testOptions,'PTE Academic','Other test'].filter((v,i,a)=>a.indexOf(v)===i);
/* The same UI supports adding, editing, removing, and saving future test plans. */
document.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.testplanRow!==undefined&&t.dataset.testplanField&&testPlan.rows[Number(t.dataset.testplanRow)])testPlan.rows[Number(t.dataset.testplanRow)][t.dataset.testplanField]=t.value;});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.testplanRow!==undefined&&t.dataset.testplanField&&testPlan.rows[Number(t.dataset.testplanRow)])testPlan.rows[Number(t.dataset.testplanRow)][t.dataset.testplanField]=t.value;if(t.hasAttribute('data-testplan-none')){testPlan.noTests=t.checked;renderTestPlan();}});
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-testplan-add')){testPlan.noTests=false;testPlan.rows.push({type:'',subject:'',date:'',target:'',status:'Planned',prep:''});renderTestPlan();return;}if(b.dataset.testplanRemove!==undefined){testPlan.rows.splice(Number(b.dataset.testplanRemove),1);renderTestPlan();return;}if(b.hasAttribute('data-testplan-save')){if(testPlan.rows.some(r=>!r.type)){message('Select an exam for each planned test.');return;}if(!testPlan.rows.length&&!testPlan.noTests)return;saveDemoResult('testplan');portfolioResults.testplan.summary=testPlan.rows.length?testPlan.rows.length+' planned '+(testPlan.rows.length===1?'exam':'exams'):'No exams currently planned';portfolioResults.testplan.rows=testPlan.rows.length?testPlan.rows.map(r=>[r.type+(r.subject?' · '+r.subject:''),[r.status,r.date?'Target date: '+r.date:'Date undecided',r.target?'Target: '+r.target:'',r.prep?'Preparation: '+r.prep:''].filter(Boolean).join(' · ')]):[['Testing plans','No exams planned at this time. Review as goals and requirements change.']];openResult('testplan');message('Test plan saved to My Portfolio.');}});

/* The application tracker reads from the saved college list; dates and statuses remain student-managed. */
let applicationTracker={};
function applicationRows(){const result=portfolioResults.college;return result?(result.rows||[]).filter(row=>row[0]&&row[0]!=='Planning note').map(row=>{const name=row[0];if(!applicationTracker[name])applicationTracker[name]={round:'Undecided',deadline:'',status:'Not started'};return{name,...applicationTracker[name]};}):[];}
/* Store student edits in the current preview, and synchronize the saved tracker in My Portfolio. */
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.appName&&t.dataset.appField&&applicationTracker[t.dataset.appName])applicationTracker[t.dataset.appName][t.dataset.appField]=t.value;});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-app-save]');if(!b)return;const rows=applicationRows();if(!rows.length)return;saveDemoResult('applications');portfolioResults.applications.summary=rows.length+' colleges in your application tracker';portfolioResults.applications.rows=rows.map(r=>[r.name,r.round+' · '+r.status+(r.deadline?' · Deadline: '+r.deadline:' · Deadline not set')]);renderApplications();message('Application tracker saved to My Portfolio.');});

/* The list and chance improvement are one capability; college details expose restored tabs. */
const sampleColleges=[{name:'Example State University',type:'Likely',focus:'Broad academic options'},{name:'Example Metropolitan University',type:'Target',focus:'Urban campus and career exploration'},{name:'Example Research University',type:'Reach',focus:'Research and advanced study'}];
let collegeUi={selected:null,tab:0,filter:'All',saved:[0,1,2],generated:false,major:'',location:'',count:'3'};
const collegeTabs=['Overview','Admissions','Outcomes','Am I a Good Fit?','How to Increase My Chances'];
function saveCollegeList(){if(!collegeUi.saved.length){message('Select at least one college to save.');return;}saveDemoResult('college');portfolioResults.college.summary=collegeUi.saved.length+' example colleges saved';portfolioResults.college.rows=collegeUi.saved.map(i=>[sampleColleges[i].name,sampleColleges[i].type+' · Illustrative, not actual admissions odds']);openResult('college');message('College list saved.');}
/* Activities and scholarships reuse discovery, detail and shortlist patterns rather than new journey milestones. */
const discoverySamples={activities:[{title:'Community entrepreneurship project',kind:'Local / self-directed',description:'Develop a project with a community partner and track measurable impact.'},{title:'Business exploration workshop',kind:'Summer program · Sample',description:'Explore business concepts, teamwork and problem-solving.'},{title:'Career interview or job shadow',kind:'Local experience · Sample',description:'Learn how a professional applies their skills in real situations.'}],scholarships:[{title:'Example University Merit Scholarship',kind:'University-sponsored · Sample',description:'Research academic eligibility, award value and deadlines on the sponsor’s official site.'},{title:'Example Community Service Scholarship',kind:'Community-sponsored · Sample',description:'Review service requirements and application materials.'},{title:'Example Need-Based Grant',kind:'Need-based · Sample',description:'Confirm financial need criteria and the institution’s application process.'}]};
let discoveryUi={activities:{generated:false,fields:{},selected:null,tab:0,saved:[]},scholarships:{generated:false,fields:{},selected:null,tab:0,saved:[]}};
/* Non-milestone tools preserve their existing product capabilities without inventing new journey steps. */
/* Portfolio saved results link directly to the relevant tools, not duplicate tool navigation. */
/* Reset all module and tool state when changing demo persona to prevent cross-profile leakage. */
const originalResetPortfolio=resetPortfolio;
resetPortfolio=function(){originalResetPortfolio();resetFundingPlans();activeModule=null;expandedModules.clear();railLastActive=undefined;railActiveTool=null;testPlan={rows:[],noTests:false};applicationTracker={};quizState={view:'home',index:0,answers:[],chosen:[]};careerDetail={index:0,tab:0,search:''};planState={step:0,cluster:'',ambition:'',grade:'',math:'',gpa:'',notes:'',cells:null,editing:null};collegeUi={selected:null,tab:0,filter:'All',saved:[0,1,2],generated:false,major:'',location:'',count:'3'};discoveryUi={activities:{generated:false,fields:{},selected:null,tab:0,saved:[]},scholarships:{generated:false,fields:{},selected:null,tab:0,saved:[]}};};
/* All new interactions are namespaced, so the original profile and assessment actions remain intact. */
document.addEventListener('input',ev=>{const t=ev.target;if(t.hasAttribute('data-career-search')){careerDetail.search=t.value;const grid=$('career-cluster-grid');if(grid)grid.innerHTML=careerClusterTiles(t.value.toLowerCase());}if(t.dataset.planField)planState[t.dataset.planField]=t.value;if(t.dataset.collegeField)collegeUi[t.dataset.collegeField]=t.value;if(t.dataset.discoveryField&&feature?.id in discoveryUi)discoveryUi[feature.id].fields[t.dataset.discoveryField]=t.value;});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.planField)planState[t.dataset.planField]=t.value;if(t.dataset.collegeField)collegeUi[t.dataset.collegeField]=t.value;if(t.dataset.discoveryField&&feature?.id in discoveryUi)discoveryUi[feature.id].fields[t.dataset.discoveryField]=t.value;});
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
if(d.module){closeAccountMenu();openModule(d.module);return;}
if(d.moduleToggle){const id=d.moduleToggle;if(expandedModules.has(id))expandedModules.delete(id);else expandedModules.add(id);nav();return;}
if(d.toolOpen){closeAccountMenu();toolOpen(d.toolOpen);return;}
if(d.cluster!==undefined){careerDetail.index=Number(d.cluster);careerDetail.tab=0;renderCareerDetail();return;}
if(d.careerTab!==undefined){careerDetail.tab=Number(d.careerTab);renderCareerDetail();return;}
if(d.quizAnswer!==undefined){quizState.answers[quizState.index]=Number(d.quizAnswer);renderQuiz();return;}
if(d.careerChoice!==undefined){const n=Number(d.careerChoice);quizState.chosen=quizState.chosen.includes(n)?quizState.chosen.filter(x=>x!==n):[...quizState.chosen,n];renderCareerResults();return;}
if(d.planCluster){planState.cluster=d.planCluster;renderRoadmap();return;}
if(d.planAmbition){planState.ambition=d.planAmbition;renderRoadmap();return;}
if(d.planCell){planState.editing=d.planCell.split(',').map(Number);renderPlanGrid();document.querySelector('[data-plan-cell-text]')?.focus();return;}
if(d.collegeFilter){collegeUi.filter=d.collegeFilter;renderColleges('college');return;}
if(d.collegeOpen!==undefined||d.collegeChance!==undefined){collegeUi.selected=Number(d.collegeOpen??d.collegeChance);collegeUi.tab=d.collegeChance!==undefined?4:0;renderColleges('college');return;}
if(d.collegeTab!==undefined){collegeUi.tab=Number(d.collegeTab);renderColleges('college');return;}
if(d.discoveryOpen!==undefined){const st=discoveryUi[feature.id];st.selected=Number(d.discoveryOpen);st.tab=0;renderDiscovery(feature.id);return;}
if(d.discoveryTab!==undefined){discoveryUi[feature.id].tab=Number(d.discoveryTab);renderDiscovery(feature.id);return;}
if(d.discoverySave!==undefined){const st=discoveryUi[feature.id],i=Number(d.discoverySave);st.saved=st.saved.includes(i)?st.saved.filter(x=>x!==i):[...st.saved,i];renderDiscovery(feature.id);return;}
switch(d.toolAction){
case 'quiz-start':if(quizState.answers.filter(x=>x!==undefined).length===24){quizState.answers=[];quizState.index=0;}quizState.view='quiz';renderCompass();break;
case 'quiz-back':quizState.index=Math.max(0,quizState.index-1);renderQuiz();break;
case 'quiz-next':if(quizState.answers[quizState.index]===undefined)break;if(quizState.index===23){quizState.view='results';quizState.chosen=[...sampleCareerMatches];renderCareerResults();}else{quizState.index++;renderQuiz();}break;
case 'quiz-pause':case 'quiz-home':quizState.view='home';renderCompass();break;
case 'save-career':saveCareerClusters(quizState.chosen.map(i=>careerCategories[i]),true);quizState.view='home';openResult('career');message('Career clusters saved to My Portfolio.');break;
case 'save-cluster':{const n=careerCategories[careerDetail.index],previous=careerSaved(),completedBefore=journeyState.career==='complete';saveCareerClusters(previous.includes(n)?previous.filter(x=>x!==n):[...previous,n],completedBefore);renderCareerDetail();break;}
case 'plan-cluster':planState.cluster=careerCategories[careerDetail.index];planState.step=0;toolOpen('roadmap');break;
case 'career-fit':renderCareerFitReport();break;
case 'plan-prev':planState.step=Math.max(0,planState.step-1);renderRoadmap();break;
case 'plan-next':planState.step=Math.min(3,planState.step+1);renderRoadmap();break;
case 'plan-draft':makePlan(false);break;
case 'plan-blank':makePlan(true);break;
case 'plan-edit-inputs':planState.step=2;renderRoadmap();break;
case 'plan-save-cell':{const [r,c]=planState.editing;planState.cells[r][c]=document.querySelector('[data-plan-cell-text]').value;planState.editing=null;renderPlanGrid();break;}
case 'plan-cancel-cell':planState.editing=null;renderPlanGrid();break;
case 'plan-save':saveDemoResult('roadmap');portfolioResults.roadmap.summary=planState.cluster+' · '+planState.ambition+' plan';portfolioResults.roadmap.rows=roadmapRows.flatMap((name,r)=>planState.cells[r].map((v,c)=>['Grade '+(c+9)+' · '+name,v||'Not yet planned']));openResult('roadmap');message('High school plan saved.');break;
case 'college-generate':collegeUi.editing=false;collegeUi.generated=true;collegeUi.selected=null;renderColleges('college');break;
case 'college-edit':collegeUi.generated=false;collegeUi.editing=true;collegeUi.selected=null;renderColleges('college');break;
case 'college-back':collegeUi.selected=null;renderColleges('college');break;
case 'college-toggle-save':{const i=collegeUi.selected;collegeUi.saved=collegeUi.saved.includes(i)?collegeUi.saved.filter(x=>x!==i):[...collegeUi.saved,i];renderColleges(feature.id);break;}
case 'college-save':saveCollegeList();break;
case 'save-chances':if(!portfolioResults.college){message('Save your college list first.');break;}saveDemoResult('chances');portfolioResults.chances.summary='Example improvement plan · '+sampleColleges[collegeUi.selected].name;portfolioResults.chances.rows=[['College',sampleColleges[collegeUi.selected].name],...resultTemplates.chances.rows];openResult('chances');message('Improvement plan saved.');break;
case 'discovery-generate':{const id=feature.id,st=discoveryUi[id];if(id==='scholarships'&&st.fields.income){data.family_income=st.fields.income;reviewed.delete('college');}st.generated=true;renderDiscovery(id);break;}
case 'discovery-back':discoveryUi[feature.id].selected=null;renderDiscovery(feature.id);break;
case 'discovery-edit':discoveryUi[feature.id].generated=false;renderDiscovery(feature.id);break;
case 'discovery-toggle':{const st=discoveryUi[feature.id],i=st.selected;st.saved=st.saved.includes(i)?st.saved.filter(x=>x!==i):[...st.saved,i];renderDiscovery(feature.id);break;}
case 'discovery-portfolio':{const id=feature.id,st=discoveryUi[id];if(!st.saved.length)break;saveDemoResult(id);portfolioResults[id].summary=st.saved.length+' example opportunities saved';portfolioResults[id].rows=st.saved.map(i=>[discoverySamples[id][i].title,discoverySamples[id][i].description]);openResult(id);message('Shortlist saved to My Portfolio.');break;}
}
});

/* Close the native account dropdown outside its surface and return focus on Escape. */
document.addEventListener('click',ev=>{const menu=$('account-dropdown');if(menu?.open&&!menu.contains(ev.target))closeAccountMenu();});
document.addEventListener('keydown',ev=>{const menu=$('account-dropdown');if(ev.key==='Escape'&&menu?.open){closeAccountMenu();menu.querySelector('summary')?.focus();}});
/* Collapsible rail and profile suggestions operate independently from product tools. */
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-sidebar-toggle')){const rail=$('student-rail');closeAccountMenu();if(isNarrowRail()){rail.classList.toggle('mobile-open');}else{const collapsed=document.body.classList.toggle('rail-collapsed');try{localStorage.setItem('dc-student-rail-collapsed',collapsed?'1':'0');}catch(_){/* The standalone preview may block storage. */}}syncRailToggle();return;}if(b.dataset.profileSection){const id=b.dataset.profileSection;if(section(id))openFull(false,id);return;}if(b.dataset.onboardProfile&&onboardingGrade){const choice=b.dataset.onboardProfile;startFirst(onboardingGrade);openFull();if(choice==='resume')openResume();}});
/* Use a one-module accordion to avoid overcrowding the sidebar. */
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rail-module-toggle]');if(!b)return;const id=b.dataset.railModuleToggle,rail=$('student-rail'),mobileOpen=rail?.classList.contains('mobile-open'),wasOpen=expandedModules.has(id);expandedModules.clear();if(!wasOpen)expandedModules.add(id);nav();if(mobileOpen)rail.classList.add('mobile-open');syncRailToggle();$('product-module-nav')?.querySelector('[data-rail-module-toggle="'+id+'"]')?.focus();});
/* Restore the student's desktop navigation preference where local storage is available. */
try{if(localStorage.getItem('dc-student-rail-collapsed')==='1')document.body.classList.add('rail-collapsed');}catch(_){/* Isolated previews use the expanded default. */}
if(typeof window.addEventListener==='function')window.addEventListener('resize',syncRailToggle);
/* Preserve FAFSA/TASFA tracking as the only financial-aid workflow; financial preferences remain shared. */
let aidTracking={path:'',status:'Not started',submitted:''};
function resetFundingPlans(){aidTracking={path:'',status:'Not started',submitted:''};}
/* Student-reported FAFSA/TASFA status, separate from any school-side verification. */
const aidTrackingPaths=[['','Not decided'],['FAFSA','FAFSA'],['TASFA','TASFA'],['School opt-out','School opt-out process (if applicable)']]; // The choice is reported by the student, not an eligibility determination.
function aidTrackingStatuses(){return !aidTracking.path?['Not started','Discussing with counselor']:aidTracking.path==='School opt-out'?['Not started','Discussing with counselor','Opt-out submitted to school','Follow-up needed']:['Not started','In progress','Submitted','Follow-up needed'];} // Keep each pathway's status options relevant.
function aidTrackingDone(){return Boolean(aidTracking.path&&['Submitted','Opt-out submitted to school'].includes(aidTracking.status));} // A completion check denotes the student's reported submission only.
function saveAidTracking(){ // Save a student-entered status and update progress only after a reported submission.
 if(!aidTrackingStatuses().includes(aidTracking.status)){message('Please select a valid status.');return;}
 if(aidTracking.submitted&&aidTrackingDone()&&aidTracking.submitted>dateKey(new Date())){message('Submission date cannot be in the future.');return;}
 saveDemoResult('aid-tracking'); // Reuse the portfolio result system.
 const r=portfolioResults['aid-tracking'];r.summary=(aidTracking.path||'Pathway not decided')+' · '+aidTracking.status;
 r.rows=[['Application pathway',aidTracking.path||'Not decided'],['My reported status',aidTracking.status],['Target date',displayDate(taskDates['aid-tracking']?.date)],['Submission date',aidTrackingDone()&&aidTracking.submitted?displayDate(aidTracking.submitted):'Not recorded'],['Verification','Student-reported only; confirm with your school or the appropriate official portal.']];
 journeyState['aid-tracking']=aidTrackingDone()?'complete':'started'; // Merely saving an unfinished status does not mark this milestone complete.
 openResult('aid-tracking');message('Your reported status was saved to My Portfolio.');
}
document.addEventListener('change',ev=>{ // Independently handle the new tracker fields.
 const t=ev.target,k=t.dataset?.aidTrack;if(!k)return;
 if(k==='path'&&aidTrackingPaths.some(([v])=>v===t.value)){aidTracking.path=t.value;aidTracking.status='Not started';aidTracking.submitted='';renderAidTracking();}
 else if(k==='status'&&aidTrackingStatuses().includes(t.value)){aidTracking.status=t.value;if(!aidTrackingDone())aidTracking.submitted='';renderAidTracking();}
 else if(k==='target'){if(t.value)taskDates['aid-tracking']={date:t.value,sample:false};else delete taskDates['aid-tracking'];}
 else if(k==='submitted'&&aidTrackingDone())aidTracking.submitted=t.value;
});
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b?.hasAttribute('data-aid-track-save'))saveAidTracking();}); // Save only in response to the explicit button.

/* Ask Susan adapts suggestions to the student's current feature and grade. No prompts or profile data leave this file. */
let susanOpen=false;
let susanMessages=[];
const susanGuides={
 career:[['How do I discover careers that fit me?','Start with the Career Discovery Compass. Explore the career clusters it suggests and save the ones you want to investigate.'],['Where are my career results?','Open My Career Clusters or Career Fit Report in Career & High School Planning. Your saved clusters are also available in My Portfolio.']],
 roadmap:[['How do I choose my high school courses?','Use your career interests to explore course options, then check prerequisites, graduation requirements and available courses with your counselor.'],['Can I change my plan later?','Yes. Reopen Course Planning and adjust your saved Northstar Roadmap as your interests and school options change.']],
 activities:[['What activities should I explore?','Look for activities you enjoy and can sustain. Build skills, contribute meaningfully and record the experiences in your profile.'],['How do I save my activities?','Use Activities Planner to explore opportunities and My Profile to add the activities you actually participate in.']],
 testplan:[['Which tests should I plan for?','Start with the tests relevant to your grade, school and future college goals. Use Test Planning to record exam dates and preparation intentions.'],['Where do I record actual test scores?','Open Test Scores in My Profile for completed exams. Test Planning is for future preparation and dates.']],
 buildprofile:[['What information do I need to add?','Start with basic information. Add academics, test scores, activities, awards, references and college preferences as they become available. Optional information can be added later.'],['Can I upload my resume?','Yes. Open My Profile and choose Upload a resume, then pick what you want to add. The prototype uses a fictional sample; live extraction is not connected.']],
 assessment:[['Do I need a complete profile?','No. Confirm your grade and add some academic, testing, activity, award or career information. An initial assessment can identify strengths and priorities from the information available.'],['What does my assessment show?','Review your academic and activity strengths, areas to strengthen, strategy and My Story & Positioning. Update your profile whenever new information becomes available.']],
 major:[['How are majors recommended?','Review your career interests and academic strengths, then explore majors and related paths. Treat suggestions as starting points for research, not fixed decisions.'],['Where can I save a major?','Use Best-Fit Major Recommendation to explore and save results. You can revisit them in My Portfolio.']],
 college:[['How do I build a balanced college list?','Explore colleges that match your goals, preferences and affordability, then compare likely, target and reach options. Admissions outcomes are never guaranteed.'],['What should I compare between colleges?','Review the program fit, cost, campus preferences, admissions information and student outcomes. Verify current details with each institution.']],
 chances:[['How can I strengthen my application?','Review the gaps between your profile and the requirements of your selected colleges. Prioritize academic preparation, meaningful activities and clear evidence of impact.'],['Do I need a college list first?','Yes. Start with a college list so the guidance can focus on the schools you are considering.']],
 applications:[['What should I do first?','Organize your colleges, deadlines, application rounds and required materials in Application Management. Review the next deadline regularly.'],['How do I track my applications?','Update the status and deadline for each college as your applications progress.']],
 eaed:[['How do I compare application rounds?','Review the requirements, deadlines and commitments for each college before choosing an application round. Discuss binding commitments and affordability with your counselor and family.'],['Where do I record my decision?','Use Application Management to organize the college list, and EA/ED Decision to review your application strategy.']],
 recommendation:[['How do I prepare for recommendations?','Choose teachers who know your work well, ask early and share clear examples of your contributions and goals.'],['What should I share with my teacher?','Provide relevant activities, academic interests and helpful context using your saved student profile. Respect the recommender’s own voice.']],
 essay:[['How do I get started with my essay?','Start with a specific experience that reveals what matters to you. Draft in your own voice and use the Essay Tutor for feedback and revision.'],['What makes a strong personal story?','Choose concrete moments, explain what you learned and show how your experiences connect to your goals.']],
 scholarships:[['How do I discover scholarships?','Explore scholarships that fit your interests, achievements and eligibility. Review application requirements and deadlines carefully.'],['How do I plan for college costs?','Compare estimated net costs, available aid and your family’s affordability preferences. Confirm details with each college’s official financial aid office.']],

 'aid-tracking':[['How do I track my financial aid application?','Choose the pathway that applies after checking with your counselor, update your self-reported status and save it. This preview does not verify any submission.'],['Which form should I use?','Ask your school counselor or consult the appropriate official financial aid resources to confirm which pathway applies to you.']],

 portfolio:[['Where are my saved results?','My Portfolio organizes your saved career, high school, college and application results. Reopen a result to review or update it.'],['How do I update my profile?','Open My Profile, select the section you want to update and save your changes.']],
 dashboard:[['What should I do next?','Follow the recommended next step on your grade-specific dashboard. You can also open any available module and return later.'],['How do I complete my profile?','Open Build Profile or My Profile. You can add information at your own pace, and the same profile supports recommendations across the platform.']]
};
/* Determine the appropriate context without duplicating the underlying navigation or profile state. */
function susanContext(){let id='dashboard',label='Dashboard';if(['comprehensive','profile-start','resume'].includes(mode)){id=assessmentProfileContext&&mode!=='resume'?'assessment':'buildprofile';label=id==='assessment'?'Profile Assessment':'My Profile';}else if(['portfolio','result'].includes(mode)){id='portfolio';label='My Portfolio';}else if(mode==='module'){const phase=journeyPhases.find(p=>p.id===activeModule);if(phase){id=phase.ids.find(x=>milestoneEligible(x)&&needsAction(x))||phase.ids[0];label=phase.title;}}else if(['feature','progressive'].includes(mode)){id=feature?.id||railActiveTool||'dashboard';label=toolMeta(id)?.name||'Student portal';}else if(mode==='onboarding'){label='Getting started';}if(['career-clusters','career-fit','career-explore'].includes(id))id='career';if(id==='highschool')id='roadmap';if(!susanGuides[id])id='dashboard';return {id,label,grade:String(data.current_school_year||''),name:String(data.first_name||'there')};}
/* Update only contextual suggestions when navigation changes; preserve the conversation and typed question. */
function susanRenderLog(){$('susan-log').innerHTML=susanMessages.map(m=>'<div class="susan-message '+(m.role==='student'?'student':'assistant')+'">'+e(m.text)+'</div>').join('');const log=$('susan-log');log.scrollTop=log.scrollHeight;}
function susanReset(){susanMessages=[];if(susanOpen)susanShow(false,false);}
/* This is an honest local demo, not a live chatbot: known questions use contextual guidance and other questions receive an explicitly limited response. */
function susanAsk(question,selectedIndex){const q=String(question||'').trim().slice(0,500);if(!q)return;const ctx=susanContext(),guides=susanGuides[ctx.id],exact=guides.find(pair=>pair[0].toLowerCase()===q.toLowerCase());let answer=Number.isInteger(selectedIndex)?guides[selectedIndex]?.[1]:exact?.[1];if(!answer){const lower=q.toLowerCase();if(/résumé|resume/.test(lower))answer=susanGuides.buildprofile[1][1];else if(/what.*next|next step/.test(lower)){const focus=journeyFocus();answer=focus?'Your dashboard currently recommends '+(selectedFeature(focus.id)?.name||'reviewing your profile')+'. Open that step when you’re ready.':susanGuides.dashboard[0][1];}else if(/profile|information.*add/.test(lower))answer=susanGuides.buildprofile[0][1];else answer='This preview cannot answer that question directly. Live AI will provide personalized guidance in production. For '+ctx.label+', '+guides[0][1];}susanMessages.push({role:'student',text:q},{role:'assistant',text:answer});susanRenderLog();$('susan-input').value='';}
/* Independent event handlers avoid changes to the existing product tools. */
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-susan-toggle'))susanShow(!susanOpen);else if(b.hasAttribute('data-susan-close'))susanShow(false);else if(b.dataset.susanQuestion!==undefined&&susanOpen){const i=Number(b.dataset.susanQuestion),item=susanGuides[susanContext().id][i];if(item)susanAsk(item[0],i);}});
document.addEventListener('submit',ev=>{if(ev.target.id==='susan-compose'){ev.preventDefault();susanAsk($('susan-input').value);}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&susanOpen){ev.preventDefault();susanShow(false);}});

