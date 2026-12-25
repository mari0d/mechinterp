// Widgets for the sparse autoencoder tutorial. Uses the shared helpers in math/frame.js.
// The 2-D toys use real arithmetic; the named features and their examples are illustrative.
const saeDir=(i,n)=>[Math.cos(Math.PI*i/n),Math.sin(Math.PI*i/n)];
const saeDot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const saeColors=[teal,rust,blue,plum,'#8a5a00','#2f7d8c','#a33d6b'];
function saePlane(dirs,active,x,extra=''){
  const C=[120,122],R=92,P=v=>[C[0]+R*v[0],C[1]-R*v[1]];
  let s='<circle cx="'+C[0]+'" cy="'+C[1]+'" r="'+R+'" fill="none" stroke="#e2e9e6"/><path d="M'+(C[0]-R-8)+' '+C[1]+'H'+(C[0]+R+8)+'M'+C[0]+' '+(C[1]-R-8)+'V'+(C[1]+R+8)+'" stroke="#e2e9e6"/>';
  dirs.forEach((d,i)=>{const [px,py]=P(d),on=active.includes(i);
    s+='<path d="M'+C[0]+' '+C[1]+'L'+px+' '+py+'" stroke="'+saeColors[i]+'" stroke-width="'+(on?3.5:1.6)+'" opacity="'+(on?1:.55)+'"/>'+label(C[0]+(R+14)*d[0],C[1]-(R+14)*d[1]+4,i+1,'font-size="12" fill="'+saeColors[i]+'" font-weight="650"')});
  if(x){const [px,py]=P(x.map(v=>v/1.8));s+='<path d="M'+C[0]+' '+C[1]+'L'+px+' '+py+'" stroke="'+ink+'" stroke-width="3" stroke-dasharray="6 3"/>'+'<circle cx="'+px+'" cy="'+py+'" r="4" fill="'+ink+'"/>'}
  return s+extra;
}
function saeBars(values,x0,y0,max,threshold,labels){
  let s='<path d="M'+x0+' '+y0+'V'+(y0+values.length*24)+'" stroke="'+ink+'"/>';
  values.forEach((v,i)=>{const y=y0+i*24,w=Math.max(-1,Math.min(1,v/max))*110;
    s+=label(x0-126,y+15,labels?labels[i]:i+1,'font-size="12" fill="'+saeColors[i]+'" font-weight="650"')+'<rect x="'+(w<0?x0+w:x0)+'" y="'+(y+4)+'" width="'+Math.abs(w).toFixed(1)+'" height="14" rx="2" fill="'+saeColors[i]+'" opacity=".85"/>'+
      '<text x="'+(x0+(w<0?w-6:w+6))+'" y="'+(y+15)+'" text-anchor="'+(w<0?'end':'start')+'" font-size="11">'+f(v,2)+'</text>'});
  if(threshold!==undefined)s+='<path d="M'+(x0+110*threshold/max)+' '+(y0-6)+'V'+(y0+values.length*24+4)+'" stroke="'+ink+'" stroke-dasharray="3 3"/>';
  return s;
}
const saeInputs=[['Feature 2 alone',[[1,1]]],['Feature 5 alone, weaker',[[4,.6]]],['Features 1 and 4 together',[[0,1],[3,.8]]],['Features 2 and 3 together (close)',[[1,1],[2,.7]]]];
// Encode with a hand-set dictionary (the true directions) and decode. kind 0: ReLU with a threshold; 1: JumpReLU.
function saeRun(input,t,kind,n=5){
  const dirs=Array.from({length:n},(_,i)=>saeDir(i,n)),x=[0,0];
  for(const [i,s] of input){x[0]+=s*dirs[i][0];x[1]+=s*dirs[i][1]}
  const z=dirs.map(d=>saeDot(d,x)),fz=z.map(v=>kind?(v>t?v:0):Math.max(0,v-t)),xh=[0,0];
  fz.forEach((v,i)=>{xh[0]+=v*dirs[i][0];xh[1]+=v*dirs[i][1]});
  const err=Math.hypot(x[0]-xh[0],x[1]-xh[1])/Math.hypot(...x);
  return {dirs,x,z,f:fz,xh,err,l0:fz.filter(v=>v>0).length};
}
const saeFeatures=[
  {name:'base64-encoded data',top:[['auth = "Basic dXNlcjpwYXNzd29yZA=="','dXNlcjpwYXNzd29yZA==',1],['payload: "aGVsbG8gd29ybGQ="','aGVsbG8gd29ybGQ=',.94],['-----BEGIN CERTIFICATE----- MIIDdzCCAl+gAwIBAgIE','MIIDdzCCAl+gAwIBAgIE',.9]],
   random:[['<img src="data:image/png;base64,iVBORw0KGgo','iVBORw0KGgo',.72],['request id: 7f3a9c2e8b1d4f60','7f3a9c2e8b1d4f60',.18],['Encoded: TWFu','TWFu',.55]],
   effect:'Turned up, the model starts decoding and quoting encoded strings when it summarises a config file. Turned down, it describes them only as "some data".',verdict:'The name holds up. The weak firing on a hex ID is worth noting but does not change the reading.'},
  {name:'SQL built by joining strings',top:[['q = "SELECT * FROM users WHERE id=" + uid','SELECT * FROM users WHERE id=',1],['cur.execute(f"DELETE FROM logs WHERE ts < {cutoff}")','DELETE FROM logs WHERE ts < {cutoff}',.92],['sql += " AND name = \'" + name + "\'"',' AND name = \'',.88]],
   random:[['cur.execute("SELECT * FROM users WHERE id = %s", (uid,))','SELECT * FROM users WHERE id = %s',.24],['-- SELECT is used to read rows','SELECT',.12],['query = base + " ORDER BY " + col','ORDER BY',.67]],
   effect:'Turned up, the model warns about SQL injection more often when reviewing code. Turned down, it misses the warning on concatenated queries.',verdict:'Close, but broader than "injection". It fires weakly on safe parameterised queries too, so the honest name is "SQL inside strings, strongest when concatenated".'},
  {name:'memory addresses?',top:[['segfault at 0x7ffd5e8c3a10','0x7ffd5e8c3a10',1],['ret = 0x00401136','0x00401136',.95],['rsp 0x7fffffffe3b0','0x7fffffffe3b0',.93]],
   random:[['color: #ff8800;','ff8800',.81],['sha256: 9f86d081884c7d65','9f86d081884c7d65',.86],['MAC 3c:22:fb:91:0a:4e','3c:22:fb:91:0a:4e',.74]],
   effect:'Turned up, the model writes more hex everywhere (colours, hashes, MAC addresses) but no more about memory or crashes.',verdict:'The top examples misled. It is a hexadecimal-digits feature, not a memory-address feature. Looking only at the strongest examples would have produced a wrong, overly specific name.'}
];
function saeSnippet([text,span,act]){
  const i=text.indexOf(span),bg='rgba(184,71,26,'+(.12+.55*act).toFixed(2)+')';
  return '<div class="snippet"><code>'+esc(text.slice(0,i))+'<mark style="background:'+bg+'">'+esc(span)+'</mark>'+esc(text.slice(i+span.length))+'</code><span>'+f(act,2)+'</span></div>';
}
const demos={
saePack:['Pack features into two dimensions','Each arrow is a feature direction in a 2-D vector. Turn features on and read each one back with a dot product. Above the dashed line counts as on.',
 [['Number of features',2,7,1,5],['First active feature',['1','2','3','4','5','6','7'],0],['Second active feature',['none','1','2','3','4','5','6','7'],0]],(n,a,b)=>{
  const dirs=Array.from({length:n},(_,i)=>saeDir(i,n)),active=[a,b-1].filter((v,i)=>v>=0&&v<n&&(i===0||v!==a));
  const x=[0,0];active.forEach(i=>{x[0]+=dirs[i][0];x[1]+=dirs[i][1]});
  const r=dirs.map(d=>saeDot(d,x)),on=r.map(v=>v>.5),wrong=on.map((o,i)=>o&&!active.includes(i)).map((w,i)=>w?i+1:0).filter(Boolean);
  const body=saePlane(dirs,active,x)+'<text x="400" y="20" text-anchor="middle" font-size="11" fill="#667876">dot product with each direction</text>'+saeBars(r,400,34,1.8,.5);
  return svg(560,250,'Feature directions packed into two dimensions, and their readouts.',body)+
    read('Active: '+(active.length?active.map(i=>i+1).join(' and '):'none'),'Read as on: '+(on.some(Boolean)?on.map((o,i)=>o?i+1:0).filter(Boolean).join(', '):'none'),wrong.length?'False alarms: '+wrong.join(', '):'No false alarms')+
    note(!active.length?'No active feature: choose feature numbers up to '+n+'.':n===2?'Two features fit perfectly: their directions are perpendicular, so reading one ignores the other.':
      active.length<2?'One active feature reads back cleanly, but its neighbours pick up part of it. Packing works while features are rarely on together.':
      'With two features on, the readouts interfere, and a feature between them can look active. This is superposition\'s cost, and why it only works when features are sparse.');
 }],
saeCode:['Encode and decode','A toy SAE with five features in a 2-D vector. Its dictionary is set by hand to the true directions, standing in for a trained one. Raise the threshold and watch sparsity trade against the rebuild.',
 [['Input',saeInputs.map(s=>s[0]),0],['Threshold',0,.95,.05,.3],['Activation',['ReLU with a threshold (L1-style)','JumpReLU'],0]],(which,t,kind)=>{
  const input=saeInputs[which][1],r=saeRun(input,t,kind),active=input.map(([i])=>i);
  const extra=(()=>{const C=[120,122],R=92,p=r.xh.map(v=>v/1.8);return '<path d="M'+C[0]+' '+C[1]+'L'+(C[0]+R*p[0])+' '+(C[1]-R*p[1])+'" stroke="#d81b60" stroke-width="3.5"/><circle cx="'+(C[0]+R*p[0])+'" cy="'+(C[1]-R*p[1])+'" r="4" fill="#d81b60"/>'})();
  let body=saePlane(r.dirs,active,r.x,extra)+'<text x="300" y="20" font-size="11" fill="#667876">feature activations f</text>'+saeBars(r.f,400,34,1.8,undefined);
  // Sparsity against error for every threshold, for this input.
  const ts=Array.from({length:20},(_,i)=>i*.05),runs=ts.map(tt=>saeRun(input,tt,kind)),X=tt=>300+tt*240,Y=e=>286-Math.min(1,e)*80;
  body+='<path d="M300 286H540M300 206V286" stroke="#9fada9"/><path d="'+runs.map((q,i)=>(i?'L':'M')+X(ts[i])+' '+Y(q.err)).join('')+'" fill="none" stroke="'+rust+'" stroke-width="2"/>'+
    '<path d="'+runs.map((q,i)=>(i?'L':'M')+X(ts[i])+' '+(286-q.l0*16)).join('')+'" fill="none" stroke="'+teal+'" stroke-width="2"/>'+
    '<circle cx="'+X(t)+'" cy="'+Y(r.err)+'" r="4" fill="'+rust+'"/><circle cx="'+X(t)+'" cy="'+(286-r.l0*16)+'" r="4" fill="'+teal+'"/>'+
    '<text x="300" y="300" text-anchor="middle" font-size="9" fill="#667876">0</text><text x="420" y="300" text-anchor="middle" font-size="9" fill="#667876">0.5</text><text x="296" y="210" text-anchor="end" font-size="9" fill="#667876">100%</text><text x="540" y="300" text-anchor="end" font-size="10" fill="#667876">threshold →</text><text x="300" y="198" font-size="10"><tspan fill="'+teal+'">active count</tspan> · <tspan fill="'+rust+'">rebuild error</tspan></text>';
  const ghost=r.f.map((v,i)=>v>0&&!active.includes(i)?i+1:0).filter(Boolean);
  return svg(560,306,'Toy sparse autoencoder: activations, rebuild, and the sparsity–error curve.',body)+
    read('Active features: '+r.l0+(ghost.length?' (including false alarms: '+ghost.join(', ')+')':''),'Rebuild error: '+pct(r.err)+' of the input length','Dashed black = input x · pink = rebuild x̂')+
    note(input.length>1&&ghost.length?'Two features whose directions overlap cannot be separated by this hand-set encoder at any threshold. A trained SAE learns encoder weights and biases that suppress the overlap, and real models have hundreds of dimensions, where features interfere far less.':kind===0?'With ReLU and a threshold, every surviving activation is reduced by the threshold, so the rebuild shrinks as you raise it. That is the shrinkage JumpReLU fixes: switch to it and compare.':
      'JumpReLU passes values above the threshold through unchanged. Once the threshold clears the false alarms, a single feature is rebuilt exactly.');
 }],
saeName:['Name a feature','Three features from an imagined SAE trained on code and logs. Study the evidence step by step before trusting a name. The examples are illustrative.',
 [['Feature',['Feature 1','Feature 2','Feature 3'],2],['Step',1,3,1,1]],(which,step)=>{
  const ft=saeFeatures[which];
  const parts=[
    '<p class="small">Strongest activations</p>'+ft.top.map(saeSnippet).join(''),
    '<p class="small">A random sample of places where it fires</p>'+ft.random.map(saeSnippet).join(''),
    '<p class="small">Intervention: turn the feature up and down inside the model</p><p>'+esc(ft.effect)+'</p>'
  ];
  const caption=['First guess from the top examples: "'+esc(ft.name)+'". Top examples are the easiest place to start and the easiest place to fool yourself.',
    'Broaden the evidence. A random sample of places where the feature fires shows what else it responds to, and how strongly.',
    esc(ft.verdict)];
  return parts.slice(0,step).join('')+'<p class="step"><strong>Step '+step+' of 3 · </strong>'+caption[step-1]+'</p>';
 },{play:1}]
};
