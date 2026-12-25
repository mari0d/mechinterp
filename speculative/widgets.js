// Widgets for the speculative decoding tutorial. Uses the shared helpers in math/frame.js.
// All probabilities are illustrative; the acceptance rule and the arithmetic are real.
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Each position lists [token, draft q, target p]. The first entry is the drafted token.
const specScenes=[
  {name:'Prose',context:'The cat sat on the',pos:[
    [[' mat',.6,.45],[' floor',.2,.3],[' sofa',.1,.15],[' rug',.1,.1]],
    [['.',.5,.55],[' and',.3,.25],[',',.2,.2]],
    [[' It',.5,.35],[' The',.3,.45],[' She',.2,.2]],
    [[' was',.6,.5],[' is',.2,.3],[' sat',.2,.2]]],
   bonus:[[' very',.4],[' soft',.35],[' old',.25]]},
  {name:'Code',context:'for i in range(',pos:[
    [['10',.5,.4],['n',.3,.35],['len',.2,.25]],
    [[')',.9,.95],[',',.1,.05]],
    [[':',.95,.97],[' :',.05,.03]],
    [['↵',.9,.92],[' #',.1,.08]]],
   bonus:[['⇥',.9],['↵',.1]]}
];
// Fixed random numbers so a round can be replayed; the last one picks from the leftover or bonus.
const specDraws=[[.31,.62,.88,.2,.5],[.81,.1,.5,.4,.5],[.2,.4,.3,.6,.3]];
function pick(dist,u){let c=0;for(const [t,w] of dist){c+=w;if(u<c)return t}return dist[dist.length-1][0]}
// One round of speculative decoding: returns a verdict per position and the tokens committed.
function specRound(scene,greedy,draws){
  const out=[],verdicts=[];
  for(const [i,cands] of scene.pos.entries()){
    const [tok,q,p]=cands[0],top=cands.reduce((a,b)=>b[2]>a[2]?b:a);
    const prob=greedy?(top[0]===tok?1:0):Math.min(1,p/q),kept=greedy?prob===1:draws[i]<prob;
    verdicts.push({tok,q,p,prob,u:draws[i],kept});
    if(kept){out.push([tok,'kept']);continue}
    const left=cands.map(([t,qq,pp])=>[t,Math.max(0,pp-qq)]),z=left.reduce((s,[,w])=>s+w,0);
    const fix=greedy?top[0]:pick(left.map(([t,w])=>[t,w/z]),draws[4]);
    out.push([fix,'fixed']);
    return {verdicts,out,left:left.map(([t,w])=>[t,w/z]),stop:i};
  }
  const bonus=greedy?scene.bonus.reduce((a,b)=>b[1]>a[1]?b:a)[0]:pick(scene.bonus,draws[4]);
  out.push([bonus,'bonus']);
  return {verdicts,out,stop:scene.pos.length};
}
// Output distribution of one speculative step, exactly: min(p, q) plus the leftover.
function specMix(p,q){
  const kept=p.map((pp,i)=>Math.min(pp,q[i])),extra=p.map((pp,i)=>Math.max(0,pp-q[i]));
  return {kept,extra,alpha:kept.reduce((a,b)=>a+b,0)};
}
function specSimulate(p,q,n,seed){
  const r=rng(seed),counts=p.map(()=>0),{extra}=specMix(p,q),z=extra.reduce((a,b)=>a+b,0);
  for(let t=0;t<n;t++){
    let u=r(),x=0,c=q[0];
    while(u>=c&&x<q.length-1)c+=q[++x];
    if(r()<Math.min(1,p[x]/q[x])){counts[x]++;continue}
    u=r()*z;x=0;c=extra[0];
    while(u>=c&&x<p.length-1)c+=extra[++x];
    counts[x]++;
  }
  return counts.map(c=>c/n);
}
const specExpected=(k,a)=>(1-a**(k+1))/(1-a);
const sup=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
const show=t=>esc(t).replace(/ /g,'·');
const demos={
specRound:['Step through one round','Four tokens are drafted, then checked in a single pass of the big model. Change the text, the decoding mode and the random draws, then replay.',
 [['Text',specScenes.map(s=>s.name+': “'+s.context+'”'),0],['Decoding',['Greedy','Sampling'],0],['Random draws',['Set A','Set B','Set C'],0],['Step',1,4,1,1]],(which,mode,set,step)=>{
  const scene=specScenes[which],greedy=mode===0,draws=specDraws[set],r=specRound(scene,greedy,draws),k=scene.pos.length;
  const col=i=>14+i*108,stage=step-1;
  let body='';
  scene.pos.forEach((cands,i)=>{
    const x=col(i),v=r.verdicts[i],gone=stage>=2&&(i>r.stop||(i===r.stop&&!v?.kept));
    body+='<g opacity="'+(gone&&i>r.stop?.35:1)+'">'+
      '<rect x="'+x+'" y="8" width="98" height="26" rx="6" fill="'+(stage>=2&&v&&i<=r.stop?(v.kept?'#e1f2ec':'#f8e4d8'):'#fff')+'" stroke="'+grey+'"/>'+
      label(x+49,26,show(cands[0][0]),'font-size="13" font-weight="650"')+
      label(x+49,50,'draft '+(i+1),'font-size="10" fill="#667876"');
    cands.forEach(([t,q,p],j)=>{
      const y=62+j*20;
      body+='<text x="'+(x+30)+'" y="'+(y+9)+'" text-anchor="end" font-size="10">'+show(t)+'</text>'+
        '<rect x="'+(x+34)+'" y="'+y+'" width="'+(60*q).toFixed(1)+'" height="6" fill="#b9cfc8"/>'+
        (stage>=1?'<rect x="'+(x+34)+'" y="'+(y+7)+'" width="'+(60*p).toFixed(1)+'" height="6" fill="'+teal+'"/>':'');
    });
    if(stage>=2&&i<=r.stop&&v){
      body+=label(x+49,160,greedy?(v.kept?'top choice':'not top'):'keep '+Math.round(100*v.prob)+'%','font-size="11"')+
        label(x+49,176,greedy?(v.kept?'✓ kept':'✗ rejected'):'draw '+v.u.toFixed(2)+(v.kept?' ✓':' ✗'),'font-size="11" font-weight="650" fill="'+(v.kept?teal:rust)+'"');
    }else if(stage>=2)body+=label(x+49,168,'discarded','font-size="11" fill="#667876"');
    body+='</g>';
  });
  const bx=col(k);
  body+='<rect x="'+bx+'" y="8" width="98" height="26" rx="6" fill="#fff" stroke="'+grey+'" stroke-dasharray="4 3"/>'+label(bx+49,26,stage>=1?'target':'?','font-size="12" fill="#667876"')+
    label(bx+49,50,'bonus','font-size="10" fill="#667876"');
  if(stage>=1)scene.bonus.forEach(([t,p],j)=>{const y=62+j*20;body+='<text x="'+(bx+30)+'" y="'+(y+9)+'" text-anchor="end" font-size="10">'+show(t)+'</text><rect x="'+(bx+34)+'" y="'+(y+7)+'" width="'+(60*p).toFixed(1)+'" height="6" fill="'+teal+'"/>'});
  body+='<text x="546" y="203" text-anchor="end" font-size="10" fill="#667876">· marks a space at the start of a token</text><rect x="14" y="196" width="10" height="6" fill="#b9cfc8"/>'+'<text x="30" y="203" font-size="10">draft q</text>'+(stage>=1?'<rect x="100" y="196" width="10" height="6" fill="'+teal+'"/><text x="116" y="203" font-size="10">target p</text>':'');
  const made=r.out.length,last=r.out[made-1];
  const text='<p class="readout"><span>'+esc(scene.context)+(stage>=3?r.out.map(([t,kind])=>'<b style="color:'+(kind==='kept'?teal:kind==='fixed'?rust:plum)+'">'+esc(t)+'</b>').join(''):'<b style="color:#95a9a5">'+scene.pos.map(c=>esc(c[0][0])).join('')+'</b>')+'</span></p>';
  const steps=[
    'Draft. The small model writes '+k+' tokens one after another. Each is fast because the model is small. The pale bars are its probabilities q at each position.',
    'Verify. The big model runs once over all '+k+' positions. That single pass gives its probabilities p (dark bars) at every position, plus one more position at the end: the bonus slot.',
    greedy?'Decide (greedy). Keep a drafted token only if it is the big model\'s top choice. Stop at the first one that is not.':
      'Decide (sampling). Keep each drafted token with probability min(1, p/q). To do that, draw a random number between 0 and 1 for each position and keep the token if the draw is below its keep chance. Stop at the first rejection; everything after it is discarded.',
    'Result. This round committed '+made+' token'+(made>1?'s':'')+' for one pass of the big model: '+r.out.filter(o=>o[1]==='kept').length+' drafted and kept, plus '+
      (last[1]==='bonus'?'the bonus token from the final slot (all drafts were kept)':'the big model\'s own token where the draft went wrong'+(greedy?' (its top choice)':', sampled from the leftover max(0, p − q)'))+'. Plain decoding would have committed 1.'
  ];
  return svg(560,210,'One speculative round, step '+step+' of 4.',body)+text+'<p class="step"><strong>Step '+step+' of 4 · </strong>'+steps[stage]+'</p>';
 },{play:3}],
specProof:['See why nothing changes','The big model wants A 50%, B 30%, C 20%. Make the draft as wrong as you like, then compare the output with the target.',
 [['Draft probability of A',0,1,.05,.7],['Draft probability of B',0,1,.05,.2]],(qa,qb)=>{
  const p=[.5,.3,.2],raw=[qa,qb,Math.max(0,1-qa-qb)],z=raw.reduce((a,b)=>a+b,0)||1,q=raw.map(v=>v/z);
  const {kept,extra,alpha}=specMix(p,q),sim=specSimulate(p,q,4000,7),H=150,base=206;
  let body='<path d="M30 '+base+'H530" stroke="'+ink+'"/>';
  ['A','B','C'].forEach((t,i)=>{
    const x=70+i*160,y1=base-H*kept[i],y2=y1-H*extra[i];
    body+='<rect x="'+(x-34)+'" y="'+(base-H*q[i])+'" width="30" height="'+(H*q[i]).toFixed(1)+'" fill="none" stroke="'+grey+'" stroke-dasharray="4 3"/>'+
      '<rect x="'+(x+4)+'" y="'+y1+'" width="44" height="'+(H*kept[i]).toFixed(1)+'" fill="'+teal+'"/>'+
      '<rect x="'+(x+4)+'" y="'+y2+'" width="44" height="'+(H*extra[i]).toFixed(1)+'" fill="'+plum+'"/>'+
      '<path d="M'+x+' '+(base-H*p[i])+'h52" stroke="'+rust+'" stroke-width="2.5"/>'+
      '<circle cx="'+(x+26)+'" cy="'+(base-H*sim[i])+'" r="4" fill="#fff" stroke="'+ink+'" stroke-width="1.5"/>'+
      label(x+8,base+18,t,'font-size="14" font-weight="650"')+label(x-19,base+18,'q','font-size="10" fill="#667876"');
  });
  const legend='<rect x="30" y="8" width="10" height="10" fill="'+teal+'"/><text x="46" y="17" font-size="11">kept from draft: min(p, q)</text>'+
    '<rect x="230" y="8" width="10" height="10" fill="'+plum+'"/><text x="246" y="17" font-size="11">from leftover: max(0, p − q)</text>'+
    '<path d="M30 32h12" stroke="'+rust+'" stroke-width="2.5"/><text x="46" y="36" font-size="11">target p</text>'+
    '<circle cx="236" cy="32" r="4" fill="#fff" stroke="'+ink+'"/><text x="246" y="36" font-size="11">4,000 simulated runs</text>';
  return svg(560,228,'Output of speculative sampling: kept and leftover parts stack up to the target probability.',legend+body)+
    read('Draft q = '+q.map(v=>pct(v)).join(' · ')+(qa+qb>1?'  (sliders add up to more than 1, so q is rescaled to sum to 1)':''),'Acceptance rate α = Σ min(p, q) = '+pct(alpha),'Output = '+kept.map((v,i)=>pct(v+extra[i])).join(' · ')+'  (target 50% · 30% · 20%)','Simulated = '+sim.map(v=>pct(v)).join(' · '))+
    note('However wrong the draft is, teal plus plum always reaches the orange target line. A worse draft only means more plum: more rejections, so less speedup, but the same output.');
 }],
specTimeline:['Race plain decoding against speculation','Both rows produce 24 tokens. Grey slivers are draft passes, teal blocks are big-model passes, and the number on each is how many tokens that pass committed.',
 [['Draft length k',1,8,1,4],['Acceptance rate α',.5,.95,.05,.8],['Draft cost c',.01,.3,.01,.05]],(k,a,c)=>{
  const r=rng(11),rounds=[];let made=0,time=0;
  while(made<24){let n=0;while(n<k&&r()<a)n++;n=Math.min(n+1,24-made);rounds.push(n);made+=n;time+=k*c+1}
  const total=Math.max(24,time),scale=500/total,y1=40,y2=104;
  let body='<text x="34" y="'+(y1+19)+'" text-anchor="end" font-size="11">plain</text><text x="34" y="'+(y2+19)+'" text-anchor="end" font-size="11">spec</text>';
  for(let i=0;i<24;i++)body+='<rect x="'+(40+i*scale).toFixed(1)+'" y="'+y1+'" width="'+Math.max(1,scale-1).toFixed(1)+'" height="28" fill="#b9cfc8"/>';
  let t=0;
  for(const n of rounds){
    for(let d=0;d<k;d++){body+='<rect x="'+(40+t*scale).toFixed(1)+'" y="'+(y2+8)+'" width="'+Math.max(1,c*scale-.5).toFixed(1)+'" height="12" fill="'+grey+'"/>';t+=c}
    body+='<rect x="'+(40+t*scale).toFixed(1)+'" y="'+y2+'" width="'+Math.max(1,scale-1).toFixed(1)+'" height="28" fill="'+teal+'"/>'+(scale>14?label(40+(t+.5)*scale,y2+19,'+'+n,'font-size="11" fill="#fff" font-weight="650"'):scale>6?label(40+(t+.5)*scale,y2-4,n,'font-size="9" fill="'+teal+'" font-weight="650"'):'');
    t+=1;
  }
  body+='<path d="M40 150H540" stroke="'+ink+'"/>'+label(290,168,'time (one plain step = one block)','font-size="11" fill="#667876"');
  const tpr=specExpected(k,a),speed=tpr/(1+c*k),sim=24/time;
  return svg(580,176,'Timelines of plain and speculative decoding for 24 tokens.',body)+
    read('Expected tokens per round = (1 − α'+sup(k+1)+') / (1 − α) = '+f(tpr,2),'Expected speedup = '+f(tpr,2)+' / (1 + '+f(c,2)+' × '+k+') = '+f(speed,2)+'×'+(speed<1?'  · slower than plain':''),'This run: '+rounds.length+' big passes instead of 24 · '+f(sim,2)+'×')+
    note(speed<1?'Slower than plain decoding: most guesses are thrown away, and the draft passes cost more than they save.':a>=.9?'With a reliable draft, longer guesses keep paying off. Draft cost c is a share of one big-model pass.':'Raise k with a low α: the extra guesses are mostly thrown away and the draft cost starts to dominate. Draft cost c is a share of one big-model pass.');
 }]
};
