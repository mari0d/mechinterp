// Both the patching experiment and the workshop use the same forward pass.
function calculate(model,table,q,c){
  const [scores,values,out]=model.weights;
  const att=scores.map(h=>{const p=1/(1+Math.exp(h[q][1]-h[q][0]));return [p,1-p]});
  const z=values.map((v,h)=>dot(att[h],table.map(row=>dot(row,v))));
  const contrib=z.map((x,h)=>x*out[h][c]);
  return {att,z,contrib,y:contrib[0]+contrib[1]};
}
// Each attention width refers to the original row. Patching replaces the scalar
// after the lookup. With these fixed keys the attention itself stays unchanged.
// story is optional. Lesson 18 passes it to reveal the calculation one stage at a time:
// {stage, base, baseParts, donor, donorZ}. Stages: 0 input, 1 attention, 2 head outputs,
// 3 readout, 4 intervention, 5 readout after the intervention. base and baseParts are
// the head outputs and contributions before any intervention. Without story the
// picture shows the final state, exactly as before.
function wiring(table,q,a,z,parts,modes=['',''],story){
  const number=x=>x.toFixed(2).replace('-','−');
  const real=modes,stage=story?story.stage:5,acted=real.some(Boolean);
  if(story&&stage<4){z=story.base;modes=['',''];}
  if(story&&stage<5)parts=story.baseParts;
  // Each part of the picture is faint with its numbers hidden (later), animated (now) or plain.
  const state=from=>!story?'':stage<from?'later':stage===from?'now':'';
  const readState=!story?'':stage<3||(stage===4&&acted)?'later':stage===3||stage===5?'now':'';
  const wrap=(s,body)=>s?'<g class="'+s+'">'+body+'</g>':body;
  const shown=(s,x)=>s==='later'?'?':number(x);
  const len=story?' pathLength="1" class="flow"':'';
  const dot=(s,d,color)=>s==='now'?'<circle class="dot" r="4" fill="'+color+'"><animateMotion dur="1.6s" repeatCount="indefinite" path="'+d+'"/></circle>':'';
  const score=parts[0]+parts[1],tie=Math.abs(score)<1e-12;
  const text=(x,y,t,size=13,fill='#172d32')=>
    '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-size="'+size+'">'+t+'</text>';
  let body=story?'<defs><marker id="tip-patch" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#84477c"/></marker>'+
    '<marker id="tip-zero" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#667876"/></marker></defs>':'';
  let rows=text(62,20,'class · theatre',12);
  table.forEach((row,i)=>{
    const y=i?162:68;
    rows+='<rect x="6" y="'+(y-24)+'" width="110" height="48" rx="7" fill="'+(i===q?'#e1f2ec':'#fff')+'" stroke="#95a9a5"/>'+
      text(61,y-4,i?'Red':'Blue')+text(61,y+14,row.map(x=>x>0?40:20).join(' · '));
  });
  body+=wrap(state(0),rows);
  parts.forEach((part,h)=>{
    const y=h?157:73,zero=modes[h]==='zeroed',patched=modes[h]==='patched';
    const color=zero||part===0||readState==='later'?'#667876':part>0?'#b8471a':'#425aa2';
    const dashed=zero?' stroke-dasharray="5 4"':'';
    let attend='';
    for(const r of [0,1]){
      const prob=r?1-a[h]:a[h],d='M116 '+(r?162:68)+'L191 '+y;
      attend+='<path d="'+d+'" stroke="#87a398" stroke-width="'+(1+8*prob)+'" opacity=".82"'+len+'/>'+(prob>.5?dot(state(1),d,'#006a55'):'');
    }
    attend+=text(220,h?204:24,state(1)==='later'?'?':((q?1-a[h]:a[h])*100).toFixed(1)+'% on '+(q?'Red':'Blue')+(modes[h]?' · '+modes[h]:''),12);
    const out='M249 '+y+'L350 115',read=readState;
    const contribution='<path d="'+out+'" stroke="'+color+'" stroke-width="'+(zero?1.5:1+Math.min(8,Math.abs(part)))+'"'+dashed+len+'/>'+
      dot(read,out,color)+text(306,h?y+12:y-7,shown(read,part),13,color);
    const head=story&&real[h]&&stage===4?'now':state(2);
    const node='<circle cx="220" cy="'+y+'" r="29" fill="'+(patched?'#f7edf6':'#fff')+'" stroke="'+(zero?'#95a9a5':patched?'#84477c':'#006a55')+'" stroke-width="2.5"'+dashed+'/>'+
      text(220,y-4,'Head '+(h+1),12)+text(220,y+14,shown(head,z[h]));
    body+=wrap(state(1),attend)+wrap(read,contribution)+wrap(head,node);
  });
  body+=wrap(readState,'<rect x="350" y="86" width="108" height="58" rx="8" fill="'+(readState==='later'||tie?'#fff':score>0?'#f8e4d8':'#dfe6f5')+'" stroke="#172d32"/>'+
    text(404,109,'score '+shown(readState,score))+text(404,129,readState==='later'?'?':tie?'Tie':(score>0?'40':'20')+' seats',14)+
    (story&&stage===5&&acted?text(404,162,'was '+number(story.baseParts[0]+story.baseParts[1]),12,'#667876'):''));
  if(story)body+=wrap(state(4),intervention(real,story,q,text,stage<4?()=>'?':number));
  const label=(story?'Step '+(stage+1)+' of 6. ':'')+'Head outputs '+z.map(number).join(' and ')+'. Contributions '+parts.map(number).join(' and ')+'. Score '+number(score)+'.';
  return '<svg class="graph wiring" role="img" viewBox="0 0 465 '+(story?292:215)+'" aria-label="'+label+'">'+body+'</svg>'+
    '<p class="small">Thicker lines on the left mean more attention. On the right, orange pushes toward 40 and blue toward 20. The two signed contributions add up to the score.</p>';
}
// The strip under the lesson 18 diagram: where the replacement value comes from.
function intervention(modes,story,q,text,number){
  const h=modes.findIndex(Boolean);
  let s='<path d="M6 226H458" stroke="#d3dcd6"/>'+text(61,246,'Intervention',12,'#486065');
  if(h<0)return s+text(290,262,'None selected. Both heads keep their values.',13,'#486065');
  const patched=modes[h]==='patched',color=patched?'#84477c':'#667876';
  const arrow=h?'M220 236L220 192':'M244 250C304 238 300 116 251 84';
  s+='<rect x="6" y="254" width="110" height="34" rx="7" fill="'+(patched?'#f7edf6':'#fff')+'" stroke="'+color+'"/>'+
    (patched?text(61,268,'Second run: '+(q?'Red':'Blue'),11)+text(61,283,story.donor[q].map(x=>x>0?40:20).join(' · '),12):
      text(61,276,'Set to zero',12))+
    '<path d="M116 262L194 260" stroke="'+color+'" stroke-width="1.5"'+(patched?'':' stroke-dasharray="5 4"')+'/>'+
    '<circle cx="220" cy="260" r="24" fill="'+(patched?'#f7edf6':'#fff')+'" stroke="'+color+'" stroke-width="2"'+(patched?'':' stroke-dasharray="5 4"')+'/>'+
    text(220,256,'Head '+(h+1),11)+text(220,272,number(patched?story.donorZ[h]:0),13)+
    '<path d="'+arrow+'" stroke="'+color+'" stroke-width="2.5" fill="none" pathLength="1" class="flow" marker-end="url(#tip-'+(patched?'patch':'zero')+')"/>'+
    '<circle class="dot" r="4" fill="'+color+'"><animateMotion dur="1.6s" repeatCount="indefinite" path="'+arrow+'"/></circle>';
  return s;
}
