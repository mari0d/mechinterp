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
const plum='#84477c', ink='#172d32', grey='#95a9a5';
const svg=(w,h,label,body)=>'<svg class="graph" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'" font-size="13" font-family="ui-monospace,Consolas,monospace">'+body+'</svg>';
const tip=(x,y,angle,color)=>'<path d="M0 0L-9 -4L-9 4Z" fill="'+color+'" transform="translate('+x+' '+y+') rotate('+angle+')"/>';
const label=(x,y,t,extra='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" '+extra+'>'+t+'</text>';
function vectorPlot(lines,legend,r=7,extra=''){
  const X=x=>gridCenter[0]+x*halfGrid/r,Y=y=>gridCenter[1]-y*halfGrid/r;
  let body='';
  for(let i=-r;i<=r;i++){
    body+='<path d="M'+X(i)+' 20v232 M109 '+Y(i)+'h232" stroke="'+(i?'#e2e9e6':'#95a9a5')+'"/>';
  }
  body+='<text x="345" y="140">x</text><text x="222" y="14">y</text>'+extra;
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
  return {a,w,base,donor,current,s,original,kl:calcKL(sig(original),sig(s))};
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
matrix:['Change the winning score','Keep the first entry at 3 and move the second from 4 to 0. Watch the green input cross the dashed tie line.',[['First coordinate',-5,5,1,3],['Second coordinate',-5,5,0.5,4]],(a,b)=>{
  let u=2*a-b,v=a+b;
  const X=x=>225+x*116/7,Y=y=>136-y*116/7,edge='M'+X(-7)+' '+Y(-3.5)+'L'+X(7)+' '+Y(3.5);
  const zones='<path d="'+edge+'V'+Y(-7)+'H'+X(-7)+'Z" fill="#dfe6f5" opacity=".75"/><path d="'+edge+'V'+Y(7)+'H'+X(-7)+'Z" fill="#f8e4d8" opacity=".75"/><path d="'+edge+'" stroke="'+ink+'" stroke-dasharray="6 5"/>';
  return vectorPlot([[2,-1,blue],[1,1,rust],[a,b,teal]],'Green is the input. Blue and orange are the two scoring rows. The first row wins in the blue region and the second row wins in the orange region. The dashed line marks a tie.',7,zones)+
    read('[2, −1] · '+pair(a,b)+' = '+f(u),'[1, 1] · '+pair(a,b)+' = '+f(v),'Gap '+f(u-v)+'   ·   '+(u===v?'Tie':u>v?'First row wins':'Second row wins'))+note('The gap is x − 2y. At x = 3 the scores tie when y = 1.5.');
}],
product:['Trace one entry','Use A = [[1, 2], [3, 4]] and B = [[2, 0], [1, 1]]. Predict the green entry, then switch the order.',[['Order',['AB','BA'],0],['Row',['1','2'],0],['Column',['1','2'],0]],(swap,i,j)=>{
  let a=[[1,2],[3,4]],b=[[2,0],[1,1]],names=['A','B'];
  if(swap){[a,b]=[b,a];names.reverse()}
  let r=a[i],c=b.map(v=>v[j]);
  const prod=a.map(row=>[0,1].map(k=>dot(row,b.map(v=>v[k]))));
  const grid=(m,x,name,hit,color)=>label(x+44,18,name,'font-weight="700"')+m.map((row,p)=>row.map((v,q)=>'<rect x="'+(x+44*q)+'" y="'+(28+44*p)+'" width="44" height="44" fill="'+(hit(p,q)?color:'#fff')+'" stroke="'+grey+'"/>'+label(x+22+44*q,55+44*p,v)).join('')).join('');
  return svg(430,126,'The highlighted row of the left matrix meets the highlighted column of the right matrix to make the green entry of the product',
    grid(a,20,names[0],p=>p===i,'#cfd9f0')+label(134,78,'×')+grid(b,160,names[1],(p,q)=>q===j,'#f5d5c3')+label(274,78,'=')+grid(prod,300,names.join(''),(p,q)=>p===i&&q===j,'#bfe3cf'))+
    read('Row '+pair(...r)+' · column '+pair(...c),r[0]+' × '+c[0]+' + '+r[1]+' × '+c[1]+' = '+dot(r,c));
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
svd:['Watch the SVD in three steps','Follow A = [[0, 3], [2, 0]]. Switch off the smaller stretch and watch the ellipse collapse.',[['Input x',-4,4,1,4],['Input y',-4,4,1,1],['Directions',['Keep both','Keep only the largest'],0]],(x,y,drop)=>{
  const a=3*y,b=drop?0:2*x,k=116/13;
  const shape='<circle cx="225" cy="136" r="'+4*k+'" fill="none" stroke="'+grey+'" stroke-dasharray="4 5"/>'+(drop?'<path d="M'+(225-12*k)+' 136h'+24*k+'" stroke="'+rust+'" stroke-width="5" opacity=".35"/>':'<ellipse cx="225" cy="136" rx="'+12*k+'" ry="'+8*k+'" fill="#f5d5c3" opacity=".45" stroke="'+rust+'"/>');
  return read('Input '+pair(x,y)+' → Vᵀ swaps axes → '+pair(y,x),'Σ scales by '+pair(3,drop?0:2)+' → '+pair(a,b),'U is identity → '+pair(a,b),'Error length '+f(Math.abs(2*x-b)))+
    vectorPlot([[3*y,2*x,blue],[a,b,rust],[x,y,teal]],'Green is the input. Blue is the exact output. Orange is your reconstruction. They overlap when the result is exact. The dashed circle marks inputs of length 4. Its image is the shaded ellipse or line. Your input may lie off the circle.',13,shape);
}],
slope:['Shrink the step','Orange is the line between two points on the curve. Move h toward zero to approach the blue tangent.',[['Input x',-4,4,0.5,3],['Step h',0.01,2,0.01,1]],(x,h)=>curve(x,h)+read('Two-point slope '+f(2*x+h),'Derivative at x '+f(2*x),'Slope error '+f(h))],
gradient:['Try a training step','For loss (w − 3)², try learning rates 0.25, 0.5, 1 and 1.5. Watch where the step lands on the curve.',[['Starting w',-2,8,0.5,1],['Learning rate',0,1.5,0.05,0.25]],(w,rate)=>{
  let g=2*(w-3),u=w-rate*g,L=t=>(t-3)**2;
  const X=t=>20+(t+8)*400/22,Y=v=>222-v*190/115;
  const path=Array.from({length:109},(_,i)=>{let t=-7.7+i/5;return (i?'L':'M')+X(t)+' '+Y(L(t))}).join(' ');
  const angle=Math.atan2(Y(L(u))-Y(L(w)),X(u)-X(w))*180/Math.PI;
  return svg(440,246,'The loss curve with the starting point, its tangent and the point reached after one step',
    '<path d="M12 '+Y(0)+'H428" stroke="#9fada9"/><path d="M'+X(3)+' 14V'+Y(0)+'" stroke="#9fada9" stroke-dasharray="4 5"/><path d="'+path+'" stroke="'+teal+'" stroke-width="3" fill="none"/>'+
    '<path d="M'+X(w-1.5)+' '+Y(L(w)-1.5*g)+'L'+X(w+1.5)+' '+Y(L(w)+1.5*g)+'" stroke="'+blue+'" stroke-width="2"/>'+
    (u===w?'':'<path d="M'+X(w)+' '+Y(L(w))+'L'+X(u)+' '+Y(L(u))+'" stroke="'+rust+'" stroke-width="2" stroke-dasharray="6 4"/>'+tip(X(u),Y(L(u)),angle,rust))+
    '<circle cx="'+X(w)+'" cy="'+Y(L(w))+'" r="6" fill="'+blue+'"/><circle cx="'+X(u)+'" cy="'+Y(L(u))+'" r="6" fill="'+rust+'"/>'+
    label(X(3),240,'w = 3')+'<text x="14" y="22" fill="'+teal+'">loss = (w − 3)²</text><text x="300" y="22" fill="'+blue+'">● start</text><text x="370" y="22" fill="'+rust+'">● next</text>')+
    read('Gradient '+f(g)+'   ·   Next w '+f(u),'Loss '+f(L(w))+' → '+f(L(u)))+note(u===3?'At the minimum.':Math.abs(u-3)>Math.abs(w-3)?'The update made the loss worse. Try a smaller rate.':'The blue line is the slope at the start. The step moves against it. Compare your distance from w = 3 before and after.');
}],
chain:['Test the linear approximation','Start at h = 4. Compare a small patch with a full ablation. The gap between the straight line and the curve is the error.',[['New activation',0,6,0.1,3.9],['Readout',['Square h²','Linear 3h + 1'],0]],(v,linear)=>{
  let slope=linear?3:8,s0=linear?13:16,S=h=>linear?3*h+1:h*h,d=(v-4)*slope,actual=S(v)-s0;
  const node=(x,t)=>'<circle cx="'+x+'" cy="44" r="27" fill="#fff" stroke="'+ink+'"/>'+label(x,49,t);
  const flow=svg(430,92,'Values flow forward from x to h to s. Slopes flow backward and multiply.',
    '<path d="M87 36H188M242 36H343" stroke="'+teal+'" stroke-width="2"/>'+tip(190,36,0,teal)+tip(345,36,0,teal)+
    '<path d="M343 54H242M188 54H87" stroke="'+rust+'" stroke-width="2"/>'+tip(240,54,180,rust)+tip(85,54,180,rust)+
    node(60,'x = 1')+node(215,'h = 4')+node(370,'s = '+s0)+
    '<g fill="'+teal+'">'+label(137,27,'3x + 1')+label(292,27,linear?'3h + 1':'h²')+'</g>'+
    '<g fill="'+rust+'">'+label(137,73,'dh/dx = 3')+label(292,73,'ds/dh = '+slope)+label(137,89,'ds/dx = '+3*slope,'font-weight="700"')+'</g>');
  const X=h=>40+h*62,Y=t=>206-(t+18)*188/58;
  const path=Array.from({length:61},(_,i)=>(i?'L':'M')+X(i/10)+' '+Y(S(i/10))).join(' ');
  const plot=svg(430,226,'The readout curve, its tangent at h = 4, and the predicted and measured scores at the new activation',
    '<path d="M30 '+Y(0)+'H420M'+X(0)+' 14V212" stroke="#9fada9"/><path d="'+path+'" stroke="'+teal+'" stroke-width="3" fill="none"/>'+
    '<path d="M'+X(0)+' '+Y(s0-4*slope)+'L'+X(6)+' '+Y(s0+2*slope)+'" stroke="'+blue+'" stroke-width="2"/>'+
    '<path d="M'+X(v)+' '+Y(s0+d)+'V'+Y(S(v))+'" stroke="'+rust+'" stroke-width="5"/>'+
    '<circle cx="'+X(4)+'" cy="'+Y(s0)+'" r="5" fill="'+ink+'"/><circle cx="'+X(v)+'" cy="'+Y(s0+d)+'" r="5" fill="'+blue+'"/><circle cx="'+X(v)+'" cy="'+Y(S(v))+'" r="5" fill="'+teal+'"/>'+
    label(X(4),Y(0)+16,'h = 4')+'<text x="50" y="24" fill="'+teal+'">● measured score</text><text x="50" y="42" fill="'+blue+'">● gradient prediction</text><text x="50" y="60" fill="'+rust+'">▮ error</text><text x="408" y="'+(Y(0)-6)+'">h</text>');
  return flow+plot+read('Predicted change '+f(d),'Measured change '+f(actual),'Absolute error '+f(Math.abs(actual-d)));
}],
expectation:['Vary the chance of a helpful patch','The two possible changes are +4 and −2. Try 0.33 and 0.34. Which side of zero does each give?', [['Probability of +4',0,1,0.01,0.75]],p=>{
  let mu=6*p-2,v=p*(4-mu)**2+(1-p)*(-2-mu)**2,sd=Math.sqrt(v);
  const X=t=>30+(t+5)*380/12,base=150;
  const stem=(t,q,color)=>'<rect x="'+(X(t)-14)+'" y="'+(base-112*q)+'" width="28" height="'+112*q+'" fill="'+color+'"/>'+label(X(t),base-112*q-7,f(q,2));
  let ticks='';
  for(let t=-4;t<=6;t+=2)ticks+='<path d="M'+X(t)+' '+base+'v5" stroke="'+grey+'"/>'+label(X(t),base+19,f(t),'font-size="11" fill="#496568"');
  return svg(440,222,'Two outcome weights on a number line. The triangle marks the mean, where they balance. The bracket spans one standard deviation each side.',
    '<path d="M20 '+base+'H420" stroke="'+ink+'" stroke-width="2"/>'+ticks+stem(-2,1-p,rust)+stem(4,p,teal)+
    '<path d="M'+X(mu)+' '+(base+24)+'l-11 18h22Z" fill="'+ink+'"/>'+label(X(mu),base+57,'mean '+f(mu,2))+
    '<path d="M'+X(mu-sd)+' 12v10M'+X(mu-sd)+' 17H'+X(mu+sd)+'M'+X(mu+sd)+' 12v10" stroke="'+blue+'" stroke-width="2"/>')+
    read('Expected change '+f(mu),'Variance '+f(v),'Standard deviation '+f(sd))+note('Bar heights are probabilities. The triangle is the balance point. The blue bracket reaches one standard deviation each side. At a probability of one third, gains and losses balance at zero.');
}],
softmax:['Make scores compete','Start with logits [0, 1, 2]. Does adding a shared offset affect any probability?', [['Temperature',0.2,3,0.1,1],['Shared offset',0,1000,10,0]],(t,k)=>{
  let z=[k,1+k,2+k],u=z.map(s=>Math.exp((s-z[2])/t)),s=u.reduce((a,b)=>a+b,0);
  return bars(u.map((v,i)=>['Score '+z[i],v/s,[blue,rust,teal][i]]))+read('Log probability of the top token '+f(-Math.log(s),5));
}],
kl:['Compare distributions in both directions','The remaining probability belongs to token B. Make both sliders equal, then swap their positions.',[['Original P(A)',0.01,0.99,0.01,0.8],['Ablated Q(A)',0.01,0.99,0.01,0.5]],(p,q)=>
  bars([['P(A)',p,blue],['Q(A)',q,rust]])+read('KL(P ‖ Q) = '+f(calcKL(p,q),6)+' nats','KL(Q ‖ P) = '+f(calcKL(q,p),6)+' nats','Log probability change for A = '+f(Math.log(q/p),5))],
signs:['Count extreme outcomes','Hold the number of independent non-ties at eight and compare seven positives with six. Orange marks your count and all larger counts for the one-sided test.',[['Number of non-ties',1,20,1,8],['Positive signs',0,20,1,7]],(n,k)=>{
  if(k>n)return read('Positive signs cannot exceed the number of non-ties. Reduce the second slider.');
  let p=signTail(n,k),both=Math.min(1,2*signTail(n,Math.max(k,n-k)));
  let counts=[],c=1;
  for(let i=0;i<=n;i++){counts.push(c);c=c*(n-i)/(i+1)}
  const top=Math.max(...counts),bw=396/(n+1);
  const body=counts.map((v,i)=>{const h=150*v/top;return '<rect x="'+(22+i*bw+1)+'" y="'+(172-h)+'" width="'+(bw-2)+'" height="'+h+'" fill="'+(i>=k?rust:'#b9cfc8')+'"/>'+label(22+(i+.5)*bw,188,i,'font-size="10" fill="#496568"')}).join('');
  return svg(440,212,'Chance of each number of positive signs under the null. Orange bars are counted in the one-sided p-value.',
    '<path d="M18 172H422" stroke="'+ink+'"/>'+body+label(220,207,'Number of positive signs under a fair coin','font-size="11"'))+
    read('At least '+k+' positives out of '+n,'One-sided p = '+f(p,8)+' (orange area)','Two-sided p = '+f(both,8),'Equally likely sign strings '+2**n);
}],
capstone:['Ablate or patch the trained model','The input is Blue. Press Play to watch the numbers travel through the model one step at a time, or drag the Step slider yourself. Then try both heads, change the layout and replay.',[['Seed',['0','1','2','3','4','5'],2],['Layout',['Classroom','Theatre'],1],['Intervention',['None','Zero head 1','Zero head 2','Patch head 1','Patch head 2'],1],['Step',1,6,1,6]],(seed,c,k,step)=>{
  const m=actualModel(seed,c,k),stage=step-1,[scores,values]=models[seed].weights;
  const modes=[0,1].map(h=>k===h+1?'zeroed':k===h+3?'patched':'');
  const table=[[-1,-1],[1,1]],donor=table.map(row=>row.slice());
  donor[0][c]=1;
  const baseParts=m.base.map((v,h)=>v*m.w[h]),parts=m.current.map((v,h)=>v*m.w[h]);
  const story={stage,base:m.base,baseParts,donor,donorZ:m.donor};
  const layout=['classroom','theatre'][c],h=(k-1)%2;
  const paren=x=>x<0?'('+f(x)+')':f(x);
  const terms=(z,p)=>z.map((v,i)=>paren(v)+' × '+paren(m.w[i])).join(' + ')+' = '+f(p[0]+p[1]);
  const seats=y=>(y>0?40:20)+' seats';
  const steps=[
    'Input. The question asks how many seats Blue has in the '+layout+' layout. Blue holds 20 · 20, written −1, −1. Red holds 40 · 40, written +1, +1.',
    'Attention. Each head chooses how much to read from each row. Head 1 puts '+pct(m.a[0])+' on Blue and head 2 puts '+pct(m.a[1])+'. Thicker lines carry more.',
    'Head outputs. Each head blends the rows by its attention: 1 − 2 × share in each column. Then it dots the blend with its two value weights. '+
      [0,1].map(i=>'Head '+(i+1)+': '+paren(1-2*m.a[i])+' × ('+f(values[i][0])+' + '+paren(values[i][1])+') = '+f(m.base[i])+'.').join(' '),
    'Readout. Multiply each head output by its '+layout+' output weight and add: '+terms(m.base,baseParts)+'. Below zero means 20 seats, so the model answers '+seats(m.original)+'.',
    k===0?'Intervene. No intervention is selected, so nothing changes. Choose one above and press Play again.':
      k<=2?'Intervene. Head '+(h+1)+'’s output '+f(m.base[h])+' is replaced by 0. Attention and the other head stay as they were. Predict the new score before the next step.':
      'Intervene. A second run uses the same model on a table where Blue’s '+layout+' capacity is 40. There head '+(h+1)+' outputs '+f(m.donor[h])+'. Only that one number is copied into the original run. Predict the new score before the next step.',
    'Read out again. '+terms(m.current,parts)+'.'+(k===0?' Nothing changed.':' The score moved by '+f(m.s-m.original)+' and the answer '+((m.s>0)===(m.original>0)?'stays at ':'flips to ')+seats(m.s)+'.')
  ];
  return wiring(table,0,m.a,m.current,parts,modes,story)+
    '<p class="step"><strong>Step '+step+' of 6 · </strong>'+steps[stage]+'</p>'+
    (stage<5?'':bars([['Old P(40)',sig(m.original),blue],['New P(40)',sig(m.s),rust]])+
    read('Head state '+pair(...m.current),'Score '+f(m.original,4)+' → '+f(m.s,4),'Score change '+f(m.s-m.original,4),'Forward KL '+f(m.kl,6)+' nats','Prediction '+seats(m.s))+
    note('Start with the original score. Zeroing one head sets its output to 0. Patching uses the value from a table with Blue’s selected capacity changed to 40.'));
},{play:3}]
};
