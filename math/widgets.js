// Each activity consists of labelled controls and a pure display function.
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
// Lesson 00: illustrative prompts for "Follow one prediction". Not real model output.
const llmPrompts=[
  {text:'The cat sat on the',tokens:['The',' cat',' sat',' on',' the'],attention:[.06,.34,.22,.30,.08],focus:'“cat” and “on”',
   next:[['mat',.41],['floor',.22],['sofa',.14],['bed',.09],['other words',.14]]},
  {text:'Paris is the capital of',tokens:['Paris',' is',' the',' capital',' of'],attention:[.52,.05,.04,.31,.08],focus:'“Paris” and “capital”',
   next:[['France',.92],['the',.03],['Europe',.01],['other words',.04]]},
  {text:'Blue has 20 seats. Red has 40. Blue has',tokens:['Blue',' has',' 20',' seats','.',' Red',' has',' 40','.',' Blue',' has'],attention:[.30,.02,.38,.04,.01,.03,.01,.07,.01,.12,.01],focus:'the first “Blue” and its “20”, the same lookup the course’s toy model learns',
   next:[['20',.86],['40',.11],['other words',.03]]}
];
function llmHash(t){let h=7;for(const ch of t)h=(h*31+ch.codePointAt(0))%100003;return h}
const llmId=t=>String(1000+llmHash(t)%49000);
const llmVector=t=>Array.from({length:8},(_,k)=>Math.round(100*Math.sin(llmHash(t)*(k+1)*1.7))/100);
const demos={
blend:['Mix the room values','Move Blue’s share. Before you do, predict: at what share does the mix give exactly 40? And exactly 20?',[['Blue share (%)',0,100,5,75]],b=>{
  const x=b/100;
  return bars([['Blue',x],['Red',1-x,rust]])+read('20 × '+f(x)+' + 40 × '+f(1-x)+' = '+f(40-20*x));
}],
powers:['Undo an exponential','First set the exponent to zero. Then try a negative value.',[['Exponent x',-4,4,0.25,-1]],x=>{
  // The curve y = exp(x), clipped at 12 so small values stay visible; the dot is the current x.
  const X=t=>40+(t+4)*45,Y=v=>200-Math.min(v,12)*15,y=Math.exp(x);
  const path=Array.from({length:81},(_,i)=>{const t=-4+i/10;return (i?'L':'M')+X(t).toFixed(1)+' '+Y(Math.exp(t)).toFixed(1)}).join('');
  let body='<path d="M30 200H410M220 14V206" stroke="#9fada9"/><path d="M30 '+Y(1)+'H410" stroke="#9fada9" stroke-dasharray="4 4"/><path d="'+path+'" stroke="'+teal+'" stroke-width="3" fill="none"/>'+
    '<path d="M'+X(x)+' 200V'+Y(y)+'" stroke="'+rust+'" stroke-dasharray="3 3"/><circle cx="'+X(x)+'" cy="'+Y(y)+'" r="6" fill="'+rust+'"/>'+
    label(X(x),216,'x = '+f(x),'font-size="12"')+'<text x="34" y="'+(Y(1)-5)+'" font-size="11" fill="#667876">y = 1</text><text x="44" y="24" font-size="12" fill="'+teal+'">y = exp(x)</text>'+
    (y>12?'<text x="'+(X(x)-6)+'" y="22" text-anchor="end" font-size="11">off the top: '+f(y,2)+'</text>':'');
  return svg(440,224,'The curve y = exp(x) with the current point.',body)+read('exp(x) = '+f(y,5),'ln(exp(x)) = '+f(Math.log(y)))+
    note(x<0?'Left of zero the curve sinks toward zero but never reaches it: exp(x) stays positive, and its log is negative.':x===0?'At x = 0 the curve crosses 1, so ln(1) = 0.':'Right of zero the curve climbs faster and faster. ln brings it back to x.');
}],
vectors:['Add a residual update','Start from [3, 4]. Adjust the two components of the update.',[['Horizontal update',-5,4,1,-1],['Vertical update',-5,3,1,2]],(x,y)=>
  vectorPlot([[3,4,blue],[3+x,4+y,rust,3,4],[3+x,4+y,teal]],'Blue is the original state. Orange adds the update from its tip. Green gives the new state.')+read('New state '+pair(3+x,4+y),'Length of the update (orange) '+f(Math.hypot(x,y)),'Relative change '+pct(Math.hypot(x,y)/5))],
cosine:['Change angle or change length','Keep [3, 4] fixed. Try [6, 8] (same direction, twice as long), then [4, −3], [−3, −4] and finally [0, 0].',[['Second vector x',-8,8,1,4],['Second vector y',-8,8,1,-3]],(x,y)=>{
  const d=3*x+4*y,n=Math.hypot(x,y);
  return vectorPlot([[x,y,rust],[3,4,blue]],'Blue shows [3, 4]. Orange shows '+pair(x,y)+'. When they point the same way, blue sits on top of orange.',9)+
    read('Dot product '+f(d),'Cosine '+(n?f(d/(5*n),5):'undefined for a zero vector'),'Distance '+f(Math.hypot(x-3,y-4)));
}],
matrix:['Change the winning score','Keep the first entry at 3 and move the second from 4 to 0. Watch the green input cross the dashed tie line.',[['First coordinate',-5,5,1,3],['Second coordinate',-5,5,0.5,4]],(a,b)=>{
  let u=2*a-b,v=a+b;
  const X=x=>225+x*116/7,Y=y=>136-y*116/7,edge='M'+X(-7)+' '+Y(-3.5)+'L'+X(7)+' '+Y(3.5);
  const zones='<path d="'+edge+'V'+Y(-7)+'H'+X(-7)+'Z" fill="#dfe6f5" opacity=".75"/><path d="'+edge+'V'+Y(7)+'H'+X(-7)+'Z" fill="#f8e4d8" opacity=".75"/><path d="'+edge+'" stroke="'+ink+'" stroke-dasharray="6 5"/>';
  return vectorPlot([[2,-1,blue],[1,1,rust],[a,b,teal]],'Green is the input. Blue and orange are the two scoring rows. The first row wins in the blue region and the second row wins in the orange region. The dashed line marks a tie.',7,zones)+
    read('[2, −1] · '+pair(a,b)+' = '+f(u),'[1, 1] · '+pair(a,b)+' = '+f(v),'Gap '+f(u-v)+'   ·   '+(u===v?'Tie':u>v?'First row wins':'Second row wins'))+note('The gap is x − 2y. At x = 3 the scores tie when y = 1.5.');
}],
product:['Trace one entry','Use A = [[1, 2], [3, 4]] and B = [[2, 0], [1, 1]]. Work out the highlighted entry yourself, then check it against the working shown. Then switch the order.',[['Order',['AB','BA'],0],['Row',['1','2'],0],['Column',['1','2'],0]],(swap,i,j)=>{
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
  return flow+'<p class="small">The diagram shows the slopes at the starting point, h = 4. The slider moves h to a new value h′.</p>'+plot+read('New activation h′ = '+f(v,1),'Predicted change '+f(d),'Measured change '+f(actual),'Absolute error '+f(Math.abs(actual-d)));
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
llm:['Follow one prediction','Press Play to watch one guess being made, or drag the Step slider. The numbers are illustrative, not from a real model, but every step is the real kind of calculation.',[['Prompt',llmPrompts.map(p=>p.text+' …'),0],['Step',1,6,1,1]],(which,step)=>{
  const p=llmPrompts[which],n=p.tokens.length,stage=step-1;
  const names=['Text','Tokens','Vectors','Layers','Scores','Probability'],math=['','L1–2','L3–4, 7','L5–10','L4–5','L14–16'];
  let strip='';
  names.forEach((name,i)=>{
    const x=4+i*93,on=i===stage,done=i<stage;
    strip+='<rect x="'+x+'" y="6" width="80" height="34" rx="7" fill="'+(on?teal:done?'#e1f2ec':'#fff')+'" stroke="'+(on||done?teal:grey)+'"/>'+
      label(x+40,28,name,'font-size="12" fill="'+(on?'#fff':done?teal:'#667876')+'"'+(on?' font-weight="650"':''))+
      label(x+40,56,math[i],'font-size="11" fill="#667876"')+
      (i<5?'<path d="M'+(x+82)+' 23h9" stroke="'+(done?teal:grey)+'" marker-end="url(#llm-tip)"/>':'');
  });
  strip='<defs><marker id="llm-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#95a9a5"/></marker></defs>'+strip;
  const w=548/n,cx=i=>10+w*(i+.5),box=(i,y,fill)=>'<rect x="'+(10+w*i+2)+'" y="'+y+'" width="'+(w-4)+'" height="26" rx="5" fill="'+fill+'" stroke="'+grey+'"/>'+label(cx(i),y+17,esc(p.tokens[i].trim()||'␣'),'font-size="'+(n>8?10:12)+'"');
  let panel='',h=120,hint='';
  if(stage===0){
    panel=label(280,70,esc(p.text)+' <tspan fill="'+rust+'" font-weight="700">?</tspan>','font-size="19"')+'';
    hint='The model sees only this text, and must guess what comes next.';
  }else if(stage===1){
    panel=p.tokens.map((t,i)=>box(i,40,'#fff')+label(cx(i),88,llmId(t),'font-size="11" fill="'+blue+'"')).join('')+'';
    hint='Each token gets an ID number (made up here). Real vocabularies hold about 100,000 tokens.';
  }else if(stage===2){
    h=168;
    panel=p.tokens.map((t,i)=>box(i,14,'#fff')+llmVector(t).map((v,k)=>'<rect x="'+(cx(i)-9)+'" y="'+(48+k*14)+'" width="18" height="12" rx="2" fill="'+(v>0?rust:blue)+'" opacity="'+(.15+.85*Math.abs(v)).toFixed(2)+'"/>').join('')).join('')+'';
    hint='Each token becomes a list of numbers: 8 shown, real models use thousands. Orange is positive, blue negative, darker is larger.';
  }else if(stage===3){
    h=150;
    const y=118,last=n-1;
    panel=p.tokens.map((t,i)=>box(i,y,i===last?'#e1f2ec':'#fff')).join('')+
      p.attention.map((a,i)=>i===last||a<.005?'':'<path d="M'+cx(last)+' '+y+'Q'+((cx(last)+cx(i))/2)+' '+(y-24-150*Math.abs(last-i)/n)+' '+cx(i)+' '+y+'" fill="none" stroke="'+plum+'" stroke-width="'+(1+14*a).toFixed(1)+'" opacity=".75"/>'+
        (a>=.05?label(cx(i),y-8,Math.round(100*a)+'%','font-size="11" fill="'+plum+'" font-weight="650"'):'')).join('')+'';
    hint='Line thickness is attention: how much the last token mixes in from each earlier one. The shares add up to 100%, including '+Math.round(100*p.attention[last])+'% it keeps on itself; very small shares are not labelled. This happens in every layer, with different weights each time.';
  }else{
    // A group of words has no single score, so the "other words" row appears only as a probability.
    const shown=stage===4?p.next.filter(([w])=>w!=='other words'):p.next,scores=shown.map(([,q])=>Math.log(q)+4),top=shown[0][0];
    if(stage===4)hint='A real model scores every word in its vocabulary. The leftover group has no single score, so it is shown only in the next step.';
    h=40+28*shown.length;
    panel=shown.map(([word,q],i)=>{
      const y=22+28*i,v=stage===4?scores[i]:q,x0=stage===4?300:170,scale=stage===4?46:330;
      const width=Math.abs(v)*scale,x=stage===4&&v<0?x0-width:x0;
      return '<text x="150" y="'+(y+15)+'" text-anchor="end" font-size="13">'+esc(word)+'</text>'+
        '<rect x="'+x+'" y="'+(y+2)+'" width="'+width.toFixed(1)+'" height="18" rx="3" fill="'+(i===0&&stage===5?rust:stage===4?blue:'#b9cfc8')+'"/>'+
        label(stage===4?(v<0?x-26:x+width+26):x+width+34,y+15,stage===4?f(v,2):pct(q),'font-size="12"');
    }).join('')+(stage===4?'<path d="M300 14V'+(h-8)+'" stroke="'+ink+'"/>':'');
  }
  const steps=[
    'Text. You type some text and the model must guess what comes next. It cannot read letters, so everything that follows turns text into numbers and does arithmetic on them.',
    'Tokens. The text is cut into tokens: words or pieces of words. Each one is looked up in a fixed list and replaced by its ID number. A lookup is a function: one input, one output (lessons 1–2).',
    'Vectors. Each ID picks a row from a large table of learned numbers. The row is a vector: a list of numbers, shown here as a column of coloured squares. Lesson 3 draws short vectors as arrows, with one direction per number. Words used in similar ways get arrows pointing in similar directions. Comparing directions needs dot products and cosine (lessons 3–4) and changing the axes you read them along (lesson 7).',
    'Layers. In each layer, attention lets every token weigh the earlier tokens and mix in a weighted average of their vectors. Here the last token puts most weight on '+p.focus+'. The weights come from a softmax (lesson 15). The mixing and transforming are mostly matrix multiplications (lessons 5–6), with simple non-linear steps between them, and each layer adds its result onto the running vector (lesson 3). Finding meaningful directions inside takes projections, eigenvectors and SVD (lessons 8–10).',
    'Scores. The final vector for the last token is dotted with one learned row per word in the vocabulary, giving one score per word (lessons 4–5). Only the differences between scores matter: adding the same number to every score changes nothing in the next step.',
    'Probabilities. Softmax turns scores into probabilities that add to 100% (it uses the exponentials of lesson 2; softmax itself is lesson 15). The model picks a word, usually a likely one: "'+p.text+' '+p.next[0][0]+'". Then it starts again from step 1 with the longer text. Interpretability asks which internal numbers in step 4 made "'+p.next[0][0]+'" win. Lesson 18 tests that by changing one of them.'
  ];
  return svg(560,64,'The six steps of one prediction. Step '+step+', '+names[stage]+', is highlighted.',strip)+
    svg(560,h,'Step '+step+' of 6: '+names[stage]+'.',panel)+(hint?'<p class="small">'+hint+'</p>':'')+
    '<p class="step"><strong>Step '+step+' of 6 · </strong>'+steps[stage]+'</p>';
},{play:1}],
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
