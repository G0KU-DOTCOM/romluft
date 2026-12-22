const Spatial=require('./spatial-model.js')
function ok(value,what){if(!value)throw Error(what)}
const plan={width:9,depth:6,height:3,base:350,windowFlow:300,initial:500,outside:420,rate:.25,length:45,pause:10,mix:.01,mode:'closed',empty:true,walls:[],inlets:[110],outlets:[753],windows:[4,13],students:Array.from({length:25},(_,i)=>36*(6+Math.floor(i/8)*4)+4+i%8*4),staff:[84]}
function simulate(changes,dt=.5){
 const result=Spatial.run({...plan,...changes},dt)
 ok(Math.abs(result.balance)<Math.max(1,result.emitted*.0001),'mass balance')
 return result
}
const base=simulate({}),fresh=simulate({mode:'open'}),sealed=simulate({base:0})
ok(fresh.mean.at(-1)<base.mean.at(-1),'window exchange')
ok(Math.abs(sealed.mean.at(-1)-(500+90*1000*(.25*25+.442)/162))<.01,'sealed mass')
const wall=Array.from({length:24},(_,i)=>36*i+18)
const split=simulate({walls:wall,base:0,students:[325],staff:[]})
ok(split.frames.at(-1)[350]===500,'wall impermeability')
function rejects(changes){
 let failed=false
 try{Spatial.run({...plan,...changes})}catch{failed=true}
 ok(failed,'should reject invalid input')
}
rejects({walls:wall,students:[]})
rejects({windows:[400]})
rejects({staff:[110]})
const multi=simulate({inlets:[110,120],outlets:[750,770]})
ok(multi.ranking[0].avg!==base.ranking[0].avg,'vent positions')
const clean=simulate({students:[],staff:[],initial:420})
ok(clean.mean.at(-1)===420,'constant background')
const finer=simulate({},.25)
ok(Math.abs(finer.mean.at(-1)-base.mean.at(-1))<10,'time refinement')
const recess=simulate({mode:'break'})
ok(recess.mean[45]===base.mean[45]&&recess.mean[55]<base.mean[55],'window schedule')
console.log('Spatial tests passed',base.mean.at(-1),base.ranking[0],base.ranking.at(-1),fresh.mean.at(-1),finer.mean.at(-1))
