// How far off is the reading when the hand is shaky or the circle is not closed? 4,000 simulated drawings.
import {fit} from '../js/circle.js';import * as M from '../js/model.js';
let seed=20261228;const R=()=>(seed=seed*48271%2147483647)/2147483647,N=()=>Math.sqrt(-2*Math.log(R()))*Math.cos(6.2832*R());
const draw=(c,wob,open)=>{const p=[],a=R()*6.28,n=40,k=[2,3,5].map(f=>[f,N()*wob/1.7,R()*6.28]),e=1+N()*wob*2,rot=R()*3.14;for(let i=0;i<=n;i++){const t=a+(6.283*(1-open))*i/n;let r=c.r*(1+k.reduce((s,[f,m,q])=>s+m*Math.sin(f*t+q),0));let x=r*Math.cos(t)*e,y=r*Math.sin(t)/e;p.push({x:c.x+x*Math.cos(rot)-y*Math.sin(rot)+N()*.6,y:c.y+x*Math.sin(rot)+y*Math.cos(rot)+N()*.6})}return p};
const pct=(v,q)=>v.sort((a,b)=>a-b)[Math.floor(q*(v.length-1))];const out=[];
for(const [name,wob,open] of [['steady hand',.015,0],['shaky hand',.04,0],['shaky, a fifth of the circle missing',.04,.2]]){const e=[];for(let i=0;i<4000;i++){const r=12+R()*110,D=1.6+R()*6,s=.15+R()*.4,a={x:150,y:300,r},b={x:150+D*r,y:300,r:s*r},m=M.read(fit(draw(a,wob,open)),fit(draw(b,wob,open)));e.push(Math.abs(m.D/D-1)*100)}out.push([name,pct(e,.5).toFixed(1),pct(e,.95).toFixed(1)]);}
console.log(out.map(o=>`${o[0]}: median error ${o[1]}%, 95% under ${o[2]}%`).join('\n'));
if(+out[1][2]>15){console.log('FAILED');process.exit(1)}
