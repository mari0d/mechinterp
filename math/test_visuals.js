// Loaded into the generated reader's scope by test.js. Exercise the actual SVG.
function verifyGraphics(){
  const draw=(name,...values)=>demos[name][3](...values);
  const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b);
  const attr=(tag,name)=>Number(tag.match(new RegExp(name+'="([^"]+)"'))[1]);
  for(const name of Object.keys(plots)){
    const fields=demos[name][2];
    for(const i of [1,2,4])for(const j of [1,2,4]){
      const xy=[fields[0][i],fields[1][j]];
      const pt=gridPoint(name,...xy);
      assert.deepEqual(gridValues(name,...pt,fields),xy);
      assert(withHandle(name,xy,draw(name,...xy)).includes('translate('+pt.join(' ')+')'));
    }
  }
  assert.deepEqual(gridPoint('vectors',-3,-4),[225,136]);
  assert.deepEqual(gridValues('projection',-1000,2000,demos.projection[2]),[-5,-5]);
  assert(draw('cosine',0,0).includes('undefined for a zero vector'));
  assert(draw('projection',5,1).includes('Remainder [2, −2]'));
  assert(draw('basis',2,3).includes('Usual coordinates [5, −1]'));
  const tie=draw('matrix',3,1.5);
  assert(tie.includes('Tie'));
  assert(tie.includes('M109 194L341 78'));
  assert(draw('matrix',3,0).includes('First row wins'));
  assert(draw('matrix',3,4).includes('Second row wins'));
  for(const order of [0,1])for(const i of [0,1])for(const j of [0,1]){
    const html=draw('product',order,i,j);
    const cells=html.match(/<rect [^>]+>/g);
    assert.equal(cells.length,12);
    const active=cells.filter(tag=>tag.includes('#bfe3cf'));
    assert.equal(active.length,1);
    assert.equal(attr(active[0],'x'),300+44*j);
    assert.equal(attr(active[0],'y'),28+44*i);
    assert(html.includes(' = '+[[[4,2],[10,4]],[[2,4],[4,6]]][order][i][j]+'</span>'));
  }
  const angles=[];
  for(let d=0;d<360;d++)if(sweep(d).includes('Aligned ·'))angles.push(d);
  assert.deepEqual(angles,[45,135,225,315]);
  for(const d of angles)assert(sweep(d).includes('eigenvalue '+(d%180===45?4:2)));
  const ellipse=draw('svd',4,1,0).match(/<ellipse [^>]+>/)[0];
  near(attr(ellipse,'rx')/attr(ellipse,'ry'),1.5);
  const dropped=draw('svd',4,1,1);
  assert(!dropped.includes('<ellipse'));
  assert(dropped.includes('Error length 8'));
  assert(dropped.includes('M'+(225-12*116/13)+' 136h'+(24*116/13)));
  const over=draw('gradient',1,1.5),landing=over.match(/<circle [^>]+>/g)[1];
  near(attr(landing,'cx'),20+15*400/22);
  near(attr(landing,'cy'),222-16*190/115);
  assert(over.includes('Loss 4 → 16'));
  const square=draw('chain',0,0);
  assert(square.includes('Absolute error 16'));
  assert(square.includes('ds/dx = 24'));
  assert(square.includes('M40 '+(206-2*188/58)+'V'+(206-18*188/58)));
  assert(draw('chain',0,1).includes('Absolute error 0'));
  const balance=draw('expectation',.75);
  assert(balance.includes('Expected change 2.5'));
  assert.deepEqual(balance.match(/<rect [^>]+>/g).map(tag=>attr(tag,'height')),[28,84]);
  const bars=draw('signs',8,7).match(/<rect [^>]+>/g);
  const area=items=>items.reduce((s,t)=>s+attr(t,'height'),0);
  near(area(bars.filter(t=>t.includes('#b8471a')))/area(bars),9/256);
  for(let seed=0;seed<6;seed++)for(const c of [0,1])for(let k=0;k<5;k++){
    const picture=draw('capstone',seed,c,k,6);
    const base=[[-1,-1],[1,1]],donor=[[-1,-1],[1,1]];
    donor[0][c]=1;
    const parts=[0,1].map(h=>k===h+1?0:calculate(models[seed],k===h+3?donor:base,0,c).contrib[h]);
    const score=parts[0]+parts[1];
    near(score,actualModel(seed,c,k).s);
    assert(picture.includes('score '+score.toFixed(2).replace('-','−')));
    assert.equal(picture.includes(' · patched'),k>=3);
    assert.equal(picture.includes(' · zeroed'),k===1||k===2);
    // The step-by-step story: hidden values stay hidden until their step.
    const m=actualModel(seed,c,k),[,values]=models[seed].weights,num=x=>x.toFixed(2).replace('-','−');
    for(const h of [0,1])near((1-2*m.a[h])*(values[h][0]+values[h][1]),m.base[h]);
    for(let step=1;step<=6;step++){
      const frame=draw('capstone',seed,c,k,step);
      assert(frame.includes('Step '+step+' of 6'));
      assert(frame.includes('class="now"'),'step '+step+' animates something');
      assert.equal(frame.includes('score ?'),step<=3||(step===5&&k>0));
      if(step===4)assert(frame.includes('score '+num(m.original)));
      assert.equal(frame.includes(' · patched'),step>=5&&k>=3);
      assert.equal(frame.includes('Second run: Blue'),k>=3);
      if(k>=3&&step>=5)assert(frame.includes('>'+num(m.donor[(k-1)%2])+'</text>'));
      assert.equal(frame.includes('was '+num(m.original)),step===6&&k>0);
      assert.equal(frame.includes('Forward KL'),step===6);
      assert.doesNotMatch(frame,/NaN|undefined/);
    }
  }
  const plain=wiring([[-1,-1],[1,1]],0,[.8,.6],[1,2],[1,-3]);
  assert(!/class="(later|now)"|\?|animateMotion/.test(plain));
}
verifyGraphics();
function verifyIntro(){
  const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b);
  // Lesson 00: every step of every prompt draws, the data is a real distribution,
  // and the captions point at the right step.
  for(const [i,p] of llmPrompts.entries()){
    near(p.attention.reduce((a,b)=>a+b,0),1);
    near(p.next.reduce((a,[,q])=>a+q,0),1);
    assert.equal(p.attention.length,p.tokens.length);
    assert.equal(p.tokens.join(''),p.text);
    for(let step=1;step<=6;step++){
      const html=demos.llm[3](i,step);
      assert(html.includes('Step '+step+' of 6'));
      assert.doesNotMatch(html,/NaN|undefined/);
    }
    // Scores are log probabilities plus a constant, so softmax gives the bars back.
    const scores=p.next.map(([,q])=>Math.log(q)+4),z=scores.reduce((a,s)=>a+Math.exp(s),0);
    scores.forEach((s,k)=>near(Math.exp(s)/z,p.next[k][1]));
    assert(demos.llm[3](i,6).includes(p.text+' '+p.next[0][0]));
  }
}
verifyIntro();
