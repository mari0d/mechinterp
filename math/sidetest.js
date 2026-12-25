/* Shared harness for side-tutorial tests: runs DIR/index.html's script in Node with a minimal DOM,
   then runs check() inside the page's scope. check() can use assert, near and sweep. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
function run(dir,check,message){
  const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
  const js=html.split('<script>')[1].split('</script>')[0];
  const nodes=new Map();
  function parse(s){
    for(const [tag,id] of s.matchAll(/<\w+\s+[^>]*?\bid="([^"]+)"[^>]*>/g)){
      nodes.set(id,{id,type:tag.match(/type="([^"]+)"/)?.[1],value:tag.match(/value="([^"]+)"/)?.[1]??'0',
        set innerHTML(v){this.markup=v;parse(v)},get innerHTML(){return this.markup},
        addEventListener(name,fn){this[name]=fn},setAttribute(){},classList:{add(){},remove(){}}});
    }
  }
  parse(html.split('<script>')[0]);
  const helpers=`
const near=(a,b,tol=1e-12)=>assert(Math.abs(a-b)<=tol,a+' vs '+b);
// Every widget, every control at its ends and middle (snapped to the slider steps): no broken numbers.
function sweep(){
  assert(el('page').innerHTML.includes(esc(lessonData.title)));
  for(const name of Object.keys(demos)){
    const target='w-'+name;
    demos[name][2].forEach(([,a,b,step],j)=>{
      for(const v of Array.isArray(a)?a.map((_,k)=>k):[a,b,a+step*Math.round((b-a)/2/step)]){
        el(target+'-i'+j).value=v;el(target+'-i'+j).input();
        assert.doesNotMatch(el(target+'-out').innerHTML,/NaN|Infinity|undefined/,name+' '+j+'='+v);
      }
      el(target+'-reset').onclick();
    });
  }
}`;
  vm.runInNewContext(js+'\n'+helpers+'\n('+check.toString()+')()',{
    assert,document:{getElementById:id=>nodes.get(id)},localStorage:{getItem:()=>null,setItem(){}}
  });
  console.log(message);
}
module.exports={run};
