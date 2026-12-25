import * as THREE from 'three';

const entries=[
 ['Étirements','stretch'],['Relaxation','relax'],['Éléments','elements'],
 ['Dos','dos'],['Respiration','breath'],['Renforcement','strength'],['Découvrir','discover']
];
const folders={desert_bronze:'bronze',desert_stone:'stone',crest_cinema:'crest'};
const DISCOVER_TURN_SPEED=2*Math.PI*(365/360)/12;
const models=new Map();
let activePreview=null;

function imageURL(style,key){return new URL(style==='crest_cinema'?`./crest398/${key}.webp?v=398`:style==='desert_stone'?`./desert397/stone/${key}.webp?v=397`:`./desert395/${folders[style]}/${key}.webp?v=395`,import.meta.url).href}
export function thumbs(style){return Object.fromEntries(entries.map(([,key])=>[key,imageURL(style,key)]))}

function roundedSquare(){
 const s=new THREE.Shape(),a=.48,r=.105;
 s.moveTo(-a+r,-a);s.lineTo(a-r,-a);s.quadraticCurveTo(a,-a,a,-a+r);
 s.lineTo(a,a-r);s.quadraticCurveTo(a,a,a-r,a);
 s.lineTo(-a+r,a);s.quadraticCurveTo(-a,a,-a,a-r);
 s.lineTo(-a,-a+r);s.quadraticCurveTo(-a,-a,-a+r,-a);
 return s;
}
function shield(){
 const s=new THREE.Shape();
 s.moveTo(0,.47);s.bezierCurveTo(.075,.385,.30,.39,.39,.31);
 s.lineTo(.39,-.15);s.bezierCurveTo(.38,-.29,.19,-.39,0,-.48);
 s.bezierCurveTo(-.19,-.39,-.38,-.29,-.39,-.15);
 s.lineTo(-.39,.31);s.bezierCurveTo(-.30,.39,-.075,.385,0,.47);
 return s;
}
async function sourceModel(style,key){
 if(!folders[style])throw Error('Style désert inconnu');
 const id=style+':'+key;
 if(!models.has(id))models.set(id,(async()=>{
  const texture=await new THREE.TextureLoader().loadAsync(imageURL(style,key));
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  const group=new THREE.Group(),stone=style==='desert_stone',crest=style==='crest_cinema';
  const side=new THREE.MeshStandardMaterial({color:crest?0x4b2f17:stone?0x4c3b32:0x68401e,roughness:stone?.94:.64,metalness:crest?.48:stone?.05:.3});
  if(crest && key!=='discover'){
   texture.offset.set(.5,.5);
   const face=new THREE.Mesh(new THREE.ShapeGeometry(shield(),12),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.02,depthWrite:false,side:THREE.DoubleSide}));
   group.add(face);
   group.userData.desertGeometry=face.geometry;
   group.userData.desertMaterials=[side,face.material];
  }else if(stone && key!=='discover'){
   // The stone artwork already includes the carved face AND the visible thickness.
   // A second extruded backing makes it look like two stacked objects.
   const face=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.02,depthWrite:false,side:THREE.DoubleSide}));
   group.add(face);
   group.userData.desertGeometry=face.geometry;
   group.userData.desertMaterials=[side,face.material];
  }else if(crest){
   // The discovery shield turns around its own solid, pointed outline.
   texture.repeat.set(1,1);texture.offset.set(.5,.5);
   const face=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.02,side:THREE.DoubleSide});
   const geometry=new THREE.ExtrudeGeometry(shield(),{depth:.12,steps:1,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:2,curveSegments:12});
   const base=new THREE.Mesh(geometry,[face,side]);base.position.z=-.06;group.add(base);
   group.userData.desertGeometry=geometry;
   group.userData.desertMaterials=[side,face];
  }else if(stone){
   // Discover alone turns: its image is mapped directly onto a single slab face.
   // There is no separate front plane hovering over the stone body.
   texture.repeat.set(1/.96,1/.96);texture.offset.set(.5,.5);
   const face=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.02,side:THREE.DoubleSide});
   const geometry=new THREE.ExtrudeGeometry(roundedSquare(),{depth:.14,steps:1,bevelEnabled:true,bevelThickness:.012,bevelSize:.006,bevelSegments:3,curveSegments:12});
   const base=new THREE.Mesh(geometry,[face,side]);base.position.z=-.07;group.add(base);
   group.userData.desertGeometry=geometry;
   group.userData.desertMaterials=[side,face];
  }else{
   const face=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.02,depthWrite:false,side:THREE.DoubleSide}));
   if(key==='discover'){
    texture.repeat.set(1/.96,1/.96);texture.offset.set(.5,.5);
    const geometry=new THREE.ExtrudeGeometry(roundedSquare(),{depth:.14,steps:1,bevelEnabled:true,bevelThickness:.012,bevelSize:.006,bevelSegments:3});
    const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.02,side:THREE.DoubleSide});
    const slab=new THREE.Mesh(geometry,[material,side]);slab.position.z=-.07;group.add(slab);
    face.geometry.dispose();face.material.dispose();
    group.userData.desertGeometry=geometry;group.userData.desertMaterials=[side,material];
   }else{
    group.add(face);group.userData.desertGeometry=face.geometry;group.userData.desertMaterials=[side,face.material];
   }
  }
  return group;
 })().catch(e=>{models.delete(id);throw e}));
 return models.get(id);
}

