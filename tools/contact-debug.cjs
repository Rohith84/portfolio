const fs = require('node:fs');
(async()=>{
 const pages=await (await fetch('http://127.0.0.1:9427/json/list')).json();
 const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);let id=0;const waiting=new Map();
 ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id)waiting.get(m.id)?.(m.result);else if(m.method==='Runtime.exceptionThrown'||m.method==='Log.entryAdded')console.log(JSON.stringify(m.params).slice(0,500));};
 const call=(method,params={})=>new Promise(r=>{waiting.set(++id,r);ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>(await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result?.value;
 await call('Runtime.enable');await call('Log.enable');await call('Page.enable');
 await call('Page.navigate',{url:'http://127.0.0.1:3001/contact-fluid-playground?stage='+(process.argv[2]||8)});
 for(let i=0;i<35;i++){await new Promise(r=>setTimeout(r,400));if(await evaluate("!!document.querySelector('canvas') && document.readyState==='complete'"))break}
 const sample=()=>evaluate("new Promise(resolve=>requestAnimationFrame(()=>{let c=document.querySelector('canvas'),g=c?.getContext('webgl2');if(!g)return resolve('no context');let p=new Uint8Array(c.width*c.height*4);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,p);let white=0;for(let i=0;i<p.length;i+=4)if(p[i]>128)white++;resolve({white,width:c.width,height:c.height,error:g.getError(),diag:document.querySelector('[role=status]')?.textContent,probe:c.dataset.probe})}))");
 await new Promise(r=>setTimeout(r,800)); console.log('before',await sample());
 for(let x=150;x<=550;x+=40)await call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y:330});
 console.log('mouse',await sample());
 await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:340}]});await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:270,y:340}]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 console.log('touch',await sample());
 const shot=await call('Page.captureScreenshot');fs.writeFileSync('docs/contact-fluid-stage-'+(process.argv[2]||8)+'.png',Buffer.from(shot.data,'base64'));ws.close();
})().catch(e=>{console.error(e);process.exit(1)});
