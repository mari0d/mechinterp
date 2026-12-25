/* Real-browser checks that the Node fake DOM cannot make: pointer drags on every
   draggable plot, taps on the grid, the lesson 9 sweep, lesson 18 playback and layout.
   Run: node math/test_browser.js   (needs Chrome; set CHROME if it is not found) */
const assert=require('node:assert/strict'),path=require('node:path');
const {launch}=require('./chrome.js');
const page='file://'+path.resolve(__dirname,'../START-HERE.html');

(async()=>{
  const b=await launch({width:1200,height:900});
  let checks=0;
  // The hashchange handler renders and scrolls to the top, so let it run first.
  const go=async hash=>{await b.eval(`location.hash='#${hash}'`);await b.sleep(150)};
  try{
    await b.open(page+'#start');
    const lessons=await b.eval(`chapters.map((c,i)=>[i+1,c.body.find(s=>s.startsWith('@ ')).slice(2)]).filter(([,n])=>plots[n])`);
    const targets=[['start','matrix'],...lessons.map(([n,name])=>['lesson-'+n,name])];
    assert.deepEqual(lessons.map(([n])=>n),[3,4,5,7,8,9,10]);
    for(const [hash,name] of targets){
      await go(hash);
      await b.eval(`el('demo').scrollIntoView({block:'center'})`);
      // Screen position of a value pair, and the values the sliders and handle show.
      const screen=xy=>b.eval(`(()=>{const svg=el('demo-out').querySelector('svg');
        const p=new DOMPoint(...gridPoint('${name}',${xy})).matrixTransform(svg.getScreenCTM());return [p.x,p.y]})()`);
      const read=()=>b.eval(`(()=>{const f=demos['${name}'][2];
        const v=[0,1].map(i=>Number(el('demo-i'+i).value));
        const t=el('demo-out').querySelector('.handle').getAttribute('transform');
        return {v,t,want:'translate('+gridPoint('${name}',...v).join(' ')+')',fields:f.slice(0,2).map(x=>x.slice(1,4))}})()`);
      const start=await read();
      // Aim for a point a quarter of the way into each range, on the slider steps.
      const goal=start.fields.map(([lo,hi,step],i)=>{
        let v=lo+step*Math.round((hi-lo)/4/step);
        if(v===start.v[i])v+=step;
        return v;
      });
      await b.drag(await screen(start.v),await screen(goal));
      let now=await read();
      assert.deepEqual(now.v,goal,hash+' drag lands on '+goal);
      assert.equal(now.t,now.want,hash+' handle follows the drag');
      // A tap elsewhere on the grid moves the handle there too.
      const tap=start.fields.map(([lo,hi,step])=>lo+step*Math.round(3*(hi-lo)/4/step));
      await b.click(...await screen(tap));
      now=await read();
      assert.deepEqual(now.v,tap,hash+' tap');
      assert.equal(now.t,now.want);
      // A drag that starts outside the plot must not move anything.
      const box=await b.eval(`(()=>{const r=el('demo-out').querySelector('svg').getBoundingClientRect();return [r.left,r.top]})()`);
      await b.drag([box[0]-30,box[1]+40],[box[0]+60,box[1]+80]);
      assert.deepEqual((await read()).v,tap,hash+' ignores drags from outside');
      checks+=4;
    }
    // Lesson 9: the sweep button visits the four alignments in order.
    await go('lesson-9');
    for(const d of [45,135,225,315,45]){
      await b.eval(`el('align').click()`);
      assert.equal(await b.eval(`el('angle').value`),String(d));
      assert(await b.eval(`el('rotation').textContent.includes('Aligned')`));
      checks++;
    }
    // The background picker survives a reload (it is saved with progress).
    await go('start');
    await b.eval(`el('bg-hardware').click()`);
    await b.open('about:blank');await b.open(page+'#lesson-8');
    assert(await b.eval(`el('page').innerHTML.includes('scope probe')`),'hardware example after reload');
    assert.match(await b.eval(`el('bgnote').textContent`),/Hardware/);
    checks++;
    // Lesson 00: Play walks the six steps of one prediction.
    await go('intro');
    await b.eval(`el('demo-play').click()`);
    await b.sleep(3500);
    assert.equal(await b.eval(`el('demo-i1').value`),'2');
    await b.eval(`el('demo-play').click()`);
    checks++;
    // Lesson 18: Play restarts at step 1 and advances; touching the slider pauses.
    await go('lesson-18');
    assert.equal(await b.eval(`el('demo-i3').value`),'6');
    await b.eval(`el('demo-play').click()`);
    assert.equal(await b.eval(`el('demo-i3').value`),'1');
    assert.match(await b.eval(`el('demo-play').textContent`),/Pause/);
    await b.sleep(3500);
    assert.equal(await b.eval(`el('demo-i3').value`),'2');
    assert(await b.eval(`el('demo-out').innerHTML.includes('Step 2 of 6')`));
    await b.eval(`el('demo-i3').value=4;el('demo-i3').dispatchEvent(new Event('input'))`);
    assert.match(await b.eval(`el('demo-play').textContent`),/Play/);
    await b.sleep(3500);
    assert.equal(await b.eval(`el('demo-i3').value`),'4','paused');
    // Leaving the lesson mid-play must not throw.
    await b.eval(`el('demo-play').click()`);
    await go('lesson-17');
    await b.sleep(3500);
    checks+=4;
    // Layout: nothing wider than the screen on a phone, and every diagram fits its box.
    for(const width of [390,1200]){
      await b.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});
      for(const hash of ['start','intro','lesson-5','lesson-18','further']){
        await go(hash);
        // Phones draw draggable plots at 125% and clip them on purpose (styles.css).
        const over=await b.eval(`[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('table,.draggable')).map(e=>e.tagName+'.'+e.getAttribute('class')).slice(0,3)`);
        assert(await b.eval(`document.documentElement.scrollWidth<=innerWidth`),hash+' scrolls sideways at '+width+'px');
        assert.deepEqual(over,[],hash+' at '+width+'px overflows');
        checks++;
      }
    }
    // Side tutorials: each loads cleanly, its first Play advances, and it fits a phone screen.
    await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:true});
    for(const [dir,count] of [['speculative',3],['kv-cache',3],['sae',3]]){
      await b.open('about:blank');await b.open('file://'+path.resolve(__dirname,'../'+dir+'/index.html'));
      assert.equal(await b.eval(`document.querySelectorAll('.interactive').length`),count,dir);
      assert(await b.eval(`document.documentElement.scrollWidth<=innerWidth`),dir+' scrolls sideways');
      const play=await b.eval(`(document.querySelector('[id$="-play"]')||{}).id||''`);
      if(play){
        const name=play.slice(2,-5),step=play.replace('-play','-i')+(await b.eval('demos["'+name+'"][4].play'));
        await b.eval('el("'+play+'").click()');await b.sleep(3500);
        assert.equal(await b.eval('el("'+step+'").value'),'2',dir+' play');
      }
      checks+=3;
    }
    assert.deepEqual(b.errors,[],'page errors');
    console.log('Browser checks passed: '+checks+' (drags, taps, sweep, playback, layout).');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
