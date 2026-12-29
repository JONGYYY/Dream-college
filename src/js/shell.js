/* One icon set, one stroke. Use ico('name'); never an emoji or a text symbol. */
const icons={
sign:'<path d="M12 21V3M12 5h6l3 2.5L18 10h-6M12 12H6l-3 2.5L6 17h6"/>',
home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
cap:'<path d="m2 9 10-5 10 5-10 5zM6 11.5V16c3.5 3 8.5 3 12 0v-4.5M22 9v6"/>',
folder:'<path d="M3 6a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
wallet:'<path d="M4 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5A2.5 2.5 0 0 1 5.5 4H17"/><path d="M16 13h.01"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4 3.7-6 8-6s7.4 2 8 6"/>',
tasks:'<path d="m3 6 1.5 1.500L7 5M3 12l1.5 1.500L7 11M3 18l1.5 1.500L7 17M11 6h10M11 12h10M11 18h10"/>',
bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
check:'<path d="m5 12.5 4.5 4.500L19 7"/>',
right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
arrow:'<path d="M4 12h16M14 6l6 6-6 6"/>',
plus:'<path d="M12 5v14M5 12h14"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',
edit:'<path d="M4 20l4.5-1L20 7.5 16.5 4 5 15.500zM14 6.5 17.5 10"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
upload:'<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
file:'<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6"/>',
calendar:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
alert:'<path d="M12 4 2.5 20h19zM12 10v4M12 17h.01"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',play:'<path d="M7 4v16l13-8z"/>',
map:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5" transform="translate(0 1.5)"/>',
building:'<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 11h.01M15 11h.01"/>',
chart:'<path d="M4 20h16M4 16l5-5 4 3 7-8"/>',mail:'<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>',
award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.7 3-5.5 6.5-5.500s6 1.8 6.5 5.500M16 5a3.5 3.5 0 0 1 0 6.500M18 15c2 .6 3.2 2.2 3.5 5"/>',
branch:'<path d="M12 21v-7M12 14 5 7M12 14l7-7M5 12V7h5M19 12V7h-5"/>',
panel:'<path d="M4 5h16v14H4zM9 5v14"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>'};
const ico=(name,cls='')=>'<svg class="ico'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.file)+'</svg>';
/* Names a student sees. Keep these the same in the menu, dashboard, module pages and tools. */
const toolNames={career:'Career Discovery Compass','career-clusters':'Career clusters','career-fit':'Career fit report','career-explore':'All careers',highschool:'Northstar Roadmap',roadmap:'Course plan',activities:'Activity plan',testplan:'Test plan',buildprofile:'Build profile',assessment:'Profile assessment',major:'Best-fit majors',college:'College list',chances:'Improve your chances',applications:'Application tracker',eaed:'EA/ED decision',essay:'Essay tutor',recommendation:'Recommendation letters',scholarships:'Scholarships','aid-tracking':'FAFSA/TASFA tracker'};
const toolIcons={career:'compass','career-clusters':'bookmark','career-fit':'chart','career-explore':'search',highschool:'map',roadmap:'map',activities:'people',testplan:'calendar',buildprofile:'user',profile:'user',assessment:'chart',major:'cap',college:'building',chances:'chart',applications:'folder',eaed:'branch',essay:'edit',recommendation:'mail',scholarships:'award','aid-tracking':'wallet',portfolio:'bookmark','career-result':'bookmark'};
const moduleNames={discover:'Career & High School Plan',explore:'College Planning',apply:'College Application',fund:'Financial Aid'};
const moduleIcons={discover:'compass',explore:'cap',apply:'folder',fund:'wallet'};
const toolName=id=>toolNames[id]||selectedFeature(id)?.name||id;
/* The tool the student should do next, in MODSTEPS terms (course and test plans live in the roadmap). */
function nextToolId(){const id=journeyFocus()?.id;return ['roadmap','testplan'].includes(id)?'highschool':id||null;}
/* done | now | todo. "now" is only ever the single recommended step. */
function stepState(id){return stateOf(id)==='complete'?'done':id===nextToolId()?'now':'todo';}
const stopMark=state=>'<span class="stop '+state+'" aria-hidden="true">'+(state==='done'?ico('check'):'')+'</span>';
const stepWord=(id,state=stepState(id))=>state==='done'?(resultNeedsUpdate(id)?'Needs update':'Done'):stateOf(id)==='started'?'In progress':state==='now'?'Next':'Not started';
/* A compact line of stops for one module. */
function routeLine(moduleId){const ids=MODSTEPS[moduleId],done=ids.filter(id=>stateOf(id)==='complete').length;return '<ol class="route-line" role="img" aria-label="'+done+' of '+ids.length+' steps done">'+ids.map(id=>{const s=stepState(id);return '<li class="'+s+'">'+stopMark(s)+'</li>';}).join('')+'</ol>';}
/* Page heading. actions is ready-made button markup. */
function pageHead(title,sub='',actions=''){return '<header class="page-head"><div class="page-head-copy"><h1>'+e(title)+'</h1>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div>'+(actions?'<div class="page-head-actions">'+actions+'</div>':'')+'</header>';}
/* Breadcrumb. Pass a module id to link back to its page; the dashboard passes nothing. */
function crumb(current='',moduleId=null){$('breadcrumb').innerHTML=current?(moduleId?'<button data-module="'+moduleId+'">'+e(moduleNames[moduleId])+'</button>':'<button data-nav="dashboard">Dashboard</button>')+ico('right')+'<strong aria-current="page">'+e(current)+'</strong>':'';}

