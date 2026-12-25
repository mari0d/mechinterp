// Widgets for the KV cache tutorial. Uses the shared helpers in math/frame.js.
const kvPrompt=['The',' cat',' sat',' on'],kvOut=[' the',' mat',' and',' purred',' all',' after','noon','.'],kvLayers=4;
// Token-layers computed at a step (step 1 is prefill), and the running total, with and without a cache.
const kvWork=(step,cached)=>cached?(step===1?kvPrompt.length:1)*kvLayers:(kvPrompt.length+step-1)*kvLayers;
const kvTotal=(step,cached)=>Array.from({length:step},(_,i)=>kvWork(i+1,cached)).reduce((a,b)=>a+b,0);
// Cache size in bytes for a Llama-3-8B-shaped model: 32 layers, head size 128.
const kvBytes=(tokens,heads,bytes)=>2*32*heads*128*bytes*tokens;
const gib=x=>x/2**30;
// Sizes read naturally at any scale: MiB below 1 GiB.
const size=x=>x<2**30?f(x/2**20,1)+' MiB':f(gib(x),2)+' GiB';
// One agent request: segments in tokens, and where an edit makes the cached prefix stop matching.
const kvSegments=[['System prompt',2000,blue],['Tool definitions',3000,plum],['Conversation so far',6000,teal],['New message',200,rust]];
const kvEdits=[['Nothing: this is just the next turn',11000],['The newest message in the history',10000],['The oldest message in the history',5000],['One tool definition',2000],['The first line of the system prompt',0]];
const demos={
kvSteps:['Watch the cache fill','Each column is a token and each row a layer. Orange cells are computed in this step; pale cells are reused from the cache. Switch the cache off to see the difference.',
 [['Cache',['KV cache on','No cache'],0],['Step',1,8,1,1]],(mode,step)=>{
  const cached=mode===0,n=kvPrompt.length+step-1,tokens=[...kvPrompt,...kvOut.slice(0,step-1)],w=42,x0=40;
  let body='';
  for(let i=0;i<kvPrompt.length+kvOut.length;i++){
    const x=x0+i*w,have=i<n;
    body+=label(x+w/2-2,20,have?esc(tokens[i].trim()||'␣'):'','font-size="11"'+(i>=kvPrompt.length?' fill="'+teal+'"':''));
    for(let l=0;l<kvLayers;l++){
      const fresh=have&&(!cached||(step===1?true:i===n-1)),y=30+l*26;
      body+='<rect x="'+x+'" y="'+y+'" width="'+(w-6)+'" height="20" rx="4" fill="'+(!have?'#fff':fresh?rust:'#cfe4dc')+'" stroke="'+(have?'none':'#d3ddd8')+'"/>';
    }
  }
  for(let l=0;l<kvLayers;l++)body+='<text x="'+(x0-6)+'" y="'+(44+l*26)+'" text-anchor="end" font-size="10" fill="#667876">L'+(l+1)+'</text>';
  body+='<text x="'+(x0+kvPrompt.length*w-3)+'" y="150" text-anchor="end" font-size="10" fill="#667876">prompt</text><path d="M'+(x0+kvPrompt.length*w-3)+' 28V136" stroke="'+grey+'" stroke-dasharray="3 3"/>';
  const a=kvTotal(step,true),b=kvTotal(step,false);
  const caption=step===1?'Prefill. The whole prompt runs through every layer in one pass, filling the cache, and the first token comes out.':
    cached?'Decode step '+(step-1)+'. Only the newest token ("'+esc(kvOut[step-2].trim())+'") runs through the layers. Its query reads the keys and values of all '+(n-1)+' earlier tokens straight from the cache.':
    'Decode step '+(step-1)+' without a cache. Every token so far is run through every layer again, just to compute keys and values that have not changed.';
  return svg(560,158,'Token-by-layer grid at step '+step+'.',body)+
    read('This step: '+kvWork(step,cached)+' token-layers computed','So far: '+a+' with the cache · '+b+' without'+(b===a?' (the same so far: prefill is identical)':' ('+f(b/a,2)+'× more)'),'Without a cache the total grows like N²/2; with one, like N')+
    '<p class="step"><strong>Step '+step+' of 8 · </strong>'+caption+'</p>';
 },{play:1}],
kvSize:['Size the cache','A model shaped like Llama 3 8B: 32 layers, head size 128. Its 16-bit weights take about 15 GiB. The dashed line is an example budget: a machine with 48 GiB of memory, before activations and other overhead.',
 [['Context length',['1K tokens','8K','32K','128K','1M'],3],['Key-value heads',['1 (multi-query)','2','4','8 (Llama 3 8B)','32 (no sharing)'],3],['Cache precision',['16-bit','8-bit','4-bit'],0]],(c,h,p)=>{
  const tokens=[1,8,32,128,1024][c]*1024,heads=[1,2,4,8,32][h],bytes=[2,1,.5][p],size_=kvBytes(tokens,heads,bytes);
  const weights=8.03e9*2,rows=[['Model weights',weights,'#b9cfc8'],['KV cache',size_,size_>weights?rust:teal]],top=Math.max(weights,size_,48*2**30)*1.05,scale=380/top;
  let body='';
  rows.forEach(([name,v,col],i)=>{const y=18+i*44;body+='<text x="128" y="'+(y+19)+'" text-anchor="end" font-size="12">'+name+'</text><rect x="136" y="'+(y+4)+'" width="'+Math.max(1,v*scale).toFixed(1)+'" height="24" rx="3" fill="'+col+'"/>'+'<text x="'+(142+v*scale)+'" y="'+(y+21)+'" font-size="12">'+size(v)+'</text>'});
  const m=136+48*2**30*scale;
  body+='<path d="M'+m+' 10V108" stroke="'+ink+'" stroke-dasharray="4 4"/><text x="'+(m-4)+'" y="120" text-anchor="end" font-size="11" fill="#667876">48 GiB of memory</text>';
  return svg(560,128,'KV cache size compared with the model weights.',body)+
    read('Per token: 2 × 32 × '+heads+' × 128 × '+bytes+' bytes = '+f(kvBytes(1,heads,bytes)/1024,1)+' KiB','Whole context: '+size(size_)+' for '+tokens.toLocaleString('en-US')+' tokens',
      size_+weights>48*2**30?'Weights plus cache do not fit in 48 GiB':'Weights plus cache: '+size(size_+weights))+
    note('Try 1M tokens with no head sharing, then share heads and lower the precision. Each change divides the cache; none of them touches the weights.');
 }],
kvReuse:['Reuse a prompt','An agent sends the same long prefix every turn. Choose what changed since the last request.',
 [['What changed',kvEdits.map(e=>e[0]),0]],(e)=>{
  const total=kvSegments.reduce((a,s)=>a+s[1],0),keep=kvEdits[e][1],scale=500/total,rate=500;
  let x=30,body='';
  for(const [name,len,col] of kvSegments){
    const w=len*scale,start=(x-30)/scale,reusedPart=Math.max(0,Math.min(len,keep-start))*scale;
    body+='<rect x="'+x+'" y="34" width="'+reusedPart.toFixed(1)+'" height="30" fill="#cfe4dc"/><rect x="'+(x+reusedPart)+'" y="34" width="'+(w-reusedPart).toFixed(1)+'" height="30" fill="'+rust+'" opacity=".85"/>'+
      '<rect x="'+x+'" y="34" width="'+w.toFixed(1)+'" height="30" fill="none" stroke="'+col+'" stroke-width="2"/>'+
      (w>60?label(x+w/2,24,name,'font-size="11" fill="'+col+'"'):'')+(w>60?label(x+w/2,80,len.toLocaleString('en-US'),'font-size="10" fill="#667876"'):'');
    x+=w;
  }
  body+='<path d="M'+(30+keep*scale)+' 28V70" stroke="'+ink+'" stroke-width="2.5"/>'+label(Math.min(Math.max(30+keep*scale,90),470),100,keep===0?'nothing matches':'cached prefix ends here','font-size="11"')+
    '<rect x="30" y="112" width="10" height="10" fill="#cfe4dc"/><text x="46" y="121" font-size="11">reused from cache</text><rect x="190" y="112" width="10" height="10" fill="'+rust+'"/><text x="206" y="121" font-size="11">must be prefilled again</text>';
  const redo=total-keep;
  return svg(560,130,'Which part of the request is reused from the cache.',body)+
    read('Reused: '+keep.toLocaleString('en-US')+' of '+total.toLocaleString('en-US')+' tokens ('+pct(keep/total)+')','Prefilled again: '+redo.toLocaleString('en-US')+' tokens','Wait before the first token at an illustrative '+rate+' tokens/s: '+f(redo/rate,1)+' s')+
    note('An edit anywhere invalidates everything after it, even text that did not change. Editing the system prompt throws away the whole cache.');
 }]
};
