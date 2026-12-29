// Builds the single-file portal. Usage: node build.mjs [output.html]
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),src=p=>path.join(root,'src',p);
const css=['tokens','base','shell','dashboard','modules','profile','tools','scenes','assessment'].map(n=>`/* ${n} */\n`+fs.readFileSync(src(`css/${n}.css`),'utf8')).join('\n');
const js=['engine','shell','scenes','dashboard','modules','profile','resume-read','resume','tools','assessment','guide','start'].map(n=>{const c=fs.readFileSync(src(`js/${n}.js`),'utf8');try{new vm.Script(c,{filename:n+'.js'})}catch(err){console.error('Syntax error in '+n+'.js: '+err.message);process.exit(1)}return `/* ${n} */\n`+c}).join('\n');
try{new vm.Script(js)}catch(err){console.error('Combined script error: '+err.message);process.exit(1)}
const img=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(src('assets/'+f)).toString('base64');
const styles=css.replace(/asset\(([\w.-]+)\)/g,(_,f)=>`url(${img(f,path.extname(f).slice(1))})`);
const out=path.resolve(process.argv[2]||path.join(root,'public','index.html'));
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,fs.readFileSync(src('index.html'),'utf8').replace('/*STYLES*/',()=>styles).replace('/*SCRIPT*/',()=>js));
console.log('Built',out,Math.round(fs.statSync(out).size/1024)+' KB');
