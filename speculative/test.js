/* Speculative decoding: the math and every widget state, through the shared side-tutorial harness. */
const {run}=require('../math/sidetest.js');
function check(){
  // Rejection sampling is exactly lossless: min(p, q) + max(0, p − q) = p for any p and q.
  const r=rng(3);
  for(let t=0;t<1000;t++){
    const raw=n=>{const v=Array.from({length:n},()=>r());const z=v.reduce((a,b)=>a+b,0);return v.map(x=>x/z)};
    const p=raw(5),q=raw(5),{kept,extra,alpha}=specMix(p,q);
    p.forEach((pp,i)=>near(kept[i]+extra[i],pp));
    near(alpha,p.reduce((s,pp,i)=>s+Math.min(pp,q[i]),0));
  }
  // The simulation agrees with the target distribution.
  for(const q of [[.7,.2,.1],[.1,.1,.8],[1/3,1/3,1/3]])
    specSimulate([.5,.3,.2],q,20000,5).forEach((v,i)=>near(v,[.5,.3,.2][i],.015));
  // The expected tokens per round matches a direct simulation of rounds.
  for(const [k,a] of [[1,.85],[4,.8],[8,.6]]){
    const g=rng(9);let made=0;const N=40000;
    for(let i=0;i<N;i++){let n=0;while(n<k&&g()<a)n++;made+=n+1}
    near(made/N,specExpected(k,a),.03);
  }
  near(specExpected(4,.8)/(1+.05*4),2.8013,1e-4);
  // Known rounds with the fixed draws.
  const words=x=>x.out.map(o=>o[0]).join('|');
  assert.equal(words(specRound(specScenes[0],true,specDraws[0])),' mat|.| The');
  assert.equal(words(specRound(specScenes[0],false,specDraws[0])),' mat|.| The');
  assert.equal(words(specRound(specScenes[0],false,specDraws[1])),' floor');
  assert.equal(specRound(specScenes[0],false,specDraws[2]).out.length,5);
  assert.equal(words(specRound(specScenes[1],true,specDraws[0])),'10|)|:|↵|⇥');
  for(const s of specScenes)for(const pos of s.pos){
    near(pos.reduce((a,[, q])=>a+q,0),1,1e-9);near(pos.reduce((a,[,,p])=>a+p,0),1,1e-9);
  }
  // Persona round 1: the race explains a slowdown when there is one.
  assert(demos.specTimeline[3](8,.5,.3).includes('Slower than plain'));
  assert(!demos.specTimeline[3](4,.8,.05).includes('Slower than plain'));
  sweep();
  for(let step=1;step<=4;step++)for(let set=0;set<3;set++)for(let mode=0;mode<2;mode++)for(let w=0;w<2;w++)
    assert(demos.specRound[3](w,mode,set,step).includes('Step '+step+' of 4'));
}
run(__dirname,check,'Speculative decoding: lossless rule, speedup formula, known rounds and every widget state checked.');
