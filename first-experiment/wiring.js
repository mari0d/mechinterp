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
function wiring(table,q,a,z,parts,modes=['','']){
  const number=x=>x.toFixed(2).replace('-','−');
  const score=parts[0]+parts[1],tie=Math.abs(score)<1e-12;
  const text=(x,y,t,size=13,fill='#172d32')=>
    '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-size="'+size+'">'+t+'</text>';
  let body=text(62,20,'class · theatre',12);
  table.forEach((row,i)=>{
    const y=i?162:68;
    body+='<rect x="6" y="'+(y-24)+'" width="110" height="48" rx="7" fill="'+(i===q?'#e1f2ec':'#fff')+'" stroke="#95a9a5"/>'+
      text(61,y-4,i?'Red':'Blue')+text(61,y+14,row.map(x=>x>0?40:20).join(' · '));
  });
  parts.forEach((part,h)=>{
    const y=h?157:73,zero=modes[h]==='zeroed',patched=modes[h]==='patched';
    const color=zero||part===0?'#667876':part>0?'#b8471a':'#425aa2';
    const dashed=zero?' stroke-dasharray="5 4"':'';
    for(const r of [0,1]){
      const prob=r?1-a[h]:a[h];
      body+='<path d="M116 '+(r?162:68)+'L191 '+y+'" stroke="#87a398" stroke-width="'+(1+8*prob)+'" opacity=".82"/>';
    }
    body+='<path d="M249 '+y+'L350 115" stroke="'+color+'" stroke-width="'+(zero?1.5:1+Math.min(8,Math.abs(part)))+'"'+dashed+'/>'+
      '<circle cx="220" cy="'+y+'" r="29" fill="'+(patched?'#f7edf6':'#fff')+'" stroke="'+(zero?'#95a9a5':patched?'#84477c':'#006a55')+'" stroke-width="2.5"'+dashed+'/>'+
      text(220,y-4,'Head '+(h+1),12)+text(220,y+14,number(z[h]))+
      text(220,h?204:24,((q?1-a[h]:a[h])*100).toFixed(1)+'% on '+(q?'Red':'Blue')+(modes[h]?' · '+modes[h]:''),12)+
      text(306,h?y+12:y-7,number(part),13,color);
  });
  body+='<rect x="350" y="86" width="108" height="58" rx="8" fill="'+(tie?'#fff':score>0?'#f8e4d8':'#dfe6f5')+'" stroke="#172d32"/>'+
    text(404,109,'score '+number(score))+text(404,129,tie?'Tie':(score>0?'40':'20')+' seats',14);
  return '<svg class="graph wiring" role="img" viewBox="0 0 465 215" aria-label="Head outputs '+z.map(number).join(' and ')+'. Contributions '+parts.map(number).join(' and ')+'. Score '+number(score)+'.">'+body+'</svg>'+
    '<p class="small">Thicker lines on the left mean more attention. On the right, orange pushes toward 40 and blue toward 20. The two signed contributions add up to the score.</p>';
}
