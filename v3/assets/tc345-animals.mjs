/* Original lightweight sculptural animal models for Tonic Carpet. */
export const names=['Étirements','Relaxation','Éléments','Dos','Respiration','Renforcement','Découvrir'];
export const keys=['stretch','relax','elements','dos','breath','strength','discover'];
const colors=[0x0fbac4,0xf17a19,0x985de0,0xe44961,0x14a56d,0xf2bc23,0x3c7bdb];
export const animalStyle=s=>s==='animal_sculpture'||s==='animal_pop';
export function animalModel(T,label,style='animal_sculpture'){
 const n=names.indexOf(label),pop=style==='animal_pop',body=pop?colors[n]:0xf2e5cf,accent=pop?new T.Color(body).lerp(new T.Color(0xffffff),.45):0x163b66,trim=pop?0xffead5:0xc9a157;
 const mats=[new T.MeshStandardMaterial({color:body,roughness:.29,metalness:pop?.03:.10}),new T.MeshStandardMaterial({color:accent,roughness:.30,metalness:.08}),new T.MeshStandardMaterial({color:trim,roughness:.27,metalness:pop?.03:.50}),new T.MeshStandardMaterial({color:0x10232f,roughness:.32})];
 const group=new T.Group(),parts=[[],[],[],[]],sphere=new T.SphereGeometry(1,14,10),cone=new T.ConeGeometry(1,1,16);
 const V=(x,y,z)=>new T.Vector3(x,y,z), M=(g,mat,pos,sc,q)=>{const a=g.clone();a.applyMatrix4(new T.Matrix4().compose(V(...pos),q||new T.Quaternion(),V(...sc)));parts[mat].push(a)};
 const S=(p,s,m=0)=>M(sphere,m,p,s);
 const L=(a,b,r,m=0)=>{let v=V(...a),w=V(...b),d=w.clone().sub(v),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());M(sphere,m,v.add(w).multiplyScalar(.5).toArray(),[r,d.length()/2+r*.26,r],q)};
 const C=(a,b,r,m=0)=>{let v=V(...a),w=V(...b),d=w.clone().sub(v),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());M(cone,m,v.add(w).multiplyScalar(.5).toArray(),[r,d.length(),r],q)};
 const path=(points,r,m=0)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),Math.max(14,points.length*4),r,7,false);parts[m].push(g)};
 const eyes=(x,y,z,sep=.09)=>{S([x-sep,y,z],[.026,.028,.022],3);S([x+sep,y,z],[.026,.028,.022],3)};
 const forwardHead=(p,s=.15)=>{S(p,[s,s*.92,s*.95]);eyes(p[0],p[1]+.025,p[2]+s*.85,s*.56)};
 // Adult sculptural silhouettes, model coordinates y = height.
 if(n===0){ // stretching cat, elongated torso, raised hips, tail.
  L([-.05,.42,-.22],[.02,.18,.22],.19);S([-.05,.43,-.23],[.19,.18,.20]);S([.02,.18,.29],[.15,.12,.17]);
  for(const x of [-.12,.12]){L([x,.38,-.24],[x,.08,-.32],.075);S([x,.047,-.32],[.075,.045,.10]);L([x,.16,.22],[x,.055,.48],.065);S([x,.043,.48],[.08,.04,.11]);C([x*.72,.24,.31],[x*.9,.37,.31],.07,0)}
  S([.02,.13,.43],[.075,.055,.06],1);eyes(.02,.19,.416,.065);path([[-.05,.51,-.34],[-.10,.72,-.34],[-.12,.86,-.25],[-.03,.86,-.14]],.045,0);
 }else if(n===1){ // curled fox
  S([-.04,.20,0],[.28,.19,.25]);S([.21,.20,.12],[.15,.13,.15]);S([.27,.15,.23],[.10,.065,.09],1);
  C([.12,.28,.08],[.10,.44,.03],.075);C([.27,.28,.12],[.33,.44,.08],.07);path([[-.25,.20,-.12],[-.30,.16,.10],[-.14,.11,.29],[.10,.10,.29],[.24,.13,.23]],.09,0);S([.21,.13,.24],[.085,.06,.10],1);S([.27,.16,.30],[.026,.02,.026],3);
 }else if(n===2){ // chameleon, spiral tail
  S([-.02,.27,.005],[.30,.18,.15]);S([.25,.32,.01],[.15,.14,.12]);S([.32,.34,.10],[.055,.052,.04],1);S([.33,.34,.137],[.021,.021,.015],3);S([.32,.34,-.10],[.05,.05,.04],1);S([.33,.34,-.137],[.02,.02,.015],3);
  for(const x of [-.16,.19])for(const z of [-1,1]){L([x,.24,z*.10],[x-.025,.08,z*.23],.047);L([x-.025,.08,z*.23],[x+.06,.05,z*.28],.035);S([x+.065,.041,z*.27],[.055,.03,.045],1)}
  const pts=[];for(let i=0;i<18;i++){const t=i/17,a=t*Math.PI*2.15,r=.18*(1-.79*t);pts.push([-.32-r*Math.sin(a),.28+r-r*Math.cos(a),0])}path(pts,.043);
  for(let i=0;i<6;i++)C([-.22+i*.078,.39,0],[-.22+i*.078,.45,0],.035,2);
 }else if(n===3){ // seahorse
  S([0,.33,0],[.105,.22,.11]);S([-.025,.55,.005],[.11,.16,.105]);S([.05,.69,.01],[.14,.11,.10]);L([.09,.67,.015],[.25,.61,.015],.055);S([.225,.62,.03],[.025,.018,.02],3);S([.07,.72,.098],[.024,.027,.02],3);
  const pts=[];for(let i=0;i<19;i++){const t=i/18,a=t*Math.PI*2.1,r=.14*(1-.77*t);pts.push([-.02+r*Math.sin(a),.14+r-r*Math.cos(a),0])}path(pts,.044);
  for(let j=0;j<7;j++)C([-.09,.25+j*.065,-.035],[-.155,.29+j*.065,-.04],.033,1);
  for(let j=0;j<5;j++)L([.07,.26+j*.06,-.065],[.09,.28+j*.06,.065],.015,2);
 }else if(n===4){ // hummingbird, wings swept up
  S([0,.36,.01],[.105,.19,.12]);S([0,.55,.08],[.105,.10,.11]);C([0,.55,.15],[0,.58,.43],.04,2);eyes(0,.59,.16,.065);
  for(const side of [-1,1]){L([side*.06,.39,0],[side*.31,.68,-.05],.065,1);for(let j=0;j<5;j++)L([side*(.10+j*.039),.46+j*.04,-.01],[side*(.36+j*.012),.68+j*.024,-.12-j*.018],.034,(j%2)?0:1)}
  for(const x of [-.05,.0,.05])L([x,.23,-.03],[x*2,.09,-.23],.035,1);
  L([0,.13,-.09],[0,.035,.01],.035,2);
 }else if(n===5){ // powerful gorilla
  S([0,.36,.02],[.23,.25,.16]);S([0,.51,.04],[.27,.15,.16]);S([0,.67,.08],[.13,.14,.12]);S([0,.62,.17],[.10,.08,.08],1);eyes(0,.69,.177,.055);
  for(const side of [-1,1]){S([side*.25,.45,.04],[.13,.16,.13]);L([side*.25,.42,.04],[side*.30,.22,.13],.105);L([side*.30,.22,.13],[side*.29,.065,.19],.085);S([side*.29,.055,.20],[.10,.055,.09],1);L([side*.11,.25,-.06],[side*.15,.10,-.18],.095);S([side*.15,.06,-.13],[.10,.055,.16])}
 }else{ // inquisitive meerkat
  S([0,.34,-.02],[.115,.24,.10]);S([0,.60,.02],[.12,.12,.11]);S([0,.57,.12],[.07,.05,.06],1);eyes(0,.63,.115,.065);
  for(const x of [-.10,.10]){S([x,.65,.00],[.04,.045,.025],1);L([x*.75,.43,.01],[x*.53,.29,.12],.037);S([x*.52,.28,.13],[.038,.04,.025],1);L([x*.58,.15,-.02],[x*.72,.055,.015],.06);S([x*.72,.045,.09],[.053,.045,.11])}
  path([[0,.18,-.07],[.03,.105,-.18],[.10,.045,-.30],[.15,.04,-.37]],.045);
 }
 // Batch each material into ONE mesh. Low draw-call models, no texture downloads.
 for(let k=0;k<parts.length;k++){let ps=[],ns=[];for(let g of parts[k]){let h=g.index?g.toNonIndexed():g;ps.push(h.attributes.position.array);ns.push(h.attributes.normal.array);if(h!==g)h.dispose();g.dispose()}if(!ps.length)continue;const size=ps.reduce((a,x)=>a+x.length,0),p=new Float32Array(size),q=new Float32Array(size);let o=0;for(let i=0;i<ps.length;i++){p.set(ps[i],o);q.set(ns[i],o);o+=ps[i].length}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(p,3));geom.setAttribute('normal',new T.BufferAttribute(q,3));geom.computeBoundingSphere();group.add(new T.Mesh(geom,mats[k]))}
 sphere.dispose();cone.dispose();group.userData.dispose=()=>{group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});mats.forEach(m=>m.dispose())};return group;
}
export function animateAnimal(model,label,t,engaged=false){
 const index=names.indexOf(label),a=engaged?1:.35,p=t*(index===4?4:1.9)+index;
 model.rotation.y=.27*Math.sin(p*.62)*a;model.rotation.z=(index===3?.09:.025)*Math.sin(p)*a;
 model.scale.set(1+.024*Math.sin(p)*a,1+.05*Math.sin(p)*a,1+.024*Math.sin(p)*a);
 if(index===4)model.position.y=.025*Math.sin(p)*a;
}
export function makeBase(T,label,style){
 const i=names.indexOf(label),pop=style==='animal_pop',base=new T.Group();
 const a=new T.Mesh(new T.CylinderGeometry(.50,.49,.135,48),new T.MeshStandardMaterial({color:pop?colors[i]:0xc99a44,metalness:pop?.08:.60,roughness:.27}));a.position.y=-.068;base.add(a);
 const b=new T.Mesh(new T.CylinderGeometry(.465,.48,.035,48),new T.MeshStandardMaterial({color:pop?new T.Color(colors[i]).lerp(new T.Color(0xffffff),.25):0xf6e6cc,roughness:.27}));b.position.y=.017;base.add(b);return base;
}
export async function thumbnails(T,style){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(144,144);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,30);camera.position.set(1.2,1.35,2.1);camera.lookAt(0,.27,0);scene.add(new T.HemisphereLight(0xfff8ec,0x43536e,2.1));const l=new T.DirectionalLight(0xffffff,3);l.position.set(-2,3,3);scene.add(l);
 const out={};for(let i=0;i<names.length;i++){const asset=animalModel(T,names[i],style),base=makeBase(T,names[i],style);scene.add(asset,base);renderer.render(scene,camera);out[keys[i]]=renderer.domElement.toDataURL('image/png');scene.remove(asset,base);asset.userData.dispose();base.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
 renderer.dispose();renderer.forceContextLoss();return out;
}
