const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(i,s=0)=>frac(Math.sin((i+1)*127.1+(s+1)*311.7)*43758.5453);
const labels=['Relaxation','Respiration','Étirements','Renforcement','Dos','Éléments'];
const keys=['relax','breath','stretch','strength','dos','elements'];
const colors=[0x58b76c,0x168fc6,0xa05bcf,0xe08e28,0x657ce0,0x24ada2];
const palettes=[[.11,.58,.25],[.10,.52,.79],[.54,.21,.76],[.91,.37,.09],[.24,.34,.82],[.06,.63,.54]];
const beats=[11.70,14.80,19.27,22.18,25.41,29.06,33.05],ends=[14.24,18.45,21.52,24.80,28.38,32.06];
export async function createCoach(THREE,anchor,camera,options={}){
 const root=new THREE.Group(),face=new THREE.Group();root.add(face);root.position.z=.016;anchor.add(root);
 const flame=new THREE.Group(),medals=new THREE.Group();root.add(flame);face.add(medals);
 const texSet=new Set();
 const texture=(cv)=>{const t=new THREE.CanvasTexture(cv);if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;texSet.add(t);return t};
 const dot=document.createElement('canvas');dot.width=dot.height=48;const dc=dot.getContext('2d'),dg=dc.createRadialGradient(24,24,0,24,24,24);dg.addColorStop(0,'rgba(255,255,255,1)');dg.addColorStop(.38,'rgba(255,255,255,1)');dg.addColorStop(.63,'rgba(255,255,255,.72)');dg.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=dg;dc.fillRect(0,0,48,48);const dotTex=texture(dot);
 // True three-dimensional double flame, rooted in the mat plane.
 const N=13200,pos=new Float32Array(N*3),target=new Float32Array(N*3),color=new Float32Array(N*3),seeds=new Float32Array(N);
 for(let i=0;i<N;i++){
  const k=i*3,side=i%2,u=rand(i,2),angle=TAU*rand(i,3),v=rand(i,4),s=Math.sin(Math.PI*u),swell=Math.pow(Math.max(0,s),.80);
  const twist=TAU*(.86*u+.06*Math.sin(TAU*u))+side*Math.PI;
  const rr=.015+.135*swell,normal=.015+.135*swell,tangent=.012+.195*swell,
    depth=(.72+.28*Math.sqrt(v)),rad=rr+normal*Math.cos(angle)*depth,tan=tangent*Math.sin(angle)*depth;
  const tilt=.075*Math.sin(Math.PI*u)*Math.sin(u*3.2);
  target[k]=rad*Math.cos(twist)-tan*Math.sin(twist)+tilt;
  target[k+1]=rad*Math.sin(twist)+tan*Math.cos(twist);
  target[k+2]=.028+1.24*u+.055*Math.sin(angle)*swell;
  const c=side===0?[.93,.62,.23]:[.08,.55,.49],light=.5+.5*Math.cos(angle-.65),shine=Math.pow(light,8)*.70,edge=.14*Math.sin(u*34+angle*2),shade=.57+.43*light;
  for(let j=0;j<3;j++)color[k+j]=clamp(lerp(c[j]*shade,1,shine+Math.max(0,edge)*.45));
  seeds[i]=rand(i,9);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(color,3));
 const flameMat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.27,blending:THREE.NormalBlending,size:.0135,sizeAttenuation:true,toneMapped:false});
 const volume=new THREE.Points(geo,flameMat);volume.frustumCulled=false;volume.renderOrder=12;flame.add(volume);
 // Rising, illuminated fine particles tie the sculptural volume to the physical mat.
 const streamN=1100,streamPos=new Float32Array(streamN*3),streamCol=new Float32Array(streamN*3);
 for(let i=0;i<streamN;i++){const k=i*3,w=rand(i,45);streamCol[k]=.62+.38*w;streamCol[k+1]=.44+.43*w;streamCol[k+2]=.14+.43*w;}
 const streamGeo=new THREE.BufferGeometry();streamGeo.setAttribute('position',new THREE.BufferAttribute(streamPos,3));streamGeo.setAttribute('color',new THREE.BufferAttribute(streamCol,3));
 const streamMat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.17,blending:THREE.NormalBlending,size:.011,toneMapped:false});
 const stream=new THREE.Points(streamGeo,streamMat);stream.frustumCulled=false;stream.renderOrder=11;root.add(stream);
 const groundMat=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
 const ground=new THREE.Mesh(new THREE.RingGeometry(.42,.426,128),groundMat);ground.position.z=.009;root.add(ground);
 const ground2=new THREE.Mesh(new THREE.RingGeometry(.28,.283,96),groundMat.clone());ground2.position.z=.011;root.add(ground2);
 let disposed=false;
 const cards=[];
 const cardSize=.43;
 function makeLabel(label){
  const cv=document.createElement('canvas');cv.width=512;cv.height=116;const c=cv.getContext('2d');c.fillStyle='rgba(12,26,34,.91)';c.beginPath();if(c.roundRect)c.roundRect(11,14,490,88,44);else c.rect(11,14,490,88);c.fill();c.strokeStyle='rgba(218,184,120,.72)';c.lineWidth=2;c.stroke();c.font='600 49px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffecd0';c.shadowColor='#08171e';c.shadowBlur=10;c.fillText(label,256,57);return texture(cv);
 }
 // Extract the actual Palace pictograms into point sculptures. No new icons and no flat badges.
 let artSet;try{artSet=(await import('./palace314/palace-buttons314.js')).default.palace;}catch(e){dispose();throw e;}
 if(disposed)throw new Error('Présentation fermée');
 function imageFrom(src){return new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=()=>fail(new Error('Symbole indisponible'));img.src=src;});}
 async function buildSymbol(key,index){
  const img=await imageFrom(artSet[key]);const cv=document.createElement('canvas');cv.width=cv.height=224;const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,224,224);const {data}=ctx.getImageData(0,0,224,224);
  const candidates=[];
  for(let y=8;y<216;y++)for(let x=8;x<216;x++){const k=(y*224+x)*4,r=data[k],g=data[k+1],b=data[k+2],a=data[k+3];if(a<160||Math.hypot(x-112,y-112)>92)continue;const lum=.2126*r+.7152*g+.0722*b;const navy=lum<143&&b>r*.88;const gold=key==='strength'&&Math.hypot(x-112,y-112)<39&&r>g*1.03&&g>b*1.13&&lum<224;if(navy||gold)candidates.push({x,y,gold});}
  if(candidates.length<100)throw new Error('Tracé du symbole '+key+' non détecté');
  const n=4500,pos=new Float32Array(n*3),goal=new Float32Array(n*3),col=new Float32Array(n*3),base=palettes[index];
  for(let i=0;i<n;i++){const k=i*3,c=candidates[Math.floor(rand(i,31)*candidates.length)],j=.7*(rand(i,32)-.5),l=.7*(rand(i,33)-.5);
   goal[k]=(c.x-112+j)/224*cardSize*1.37;goal[k+1]=(112-c.y+l)/224*cardSize*1.37;goal[k+2]=.09*(rand(i,34)-.5);
   const v=rand(i,35),highlight=v>.73?(.19+(v-.73)*1.5):0,shade=.57+.43*rand(i,36),rgb=c.gold?[.95,.58,.12]:base;
   for(let q=0;q<3;q++)col[k+q]=lerp(rgb[q]*shade,1,highlight);
  }
  return{pos,goal,col,n};
 }
 let banks;try{banks=await Promise.all(keys.map((key,i)=>buildSymbol(key,i)));}catch(e){dispose();throw e;}
 for(let i=0;i<labels.length;i++){
  const g=new THREE.Group();medals.add(g);const b=banks[i],geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(b.pos,3));geo.setAttribute('color',new THREE.BufferAttribute(b.col,3));
  const mat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.28,blending:THREE.NormalBlending,size:.0135,sizeAttenuation:true,toneMapped:false});
  const art=new THREE.Points(geo,mat);art.frustumCulled=false;art.renderOrder=16;g.add(art);
  // Fine colored ring of individually visible points, not an opaque disk.
  const n=150,rpos=new Float32Array(n*3);for(let z=0;z<n;z++){const a=z/n*TAU;rpos[z*3]=.255*Math.cos(a);rpos[z*3+1]=.255*Math.sin(a);rpos[z*3+2]=-.02;}
  const rimGeo=new THREE.BufferGeometry();rimGeo.setAttribute('position',new THREE.BufferAttribute(rpos,3));const rimMat=new THREE.PointsMaterial({map:dotTex,color:colors[i],transparent:true,opacity:0,depthWrite:false,alphaTest:.20,size:.012,toneMapped:false});const rim=new THREE.Points(rimGeo,rimMat);rim.renderOrder=15;g.add(rim);
  const labelMat=new THREE.MeshBasicMaterial({map:makeLabel(labels[i]),transparent:true,opacity:0,depthWrite:false,toneMapped:false});const title=new THREE.Mesh(new THREE.PlaneGeometry(.47,.106),labelMat);title.position.set(0,-.27,.025);title.renderOrder=17;g.add(title);
  const side=i<3?-1:1,row=i%3,card={i,label:labels[i],g,art,artMat:mat,rimMat,labelMat,b,geo,formed:false,parked:false,opacity:0,x:side*([.53,.61,.53][row]),y:[1.04,.69,.34][row]};g.visible=false;cards.push(card);
 }
 const facing=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(0,0,1),wp=new THREE.Vector3(),basis=new THREE.Matrix4(),point=new THREE.Vector3();
 let lastT=0,voice=0,phase=0,lastShapeT=-1,fit=1,lastFit=-1;
 function horizontalFit(){let lo=.38,hi=1;for(let j=0;j<6;j++){const v=(lo+hi)/2;root.scale.setScalar(v);root.updateMatrixWorld(true);let ok=true;for(const x of [-.89,.89])for(const y of [.27,.69,1.08]){face.localToWorld(point.set(x,y,.10));point.project(camera);if(!Number.isFinite(point.x)||Math.abs(point.x)>.90)ok=false;}if(ok)lo=v;else hi=v;}return lo;}
 function update(t,gt=t,level=0){
  if(disposed)return;root.visible=true;anchor.updateMatrixWorld(true);camera.getWorldPosition(wp);anchor.worldToLocal(wp);const len=Math.hypot(wp.x,wp.y);
  if(len>.035){facing.set(wp.x/len,wp.y/len,0);right.crossVectors(up,facing).normalize();basis.makeBasis(right,up,facing);face.quaternion.setFromRotationMatrix(basis);}
  const dt=clamp(t-lastT,0,.1);lastT=t;voice+=(clamp(level)-voice)*(1-Math.exp(-dt*(level>voice?16:7)));phase+=dt*(.24+.95*voice);
  const rise=ease(0,2.4,t),during=ease(10.7,11.7,gt),finished=ease(32.4,33.8,gt);
  const scale=lerp(lerp(1,.70,during),.69,finished);flame.scale.set(scale,scale,scale);flame.rotation.z=phase*.65;
  if(t-lastShapeT>.033||lastShapeT<0){lastShapeT=t;for(let i=0;i<N;i++){const k=i*3,u=target[k+2]/1.3,build=ease(seeds[i]*.32,1.35+seeds[i]*.95,t),wave=1+(.022+.065*voice)*Math.sin(phase*3.2-u*8.5),bend=.028*voice*Math.sin(phase*4-u*6)*u;pos[k]=target[k]*build*wave+bend;pos[k+1]=target[k+1]*build*wave;pos[k+2]=target[k+2]*build*(1+.025*voice*Math.sin(phase*3-u*5));}geo.attributes.position.needsUpdate=true;
    for(let i=0;i<streamN;i++){const k=i*3,u=(rand(i,44)+t*(.36+.07*voice))%1,a=TAU*rand(i,43)+u*2.7+phase*.6,r=(.018+.09*u)*Math.sqrt(rand(i,46));streamPos[k]=r*Math.cos(a);streamPos[k+1]=r*Math.sin(a);streamPos[k+2]=u*.44*scale;}streamGeo.attributes.position.needsUpdate=true;}
  flameMat.opacity=rise*(.92+.08*voice);streamMat.opacity=rise*(.60+.35*voice);
  groundMat.opacity=.36*(1-rise)+.14+.22*voice;ground2.material.opacity=.10+.14*voice;
  if(lastFit<0||t-lastFit>.22){lastFit=t;const desired=horizontalFit();fit=desired<fit?desired:lerp(fit,desired,.25);}root.scale.setScalar(fit);
  for(const q of cards){const b=beats[q.i],e=ends[q.i],arrival=beats[q.i+1]-.06;const show=ease(b,b+.62,gt),p=ease(e,arrival,gt);q.parked=gt>=arrival;q.opacity=show;q.g.visible=show>.005;if(!q.g.visible){q.formed=false;continue;}
   const emerge=ease(b,b+.8,gt);q.g.position.set(q.x*p,lerp(lerp(.82,1.07,emerge),q.y,p)+.11*Math.sin(Math.PI*p),.22*(1-p)+.035);
   const size=lerp(.24,1.04,emerge)*lerp(1,.78,p);q.g.scale.setScalar(size);
   if(!q.formed||emerge<1){const {n,pos,goal}=q.b;for(let i=0;i<n;i++){const k=i*3,a=TAU*rand(i,41),r=.045+.055*rand(i,42);pos[k]=lerp(r*Math.cos(a),goal[k],emerge);pos[k+1]=lerp(r*Math.sin(a),goal[k+1],emerge);pos[k+2]=lerp(.08*Math.sin(a*2),goal[k+2],emerge);}q.geo.attributes.position.needsUpdate=true;q.formed=emerge>=1;}
   q.artMat.opacity=show;q.rimMat.opacity=show*(.12+.10*p);q.labelMat.opacity=show*ease(b+.35,b+.8,gt);
  }
 }
 function targets(){if(disposed||!root.visible)return[];root.updateMatrixWorld(true);camera.updateMatrixWorld(true);return cards.filter(q=>q.parked&&q.opacity>.82).map(q=>{const corners=[[-.26,-.32],[.26,-.32],[-.26,.27],[.26,.27]].map(([x,y])=>{q.g.localToWorld(point.set(x,y,.02));point.project(camera);return{x:point.x,y:point.y,z:point.z}});if(corners.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.z>1||p.z< -1))return null;return{label:q.label,left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.max(...corners.map(p=>p.y)),bottom:Math.min(...corners.map(p=>p.y))}}).filter(Boolean);}
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});for(const t of texSet)t.dispose();}
 root.visible=false;return{update,targets,dispose};
}
