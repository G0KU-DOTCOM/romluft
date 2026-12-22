'use strict'
// Exact single-zone balance on a constant-flow interval. Rates in L/min,
// room in m³, outdoor airflow in m³/h, concentration in ppm.
function advance(c, outside, volume, flow, emission, minutes){
  const source=1000*emission/volume
  if(flow===0)return c+source*minutes
  const k=flow/(60*volume)
  return c+(outside-c+source/k)*(-Math.expm1(-k*minutes))
}
function lesson(s,mode){
  const values=[s.initial]
  let above=0,first=s.initial>1000?0:null,peak=s.initial
  const duration=2*s.length+s.pause
  for(let t=0;t<duration;t++){
    const recess=t>=s.length && t<s.length+s.pause
    const open=mode==='open'||(mode==='break'&&recess)
    const flow=s.base+(open?s.extra:0)
    const generation=recess&&s.empty?0:s.pupils*s.rate+s.teachers*.442
    const at=dt=>advance(values[t],s.outside,s.volume,flow,generation,dt)
    const next=at(1)
    const before=values[t]>1000,after=next>1000
    if(before===after)above+=Number(after)
    else{
      let lo=0,hi=1
      for(let i=0;i<30;i++){
        const mid=(lo+hi)/2
        if((at(mid)>1000)===before)lo=mid
        else hi=mid
      }
      above+=before?hi:1-hi
      if(first===null)first=t+hi
    }
    values.push(next)
    peak=Math.max(peak,next)
  }
  return {values,above,first,peak,end:values.at(-1)}
}
if(typeof module!=='undefined')module.exports={advance,lesson}
