// Each activity consists of labelled controls and a pure display function.
const f=(x,n=3)=>String(Number(x.toFixed(n))).replace('-','−');
const pair=(x,y)=>'['+f(x)+', '+f(y)+']';
const pct=x=>f(100*x,2)+'%';
const read=(...lines)=>'<div class="readout">'+lines.map(line=>'<span>'+line+'</span>').join('')+'</div>';
const note=s=>'<p>'+s+'</p>';
const teal='#006a55', rust='#b8471a', blue='#425aa2';
function bars(rows){
  return rows.map(([name,v,color=teal])=>'<div class="barrow"><span>'+name+'</span><div class="track"><div class="fill" style="background:'+color+';width:'+pct(v)+'"></div></div><span>'+pct(v)+'</span></div>').join('');
}
function vectorPlot(lines,legend,r=7){
  const X=x=>225+x*116/r,Y=y=>136-y*116/r;
  let body='';
  for(let i=-r;i<=r;i++){
    body+='<path d="M'+X(i)+' 20v232 M109 '+Y(i)+'h232" stroke="'+(i?'#e2e9e6':'#95a9a5')+'"/>';
  }
  body+='<text x="345" y="140">x</text><text x="222" y="14">y</text>';
  for(const [x,y,color,bx=0,by=0] of lines){
    let angle=Math.atan2(-y+by,x-bx)*180/Math.PI;
    body+='<path d="M'+X(bx)+' '+Y(by)+' L'+X(x)+' '+Y(y)+'" stroke="'+color+'" stroke-width="2.8"/>';
    if(x!==bx||y!==by)body+='<path d="M0 0L-10 -4L-10 4Z" fill="'+color+'" transform="translate('+X(x)+' '+Y(y)+') rotate('+angle+')"/>';
  }
  return '<svg class="graph" viewBox="0 0 450 270" role="img" aria-label="'+legend+'">'+body+'</svg>'+note(legend);
}
function curve(x,h){
  const X=t=>220+34*t,Y=t=>226-6*t;
  const path=Array.from({length:121},(_,i)=>{let v=-6+i/10;return (i?'L':'M')+X(v)+' '+Y(v*v)}).join(' ');
  return '<svg class="graph" viewBox="0 0 440 249" role="img" aria-label="The tangent to the square function and a slope between two points">'+
    '<path d="M12 226H428 M220 10V236" stroke="#9fada9"/><path d="'+path+'" stroke="'+teal+'" stroke-width="3" fill="none"/>'+
    '<path d="M'+X(x-2)+' '+Y(x*x-4*x)+' L'+X(x+2)+' '+Y(x*x+4*x)+'" stroke="'+blue+'" stroke-width="2"/>'+
    '<path d="M'+X(x)+' '+Y(x*x)+' L'+X(x+h)+' '+Y((x+h)**2)+'" stroke="'+rust+'" stroke-width="4"/>'+
    [[x,teal],[x+h,rust]].map(([v,col])=>'<circle cx="'+X(v)+'" cy="'+Y(v*v)+'" r="4.5" fill="'+col+'"/>').join('')+
    '<text x="13" y="21" fill="'+teal+'">y = x²</text><text x="420" y="243">x</text></svg>';
}
function calcKL(p,q){return p*Math.log(p/q)+(1-p)*Math.log((1-p)/(1-q))}
function signTail(n,k){
  let choose=1,tail=0;
  for(let i=0;i<=n;i++){
    if(i>=k)tail+=choose;
    choose=choose*(n-i)/(i+1);
  }
  return tail/(2**n);
}
const sig=s=>1/(1+Math.exp(-s));
const dot=(a,b)=>a.reduce((total,x,i)=>total+x*b[i],0);
function actualModel(seed,layout,choice){
  const m=models[seed], [scores,values,out]=m.weights;
  const a=scores.map(head=>sig(head[0][0]-head[0][1]));
  function heads(flip){
    const blue=[-1,-1];
    if(flip)blue[layout]=1;
    return values.map((w,h)=>dot(w,blue.map(x=>a[h]*x+(1-a[h]))));
  }
  const base=heads(false), donor=heads(true), current=base.slice();
  if(choice>0)current[(choice-1)%2]=choice<=2?0:donor[(choice-1)%2];
  const w=out.map(v=>v[layout]),s=dot(current,w),original=dot(base,w);
  return {a,w,base,current,s,original,kl:calcKL(sig(original),sig(s))};
}
const demos={
blend:['Mix the room values','Move Blue’s share. Predict which endpoint will give 40.',[['Blue share',0,100,5,75]],b=>{
  const x=b/100;
  return bars([['Blue',x],['Red',1-x,rust]])+read('20 × '+f(x)+' + 40 × '+f(1-x)+' = '+f(40-20*x));
}],
powers:['Undo an exponential','First set the exponent to zero. Then try a negative value.',[['Exponent x',-4,4,0.25,-1]],x=>read('exp(x) = '+f(Math.exp(x),5),'ln(exp(x)) = '+f(Math.log(Math.exp(x))))+note('Moving left shrinks the exponential. It stays positive.')],
vectors:['Add a residual update','Start from [3, 4]. Adjust the two components of the update.',[['Horizontal update',-5,4,1,-1],['Vertical update',-5,3,1,2]],(x,y)=>
  vectorPlot([[3,4,blue],[3+x,4+y,rust,3,4],[3+x,4+y,teal]],'Blue is the original state. Orange adds the update from its tip. Green gives the new state.')+read('New state '+pair(3+x,4+y),'Distance moved '+f(Math.hypot(x,y)))],
cosine:['Change angle or change length','Keep [3, 4] fixed. Try [4, −3], then [−3, −4] and finally [0, 0].',[['Second vector x',-6,6,1,4],['Second vector y',-6,6,1,-3]],(x,y)=>{
  const d=3*x+4*y,n=Math.hypot(x,y);
  return vectorPlot([[3,4,blue],[x,y,rust]],'Blue shows [3, 4]. Orange shows '+pair(x,y)+'.')+
    read('Dot product '+f(d),'Cosine '+(n?f(d/(5*n),5):'undefined for a zero vector'),'Distance '+f(Math.hypot(x-3,y-4)));
}],
matrix:['Change the winning score','Keep the first entry at 3 and move the second from 4 to 0. Where do the two scores tie?',[['First coordinate',-5,5,1,3],['Second coordinate',-5,5,0.5,4]],(a,b)=>{
  let u=2*a-b,v=a+b;
  return read('[2, −1] · '+pair(a,b)+' = '+f(u),'[1, 1] · '+pair(a,b)+' = '+f(v),'Gap '+f(u-v)+'   ·   '+(u===v?'Tie':u>v?'First row wins':'Second row wins'))+note('The gap is x − 2y. At x = 3 the scores tie when y = 1.5.');
}],
product:['Trace one entry','Use A = [[1, 2], [3, 4]] and B = [[2, 0], [1, 1]]. Predict an entry, then switch the order.',[['Order',['AB','BA'],0],['Row',['1','2'],0],['Column',['1','2'],0]],(swap,i,j)=>{
  let a=[[1,2],[3,4]],b=[[2,0],[1,1]];
  if(swap)[a,b]=[b,a];
  let r=a[i],c=b.map(v=>v[j]);
  return read('Row '+pair(...r)+' · column '+pair(...c),r[0]+' × '+c[0]+' + '+r[1]+' × '+c[1]+' = '+dot(r,c));
}],
basis:['Two descriptions of one arrow','Choose amounts of [1, 1] and [1, −1]. Try making the point [0, 4].',[['Amount a',-3,3,0.5,3],['Amount b',-3,3,0.5,2]],(a,b)=>
  vectorPlot([[a,a,blue],[a+b,a-b,rust,a,a],[a+b,a-b,teal]],'Blue moves along the first basis direction. Orange moves along the second. Green shows the total.')+read('New coordinates '+pair(a,b),'Usual coordinates '+pair(a+b,a-b))],
projection:['Take an arrow apart','Move the endpoint. The green component must stay on the diagonal.',[['x',-5,5,1,4],['y',-5,5,1,2]],(x,y)=>{
  let k=(x+y)/2;
  return vectorPlot([[x,y,blue],[k,k,teal],[x,y,rust,k,k]],'Blue is the state. Green is the projection onto [1, 1]. Orange shows the perpendicular remainder.')+
    read('Projected '+pair(k,k),'Remainder '+pair(x-k,y-k),'Remainder · [1, 1] = '+f(x+y-2*k));
}],
eigen:['Find a direction that stays on its line','Use A = [[3, 1], [1, 3]]. Try setting x and y equal, then opposite.',[['Input x',-2,2,0.5,1],['Input y',-2,2,0.5,0]],(x,y)=>{
  let a=3*x+y,b=x+3*y;
  return vectorPlot([[a,b,rust],[x,y,blue]],'Blue shows the input. Orange shows the transformed arrow.',9)+read('Ax = '+pair(a,b),!x&&!y?'Zero is excluded':x===y?'Eigenvalue 4':x===-y?'Eigenvalue 2':'Direction changed');
}],
svd:['Watch the SVD in three steps','Follow A = [[0, 3], [2, 0]]. Switch off the smaller stretch and watch the error.',[['Input x',-4,4,1,4],['Input y',-4,4,1,1],['Directions',['Keep both','Keep only the largest'],0]],(x,y,drop)=>{
  const a=3*y,b=drop?0:2*x;
  return read('Input '+pair(x,y)+' → Vᵀ swaps axes → '+pair(y,x),'Σ scales by '+pair(3,drop?0:2)+' → '+pair(a,b),'U is identity → '+pair(a,b),'Error length '+f(Math.abs(2*x-b)))+
    vectorPlot([[3*y,2*x,blue],[a,b,rust]],'Blue is the exact output. Orange is your reconstruction. They overlap when the result is exact.',13);
}],
slope:['Shrink the step','Orange is the line between two points on the curve. Move h toward zero to approach the blue tangent.',[['Input x',-4,4,0.5,3],['Step h',0.01,2,0.01,1]],(x,h)=>curve(x,h)+read('Two-point slope '+f(2*x+h),'Derivative at x '+f(2*x),'Slope error '+f(h))],
gradient:['Try a training step','For loss (w − 3)², try learning rates 0.25, 0.5, 1 and 1.5.',[['Starting w',-2,8,0.5,1],['Learning rate',0,1.5,0.05,0.25]],(w,rate)=>{
  let g=2*(w-3),u=w-rate*g;
  return read('Gradient '+f(g)+'   ·   Next w '+f(u),'Loss '+f((w-3)**2)+' → '+f((u-3)**2))+note(u===3?'At the minimum.':Math.abs(u-3)>Math.abs(w-3)?'The update made the loss worse. Try a smaller rate.':'Compare your distance from w = 3 before and after the step.');
}],
chain:['Test the linear approximation','Start at h = 4. Compare a small patch with a full ablation.',[['New activation',0,6,0.1,3.9],['Readout',['Square h²','Linear 3h + 1'],0]],(v,linear)=>{
  let d=(v-4)*(linear?3:8),actual=linear?3*(v-4):v*v-16;
  return read('Predicted change '+f(d),'Measured change '+f(actual),'Absolute error '+f(Math.abs(actual-d)));
}],
expectation:['Vary the chance of a helpful patch','The two possible changes are +4 and −2. Which probability gives an expected change of zero?', [['Probability of +4',0,1,0.01,0.75]],p=>{
  let mu=6*p-2,v=p*(4-mu)**2+(1-p)*(-2-mu)**2;
  return read('Expected change '+f(mu),'Variance '+f(v),'Standard deviation '+f(Math.sqrt(v)))+note('At a probability of one third, gains and losses balance in expectation.');
}],
softmax:['Make scores compete','Start with logits [0, 1, 2]. Does adding a shared offset affect any probability?', [['Temperature',0.2,3,0.1,1],['Shared offset',0,1000,10,0]],(t,k)=>{
  let z=[k,1+k,2+k],u=z.map(s=>Math.exp((s-z[2])/t)),s=u.reduce((a,b)=>a+b,0);
  return bars(u.map((v,i)=>['Score '+z[i],v/s,[blue,rust,teal][i]]))+read('Log probability of the top token '+f(-Math.log(s),5));
}],
kl:['Compare distributions in both directions','The remaining probability belongs to token B. Make both sliders equal, then swap their positions.',[['Original P(A)',0.01,0.99,0.01,0.8],['Ablated Q(A)',0.01,0.99,0.01,0.5]],(p,q)=>
  bars([['P(A)',p,blue],['Q(A)',q,rust]])+read('KL(P ‖ Q) = '+f(calcKL(p,q),6)+' nats','KL(Q ‖ P) = '+f(calcKL(q,p),6)+' nats','Log probability change for A = '+f(Math.log(q/p),5))],
signs:['Count extreme outcomes','Hold the number of independent non-ties at eight and compare seven positives with six. The one-sided test asks about excess positive signs.',[['Number of non-ties',1,20,1,8],['Positive signs',0,20,1,7]],(n,k)=>{
  if(k>n)return read('Positive signs cannot exceed the number of non-ties. Reduce the second slider.');
  let p=signTail(n,k),both=Math.min(1,2*signTail(n,Math.max(k,n-k)));
  return read('At least '+k+' positives out of '+n,'One-sided p = '+f(p,8),'Two-sided p = '+f(both,8),'Equally likely sign strings '+2**n);
}],
capstone:['Ablate or patch the trained model','The input is Blue. Try both heads, change the layout and retest. This calculation uses the actual model weights.',[['Seed',['0','1','2','3','4','5'],2],['Layout',['Classroom','Theatre'],1],['Intervention',['None','Zero head 1','Zero head 2','Patch head 1','Patch head 2'],1]],(seed,c,k)=>{
  const m=actualModel(seed,c,k);
  return bars([['Old P(40)',sig(m.original),blue],['New P(40)',sig(m.s),rust]])+
    read('Head state '+pair(...m.current),'Score '+f(m.original,4)+' → '+f(m.s,4),'Score change '+f(m.s-m.original,4),'Forward KL '+f(m.kl,6)+' nats','Prediction '+(m.s>0?'40':'20')+' seats')+
    note('Start with the original score. Zeroing one head sets its output to 0. Patching uses the value from a table with Blue’s selected capacity changed to 40.');
}]
};
