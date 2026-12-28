// Records the demo frame by frame with a controlled clock. Usage: film.mjs <scene> ; scenes run in parallel.
import {serve,launch} from './lib.mjs';import {spawn} from 'child_process';import fs from 'fs';
const FPS=30,name=process.argv[2],quick=process.argv[3]==='quick',s=await serve(),b=await launch(),c=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1.5}),p=await c.newPage();
p.setDefaultTimeout(15000);p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{let t=0,id=0,q=new Map();performance.now=()=>t;window.requestAnimationFrame=f=>(q.set(++id,f),id);window.cancelAnimationFrame=i=>q.delete(i);
 window.tick=dt=>{t+=dt;const r=[...q.values()];q.clear();r.forEach(f=>f(t));document.getAnimations().forEach(a=>{if(a.playState==='running'||a._f){a._f=1;a.pause();a.currentTime=(a.currentTime||0)+dt;const e=a.effect.getComputedTiming().endTime;if(a.currentTime>=e){a._f=0;a.finish()}}})}});
fs.mkdirSync('video/parts',{recursive:true});
const ff=spawn('nice',['-n','15','ffmpeg','-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-threads','2','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-r','30',`video/parts/${name}.mp4`],{stdio:['pipe','inherit','inherit']});
let n=0,rec=true;const cdp=await c.newCDPSession(p);
const f=async(k=1)=>{for(let i=0;i<k;i++){await p.evaluate(d=>window.tick(d),1000/FPS);n++;if(!rec||quick&&n%15)continue;const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:93,optimizeForSpeed:true});const buf=Buffer.from(data,'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}};
const sec=x=>f(Math.round(x*FPS));
await p.goto(s.url);await p.waitForTimeout(700);
await p.addStyleTag({content:`#pen{position:fixed;z-index:9;width:15px;height:15px;border-radius:50%;background:#d9362b;box-shadow:0 0 0 5px #d9362b44;pointer-events:none;transform:translate(-50%,-50%);left:-50px}
#cap{position:fixed;z-index:8;left:24px;top:172px;background:#fff;color:#17203a;font:650 23px/1.3 Schib;padding:9px 18px;max-width:430px}#cap:empty{display:none}
#card{position:fixed;inset:0;z-index:20;background:#0b1430;color:#fff;display:grid;place-content:center;gap:22px;padding:0 120px;font:780 58px/1.1 Schib;letter-spacing:-.022em;text-wrap:balance}#card small{font:450 25px/1.4 Schib;letter-spacing:0;color:#cdd8f2}#card[hidden]{display:none}`});
await p.evaluate(()=>{for(const [i,t] of [['pen','div'],['cap','p'],['card','div']]){const e=document.createElement(t);e.id=i;document.body.append(e)}card.hidden=true;addEventListener('pointermove',e=>{pen.style.left=e.clientX+'px';pen.style.top=e.clientY+'px'},true)});
const cap=t=>p.evaluate(t=>{cap.textContent=t},t),card=(h,x='')=>p.evaluate(([h,x])=>{card.hidden=!h;card.innerHTML=h?`<div>${h}</div>${x?`<small>${x}</small>`:''}`:''},[h,x]),hide=()=>p.evaluate(()=>{pen.style.left='-50px'});
async function circle(cx,cy,r,time=1.1){const q=await p.locator('#pad').boundingBox(),k=q.width/1000,X=x=>q.x+x*k,Y=y=>q.y+y*k,N=Math.round(time*FPS);await p.mouse.move(X(cx+r),Y(cy));await f(4);await p.mouse.down();for(let i=1;i<=N;i++){const t=i/N*6.35,w=r*(1+.02*Math.sin(3*t));await p.mouse.move(X(cx+w*Math.cos(t)),Y(cy+w*Math.sin(t)));await f()}await p.mouse.up();await f(3)}
const press=async q=>{const r=await p.locator(q).boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await f(9);await p.mouse.down();await p.mouse.up();await hide()};
const slide=async(a,z,time)=>{const N=Math.round(time*FPS);for(let i=1;i<=N;i++){const u=i/N,e=u*u*(3-2*u);await p.evaluate(v=>{blend.value=v;blend.dispatchEvent(new Event('input'))},a+(z-a)*e);await f()}};
const S={
 async open(){await card('Science books draw the Moon in the wrong place.','Researchers measured 30 textbook pictures. The typical Moon was 23 times too close.<br>Taylor and Grundstrom, 2011');await sec(5.4);await card('What if a drawing were exactly true?');await sec(2.6);await card('');await sec(.6);await press('#open-gallery');await sec(2.8);await press('#cards button >> nth=0');await p.waitForTimeout(400);await sec(2.6);await press('#go');await sec(15)},
 async own(){await sec(.4);await circle(300,330,100);await sec(.4);await circle(640,255,32,.8);await sec(1);await press('#go');await sec(14.5);await slide(0,1000,5);await sec(4)},
 async belong(){rec=false;await circle(300,330,100,.4);await circle(640,255,32,.4);await p.click('#go');await sec(3);rec=true;await press('#where');await sec(6.5);await press('#retry');await sec(1.8);await circle(30,320,14,.6);await circle(872,320,4,.4);await sec(.8);await press('#go');await sec(5.5)},
 async sun(){await press('[data-mode=sun]');await sec(.4);await circle(150,330,38,.7);await circle(600,300,150,1);await sec(.5);await press('#go');await sec(6.5)},
 async end(){await p.evaluate(()=>{document.querySelector('#survey').scrollIntoView({block:'center'})});await card('We measured 30 published diagrams.','The typical Moon is 15 times too close. Next: each dot is one diagram.');await sec(4);await card('');await sec(4.5);await card('No student has tried it yet.','The page says how we would test it, and what would count as failing.');await sec(4.2);await card('If the drawing were true','michnnd.github.io/if-the-drawing-were-true');await sec(3.5)}
};
const t0=Date.now();await S[name]();ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(name,n,'frames',((Date.now()-t0)/1000).toFixed(0)+'s');await b.close();s.close();
