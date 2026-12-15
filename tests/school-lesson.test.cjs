'use strict';
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');

function runSchoolTests(source) {
 let checks=0;
 const assert=(v,msg)=>{checks++;if(!v)throw new Error(msg)};
 const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 scripts.forEach(x=>new Function(x));
 const extract=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to));
 const api=new Function(extract("function computeStages(","function act(")+extract("const SCHOOL_DEMOS=","function openSchoolTheory(")+"return {computeStages,buildSchoolDemo,schoolFigure,SCHOOL_DEMOS,SCHOOL_DOT_TASKS,schoolDotInfo};")();
 for(let a=10;a<=999;a++)for(let b=2;b<=9;b++){
  const t=api.computeStages(a,b);
  assert(Number(t.map(x=>x.q).join(""))===Math.floor(a/b)&&t.at(-1).rem===a%b,"division arithmetic "+a+"/"+b);
 }
 const nodes=new Map(),listeners={};
 const document={
  getElementById(id){if(!nodes.has(id))nodes.set(id,{innerHTML:"",textContent:"",style:{},hidden:false,addEventListener(){}});return nodes.get(id)},
  querySelector(){return null},querySelectorAll(){return []},
  addEventListener(type,handler){(listeners[type]??=[]).push(handler)},
  body:{classList:{add(){},remove(){}}}
 };
 const window={matchMedia(){return {matches:true}}};
 const storage={getItem(){return '{"0":true}'},setItem(){}};
 new Function("document","window","localStorage","clearTimeout","setTimeout",scripts[0])(document,window,storage,()=>{},()=>{});
 const state=()=>window.__trainerDebug.getState(),html=()=>document.getElementById("mainContent").innerHTML;
 const click=(id,dataset={})=>{const t={id,dataset,closest(selector){return selector==="button,[data-edit]"?this:null}};listeners.click.forEach(fn=>fn({target:t}))};
 assert(state().level===0,"original start");
 assert(document.getElementById("levels").innerHTML.includes('data-level="0"'),"original level preserved");
 assert(document.getElementById("levels").innerHTML.includes("level-done"),"existing progress preserved");
 click("schoolShortcut");
 assert(state().level===7&&html().includes("536 : 4"),"new lesson opens");
 assert(html().includes("Следующий шаг"),"step navigation");
 for(const d of api.SCHOOL_DEMOS){
  const m=api.buildSchoolDemo(d.a,d.b);
  assert(m.q*d.b+m.r===d.a,"demo arithmetic");
  for(let i=0;i<m.steps.length;i++){
   assert(html().includes(m.steps[i].title),"shows step "+i+" for "+d.a);
   assert(!html().includes("NaN")&&!html().includes("undefined"),"valid frame");
   if(i===1){click("schoolPrev");assert(html().includes(m.steps[0].title),"back");click("schoolNext");}
   if(m.steps[i].kind==="dotPractice"){
    click("schoolNext");assert(html().includes("Тренируемся расставлять точки"),"dot practice cannot be skipped");
    for(const [a,b] of api.SCHOOL_DOT_TASKS){
     const info=api.schoolDotInfo(a,b);
     assert(html().includes(a+" : "+b),"dot exercise displayed");
     assert(info.n===String(Math.floor(a/b)).length,"dot count equals actual quotient length");
     if(info.k>1){click("",{dotPrefix:"1"});assert(html().includes("Присоедини ещё"),"too small prefix feedback");}
     else if(info.ds.length>1){click("",{dotPrefix:"2"});assert(html().includes("слишком много"),"too long prefix feedback");}
     click("",{dotPrefix:String(info.k)});assert(html().includes("Первое неполное делимое: "+info.prefix),"prefix accepted");
     if(info.ds.length>1){click("",{dotCount:String(info.n===1?2:1)});assert(html().includes("Посчитай оставшиеся"),"wrong count feedback");click("dotNext");assert(html().includes("Посчитай оставшиеся"),"wrong count blocks next");}
     click("",{dotCount:String(info.n)});assert(html().includes("1 + "+(info.ds.length-info.k)+" = "+info.n),"correct count feedback");
     click("dotNext");
    }
    assert(html().includes("Все 10 примеров пройдены"),"dot drill finished");
   }
   click("schoolNext");
  }
  assert(html().includes(d.question),"quiz displayed");
  click("schoolNext");assert(html().includes(d.question),"quiz cannot be skipped");
  click("",{schoolChoice:String((d.correct+1)%3)});
  assert(html().includes("Попробуй ещё раз"),"wrong answer feedback");
  click("schoolNext");assert(html().includes(d.question),"wrong answer blocks next");
  click("",{schoolChoice:String(d.correct)});
  assert(html().includes("Верно!"),"right answer feedback");
  click("schoolNext");
 }
 assert(html().includes("375 : 3"),"textbook warmup begins");
 const extras=new Function(source.slice(source.indexOf("const SCHOOL_BEFORE="),source.indexOf("function schoolExtraItems()"))+"return {SCHOOL_BEFORE,SCHOOL_AFTER};")();
 for(const d of extras.SCHOOL_BEFORE){
  assert(html().includes(d.q.replace(/&/g,"&amp;")),"warmup question");
  click("",{extraChoice:String((d.correct+1)%3)});assert(html().includes("Попробуй ещё раз"),"warmup wrong");
  click("extraNext");assert(html().includes("Попробуй ещё раз"),"warmup blocked");
  click("",{extraChoice:String(d.correct)});assert(html().includes("Верно!"),"warmup correct");click("extraNext");
 }
 assert(state().level===7&&state().task===0&&state().actions[0].value==="375","practice begins with first textbook example");
 assert(html().includes("Раздели 375 на 3"),"first practice shown");
 const expected=[[375,3],[134,2],[256,4],[792,6],[623,7],[378,9],[475,5],[536,8],[672,2],[672,8],[354,3],[354,6],[476,4],[476,7],[855,5],[855,9],[912,6],[912,8]];
 for(const [a,b] of expected){
  assert(state().actions[0].value===String(a)&&state().actions[1].value===String(b),"textbook pair "+a+"/"+b);
  assert(a%b===0,"exact division");
  // Simulate the summary's next button to test the route across all tasks.
  click("nextTask");
 }
 for(const d of extras.SCHOOL_AFTER){
  assert(html().includes(d.q),"follow-up question");
  click("",{extraChoice:String(d.correct)});assert(html().includes("Верно!"),"follow-up correct");
  click("extraNext");
 }
 assert(html().includes("Уровень пройден"),"school lesson complete");
 click("",{level:"2"});assert(state().level===2&&state().actions[0].value==="84","existing level still works");
 click("schoolShortcut");click("schoolNext");click("restart");
 assert(html().includes("Миссия: раздели шарики"),"restart theory");
 assert(api.buildSchoolDemo(408,4).stages.map(t=>t.q).join("")==="102","middle zero");
 assert(api.buildSchoolDemo(725,3).r===2,"remainder");
 assert(api.buildSchoolDemo(156,4).stages[0].partial===15,"prefix");
 for(const [a,b,n,k] of [[536,4,3,1],[100,4,2,2],[408,4,3,1],[399,4,2,2],[400,4,3,1]]){
  const m=api.buildSchoolDemo(a,b);
  assert(m.stages.length===n&&m.stages[0].prefixLength===k,"quotient dot count "+a+"/"+b);
 }
 const m=api.buildSchoolDemo(536,4),i=m.steps.findIndex(x=>x.kind==="count");
 const comparison=api.schoolFigure({a:536,b:4},m,i);
 assert(comparison.includes("100 : 4")&&comparison.includes("2 точки")&&comparison.includes("3 точки"),"side-by-side dot comparison");
 return checks;
}

test('school lesson arithmetic, navigation and existing levels',()=>{const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');console.log('Assertions:',runSchoolTests(source));});