export function mountPreviews(mat,style){
 activePreview?.stop();
 const session={stopped:false,ready:false,frame:0,canvas:null,renderer:null,stop(){
  if(this.stopped)return;this.stopped=true;cancelAnimationFrame(this.frame);
  mat.classList.remove('tcDesertLive');mat.removeAttribute('aria-description');
  this.canvas?.remove();this.renderer?.dispose();if(activePreview===this)activePreview=null;
 }};
 activePreview=session;
 Promise.all(entries.map(async([label,key])=>({label,model:await sourceModel(style,key)}))).then(items=>{
  if(session.stopped)return;
  const canvas=document.createElement('canvas');canvas.className='tcDesertCanvas';canvas.setAttribute('aria-hidden','true');mat.append(canvas);session.canvas=canvas;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});session.renderer=renderer;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.autoClear=false;
  const camera=new THREE.OrthographicCamera(-.6,.6,.6,-.6,.01,10);camera.position.set(0,0,3);camera.lookAt(0,0,0);
  const views=items.map(({label,model})=>{
   const button=[...mat.querySelectorAll('button[data-zone]')].find(b=>b.dataset.zone===label);
   if(!button)throw Error('Bouton manquant : '+label);
   const scene=new THREE.Scene(),copy=model.clone(true);scene.add(copy);
   scene.add(new THREE.AmbientLight(0xffffff,1.8));
   const light=new THREE.DirectionalLight(0xffd8a5,2.2);light.position.set(-2,3,4);scene.add(light);
   return {button,scene,copy,label};
  });
  const draw=now=>{
   if(session.stopped)return;session.frame=requestAnimationFrame(draw);
   if(mat.hidden||!mat.isConnected||document.hidden)return;
   try{
    const width=mat.clientWidth,height=mat.clientHeight,dpr=renderer.getPixelRatio();if(!width||!height)return;
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr))renderer.setSize(width,height,false);
    renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
    const bounds=canvas.getBoundingClientRect();
    for(const {button,scene,copy,label} of views){
     const r=button.getBoundingClientRect();if(!r.width||!r.height)continue;
     const x=Math.round(r.left-bounds.left),y=Math.round(bounds.bottom-r.bottom),w=Math.round(r.width),h=Math.round(r.height);
     copy.rotation.y=label==='Découvrir'?now*.001*DISCOVER_TURN_SPEED:0;
     copy.rotation.z=0;
     renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.render(scene,camera);
    }
    if(!session.ready){session.ready=true;mat.classList.add('tcDesertLive');mat.setAttribute('aria-description','Boutons sculptés en trois dimensions')}
   }catch(e){console.warn('Rendu désert 3D',e);session.stop()}
  };
  session.frame=requestAnimationFrame(draw);
 }).catch(e=>{console.warn('Aperçu désert 3D',e);session.stop()});
 return ()=>session.stop();
}

export async function makeAnimal(label,style){
 const key=entries.find(([name])=>name===label)?.[1];if(!key)throw Error('Bouton désert inconnu');
 const original=await sourceModel(style,key),holder=new THREE.Group();holder.add(original.clone(true));
 return holder;
}
export function animate(model,label,t){
 model.rotation.y=label==='Découvrir'?t*DISCOVER_TURN_SPEED:0;
 model.rotation.z=0;
}
export function releaseAll(){
 if(activePreview)return;
 for(const item of models.values())item.then(model=>{model.userData.desertGeometry?.dispose();model.userData.desertMaterials?.forEach(m=>{m.map?.dispose();m.dispose()})}).catch(()=>{});
 models.clear();
}
