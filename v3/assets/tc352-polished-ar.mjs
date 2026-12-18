import * as T from 'three';
import {entries,makeAnimal,animate,releaseAll as releaseAnimals} from './tc350-mineral.mjs';
export {entries,makeAnimal,animate};
let tex=null,sideTex=null,library=null;const stoneURL=new URL('./animals351/marbre-vert.jpg',import.meta.url).href;
export function stoneTexture(){if(!tex){tex=new T.TextureLoader().load(stoneURL,()=>{if(sideTex)sideTex.needsUpdate=true});tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4}return tex}
function sideTexture(){if(!sideTex){sideTex=stoneTexture().clone();sideTex.wrapS=sideTex.wrapT=T.RepeatWrapping;sideTex.repeat.set(2.8,.18);sideTex.needsUpdate=true}return sideTex}
function pieces(){if(library)return library;const copper=new T.MeshPhysicalMaterial({color:0xc38d64,metalness:.48,roughness:.29,clearcoat:.22}),stone=new T.MeshPhysicalMaterial({map:stoneTexture(),color:0xffffff,metalness:0,roughness:.25,clearcoat:.5,clearcoatRoughness:.2}),side=stone.clone();side.map=sideTexture();const lathe=p=>new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),64);library=[{geometry:lathe([[0,-.139],[.477,-.139],[.495,-.137],[.507,-.130],[.514,-.121],[.516,-.105],[.515,-.091],[.51,-.084],[.501,-.079]]),material:copper},{geometry:lathe([[.488,-.085],[.501,-.080],[.506,-.071],[.507,-.050],[.507,-.003],[.504,.009],[.497,.018],[.487,.024]]),material:side},{geometry:new T.CircleGeometry(.487,64),material:stone,top:true}];return library}
export function base(){const g=new T.Group();for(const p of pieces()){const m=new T.Mesh(p.geometry,p.material);if(p.top){m.rotation.x=-Math.PI/2;m.position.y=.024}g.add(m)}return g}
export function thumbs(){return Object.fromEntries(entries.map(x=>[x[3],new URL('./animals352/'+x[2]+'.webp',import.meta.url).href]))}
export function releaseAll(){releaseAnimals();if(library){for(const p of library){p.geometry.dispose();p.material.dispose()}library=null}sideTex?.dispose();tex?.dispose();sideTex=null;tex=null}
