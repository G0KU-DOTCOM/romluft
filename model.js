// Cell-centred graph Laplacian. Blocked faces have zero normal flux.
function solve(w,h,walls,a,b,width,depth){
  const n=w*h, dx=width/w, dy=depth/h
  const p=new Float64Array(n), active=[a], seen=new Set(active)
  for(const i of active){
    for(const j of [i-w,i+w,i%w?i-1:-1,(i+1)%w?i+1:-1]){
      if(j>=0 && j<n && !walls.has(j) && !seen.has(j)){
        seen.add(j)
        active.push(j)
      }
    }
  }
  if(!seen.has(b)) return null
  const X=dy/dx,Y=dx/dy
  const cells=active.sort((a,b)=>a-b).map(i=>{
    const l=i%w && seen.has(i-1)?i-1:i, r=(i+1)%w && seen.has(i+1)?i+1:i
    const u=seen.has(i-w)?i-w:i,d=seen.has(i+w)?i+w:i
    return {i,l,r,u,d,s:(i===a)-(i===b),k:X*((l!==i)+(r!==i))+Y*((u!==i)+(d!==i))}
  })
  let err
  for(let pass=0;pass<3000;pass++){
    err=0
    for(const {i,l,r,u,d,s,k} of cells){
      const delta=s+X*(p[l]+p[r]-2*p[i])+Y*(p[u]+p[d]-2*p[i])
      p[i]+=1.8*delta/k
      err=Math.max(err,Math.abs(delta))
    }
    if(err<1e-6)break
  }
  const field=Array(n).fill([0,0,0])
  let total=0,squares=0
  for(const {i,l,r,u,d} of cells){
    const x=(p[l]-p[r])/(2*dx),y=(p[u]-p[d])/(2*dy),speed=Math.hypot(x,y)
    field[i]=[x,y,speed,(p[l]-p[i])/dx,(p[i]-p[r])/dx,(p[u]-p[i])/dy,(p[i]-p[d])/dy]
    total+=speed
    squares+=speed*speed
  }
  return {field,err,isolated:n-walls.size-active.length,
    uniform:total**2/((n-walls.size)*squares)}
}
if(typeof module!=='undefined')module.exports=solve
