
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(i,s=0)=>frac(Math.sin((i+1)*127.1+(s+1)*311.7)*43758.5453123);
const N=8400;
const C={gold:[1,.76,.40],cream:[1,.94,.79],cyan:[.25,.73,.96],aqua:[.16,.85,.77],rose:[1,.51,.28],earth:[.75,.65,.41],violet:[.68,.44,.91],pink:[.94,.53,.73],emerald:[.19,.95,.55],amber:[1,.55,.13]};
function sphere(i,s,c,a){const u=rand(i,s),v=rand(i,s+1),z=2*u-1,q=Math.sqrt(1-z*z),p=TAU*v;const r=.87+.13*Math.cbrt(rand(i,s+2));return[c[0]+a[0]*q*Math.cos(p)*r,c[1]+a[1]*q*Math.sin(p)*r,c[2]+a[2]*z*r]}
function segment(i,s,a,b,r1,r2){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],L=Math.hypot(ux,uy,uz)||1,dx=ux/L,dy=uy/L,dz=uz/L;let vx=-dy,vy=dx,vz=0,l=Math.hypot(vx,vy);if(l<.01){vx=1;vy=0;l=1}vx/=l;vy/=l;const wx=dy*vz-dz*vy,wy=dz*vx-dx*vz,wz=dx*vy-dy*vx;const u=rand(i,s),phi=TAU*rand(i,s+1),r=lerp(r1,r2,u)*(.86+.14*rand(i,s+2))*(.77+.28*Math.sin(Math.PI*u)**.7),c=Math.cos(phi)*r,d=Math.sin(phi)*r;return[a[0]+u*ux+vx*c+wx*d,a[1]+u*uy+vy*c+wy*d,a[2]+u*uz+vz*c+wz*d]}
function weighted(parts,i,s){let u=rand(i,s)*parts.reduce((n,p)=>n+p[0],0);for(const p of parts){u-=p[0];if(u<=0)return p[1](i,s+3)}return parts[parts.length-1][1](i,s+3)}
function getShape(kind,i){
 let p,c;
 const a=TAU*rand(i,1),u=rand(i,2),v=rand(i,3),w=rand(i,4);
 if(kind==='cloud'){
  const r=(.15+.37*Math.pow(Math.sin(Math.PI*(.18+.65*u)),.75))*(.36+.64*Math.sqrt(v));
  const theta=a+u*5.7;p=[Math.cos(theta)*r,Math.sin(theta)*r,(u-.5)*1.45];
  const palette=[C.gold,C.aqua,C.cyan,C.violet,C.cream,C.gold],f=(u*3.7+.44*Math.sin(theta)+w*.42+6)%6,idx=Math.floor(f),k=f-idx;
  c=palette[idx].map((x,j)=>lerp(x,palette[(idx+1)%6][j],k));
 }else if(kind==='relax'){
  const layer=i%5,j=Math.floor(i/5)%12,phi=TAU*j/12+layer*.26,along=u,wide=2*v-1;
  if(i%13===0){const r=.13*Math.sqrt(u);p=[r*Math.cos(a),r*Math.sin(a),.12+.09*w];c=w>.6?C.cream:C.gold;}
  else{
   const petalLength=[.62,.54,.44,.33,.23][layer],petalWidth=[.205,.166,.13,.103,.08][layer],r=.025+petalLength*along;
   const tang=wide*petalWidth*Math.pow(Math.sin(Math.PI*along),.83);
   const vein=.009*Math.cos(wide*18+along*8)*Math.sin(Math.PI*along);
   const z=-.28+[.20,.31,.43,.55,.65][layer]*Math.pow(along,1.42)+.085*Math.sin(Math.PI*along)*(1-wide*wide)+vein;
   p=[Math.cos(phi)*r-Math.sin(phi)*tang,Math.sin(phi)*r+Math.cos(phi)*tang,z+.007*(w-.5)];c=Math.abs(wide)>.93||along>.91?C.cream:layer>=3?C.gold:[.79+.15*along,.49+.22*along,.88];
  }
 }else if(kind==='breath'){
  // Two silk-like, twisted surfaces suspended in space, no anatomical imagery.
  const j=i%3,theta=(u-.5)*Math.PI*2.35+j*.89;
  const radius=.34+.14*Math.sin(Math.PI*u)+.04*Math.sin(theta*2);
  const twist=theta*.83+j*.7,width=(.06+.075*Math.sin(Math.PI*u))*Math.pow(Math.sin(Math.PI*u),.55);
  const edge=(2*v-1)*width;
  const rr=radius+edge*Math.cos(twist);
  p=[rr*Math.cos(theta),rr*Math.sin(theta),(.92*(u-.5)+.095*Math.sin(theta*1.35))+edge*Math.sin(twist)+.005*(w-.5)];
  if(j===2){p[0]*=.77;p[1]*=.77;p[2]*=.74;}
  const t=.5+.5*Math.sin(theta*.85+j*.8);
  c=Math.abs(2*v-1)>.91?C.cream:[lerp(.30,1,t),lerp(.87,.75,t),lerp(.94,.44,t)];
 }else if(kind==='stretch'){
  // A sculptural emerald leaf: a supple, curved leaf blade with midrib and side veins.
  const l=u,side=v*2-1,span=.33*Math.pow(Math.sin(Math.PI*l),.84),bend=.28*Math.sin(Math.PI*l)-.16*l;
  if(i%11===0){const t=l;p=[.12*Math.sin(t*2.7),.12*Math.sin(t*3),-.59+1.18*t];c=C.cream;}
  else if(i%7===0){const j=Math.floor(v*9),root=.08+j*.10,t=l,s=i%2?1:-1,zz=root+.14*t;const width=.33*Math.pow(Math.max(0,Math.sin(Math.PI*zz)),.84);p=[.12*Math.sin(zz*2.7)+s*width*t,.12*Math.sin(zz*3)+.19*t*t,-.59+1.18*zz];c=C.gold;}
  else{p=[.12*Math.sin(l*2.7)+side*span,.12*Math.sin(l*3)+bend*side*side+.012*Math.sin(24*l+side*7),-.59+1.18*l];c=Math.abs(side)>.93?C.cream:[lerp(.18,.62,l),lerp(.76,1,l),lerp(.43,.75,l)];}
 }else if(kind==='strength'){
  // A solid kettlebell silhouette, fine concentric contour on the sculpted grip.
  if(i%5<3){p=sphere(i,8,[0,0,-.19],[.32,.30,.34]);p[2]=Math.max(-.49,p[2]);c=w>.87?C.cream:[1,lerp(.38,.72,u),lerp(.10,.29,v)];}
  else {const t=Math.PI*u,phi=TAU*v,rr=.064;const x=.245*Math.cos(t),z=.045+.405*Math.sin(t);p=[x+rr*Math.cos(phi)*Math.cos(t),rr*Math.sin(phi),z+rr*Math.cos(phi)*Math.sin(t)];c=w>.8?C.cream:C.gold;}
 }else if(kind==='back'){
  // Four smooth mineral pebbles in a stable, balanced stack. No spine or anatomy.
  const n=4,j=i%n,rz=[.132,.119,.10,.079][j],rx=[.37,.30,.24,.17][j],ry=[.29,.24,.19,.14][j],center=[[-.025,0,-.40],[.045,.012,-.145],[-.038,-.012,.075],[.028,0,.26]][j];
  p=sphere(i,8,center,[rx,ry,rz]);const vein=.04*Math.sin(30*p[0]+22*p[1]+13*p[2]);p[0]+=vein*.12;p[1]+=vein*.08;
  const colors=[[.20,.55,.86],[.26,.80,.88],[.50,.52,.94],[.82,.64,.98]];
  c=Math.abs(Math.sin(20*p[0]+14*p[1]+25*p[2]))<.075?C.cream:colors[j];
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
function build(kind){const pos=new Float32Array(N*3),col=new Float32Array(N*3);for(let i=0;i<N;i++){const [p,c]=getShape(kind,i),b=.55+.45*rand(i,19);for(let j=0;j<3;j++){pos[i*3+j]=p[j];col[i*3+j]=c[j]*b}}return{pos,col}}
export async function createCoach(THREE,anchor,camera,zoneSource=()=>({})){
 const root=new THREE.Group(),face=new THREE.Group(),world=new THREE.Group();root.add(face,world);root.position.set(0,0,.016);anchor.add(root);
 const dotCanvas=document.createElement('canvas');dotCanvas.width=dotCanvas.height=32;const dc=dotCanvas.getContext('2d'),g=dc.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.30,'rgba(255,255,255,.98)');g.addColorStop(.60,'rgba(255,255,255,.26)');g.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=g;dc.fillRect(0,0,32,32);const dotTex=new THREE.CanvasTexture(dotCanvas);
 const bank={};for(const k of ['cloud','relax','breath','stretch','strength','back','elements','idle'])bank[k]=build(k);
 const seed=Float32Array.from({length:N},(_,i)=>rand(i,11));
 const pos=new Float32Array(N*3),colors=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
 const material=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending,size:.0137,sizeAttenuation:true,toneMapped:false});
 const cloud=new THREE.Points(geo,material);cloud.frustumCulled=false;cloud.renderOrder=10;world.add(cloud);
 const rings=Array.from({length:3},(_,i)=>{const mat=new THREE.MeshBasicMaterial({color:i===1?0x87ddff:0xffd18a,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});const obj=new THREE.Mesh(new THREE.RingGeometry(.975,1,80),mat);obj.position.z=.006+i*.003;root.add(obj);return {obj,mat}});
 // Six opaque-in-the-centre, edged champagne-gold holographic plaques.
 const items=[
  ['Relaxation','Relâcher les tensions','relax',-1,2],['Respiration','Retrouver son calme','breath',-1,1],['Étirements','Libérer la mobilité','stretch',-1,0],
  ['Renforcement','Développer sa force','strength',1,2],['Dos','Prendre soin du dos','back',1,1],['Éléments','Explorer les sens','elements',1,0]
 ];
 const cardW=.68,cardH=.295,cards=[];
 function iconDraw(c,type){
  c.save();c.translate(82,84);c.strokeStyle=({relax:'#e2b6ff',breath:'#7ceeea',stretch:'#83f2a9',strength:'#ffb963',back:'#a8bcff',elements:'#f9dc9e'})[type];c.lineWidth=4.2;c.lineCap='round';c.lineJoin='round';
  const lines=paths=>{for(const d of paths)c.stroke(new Path2D(d))};
  switch(type){
   case'relax':lines(['M-43 12 Q-35-18 0 25 Q35-18 43 12 Q24 40 0 30 Q-24 40-43 12','M0 25 Q-25-3 0-40 Q25-3 0 25','M-43 12 Q-48-6-38-16 Q-15-10 0 25 M43 12 Q48-6 38-16 Q15-10 0 25']);break;
   case'breath':lines(['M-43-15 C-18-15-19-39 6-29 S43-10 23 0 L-31 0','M-43 12 C-10 12 3 12 21 20 Q40 32 19 39','M-30-1 C-9-1 1-13 12-15']);break;
   case'stretch':lines(['M-28 41 Q-2 8 24-37','M-28 25 Q-50-15 24-37 Q48 4-28 25','M-18 7 L-29-9 M-2-8 L14 0 M7-22 L-2-30']);break;
   case'strength':lines(['M-26-8 C-54-56 54-56 26-8','M-27-8 C-51 9-35 42 0 42 C35 42 51 9 27-8 Z']);break;
   case'back':for(let i=0;i<4;i++){const y=32-i*21,x=[-2,4,-3,2][i],r=[41,33,25,17][i];c.beginPath();c.ellipse(x,y,r,9,0,0,TAU);c.stroke()}break;
   case'elements':lines(['M-20 1 C-39-9-33-29-20-42 C-8-28-1-12-20 1','M16-9 C9 4 3 12 3 20 A13 13 0 0 0 29 20 C29 12 23 4 16-9','M-38 16 Q-21 5-6 15 M-43 25 Q-21 14-4 25','M6-27 Q20-46 36-32 Q28-16 12-18']);break;
  }c.restore()
 }
 function plaque(item){
  const cv=document.createElement('canvas');cv.width=480;cv.height=208;const c=cv.getContext('2d');
  // Soft shaded edge, black mineral glass centre, a slender metallic bevel.
  const path=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  const bg=c.createLinearGradient(0,0,0,208);bg.addColorStop(0,'rgba(41,63,64,.99)');bg.addColorStop(.42,'rgba(12,31,34,1)');bg.addColorStop(1,'rgba(6,19,24,1)');
  c.shadowBlur=10;c.shadowColor='rgba(247,205,129,.22)';path(12,12,456,184,32);c.fillStyle=bg;c.fill();c.shadowBlur=0;
  let metal=c.createLinearGradient(0,0,450,180);metal.addColorStop(0,'#a97a40');metal.addColorStop(.28,'#fff0c1');metal.addColorStop(.48,'#d7ad64');metal.addColorStop(.75,'#9b7643');metal.addColorStop(1,'#eed298');c.strokeStyle=metal;c.lineWidth=2.6;c.stroke();path(19,19,442,170,26);c.strokeStyle='rgba(250,229,182,.15)';c.lineWidth=1.2;c.stroke();
  c.save();c.translate(0,20);const orb=c.createRadialGradient(65,67,4,82,84,54);orb.addColorStop(0,'#253f41');orb.addColorStop(1,'#0b2025');c.beginPath();c.arc(82,84,53,0,6.283);c.fillStyle=orb;c.fill();c.strokeStyle='rgba(236,199,127,.77)';c.lineWidth=2;c.stroke();iconDraw(c,item[2]);c.restore();
  c.textBaseline='middle';c.fillStyle='#fff4dc';let size=37;c.font='600 '+size+'px system-ui, sans-serif';while(c.measureText(item[0]).width>308&&size>26)c.font='600 '+(--size)+'px system-ui, sans-serif';c.fillText(item[0],153,82);
  c.fillStyle='#c9d2cc';c.font='25px system-ui, sans-serif';c.fillText(item[1],153,122);
  const texture=new THREE.CanvasTexture(cv);texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;if(THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;else if(THREE.sRGBEncoding)texture.encoding=THREE.sRGBEncoding;
  return texture;
 }
 for(const item of items){const map=plaque(item),mat=new THREE.MeshBasicMaterial({map,transparent:true,opacity:0,depthWrite:false,alphaTest:.02,side:THREE.DoubleSide,toneMapped:false});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(cardW,cardH),mat);const x=item[3]*.71,y=.34+item[4]*.37;mesh.position.set(x,y,.012);mesh.visible=false;mesh.renderOrder=14;face.add(mesh);cards.push({label:item[0],mesh,mat,map,x,y,delay:1.75+(2-item[4])*.6+(item[3]>0?.20:0),opacity:0})}
 

 const projectPoint=new THREE.Vector3();
 function targets(){
  if(disposed||!root.visible)return[];root.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  return cards.filter(q=>q.opacity>.82&&q.parked).map(q=>{const corners=[[-cardW/2,-cardH/2],[cardW/2,-cardH/2],[cardW/2,cardH/2],[-cardW/2,cardH/2]].map(([x,y])=>{q.mesh.localToWorld(projectPoint.set(x,y,0));projectPoint.project(camera);return{x:projectPoint.x,y:projectPoint.y,z:projectPoint.z}});if(corners.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.z>1||p.z< -1))return null;return{label:q.label,left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.max(...corners.map(p=>p.y)),bottom:Math.min(...corners.map(p=>p.y))}}).filter(Boolean);
 }
 const facing=new THREE.Vector3(0,1,0),right=new THREE.Vector3(),up=new THREE.Vector3(0,0,1),wp=new THREE.Vector3(),basis=new THREE.Matrix4();
 const labels=['Relaxation','Respiration','Étirements','Renforcement','Dos','Éléments'],shapes=['relax','breath','stretch','strength','back','elements'],beats=[11.70,14.80,19.27,22.18,25.41,29.06,33.05],ends=[14.24,18.45,21.52,24.80,28.38,32.06],centerZ=.89;
 let disposed=false,base=null,last=-1,previousGT=-1,lastCurrent=-2,voice=0,voicePhase=0,lastVoiceT=0,fit=1,lastFit=-1;
 function horizontalFit(){let lo=.48,hi=1;for(let j=0;j<6;j++){const v=(lo+hi)/2;root.scale.setScalar(v);root.updateMatrixWorld(true);let ok=true;for(const x of [-1.10,1.10])for(const y of [.22,.72,1.22]){face.localToWorld(projectPoint.set(x,y,.04));projectPoint.project(camera);if(!Number.isFinite(projectPoint.x)||Math.abs(projectPoint.x)>.91)ok=false;}if(ok)lo=v;else hi=v;}return lo;}
 function update(t,gt=t,voiceLevel=0){
  if(disposed)return;const dt=clamp(t-lastVoiceT,0,.12);lastVoiceT=t;voice+= (clamp(voiceLevel)-voice)*(1-Math.exp(-dt*(voiceLevel>voice?20:9)));voicePhase+=dt*(.35+voice*1.15);root.visible=true;anchor.updateMatrixWorld(true);camera.getWorldPosition(wp);anchor.worldToLocal(wp);const len=Math.hypot(wp.x,wp.y);
  if(len>.035){facing.set(wp.x/len,wp.y/len,0);if(base===null)base=Math.atan2(facing.y,facing.x)-Math.PI/2}
  right.crossVectors(up,facing).normalize();basis.makeBasis(right,up,facing);face.quaternion.setFromRotationMatrix(basis);
  if(lastFit<0||t-lastFit>.22){const initial=lastFit<0;lastFit=t;const desired=horizontalFit();fit=initial||desired<fit?desired:lerp(fit,desired,.23);}root.scale.setScalar(fit);
  // One three-dimensional point sculpture. It breathes, slowly rotates, and changes shape.
  const current=beats.findIndex((b,i)=>i<6&&gt>=b&&gt<beats[i+1]);
  const final=gt>=beats[6];const zoneMap=zoneSource()||{},zone=current>=0?(zoneMap[labels[current]]||[0,0]):[0,0];const zx=Number.isFinite(zone[0])?zone[0]:0,zy=Number.isFinite(zone[1])?zone[1]:0;world.position.set(zx/fit,zy/fit,0);let from=bank.cloud,to=bank.cloud,mix=0,condense=0,energy=1,expand=1;
  if(current>=0){const b=beats[current],e=ends[current],arrival=beats[current+1]-.06;from=bank.cloud;to=bank[shapes[current]];mix=ease(b,b+.87,gt);condense=ease(e,arrival,gt);expand=lerp(.12,1,ease(b,b+.80,gt));energy=(1-.78*condense)*lerp(.25,1,expand);}
  else if(final){from=bank.cloud;to=bank.idle;mix=ease(beats[6],beats[6]+1.65,gt);expand=lerp(.23,1,ease(beats[6],beats[6]+.85,gt));energy=.72*lerp(.30,1,expand);}
  const roll=(base??0)+(current<0?voicePhase:.18*Math.sin(t*.85)+.12*Math.sin(t*.29));world.rotation.z=roll;
  if(t-last>.033||last<0||Math.abs(gt-previousGT)>.5||lastCurrent!==current){last=t;previousGT=gt;lastCurrent=current;const rise=current>=0?ease(beats[current],beats[current]+.82,gt):final?ease(beats[6],beats[6]+.85,gt):ease(0,2.4,t),breath=1+.14*Math.sin(t*1.7),scale=current>=0?.82:1,localCenter=current>=0?.73:centerZ;
   for(let i=0;i<N;i++){const k=i*3,swirl=(1-mix)*(.35*t+.5*seed[i]),cs=Math.cos(swirl),sn=Math.sin(swirl),dx=lerp(from.pos[k]*cs-from.pos[k+1]*sn,to.pos[k],mix),dy=lerp(from.pos[k]*sn+from.pos[k+1]*cs,to.pos[k+1],mix),dz=lerp(from.pos[k+2],to.pos[k+2],mix);
    let x=dx,y=dy,z=dz;
    const react=(1-mix)*voice+(final?voice*.52:voice*.11*mix);
    const wave=react*.13*Math.sin(voicePhase*4.8-z*8);
    x*=1+react*.22+wave;y*=1+react*.22+wave;z+=react*.10*Math.sin(voicePhase*3.6+z*6);
    if(current===2)y+=.085*Math.sin(t*1.9+z*4.2)*mix*(.35+Math.abs(x));
    const puls=current===1?breath:1+.018*Math.sin(t*3+i*.012),rnd=(current===1?.003:.005)*Math.sin(t*2.2+i*.33),shrink=expand*(1-.77*condense);
    const curl=current===1?.045*Math.sin(t*1.55+z*4.2)*mix:0,cc=Math.cos(curl),ss=Math.sin(curl);pos[k]=((x*cc-y*ss)*puls+rnd)*shrink*rise*scale;pos[k+1]=((x*ss+y*cc)*puls+rnd*.5)*shrink*rise*scale;pos[k+2]=.025+(localCenter+z*puls*shrink*scale)*rise;
    for(let j=0;j<3;j++)colors[k+j]=lerp(from.col[k+j],to.col[k+j],mix)*(.82+.18*Math.sin(t*2+i*.67)**2)*(1+react*.22);
   }
   geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;material.opacity=ease(0,.85,t)*energy*(.83+.17*voice)*(current>=0?ease(beats[current],beats[current]+.26,gt):1);
  }
  // The narrated form becomes its own plaque, then slides into its permanent slot.
  for(const q of cards){const i=labels.indexOf(q.label),e=ends[i],arrival=beats[i+1]-.06,v=ease(e,e+.20,gt),p=ease(e+.045,arrival,gt);q.parked=gt>=arrival;q.opacity=v;q.mat.opacity=v;q.mesh.visible=v>.005;if(!q.mesh.visible)continue;q.mat.color.setScalar(1);const origin=zoneMap[q.label]||[0,0],ox=Number.isFinite(origin[0])?origin[0]:0,oy=Number.isFinite(origin[1])?origin[1]:0,fx=(ox*right.x+oy*right.y)/fit,fz=(ox*facing.x+oy*facing.y)/fit;q.mesh.position.set(lerp(fx,q.x,p),lerp(.73,q.y,p)+.075*Math.sin(Math.PI*p),lerp(fz+.06,.012,p));q.mesh.scale.setScalar((.35+.73*v)*(1-.074*p));}
  for(const [i,r] of rings.entries()){const u=(t*.36+i/3)%1;r.obj.position.x=zx/fit;r.obj.position.y=zy/fit;r.obj.scale.setScalar(current>=0?(.10+u*.21)/fit:.17+u*.44);r.mat.opacity=(1-u)*.58*ease(0,.35,t)*(final?.45:1);r.obj.visible=r.mat.opacity>.01}
 }
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});dotTex.dispose();for(const q of cards)q.map.dispose();}
 root.visible=false;return{update,dispose,targets};
}
