import * as T from 'three';
let tex=null,sideTex=null,library=null;const stoneURL=new URL('./animals351/marbre-vert.jpg',import.meta.url).href;
export function stoneTexture(){if(!tex){tex=new T.TextureLoader().load(stoneURL,()=>{if(sideTex)sideTex.needsUpdate=true});tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4}return tex}
function sideTexture(){if(!sideTex){sideTex=stoneTexture().clone();sideTex.wrapS=sideTex.wrapT=T.RepeatWrapping;sideTex.repeat.set(2.8,.18);sideTex.needsUpdate=true}return sideTex}
function pieces(){if(library)return library;const copper=new T.MeshPhysicalMaterial({color:0xc38d64,metalness:.48,roughness:.29,clearcoat:.22}),stone=new T.MeshPhysicalMaterial({map:stoneTexture(),color:0xffffff,metalness:0,roughness:.25,clearcoat:.5,clearcoatRoughness:.2}),side=stone.clone();side.map=sideTexture();const lathe=p=>new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),64);library=[{geometry:lathe([[0,-.139],[.477,-.139],[.495,-.137],[.507,-.130],[.514,-.121],[.516,-.105],[.515,-.091],[.51,-.084],[.501,-.079]]),material:copper},{geometry:lathe([[.488,-.085],[.501,-.080],[.506,-.071],[.507,-.050],[.507,-.003],[.504,.009],[.497,.018],[.487,.024]]),material:side},{geometry:new T.CircleGeometry(.487,64),material:stone,top:true}];return library}
export function base(){const g=new T.Group();for(const p of pieces()){const m=new T.Mesh(p.geometry,p.material);if(p.top){m.rotation.x=-Math.PI/2;m.position.y=.024}g.add(m)}return g}

