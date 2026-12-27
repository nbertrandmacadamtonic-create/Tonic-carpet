
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(i,s=0)=>frac(Math.sin((i+1)*127.1+(s+1)*311.7)*43758.5453123);
const N=1800;
const C={gold:[1,.73,.32],cream:[1,.92,.72],cyan:[.28,.77,1],aqua:[.25,.95,.83],rose:[1,.45,.20],earth:[.75,.65,.41]};
function sphere(i,s,c,a){const u=rand(i,s),v=rand(i,s+1),z=2*u-1,q=Math.sqrt(1-z*z),p=TAU*v;const r=.65+.35*Math.cbrt(rand(i,s+2));return[c[0]+a[0]*q*Math.cos(p)*r,c[1]+a[1]*q*Math.sin(p)*r,c[2]+a[2]*z*r]}
function segment(i,s,a,b,r1,r2){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],L=Math.hypot(ux,uy,uz)||1,dx=ux/L,dy=uy/L,dz=uz/L;let vx=-dy,vy=dx,vz=0,l=Math.hypot(vx,vy);if(l<.01){vx=1;vy=0;l=1}vx/=l;vy/=l;const wx=dy*vz-dz*vy,wy=dz*vx-dx*vz,wz=dx*vy-dy*vx;const u=rand(i,s),phi=TAU*rand(i,s+1),r=lerp(r1,r2,u)*(.72+.28*rand(i,s+2)),c=Math.cos(phi)*r,d=Math.sin(phi)*r;return[a[0]+u*ux+vx*c+wx*d,a[1]+u*uy+vy*c+wy*d,a[2]+u*uz+vz*c+wz*d]}
function weighted(parts,i,s){let u=rand(i,s)*parts.reduce((n,p)=>n+p[0],0);for(const p of parts){u-=p[0];if(u<=0)return p[1](i,s+3)}return parts[parts.length-1][1](i,s+3)}
function human(i,s,pose){
 const squat=pose==='squat',stretch=pose==='stretch';
 const hip=[0,squat?-.12:0,squat?-.17:-.05],chest=[stretch?.07:0,squat?.09:0,squat?.26:.37],head=[stretch?.12:0,squat?.16:0,squat?.48:.57];
 const parts=[[14,(i,s)=>sphere(i,s,head,[.12,.105,.15])],[30,(i,s)=>segment(i,s,hip,chest,.17,.19)],[13,(i,s)=>sphere(i,s,hip,[.19,.13,.14])]];
 for(const side of [-1,1]){
  const h=[side*.12,hip[1],hip[2]-.07],k=[side*.15,squat?.24:.01,squat?-.43:-.36],f=[side*.16,squat?.06:0,-.66];
  const shoulder=[chest[0]+side*.19,chest[1],chest[2]-.03];
  const elbow=stretch?[side*.28+.08,0,.60]:[side*.23,squat?.29:.06,.18];
  const hand=stretch?[side*.14+.10,.01,.84]:[side*.19,squat?.50:.07,.16];
  parts.push([17,(i,s)=>segment(i,s,h,k,.10,.079)],[13,(i,s)=>segment(i,s,k,f,.079,.044)],[5,(i,s)=>sphere(i,s,[f[0],f[1]+.06,f[2]],[.071,.13,.045])],[9,(i,s)=>segment(i,s,shoulder,elbow,.062,.047)],[8,(i,s)=>segment(i,s,elbow,hand,.047,.031)],[3,(i,s)=>sphere(i,s,hand,[.042,.034,.052])]);
 }
 return weighted(parts,i,s);
}
function getShape(kind,i){
 let p,c;
 const a=TAU*rand(i,1),u=rand(i,2),v=rand(i,3),w=rand(i,4);
 if(kind==='cloud'){
  const r=(.15+.37*Math.pow(Math.sin(Math.PI*(.18+.65*u)),.75))*(.36+.64*Math.sqrt(v));
  const theta=a+u*5.7;p=[Math.cos(theta)*r,Math.sin(theta)*r,(u-.5)*1.45];c=w>.76?C.cream:w>.32?C.cyan:C.gold;
 }else if(kind==='relax'){
  const layer=i%3,j=Math.floor(i/3)%8,phi=TAU*j/8+layer*.35,along=u,wide=2*v-1;
  const petalLength=[.55,.43,.28][layer],petalWidth=[.205,.15,.11][layer],r=.035+petalLength*along;
  const tang=wide*petalWidth*Math.pow(Math.sin(Math.PI*along),.8);
  const z=-.28+[.28,.43,.65][layer]*Math.pow(along,1.35)+.12*Math.sin(Math.PI*along)*(1-wide*wide);
  p=[Math.cos(phi)*r-Math.sin(phi)*tang,Math.sin(phi)*r+Math.cos(phi)*tang,z+.02*(w-.5)];c=w>.75?C.cream:layer===2?C.gold:[.79,.58,.96];
 }else if(kind==='breath'){
  if(i%10===0){
   const z=.40+.31*u;p=segment(i,7,[0,0,.38],[0,0,.71],.047,.042);c=C.cream;
  }else if(i%11===0){const side=i%2?1:-1;p=segment(i,12,[0,0,.43],[side*.21,0,.17],.045,.035);c=C.cream;}
  else{const side=i%2?1:-1;p=sphere(i,7,[side*.235,0,-.04],[.228,.176,.47]);p[0]+=side*.055*(1-Math.pow(p[2]/.54,2));p[0]*=1-.23*Math.max(0,p[2]);c=w>.83?C.cream:C.cyan;}
 }else if(kind==='stretch'){p=human(i,5,'stretch');c=w>.79?C.cream:C.aqua;}
 else if(kind==='strength'||kind==='strengthHigh'){p=human(i,5,kind==='strength'?'squat':'stand');c=w>.76?C.cream:C.gold;}
 else if(kind==='back'){
  const n=24,j=i%n,z=-.65+j*1.3/(n-1),r=.085+.073*(1-j/(n-1)),cy=.085*Math.sin(j/23*TAU-.35);
  if(i%5===0){p=segment(i,8,[0,cy,z],[0,cy-.16,z-.018],r*.40,.035);}
  else{const th=TAU*u,t=(v-.5)*.045;p=[Math.cos(th)*r*(.72+.28*w),cy+Math.sin(th)*r*.77,z+t];}
  c=w>.75?C.cream:C.gold;
 }else if(kind==='elements'){
  const j=i%4,centers=[[-.34,0,.30],[.34,0,.30],[-.34,0,-.29],[.34,0,-.29]],o=centers[j],z=(u-.5)*.49;
  if(j===0){const r=.24*Math.sqrt(Math.max(0,1-Math.pow((z+.07)/.30,2)))*(1-.9*Math.max(0,z/.25));p=[o[0]+r*Math.cos(a),o[1]+r*Math.sin(a),o[2]+z];c=C.cyan;}
  else if(j===1){const r=.17*Math.pow(1-u,.68)*(.55+.45*v),bend=.09*Math.sin(u*4);p=[o[0]+r*Math.cos(a)+bend,r*Math.sin(a),o[2]+z];c=w>.6?C.gold:C.rose;}
  else if(j===2){const th=u*TAU*2.7+a*.14,r=.05+.19*u;p=[o[0]+r*Math.cos(th),o[1]+r*Math.sin(th),o[2]+(v-.5)*.22+.055*Math.sin(th)];c=C.cream;}
  else{p=sphere(i,5,o,[.205,.205,.205]);c=w>.82?C.cream:C.earth;}
 }else{
  p=sphere(i,9,[0,0,0],[.30,.30,.34]);c=w>.74?C.cream:C.aqua;
 }
 return [p,c];
}
function build(kind){const pos=new Float32Array(N*3),col=new Float32Array(N*3);for(let i=0;i<N;i++){const [p,c]=getShape(kind,i),b=.58+.42*rand(i,19);for(let j=0;j<3;j++){pos[i*3+j]=p[j];col[i*3+j]=c[j]*b}}return{pos,col}}
export async function createCoach(THREE,anchor,camera){
 const root=new THREE.Group(),face=new THREE.Group(),world=new THREE.Group();root.add(face,world);root.position.set(0,0,.016);anchor.add(root);
 const dotCanvas=document.createElement('canvas');dotCanvas.width=dotCanvas.height=32;const dc=dotCanvas.getContext('2d'),g=dc.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.24,'rgba(255,255,255,.97)');g.addColorStop(.48,'rgba(255,255,255,.30)');g.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=g;dc.fillRect(0,0,32,32);const dotTex=new THREE.CanvasTexture(dotCanvas);
 const bank={};for(const k of ['cloud','relax','breath','stretch','strength','strengthHigh','back','elements','idle'])bank[k]=build(k);
 const pos=new Float32Array(N*3),colors=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
 const material=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending,size:.025,sizeAttenuation:true,toneMapped:false});
 const cloud=new THREE.Points(geo,material);cloud.frustumCulled=false;cloud.renderOrder=10;world.add(cloud);
 const rings=Array.from({length:3},(_,i)=>{const mat=new THREE.MeshBasicMaterial({color:i===1?0x87ddff:0xffd18a,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});const obj=new THREE.Mesh(new THREE.RingGeometry(.975,1,80),mat);obj.position.z=.006+i*.003;root.add(obj);return {obj,mat}});
 // Six opaque-in-the-centre, edged champagne-gold holographic plaques.
 const items=[
  ['Relaxation','Relâcher les tensions','relax',-1,2],['Respiration','Retrouver son calme','breath',-1,1],['Étirements','Libérer la mobilité','stretch',-1,0],
  ['Renforcement','Développer sa force','strength',1,2],['Dos','Prendre soin du dos','back',1,1],['Éléments','Explorer les sens','elements',1,0]
 ];
 const cardW=.79,cardH=.34,cards=[];
 function iconDraw(c,type){
  c.save();c.translate(82,84);c.strokeStyle='#f9dc9e';c.lineWidth=4.2;c.lineCap='round';c.lineJoin='round';
  const lines=paths=>{for(const d of paths)c.stroke(new Path2D(d))};
  switch(type){
   case'relax':lines(['M-43 12 Q-35-18 0 25 Q35-18 43 12 Q24 40 0 30 Q-24 40-43 12','M0 25 Q-25-3 0-40 Q25-3 0 25','M-43 12 Q-48-6-38-16 Q-15-10 0 25 M43 12 Q48-6 38-16 Q15-10 0 25']);break;
   case'breath':lines(['M0-41 V-9 M0-9 Q-7-17-19-20 M0-9 Q7-17 19-20','M-10-25 Q-24-36-35-6 Q-55 40-21 34 Q-4 31-10-25','M10-25 Q24-36 35-6 Q55 40 21 34 Q4 31 10-25']);break;
   case'stretch':c.beginPath();c.arc(-6,-34,8,0,Math.PI*2);c.stroke();lines(['M-6-22 L-12 8 L14 19 L40 19','M-12 8 L-37 33 L-49 33','M-8-17 L10-6 L34 0','M-10-17 L-30-29 L-42-21']);break;
   case'strength':lines(['M-27 0 H27','M-39-21 H-27 V21 H-39 Z','M27-21 H39 V21 H27 Z','M-45-11 H-39 M-45 11 H-39 M39-11 H45 M39 11 H45']);break;
   case'back':lines(['M-5-43 Q-22-23 4-6 T-2 42']);for(let i=0;i<7;i++){const y=-33+i*11,x=Math.sin(i*.72)*9-6; c.beginPath();c.roundRect?c.roundRect(x-13,y-4,26,8,[3]):c.rect(x-13,y-4,26,8);c.stroke()}break;
   case'elements':lines(['M-20 1 C-39-9-33-29-20-42 C-8-28-1-12-20 1','M16-9 C9 4 3 12 3 20 A13 13 0 0 0 29 20 C29 12 23 4 16-9','M-38 16 Q-21 5-6 15 M-43 25 Q-21 14-4 25','M6-27 Q20-46 36-32 Q28-16 12-18']);break;
  }c.restore()
 }
 function plaque(item){
  const cv=document.createElement('canvas');cv.width=480;cv.height=208;const c=cv.getContext('2d');
  // Soft shaded edge, black mineral glass centre, a slender metallic bevel.
  const path=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  const bg=c.createLinearGradient(0,0,0,208);bg.addColorStop(0,'rgba(34,54,58,.97)');bg.addColorStop(.42,'rgba(12,27,32,.98)');bg.addColorStop(1,'rgba(5,16,21,.98)');
  c.shadowBlur=15;c.shadowColor='rgba(247,205,129,.26)';path(12,12,456,184,32);c.fillStyle=bg;c.fill();c.shadowBlur=0;
  let metal=c.createLinearGradient(0,0,450,180);metal.addColorStop(0,'#a97a40');metal.addColorStop(.28,'#fff0c1');metal.addColorStop(.48,'#d7ad64');metal.addColorStop(.75,'#9b7643');metal.addColorStop(1,'#eed298');c.strokeStyle=metal;c.lineWidth=3.0;c.stroke();path(19,19,442,170,26);c.strokeStyle='rgba(250,229,182,.15)';c.lineWidth=1.2;c.stroke();
  c.save();c.translate(0,20);const orb=c.createRadialGradient(65,67,4,82,84,54);orb.addColorStop(0,'#253f41');orb.addColorStop(1,'#0b2025');c.beginPath();c.arc(82,84,53,0,6.283);c.fillStyle=orb;c.fill();c.strokeStyle='rgba(236,199,127,.77)';c.lineWidth=2;c.stroke();iconDraw(c,item[2]);c.restore();
  c.textBaseline='middle';c.fillStyle='#fff4dc';let size=34;c.font='600 '+size+'px system-ui, sans-serif';while(c.measureText(item[0]).width>308&&size>26)c.font='600 '+(--size)+'px system-ui, sans-serif';c.fillText(item[0],153,82);
  c.fillStyle='#c9d2cc';c.font='24px system-ui, sans-serif';c.fillText(item[1],153,122);
  const texture=new THREE.CanvasTexture(cv);texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;if(THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;else if(THREE.sRGBEncoding)texture.encoding=THREE.sRGBEncoding;
  return texture;
 }
 for(const item of items){const map=plaque(item),mat=new THREE.MeshBasicMaterial({map,transparent:true,opacity:0,depthWrite:false,alphaTest:.02,side:THREE.DoubleSide,toneMapped:false});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(cardW,cardH),mat);const x=item[3]*(.44+cardW*.5+.09),y=.36+item[4]*.43;mesh.position.set(x,y,.012);mesh.visible=false;mesh.renderOrder=14;face.add(mesh);cards.push({label:item[0],mesh,mat,map,x,y,delay:1.75+(2-item[4])*.6+(item[3]>0?.20:0),opacity:0})}
 

 const projectPoint=new THREE.Vector3();
 function targets(){
  if(disposed||!root.visible)return[];root.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  return cards.filter(q=>q.opacity>.82&&q.parked).map(q=>{const corners=[[-cardW/2,-cardH/2],[cardW/2,-cardH/2],[cardW/2,cardH/2],[-cardW/2,cardH/2]].map(([x,y])=>{q.mesh.localToWorld(projectPoint.set(x,y,0));projectPoint.project(camera);return{x:projectPoint.x,y:projectPoint.y,z:projectPoint.z}});if(corners.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.z>1||p.z< -1))return null;return{label:q.label,left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.max(...corners.map(p=>p.y)),bottom:Math.min(...corners.map(p=>p.y))}}).filter(Boolean);
 }
 const facing=new THREE.Vector3(0,1,0),right=new THREE.Vector3(),up=new THREE.Vector3(0,0,1),wp=new THREE.Vector3(),basis=new THREE.Matrix4();
 const labels=['Relaxation','Respiration','Étirements','Renforcement','Dos','Éléments'],shapes=['relax','breath','stretch','strength','back','elements'],beats=[11.70,14.80,19.27,22.18,25.41,29.06,33.05],ends=[14.24,18.45,21.52,24.80,28.38,32.06],centerZ=.89;
 let disposed=false,base=null,last=-1,previousGT=-1;
 function update(t,gt=t){
  if(disposed)return;root.visible=true;anchor.updateMatrixWorld(true);camera.getWorldPosition(wp);anchor.worldToLocal(wp);const len=Math.hypot(wp.x,wp.y);
  if(len>.035){facing.set(wp.x/len,wp.y/len,0);if(base===null)base=Math.atan2(facing.y,facing.x)-Math.PI/2}
  right.crossVectors(up,facing).normalize();basis.makeBasis(right,up,facing);face.quaternion.setFromRotationMatrix(basis);
  // One three-dimensional point sculpture. It breathes, slowly rotates, and changes shape.
  const current=beats.findIndex((b,i)=>i<6&&gt>=b&&gt<beats[i+1]);
  const final=gt>=beats[6];let from=bank.cloud,to=bank.cloud,mix=0,condense=0,energy=1,expand=1;
  if(current>=0){const b=beats[current],e=ends[current],arrival=beats[current+1]-.06;from=bank.cloud;to=bank[shapes[current]];mix=ease(b,b+.72,gt);condense=ease(e,arrival,gt);expand=current===0?1:lerp(.23,1,ease(b,b+.62,gt));energy=(1-.78*condense)*lerp(.25,1,expand);}
  else if(final){from=bank.cloud;to=bank.idle;mix=ease(beats[6],beats[6]+1.5,gt);expand=lerp(.23,1,ease(beats[6],beats[6]+.85,gt));energy=.72*lerp(.30,1,expand);}
  const roll=(base??0)+(current<0?.45*t:.18*Math.sin(t*.85)+.12*Math.sin(t*.29));world.rotation.z=roll;
  if(t-last>.033||last<0||Math.abs(gt-previousGT)>.5){last=t;previousGT=gt;const rise=ease(0,2.4,t),breath=1+.055*Math.sin(t*2.3),strength=current===3?(.5-.5*Math.cos((gt-beats[3])*TAU/2.5)):0;
   for(let i=0;i<N;i++){const k=i*3,swirl=(1-mix)*(.42*t+.5*rand(i,11)),dx=lerp(from.pos[k]*Math.cos(swirl)-from.pos[k+1]*Math.sin(swirl),to.pos[k],mix),dy=lerp(from.pos[k]*Math.sin(swirl)+from.pos[k+1]*Math.cos(swirl),to.pos[k+1],mix),dz=lerp(from.pos[k+2],to.pos[k+2],mix);
    let x=dx,y=dy,z=dz;if(current===3){x=lerp(x,bank.strengthHigh.pos[k],strength*mix);y=lerp(y,bank.strengthHigh.pos[k+1],strength*mix);z=lerp(z,bank.strengthHigh.pos[k+2],strength*mix)}
    const puls=current===1?breath:1+.018*Math.sin(t*3+i*.012),rnd=.013*Math.sin(t*2.2+i*.33),shrink=expand*(1-.77*condense);
    pos[k]=(x*puls+rnd)*shrink*rise;pos[k+1]=(y*puls+rnd*.5)*shrink*rise;pos[k+2]=.04+(centerZ+z*puls*shrink)*rise;
    for(let j=0;j<3;j++)colors[k+j]=lerp(from.col[k+j],to.col[k+j],mix)*(.86+.14*Math.sin(t*2+i*.67)**2);
   }
   geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;material.opacity=ease(0,.8,t)*energy*.88;
  }
  // The narrated form becomes its own plaque, then slides into its permanent slot.
  for(const q of cards){const i=labels.indexOf(q.label),e=ends[i],arrival=beats[i+1]-.06,v=ease(e,e+.24,gt),p=ease(e+.11,arrival,gt);q.parked=gt>=arrival;q.opacity=v;q.mat.opacity=v;q.mesh.visible=v>.005;if(!q.mesh.visible)continue;q.mat.color.setScalar(1);q.mesh.position.set(q.x*p,lerp(centerZ,q.y,p)+.11*Math.sin(Math.PI*p),.06*(1-p)+.012);q.mesh.scale.setScalar((.35+.73*v)*(1-.074*p));}
  for(const [i,r] of rings.entries()){const u=(t*.36+i/3)%1;r.obj.scale.setScalar(.17+u*.44);r.mat.opacity=(1-u)*.58*ease(0,.35,t)*(final?.45:1);r.obj.visible=r.mat.opacity>.01}
 }
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});dotTex.dispose();for(const q of cards)q.map.dispose();}
 root.visible=false;return{update,dispose,targets};
}
