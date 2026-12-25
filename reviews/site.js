// Persona tool for blind review rounds (see reviews/persona-round01.md). Personas run it; they must not read this file or the site source.
// Persona tool: look at the course like a reader. Usage: node site.js <command> <page> [args] [--bg <background>]
//   pages: home | intro | lesson-N | further | readings | speculative | kv-cache | sae | experiment | workshop | case-study
//   text      <page>                        visible text of the page
//   controls  <page>                        every widget with its controls (ids, labels, options, ranges)
//   set       <page> <id>=<value> ...       set controls, print that widget's output, save a screenshot
//   shot      <page> [<widget-id>]          screenshot of the page top, or of one widget
//   answer    <lesson-N> <problem 1-4> <text>   submit an answer, print the feedback
//   --bg curious|developer|security|science|hardware   choose the examples (saved setting)
const {launch}=require('../math/chrome.js');
const path=require('node:path'),fs=require('node:fs');
const ROOT=path.resolve(__dirname,'..')+'/',SHOTS=path.join(require('node:os').tmpdir(),'mechinterp-persona-shots');fs.mkdirSync(SHOTS,{recursive:true});
const args=process.argv.slice(2),bgAt=args.indexOf('--bg'),bg=bgAt>=0?args.splice(bgAt,2)[1]:null;
const [cmd,page,...rest]=args;
const url=p=>({home:'START-HERE.html#start',intro:'START-HERE.html#intro',further:'START-HERE.html#further',readings:'START-HERE.html#readings',
  speculative:'speculative/index.html','kv-cache':'kv-cache/index.html',sae:'sae/index.html',experiment:'first-experiment/first-experiment.html',
  workshop:'first-experiment/workshop.html','case-study':'case-study/README.html'}[p]||(/^lesson-\d+$/.test(p)?'START-HERE.html#'+p:null));
(async()=>{
  if(!cmd||!url(page)){console.log(fs.readFileSync(__filename,'utf8').split('\n').slice(0,9).join('\n'));return}
  const b=await launch({width:1200,height:1000});
  try{
    await b.open('file://'+ROOT+'START-HERE.html#start');
    if(bg)await b.eval(`localStorage.setItem('mechinterp-math-v1',JSON.stringify({solved:{},last:1,background:${JSON.stringify(bg)}}))`);
    await b.open('about:blank');await b.open('file://'+ROOT+url(page));await b.sleep(400);
    const shot=async(sel,name)=>{const r=await b.eval(`(()=>{const e=${sel?`document.getElementById(${JSON.stringify(sel)})`:'null'};if(e)e.scrollIntoView();const r=e?e.getBoundingClientRect():{x:0,y:0,width:innerWidth,height:Math.min(document.documentElement.scrollHeight,1400)};return {x:r.x,y:r.y+scrollY,width:r.width,height:Math.min(r.height,2000)}})()`);
      await b.sleep(900);const file=path.join(SHOTS,name+'-'+Date.now()+'.png');await b.screenshot(file,r);return file};
    if(cmd==='text')console.log(await b.eval(`(document.getElementById('page')||document.querySelector('main')||document.body).innerText`));
    else if(cmd==='controls')console.log(await b.eval(`[...document.querySelectorAll('.interactive')].map(w=>'WIDGET '+w.id+': '+(w.querySelector('h3')||{}).textContent+'\\n'+[...w.querySelectorAll('input,select,button')].map(c=>'  '+c.id+'  '+(c.tagName==='SELECT'?'select: '+[...c.options].map((o,i)=>i+'='+o.text).join(' | ')+' (current '+c.value+')':c.tagName==='BUTTON'?'button: '+c.textContent:'slider '+c.min+'..'+c.max+' step '+c.step+' (current '+c.value+')')+'  label: '+((c.closest('label')||{}).innerText||'').split('\\n')[0]).join('\\n')).join('\\n')||'(no widgets)'`));
    else if(cmd==='set'){
      let wid='';
      for(const kv of rest){const [id,v]=kv.split('=');wid=id.replace(/-(i\\d+|play|reset)$/,'').replace(/-i\d+$/,'');
        await b.eval(`(()=>{const c=document.getElementById(${JSON.stringify(id)});if(!c)throw Error('no control '+${JSON.stringify(id)});c.value=${JSON.stringify(v)};c.dispatchEvent(new Event('input'));c.dispatchEvent(new Event('change'))})()`)}
      console.log(await b.eval(`(document.getElementById(${JSON.stringify(wid+'-out')})||{}).innerText||'(no output)'`));
      console.log('screenshot: '+await shot(wid,wid));
    }
    else if(cmd==='shot')console.log('screenshot: '+await shot(rest[0],rest[0]||page));
    else if(cmd==='answer'){const i=Number(rest[0])-1,text=JSON.stringify(rest.slice(1).join(' '));
      console.log(await b.eval('(()=>{document.getElementById("q'+i+'").value='+text+';document.getElementById("form'+i+'").requestSubmit();return document.getElementById("msg'+i+'").innerText})()'));}
    if(b.errors.length)console.log('PAGE ERRORS: '+b.errors.join('; '));
  }finally{await b.close()}
})().catch(e=>{console.error('error: '+e.message);process.exit(1)});
