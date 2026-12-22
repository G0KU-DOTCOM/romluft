// Input is a raster fitted to 36 × 24 cells of 30 pixels each.
const PlanReader=(()=>{
  const cols=36,rows=24,n=cols*rows
  function detect(gray,threshold=155,minThickness=4){
    const walls=new Set()
    // Find sustained ink runs, then collapse parallel scan lines into one centreline.
    for(const vertical of [false,true]){
      const length=vertical?rows:cols, across=vertical?cols:rows
      const stripes=Array.from({length:length},()=>new Uint8Array(across*30))
      for(let y=0;y<across*30;y++){
        let start=0
        for(let x=0;x<=length*30;x++){
          if(x<length*30 && gray[vertical?x*1080+y:y*1080+x]<threshold)continue
          if(x-start>=68){
            for(let j=Math.floor((start+15)/30);j<Math.floor((x+15)/30);j++)stripes[j][y]=1
          }
          start=x+1
        }
      }
      stripes.forEach((line,j)=>{
        let start=0
        for(let k=0;k<=line.length;k++){
          if(line[k])continue
          if(k-start>=minThickness && k-start<=52){
            const c=Math.floor((start+k-1)/60)
            // The model already seals the outer perimeter.
            if(c>0 && c<across-1)walls.add(vertical?j*cols+c:c*cols+j)
          }
          start=k+1
        }
      })
    }
    return walls
  }
  function regions(walls){
    const labels=new Int16Array(n)
    const groups=[]
    for(let i=0;i<n;i++){
      if(labels[i]||walls.has(i))continue
      const queue=[i],id=groups.push(queue)
      labels[i]=id
      for(const p of queue){
        for(const q of [p-cols,p+cols,p%cols?p-1:-1,(p+1)%cols?p+1:-1]){
          if(q>=0&&q<n&&!labels[q]&&!walls.has(q)){
            labels[q]=id
            queue.push(q)
          }
        }
      }
    }
    return {labels,groups}
  }
  function analyze(walls){
    const closed=new Set(walls),openings=[]
    // Only bridge short gaps with wall support on BOTH sides.
    for(const step of [1,cols]){
      for(const i of walls){
        const end=step===1?cols-1-i%cols:rows-1-Math.floor(i/cols)
        if(end<3||end=== (step===1?cols:rows)-1||!walls.has(i-step)||walls.has(i+step))continue
        const gap=[]
        for(let k=1;k<=Math.min(7,end-1);k++){
          const p=i+k*step
          if(walls.has(p)){
            if(walls.has(p+step)){
              gap.forEach(j=>closed.add(j))
              openings.push(gap)
            }
            break
          }
          gap.push(p)
        }
      }
    }
    const {groups,labels}=regions(closed)
    return {openings,groups,labels,connected:regions(walls).groups.length===1}
  }
  return {detect,analyze}
})()
if(typeof module!=='undefined')module.exports=PlanReader
