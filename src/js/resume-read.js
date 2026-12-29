/* Reads a resume inside the browser. The file is never uploaded or stored.
   resumeLines(file) turns a PDF, DOCX or TXT into lines; resumeDetails(lines) finds profile details in them.
   Rule for the whole file: when the resume does not say something, leave it blank. */
const resumeFail=code=>Object.assign(new Error(code),{resume:code});
async function resumeInflate(bytes,format){
 const ds=new DecompressionStream(format),w=ds.writable.getWriter();w.write(bytes).catch(()=>{});w.close().catch(()=>{});
 const r=ds.readable.getReader(),parts=[];let n=0;
 /* Some PDFs have stray bytes after the data; keep whatever was read before the error. */
 try{for(;;){const {done,value}=await r.read();if(done)break;parts.push(value);n+=value.length;if(n>4e7)throw resumeFail('large');}}catch(err){if(err.resume)throw err;}
 const out=new Uint8Array(n);let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;
}
const resumeBinary=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));return s;};
const resumeBytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255);

/* ---------- Word ---------- */
async function docxLines(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=bytes.length-22;
 while(end>=0&&v.getUint32(end,true)!==0x06054b50)end--;if(end<0)throw resumeFail('damaged');
 let at=v.getUint32(end+16,true),xml='';
 for(let n=v.getUint16(end+10,true);n--;){
  const name=v.getUint16(at+28,true),file=resumeBinary(bytes.subarray(at+46,at+46+name));
  if(file==='word/document.xml'){const local=v.getUint32(at+42,true),from=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),raw=bytes.subarray(from,from+v.getUint32(at+20,true));xml=new TextDecoder().decode(v.getUint16(at+10,true)?await resumeInflate(raw,'deflate-raw'):raw);}
  at+=46+name+v.getUint16(at+30,true)+v.getUint16(at+32,true);
 }
 if(!xml)throw resumeFail('damaged');
 const text=s=>s.replace(/&#(x?)([\da-f]+);/gi,(_,x,n)=>String.fromCodePoint(parseInt(n,x?16:10))).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&'),lines=[];
 for(const p of xml.replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g,'').split(/<\/w:p>/)){
  let t='';for(const m of p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(tab|br|cr)(?:\s[^>]*)?\/>/g))t+=m[2]?(m[2]==='tab'?'\t':'\n'):text(m[1]||'');
  const bullet=/<w:numPr>|<w:pStyle w:val="List ?Bullet/i.test(p)&&t.trim();
  t.split('\n').forEach((x,i)=>lines.push({t:(bullet&&!i?'• ':'')+x,x:0}));
 }
 return lines;
}

