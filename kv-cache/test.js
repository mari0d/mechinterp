/* KV cache: cache-size arithmetic, the work counts, prompt-reuse bookkeeping and every widget state. */
const {run}=require('../math/sidetest.js');
function check(){
  // Llama 3 8B: 128 KiB per token at 16 bits; 16 GiB at 128K tokens.
  assert.equal(kvBytes(1,8,2),131072);
  near(gib(kvBytes(128*1024,8,2)),16);
  near(gib(kvBytes(128*1024,32,2))/gib(kvBytes(128*1024,8,2)),4);
  // Work: prefill counts the prompt once; each later step adds one token with a cache, all tokens without.
  assert.equal(kvWork(1,true),4*kvLayers);assert.equal(kvWork(5,true),kvLayers);assert.equal(kvWork(5,false),8*kvLayers);
  assert.equal(kvTotal(8,true),(4+7)*kvLayers);
  assert.equal(kvTotal(8,false),[4,5,6,7,8,9,10,11].reduce((a,b)=>a+b)*kvLayers);
  // Reuse: the next turn reuses everything but the new message; a system-prompt edit reuses nothing.
  const total=kvSegments.reduce((a,s)=>a+s[1],0);
  assert.equal(total,11200);
  assert.equal(kvEdits[0][1],total-200);assert.equal(kvEdits[4][1],0);
  for(let i=1;i<kvEdits.length;i++)assert(kvEdits[i][1]<kvEdits[i-1][1]);
  // Persona round 1: small sizes read in MiB, not "0 GiB".
  assert.equal(size(4*2**20),'4 MiB');assert.equal(size(16*2**30),'16 GiB');
  assert(!demos.kvSize[3](0,0,2).includes('>0 GiB'));
  sweep();
  for(let step=1;step<=8;step++)for(const m of [0,1])assert(demos.kvSteps[3](m,step).includes('Step '+step+' of 8'));
}
run(__dirname,check,'KV cache: size formula, work counts, reuse and every widget state checked.');
