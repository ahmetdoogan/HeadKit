import {makeCanvas,rgb} from './paint.js'
import {deformed,irisUV} from './mesh.js'
import {pivot,rigPose,rotationMatrix} from './pose.js'
const bits=new WeakMap()
function texture(paint){
  if(bits.has(paint))return bits.get(paint)
  const {canvas}=paint,w=canvas.width,h=canvas.height
  const img=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h)
  const t={w,h,pixels:new Uint32Array(img.data.buffer)}
  bits.set(paint,t)
  return t
}
function colorInt(c){let [r,g,b]=rgb(c);return ((255<<24)|(b<<16)|(g<<8)|r)>>>0}

// Deterministic z-buffer rasterizer for reusable thumbnails and WebGL-less devices.
export function raster(parts,pose,options={}){
  const {w=640,h=w,centerX=512,centerY=512,span=1024,transparent=false,clear,canvas=makeCanvas(w,h)}=options
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),px=new Uint32Array(img.data.buffer),depth=new Float32Array(w*h)
  const rig=rigPose(pose),scale=h/span
  depth.fill(-1e4)
  if(clear)px.fill(colorInt(clear))
  for(const part of parts){
    if(part.parent==='back'&&transparent)continue
    const opacity=part.fixedPresence?Math.max(part.fixedPresence,pose.cry||0):part.visibility?pose[part.visibility]||0:1
    if(opacity<.001)continue
    const tx=typeof part.paint==='string'?null:texture(part.paint),base=tx?0:colorInt(part.paint)
    const tw=tx?tx.w:1,th=tx?tx.h:1
    const trans=rig[part.parent],m=rotationMatrix(trans),origin=trans.at
    const verts=deformed(part,pose),p=new Float32Array(verts.length)
    const uv=irisUV(part,verts,pose),idx=part.idx
    for(let i=0;i<verts.length;i+=3){
      let x=verts[i]-pivot[0],y=verts[i+1]-pivot[1],z=verts[i+2]-pivot[2]
      p[i]=(origin[0]+x*m[0]+y*m[1]+z*m[2]-centerX)*scale+w/2-.5
      p[i+1]=(origin[1]+x*m[3]+y*m[4]+z*m[5]-centerY)*scale+h/2-.5
      p[i+2]=origin[2]+x*m[6]+y*m[7]+z*m[8]
    }
    const alpha=part.alpha*255
    for(let i=0;i<idx.length;i+=3){
      let a=idx[i],b=idx[i+1],c=idx[i+2],ax=p[3*a],ay=p[3*a+1],bx=p[3*b],by=p[3*b+1],cx=p[3*c],cy=p[3*c+1]
      const lo=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),hi=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
      const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bot=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
      if(lo>hi||top>bot)continue
      const ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay,d=ex*fy-fx*ey
      if(Math.abs(d)<1e-7)continue
      const inv=1/d,x1=fy*inv,y1=-fx*inv,x2=-ey*inv,y2=ex*inv
      for(let y=top;y<=bot;y++){
        let r=(lo-ax)*x1+(y-ay)*y1,s=(lo-ax)*x2+(y-ay)*y2
        for(let x=lo;x<=hi;x++,r+=x1,s+=x2){
          if(r<-.00001||s<-.00001||r+s>1.00001)continue
          const q=1-r-s,z=p[3*a+2]*q+p[3*b+2]*r+p[3*c+2]*s,j=y*w+x
          if(z<depth[j]-.001)continue
          let value=base
          if(tx){
            let u=(uv[a*2]*q+uv[b*2]*r+uv[c*2]*s)*tw,v=(uv[a*2+1]*q+uv[b*2+1]*r+uv[c*2+1]*s)*th
            const ix=u<0?0:u>=tw?tw-1:u|0,iy=v<0?0:v>=th?th-1:v|0
            value=tx.pixels[iy*tw+ix]
            if((value>>>24)<alpha)continue
            if(part.blend&&((value>>>24)<253||opacity<1)){
              const f=(value>>>24)/255*opacity,k=px[j]
              value=((Math.round(((value>>16)&255)*f+((k>>16)&255)*(1-f))<<16)|(Math.round(((value>>8)&255)*f+((k>>8)&255)*(1-f))<<8)|Math.round((value&255)*f+(k&255)*(1-f)))
            }
          }
          depth[j]=z;px[j]=value|0xff000000
        }
      }
    }
  }
  ctx.putImageData(img,0,0)
  return canvas
}
