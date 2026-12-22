const byId=id=>document.getElementById(id);
const dot=(v,w)=>v[0]*w[0]+v[1]*w[1];
const rooms=['Blue','Red'],layouts=['Classroom','Theatre'];
const tables=Array.from({length:16},(_,i)=>{
  const bits=[8,4,2,1].map(bit=>i&bit?1:-1);
  return [bits.slice(0,2),bits.slice(2)];
});
const held=new Set([1,4,11,14]);
const design=[1,0,0,1,1,0,0,1,1,0,0,1,1,0,0,1];
function unpack(flat){
  const rows=Array.from({length:8},(_,i)=>flat.slice(2*i,2*i+2));
  return {weights:[[rows.slice(0,2),rows.slice(2,4)],rows.slice(4,6),rows.slice(6)]};
}
const decision=x=>Math.abs(x)<1e-12?0:Math.sign(x);
function check(model){
  const misses=[];
  let train=0,test=0;
  tables.forEach((t,i)=>{
    for(let q=0;q<2;q++)for(let c=0;c<2;c++){
      if(decision(calculate(model,t,q,c).y)!==t[q][c])misses.push([i,q,c]);
      else if(held.has(i))test++;else train++;
    }
  });
  return {train,test,misses};
}
const groups=[
  ['1 · Attention scores',rooms,['H1 asks Blue','H1 asks Red','H2 asks Blue','H2 asks Red'],'Each row compares Blue with Red for a question. Higher scores give a room more attention. Equal scores average the rooms.'],
  ['2 · Read each column',layouts,['Head 1','Head 2'],'Each head multiplies the two mixed capacities by these weights and adds them. The result is its activation.'],
  ['3 · Combine the heads',layouts,['Head 1','Head 2'],'For the chosen layout, multiply each activation by the output weight in that column. Add the two contributions.']
];
let manual=Array(16).fill(0),training=false,timer=null,example=[3,0,1],misses=[];
function controls(){
  let i=0;
  byId('weights').innerHTML=groups.map(([title,cols,names,hint])=>{
    const rows=names.map(name=>'<span class="name">'+name+'</span>'+cols.map(col=>{
      const id='w'+i++;
      const attrs=' id="'+id+'" aria-label="'+title+', '+name+', '+col+'"';
      return training?'<output'+attrs+'></output>':'<input type="number" min="-5" max="5" step="0.1"'+attrs+'>';
    }).join('')).join('');
    return '<fieldset><legend>'+title+'</legend><div class="weights"><span></span><span>'+cols[0]+'</span><span>'+cols[1]+'</span>'+rows+'</div><small>'+hint+'</small></fieldset>';
  }).join('');
  if(!training)manual.forEach((x,i)=>{
    const cell=byId('w'+i);
    cell.value=x;
    cell.oninput=()=>{
      const v=cell.valueAsNumber;
      if(Number.isFinite(v))manual[i]=Math.min(5,Math.max(-5,v));
      else manual[i]=0;
      draw();
    };
    cell.onchange=()=>{cell.value=manual[i];draw()};
  });
}
const X=i=>43+i*440/900,Y=v=>128-v*150;
const line=trace.map(([v],i)=>(i?'L':'M')+X(i).toFixed(2)+' '+Y(v).toFixed(3)).join('');
function chart(step){
  const loss=trace[step][0];
  return '<svg viewBox="0 0 500 154" role="img" aria-label="Training loss '+loss.toFixed(6)+' at step '+step+'">'+
    '<g font-size="12" fill="#496568">'+[0,.3,.6].map(y=>'<text x="10" y="'+(Y(y)+4)+'">'+y+'</text><path d="M43 '+Y(y)+'H484" stroke="#c9dbd3"/>').join('')+
    [0,300,600,900].map(i=>'<text x="'+X(i)+'" y="149" text-anchor="middle">'+i+'</text>').join('')+'</g>'+
    '<path d="'+line+'" stroke="#006a55" stroke-width="2.8" fill="none"/><path d="M'+X(step)+' 12V128" stroke="#b8471a" stroke-dasharray="4 3"/>'+
    '<circle cx="'+X(step)+'" cy="'+Y(loss)+'" r="5" fill="#b8471a"/></svg>';
}
function draw(){
  const step=Number(byId('step').value),w=training?trace[step].slice(1):manual;
  if(training){
    byId('stepLabel').textContent='Step '+step+' / 900   ·   Loss '+trace[step][0].toFixed(6);
    byId('chart').innerHTML=chart(step);
    byId('prev').disabled=step===0;byId('next').disabled=step===900;
  }
  w.forEach((v,i)=>{
    const cell=byId('w'+i);
    if(training)cell.textContent=v.toFixed(3);
    cell.style.backgroundColor='rgba('+(v>0?'204,92,35':'66,90,162')+','+Math.min(.42,Math.abs(v)/8)+')';
  });
  const model=unpack(w),counts=check(model);
  misses=counts.misses;
  byId('stats').textContent=(64-misses.length)+'/64 correct · Training '+counts.train+'/48 · Held out '+counts.test+'/16';
  byId('miss').disabled=!misses.length;
  const [i,q,c]=example,t=tables[i],r=calculate(model,t,q,c);
  byId('case').textContent='Table '+(i+1)+' of 16 · '+(held.has(i)?'Held out':'Training')+' · '+rooms[q]+' / '+layouts[c];
  byId('cells').innerHTML=t.map((row,j)=>'<tr><th>'+rooms[j]+'</th>'+row.map((v,k)=>
    '<td><button data-cell="'+(2*j+k)+'" aria-pressed="'+(j===q&&k===c)+'">'+(v>0?40:20)+'</button></td>').join('')+'</tr>').join('');
  byId('wires').innerHTML=wiring(t,q,r.att.map(row=>row[0]),r.z,r.contrib);
  const d=decision(r.y);
  byId('verdict').textContent=(d===0?'Tie':d===t[q][c]?'Correct':'Miss')+' · Expected '+(t[q][c]>0?40:20)+' seats. Score '+r.y.toFixed(6)+'.';
}
function pause(){clearInterval(timer);timer=null;byId('play').textContent='Play'}
function go(step){
  byId('step').value=step;draw();
  if(step>=900)pause();
}
function mode(){
  pause();training=location.hash==='#training';
  for(const id of ['intro','reset'])byId(id).hidden=training;
  byId('timeline').hidden=!training;
  byId('title').textContent=training?'Watch the weights change':'Build a model by hand';
  byId('weightTitle').textContent=training?'Learned weights':'Your 16 weights';
  byId('key').textContent=(training?'Shown to three decimals. ':'Enter numbers from −5 to 5. ')+
    'Blue shading means negative, orange shading positive. Darker means larger magnitude.';
  byId('weightHelp').textContent=training?'Follow one weight from step 0 to 80. Which column does each head favor by magnitude?':'Your design stays in this tab while you switch modes. A blank counts as zero. Values outside the range are capped.';
  byId('reflection').textContent=training?'Compare steps 80 and 900. Both give 64 correct answers. The later model assigns higher confidence on average. Look for a negative read weight paired with a negative output weight. What happens when the two signs multiply?':'Try a table where the rooms disagree on both columns. Then choose one where they agree on only one column. Which error can an average of the two rooms hide?';
  const link=byId('continue');
  link.href=training?'first-experiment.html':'#training';
  link.textContent=training?'Patch a trained head →':'Watch training →';
  byId(training?'trainLink':'buildLink').setAttribute('aria-current','page');
  byId(training?'buildLink':'trainLink').removeAttribute('aria-current');
  controls();draw();window.scrollTo(0,0);
}
function boot(){
  byId('solution').onclick=()=>{manual=design.slice();controls();draw()};
  byId('reset').onclick=()=>{manual.fill(0);controls();draw()};
  byId('play').onclick=()=>{
    if(timer!==null){pause();return}
    if(+byId('step').value===900)go(0);
    byId('play').textContent='Pause';
    timer=setInterval(()=>go(+byId('step').value+1),40);
  };
  byId('step').oninput=()=>{pause();draw()};
  for(const button of document.querySelectorAll('[data-step]'))button.onclick=()=>{pause();go(+button.dataset.step)};
  byId('prev').onclick=()=>{pause();go(+byId('step').value-1)};
  byId('next').onclick=()=>{pause();go(+byId('step').value+1)};
  byId('cells').onclick=e=>{
    if(e.target.dataset.cell===undefined)return;
    const k=+e.target.dataset.cell;
    example=[example[0],Math.floor(k/2),k%2];draw();
    byId('cells').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  byId('miss').onclick=()=>{
    pause();
    if(!misses.length)return;
    const i=misses.findIndex(m=>m.join()===example.join());
    example=misses[(i+1)%misses.length];draw();
  };
  byId('another').onclick=()=>{example[0]=(example[0]+1)%16;draw()};
  byId('original').onclick=()=>{example=[3,0,1];draw()};
  window.addEventListener('hashchange',mode);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  mode();
}
