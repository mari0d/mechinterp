// Shared page frame for the course and the side tutorials: drawing helpers, saved
// settings (progress and background), analogies, lesson body markup and the widget player.
const f=(x,n=3)=>String(Number(x.toFixed(n))).replace('-','−');
const pair=(x,y)=>'['+f(x)+', '+f(y)+']';
const pct=x=>f(100*x,2)+'%';
const read=(...lines)=>'<div class="readout">'+lines.map(line=>'<span>'+line+'</span>').join('')+'</div>';
const note=s=>'<p>'+s+'</p>';
const teal='#006a55', rust='#b8471a', blue='#425aa2';
function bars(rows){
  return rows.map(([name,v,color=teal])=>'<div class="barrow"><span>'+name+'</span><div class="track"><div class="fill" style="background:'+color+';width:'+pct(v)+'"></div></div><span>'+pct(v)+'</span></div>').join('');
}
const plum='#84477c', ink='#172d32', grey='#95a9a5';
const svg=(w,h,label,body)=>'<svg class="graph" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'" font-size="13" font-family="ui-monospace,Consolas,monospace">'+body+'</svg>';
const tip=(x,y,angle,color)=>'<path d="M0 0L-9 -4L-9 4Z" fill="'+color+'" transform="translate('+x+' '+y+') rotate('+angle+')"/>';
const label=(x,y,t,extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" '+extra+'>'+t+'</text>';
const sig=s=>1/(1+Math.exp(-s));
const dot=(a,b)=>a.reduce((total,x,i)=>total+x*b[i],0);
const el=id=>document.getElementById(id);
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const key='mechinterp-math-v1';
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
function analogy(key){
  const i=Math.max(0,backgrounds.findIndex(b=>b[0]===state.background)),[gloss,...texts]=analogies[key];
  // With no choice made, everyday examples are the quiet default: no prompt to choose.
  return '<div class="tip analogy"><div class="num">'+(state.background?'In your terms · '+esc(backgrounds[i][1]):'In everyday terms')+'</div><p><strong>'+esc(gloss)+'</strong></p><p>'+esc(texts[i])+'</p></div>';
}
// separate=true gives each widget its own id, for pages with more than one widget.
function bodyHTML(lines,separate=false){
  return lines.map(s=>{
    if(s.startsWith('## '))return '<h2>'+esc(s.slice(3))+'</h2>';
    if(s.startsWith('= '))return '<div class="formula">'+esc(s.slice(2))+'</div>';
    if(s.startsWith('> '))return '<div class="tip">'+esc(s.slice(2))+'</div>';
    if(s.startsWith('@ '))return '<section class="interactive" id="'+(separate?'w-'+s.slice(2):'demo')+'"></section>';
    if(s.startsWith('% '))return analogy(s.slice(2));
    return '<p>'+esc(s)+'</p>';
  }).join('');
}
