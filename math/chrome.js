/* A minimal Chrome DevTools Protocol driver for the browser tests. No npm packages.
   Needs Node 22 or later (built-in WebSocket and fetch) and Chrome or Chromium.
   Set CHROME to the browser binary if it is not in a usual place. */
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
const CHROME=process.env.CHROME||[
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'
].find(p=>fs.existsSync(p));

async function launch({width=1200,height=900}={}){
  if(!CHROME)throw Error('Chrome not found. Set CHROME to its path.');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mechinterp-chrome-'));
  const proc=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,
    '--no-first-run','--no-default-browser-check','--no-sandbox','--window-size='+width+','+height,'about:blank'],{stdio:'ignore'});
  const portFile=path.join(dir,'DevToolsActivePort');
  for(let i=0;!(fs.existsSync(portFile)&&fs.readFileSync(portFile,'utf8').includes('\n'));i++){
    if(i>300)throw Error('Chrome did not start');
    await sleep(50);
  }
  const port=fs.readFileSync(portFile,'utf8').split('\n')[0];
  const page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page');
  const ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok,bad)=>{ws.onopen=ok;ws.onerror=bad});
  let id=0;
  const pending=new Map(),listeners=new Set(),errors=[];
  ws.onmessage=e=>{
    const m=JSON.parse(e.data);
    if(m.id&&pending.has(m.id)){
      const [ok,bad]=pending.get(m.id);pending.delete(m.id);
      m.error?bad(Error(m.error.message)):ok(m.result);
    }else listeners.forEach(f=>f(m));
  };
  const send=(method,params={})=>new Promise((ok,bad)=>{pending.set(++id,[ok,bad]);ws.send(JSON.stringify({id,method,params}))});
  listeners.add(m=>{
    if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;errors.push(d.exception?.description||d.text)}
  });
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  return {
    send,errors,sleep,
    async open(url){
      const loaded=new Promise(ok=>{const f=m=>{if(m.method==='Page.loadEventFired'){listeners.delete(f);ok()}};listeners.add(f)});
      await send('Page.navigate',{url});
      await loaded;
    },
    async eval(expression){
      const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
      return r.result.value;
    },
    async mouse(type,x,y,pressed=type!=='mouseReleased'){
      await send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:pressed?1:0,clickCount:1});
    },
    // A real pointer drag: press, several moves, release.
    async drag([x0,y0],[x1,y1],steps=8){
      await this.mouse('mouseMoved',x0,y0,false);
      await this.mouse('mousePressed',x0,y0);
      for(let i=1;i<=steps;i++)await this.mouse('mouseMoved',x0+(x1-x0)*i/steps,y0+(y1-y0)*i/steps);
      await this.mouse('mouseReleased',x1,y1);
    },
    async click(x,y){await this.mouse('mousePressed',x,y);await this.mouse('mouseReleased',x,y)},
    async screenshot(file,clip){
      const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:!!clip,...(clip?{clip:{...clip,scale:1}}:{})});
      fs.writeFileSync(file,Buffer.from(r.data,'base64'));
    },
    async close(){ws.close();proc.kill();await sleep(300);fs.rmSync(dir,{recursive:true,force:true})}
  };
}
module.exports={launch};
