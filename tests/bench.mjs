import {serve,launch} from './lib.mjs';
const s=await serve(),b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});
p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),m.text().slice(0,600)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(s.url+'tests/bench.html');await p.waitForFunction('window.ready',null,{timeout:6000});await p.waitForTimeout(800);
const L=JSON.parse(process.argv[2]);let i=0;
for(const a of L){const r=await p.evaluate(a=>window.go(...a),a);console.log(JSON.stringify(a),JSON.stringify(r));await p.screenshot({path:`shots/b${i++}.png`})}
await b.close();s.close();
