import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const entries=[
 ['Étirements','stretch'],['Relaxation','relax'],['Éléments','elements'],
 ['Dos','dos'],['Respiration','breath'],['Renforcement','strength'],['Découvrir','discover']
];
let source=null;
function modelSource(){
 if(!source)source=new GLTFLoader().loadAsync(new URL('./christmas389/christmas-buttons.glb',import.meta.url).href).then(g=>g.scene).catch(e=>{source=null;throw e});
 return source;
}
export function thumbs(){return Object.fromEntries(entries.map(([,key])=>[key,new URL('./christmas389/'+key+'.webp?v=389b',import.meta.url).href]));}
export async function makeAnimal(label){
 const key=entries.find(([name])=>name===label)?.[1];if(!key)throw Error('Bouton Noël inconnu');
 const scene=await modelSource(),original=scene.getObjectByName('ornament_'+key);
 if(!original)throw Error('Modèle Noël indisponible : '+key);
 const holder=new THREE.Group(),model=original.clone(true);
 model.position.y=-.51;holder.add(model);holder.userData.christmasKey=key;
 return holder;
}
export function animate(model,label,t,engaged=false){
 if(label==='Découvrir')model.rotation.y=.28*Math.sin(t*.45)+(engaged?.18:0);
 else model.rotation.y=.13*Math.sin(t*.8)+(engaged?.10:0);
 model.rotation.z=.035*Math.sin(t*.7);
 model.position.y=.016*Math.sin(t*1.1);
}
export function releaseAll(){
 if(source){source.then(scene=>{scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose()}})}).catch(()=>{});source=null}
}