/* The side menu opens only the module the student is in. */
function nav(){
 document.body.classList.remove('is-onboarding');document.body.dataset.view=mode;$('tour-open').innerHTML=ico('sign')+'Show me around';
 const grade=String(data.current_school_year||''),name=[data.first_name,data.last_name].filter(Boolean).join(' ')||'Student';
 $('student-grade').textContent='Grade '+(grade||'not set');$('student-name').textContent=name;$('student-avatar').textContent=name.split(/\s+/).slice(0,2).map(n=>n[0].toUpperCase()).join('');$('account-caret').innerHTML=ico('down');
 $('grade-preview').innerHTML=Object.keys(gradeJourneys).map(g=>'<option value="'+g+'"'+(g===grade?' selected':'')+'>Grade '+g+'</option>').join('');
 const inTool=['feature','progressive'].includes(mode),raw=inTool?(feature?.id||railActiveTool):null,tool=highSchoolToolIds.includes(raw)&&raw!=='activities'?'highschool':raw;
 const moduleId=mode==='module'?activeModule:inTool?(moduleForTool(raw)?.id||activeModule):null;
 const next=nextToolId(),here='<span class="rail-next"><span class="sr-only">, your next step is here</span></span>';
 const item=(attr,id,label,icon,state,flag='')=>'<button class="rail-item '+state+'" '+attr+'="'+id+'" title="'+e(label)+'"'+(state==='active'?' aria-current="page"':'')+'>'+ico(icon)+'<span class="rail-label">'+e(label)+'</span>'+flag+'</button>';
 $('product-module-nav').innerHTML=item('data-nav','dashboard','Dashboard','home',mode==='dashboard'?'active':'')+journeyPhases.map(p=>{const open=p.id===moduleId;return item('data-tone="'+p.id+'" data-module',p.id,moduleNames[p.id],moduleIcons[p.id],open?(tool?'within':'active'):'',!open&&MODSTEPS[p.id].includes(next)?here:'')+(open?'<div class="rail-submenu">'+MODSTEPS[p.id].map(id=>'<button class="rail-subtool'+(id===tool?' active':'')+'" data-tool-open="'+id+'"'+(id===tool?' aria-current="page"':'')+'>'+e(toolName(id))+(stateOf(id)==='complete'?ico('check')+'<span class="sr-only">, done</span>':id===next?here:'')+'</button>').join('')+'</div>':'');}).join('');
 $('navigation').innerHTML=item('data-nav','profile','My Profile','user',['comprehensive','profile-start','resume'].includes(mode)?'active':'')+item('data-nav','tasks','My Tasks','tasks',mode==='tasks'?'active':'')+item('data-nav','portfolio','My Portfolio','bookmark',['portfolio','result'].includes(mode)?'active':'');
 closeMobileRail();if(typeof susanRefresh==='function')susanRefresh();
}
function isNarrowRail(){return window.matchMedia('(max-width: 860px)').matches;}
function syncRailToggle(){const b=$('rail-toggle'),rail=$('student-rail'),small=isNarrowRail(),open=small?rail.classList.contains('mobile-open'):!document.body.classList.contains('rail-collapsed'),label=small?(open?'Close menu':'Open menu'):(open?'Collapse menu':'Expand menu');b.innerHTML=ico(small?(open?'close':'menu'):'panel');b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',label);b.title=label;}
function closeMobileRail(){$('student-rail').classList.remove('mobile-open');syncRailToggle();}
/* Kept for older callers. New code uses ico() and pageHead(). */
function iconFolder(){return ico('bookmark');}
function schoolPhaseIcon(id){return ico(moduleIcons[id]||'folder');}
function journeyIcon(id){return ico(toolIcons[id]||'file');}
function resultIcon(id){return ico(toolIcons[id]||'file');}
function featurePageHeading(id,title,description,actions=''){return pageHead(title,description,actions);}
/* Every tool renders through this frame. */
function toolFrame(id,body,screen=''){railActiveTool=id;const t=toolMeta(id),p=moduleForTool(id);mode='feature';activeModule=p?.id||null;nav();crumb(toolName(id),p?.id);$('workspace').innerHTML='<div class="tool-page" data-tone="'+(p?.id||'explore')+'">'+toolHead(id,toolName(id),t.description)+guideStrip(id,screen)+body+'<p class="tool-note">Prototype with example data. Live recommendations, the school catalog and scholarship listings are not connected.</p></div>';window.scrollTo(0,0);}
/* A tool title carries its icon in the color of its module. */
function toolHead(id,title,sub){return '<div class="tool-head"><span class="tone-tile">'+ico(toolIcons[id]||'file')+'</span>'+pageHead(title,sub)+'</div>';}
