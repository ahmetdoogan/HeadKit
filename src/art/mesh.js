import {clamp,lerp,smooth} from './paint.js'
// Each surface is sampled in 3D with morph targets for the rig.
// We store +Y down in the builder to use the illustrator's original coordinates.
const noMotion={}

export class Sculpt{
  constructor(anatomy,res=1,density=1){
    this.a=anatomy;this.c=anatomy.c;this.res=res;this.density=density;this.parts=[]
  }
  grid(name,paint,cols,rows,sample,opts={}){
    const {parent='head',order=0,keys=[],dynamicUV=null,alpha=.42,solid=false,rigJaw=false,sharp=false,group='Yüz'}=opts
    const nx=Math.max(1,Math.ceil(cols*(cols>12?this.density:1))),ny=Math.max(1,Math.ceil(rows*(rows>12?this.density:1)))
    const count=(nx+1)*(ny+1),pos=new Float32Array(count*3),uvs=new Float32Array(count*2)
    const idx=count>65535?new Uint32Array(6*nx*ny):new Uint16Array(6*nx*ny)
    const delta={}
    if(rigJaw)delta.jaw=new Float32Array(count*3)
    for(const k of keys)delta[k]=new Float32Array(count*3)
    const states=keys.map(k=>({[k]:1}))
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      let n=j*(nx+1)+i,u=i/nx,v=j/ny
      let r=sample(u,v,noMotion,i,j),p=r[0],uv=r[1]||[u,v]
      pos[n*3]=p[0];pos[n*3+1]=p[1];pos[n*3+2]=p[2]
      uvs[n*2]=uv[0];uvs[n*2+1]=uv[1]
      if(rigJaw){
        let m=(typeof rigJaw==='function')?rigJaw(p,u,v):this.a.mandible((p[0]-512)/this.a.sx+512,433+(p[1]-433-this.a.lift)/this.a.sy)
        delta.jaw[n*3+1]=m*39*this.a.sy
        delta.jaw[n*3+2]=-m*5
      }
      for(let k=0;k<keys.length;k++){
        let p2=sample(u,v,states[k],i,j)[0],a=delta[keys[k]]
        a[n*3]=p2[0]-p[0];a[n*3+1]=p2[1]-p[1];a[n*3+2]=p2[2]-p[2]
      }
      if(j<ny&&i<nx){
        let t=(j*nx+i)*6,b=n+nx+1
        idx[t]=n;idx[t+1]=b;idx[t+2]=n+1
        idx[t+3]=n+1;idx[t+4]=b;idx[t+5]=b+1
      }
    }
    let part={name,parent,group,paint,pos,uvs,idx,delta,dynamicUV,order,alpha,solid,sharp,nx,ny}
    this.parts.push(part)
    return part
  }
  layer(name,paint,cols,rows,project,opts={}){
    const [left,top,w,h]=paint.box
    return this.grid(name,paint,cols,rows,(u,v,state)=>[project(left+w*u,top+h*v,state,u,v)],opts)
  }
  // A profile drape fits the painted contour around an arc, even at its poles.
  shell(name,paint,cols,rows,top,bottom,profile,location,opts={}){
    return this.grid(name,paint,cols,rows,(u,v,state)=>{
      const a=lerp(-Math.PI/2,Math.PI/2,u),y=lerp(top,bottom,v),w=profile(y)
      const x=512+w*Math.sin(a)
      return [location(x,y,a,w,state),paint.uv(x,y)]
    },opts)
  }
  // Pigment strips are filled shapes between two cubic lines. Their edges
  // move independently as morph targets, including on the lids.
  ribbon(name,color,fn,opts={}){
    return this.grid(name,color,opts.divisions||38,opts.rows||1,(u,v,s)=>[fn(u,v,s)],{solid:true,...opts})
  }
}

export function deformed(part,pose,out){
  const {pos,delta}=part
  if(!Object.keys(delta).length)return pos
  out??=new Float32Array(pos.length)
  out.set(pos)
  for(const k in delta){
    const f=pose[k]||0
    if(!f)continue
    const d=delta[k]
    for(let i=0;i<out.length;i++)out[i]+=d[i]*f
  }
  return out
}
export function irisUV(part,pts,pose,out){
  const a=part.dynamicUV
  if(!a)return part.uvs
  out??=new Float32Array(part.uvs.length)
  const cx=a.cx+(pose.lookX||0)*a.rangeX,cy=a.cy+(pose.lookY||0)*a.rangeY
  for(let i=0,j=0;i<pts.length;i+=3,j+=2){
    out[j]=(pts[i]-cx)/a.w+.5;out[j+1]=(pts[i+1]-cy)/a.h+.5
  }
  return out
}
