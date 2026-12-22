'use strict'
// Two source-free decay intervals under comparable outdoor conditions.
function estimateExchange({volume,outdoor,closed,open,count}){
  if(!Number.isInteger(count)||count<1||count>4||!Number.isFinite(volume)||volume<=0||
      !Number.isFinite(outdoor)||outdoor<300||outdoor>1500)throw Error('Sjekk rommål, antall vinduer og utendørs CO₂.')
  function rate([start,end,time]){
    if(![start,end,time].every(Number.isFinite)||time<=0||time>360||start>10000||
      start<=end||end<=outdoor)throw Error('I begge forsøk må start være høyere enn slutt og slutt høyere enn ute. Bruk 1–360 minutter.')
    return 60*Math.log((start-outdoor)/(end-outdoor))/time
  }
  const a=rate(closed),b=rate(open)
  if(b<=a)throw Error('Målingene viser ingen økning med åpne vinduer. Sjekk vær, ventilasjonsdrift og målepunkter før du sammenligner.')
  return {a,b,base:a*volume,extra:(b-a)*volume/count}
}
if(typeof module!=='undefined')module.exports=estimateExchange