export const entries=[['Étirements','Inclinaisons latérales','stretch'],['Relaxation','Méditation','relax'],['Éléments','Tai-chi','elements'],['Dos','Bras et jambe opposés','dos'],['Respiration','Respiration abdominale','breath'],['Renforcement','Squat','strength'],['Découvrir','Invitation au mouvement','discover']];
export function thumbs(){return Object.fromEntries(entries.map(e=>[e[2],new URL('./human353/'+e[2]+'.webp',import.meta.url).href]))}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0),Z=V(0,0,1);
const palette=[
 [0xc88768,0xeee0ca,0x36575b,0x54352b,1],
 [0xb77b5c,0x77836b,0xb3674b,0x3c2a22,0],
 [0xd4a180,0xb76c54,0xe1d2b7,0x514539,1],
 [0xc99575,0x7d8966,0x35565e,0x382921,1],
 [0xd29b76,0x31565d,0xcdbb9c,0x675a4f,0],
 [0x966347,0xe7d7bd,0x36545b,0x2d201a,0],
 [0xd7a082,0xc08264,0x74836b,0x7b4931,1]
];
const resources=new Set();
function build(i){
 const [skin,shirt,pants,hair,female]=palette[i], mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:0});
 const positions=[], normals=[], colors=[], indices=[], weights=[], bones=[], parts={};
 function bone(name){const b=new T.Bone();b.name=name;parts[name]=bones.length;bones.push(b);return name}
 ['body','head','pelvis','leftThigh','rightThigh','leftShin','rightShin','leftFoot','rightFoot','leftArm','rightArm','leftFore','rightFore','leftHand','rightHand'].forEach(bone);
 function add(name,geo,color,transform){
  if(transform)geo.applyMatrix4(transform);
  const p=geo.attributes.position,n=geo.attributes.normal,col=new T.Color(color),offset=positions.length/3,bi=parts[name];
  for(let k=0;k<p.count;k++){positions.push(p.getX(k),p.getY(k),p.getZ(k));normals.push(n.getX(k),n.getY(k),n.getZ(k));colors.push(col.r,col.g,col.b);indices.push(bi,0,0,0);weights.push(1,0,0,0)}
  // geometry indices are expanded at append time for a single indexed draw
  const idx=geo.index; for(let k=0;k<(idx?idx.count:p.count);k++)tri.push(offset+(idx?idx.getX(k):k));geo.dispose()
 }
 const tri=[];
 function ell(n,c,x,y,z,rx,ry,rz,rot=0){const g=new T.SphereGeometry(1,16,12);g.scale(rx,ry,rz);if(rot)g.rotateZ(rot);g.translate(x,y,z);add(n,g,c)}
 // Smooth custom oval profile, with capped ends and independently shaped depth.
 function loft(n,c,rows){const g=new T.BufferGeometry(),p=[],ix=[],N=24;for(let j=0;j<rows.length;j++){let [y,rx,rz,zz=0]=rows[j];for(let k=0;k<N;k++){const a=k*2*Math.PI/N;p.push(rx*Math.cos(a),y,zz+rz*Math.sin(a))}}for(let j=0;j<rows.length-1;j++)for(let k=0;k<N;k++){const a=j*N+k,b=j*N+(k+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();add(n,g,c)}
 // fitted knit activewear with soft round seams and human proportions
 loft('body',shirt,[[-.055,.035,.035],[0,.126,.086],[.055,.143,.10],[.14,.117,.086],[.24,.126,.091],[.34,female?.145:.166,.105],[.405,.162,.09],[.45,.105,.067],[.463,.052,.045],[.465,.001,.001]]);
 ell('body',skin,0,.465,0,.049,.075,.046);
 // collar and garment hem
 loft('body',shirt,[[-.04,.125,.088],[-.015,.145,.103],[.01,.145,.103],[.024,.14,.10]]);
 loft('body',0xe8c5a5,[[.438,.067,.055],[.45,.065,.054],[.46,.057,.047]]);
 ell('pelvis',pants,0,-.035,0,.151,.117,.104);
 // head sculpt: jaw, cheekbones, nose, ears and small expression
 loft('head',skin,[[-.085,.008,.01,.025],[-.075,.044,.048,.015],[-.045,.067,.061,.008],[0,.078,.073],[.057,.079,.070],[.095,.055,.052],[.112,.001,.001]]);
 ell('head',skin,0,.004,.073,.018,.023,.023);ell('head',skin,0,-.006,.082,.021,.012,.014);
 for(const side of [-1,1]){
  ell('head',skin,side*.075,-.006,-.003,.016,.027,.014);
  ell('head',0x945f48,side*.082,-.006,.004,.005,.014,.006);
  ell('head',0xf3e7d4,side*.031,.023,.065,.020,.008,.008,side*.015);
  ell('head',0x594b39,side*.031,.023,.072,.008,.008,.004);
  ell('head',0x2c2927,side*.031,.023,.075,.004,.004,.002);
  ell('head',hair,side*.031,.041,.067,.023,.004,.004,side*.09);
 }
 ell('head',0x9a574a,0,-.039,.061,.025,.004,.004);ell('head',skin,0,-.05,.062,.025,.009,.005);
 // Combed sculptural hair cap, side locks and bun / short cropped hair
 ell('head',hair,0,.067,-.013,.081,.065,.076);
 ell('head',hair,0,.017,-.052,.074,.071,.032);
 for(let k=0;k<6;k++){let x=-.059+k*.023;ell('head',hair,x,.087,.015,.029,.026,.057,-.22)}
 if(female){ell('head',hair,0,.09,-.081,.046,.048,.051);for(const s of [-1,1])ell('head',hair,s*.068,.027,-.03,.017,.041,.038,s*.15)}else{for(const s of [-1,1])ell('head',hair,s*.072,.035,-.01,.013,.024,.044)}
 if(i===1||i===4){ell('head',hair,0,-.052,.04,.05,.024,.035);ell('head',skin,0,-.031,.066,.028,.012,.008);ell('head',0x9a574a,0,-.039,.070,.023,.003,.003)}
 for(const side of ['left','right']){
  const thigh=side+'Thigh',shin=side+'Shin',foot=side+'Foot',arm=side+'Arm',fore=side+'Fore',hand=side+'Hand';
  // limb meshes point along +Y from proximal joint; overlapping cuffs conceal seams
  loft(thigh,pants,[[-.075,.005,.005],[-.04,.072,.075],[.03,.082,.083],[.13,.076,.073],[.27,.058,.06],[.39,.049,.052],[.435,.035,.038],[.447,.001,.001]]);
  loft(shin,pants,[[-.046,.003,.003],[-.018,.046,.047],[.035,.051,.056],[.16,.055,.057],[.30,.036,.035],[.39,.029,.033],[.41,.001,.001]]);
  ell(foot,0xf1e6d1,0,.029,.037,.052,.043,.107);ell(foot,0xe0cdb1,0,.003,.045,.054,.013,.111);
  ell(foot,0xf9efe0,0,.062,.005,.038,.019,.053);for(let n=0;n<3;n++)ell(foot,0xc7b99f,0,.064+n*.001,.028+n*.011,.026,.003,.004);
  loft(arm,skin,[[-.05,.002,.002],[-.028,.051,.049],[.025,.052,.052],[.12,.044,.045],[.22,.035,.036],[.29,.033,.031],[.31,.001,.001]]);
  loft(arm,shirt,[[-.047,.001,.001],[-.027,.058,.057],[.035,.062,.060],[.09,.053,.051],[.115,.051,.05],[.117,.005,.005]]);
  loft(fore,skin,[[-.034,.001,.001],[-.016,.034,.035],[.04,.041,.039],[.12,.035,.032],[.23,.023,.023],[.27,.001,.001]]);
  ell(hand,skin,0,.028,0,.032,.055,.019);ell(hand,skin,-.029,.022,.008,.014,.029,.014,.18);
  for(let n=0;n<4;n++)ell(hand,skin,(n-1.5)*.014,.066-(n===3?.008:0),0,.009,.026,.010);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geo.setIndex(tri);
 const m=new T.SkinnedMesh(geo,mat);for(const b of bones)m.add(b);m.bind(new T.Skeleton(bones));m.frustumCulled=false;m.castShadow=true;
 const group=new T.Group();group.add(m);group.scale.setScalar(.61);group.userData={bones:Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,bones[v]])),mesh:m,index:i,dispose(){geo.dispose();mat.dispose();m.skeleton.dispose();resources.delete(group)}};resources.add(group);return group;
}
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
const lerpPose=(a,b,t)=>Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k],t)]));
function standing(){return {p:[0,.90,0],n:[0,1.35,0],lk:[-.12,.46,0],rk:[.12,.46,0],la:[-.13,.055,0],ra:[.13,.055,0],le:[-.24,1.05,0],re:[.24,1.05,0],lw:[-.25,.80,.02],rw:[.25,.80,.02]}}
const patch=(p,x)=>({...p,...x});
function poses(i){
 const s=standing();
 if(i===0){const a=patch(s,{n:[-.17,1.31,0],le:[-.29,1.04,.03],lw:[-.20,1.00,.04],re:[.14,1.55,0],rw:[-.08,1.73,0]});const b=patch(s,{n:[.17,1.31,0],re:[.29,1.04,.03],rw:[.20,1.00,.04],le:[-.14,1.55,0],lw:[.08,1.73,0]});return [s,a,s,b,s]}
 if(i===1){const a={p:[0,.22,-.13],n:[0,.67,-.13],lk:[-.34,.17,.1],rk:[.34,.17,.1],la:[.15,.06,.22],ra:[-.15,.06,.22],le:[-.28,.38,.01],re:[.28,.38,.01],lw:[-.32,.23,.13],rw:[.32,.23,.13]};return [a,patch(a,{n:[0,.685,-.14]}),a]}
 if(i===2){const a=patch(s,{p:[-.06,.82,0],n:[-.07,1.27,0],lk:[-.29,.43,.09],rk:[.28,.43,.03],la:[-.34,.055,0],ra:[.34,.055,0],le:[-.35,1.27,.12],lw:[-.47,1.42,.23],re:[.14,1.08,.24],rw:[-.09,1.06,.35]});const b=patch(a,{p:[.06,.82,0],n:[.07,1.27,0],le:[-.14,1.08,.24],lw:[.09,1.06,.35],re:[.35,1.27,.12],rw:[.47,1.42,.23]});return [a,b,a]}
 if(i===3){const a={p:[0,.50,-.22],n:[0,.49,.23],lk:[-.115,.075,-.22],rk:[.115,.075,-.22],la:[-.115,.065,-.60],ra:[.115,.065,-.60],le:[-.17,.22,.29],re:[.17,.22,.29],lw:[-.17,.055,.29],rw:[.17,.055,.29]};const b=patch(a,{lk:[-.115,.50,-.66],la:[-.115,.50,-.99],re:[.16,.49,.52],rw:[.16,.49,.77]});const c=patch(a,{rk:[.115,.50,-.66],ra:[.115,.50,-.99],le:[-.16,.49,.52],lw:[-.16,.49,.77]});return [a,b,a,c,a]}
 if(i===4){const a=patch(s,{le:[-.31,1.10,.08],lw:[-.04,1.19,.13],re:[.32,1.02,.08],rw:[.04,.99,.14]});return [a,patch(a,{n:[0,1.38,-.008],rw:[.04,1.00,.156],lw:[-.04,1.21,.145]}),a]}
 if(i===5){const a=patch(s,{le:[-.18,1.24,.30],re:[.18,1.24,.30],lw:[-.18,1.24,.55],rw:[.18,1.24,.55],la:[-.20,.055,0],ra:[.20,.055,0],lk:[-.2,.46,0],rk:[.2,.46,0]});const b=patch(a,{p:[0,.53,-.30],n:[0,.92,-.10],lk:[-.20,.45,.12],rk:[.20,.45,.12],le:[-.20,.95,.20],re:[.20,.95,.20],lw:[-.20,.99,.46],rw:[.20,.99,.46]});return [a,b,a]}
 const a=patch(s,{lk:[-.14,.47,.12],la:[-.14,.055,.29],rk:[.14,.45,-.12],ra:[.14,.055,-.29],le:[-.31,1.12,.11],lw:[-.50,1.21,.29],re:[.24,1.05,-.03],rw:[.24,.81,0]});return [a,patch(a,{le:[-.31,1.19,.19],lw:[-.49,1.38,.29],n:[-.018,1.34,.018]}),a]
}
const allPoses=entries.map((_,i)=>poses(i));
const periods=[8,7,9,10,10,5.4,4.5];
export function animate(group,label,t,engaged=false){
 if(!engaged&&Number.isFinite(group.userData.animationAt)&&t>=group.userData.animationAt&&t-group.userData.animationAt<1/30)return;group.userData.animationAt=t;
 const i=group.userData.index, B=group.userData.bones, pp=allPoses[i], f=((t/periods[i])%1+1)%1*(pp.length-1),k=Math.min(pp.length-2,Math.floor(f)),u=f-k,e=.5-.5*Math.cos(Math.PI*u),P=lerpPose(pp[k],pp[k+1],e);
 const v=key=>V(...P[key]);const p=v('p'),n=v('n'),q=new T.Quaternion().setFromUnitVectors(Y,n.clone().sub(p).normalize());
 const local=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(p);
 const set=(name,pos,rot,scale=V(1,1,1))=>{B[name].position.copy(pos);B[name].quaternion.copy(rot);B[name].scale.copy(scale)};
 const length=n.distanceTo(p);set('body',p,q,V(1,length/.45,i===4?1+.075*Math.sin(Math.PI*f/2)**2:1));set('pelvis',p,i===3?q:new T.Quaternion());
 const hq=i===3?new T.Quaternion().setFromAxisAngle(V(1,0,0),.55):q.clone();set('head',n.clone().add(V(0,.12,0).applyQuaternion(hq)),hq);
 const seg=(name,a,b,len)=>{const dir=b.clone().sub(a);set(name,a,new T.Quaternion().setFromUnitVectors(Y,dir.clone().normalize()),V(1,Math.max(.5,dir.length()/len),1))};
 for(const [side,s,k0] of [['left',-1,'l'],['right',1,'r']]){
  const hip=p.clone().add(V(s*.095,0,0)),shoulder=local(s*.16,.385*length/.45,0),knee=v(k0+'k'),ankle=v(k0+'a'),elbow=v(k0+'e'),wrist=v(k0+'w');
  seg(side+'Thigh',hip,knee,.42);seg(side+'Shin',knee,ankle,.40);seg(side+'Arm',shoulder,elbow,.29);seg(side+'Fore',elbow,wrist,.25);
  let fq=new T.Quaternion();if(i===3)fq.setFromAxisAngle(V(1,0,0),-Math.PI/2);else if(i===1)fq.setFromAxisAngle(Y,s*1.1);set(side+'Foot',ankle.clone().add(V(0,-.035,0)),fq);
  const dq=new T.Quaternion().setFromUnitVectors(Y,wrist.clone().sub(elbow).normalize());set(side+'Hand',wrist,dq);
 }
 if(i===3){group.rotation.y=-.83;group.position.set(0,.026,.035);group.scale.setScalar(.53)}else if(i===1){group.scale.setScalar(.86);group.position.y=.018}else {group.scale.setScalar(.71);group.position.y=.018};
 // slight rotation toward a natural three-quarter view, without spinning the AR anchor
 if(i!==3)group.rotation.y=-.12;
}
export async function makeAnimal(label){const i=Math.max(0,entries.findIndex(e=>e[0]===label));const g=build(i);animate(g,label,periods[i]*(i===1?0:.26));return g}
export function releaseAll(){for(const g of [...resources])g.userData.dispose();if(library){for(const p of library){p.geometry.dispose();p.material.dispose()}library=null}sideTex?.dispose();tex?.dispose();sideTex=tex=null}