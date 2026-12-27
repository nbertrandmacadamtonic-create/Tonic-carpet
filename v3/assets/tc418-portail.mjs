const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(i,s=0)=>frac(Math.sin((i+1)*127.1+(s+1)*311.7)*43758.5453);
const labels=['Relaxation','Respiration','Étirements','Renforcement','Dos','Éléments'];
const keys=['relax','breath','stretch','strength','dos','elements'];
const colors=[0xaec99c,0x82ddd9,0xc1a6e9,0xeac079,0x9caee5,0xf0c58c];
const beats=[11.70,14.80,19.27,22.18,25.41,29.06,33.05],ends=[14.24,18.45,21.52,24.80,28.38,32.06];
export async function createCoach(THREE,anchor,camera,options={}){
 const root=new THREE.Group(),face=new THREE.Group();root.add(face);root.position.z=.016;anchor.add(root);
 const brand=new THREE.Group(),medals=new THREE.Group();face.add(brand,medals);
 const texSet=new Set(),loader=new THREE.TextureLoader();
 const texture=(cv)=>{const t=new THREE.CanvasTexture(cv);if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;texSet.add(t);return t};
 const dot=document.createElement('canvas');dot.width=dot.height=48;const dc=dot.getContext('2d'),dg=dc.createRadialGradient(24,24,0,24,24,24);dg.addColorStop(0,'rgba(255,255,255,1)');dg.addColorStop(.26,'rgba(255,255,255,1)');dg.addColorStop(.45,'rgba(255,255,255,.55)');dg.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=dg;dc.fillRect(0,0,48,48);const dotTex=texture(dot);
 // Sample the original, in-page SVG paths, keeping their exact proportions, with shallow 3D thickness.
 const svg=document.querySelector('.tc304logo svg'),paths=svg?Array.from(svg.querySelectorAll('path')):[];
 if(paths.length!==2)throw new Error('Logo original indisponible');
 const lengths=paths.map(p=>p.getTotalLength()),N=3600,pos=new Float32Array(N*3),target=new Float32Array(N*3),color=new Float32Array(N*3),seeds=new Float32Array(N);
 for(let i=0;i<N;i++){
  const k=i*3,rad=TAU*rand(i,1),th=.009+.016*rand(i,4);let x,y,z;
  if(i>=N-160){const a=TAU*rand(i,3),r=4*Math.sqrt(rand(i,5));x=(55+r*Math.cos(a)-55)/58;y=(40-(40+r*Math.sin(a)))/58;z=(rand(i,6)-.5)*.045;}
  else{const j=i%2,p=paths[j],l=lengths[j],t=rand(i,2)*l,pt=p.getPointAtLength(t),pt2=p.getPointAtLength(Math.min(l,t+.08)),pt0=p.getPointAtLength(Math.max(0,t-.08)),dx=pt2.x-pt0.x,dy=pt2.y-pt0.y,L=Math.hypot(dx,dy)||1;x=(pt.x-55)/58-dy/L*Math.cos(rad)*th;y=(40-pt.y)/58-dx/L*Math.cos(rad)*th;z=Math.sin(rad)*th*1.1;}
  target[k]=x;target[k+1]=y;target[k+2]=z;seeds[i]=rand(i,8);
  const a=.73+.27*rand(i,9);color[k]=a;color[k+1]=a*(.74+.18*rand(i,10));color[k+2]=a*(.39+.29*rand(i,11));
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(color,3));
 const logoMat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,size:.0135,sizeAttenuation:true,toneMapped:false});const logo=new THREE.Points(geo,logoMat);logo.frustumCulled=false;logo.renderOrder=12;brand.add(logo);
 const orbital=[];
 for(let j=0;j<2;j++){
  const plane=new THREE.Group();brand.add(plane);plane.rotation.set(j===0?.85:-.62,j===0?.26:-.4,j===0?.10:-.38);
  const ax=1.03,ay=.51,arr=[];for(let i=0;i<=180;i++){const a=i/180*TAU;arr.push(new THREE.Vector3(ax*Math.cos(a),ay*Math.sin(a),0))}
  const ringMat=new THREE.LineBasicMaterial({color:0xffdba0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(arr),ringMat);line.renderOrder=11;plane.add(line);
  const motes=[];for(let n=0;n<3;n++){const mat=new THREE.SpriteMaterial({map:dotTex,color:colors[j*3+n],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});const s=new THREE.Sprite(mat);s.scale.setScalar(.065);s.renderOrder=13;plane.add(s);motes.push({s,mat});}
  orbital.push({plane,ringMat,motes,ax,ay});
 }
 const groundMat=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
 const ground=new THREE.Mesh(new THREE.RingGeometry(.42,.426,128),groundMat);ground.position.z=.009;root.add(ground);
 const ground2=new THREE.Mesh(new THREE.RingGeometry(.28,.283,96),groundMat.clone());ground2.position.z=.011;root.add(ground2);
 let disposed=false;
 const cards=[];
 const cardSize=.48;
 function makeLabel(label){
  const cv=document.createElement('canvas');cv.width=512;cv.height=116;const c=cv.getContext('2d');c.font='600 54px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffecd0';c.shadowColor='#08171e';c.shadowBlur=10;c.fillText(label,256,57);return texture(cv);
 }
 function loadArt(card,source,fallback){
  function attempt(url,canFallback){if(!url||disposed)return;loader.load(url,tex=>{if(disposed){tex.dispose();return}if(THREE.SRGBColorSpace)tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;texSet.add(tex);card.artMat.map=tex;card.artMat.needsUpdate=true;card.loaded=true;const img=tex.image,w=img?.width||1,h=img?.height||1;card.art.scale.set(Math.min(1,w/h),Math.min(1,h/w),1);},undefined,()=>{if(canFallback&&url!==fallback)attempt(fallback,false)})}attempt(source,true);
 }
 for(let i=0;i<labels.length;i++){
  const g=new THREE.Group();medals.add(g);
  // Use the existing button artwork, unmodified and without generated substitute icons.
  const source=options.sources?.[labels[i]],fallback='./assets/ceramic293/'+keys[i]+'.webp';
  const artMat=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,alphaTest:.015});
  const art=new THREE.Mesh(new THREE.PlaneGeometry(cardSize,cardSize),artMat);art.renderOrder=16;art.position.z=.023;g.add(art);
  const shell=new THREE.Group();g.add(shell);
  const circular=options.style!=='ceramic'&&options.style!=='desert_stone'&&options.style!=='crest_cinema'&&options.style!=='movement';
  const baseMat=new THREE.MeshBasicMaterial({color:0x142628,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const base=new THREE.Mesh(circular?new THREE.CircleGeometry(.244,80):new THREE.PlaneGeometry(.465,.465),baseMat);base.renderOrder=14;g.add(base);
  const rimMat=new THREE.MeshBasicMaterial({color:0xe9c687,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const rim=new THREE.Mesh(new THREE.RingGeometry(.242,.252,96),rimMat);rim.renderOrder=15;rim.position.z=.012;shell.add(rim);shell.visible=circular;
  const labelMat=new THREE.MeshBasicMaterial({map:makeLabel(labels[i]),transparent:true,opacity:0,depthWrite:false,toneMapped:false});const title=new THREE.Mesh(new THREE.PlaneGeometry(.70,.159),labelMat);title.position.set(0,-.31,.025);title.renderOrder=17;g.add(title);
  const side=i<3?-1:1,row=i%3,card={i,label:labels[i],g,art,artMat,baseMat,rimMat,labelMat,circular,loaded:false,parked:false,opacity:0,x:side*([.79,.94,.79][row]),y:[1.36,.87,.38][row]};g.visible=false;cards.push(card);loadArt(card,source||fallback,fallback);
 }
 const facing=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(0,0,1),wp=new THREE.Vector3(),basis=new THREE.Matrix4(),point=new THREE.Vector3();
 let lastT=0,voice=0,phase=0,formed=false;
 function update(t,gt=t,level=0){
  if(disposed)return;root.visible=true;anchor.updateMatrixWorld(true);camera.getWorldPosition(wp);anchor.worldToLocal(wp);const len=Math.hypot(wp.x,wp.y);
  if(len>.035){facing.set(wp.x/len,wp.y/len,0);right.crossVectors(up,facing).normalize();basis.makeBasis(right,up,facing);face.quaternion.setFromRotationMatrix(basis);}
  const dt=clamp(t-lastT,0,.1);lastT=t;voice+=(clamp(level)-voice)*(1-Math.exp(-dt*(level>voice?18:8)));phase+=dt*(.31+.8*voice);
  const rise=ease(0,2.4,t),during=ease(10.7,11.7,gt)*(1-ease(32.4,33.5,gt)),finished=ease(32.4,33.8,gt);
  brand.position.set(0,lerp(.90,1.30,during),0);brand.scale.setScalar(lerp(lerp(.83,.57,during),.49,finished));
  if(!formed){for(let i=0;i<N;i++){const k=i*3,p=ease(seeds[i]*.57,1.3+seeds[i]*.9,t),a=TAU*seeds[i];pos[k]=lerp(.28*Math.cos(a),target[k],p);pos[k+1]=lerp(-1.0/Math.max(.5,brand.scale.x),target[k+1],p);pos[k+2]=lerp(.28*Math.sin(a),target[k+2],p);}geo.attributes.position.needsUpdate=true;if(t>=2.4)formed=true;}
  logoMat.opacity=rise*(.83+.14*voice);
  groundMat.opacity=.36*(1-rise)+.15+.23*voice;ground2.material.opacity=.09+.16*voice;
  for(let j=0;j<orbital.length;j++){const o=orbital[j];o.plane.rotation.y=(j===0?.26:-.4)+.20*Math.sin(t*.23+j);o.ringMat.opacity=rise*(.37+.42*voice);for(let n=0;n<o.motes.length;n++){const {s,mat}=o.motes[n],a=phase*(j===0?1:-.83)+n*TAU/3+j*.7;s.position.set(o.ax*Math.cos(a),o.ay*Math.sin(a),0);s.scale.setScalar(.052+.032*voice);mat.opacity=rise*(.58+.42*voice);}}
  for(const q of cards){const b=beats[q.i],e=ends[q.i],arrival=beats[q.i+1]-.06;const show=ease(b,b+.42,gt),p=ease(e,arrival,gt);q.parked=gt>=arrival;q.opacity=show;q.g.visible=show>.005;if(!q.g.visible)continue;
   q.g.position.set(q.x*p,lerp(.61,q.y,p)+.11*Math.sin(Math.PI*p),.22*(1-p)+.035);
   const size=lerp(.54,1.30,show)*lerp(1,.79,p);q.g.scale.setScalar(size);
   q.artMat.opacity=q.loaded?show:0;q.baseMat.opacity=q.loaded?0:show*.83;q.rimMat.opacity=show*.95;q.labelMat.opacity=show*(.58+.42*p)*(options.style==='ceramic'?0:1);
  }
 }
 function targets(){if(disposed||!root.visible)return[];root.updateMatrixWorld(true);camera.updateMatrixWorld(true);return cards.filter(q=>q.parked&&q.opacity>.82).map(q=>{const corners=[[-.28,-.38],[.28,-.38],[-.28,.27],[.28,.27]].map(([x,y])=>{q.g.localToWorld(point.set(x,y,.02));point.project(camera);return{x:point.x,y:point.y,z:point.z}});if(corners.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.z>1||p.z< -1))return null;return{label:q.label,left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.max(...corners.map(p=>p.y)),bottom:Math.min(...corners.map(p=>p.y))}}).filter(Boolean);}
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});for(const t of texSet)t.dispose();}
 root.visible=false;return{update,targets,dispose};
}