/* ---------- PDF ---------- */
const PDF_END={};
/* Reads PDF values: numbers, {n:name}, {s:string}, arrays, {d:dictionary}, {r:reference} and {op:operator}. */
function pdfReader(s,i=0){
 const space=c=>c==='\0'||c==='\t'||c==='\n'||c==='\f'||c==='\r'||c===' ',stop=c=>c===undefined||space(c)||'()<>[]{}/%'.includes(c);
 const list=()=>{const out=[];for(;;){const v=next();if(v===undefined||v===PDF_END)return out;if(v&&v.op==='R'&&out.length>1){out.pop();out.push({r:out.pop()});}else out.push(v);}};
 const word=()=>{const from=i;while(!stop(s[i]))i++;return s.slice(from,i);};
 function next(){
  for(;;){while(space(s[i]))i++;if(s[i]!=='%')break;while(i<s.length&&s[i]!=='\n'&&s[i]!=='\r')i++;}
  const c=s[i];if(c===undefined)return undefined;
  if(c==='/'){i++;return {n:word().replace(/#([\da-f]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)))};}
  if(c==='['){i++;return list();}
  if(c===']'){i++;return PDF_END;}
  if(c==='<'&&s[i+1]==='<'){i+=2;const l=list(),d={};for(let k=0;k+1<l.length;k+=2)if(l[k]?.n!==undefined)d[l[k].n]=l[k+1];return {d};}
  if(c==='>'){i+=s[i+1]==='>'?2:1;return PDF_END;}
  if(c==='<'){const to=s.indexOf('>',i);let h=s.slice(i+1,to<0?undefined:to).replace(/[^\da-f]/gi,'');if(h.length%2)h+='0';i=to<0?s.length:to+1;return {s:h.replace(/../g,x=>String.fromCharCode(parseInt(x,16)))};}
  if(c==='('){
   let out='',depth=1;i++;
   while(i<s.length){const ch=s[i++];
    if(ch==='\\'){const x=s[i++];if(/[0-7]/.test(x)){let o=x;while(o.length<3&&/[0-7]/.test(s[i]||''))o+=s[i++];out+=String.fromCharCode(parseInt(o,8)&255);}else if(x==='\r'){if(s[i]==='\n')i++;}else if(x!=='\n')out+={n:'\n',r:'\r',t:'\t',b:'\b',f:'\f'}[x]??x;}
    else if(ch==='('){depth++;out+=ch;}else if(ch===')'){if(!--depth)break;out+=ch;}else out+=ch;}
   return {s:out};
  }
  if(stop(c)){i++;return next();}
  const w=word();return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)?Number(w):{op:w};
 }
 return {next,get at(){return i;},set at(v){i=v;}};
}
function pdfAscii85(s){let out='',g=[];s=s.replace(/\s/g,'').replace(/~>[\s\S]*$/,'');const put=(g,n)=>{let v=g.reduce((a,b)=>a*85+b,0);for(let k=0;k<n;k++)out+=String.fromCharCode(Math.floor(v/256**(3-k))%256);};for(const c of s){if(c==='z'){out+='\0\0\0\0';continue;}g.push(c.charCodeAt(0)-33);if(g.length===5){put(g,4);g=[];}}if(g.length>1){const n=g.length-1;while(g.length<5)g.push(84);put(g,n);}return out;}
async function pdfStream(o,get){
 let s=o.stream;const f=get(o.d.Filter);
 for(const x of (Array.isArray(f)?f:f?[f]:[]).map(get)){
  if(x.n==='FlateDecode'||x.n==='Fl')s=resumeBinary(await resumeInflate(resumeBytes(s),'deflate'));
  else if(x.n==='ASCII85Decode'||x.n==='A85')s=pdfAscii85(s);
  else if(x.n==='ASCIIHexDecode'||x.n==='AHx')s=pdfReader('<'+s+'>').next().s;
  else return '';
 }
 return s;
}
async function pdfObjects(s){
 const objs=new Map(),find=/(\d+)\s+\d+\s+obj\b/g,packed=[];let m;
 while(m=find.exec(s)){
  const r=pdfReader(s,find.lastIndex),v=r.next(),id=Number(m[1]);if(v===undefined)break;find.lastIndex=Math.max(find.lastIndex,r.at);
  const start=/\s*stream(\r\n|\n|\r)/y;start.lastIndex=r.at;
  if(v?.d&&start.test(s)){const from=start.lastIndex,len=v.d.Length;let to=typeof len==='number'&&/^\s*endstream/.test(s.substr(from+len,14))?from+len:s.indexOf('endstream',from);if(to<0)to=s.length;v.stream=s.slice(from,to);find.lastIndex=to;if(v.d.Type?.n==='ObjStm')packed.push(v);}
  objs.set(id,v);
 }
 const get=v=>{for(let n=0;v&&v.r!==undefined&&n<20;n++)v=objs.get(v.r);return v;};
 for(const o of packed){const t=await pdfStream(o,get),r=pdfReader(t),ids=[];for(let n=get(o.d.N);n--;)ids.push([r.next(),r.next()]);for(const [id,at] of ids)if(!objs.has(id))objs.set(id,pdfReader(t,get(o.d.First)+at).next());}
 return {objs,get};
}
const pdfGlyphs={space:' ',period:'.',comma:',',colon:':',semicolon:';',hyphen:'-',minus:'-',endash:'–',emdash:'—',bullet:'•',slash:'/',parenleft:'(',parenright:')',quoteright:'’',quoteleft:'‘',quotesingle:"'",quotedblleft:'“',quotedblright:'”',quotedbl:'"',ampersand:'&',at:'@',percent:'%',plus:'+',numbersign:'#',underscore:'_',asterisk:'*',bar:'|',exclam:'!',question:'?',dollar:'$',equal:'=',fi:'fi',fl:'fl',ff:'ff',ffi:'ffi',ffl:'ffl',periodcentered:'·',eacute:'é',aacute:'á',iacute:'í',oacute:'ó',uacute:'ú',ntilde:'ñ',udieresis:'ü',zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9'};
const pdfGuessWidth=u=>/[iljtfI.,:;'|!\s()\[\]]/.test(u)?278:/[mwMW]/.test(u)?833:/[A-Z]/.test(u)?690:556;
async function pdfFont(f,get){
 const d=get(f)?.d||{},two=d.Subtype?.n==='Type0',map=new Map(),width=new Map();let base=two?null:'windows-1252',missing=null;
 const utf16=s=>{let o='';for(let i=0;i+1<s.length;i+=2)o+=String.fromCharCode(s.charCodeAt(i)*256+s.charCodeAt(i+1));return o;},code=s=>[...s].reduce((a,c)=>a*256+c.charCodeAt(0),0);
 const enc=get(d.Encoding);if((enc?.n||enc?.d?.BaseEncoding?.n)==='MacRomanEncoding')base='macintosh';
 if(base){const dec=new TextDecoder(base);for(let c=32;c<256;c++)map.set(c,dec.decode(Uint8Array.of(c)));}
 let c=0;for(const x of get(enc?.d?.Differences)||[]){if(typeof x==='number')c=x;else{const n=x.n||'',u=pdfGlyphs[n]??(n.length===1?n:/^uni[\dA-F]{4}$/.test(n)?String.fromCharCode(parseInt(n.slice(3),16)):undefined);if(u!==undefined)map.set(c,u);c++;}}
 const uni=get(d.ToUnicode);
 if(uni?.stream!==undefined){
  const r=pdfReader(await pdfStream(uni,get));let st=[],v;
  while((v=r.next())!==undefined){
   if(v.op==='endbfchar'){for(let i=0;i+1<st.length;i+=2)if(st[i].s!==undefined&&st[i+1].s!==undefined)map.set(code(st[i].s),utf16(st[i+1].s));}
   else if(v.op==='endbfrange')for(let i=0;i+2<st.length;i+=3){const a=code(st[i].s||''),b=Math.min(code(st[i+1].s||''),a+65535),to=st[i+2];for(let k=a;k<=b;k++)if(Array.isArray(to)){if(to[k-a])map.set(k,utf16(to[k-a].s));}else{const t=utf16(to.s);map.set(k,t.slice(0,-1)+String.fromCharCode(t.charCodeAt(t.length-1)+k-a));}}
   if(v.op)st=[];else st.push(v);
  }
 }
 if(two){const k=get(get(d.DescendantFonts)?.[0])?.d||{},w=(get(k.W)||[]).map(get);missing=get(k.DW)??1000;for(let i=0;i<w.length;)if(Array.isArray(w[i+1])){w[i+1].forEach((x,n)=>width.set(w[i]+n,get(x)));i+=2;}else{for(let n=w[i];n<=w[i+1]&&n-w[i]<65536;n++)width.set(n,w[i+2]);i+=3;}}
 else (get(d.Widths)||[]).forEach((x,n)=>width.set((get(d.FirstChar)||0)+n,get(x)));
 const scale=d.Subtype?.n==='Type3'?(get(d.FontMatrix)?.[0]||.001):.001;
 return s=>{const out=[];for(let i=0;i<s.length;i+=two?2:1){const n=two?s.charCodeAt(i)*256+(s.charCodeAt(i+1)||0):s.charCodeAt(i),u=map.get(n)??'\uFFFD';out.push({u,w:(width.get(n)??missing??pdfGuessWidth(u))*scale,sp:!two&&n===32});}return out;};
}
async function pdfLines(bytes){
 const s=resumeBinary(bytes);if(!s.slice(0,1100).includes('%PDF'))throw resumeFail('damaged');
 const {objs,get}=await pdfObjects(s);
 /* An encrypted file names its lock in the trailer or in a cross-reference stream. */
 if(/trailer[\s\S]{0,2000}?\/Encrypt\b/.test(s)||[...objs.values()].some(o=>o?.d?.Type?.n==='XRef'&&o.d.Encrypt))throw resumeFail('locked');
 const pages=[],walk=(ref,res,n)=>{const p=get(ref);if(!p?.d||n>30)return;const r=p.d.Resources||res;if(p.d.Kids)for(const k of get(p.d.Kids)||[])walk(k,r,n+1);else pages.push({p,r});};
 const root=[...objs.values()].filter(o=>o?.d?.Type?.n==='Catalog').pop();walk(root?.d.Pages,null,0);
 if(!pages.length)throw resumeFail('damaged');if(pages.length>20)throw resumeFail('large');
 const fonts=new Map(),lines=[],mul=(a,b)=>[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3],a[4]*b[0]+a[5]*b[2]+b[4],a[4]*b[1]+a[5]*b[3]+b[5]];
 let line=null;
 const put=(t,x,x1,y,size)=>{
  if(!t)return;const gap=line?x-line.x1:0;
  if(line&&Math.abs(y-line.y)<size*.4&&gap>-size*.6){line.t+=(gap>size*2?'\t':gap>size*.15&&!/\s$/.test(line.t)&&!/^\s/.test(t)?' ':'')+t;line.x1=x1;return;}
  if(!t.trim())return;
  const drop=line?line.y-y:0;line={t,x,x1,y,size,gap:drop>size*2.1||drop<-size*2};lines.push(line);
 };
 async function run(code,res,ctm,depth){
  const r=pdfReader(code),R=get(res)?.d||{};let st=[],v,saved=[],tm=[1,0,0,1,0,0],lm=tm,font=null,fs=1,tc=0,tw=0,tl=0,tz=1,rise=0;
  const show=str=>{if(!font)return;const m=mul(tm,ctm),size=fs*Math.hypot(m[2],m[3])||1;let t='',w=0;for(const g of font(str)){t+=g.u;w+=(g.w*fs+tc+(g.sp?tw:0))*tz;}const e=mul([1,0,0,1,w,0],tm),m1=mul(e,ctm);if(Math.abs(m[1])<Math.abs(m[0]))put(t,m[4],m1[4],m[5],size);tm=e;};
  const move=(x,y)=>{lm=mul([1,0,0,1,x,y],lm);tm=lm;};
  while((v=r.next())!==undefined){
   if(!v.op){st.push(v);continue;}
   const a=st;st=[];
   switch(v.op){
    case 'q':saved.push([ctm,font,fs,tc,tw,tl,tz]);break;
    case 'Q':if(saved.length)[ctm,font,fs,tc,tw,tl,tz]=saved.pop();break;
    case 'cm':if(a.length>5)ctm=mul(a,ctm);break;
    case 'BT':tm=lm=[1,0,0,1,0,0];break;
    case 'Tf':{const ref=get(R.Font)?.d?.[a[0]?.n],key=ref?.r??ref;if(ref){if(!fonts.has(key))fonts.set(key,await pdfFont(ref,get));font=fonts.get(key);}fs=a[1]||1;break;}
    case 'Tc':tc=a[0]||0;break;case 'Tw':tw=a[0]||0;break;case 'TL':tl=a[0]||0;break;case 'Tz':tz=(a[0]||100)/100;break;
    case 'Td':move(a[0],a[1]);break;case 'TD':tl=-a[1];move(a[0],a[1]);break;case 'T*':move(0,-tl);break;
    case 'Tm':if(a.length>5)tm=lm=a;break;
    case 'Tj':if(a[0]?.s!==undefined)show(a[0].s);break;
    case "'":move(0,-tl);if(a[0]?.s!==undefined)show(a[0].s);break;
    case '"':tw=a[0];tc=a[1];move(0,-tl);if(a[2]?.s!==undefined)show(a[2].s);break;
    case 'TJ':for(const x of a[0]||[])if(typeof x==='number')tm=mul([1,0,0,1,-x/1000*fs*tz,0],tm);else if(x.s!==undefined)show(x.s);break;
    case 'Do':{const o=get(get(R.XObject)?.d?.[a[0]?.n]);if(o?.d?.Subtype?.n==='Form'&&depth<6)await run(await pdfStream(o,get),o.d.Resources||res,o.d.Matrix?mul(get(o.d.Matrix),ctm):ctm,depth+1);break;}
    case 'BI':{const m=/\sEI(?=\s)/g;m.lastIndex=r.at;r.at=m.exec(code)?m.lastIndex:code.length;break;}
   }
  }
 }
 for(const {p,r} of pages){const c=get(p.d.Contents);let code='';for(const x of Array.isArray(c)?c:[c]){const o=get(x);if(o?.stream!==undefined)code+=await pdfStream(o,get)+'\n';}line=null;await run(code,r,[1,0,0,1,0,0],0);}
 return lines;
}

/* ---------- Any file, or pasted text ---------- */
const resumeTextLines=t=>resumeClean(t.split(/\r\n|\n|\r/).map(t=>({t,x:t.match(/^\s*/)[0].replace(/\t/g,'    ').length*5})));
async function resumeLines(file){
 if(file.size>1e7)throw resumeFail('large');
 const bytes=new Uint8Array(await file.arrayBuffer());let lines;
 if(/\.txt$/i.test(file.name)){const t=bytes[0]===255&&bytes[1]===254?new TextDecoder('utf-16le').decode(bytes):new TextDecoder().decode(bytes);return resumeTextLines(t);}
 lines=await(/\.docx$/i.test(file.name)?docxLines:pdfLines)(bytes);
 return resumeClean(lines);
}
function resumeClean(lines){
 let gap=false;const out=[];
 for(const l of lines){const t=l.t.normalize('NFKC').replace(/[\u200b-\u200d\ufeff\u00ad]/g,'').trim().replace(/\s*\t\s*|\s{3,}/g,'\t').replace(/ {2}/g,' ');if(!t){gap=true;continue;}out.push({t,x:l.x,gap:gap||!!l.gap});gap=false;}
 const all=out.map(l=>l.t).join(''),letters=(all.match(/\p{L}/gu)||[]).length,lost=(all.match(/\uFFFD/g)||[]).length;
 if(letters<40||lost>all.length*.1)throw resumeFail('unreadable');
 return out;
}

/* ---------- Finding details ---------- */
const RS_MON='(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|spring|summer|fall|autumn|winter)\\.?';
const RS_ONE='(?:'+RS_MON+',?\\s+)?(?:19|20)\\d\\d\\b|\\d{1,2}/(?:20)\\d\\d\\b';
const RS_DATE=()=>new RegExp('\\(?\\b(?:(?:'+RS_ONE+'|'+RS_MON+')\\s*(?:-|–|—|to)\\s*(?:'+RS_ONE+'|\\d\\d\\b|present\\b|current\\b|now\\b|ongoing\\b)|'+RS_ONE+'|grades?\\s+\\d{1,2}(?:\\s*(?:-|–|—|,|and|&|to)\\s*\\d{1,2})*\\b)\\)?','gi');
const rsBullet=/^(?:[•●○▪▫◦■□‣⁃∙·*➢✓\uf0b7\uf0a7]|[-–—](?=\s)|o(?=\s+[A-Z]))\s*/;
const rsHeads=[['references',/^references?$/],['tests',/^(tests?|testing|scores?|exams?)$/],['awards',/^(awards?|honou?rs?|achievements?|recognitions?|distinctions?|accomplishments)$/],['education',/^education$/],['courses',/^(coursework|courses)$/],['volunteer',/^(volunteer(ing)?|service)$/],['work',/^(employment|work|jobs?|internships?)$/],['research',/^research$/],['projects',/^projects$/],['activities',/^(activities|extracurriculars?|leadership|involvement|experiences?|athletics|clubs|sports|arts)$/],['other',/^(skills?|interests?|hobbies|languages?|summary|objective|profile|contact|certifications?|publications?|about|about me|statement)$/]];
const rsFill=/^(and|&|of|in|the|my|academic|professional|relevant|selected|other|additional|community|school|high|student|standardized|key|personal|creative|summer|programs?|technical|history|positions?|roles?|organizations?|information|computer|campus|athletic|musical|scholastic|background|skills?|special|me|major|computer|ap|test|sat|act)$/;
/* A one-line section, such as "Awards: Honor Roll; Art Prize". */
const rsLabel=/^(?:(?:awards?|honou?rs?|skills|interests|hobbies|languages|test scores|relevant coursework|coursework)(?:\s*(?:&|and)\s*\w+)?\s*:|references (?:are )?available)/i;
function rsHeading(t){
 const w=t.toLowerCase().replace(/[:：]\s*$/,'').replace(/[\/,+|–—-]/g,' ').split(/\s+/).filter(Boolean);
 if(!w.length||w.length>7||/[.\d]/.test(t))return null;
 const spaced=/^(?:\S\s){4,}\S$/.test(t)?[t.toLowerCase().replace(/\s/g,'')]:w;
 const hit=rsHeads.find(([,re])=>spaced.some(x=>re.test(x)));if(!hit)return null;
 return spaced.every(x=>rsFill.test(x)||rsHeads.some(([,re])=>re.test(x)))?hit[0]:null;
}
const rsRole=/\b(president|vice[- ]president|captain|co-captain|founder|co-founder|member|volunteer|intern|tutor|treasurer|secretary|editor|editor-in-chief|leader|lead|assistant|mentor|instructor|coach|manager|cashier|participant|researcher|counselor|officer|player|director|head|chair|co-chair|barista|lifeguard|teacher|delegate|representative|organizer|coordinator|developer|designer|programmer|server|babysitter|caregiver|musician|violinist|pianist|dancer|writer|reporter|ambassador|trainee|fellow|associate|employee|host|hostess|section leader|drum major|scout|creator|owner)\b/i;
const rsOrg=/\b(club|team|society|council|school|library|hospital|center|centre|foundation|program|programme|association|orchestra|band|choir|church|camp|academy|university|college|institute|corps|league|troop|inc|llc|company|store|group|project|committee|magazine|newspaper|olympiad|shelter|bank|museum|lab|laboratory|debate|theater|theatre)\b/i;
const rsState='(?:A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY]|USA?|UK|Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New (?:Hampshire|Jersey|Mexico|York)|(?:North|South) (?:Carolina|Dakota)|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)';
const rsPlace=new RegExp('^[A-Z][\\w.\' -]+,\\s*'+rsState+'(?:\\s+\\d{5})?$');
/* AP names as students write them, matched to the exam's own name. A name that is not an AP subject is dropped. */
const rsAp={'us history':/^(?:u\.?s\.?|united states|american) history|^ush/i,'English Language':/^(?:english )?lang/i,'English Literature':/^(?:english )?lit/i,'World History':/^world/i,'European History':/^euro/i,'US Government and Politics':/^(?:u\.?s\.? )?gov/i,'Comparative Government and Politics':/^comp(?:arative)?\.? gov/i,'Human Geography':/^(?:human )?geo/i,'Environmental Science':/^env/i,'Computer Science Principles':/^(?:computer science|comp ?sci|cs) p/i,'Computer Science A':/^(?:computer science|comp ?sci|cs)/i,'Calculus BC':/^calc.*\bbc/i,'Calculus AB':/^calc.*\bab/i,'Calculus':/^calc/i,'Precalculus':/^pre-?calc/i,'Statistics':/^stat/i,'Biology':/^bio/i,'Chemistry':/^chem/i,'Physics C: Mechanics':/^physics c.*mech/i,'Physics C: Electricity and Magnetism':/^physics c.*(?:e&m|elec)/i,'Physics 1':/^physics 1/i,'Physics 2':/^physics 2/i,'Physics C':/^physics c/i,'Physics':/^physics/i,'Psychology':/^psych/i,'Macroeconomics':/^macro/i,'Microeconomics':/^micro/i,'African American Studies':/^african/i,'Art History':/^art hist/i,'2-D Art and Design':/^(?:studio art:? )?2-?d/i,'3-D Art and Design':/^(?:studio art:? )?3-?d/i,'Drawing':/^(?:studio art:? )?draw/i,'Music Theory':/^music/i,'Seminar':/^seminar/i,'Research':/^research/i,'Latin':/^latin/i,'Spanish Literature':/^spanish lit/i,'Spanish Language':/^spanish/i,'French Language':/^french/i,'German Language':/^german/i,'Italian Language':/^italian/i,'Japanese Language':/^japanese/i,'Chinese Language':/^(?:chinese|mandarin)/i};
const rsApName=s=>{const hit=Object.entries(rsAp).find(([,re])=>re.test(s));return hit&&(hit[0]==='us history'?'US History':hit[0]);};
const rsTidy=s=>s.replace(/\(\s*\)/g,'').replace(/^[\s,;:|–—·•-]+|[\s,;:|–—·•-]+$/g,'').replace(/\s+/g,' ').trim();
function rsDates(t){const found=(t.match(RS_DATE())||[]).map(d=>d.replace(/^\(|\)$/g,'').trim());return {dates:found,rest:t.replace(RS_DATE(),'\t')};}
/* A header line such as "Robotics Club, Captain" or "Captain | Robotics Club": which part is the role? */
function rsNameRole(parts){
 const names=[],roles=[];
 for(const part of parts){
  if(rsPlace.test(part)&&!rsOrg.test(part))continue;
  const of=part.match(/^(.{3,40}?)\s+(?:of|at|for|with)\s+(?:the\s+)?(.+)$/i);
  if(of&&rsRole.test(of[1])&&!rsOrg.test(of[1])&&/^[A-Z]/.test(of[2])){roles.push(of[1]);names.push(of[2]);continue;}
  for(const p of part.replace(new RegExp(',\\s+[A-Z][\\w.\' ]+,\\s*'+rsState+'$'),'').split(/,\s+/).map(rsTidy).filter(Boolean))(rsRole.test(p)&&!rsOrg.test(p)?roles:names).push(p);
 }
 return names.length?{name:names.join(', '),role:roles.join(', ')}:{name:roles.join(', '),role:''};
}
const rsParts=t=>t.split(/\t|\s[|–—-]\s|\s*[|]\s*/).map(rsTidy).filter(Boolean);
/* "Ran weekly meetings for 20 members" is what the student did, not a club name. */
const rsProse=t=>{const w=t.split(/\s+/).slice(1).filter(x=>/^\p{L}{4,}/u.test(x));return t.split(/\s+/).length>3&&w.length>1&&w.filter(x=>/^\p{Ll}/u.test(x)).length>w.length/2;};
/* Groups the lines of one section into entries: a header, sometimes a second header line, then what the student did. */
function rsEntries(lines){
 const out=[];let cur=null,lastBullet=false;
 for(const l of lines){
  const bullet=rsBullet.test(l.t),t=l.t.replace(rsBullet,'').trim();if(!t)continue;
  if(bullet){if(cur&&!cur.solo)cur.body.push(t);else out.push(cur={head:[t],body:[],solo:true,x:l.x,src:t});lastBullet=true;continue;}
  const dated=RS_DATE().test(t),wrapped=lastBullet&&!l.gap&&(l.x>cur.x+(cur.solo?2:3)||/^[a-z(]/.test(t));
  if(wrapped){if(cur.body.length)cur.body[cur.body.length-1]+=' '+t;else cur.head[0]+=' '+t;continue;}
  const sentence=t.length>90||/[a-z]\.$/.test(t)||!dated&&rsProse(t),second=cur&&!cur.solo&&!lastBullet&&!l.gap;
  if(second&&!rsTidy(rsDates(t).rest)){cur.head.push(t);cur.dated=true;continue;}
  if(second&&(sentence||/^[a-z]/.test(t))){cur.body.push(t);continue;}
  if(second&&cur.head.length<2&&!cur.body.length&&!(dated&&cur.dated)&&(dated!==cur.dated||rsRole.test(t)||rsPlace.test(t)||(rsRole.test(cur.head[0])&&!rsOrg.test(cur.head[0])&&!/[,|\t]/.test(cur.head[0])))){cur.head.push(t);cur.dated=cur.dated||dated;continue;}
  if(sentence&&cur&&!cur.solo){cur.body.push(t);continue;}
  out.push(cur={head:[t],body:[],x:l.x,dated,src:t});lastBullet=false;
 }
 return out;
}
function resumeDetails(lines){
 const out=[],add=c=>{out.push({...c,id:'r'+out.length});},clip=s=>s.replace(/\t/g,'  ').slice(0,160),secs=[{kind:'top',lines:[]}];
 for(const l of lines){const h=rsHeading(l.t.replace(rsBullet,''));if(h)secs.push({kind:h,title:l.t.toLowerCase(),lines:[]});else if(rsLabel.test(l.t.replace(rsBullet,'')))secs.push({kind:'other',lines:[l]});else secs.at(-1).lines.push(l);}
 const inKind=k=>secs.filter(s=>s.kind===k).flatMap(s=>s.lines),flat=lines.map(l=>l.t.replace(rsBullet,''));

 /* Name: only a clear first line. */
 const top=rsTidy(rsParts(flat[0]||'')[0]||'');
 if(/^\p{Lu}[\p{L}.'’-]*(?:\s+\p{Lu}[\p{L}.'’-]*){1,3}$/u.test(top)&&!rsOrg.test(top)&&!/resume|résumé|curriculum/i.test(top)&&!rsHeading(top)){
  const w=(top===top.toUpperCase()?top.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu,c=>c.toUpperCase()):top).split(/\s+/);
  add({section:'basic',label:'Name',fields:{first_name:w[0],...(w.length>2?{middle_name:w.slice(1,-1).join(' ')}:{}),last_name:w.at(-1)},src:clip(flat[0])});
 }
 /* School and graduation year */
 const edu=inKind('education').map(l=>l.t.replace(rsBullet,'')),pool=edu.length?edu:flat;
 for(const t of pool){const m=t.match(/((?:[A-Z][\w.'’&-]*|of|the|and|for)\s+){1,7}?(?:Senior High School|High School|Academy|Preparatory School|Prep School|Prep|Secondary School|Collegiate School|Day School|Early College)\b(?!\s+(?:diploma|junior|senior|student|freshman|sophomore|gpa))/i);if(m&&/^[A-Z]/.test(m[0])){add({section:'basic',label:'School name',fields:{education:rsTidy(m[0])},src:clip(t)});const at=t.slice(m.index+m[0].length).match(new RegExp('^\\s*[,|–—\\t-]\\s*([A-Z][\\p{L}.\' -]{1,30}),\\s*('+rsState+')(?![\\w])','u'));if(at)add({section:'basic',label:'School location',fields:{city_school:at[1].trim(),state_school:at[2]},src:clip(t)});break;}}
 for(const t of [...edu,...(edu.length?[]:flat)]){const m=t.match(/(?:expected|anticipated|graduat\w*|class of|diploma)\D{0,40}\b(20\d\d)\b/i)||t.match(/\b(20\d\d)\b\s*\(?(?:expected|anticipated|graduat)/i);if(m){const range=t.match(/20\d\d\s*(?:-|–|—|to)\s*(?:\p{L}+\.?\s+)?(20\d\d)/u);add({section:'basic',label:'Graduation year',fields:{expected_graduation_year:range?range[1]:m[1]},src:clip(t)});break;}}

 /* GPA: weighted and unweighted are only told apart when the resume says so. */
 const gpa={};
 for(const t of flat){
  if(!/\bgpa\b|grade point average/i.test(t))continue;
  for(const seg of t.replace(/\brank[^|;\t]*/i,'').split(/[|;\t•]|,\s/)){
   if(!/\bgpa\b|grade point|weighted|\buw\b|\bw\b/i.test(seg))continue;let from=0;
   for(const m of seg.matchAll(/(?<![\d.])(\d{1,3}(?:\.\d{1,3})?)(?:\s*(?:\/|out of|on an?)\s*(4\.0+|5\.0+|100|4|5|7)(?:\.0)?(?![\d.]))?/g)){
    const v=Number(m[1]);if(!(v>0&&v<=7&&(m[1].includes('.')||m[2])||v>=50&&v<=100)){from=m.index+m[0].length;continue;}
    const after=seg.slice(m.index+m[0].length).match(/^\s*(?:scale)?\s*[\s(,-]*(unweighted|uw|weighted|w)\b/i)?.[1],before=seg.slice(from,m.index).match(/\b(unweighted|uw|weighted|w)\b(?!.*\b(?:unweighted|uw|weighted|w)\b)/i)?.[1];
    const said=(before||after||'').toLowerCase(),scale=m[2]?{4:'4.0',5:'5.0',7:'7-point',100:'100-point'}[Number(m[2])]:'',weighted=said?said[0]==='w':v>4&&v<=7&&Number(m[2]||4)===4;
    const key=weighted?'weighted':'unweighted';if(!gpa[key])gpa[key]={v:m[1],scale,said,src:clip(t)};from=m.index+m[0].length;if(after&&!before)from+=seg.slice(from).toLowerCase().indexOf(after.toLowerCase())+after.length;
   }
  }
 }
 if(gpa.unweighted){const g=gpa.unweighted;add({section:'academic',label:g.said?'Unweighted GPA':'GPA',fields:{unweighted_gpa:g.v,gpa_scale:g.scale},src:g.src,note:[!g.said&&'Your resume does not say if this is weighted. Check that it is unweighted.',!g.scale&&'Choose the scale your school uses.'].filter(Boolean).join(' ')});}
 if(gpa.weighted){const g=gpa.weighted;add({section:'academic',label:'Weighted GPA',fields:{weighted_gpa:g.v},src:g.src,note:g.said?'':'Your resume does not say this is weighted. Check it.'});}
 for(const t of flat){const m=/\brank/i.test(t)&&t.match(/(?:#\s*)?\b(\d{1,4})(?:st|nd|rd|th)?\s*(?:\/|of|out of|in a class of)\s*(\d{2,4})\b/i);if(m&&Number(m[1])<=Number(m[2])){add({section:'academic',label:'Class rank',fields:{class_ranking:m[1],class_size:m[2]},src:clip(t)});break;}}
 /* Courses */
 let courses='',csrc='';
 flat.forEach((t,i)=>{const m=t.match(/^(?:[\w ]{0,25}\b)?(?:coursework|courses|classes)\b[\w ]{0,20}:\s*(.+)$/i);if(!m||courses)return;courses=m[1];csrc=t;for(let k=i+1;k<flat.length&&/[,;]$/.test(courses.trim())&&!rsHeading(flat[k]);k++)courses+=' '+flat[k];});
 if(!courses){const l=inKind('courses');if(l.length){courses=l.map(x=>x.t.replace(rsBullet,'').replace(/[,;]$/,'')).join(', ');csrc=l[0].t;}}
 if(courses)add({section:'academic',label:'Courses',fields:{course_history:rsTidy(courses.replace(/\t/g,', ')).replace(/\.$/,'')},src:clip(csrc)});
 for(const t of flat){const m=t.match(/\b(?:intended|prospective|planned)\s+(?:college\s+)?majors?\s*[:–-]\s*(.+)$/i);if(m){add({section:'college',label:'Fields of interest',fields:{interested:rsTidy(rsParts(m[1])[0])},src:clip(t)});break;}}

 /* Tests: a number counts only when it is a possible total for that test. */
 const seen=new Set(),test=(type,subject,score,scale,src)=>{const k=[type,subject.toLowerCase(),score].join();if(seen.has(k))return;seen.add(k);add({section:'tests',kind:'tests',record:{type,...(subject?{subject}:{}),score,...(scale?{scale}:{}),status:'Final'},src:clip(src)});},ap=(name,score,t)=>{const n=rsApName(rsTidy(name));if(n)test('AP',n,score,'5',t);};
 for(const t of flat){
  if(/\b(goal|target|planned|planning|aiming|prep|tutor(?:ed|ing)?)\b/i.test(t))continue;
  for(const [re,type,ok,scale] of [[/(?<!P)\bSAT\b((?:(?!\b(?:math|reading|subject|ebrw|writing|act)\b)[^\d\n]){0,30})(\d{3,4})\b(?!\+)/gi,'SAT',v=>v>800&&v<=1600&&v%10===0,'1600'],[/\bACT\b((?:(?!\b(?:Math|English|Reading|Science|SAT)\b)[^\d\n]){0,30})(\d{1,2})\b(?!\+)/g,'ACT',v=>v>=10&&v<=36,'36'],[/\bTOEFL\b([^\d\n]{0,25})(\d{2,3})\b/gi,'TOEFL iBT',v=>v>=30&&v<=120,'120'],[/\bIELTS\b([^\d\n]{0,25})(\d(?:\.[05])?)\b/gi,'IELTS',v=>v>=1&&v<=9,'9'],[/\bDuolingo\b([^\d\n]{0,30})(\d{2,3})\b/gi,'Duolingo English Test',v=>v>=10&&v<=160,'160']])
   for(const m of t.matchAll(re))if(ok(Number(m[2])))test(type,'',m[2],scale,t);
  const list=t.match(/\bAP\s+(?:exams?|scores?|tests?)(?:\s+scores?)?\s*[:–-]\s*(.+)$/i);
  if(list)for(const x of list[1].split(/[,;|\t]\s*/)){const m=rsTidy(x).match(/^(?:AP\s+)?([A-Z].*?)(?:\s*[:(–-]\s*|\s+)([1-5])\)?$/);if(m&&!(/physics$/i.test(m[1])&&/\s[12]$/.test(rsTidy(x))))ap(m[1],m[2],t);}
  else for(const x of t.split(/[,;|\t]\s*|\s(?=AP\s[A-Z])/)){
   /* "AP Physics 1" is a course name, so a bare 1 or 2 after Physics is not a score. */
   const m=x.match(/\bAP\s+([A-Z][A-Za-z&.'’ -]*?(?:\s(?:1|2|AB|BC|3-?D|2-?D)(?=\s*[(:–-]))?[A-Za-z ]*?)(\s*[:(–-]\s*(?:score(?: of)?:?\s*)?|\s+score(?: of)?:?\s*|\s+)([1-5])(?:\/5)?\)?\s*$/);
   if(m&&!(/^\s+$/.test(m[2])&&/physics$/i.test(m[1])))ap(m[1],m[3],t);
   const us=x.match(/\bAPUSH\b\D{0,12}([1-5])\)?\s*$/);if(us)ap('us history',us[1],t);
  }
  if(/\bIB\b/.test(t))for(const x of t.split(/[,;|\t]\s*/)){const m=x.match(/^(?:.*\bIB\b\s*)?(?:(?:exams?|scores?|diploma)?\s*:\s*)?(.*?)\b(HL|SL|Higher Level|Standard Level)\b(.*?)\b([1-7])(?:\/7)?\)?\s*$/i);if(m){const s=rsTidy((m[1]+' '+m[3]).replace(/\b(score|grade)\b|[()]/gi,' '));if(s)test(/^[hH]/.test(m[2])?'IB – Higher Level (HL)':'IB – Standard Level (SL)',s,m[4],'7',t);}}
  if(/\bAS?[- ]Levels?\b/.test(t))for(const x of t.split(/[,;|\t]\s*/)){const m=x.match(/^(?:.*?\b(?:AS?)[- ]Levels?\b:?\s*)?([A-Z][A-Za-z ]+?)\s*[:(–-]?\s*\(?(A\*|[A-E])\)?\s*$/);if(m)test(/\bAS[- ]Level/.test(t)?'AS-Level':'A-Level',rsTidy(m[1]),m[2],'',t);}
 }

 /* Activities, jobs, service, research and projects */
 const kinds={activities:'Extracurricular',volunteer:'Volunteer',work:'Work experience',research:'Research',projects:'Personal project'};
 for(const s of secs){if(!kinds[s.kind])continue;
  for(const en of rsEntries(s.lines)){
   const dates=[],parts=[],all=[...en.head,...en.body].join(' ');
   en.head.forEach((h,i)=>{let rest=h;const colon=en.solo&&h.match(/^([^:]{3,60}):\s+(.+)$/);if(colon){rest=colon[1];en.body.unshift(colon[2]);}const d=rsDates(rest);dates.push(...d.dates);parts.push(...rsParts(d.rest.replace(/\(?\b\d{1,2}\s*(?:hrs?|hours)\s*(?:\/|per|a)\s*(?:wk|week)\)?/ig,'\t')));});
   const {name,role}=rsNameRole(parts);if(!name||name.length>140||!/\p{L}{2}/u.test(name))continue;
   const h=all.match(/\b(\d{1,2})\s*\+?\s*(?:hrs?|hours)\.?\s*(?:\/|per|a|each)\s*(?:wk|week)/i),w=all.match(/\b(\d{1,2})\s*(?:wks?|weeks)\.?\s*(?:\/|per|a)\s*(?:yr|year)/i);
   const type=s.kind==='activities'?(/\bvolunteer/i.test(name+' '+role+' '+s.title)?'Volunteer':/\bresearch/i.test(role)?'Research':/\b(intern|cashier|barista|lifeguard|employee|server|babysitter|hostess)\b/i.test(role)||/^(?:professional |relevant )?experiences?:?$/.test(s.title)?'Work experience':kinds.activities):kinds[s.kind];
   add({section:'activities',kind:'activities',record:{type,name,...(role?{role}:{}),...(dates.length?{grade:dates.join(', ')}:{}),...(h?{hours:h[1]}:{}),...(w&&Number(w[1])<=52?{weeks:w[1]}:{}),...(en.body.length?{description:en.body.map((b,i)=>i<en.body.length-1&&!/[.!?;]$/.test(b)?b+'.':b).join(' ')}:{})},src:clip(en.src)});
  }
 }
 /* Awards */
 const awards=rsEntries(inKind('awards'));
 for(const t of flat){const m=t.match(/^(?:awards?|honou?rs?|awards? (?:and|&) honou?rs?|honou?rs? (?:and|&) awards?)\s*:\s*(.+)$/i);if(m)for(const x of m[1].split(/;\s*|,\s+(?=[A-Z])/))awards.push({head:[x],body:[],src:t});}
 for(const en of awards)for(const h of en.head.length>1?[en.head.join('\t')]:en.head[0].split(/;\s+/)){
  const {dates,rest}=rsDates(h),name=rsTidy(rsParts(rest).join(', '));if(!/\p{L}{3}/u.test(name)||name.length>160)continue;
  const years=dates.join(' ').match(/20\d\d/g),lv=!/honou?r society/i.test(name)&&name.match(/\b(international|national|state|regional|local|county|city|school-?wide)\b/i)?.[1].toLowerCase(),grade=dates.find(d=>/^grade/i.test(d));
  add({section:'awards',kind:'awards',record:{name,...(lv?{level:/school/.test(lv)?'School':/county|city/.test(lv)?'Local':lv[0].toUpperCase()+lv.slice(1)}:{}),...(years?{year:years.at(-1)}:{}),...(grade?{grade}:{}),...(en.body.length?{description:en.body.join(' ')}:{})},src:clip(en.src)});
 }
 /* References */
 let ref=null;const refs=[];
 for(const l of inKind('references')){
  const t=l.t.replace(rsBullet,'');if(/upon request|on request/i.test(t))continue;
  const p=t.split(/\t|\s[|–—-]\s|,\s+/).map(rsTidy).filter(Boolean),who=p[0]&&/^(?:(?:Mr|Ms|Mrs|Mx|Dr|Prof|Coach)\.?\s+)?\p{Lu}[\p{L}.'’-]*(?:\s+\p{Lu}[\p{L}.'’-]*){0,3}$/u.test(p[0])&&(/^(Mr|Ms|Mrs|Mx|Dr|Prof|Coach)\b/.test(p[0])||p[0].includes(' ')&&!rsRole.test(p[0])&&!rsOrg.test(p[0]));
  if(who){refs.push(ref={name:p.shift(),src:t,text:''});}
  if(!ref)continue;const mail=t.match(/[^\s@,|]+@[^\s@,|]+\.[^\s@,|]+/);if(mail)ref.email=mail[0];
  ref.text+=' '+p.join(', ');const j=p.find(x=>rsRole.test(x)||/principal|supervisor|professor/i.test(x));if(j&&!ref.subject)ref.subject=j;
 }
 for(const r of refs){const x=r.name+' '+r.text,rel=/counselor/i.test(x)?'Counselor':/\bcoach\b/i.test(x)?'Coach':/teacher|professor|instructor/i.test(x)?'Teacher':/manager|supervisor|employer|owner/i.test(x)?'Employer':'';add({section:'references',kind:'references',record:{name:r.name,...(rel?{relationship:rel}:{}),...(r.subject?{subject:r.subject}:{}),...(r.email?{email:r.email}:{})},src:clip(r.src),note:rel?'':'Choose how you know this person.'});}
 return out;
}
