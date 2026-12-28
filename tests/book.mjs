// Step into every gallery diagram and take a picture of what it describes.
import {serve,launch} from './lib.mjs';
const s=await serve(),b=await launch();
await Promise.all([[0,1,2],[3,4,5]].map(async L=>{const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('error',m.text()));await p.goto(s.url);await p.waitForTimeout(900);
for(const i of L){await p.click('#open-gallery').catch(()=>{});if(i===0){await p.waitForTimeout(400);await p.screenshot({path:'shots/g_all.png'})}await p.click(`#cards button >> nth=${i}`);await p.waitForTimeout(500);if(i<2)await p.screenshot({path:`shots/g${i}a.png`});await p.click('#go');await p.waitForTimeout(5500);await p.screenshot({path:`shots/g${i}.png`});await p.click('#again')}}));
await b.close();s.close();
