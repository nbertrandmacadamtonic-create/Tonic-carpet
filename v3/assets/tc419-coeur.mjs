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
 const brand=new THREE.Group(),medals=new THREE.Group();face.add(brand,medals);
 const texSet=new Set();
 const texture=(cv)=>{const t=new THREE.CanvasTexture(cv);if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;texSet.add(t);return t};
 const dot=document.createElement('canvas');dot.width=dot.height=48;const dc=dot.getContext('2d'),dg=dc.createRadialGradient(24,24,0,24,24,24);dg.addColorStop(0,'rgba(255,255,255,1)');dg.addColorStop(.38,'rgba(255,255,255,1)');dg.addColorStop(.63,'rgba(255,255,255,.72)');dg.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=dg;dc.fillRect(0,0,48,48);const dotTex=texture(dot);
 // Sample the original, in-page SVG paths, keeping their exact proportions, with shallow 3D thickness.
 const svg=document.querySelector('.tc304logo svg'),paths=svg?Array.from(svg.querySelectorAll('path')):[];
 if(paths.length!==2)throw new Error('Logo original indisponible');
 const lengths=paths.map(p=>p.getTotalLength()),N=7200,pos=new Float32Array(N*3),target=new Float32Array(N*3),color=new Float32Array(N*3),seeds=new Float32Array(N);
 for(let i=0;i<N;i++){
  const k=i*3,rad=TAU*rand(i,1),th=.009+.016*rand(i,4);let x,y,z;
  if(i>=N-260){const a=TAU*rand(i,3),r=4*Math.sqrt(rand(i,5));x=(55+r*Math.cos(a)-55)/58;y=(40-(40+r*Math.sin(a)))/58;z=(rand(i,6)-.5)*.045;}
  else{const j=i%2,p=paths[j],l=lengths[j],t=rand(i,2)*l,pt=p.getPointAtLength(t),pt2=p.getPointAtLength(Math.min(l,t+.08)),pt0=p.getPointAtLength(Math.max(0,t-.08)),dx=pt2.x-pt0.x,dy=pt2.y-pt0.y,L=Math.hypot(dx,dy)||1;x=(pt.x-55)/58-dy/L*Math.cos(rad)*th;y=(40-pt.y)/58-dx/L*Math.cos(rad)*th;z=Math.sin(rad)*th*1.1;}
  target[k]=x;target[k+1]=y;target[k+2]=z;seeds[i]=rand(i,8);
  const a=.52+.47*rand(i,9);color[k]=a;color[k+1]=a*(.57+.27*rand(i,10));color[k+2]=a*(.19+.28*rand(i,11));
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(color,3));
 const logoMat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.NormalBlending,alphaTest:.22,size:.015,sizeAttenuation:true,toneMapped:false});const logo=new THREE.Points(geo,logoMat);logo.frustumCulled=false;logo.renderOrder=12;brand.add(logo);
 // Audio-reactive central pearl: independently moving 3D points, preserving the original logo silhouette.
 const coreCount=1300,corePos=new Float32Array(coreCount*3),coreCol=new Float32Array(coreCount*3),coreSeed=new Float32Array(coreCount*3);
 for(let i=0;i<coreCount;i++){const k=i*3,z=2*rand(i,22)-1,a=TAU*rand(i,23),r=Math.sqrt(1-z*z),d=.78+.22*rand(i,24);coreSeed[k]=r*Math.cos(a)*d;coreSeed[k+1]=r*Math.sin(a)*d;coreSeed[k+2]=z*d;const c=[ [1,.75,.30],[.22,.76,.98],[.69,.39,.95],[.34,.88,.72] ][i%4];for(let j=0;j<3;j++)coreCol[k+j]=c[j];}
 const coreGeo=new THREE.BufferGeometry();coreGeo.setAttribute('position',new THREE.BufferAttribute(corePos,3));coreGeo.setAttribute('color',new THREE.BufferAttribute(coreCol,3));
 const coreMat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.20,blending:THREE.NormalBlending,size:.019,toneMapped:false});const core=new THREE.Points(coreGeo,coreMat);core.frustumCulled=false;core.position.z=.04;core.renderOrder=14;brand.add(core);
 const ripples=[];for(let i=0;i<3;i++){const a=new THREE.MeshBasicMaterial({color:[0xffc362,0x7edfe8,0xc2a2ff][i],transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});const o=new THREE.Mesh(new THREE.RingGeometry(.97,1,80),a);o.position.z=.022+i*.003;brand.add(o);ripples.push({o,a});}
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
 const cardSize=.54;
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
  const n=3600,pos=new Float32Array(n*3),goal=new Float32Array(n*3),col=new Float32Array(n*3),base=palettes[index];
  for(let i=0;i<n;i++){const k=i*3,c=candidates[Math.floor(rand(i,31)*candidates.length)],j=.7*(rand(i,32)-.5),l=.7*(rand(i,33)-.5);
   goal[k]=(c.x-112+j)/224*cardSize*1.37;goal[k+1]=(112-c.y+l)/224*cardSize*1.37;goal[k+2]=.04*(rand(i,34)-.5);
   const v=rand(i,35),highlight=v>.86?(.27+(v-.86)*2.1):0,shade=.66+.34*rand(i,36),rgb=c.gold?[.95,.58,.12]:base;
   for(let q=0;q<3;q++)col[k+q]=lerp(rgb[q]*shade,1,highlight);
  }
  return{pos,goal,col,n};
 }
 let banks;try{banks=await Promise.all(keys.map((key,i)=>buildSymbol(key,i)));}catch(e){dispose();throw e;}
 for(let i=0;i<labels.length;i++){
  const g=new THREE.Group();medals.add(g);const b=banks[i],geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(b.pos,3));geo.setAttribute('color',new THREE.BufferAttribute(b.col,3));
  const mat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.28,blending:THREE.NormalBlending,size:.0195,sizeAttenuation:true,toneMapped:false});
  const art=new THREE.Points(geo,mat);art.frustumCulled=false;art.renderOrder=16;g.add(art);
  // Fine colored ring of individually visible points, not an opaque disk.
  const n=250,rpos=new Float32Array(n*3);for(let z=0;z<n;z++){const a=z/n*TAU;rpos[z*3]=.323*Math.cos(a);rpos[z*3+1]=.323*Math.sin(a);rpos[z*3+2]=-.02;}
  const rimGeo=new THREE.BufferGeometry();rimGeo.setAttribute('position',new THREE.BufferAttribute(rpos,3));const rimMat=new THREE.PointsMaterial({map:dotTex,color:colors[i],transparent:true,opacity:0,depthWrite:false,alphaTest:.20,size:.012,toneMapped:false});const rim=new THREE.Points(rimGeo,rimMat);rim.renderOrder=15;g.add(rim);
  const labelMat=new THREE.MeshBasicMaterial({map:makeLabel(labels[i]),transparent:true,opacity:0,depthWrite:false,toneMapped:false});const title=new THREE.Mesh(new THREE.PlaneGeometry(.70,.159),labelMat);title.position.set(0,-.37,.025);title.renderOrder=17;g.add(title);
  const side=i<3?-1:1,row=i%3,card={i,label:labels[i],g,art,artMat:mat,rimMat,labelMat,b,geo,formed:false,parked:false,opacity:0,x:side*([.84,.99,.84][row]),y:[1.40,.84,.28][row]};g.visible=false;cards.push(card);
 }
 const facing=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(0,0,1),wp=new THREE.Vector3(),basis=new THREE.Matrix4(),point=new THREE.Vector3();
 let lastT=0,voice=0,phase=0,formed=false,waveClock=0;
 function update(t,gt=t,level=0){
  if(disposed)return;root.visible=true;anchor.updateMatrixWorld(true);camera.getWorldPosition(wp);anchor.worldToLocal(wp);const len=Math.hypot(wp.x,wp.y);
  if(len>.035){facing.set(wp.x/len,wp.y/len,0);right.crossVectors(up,facing).normalize();basis.makeBasis(right,up,facing);face.quaternion.setFromRotationMatrix(basis);}
  const dt=clamp(t-lastT,0,.1);lastT=t;voice+=(clamp(level)-voice)*(1-Math.exp(-dt*(level>voice?18:8)));phase+=dt*(.31+1.6*voice);waveClock+=dt*(.45+voice*1.15);
  const rise=ease(0,2.4,t),during=ease(10.7,11.7,gt)*(1-ease(32.4,33.5,gt)),finished=ease(32.4,33.8,gt);
  brand.position.set(0,lerp(.90,1.30,during),0);brand.scale.setScalar(lerp(lerp(.83,.57,during),.49,finished));
  if(!formed){for(let i=0;i<N;i++){const k=i*3,p=ease(seeds[i]*.57,1.3+seeds[i]*.9,t),a=TAU*seeds[i];pos[k]=lerp(.28*Math.cos(a),target[k],p);pos[k+1]=lerp(-1.0/Math.max(.5,brand.scale.x),target[k+1],p);pos[k+2]=lerp(.28*Math.sin(a),target[k+2],p);}geo.attributes.position.needsUpdate=true;if(t>=2.4)formed=true;}
  logoMat.opacity=rise*(.94+.06*voice);
  const cr=.075+.105*voice,twist=phase*.6,cos=Math.cos(twist),sin=Math.sin(twist);
  for(let i=0;i<coreCount;i++){const k=i*3,x=coreSeed[k],y=coreSeed[k+1],z=coreSeed[k+2],wave=1+.22*voice*Math.sin(phase*6+z*8);corePos[k]=(x*cos-z*sin)*cr*wave;corePos[k+1]=y*cr*wave;corePos[k+2]=(x*sin+z*cos)*cr*wave;}coreGeo.attributes.position.needsUpdate=true;coreMat.opacity=rise*(.70+.30*voice);
  for(let j=0;j<ripples.length;j++){const {o,a}=ripples[j],u=(waveClock+j/3)%1;o.scale.setScalar(.10+.58*u);a.opacity=rise*(1-u)*voice*.44;}
  groundMat.opacity=.36*(1-rise)+.15+.23*voice;ground2.material.opacity=.09+.16*voice;
  for(let j=0;j<orbital.length;j++){const o=orbital[j];o.plane.rotation.y=(j===0?.26:-.4)+.20*Math.sin(t*.23+j);o.ringMat.opacity=rise*(.42+.52*voice);for(let n=0;n<o.motes.length;n++){const {s,mat}=o.motes[n],a=phase*(j===0?1:-.83)+n*TAU/3+j*.7;s.position.set(o.ax*Math.cos(a),o.ay*Math.sin(a),0);s.scale.setScalar(.055+.07*voice);mat.opacity=rise*(.58+.42*voice);}}
  for(const q of cards){const b=beats[q.i],e=ends[q.i],arrival=beats[q.i+1]-.06;const show=ease(b,b+.62,gt),p=ease(e,arrival,gt);q.parked=gt>=arrival;q.opacity=show;q.g.visible=show>.005;if(!q.g.visible){q.formed=false;continue;}
   const emerge=ease(b,b+.8,gt);q.g.position.set(q.x*p,lerp(lerp(1.30,.58,emerge),q.y,p)+.11*Math.sin(Math.PI*p),.22*(1-p)+.035);
   const size=lerp(.24,1.22,emerge)*lerp(1,.76,p);q.g.scale.setScalar(size);
   if(!q.formed||emerge<1){const {n,pos,goal}=q.b;for(let i=0;i<n;i++){const k=i*3,a=TAU*rand(i,41),r=.045+.055*rand(i,42);pos[k]=lerp(r*Math.cos(a),goal[k],emerge);pos[k+1]=lerp(r*Math.sin(a),goal[k+1],emerge);pos[k+2]=lerp(.08*Math.sin(a*2),goal[k+2],emerge);}q.geo.attributes.position.needsUpdate=true;q.formed=emerge>=1;}
   q.artMat.opacity=show;q.rimMat.opacity=show*(.48+.38*p);q.labelMat.opacity=show*ease(b+.35,b+.8,gt);
  }
 }
 function targets(){if(disposed||!root.visible)return[];root.updateMatrixWorld(true);camera.updateMatrixWorld(true);return cards.filter(q=>q.parked&&q.opacity>.82).map(q=>{const corners=[[-.34,-.44],[.34,-.44],[-.34,.34],[.34,.34]].map(([x,y])=>{q.g.localToWorld(point.set(x,y,.02));point.project(camera);return{x:point.x,y:point.y,z:point.z}});if(corners.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.z>1||p.z< -1))return null;return{label:q.label,left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.max(...corners.map(p=>p.y)),bottom:Math.min(...corners.map(p=>p.y))}}).filter(Boolean);}
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});for(const t of texSet)t.dispose();}
 root.visible=false;return{update,targets,dispose};
}
