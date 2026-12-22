'use strict'
importScripts('model.js','spatial-model.js')
onmessage=({data:{plan,search}})=>{
  try{
    if(!search){postMessage({result:Spatial.run(plan)});return}
    const used=new Set(Spatial.kinds.flatMap(k=>plan[k]))
    const positions=[112,126,139,436,463,724,738,751].filter(i=>!used.has(i))
    let best=Infinity,choice,valid=0,tried=0
    for(const k of ['inlets','outlets'])for(const i of positions){
      postMessage({progress:[++tried,positions.length*2]})
      try{
        const trial={...plan,[k]:[i,...plan[k].slice(1)]}
        const result=Spatial.run(trial)
        if(result.isolated)continue
        const score=result.ranking[0].avg
        valid++
        if(score<best){best=score;choice={k,i}}
      }catch(e){if(!e.message.includes('luftvei'))throw e}
    }
    postMessage({suggestion:{best,choice,valid}})
  }catch(e){postMessage({error:e.message})}
}
