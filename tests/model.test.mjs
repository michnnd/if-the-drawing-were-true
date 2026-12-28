import * as M from '../js/model.js';
let bad=0;const near=(n,a,b,tol)=>{const ok=Math.abs(a-b)<=tol;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,+a.toPrecision(5),'expected',b)};
near('real Moon width in the sky (deg)',M.REAL_ANGLE,0.518,0.003);
near('real month (days)',M.month(M.K.moonD)/24,27.32,0.01);
near('real tide range (m)',M.tideRange(M.K.moonD,M.K.moonR).range,0.535,0.02);
near('fluid Roche limit (km)',M.FLUID*M.K.earthKm,18365,150);
near('real ground temperature (C)',M.groundTemp(M.K.sunD,M.K.sunR),14.5,1.5);
near('town tide, real Moon (m)',M.townTide(M.K.moonD,M.K.moonR),.0895,.01);near('typical textbook Moon is torn',M.fate(2.62)==='ring'?1:0,1,0);near('typical student Moon is whole',M.fate(3.72)==='whole'?1:0,1,0);near('full moonlight = 1',M.moonlight(M.K.moonD,M.K.moonR),1,1e-9);
// far-field check: exact tide against the textbook formula 3/2 mu R / D^3
near('exact tide meets the far-away formula',M.tideRange(600,.2727).range/(1.5*M.K.mu*6371000/600**3),1,0.002);
// geostationary check: an orbit of 6.6 Earth radii takes one day
near('24 h orbit radius',M.month(6.63)/24,1,0.01);
// scaling: twice as far, 1/8 the tide, 2.83 times the month
near('tide falls with cube',M.tideRange(60,.2727).range/M.tideRange(120,.2727).range,8,0.1);
near('month grows with 3/2 power',M.month(120)/M.month(60),2.828,0.001);
near('transit altitude of far Moon at 14 degrees south',Math.max(...Array.from({length:4000},(_,i)=>Math.asin(M.moonAt(i/10,60.34,.27).dir[1])*180/Math.PI)),30.3,1);
{const r=M.read({x:0,y:0,r:10},{x:26,y:0,r:3});near('read D',r.D,2.6,1e-9);near('read s',r.s,.3,1e-9)}
for(const D of [2.6,3,3.77,5,8,12,20,30,60.34]){const t=M.tideRange(D,.2727);console.log('D',D,'x',M.times(D).toFixed(1),'angle',M.angle(.2727,D-1).toFixed(1),'tide',t.lo.toFixed(1),t.hi.toFixed(1),'month h',M.month(D).toFixed(1),M.fate(D))}
for(const [D,s] of [[4,1.5],[8,3],[12,4],[30,3]])console.log('sun',D,s,M.groundTemp(D,s).toFixed(0),'angle',M.angle(s,D-1).toFixed(0));
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
