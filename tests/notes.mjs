import {serve,launch} from './lib.mjs';
const s=await serve(),b=await launch();
await Promise.all([[1280,800,'nd'],[390,800,'nm']].map(async([w,h,n])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(6000);p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(s.url);await p.waitForTimeout(900);
console.log(n,'sideways scroll:',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.locator('#notes').screenshot({path:`shots/${n}.png`})}));
await b.close();s.close();
