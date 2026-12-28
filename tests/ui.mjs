import {serve,launch} from './lib.mjs';
const s=await serve(),b=await launch();
async function circle(p,cx,cy,r,n=26){const q=await p.locator('#pad').boundingBox();const f=q.width/1000,X=x=>q.x+x*f,Y=y=>q.y+y*f;await p.mouse.move(X(cx+r),Y(cy));await p.mouse.down();for(let i=1;i<=n;i++){const t=i/n*6.283;await p.mouse.move(X(cx+r*Math.cos(t)),Y(cy+r*Math.sin(t)))}await p.mouse.up()}
async function run(v,i){
 const c=await b.newContext({viewport:v,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(6000);
 p.on('console',m=>m.type()==='error'&&console.log('error',m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message));
 const shot=async()=>p.screenshot({path:`shots/u${i++}.png`});
 await p.goto(s.url);await p.waitForTimeout(1500);await shot();
 await circle(p,300,330,100);await circle(p,640,250,34);await shot();
 await p.click('#go');await p.waitForTimeout(3200);await shot();
 await p.click('#where');await p.waitForTimeout(3900);await shot();
 await p.click('#retry');await p.waitForTimeout(300);await circle(p,30,300,14);await circle(p,870,300,4,10);await p.click('#go');await p.waitForTimeout(2500);await shot();
 await p.click('[data-mode=sun]');await circle(p,150,330,40);await circle(p,600,300,150);await p.click('#go');await p.waitForTimeout(5000);await shot();
 await c.close();
}
await Promise.all([run({width:1280,height:720},0),run({width:390,height:800},6)]);
await b.close();s.close();
