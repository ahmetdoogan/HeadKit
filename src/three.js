import * as THREE from 'three'
import {deformed,irisUV} from './art/mesh.js'
import {pivot,rigPose} from './art/pose.js'
import {raster} from './art/soft.js'

// Mesh coordinates use the drawing convention (+Y down). WebGL uses +Y up.
function geometryPositions(array,out=new Float32Array(array.length)){
  for(let i=0;i<array.length;i+=3){
    out[i]=array[i]-pivot[0]
    out[i+1]=pivot[1]-array[i+1]
    out[i+2]=array[i+2]-pivot[2]
  }
  return out
}
function surface(part,light){
  const geom=new THREE.BufferGeometry()
  const vertices=new THREE.BufferAttribute(geometryPositions(part.pos),3)
  const uvs=new THREE.BufferAttribute(part.uvs.slice(),2)
  const changing=Object.keys(part.delta)
  if(changing.length)vertices.setUsage(THREE.DynamicDrawUsage)
  if(part.dynamicUV)uvs.setUsage(THREE.DynamicDrawUsage)
  geom.setAttribute('position',vertices)
  geom.setAttribute('uv',uvs)
  geom.setIndex(new THREE.BufferAttribute(part.idx,1))
  const options={side:THREE.DoubleSide,toneMapped:false,transparent:!!part.blend,depthWrite:!part.blend}
  if(typeof part.paint==='string')options.color=part.paint
  else{
    const tex=new THREE.CanvasTexture(part.paint.canvas)
    tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace
    tex.anisotropy=1
    options.map=tex
    if(!part.solid&&!part.blend)options.alphaTest=part.alpha
  }
  const mat=new THREE.MeshBasicMaterial(options)
  if(options.map&&part.parent!=='back'&&!part.dynamicUV){
    geom.computeVertexNormals()
    const skin=part.name==='Baş · ten'
    mat.customProgramCacheKey=()=>skin?'headkit-skin':'headkit-volume'
    mat.onBeforeCompile=shader=>{
      shader.uniforms.inkPower=light
      shader.vertexShader='varying vec3 vInkNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vInkNormal=normalMatrix*normal;')
      shader.fragmentShader='varying vec3 vInkNormal; uniform float inkPower;\n'+shader.fragmentShader.replace('#include <color_fragment>',[
        '#include <color_fragment>',
        'vec3 n=normalize(vInkNormal); if(n.z<0.0)n=-n;',
        'float l=dot(n,vec3(.75,.421,.51));',
        'vec3 shade=mix(vec3(.62,.56,.65),vec3(.89,.86,.92),smoothstep(-.08,.28,l));',
        'shade=mix(shade,vec3(1.035,1.,1.),smoothstep(.28,.62,l));',
        'shade=mix(shade,vec3(1.28,1.2,1.13),smoothstep(.62,1.,l));',
        'diffuseColor.rgb*=mix(vec3(1.),shade,inkPower);',
        skin?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.83,.78),smoothstep(.84,1.,n.x)*inkPower*.43);':''
      ].join('\n'))
    }
  }
  const obj=new THREE.Mesh(geom,mat)
  obj.frustumCulled=false
  obj.name=part.name
  obj.renderOrder=part.order
  const accumulated=changing.length?new Float32Array(part.pos.length):null
  let last=null
  function update(pose){
    if(part.fixedPresence)mat.opacity=Math.max(part.fixedPresence,pose.cry||0)
    if(part.visibility){
      mat.opacity=pose[part.visibility]||0;obj.visible=mat.opacity>.001
    }
    let dirty=changing.length>0&&(!last||changing.some(k=>last[k]!==pose[k]))
    let uvDirty=part.dynamicUV&&(!last||last.lookX!==pose.lookX||last.lookY!==pose.lookY||dirty)
    if(dirty){geometryPositions(deformed(part,pose,accumulated),vertices.array);vertices.needsUpdate=true}
    if(uvDirty){irisUV(part,accumulated||part.pos,pose,uvs.array);uvs.needsUpdate=true}
    last=pose
  }
  return {obj,part,update,dispose(){obj.removeFromParent();geom.dispose();mat.map?.dispose();mat.dispose()}}
}

export class StudioView{
  constructor(canvas,{requireWebGL=false,offlineRenderer=null}={}){
    this.light={value:.26}
    this.canvas=canvas
    const opts={alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true}
    const gl=offlineRenderer?null:canvas.getContext('webgl2',opts)
    this.state={w:1024,h:1024,centerX:512,centerY:512,span:1024,transparent:false}
    this.drawables=new Map()
    if(gl||offlineRenderer){
      const renderer=this.renderer=offlineRenderer||new THREE.WebGLRenderer({canvas,context:gl,...opts})
      renderer.setClearColor(0x000000,0)
      this.scene=new THREE.Scene()
      this.cam=new THREE.OrthographicCamera(-512,512,512,-512,1,4800)
      this.cam.position.z=1800
      this.groups={}
      for(const key of ['head','body','back']){
        const group=this.groups[key]=new THREE.Group()
        group.name=key;this.scene.add(group)
      }
    }else if(requireWebGL)throw Error('WebGL 2 unavailable')
    this.configure({})
  }
  assign(parts){
    this.parts=parts
    if(!this.renderer)return
    for(let [part,d] of this.drawables)if(!parts.includes(part)){d.dispose();this.drawables.delete(part)}
    for(const part of parts)if(!this.drawables.has(part)){
      const draw=surface(part,this.light)
      this.drawables.set(part,draw)
      this.groups[part.parent].add(draw.obj)
    }
  }
  configure(next){
    Object.assign(this.state,next)
    const {w,h,span,centerX,centerY,transparent}=this.state
    if(!this.renderer){
      if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
      return
    }
    if(this.canvas.width!==w||this.canvas.height!==h)this.renderer.setSize(w,h,false)
    const cam=this.cam
    cam.left=-span*w/h/2;cam.right=-cam.left;cam.top=span/2;cam.bottom=-cam.top
    cam.position.x=centerX;cam.position.y=-centerY
    cam.updateProjectionMatrix()
    this.groups.back.visible=!transparent
  }
  render(pose){
    if(!this.parts)return
    if(!this.renderer){
      raster(this.parts,pose,{...this.state,canvas:this.canvas})
      return
    }
    let rig=rigPose(pose)
    for(const k in this.groups){
      const {rot,at}=rig[k],group=this.groups[k]
      group.position.set(at[0],-at[1],at[2])
      group.rotation.set(...rot,'YXZ')
    }
    for(const d of this.drawables.values())d.update(pose)
    this.renderer.render(this.scene,this.cam)
  }
  dispose(){
    for(const d of this.drawables.values())d.dispose()
    this.drawables.clear()
    this.renderer?.dispose()
  }
}
