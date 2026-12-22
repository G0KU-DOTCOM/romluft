'use strict'
// Cell-centred finite volumes, metres, minutes and ppm above outdoor concentration.
const Spatial=(()=>{
  const field=typeof require==='function'?require('./model.js'):solve
  const n=864,cols=36
  const neighbors=i=>[i%36?i-1:-1,i%36<35?i+1:-1,i>=36?i-36:-1,i<828?i+36:-1]
  const kinds=['students','staff','inlets','outlets','windows','walls']
  function check(p){
    const ranges={width:[2,30],depth:[2,30],height:[2,10],base:[0,5000],windowFlow:[0,2000],initial:[300,5000],outside:[300,1500],rate:[.05,1],length:[5,120],pause:[0,60],mix:[.001,.05]}
    for(const [key,[lo,hi]] of Object.entries(ranges)){
      if(!Number.isFinite(p[key])||p[key]<lo||p[key]>hi)throw Error('Kontroller feltet '+key)
    }
    if(!Number.isInteger(p.length)||!Number.isInteger(p.pause)||!['closed','open','break'].includes(p.mode)||typeof p.empty!=='boolean')throw Error('Ugyldig timeplan.')
    const used=new Set()
    for(const [k,max] of Object.entries({walls:n-2,inlets:6,outlets:6,windows:12,students:80,staff:8})){
      if(!Array.isArray(p[k])||p[k].length>max)throw Error('For mange markører eller ugyldig plan.')
      for(const i of p[k]){
        if(!Number.isInteger(i)||i<0||i>=n||used.has(i))throw Error('Velg en ledig rute.')
        if(k==='windows'&&!neighbors(i).includes(-1))throw Error('Vinduer må stå på ytterkanten.')
        used.add(i)
      }
    }
    if(!p.inlets.length||!p.outlets.length)throw Error('Behold minst én tilluft og ett avtrekk. Sett luftmengden til 0 for å slå av.')
  }
  function run(p,dt=.5){
    check(p)
    if(![.25,.5,1].includes(dt))throw Error('Ugyldig tidssteg')
    const arr=()=>new Float64Array(n),cells=[],walls=new Set(p.walls)
    const links=new Int32Array(n*4).fill(-1),flux=new Float64Array(n*4),incoming=new Float64Array(n*4)
    const dx=p.width/36,dy=p.depth/24,V=dx*dy*p.height
    const loss=arr(),sink=arr(),generation=arr(),win=arr()
    for(let i=0;i<n;i++)if(!walls.has(i)){
      cells.push(i)
      neighbors(i).forEach((j,d)=>{if(j>=0&&!walls.has(j))links[i*4+d]=j})
    }
    // Superpose normalized potential fields. Total supply and extraction are balanced.
    if(p.base){
      const q=p.base/(60*V*p.inlets.length*p.outlets.length)
      for(const a of p.inlets)for(const b of p.outlets){
        const f=field(cols,24,walls,a,b,p.width,p.depth)
        if(!f||f.err>1e-5)throw Error('Ingen stabil luftvei mellom ventilene. Kontroller veggene eller sett anlegget til 0.')
        sink[b]+=q
        for(const i of cells){
          const v=f.field[i]
          if(v.length<7)continue
          flux[4*i]-=v[3]*dy*q
          flux[4*i+1]+=v[4]*dy*q
          flux[4*i+2]-=v[5]*dx*q
          flux[4*i+3]+=v[6]*dx*q
        }
      }
    }
    for(const i of cells){
      loss[i]=sink[i]
      for(let d=0;d<4;d++){
        const k=4*i+d
        if(links[k]<0)continue
        const mix=60*p.mix/(d<2?dx*dx:dy*dy)
        incoming[k]=mix+Math.max(0,-flux[k])
        loss[i]+=mix+Math.max(0,flux[k])
      }
    }
    for(const j of p.windows)win[j]=p.windowFlow/(60*V)
    for(const [group,rate] of [[p.students,p.rate],[p.staff,.442]])for(const i of group){
      const near=[i,...neighbors(i).filter(j=>j>=0&&!walls.has(j))]
      for(const j of near)generation[j]+=1000*rate/(V*near.length)
    }
    const air=arr(),rhs=arr(),diag=arr(),sums=arr(),peak=arr()
    const frames=[],mean=[]
    let samples=0,emitted=0,removed=0,ops=0
    for(const i of cells)air[i]=p.initial-p.outside
    function snapshot(){
      const frame=new Float32Array(n)
      let sum=0
      for(const i of cells){frame[i]=air[i]+p.outside;sum+=air[i]}
      frames.push(frame)
      mean.push(p.outside+sum/cells.length)
    }
    snapshot()
    for(let t=0;t<2*p.length+p.pause;t++){
      const recess=t>=p.length&&t<p.length+p.pause
      const people=!(recess&&p.empty),open=p.mode==='open'||(recess&&p.mode==='break')
      for(const i of cells)diag[i]=1/(1/dt+loss[i]+(open?win[i]:0))
      for(let sub=0;sub<1/dt;sub++){
        for(const i of cells){
          rhs[i]=air[i]/dt+(people?generation[i]:0)
          if(people)emitted+=generation[i]*dt*V
        }
        // Implicit upwind transport and diffusion. Alternate sweep order.
        for(let pass=0;;pass++){
          let error=0
          for(let k=0;k<cells.length;k++){
            const i=cells[pass%2?k:cells.length-1-k]
            let v=rhs[i]
            for(let j=i*4;j<i*4+4;j++)if(links[j]>=0)v+=incoming[j]*air[links[j]]
            const next=v*diag[i]
            error=Math.max(error,Math.abs(next-air[i]))
            air[i]=next
          }
          ops+=cells.length
          if(error<1e-6)break
          if(pass>2200||ops>180000000)throw Error('Beregningen ble for krevende. Prøv kortere tid eller lavere blanding.')
        }
        for(const i of cells)removed+=dt*V*air[i]*(sink[i]+(open?win[i]:0))
        if(people){
          samples++
          for(const i of p.students){
            sums[i]+=air[i]+p.outside
            peak[i]=Math.max(peak[i],air[i]+p.outside)
          }
        }
      }
      snapshot()
    }
    const ranking=p.students.map(i=>({i,avg:sums[i]/samples,peak:Math.max(peak[i],p.initial)})).sort((a,b)=>b.avg-a.avg)
    const balance=(mean.at(-1)-p.initial)*cells.length*V-emitted+removed
    const seen=new Set([p.inlets[0]])
    for(const i of seen)for(const j of neighbors(i))if(j>=0&&!walls.has(j))seen.add(j)
    const isolated=p.students.filter(i=>!seen.has(i)).length
    return {frames,mean,ranking,balance,emitted,removed,isolated}
  }
  return {run,check,kinds,neighbors}
})()
if(typeof module!=='undefined')module.exports=Spatial
