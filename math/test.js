/* Exercise the generated offline reader with a minimal DOM in Node. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../START-HERE.html'),'utf8');
const [markup,js]=html.split('<script>');
const visuals=fs.readFileSync(path.join(__dirname,'test_visuals.js'),'utf8');
const nodes=new Map();
function parse(s){
  for(const [tag,id] of s.matchAll(/<\w+\s+[^>]*?\bid="([^"]+)"[^>]*>/g)){
    nodes.set(id,{
      id, type:tag.match(/type="([^"]+)"/)?.[1],value:tag.match(/value="([^"]+)"/)?.[1]??'0',
      set innerHTML(value){this.markup=value;parse(value)},get innerHTML(){return this.markup},
      addEventListener(name,fn){this[name]=fn},focus(){},setAttribute(){},
      classList:{add(){},remove(){},toggle(){}},
      querySelector(s){return s==='h1'?{textContent:this.markup.match(/<h1>(.*?)<\/h1>/)[1]}:null}
    });
  }
}
parse(markup);
function test(){
  assert.equal(chapters.length,18);
  assert.equal(checkAnswer('[−1, 1/2]',[-1,.5]),'');
  for(const bad of ['','1/0','1,','wrong','2'])assert(checkAnswer(bad,[0]));
  assert(checkAnswer('0.0054',[.005]));
  assert(checkAnswer('0.0004',[0]));
  assert(checkAnswer('-0.005',[.005]));
  assert(checkAnswer('0.0708',[.0703125]));
  assert.equal(checkAnswer('0.070',[.0703125]),'');
  assert.equal(checkAnswer('1/200',[.005]),'');
  // Persona round 1: answers written like the lesson writes them, and feedback that names the slip.
  for(const ok of ['x = -2','x=−2','x ≈ -2','= -2'])assert.equal(checkAnswer(ok,[-2]),'',ok);
  assert.match(checkAnswer('3',[-3]),/sign/);
  assert.match(checkAnswer('0.07',[.0703125]),/Close/);
  assert.match(checkAnswer('21',[5]),/Not quite/);
  assert.equal(signTail(8,7),9/256);
  assert(Math.abs(calcKL(.9,.6)-.226289161)<1e-8);
  const result=actualModel(2,1,1);
  assert(Math.abs(result.original+6.67699514)<1e-6);
  assert(Math.abs(result.s-1.104193)<1e-6);
  assert(Math.abs(result.kl-1.3794352)<1e-5);
  for(const [i,c] of chapters.entries()){
    location.hash=lessonLink(i+1);render();
    assert(el('page').innerHTML.includes(esc(c.title)));
    const name=c.body.find(v=>v.startsWith('@ ')).slice(2);
    const fields=demos[name][2];
    el('demo-reset').onclick();
    fields.forEach(([,a,b],j)=>{
      const input=el('demo-i'+j);
      for(const v of Array.isArray(a)?a.map((_,k)=>k):[a,b]){
        input.value=v;input.input();
        assert.doesNotMatch(el('demo-out').innerHTML,/NaN|Infinity/);
      }
      el('demo-reset').onclick();
    });
    assert.equal(c.problems.length,4);
    c.problems.forEach((p,j)=>{
      const submit=()=>el('form'+j).onsubmit({preventDefault(){}});
      el('q'+j).value='incorrect';submit();assert.equal(lessonCount(i+1),j);
      el('q'+j).value=p.a.map(v=>v.toFixed(3)).join(', ');submit();
      assert.equal(lessonCount(i+1),j+1);
    });
  }
  location.hash='#intro';render();
  assert(el('page').innerHTML.includes('What is an LLM?'));
  assert(el('nav').innerHTML.includes('href="#intro" aria-current="page"'));
  demos.llm[2].forEach(([,a,b],j)=>{
    for(const v of Array.isArray(a)?a.map((_,k)=>k):[a,b]){
      el('demo-i'+j).value=v;el('demo-i'+j).input();
      assert.doesNotMatch(el('demo-out').innerHTML,/NaN|Infinity|undefined/);
    }
  });
  location.hash='#further';render();
  assert.equal(el('page').innerHTML.match(/class="pick"/g).length,further.length);
  assert(further.length>=12);
  // Background picker: saved in state, changes the examples in lessons.
  location.hash='#start';render();
  assert(el('page').innerHTML.includes('What’s your background?'));
  for(const [id] of backgrounds){
    el('bg-'+id).onclick();
    assert.equal(state.background,id);
    for(const key of Object.keys(analogies)){
      const html=analogy(key),i=backgrounds.findIndex(b=>b[0]===id);
      assert(html.includes(esc(analogies[key][i+1])),id+' '+key);
    }
  }
  el('bg-security').onclick();
  location.hash=lessonLink(13);render();
  assert(el('page').innerHTML.includes('taint tracking'));
  assert(el('bgnote').textContent.includes('Security researcher'));
  location.hash=lessonLink(18);render();
  assert.equal(el('bar').value,72);
  location.hash='#readings';render();
  assert.equal(el('page').innerHTML.match(/class="reading"/g).length,22);
  location.hash='#start';render();assert(el('page').innerHTML.includes('Resume lesson 18'));
}
for(const disabled of [false,true]){
  const storage=new Map();
  vm.runInNewContext(js.split('</script>')[0]+'\n'+visuals+'\n('+test.toString()+')()',{
    assert,location:{hash:''},document:{getElementById:id=>nodes.get(id),addEventListener(){}},
    window:{scrollTo(){},addEventListener(){}},
    localStorage:{getItem:k=>storage.get(k)??null,setItem(k,v){if(disabled)throw Error();storage.set(k,v)}}
  });
}
console.log('Passed with and without storage. Lesson 00, 18 lessons, Go further, 72 answer checks, 22 readings, SVG geometry and model checks.');
