const el=id=>document.getElementById(id);
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
const lessonLink=n=>'#lesson-'+n;
const key='mechinterp-math-v1';
const groups={1:'Algebra bridge',3:'Linear algebra',11:'Calculus',14:'Probability & statistics',18:'Final experiment'};
const navNames=['Numbers and functions','Notation and logs','Vectors and residuals','Dot products and cosine','Matrices and scores','Matrix multiplication','Change of basis','Projections','Eigenvectors','SVD','Derivatives','Gradients','The chain rule','Expected values','Softmax and log scores','KL divergence','Hypothesis tests','Measure an intervention'];
const tasks=[
 'Compute two scores and change one coordinate.',
 'Write out a sum and undo an exponential.',
 'Draw a residual update. Check the length of the change.',
 'Construct two parallel arrows of very different sizes.',
 'Turn a table of token weights into a vector of scores.',
 'Use both orders of two matrix products. Explain the difference.',
 'Represent the same arrow in two bases and recover it.',
 'Remove a direction. Verify the remainder is perpendicular.',
 'Find the directions a square matrix preserves up to scale.',
 'Make a rank-one approximation and find an input where it fails.',
 'Check a derivative using a small step.',
 'Take a descent step and intentionally overshoot.',
 'Compare an attribution estimate with a measured intervention.',
 'Compute the mean and spread of paired effects.',
 'Calculate log probabilities for two successive tokens.',
 'Calculate KL in each direction on a two-token distribution.',
 'State a null hypothesis and choose a test before looking at results.',
 'Write a claim with a control, a counterexample and a scope limit.'
];
// Background picker: examples in the learner's own terms. Order matches analogies.txt columns.
const backgrounds=[
 ['curious','Curious newcomer','Everyday examples · the default'],
 ['developer','Software developer','Debuggers, tests, profilers'],
 ['security','Security researcher','Reverse engineering, patching, tracing'],
 ['science','Scientist or data analyst','Experiments, controls, measurement'],
 ['hardware','Hardware or electronics engineer','Scopes, signals, schematics']
];
let state={solved:{},last:1},storageOK=true;
try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&data.solved&&Number.isInteger(data.last)&&data.last>=1&&data.last<=18)state=data;
  if(state.background&&!backgrounds.some(b=>b[0]===state.background))delete state.background;
  localStorage.setItem(key,JSON.stringify(state));
}catch(e){storageOK=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(e){storageOK=false}}
// Each part of the course has its own colour (styles.css, data-group 1–5).
const groupOf=n=>Object.keys(groups).filter(k=>+k<=n).length;
function lessonCount(n){return [0,1,2,3].filter(i=>state.solved[n+'-'+i]).length}
function navigation(n){
  let s='<a href="#start" '+(!n?'aria-current="page"':'')+'>Start here</a>'+
    '<div class="num">Before you start</div><a href="#intro" '+(n==='intro'?'aria-current="page"':'')+'><span>00</span>What is an LLM?</a>';
  let total=0;
  chapters.forEach((c,i)=>{
    let j=i+1,done=lessonCount(j);
    total+=done;
    if(groups[j])s+='<div class="num" data-group="'+groupOf(j)+'">'+groups[j]+'</div>';
    s+='<a href="'+lessonLink(j)+'" data-group="'+groupOf(j)+'" '+(n===j?'aria-current="page"':'')+'><span>'+pad(j)+'</span>'+navNames[i]+
      '<i class="dots" title="'+done+' of 4 solved">'+[0,1,2,3].map(k=>'<b'+(k<done?' class="on"':'')+'></b>').join('')+'</i></a>';
  });
  s+='<div class="num">After the course</div><a href="#further" '+(n==='further'?'aria-current="page"':'')+'><span>→</span>Go further</a>';
  el('nav').innerHTML=s;
  el('meter').textContent=total+' of 72 problems solved';
  const bg=backgrounds.find(b=>b[0]===state.background);
  el('bgnote').textContent='Examples: '+(bg?bg[1]:'everyday')+' · change';
  el('bar').value=total;
}
function reading(item,open=false){
  let [title,author,url,focus,activity]=item;
  return '<details class="reading" '+(open?'open':'')+'><summary>'+esc(title)+'</summary><p class="small">'+esc(author)+'</p><p>'+esc(focus)+'</p><p><strong>Try it.</strong> '+esc(activity)+'</p><p><a target="_blank" rel="noopener" href="'+esc(url)+'">Open reading ↗</a></p></details>';
}
function drawDemo(name,target){
  const [label,prompt,fields,render,opts={}]=demos[name];
  const controls=fields.map(([text,a,b,step,init],i)=>{
    let id=target+'-i'+i;
    if(Array.isArray(a))return '<label>'+text+'<select id="'+id+'">'+a.map((s,j)=>'<option value="'+j+'" '+(j===b?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>';
    return '<label for="'+id+'">'+text+'<output id="'+id+'-o" for="'+id+'"></output><input id="'+id+'" type="range" min="'+a+'" max="'+b+'" step="'+step+'" value="'+init+'"></label>';
  }).join('');
  el(target).innerHTML='<div class="spread"><span class="num">Try it</span><span class="row">'+(opts.play===undefined?'':'<button class="small primary" id="'+target+'-play">▶ Play</button>')+'<button class="small" id="'+target+'-reset">Reset</button></span></div><h3>'+label+'</h3><p>'+prompt+'</p><div class="controls">'+controls+'</div><div class="live" aria-live="polite" id="'+target+'-out"></div>';
  const inputs=fields.map((_,i)=>el(target+'-i'+i));
  const out=el(target+'-out');
  if(plots[name]){
    out.classList.add('draggable');
    if(out.insertAdjacentHTML)out.insertAdjacentHTML('beforebegin','<p class="small">Drag the ring or tap the grid. Use the sliders for keyboard control. Values snap to the slider steps and limits.</p>');
    connectPlot(name,fields,inputs,out,update);
  }
  function update(){
    inputs.forEach(inp=>{if(inp.type==='range')el(inp.id+'-o').textContent=inp.value});
    const values=inputs.map(inp=>Number(inp.value));
    out.innerHTML=withHandle(name,values,render(...values));
  }
  // Play walks one slider from its first to its last step. Touching that slider stops it.
  let timer=null;
  const playButton=opts.play===undefined?null:el(target+'-play');
  const stop=()=>{if(timer===null)return;clearInterval(timer);timer=null;playButton.textContent='▶ Play'};
  if(playButton)playButton.onclick=()=>{
    const step=inputs[opts.play];
    if(timer!==null)return stop();
    if(+step.value>=+step.max)step.value=step.min;
    update();
    playButton.textContent='❚❚ Pause';
    timer=setInterval(()=>{
      if(!step.isConnected||+step.value>=+step.max)return stop();
      step.value=+step.value+1;update();
      if(+step.value>=+step.max)stop();
    },3200);
  };
  inputs.forEach((inp,i)=>inp.addEventListener('input',()=>{if(i===opts.play)stop();update()}));
  el(target+'-reset').onclick=()=>{stop();inputs.forEach((inp,i)=>inp.value=Array.isArray(fields[i][1])?fields[i][2]:fields[i][4]);update()};
  update();
}
// A new learner has opened no lesson and solved nothing yet.
const fresh=()=>state.last===1&&!Object.keys(state.solved).length;
function home(){
  el('page').setAttribute('data-group',0);
  el('page').innerHTML='<div class="cover"><div><div class="num">From Algebra I · 18 lessons</div><h1>Math for reading a model</h1><p class="lead">Start with two numbers. Work up to measuring how one part of a trained model changes its answer.</p></div>'+
    '<svg viewBox="0 0 216 196" aria-hidden="true"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#c6d8cf"/></pattern></defs><rect x="10" y="6" width="195" height="184" rx="10" fill="url(#grid)"/><path d="M15 160H201M40 184V12" stroke="#87a398" stroke-width="2"/><path d="M40 160L160 40L180 160Z" fill="#d1e9db" opacity=".65"/><path d="M40 160L160 40M143 40H160V57" stroke="#006a55" stroke-width="4" fill="none"/><path d="M40 160H180L168 148M180 160L168 172" stroke="#b8471a" stroke-width="4" fill="none"/><path d="M160 40L180 160" stroke="#496568" stroke-width="2" stroke-dasharray="5 6"/></svg></div>'+
    '<div class="row"><a class="btn primary" href="'+(fresh()?'#intro':lessonLink(state.last))+'">'+(fresh()?'Start with 00 · What is an LLM?':state.last===1?'Start lesson 01':'Resume lesson '+pad(state.last))+'</a><a class="btn" href="first-experiment/first-experiment.html">Patch a head ↗</a></div>'+
    '<section class="picker"><h2>What’s your background? <span class="small">(optional)</span></h2><p>The course explains each method with an everyday example. If you prefer, pick a background and the examples come from your field instead. You can change it at any time, and it is saved with your progress.</p>'+
    '<div class="choices" role="group" aria-label="Your background">'+backgrounds.map(([id,name,desc])=>'<button class="choice" id="bg-'+id+'" aria-pressed="'+(state.background===id)+'"><strong>'+name+'</strong><span>'+desc+'</span></button>').join('')+'</div>'+
    (state.background?analogy('blackbox'):'')+'</section>'+
    '<h2>Your first 25 minutes</h2><p>Take a sheet of paper. For two lists of equal length, multiply matching entries, then add the products. That is a dot product. This short exercise uses it to choose a winner.</p>'+
    '<ol><li><strong>5 minutes.</strong> Write down the state [3, 4]. The two scoring rows are [2, −1] and [1, 1].</li><li><strong>10 minutes.</strong> Score each row by hand. For the first, calculate 2 × 3 + (−1) × 4. Now set the second state entry to zero. Which row wins?</li><li><strong>10 minutes.</strong> Check with the sliders. Make up another pair of scores. Can you explain which part of the input changed the decision?</li></ol>'+
    '<section class="interactive" id="demo"></section>'+
    '<h2>Build, train and test a tiny model</h2><p>After lesson 6, try the <a href="first-experiment/workshop.html">16-weight challenge</a>. After lesson 12, <a href="first-experiment/workshop.html#training">replay the training run</a>. Then <a href="first-experiment/first-experiment.html">patch a head</a> to see which one changes the answer.</p>'+
    '<p class="small">For a visual route, follow the 3Blue1Brown chapters alongside lessons 3–13. Start the optional ARENA coding exercises in lesson 6. Explore GPT-2 in lesson 15 and browse features in lesson 16. All links are in the <a href="#readings">reading guide</a>.</p>'+
    '<h2>A schedule you can adjust</h2><p>Try three 35–45 minute sessions each week. Use the first two for one lesson each. In the third, close your notes, redo one problem from each and tackle the weekly check. Spend an extra session on matrix multiplication or projections whenever you need it.</p>'+
    '<table><thead><tr><th>Week</th><th>Lessons</th><th>Check without notes</th></tr></thead><tbody>'+
    ['Decode a weighted sum and its notation.','Explain why high cosine can hide a large change.','Multiply two matrices and verify the shape.','Change basis and remove one direction.','Compare an eigenvalue with a singular value.','Estimate one slope and make a loss smaller.','Trace a gradient and average paired effects.','Compare two output distributions.','Evaluate an ablation and limit the claim.'].map((s,i)=>'<tr><td>'+(i+1)+'</td><td><a href="#lesson-'+(2*i+1)+'">'+pad(2*i+1)+'</a> · <a href="#lesson-'+(2*i+2)+'">'+pad(2*i+2)+'</a></td><td>'+s+'</td></tr>').join('')+'</tbody></table>'+
    '<h2>How to study</h2><p>Try each calculation before opening the hint. Aim to solve at least three of four without help and explain the last question. Revisit missed questions two days later. The reading links are optional. Start with the <a href="#readings">visual circuits article</a> alongside lesson 1. When you finish, <a href="#further">go further</a> with books, videos, tools and current research.</p>'+
    '<div class="box"><h3>Course files</h3><p><a href="math/Workbook.html">Workbook</a> · <a href="math/Solutions.html">Worked solutions</a> · <a href="first-experiment/README.html">Four-week research plan</a> · <a href="case-study/README.html">Qwen case study</a></p><p class="small">The course and the workshop work offline. Online readings are optional. '+(storageOK?'Progress is saved in this browser when local file storage is available. Moving this file or clearing site data may reset it.':'Browser storage is unavailable. Progress lasts for this open page.')+'</p></div>';
  backgrounds.forEach(([id])=>el('bg-'+id).onclick=()=>{state.background=id;save();navigation(0);home()});
  drawDemo('matrix','demo');
}
function readPage(){
  el('page').setAttribute('data-group',0);
  el('page').innerHTML='<div class="num">Companion library · '+chapters.reduce((n,c)=>n+c.reads.length,0)+' entries</div><h1>Read with a question</h1><p class="lead">Begin with the pictures in Zoom In. Keep the glossary close. Come back to each later paper after its matching lesson.</p><p>All reading links open online. The prompts and lesson notes are available offline.</p>'+
    chapters.map((c,i)=>!c.reads.length?'':'<h2><a href="#lesson-'+(i+1)+'">'+pad(i+1)+' · '+esc(c.title)+'</a></h2>'+c.reads.map(item=>reading(item,true)).join('')).join('');
}
function furtherPage(){
  el('page').setAttribute('data-group',0);
  const sections=[...new Set(further.map(f=>f[0]))];
  el('page').innerHTML='<div class="num">After the course · '+further.length+' picks</div><h1>Go further</h1><p class="lead">Books, videos, tools and current research for when you finish, or whenever one lesson makes you want more.</p>'+
    '<p>Each pick says what it adds and gives one thing to try. The tag shows the kind of activity: <span class="kind">Read</span> <span class="kind">Watch</span> <span class="kind">Explore</span> <span class="kind">Build</span></p>'+
    sections.map(g=>'<h2>'+esc(g)+'</h2><div class="further">'+further.filter(f=>f[0]===g).map(([,kind,title,author,url,focus,activity])=>
      '<article class="pick"><span class="kind">'+esc(kind)+'</span><h3><a target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(title)+' ↗</a></h3><p class="small">'+esc(author)+'</p><p>'+esc(focus)+'</p><p><strong>Try it.</strong> '+esc(activity)+'</p></article>').join('')+'</div>').join('');
}
function parseAnswer(s){
  const chunks=s.trim().replace(/[−–]/g,'-').replace(/^\[|\]$/g,'').split(/\s*[,;]\s*|\s+/);
  return chunks.map(chunk=>{
    const parts=chunk.split('/');
    if(parts.length>2||parts.some(x=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(x)))return NaN;
    return Number(parts[0])/Number(parts[1]??1);
  });
}
function checkAnswer(input,expected){
  const values=parseAnswer(input);
  if(values.some(x=>!Number.isFinite(x)))return 'Use a decimal or a fraction with a nonzero denominator.';
  if(values.length!==expected.length)return 'Enter '+expected.length+' number'+(expected.length===1?'.':'s in order, separated by commas.');
  const parts=input.trim().replace(/^\[|\]$/g,'').split(/\s*[,;]\s*|\s+/);
  if(values.every((x,i)=>{
    const target=expected[i];
    if(Math.abs(x-target)<1e-10)return true;
    if(parts[i].includes('/'))return false;
    const places=(parts[i].split('.')[1]||'').length;
    return places>=3 && places<=10 && Math.abs(x-target)<=0.5*10**(-places)+1e-12;
  }))return '';
  return 'Try again. Check the signs and keep extra digits until the final step.';
}
function analogy(key){
  const i=Math.max(0,backgrounds.findIndex(b=>b[0]===state.background)),[gloss,...texts]=analogies[key];
  // With no choice made, everyday examples are the quiet default: no prompt to choose.
  return '<div class="tip analogy"><div class="num">'+(state.background?'In your terms · '+esc(backgrounds[i][1]):'In everyday terms')+'</div><p><strong>'+esc(gloss)+'</strong></p><p>'+esc(texts[i])+'</p></div>';
}
function bodyHTML(lines){
  return lines.map(s=>{
    if(s.startsWith('## '))return '<h2>'+esc(s.slice(3))+'</h2>';
    if(s.startsWith('= '))return '<div class="formula">'+esc(s.slice(2))+'</div>';
    if(s.startsWith('> '))return '<div class="tip">'+esc(s.slice(2))+'</div>';
    if(s.startsWith('@ '))return '<section class="interactive" id="demo"></section>';
    if(s.startsWith('% '))return analogy(s.slice(2));
    return '<p>'+esc(s)+'</p>';
  }).join('');
}
// Lesson 00 has no checked problems; it explains what the course is for.
function intro(){
  el('page').setAttribute('data-group',0);
  el('page').innerHTML='<div class="num">Before you start · 00</div><h1>'+esc(introLesson.title)+'</h1><p class="lead">'+esc(introLesson.goal)+'</p>'+bodyHTML(introLesson.body)+
    '<div class="end"><a href="#start">← Start here</a><a class="btn primary" href="#lesson-1">Lesson 01 →</a></div>';
  drawDemo(introLesson.body.find(s=>s.startsWith('@ ')).slice(2),'demo');
}
function lesson(n){
  const c=chapters[n-1];
  state.last=n;save();
  const html=bodyHTML(c.body);
  const rotate=n===9?'<section class="interactive"><div class="num">Explore further</div><h3>Rotate an input of length 2</h3><p>Start on the positive x-axis. Turn counterclockwise. Find where the two arrows line up. Compare the stretch a quarter turn later.</p><label>Angle in degrees<input id="angle" type="range" min="0" max="360" value="0"></label><button id="align">Next alignment →</button><div class="live" id="rotation" aria-live="polite"></div></section>':'';
  const problems=c.problems.map((p,i)=>{
    let id=n+'-'+i,done=state.solved[id];
    return '<form id="form'+i+'" class="problem '+(done?'done':'')+'"><label for="q'+i+'"><span class="num" id="label'+i+'">Problem '+(i+1)+(done?' · Solved':'')+'</span>'+esc(p.q)+'</label><div class="row"><input required id="q'+i+'" spellcheck="false" autocomplete="off" placeholder="'+(p.a.length===1?'Your answer':p.a.length+' numbers, separated by commas')+'"><button class="primary" type="submit">Check</button></div><div class="feedback" role="status" id="msg'+i+'"></div>'+
       '<details><summary>Hint</summary><p>'+esc(p.hint)+'</p></details><details><summary>Worked solution</summary><p>'+esc(p.answer)+'</p></details></form>';
  }).join('');
  let grouping=Object.entries(groups).filter(g=>+g[0]<=n).pop()[1];
  const journey='<div class="journey" role="navigation" aria-label="All lessons">'+chapters.map((_,i)=>'<a href="'+lessonLink(i+1)+'" data-group="'+groupOf(i+1)+'" title="'+pad(i+1)+' · '+esc(navNames[i])+'" class="'+(i+1===n?'here':lessonCount(i+1)===4?'done':lessonCount(i+1)?'some':'')+'"><span>'+pad(i+1)+'</span></a>').join('')+'</div>';
  el('page').setAttribute('data-group',groupOf(n));
  el('page').innerHTML=journey+'<div class="num">'+grouping+' · '+pad(n)+' of 18</div><h1>'+esc(c.title)+'</h1><p class="lead">'+esc(c.goal)+'</p>'+html+rotate+
    (n===6?'<p><a href="first-experiment/workshop.html">Build the lookup by hand →</a> Set the matrices before inspecting trained weights.</p>':'')+
    (n===12?'<p><a href="first-experiment/workshop.html#training">Follow 900 gradient updates →</a> Compare the loss and the number of correct answers.</p>':'')+
    (n===18?'<p><a href="first-experiment/first-experiment.html">Open the attention experiment →</a></p><p>Finished the course? <a href="#further">See where to go next →</a></p>':'')+
    '<h2>Check your work</h2><p class="small">Use decimals or fractions. Separate coordinates with commas. For approximate answers, give at least three decimal places. An opened solution does not add to your score.</p>'+problems+
    '<div class="box"><div class="num">Explain it</div><h3>'+esc(c.reflect)+'</h3><details><summary>Compare your explanation</summary><p>'+esc(c.explain)+'</p></details></div>'+
    (n===4?'<p><a href="case-study/layers.svg">See the actual layer comparison chart ↗</a></p>':'')+
    (c.reads.length?'<h2>Read alongside this lesson</h2>'+c.reads.map(item=>reading(item)).join(''):'')+
    '<h2>Before you move on</h2><p>'+tasks[n-1]+'</p><div class="end"><a href="'+(n===1?'#intro':lessonLink(n-1))+'">← '+(n===1?'00 · What is an LLM?':'Previous lesson')+'</a><a class="btn primary" href="'+(n===18?'first-experiment/first-experiment.html':lessonLink(n+1))+'">'+(n===18?'Open the experiment ↗':'Lesson '+pad(n+1)+' →')+'</a></div>';
  if(n===9)setupSweep();
  drawDemo(c.body.find(s=>s.startsWith('@ ')).slice(2),'demo');
  c.problems.forEach((p,i)=>{
    el('form'+i).onsubmit=e=>{
      e.preventDefault();
      const error=checkAnswer(el('q'+i).value,p.a),msg=el('msg'+i);
      msg.className='feedback'+(error?'':' ok');
      msg.textContent=error||'Correct. '+p.answer;
      if(!error){
        state.solved[n+'-'+i]=true;save();navigation(n);
        el('form'+i).classList.add('done');
        el('label'+i).textContent='Problem '+(i+1)+' · Solved';
      }
    };
  });
}
function closeMenu(){el('outline').classList.remove('open');el('menu').setAttribute('aria-expanded','false')}
function render(){
  const h=location.hash.slice(1),n=/^lesson-\d+$/.test(h)?Number(h.slice(7)):0;
  closeMenu();
  navigation(h==='readings'?-1:h==='intro'||h==='further'?h:n);
  if(n>=1&&n<=chapters.length)lesson(n);else if(h==='readings')readPage();else if(h==='intro')intro();else if(h==='further')furtherPage();else home();
  el('page').focus({preventScroll:true});
  window.scrollTo(0,0);
  document.title=el('page').querySelector('h1').textContent+' · Mechinterp';
  const selected=el('nav').querySelector('[aria-current]');
  if(selected)el('outline').scrollTop=Math.max(0,selected.offsetTop-185);
}
el('menu').onclick=()=>{const show=el('outline').classList.toggle('open');el('menu').setAttribute('aria-expanded',String(show))};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
el('nav').onclick=closeMenu;
window.addEventListener('hashchange',render);
render();
