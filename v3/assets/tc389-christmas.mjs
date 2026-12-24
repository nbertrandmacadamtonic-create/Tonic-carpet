import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const entries=[
 ['Étirements','stretch'],['Relaxation','relax'],['Éléments','elements'],
 ['Dos','dos'],['Respiration','breath'],['Renforcement','strength'],['Découvrir','discover']
];
let source=null;
let activePreview=null;
function modelSource(){
 if(!source)source=new GLTFLoader().loadAsync(new URL('./christmas389/christmas-buttons.glb',import.meta.url).href).then(g=>g.scene).catch(e=>{source=null;throw e});
 return source;
}
export function thumbs(){return Object.fromEntries(entries.map(([,key])=>[key,new URL('./christmas389/'+key+'.webp?v=389b',import.meta.url).href]));}
export function mountPreviews(mat){
 activePreview?.stop();
 const debug=new URLSearchParams(location.search).has('debug3d');
 const report=message=>{if(!debug)return;let note=mat.querySelector('#tcChristmasDebug');if(!note){note=document.createElement('output');note.id='tcChristmasDebug';note.style.cssText='position:absolute;z-index:5;left:8px;top:8px;max-width:95%;padding:5px;background:#08252bee;color:#fff;font:12px system-ui';mat.append(note)}note.textContent=message};
 report('3D : chargement du modèle');
 const session={stopped:false,ready:false,renderer:null,canvas:null,frame:0,stop(){
  if(this.stopped)return;this.stopped=true;cancelAnimationFrame(this.frame);
  mat.classList.remove('tcChristmasLive');mat.removeAttribute('aria-description');this.canvas?.remove();this.renderer?.dispose();
  if(activePreview===this)activePreview=null;
 }};
 activePreview=session;
 modelSource().then(sourceScene=>{
  if(session.stopped)return;
  report('3D : modèle chargé');
  const buttons=entries.map(([label,key])=>({button:[...mat.querySelectorAll('button[data-zone]')].find(b=>b.dataset.zone===label),model:sourceScene.getObjectByName('ornament_'+key)}));
  if(buttons.some(({button,model})=>!button||!model))throw Error('Modèles de Noël incomplets');
  const canvas=document.createElement('canvas');canvas.className='tcChristmasCanvas';canvas.setAttribute('aria-hidden','true');mat.append(canvas);session.canvas=canvas;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});session.renderer=renderer;
  report('3D : contexte WebGL créé');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;renderer.autoClear=false;
  const camera=new THREE.OrthographicCamera(-.65,.65,.65,-.65,.01,10);camera.position.set(0,0,3);camera.lookAt(0,0,0);
  const views=buttons.map(({button,model},i)=>{
   const scene=new THREE.Scene(),copy=model.clone(true);copy.rotation.x=Math.PI/2;copy.position.y=-.51;scene.add(copy);
   scene.add(new THREE.AmbientLight(0xffffff,2.1));
   const key=new THREE.DirectionalLight(0xffe6c1,2.7);key.position.set(-2,3,4);scene.add(key);
   const fill=new THREE.DirectionalLight(0xa6e9ff,1.3);fill.position.set(2,1,-1);scene.add(fill);
   return {button,scene,copy,i};
  });
  const draw=now=>{
   if(session.stopped)return;
   session.frame=requestAnimationFrame(draw);
   if(mat.hidden||!mat.isConnected||document.hidden)return;
   const dpr=renderer.getPixelRatio(),width=mat.clientWidth,height=mat.clientHeight;
   if(!width||!height)return;
   if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr))renderer.setSize(width,height,false);
   try{renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
   const bounds=canvas.getBoundingClientRect();
   for(const {button,scene,copy,i} of views){
    const r=button.getBoundingClientRect();if(!r.width||!r.height)continue;
    // Three.js applies renderer.pixelRatio to viewport/scissor coordinates itself.
    const x=Math.round(r.left-bounds.left),y=Math.round(bounds.bottom-r.bottom),w=Math.round(r.width),h=Math.round(r.height);
    copy.rotation.y=Math.sin(now*.00048+i*.55)*.48;copy.rotation.z=Math.sin(now*.00073+i)*.025;
    renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.render(scene,camera);
   }
   if(!session.ready){session.ready=true;mat.classList.add('tcChristmasLive');mat.setAttribute('aria-description','Boutons de Noël animés en trois dimensions');report('3D : rendu actif')}
   }catch(e){console.warn('Rendu Noël 3D',e);session.stop();report('3D : '+e.message)}
  };
  session.frame=requestAnimationFrame(draw);
 }).catch(e=>{console.warn('Aperçu Noël 3D',e);session.stop();report('3D : '+e.message)});
 return ()=>session.stop();
}
export async function makeAnimal(label){
 const key=entries.find(([name])=>name===label)?.[1];if(!key)throw Error('Bouton Noël inconnu');
 const scene=await modelSource(),original=scene.getObjectByName('ornament_'+key);
 if(!original)throw Error('Modèle Noël indisponible : '+key);
 const holder=new THREE.Group(),model=original.clone(true);
 model.rotation.x=Math.PI/2;model.position.y=-.51;holder.add(model);holder.userData.christmasKey=key;
 return holder;
}
export function animate(model,label,t,engaged=false){
 if(label==='Découvrir')model.rotation.y=.28*Math.sin(t*.45)+(engaged?.18:0);
 else model.rotation.y=.13*Math.sin(t*.8)+(engaged?.10:0);
 model.rotation.z=.035*Math.sin(t*.7);
 model.position.y=.016*Math.sin(t*1.1);
}
export function releaseAll(){
 if(activePreview)return;
 if(source){source.then(scene=>{scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose()}})}).catch(()=>{});source=null}
}
