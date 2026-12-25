/* Sparse autoencoders: superposition readouts, the toy encoder/decoder, the examples, and every widget state. */
const {run}=require('../math/sidetest.js');
function check(){
  // Two features fit without interference; more features in two dimensions interfere.
  const d2=[saeDir(0,2),saeDir(1,2)];near(saeDot(d2[0],d2[1]),0);
  near(saeDot(saeDir(0,5),saeDir(1,5)),Math.cos(Math.PI/5));
  // ReLU with a threshold shrinks a lone feature by the threshold; JumpReLU rebuilds it exactly once neighbours are cut.
  const lone=[[1,1]];
  near(saeRun(lone,0.85,0).f[1],0.15,1e-12);near(saeRun(lone,0.85,0).err,0.85,1e-12);
  assert.equal(saeRun(lone,0.85,1).l0,1);near(saeRun(lone,0.85,1).err,0,1e-12);
  assert(saeRun(lone,0.3,1).l0>1,'low threshold lets neighbours fire');
  // Every example's highlighted span is in its text, and activations are in [0, 1].
  for(const ft of saeFeatures)for(const [text,span,act] of [...ft.top,...ft.random]){
    assert(text.includes(span),span);assert(act>=0&&act<=1);
  }
  // Persona round 1: captions must not contradict the output.
  assert(demos.saePack[3](3,6,7).includes('No active feature'));
  assert(demos.saeCode[3](2,.95,1).includes('cannot be separated'));
  assert(!demos.saeCode[3](0,.85,1).includes('cannot be separated'));
  sweep();
  for(let w=0;w<3;w++)for(let s=1;s<=3;s++)assert(demos.saeName[3](w,s).includes('Step '+s+' of 3'));
}
run(__dirname,check,'Sparse autoencoders: interference, shrinkage, JumpReLU, examples and every widget state checked.');
