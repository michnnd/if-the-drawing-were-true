import {serve,launch} from './lib.mjs';import fs from 'fs';
const s=await serve(),b=await launch();fs.mkdirSync('shots/dev',{recursive:true});
const one=async(n,i,t,w=1500,h=1000)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(8000);await p.goto(s.url);await p.waitForTimeout(800);
 if(i>=0){await p.click('#open-gallery');await p.click(`#cards button >> nth=${i}`);await p.waitForTimeout(400)}
 else{const q=await p.locator('#pad').boundingBox(),k=q.width/1000;for(const [x,y,r] of [[300,330,100],[640,255,32]]){for(let j=0;j<=24;j++){await p.mouse.move(q.x+(x+r*Math.cos(j/24*6.3))*k,q.y+(y+r*Math.sin(j/24*6.3))*k);if(!j)await p.mouse.down()}await p.mouse.up()}}
 if(t){await p.click('#go');await p.waitForTimeout(t)} await p.screenshot({path:`shots/dev/${n}.jpg`,type:'jpeg',quality:90});await p.close()};
await Promise.all([one('ring',0,7600),one('flood',-1,5600),one('paper',-1,0)]);await one('tides',1,5600);
const p=await b.newPage({viewport:{width:1500,height:1000}});await p.goto(s.url);await p.waitForTimeout(800);await p.evaluate(()=>{document.querySelector('#survey').scrollIntoView({block:'end'});scrollBy(0,120)});await p.waitForTimeout(300);await p.screenshot({path:'shots/dev/survey.jpg',type:'jpeg',quality:90});
await b.close();s.close();
