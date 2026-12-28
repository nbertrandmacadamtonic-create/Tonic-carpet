
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(i,s=0)=>frac(Math.sin((i+1)*127.1+(s+1)*311.7)*43758.5453123);
const N=20000;
const LOTUS_COUNTS=[10,8,6],LOTUS_LENGTH=[.62,.49,.32],LOTUS_WIDTH=[.23,.185,.126],LOTUS_HEIGHT=[.23,.45,.65];
const C={gold:[1,.76,.40],cream:[1,.94,.79],cyan:[.25,.73,.96],aqua:[.16,.85,.77],rose:[1,.51,.28],earth:[.75,.65,.41],violet:[.68,.44,.91],pink:[.94,.53,.73],emerald:[.19,.95,.55],amber:[1,.55,.13]};
function sphere(i,s,c,a){const u=rand(i,s),v=rand(i,s+1),z=2*u-1,q=Math.sqrt(1-z*z),p=TAU*v;const r=.87+.13*Math.cbrt(rand(i,s+2));return[c[0]+a[0]*q*Math.cos(p)*r,c[1]+a[1]*q*Math.sin(p)*r,c[2]+a[2]*z*r]}
function segment(i,s,a,b,r1,r2){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],L=Math.hypot(ux,uy,uz)||1,dx=ux/L,dy=uy/L,dz=uz/L;let vx=-dy,vy=dx,vz=0,l=Math.hypot(vx,vy);if(l<.01){vx=1;vy=0;l=1}vx/=l;vy/=l;const wx=dy*vz-dz*vy,wy=dz*vx-dx*vz,wz=dx*vy-dy*vx;const u=rand(i,s),phi=TAU*rand(i,s+1),r=lerp(r1,r2,u)*(.86+.14*rand(i,s+2))*(.77+.28*Math.sin(Math.PI*u)**.7),c=Math.cos(phi)*r,d=Math.sin(phi)*r;return[a[0]+u*ux+vx*c+wx*d,a[1]+u*uy+vy*c+wy*d,a[2]+u*uz+vz*c+wz*d]}
function weighted(parts,i,s){let u=rand(i,s)*parts.reduce((n,p)=>n+p[0],0);for(const p of parts){u-=p[0];if(u<=0)return p[1](i,s+3)}return parts[parts.length-1][1](i,s+3)}

// Object surfaces from the separately validated TEST 7, generated once per object.
const premiumModels=(()=>{
let seed=47;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}const TAU=Math.PI*2;
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t), gold=[1,.72,.28], pale=[1,.94,.72], rose=[.94,.39,.45], amber=[.68,.37,.09], teal=[.15,.88,.84], cyan=[.61,.99,.99], ocean=[.065,.47,.72];
function point(out,x,y,z,col,size){out.push(x,y,z,...col.map(k=>Math.min(1,k*(.8+.28*rand()))),size*(.83+.35*rand()))}
function shade(col,lit){return col.map(x=>Math.max(0,Math.min(1,x*lit)))}
function lotus(){const out=[];seed=47;
const rings=[{n:10,l:1.23,h:.51,w:.40,off:0},{n:8,l:.94,h:.79,w:.38,off:.31},{n:6,l:.60,h:1.12,w:.28,off:.1}];
for(let r=0;r<rings.length;r++){let q=rings[r];for(let j=0;j<q.n;j++){let a=j*TAU/q.n+q.off;
function pet(t,v){let w=q.w*Math.pow(Math.sin(Math.PI*t),.77)*(1-.18*t);let rr=.06+q.l*(.06*t+.94*Math.pow(t,.91));let yy=-.66+q.h*(.50*t+.50*t*t)+.18*Math.sin(Math.PI*t)*v*v+.06*Math.sin(Math.PI*t);return [rr*Math.cos(a)-v*w*Math.sin(a),yy,rr*Math.sin(a)+v*w*Math.cos(a)]}
for(let k=0;k<960;k++){let t=rand(),v=2*rand()-1;let p=pet(t,v);let col=mix(amber,gold,Math.min(1,.35+t*.7));col=mix(col,pale,Math.pow(Math.abs(v),7)*.56+.12*rand());if(r===2)col=mix(col,rose,.17*(1-t));point(out,...p,shade(col,.78+.22*Math.sin(a+1.4)**2),1.25)}
for(let k=0;k<110;k++){let t=k/109;for(let v of [-1,1])point(out,...pet(t,v),mix(gold,pale,.62),1.25);if(k%2===0)point(out,...pet(t,0),mix(gold,pale,.25),.95)}
}}
for(let i=0;i<1400;i++){let a=rand()*TAU,r=.22*Math.sqrt(rand());point(out,r*Math.cos(a),-.56+.12*(1-r/.22)+rand()*.035,r*Math.sin(a),mix(gold,pale,rand()),1.5)}return out}
function wind(){const out=[];seed=71;
// Three separate silk-like helices, winding around an open central passage.
const ribbons=[{col:[.13,.77,.86],edge:[.75,1,1],w:.125,phase:0},
{col:[.36,.81,.72],edge:[.79,1,.91],w:.115,phase:TAU/3},
{col:[.84,.62,.27],edge:[1,.93,.70],w:.09,phase:2*TAU/3}];
for(const q of ribbons){
 function silk(t,v){
  let a=t*TAU*1.35+q.phase;
  let envelope=.76+.24*Math.sin(Math.PI*t);
  let r=.47*envelope;
  let width=q.w*Math.pow(Math.sin(Math.PI*t),.65);
  let twist=.35+.95*Math.sin(TAU*t+q.phase*.35);
  let radial=r+v*width*Math.cos(twist);
  let shift=v*width*Math.sin(twist);
  return [radial*Math.cos(a)-shift*.33*Math.sin(a),-1.08+2.16*t+shift*.82,radial*Math.sin(a)+shift*.33*Math.cos(a)];
 }
 for(let i=0;i<6800;i++){
  let t=rand(),v=2*rand()-1;
  let a=t*TAU*1.35+q.phase;
  let light=.72+.25*Math.cos(a-.8);
  let col=mix(q.col,q.edge,.12+.38*Math.abs(v)**5+.18*Math.sin(t*Math.PI));
  point(out,...silk(t,v),shade(col,light),1.25);
 }
 for(let k=0;k<440;k++){
  let t=k/439;
  for(let v of [-1,1]) point(out,...silk(t,v),q.edge,.95);
 }
}
return out}
function kettlebell(){const out=[];seed=83;
// Two identical beveled hexagonal plates connected by one machined grip.
const warm=[.86,.57,.20], highlight=[1,.94,.68], dark=[.42,.25,.10], steel=[.58,.72,.72];
const radius=.47, inner=.63, outer=1.13;
function hex(a){return 1}
function face(a){return Math.floor(((a+Math.PI/6)%TAU+TAU)%TAU/(Math.PI/3))}
function metal(a){let light=.25+.75*Math.max(0,Math.cos(a-1.05));return mix(dark,warm,light)}
for(const side of [-1,1]){
// Dense points on six side facets with chamfered inner and outer rims.
for(let i=0;i<9400;i++){
 let a=TAU*rand(),x=inner+(outer-inner)*rand();
 let bevel=Math.min(1,(x-inner)/.075,(outer-x)/.075);
 let r=radius*(.84+.16*Math.sqrt(Math.max(0,1-(1-bevel)*(1-bevel))))*hex(a);
 let col=mix(metal(a),highlight,(1-bevel)*.60+.08);
 point(out,side*x,r*Math.cos(a),r*Math.sin(a),col,1.35);
}
// Solid hexagonal end faces, with radial sampling and subtle recessed central medallion.
for(const end of [inner,outer])for(let i=0;i<4300;i++){
 let a=TAU*rand(),r=radius*.84*hex(a)*Math.sqrt(rand());
 let col=mix(warm,highlight,.34+.21*Math.cos(a-1));
 if(r<.103)col=mix(dark,highlight,.43);
 point(out,side*end,r*Math.cos(a),r*Math.sin(a),col,1.20);
}
// Continuous thin chamfer outlines and engraved circular bosses.
for(let k=0;k<750;k++){
 let a=k*TAU/750,r=radius*.84*hex(a);
 point(out,side*outer,r*Math.cos(a),r*Math.sin(a),highlight,1.15);
 point(out,side*(outer+.003),.107*Math.cos(a),.107*Math.sin(a),highlight,.9);
}
}
// Cylindrical steel grip, flared knurled collars, and fine diagonal knurl pattern.
for(let i=0;i<6200;i++){
 let x=(rand()*2-1)*inner,a=TAU*rand();
 let r=.103+.043*Math.pow(Math.abs(x)/inner,8);
 let knurl=Math.pow(.5+.5*Math.sin(x*105+a*16)*Math.sin(x*105-a*16),3);
 let col=mix(steel,highlight,.30+.30*Math.max(0,Math.cos(a-1))+.15*knurl);
 if(Math.abs(x)>.52)col=mix(warm,highlight,.4);
 point(out,x,r*Math.cos(a),r*Math.sin(a),col,1.15);
}
return out}
function backStones(){let out=[];seed=109;
const bone=[.92,.86,.72], ivory=[1,.98,.89], shadow=[.48,.41,.30], pearlBlue=[.68,.82,.86];
const surface=(a,h)=>mix(shadow,bone,.62+.29*Math.max(0,Math.sin(a+.6))+.09*Math.max(0,h));
function rim(a){let x=.55*Math.cos(a),z=.28+.38*Math.sin(a)+.095*Math.pow(Math.max(0,-Math.sin(a)),5);return [x,z]}
// Kidney-shaped lumbar body, slightly rounded cortical rim.
for(let i=0;i<11500;i++){
 let a=TAU*rand(),h=2*rand()-1,[x,z]=rim(a),round=1-.065*Math.pow(Math.abs(h),7);x*=round;z=.28+(z-.28)*round;
 let y=.225*h+.008*Math.cos(a*2);let col=surface(a,h);
 if(Math.abs(h)>.86)col=mix(col,ivory,.52);point(out,x,y,z,col,1.23);
}
// Upper and lower endplates with fine concentric bone texture.
for(let sign of [-1,1])for(let i=0;i<5000;i++){
 let a=TAU*rand(),r=Math.sqrt(rand()),[rx,rz]=rim(a),x=.935*rx*r,z=.28+(rz-.28)*.935*r;
 let y=sign*(.225-.026*(1-r*r))+.005*Math.cos(a*2)*r;
 let col=mix(bone,ivory,.30+.30*r+.08*Math.sin(48*r+3*a));if(r>.91)col=mix(col,ivory,.45);
 point(out,x,y,z,col,1.12);
}
// Elliptical tapered bony projections following a curved centre line in the horizontal plane.
function tube(path,radY,radH,n,tint=bone){
 for(let k=0;k<n;k++){
  let t=rand(),a=rand()*TAU,p=path(t),p0=path(Math.max(0,t-.004)),p1=path(Math.min(1,t+.004));
  let dx=p1[0]-p0[0],dz=p1[2]-p0[2],len=Math.hypot(dx,dz)||1;
  let nx=-dz/len,nz=dx/len,ry=radY(t),rh=radH(t);
  let col=mix(shadow,tint,.58+.38*Math.max(0,Math.sin(a+.5)));
  point(out,p[0]+nx*rh*Math.cos(a),p[1]+ry*Math.sin(a),p[2]+nz*rh*Math.cos(a),col,1.24);
 }
}
for(let side of [-1,1]){
 // Pedicles unite body with posterior arch, leaving a clear central vertebral foramen.
 tube(t=>[side*(.33+.055*Math.sin(Math.PI*t)),.005,-.015-.35*t],t=>.15-.025*t,t=>.105-.012*t,3000);
 // Laminae close the posterior arch in an anatomical V.
 tube(t=>[side*.385*(1-t),-.018+.026*Math.sin(Math.PI*t),-.35-.33*t],t=>.115+.018*Math.sin(Math.PI*t),t=>.095+.025*Math.sin(Math.PI*t),3000);
 // Long transverse processes, tapered with rounded tips.
 tube(t=>[side*(.34+.63*t),-.01-.045*t,-.28-.11*t+.035*Math.sin(Math.PI*t)],t=>.095*Math.pow(Math.max(.03,1-t*t),.55),t=>.105*Math.pow(Math.max(.02,1-t*t),.65),2800);
 // Superior and inferior articular processes, with polished subtle facet surfaces.
 for(let sign of [-1,1])for(let k=0;k<2000;k++){
  let a=TAU*rand(),h=2*rand()-1,rr=Math.sqrt(1-h*h);
  let x=side*(.32+.105*rr*Math.cos(a)),y=sign*.195+.155*h,z=-.435+.135*rr*Math.sin(a);
  let col=mix(bone,ivory,.23+.38*Math.max(0,sign*h));if(sign*h>.73)col=mix(col,pearlBlue,.25);
  point(out,x,y,z,col,1.1);
 }
}
// Strong, short, broad lumbar spinous process.
tube(t=>[0,-.035-.035*t,-.65-.36*t],t=>.115*(.96-.3*t)*Math.sqrt(Math.max(.02,1-t*t)),t=>.11*Math.sqrt(Math.max(.02,1-t*t)),3800);
return out}
function flexibleLeaf(){let out=[];seed=123;
const jade=[.07,.42,.28], green=[.18,.78,.42], lime=[.77,.97,.56], pearl=[.94,1,.76];
// Two botanical blades bend away from a shared stem, carrying a sculptural leaf-vein pattern.
for(let side of [-1,1]){
 function leaf(t,v){let arch=Math.sin(Math.PI*t),w=(side<0?.35:.41)*Math.pow(arch,.85);
 let x=side*(.04+.64*t+.15*t*t)+v*w*.91;
 let y=-.92+t*1.95-v*w*.38*side;
 let z=.10+(.23+.10*side)*Math.sin(t*Math.PI)+.23*v*v*arch+side*.12*t+v*.08*Math.sin(t*7);
 return [x,y,z]}
 for(let k=0;k<10500;k++){
  let t=rand(),v=2*rand()-1,col=mix(jade,green,.48+.4*t);
  col=mix(col,lime,.3*Math.abs(v)**5+.13*Math.cos(t*7+v*2));
  point(out,...leaf(t,v),col,1.22)
 }
 for(let k=0;k<520;k++){let t=k/519;for(let v of [-1,0,1])point(out,...leaf(t,v),v===0?lime:mix(green,lime,.72),1.02)}
 for(let j=1;j<=9;j++)for(let vSide of [-1,1])for(let k=0;k<125;k++){
  let u=k/124,t=j/11+.13*u,v=vSide*u*.91;
  let p=leaf(t,v);p[2]+=.011;point(out,...p,mix(lime,pearl,.42),.9);
 }
}
for(let k=0;k<1000;k++){let t=rand(),a=rand()*TAU,r=.025;point(out,r*Math.cos(a),-.99+t*.24,r*Math.sin(a),lime,1.1)}
return out}
function fourElements(){const out=[];seed=151;
const blue=[.06,.48,.97], aqua=[.47,.94,1], fire=[1,.26,.055], ember=[1,.79,.24], earth=[.075,.46,.27], jade2=[.46,.91,.59], air=[.45,.81,.94], cream=[.95,.99,1];
// Four independent forms share one composition. All are three-dimensional point surfaces.
for(let i=0;i<7900;i++){
 let t=rand(),a=rand()*TAU,r=.34*Math.pow(Math.sin(Math.PI*t),.68)*(1.43-.92*t);
 let x=-.60+r*Math.cos(a),y=.14+t*.95,z=.17+r*Math.sin(a);
 let col=mix(blue,aqua,.28+.37*Math.max(0,Math.sin(a+.7))+.22*t);
 point(out,x,y,z,col,1.3);
}
for(let j=0;j<3;j++)for(let i=0;i<3200;i++){
 let t=rand(),a=rand()*TAU,r=(j===0?.34:.145)*Math.pow(Math.sin(Math.PI*t),.72)*(1.22-.70*t);
 let x=.60+(j-1)*.07+(j===0?.12:-.12)*Math.sin(t*2.7)+r*Math.cos(a),y=.09+t*(j===0?1.00:.69),z=-.12+(j===0?0:.12*(j-1))+r*Math.sin(a);
 let col=mix(fire,ember,.25+.60*(1-t)+.1*Math.sin(a));
 point(out,x,y,z,col,1.3);
}
// A mineral crystal represents the earth, with deliberately distinct facets.
for(let j=0;j<3;j++){
 let cx=-.58+(j-1)*.20,cz=-.12+(j-1)*.10,base=-.97,high=j===1?.83:.55,r=j===1?.23:.15;
 for(let i=0;i<3100;i++){
  let t=rand(),a=TAU*rand(),segment=Math.PI/3,local=((a+Math.PI/6)%segment+segment)%segment-Math.PI/6;
  let rr=r*Math.cos(Math.PI/6)/Math.cos(local)*Math.min(1,(1-t)*5,t*12);
  let facet=Math.floor(((a+Math.PI/6)%TAU+TAU)%TAU/segment);
  let col=mix(earth,jade2,.34+.53*Math.max(0,Math.cos(facet*segment-.7)));
  if(t>.80)col=mix(col,[.83,1,.75],.32);
  point(out,cx+rr*Math.cos(a),base+high*t,cz+rr*Math.sin(a),col,1.25);
 }
}
// Air: a soft, open, volumetric cloud that visibly inhales and exhales.
for(let i=0;i<11000;i++){
 let h=2*rand()-1,a=TAU*rand(),ring=Math.sqrt(1-h*h);
 let layer=i<8200?.83+.17*rand():Math.cbrt(rand())*.84;
 let lobes=1+.09*Math.sin(3*a+1.6*h)+.065*Math.cos(4*a-3*h)+.045*Math.sin(h*8);
 let r=layer*lobes, x=.59+.335*r*ring*Math.cos(a),y=-.55+.28*r*h,z=.17+.30*r*ring*Math.sin(a);
 let cloud=mix([.32,.68,.85],[.91,1,1],.38+.32*Math.max(0,h)+.22*rand());
 point(out,x,y,z,cloud,i<8200?.98:.66);
}
return out}

return {relax:lotus,breath:wind,stretch:flexibleLeaf,strength:kettlebell,back:backStones,elements:fourElements};
})();
const premiumScale={relax:.51,breath:.55,stretch:.52,strength:.54,back:.65,elements:.53};
function premiumBuild(kind){
 const data=premiumModels[kind](),total=data.length/7,S=premiumScale[kind],pos=new Float32Array(N*3),col=new Float32Array(N*3),airFlags=new Uint8Array(N);
 // Deterministic shuffle: sample all the surfaces and details without favouring the first part of a sculpture.
 const ids=Uint32Array.from({length:total},(_,i)=>i);for(let i=total-1;i>0;i--){const j=Math.floor(rand(i,87)*(i+1)),v=ids[i];ids[i]=ids[j];ids[j]=v;}
 for(let i=0;i<N;i++){const idx=ids[i%total]*7,k=i*3,x=data[idx],y=data[idx+1],z=data[idx+2];pos[k]=x*S;pos[k+1]=-z*S;pos[k+2]=y*S;col[k]=data[idx+3];col[k+1]=data[idx+4];col[k+2]=data[idx+5];if(kind==='elements'&&x>0&&y<0)airFlags[i]=1;}
 return {pos,col,airFlags};
}
function getShape(kind,i){
 let p,c;
 const a=TAU*rand(i,1),u=rand(i,2),v=rand(i,3),w=rand(i,4);
 if(kind==='cloud'){
  const r=(.15+.37*Math.pow(Math.sin(Math.PI*(.18+.65*u)),.75))*(.36+.64*Math.sqrt(v));
  const theta=a+u*5.7;p=[Math.cos(theta)*r,Math.sin(theta)*r,(u-.5)*1.45];
  const palette=[C.gold,C.aqua,C.cyan,C.violet,C.cream,C.gold],f=(u*3.7+.44*Math.sin(theta)+w*.42+6)%6,idx=Math.floor(f),k=f-idx;
  c=palette[idx].map((x,j)=>lerp(x,palette[(idx+1)%6][j],k));
 }else if(kind==='relax'){
  const layer=i%3,count=LOTUS_COUNTS[layer],j=Math.floor(i/3)%count,phi=TAU*j/count+layer*.26,along=u,wide=2*v-1;
  if(i%13===0){const r=.13*Math.sqrt(u);p=[r*Math.cos(a),r*Math.sin(a),.12+.09*w];c=w>.6?C.cream:C.gold;}
  else{
   const petalLength=LOTUS_LENGTH[layer],petalWidth=LOTUS_WIDTH[layer],r=.025+petalLength*along;
   const tang=wide*petalWidth*Math.pow(Math.sin(Math.PI*along),.83);
   const vein=.009*Math.cos(wide*18+along*8)*Math.sin(Math.PI*along);
   const z=-.28+LOTUS_HEIGHT[layer]*Math.pow(along,1.42)+.085*Math.sin(Math.PI*along)*(1-wide*wide)+vein;
   p=[Math.cos(phi)*r-Math.sin(phi)*tang,Math.sin(phi)*r+Math.cos(phi)*tang,z+.007*(w-.5)];const base=[[.18,.79,.72],[.64,.42,.90],[.94,.53,.76]][layer];c=Math.abs(wide)>.96?C.gold:base.map((v,j)=>lerp(v,C.cream[j],.12+.14*along));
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
 }else if(kind==='pearl'){
  p=sphere(i,7,[0,0,0],[.44,.44,.49]);const stripe=.5+.5*Math.sin(9*p[2]+2.5*Math.atan2(p[1],p[0]));c=C.aqua.map((x,j)=>lerp(x,C.gold[j],Math.pow(stripe,2.1)));if(w>.93)c=C.cream;
 }else if(kind==='companion'){
  const side=i%2?1:-1,theta=TAU*u,tube=TAU*v,R=.33+.075*Math.cos(theta*2),r=.085+.025*Math.sin(theta*2+side),z=.28*Math.sin(theta)*side;
  p=[(R+r*Math.cos(tube))*Math.cos(theta), (R+r*Math.cos(tube))*Math.sin(theta),z+r*Math.sin(tube)];c=side===1?C.gold:C.aqua;if(w>.92)c=C.cream;
 }else if(kind==='seed'){
  const phi=a,z=2*u-1,r=.39*Math.sqrt(Math.max(0,1-z*z))*(1-.26*z);p=[r*Math.cos(phi),r*Math.sin(phi),z*.63];const band=.5+.5*Math.sin(5.5*z+2.2*phi);c=C.violet.map((x,j)=>lerp(x,C.gold[j],band*.75));if(w>.9)c=C.cream;
 }else if(kind==='orbit'){
  if(i%4===0){p=sphere(i,9,[0,0,0],[.23,.23,.25]);c=w>.7?C.cream:C.gold;}
  else{const j=i%6,theta=TAU*j/6,center=[.45*Math.cos(theta),.45*Math.sin(theta),.16*Math.sin(theta*2)];p=sphere(i,9,center,[.125,.125,.125]);c=[C.violet,C.cyan,C.emerald,C.gold,C.rose,C.aqua][j];}
 }else if(kind==='brand'){
  if(i%17===0){p=sphere(i,10,[0,0,0],[.069,.069,.069]);c=w>.5?C.cream:C.aqua;}
  else{const side=i%2,phi=-.761-(TAU-1.522)*u,r=29/58,th=TAU*v,thick=.026+.014*w,x=(45+side*28-55)/58+r*Math.cos(phi),z=-r*Math.sin(phi);p=[-(x+thick*Math.cos(th)*Math.cos(phi)),thick*Math.sin(th),z-thick*Math.cos(th)*Math.sin(phi)];c=w>.77?C.cream:C.gold;}
 }else{
  p=sphere(i,9,[0,0,0],[.30,.30,.34]);c=w>.74?C.cream:C.aqua;
 }
 return [p,c];
}
function build(kind){if(premiumModels[kind])return premiumBuild(kind);const pos=new Float32Array(N*3),col=new Float32Array(N*3);const accent={cloud:C.gold,relax:C.gold,breath:C.cyan,stretch:C.gold,strength:C.rose,back:C.violet,elements:C.cream,idle:C.gold}[kind]||C.gold;for(let i=0;i<N;i++){const [p,c]=getShape(kind,i),b=.58+.42*rand(i,19),tone=rand(i,21),mix=tone>.94?.70:tone>.78?.35:.07,ac=tone>.98?C.cream:accent;for(let j=0;j<3;j++){pos[i*3+j]=p[j];col[i*3+j]=lerp(c[j],ac[j],mix)*b}}return{pos,col}}
// Genuine 3D contour curves built from the same analytic surfaces as the point sculptures.
function contourDefinitions(){
 const bank={relax:[],breath:[],stretch:[],strength:[],back:[],elements:[]};
 const sample=(fn,n=40)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const tint={champagne:[1,.88,.61],ivory:[1,.96,.80],mint:[.74,.99,.83],ice:[.70,.96,1],rose:[1,.76,.55],blue:[.54,.87,1],air:[.86,.97,1]};
 const map=(k,p)=>{const s=premiumScale[k];return[p[0]*s,-p[2]*s,p[1]*s]};
 const add=(k,p,col,air=false)=>bank[k].push({points:p.map(x=>map(k,x)),tint:col,air});
 const dynamic=(k,fn,col,air=false)=>bank[k].push({curve:view=>fn(view).map(x=>map(k,x)),tint:col,air});
 const loop=(fn,n=56)=>sample(t=>fn(t*TAU),n);
 // Lotus: fine strands around each real curved petal; not a flat floral icon.
 const rings=[{n:10,l:1.23,h:.51,w:.40,off:0},{n:8,l:.94,h:.79,w:.38,off:.31},{n:6,l:.60,h:1.12,w:.28,off:.1}];
 for(const q of rings)for(let j=0;j<q.n;j++){
  const a=j*TAU/q.n+q.off;
  function pet(t,v){let w=q.w*Math.pow(Math.sin(Math.PI*t),.77)*(1-.18*t),rr=.06+q.l*(.06*t+.94*Math.pow(t,.91)),yy=-.66+q.h*(.50*t+.50*t*t)+.18*Math.sin(Math.PI*t)*v*v+.06*Math.sin(Math.PI*t);return [rr*Math.cos(a)-v*w*Math.sin(a),yy,rr*Math.sin(a)+v*w*Math.cos(a)]}
  add('relax',[...sample(t=>pet(t,-1),26),...sample(t=>pet(1-t,1),26).slice(1)],tint.champagne);
 }
 // Breath: only the two actual edges of each of the three vertical silk ribbons.
 const ribbons=[{w:.125,phase:0,col:tint.ice},{w:.115,phase:TAU/3,col:tint.mint},{w:.09,phase:2*TAU/3,col:tint.champagne}];
 for(const q of ribbons)for(const v of [-1,1])add('breath',sample(t=>{
  const a=t*TAU*1.35+q.phase,envelope=.76+.24*Math.sin(Math.PI*t),r=.47*envelope,width=q.w*Math.pow(Math.sin(Math.PI*t),.65),twist=.35+.95*Math.sin(TAU*t+q.phase*.35),radial=r+v*width*Math.cos(twist),shift=v*width*Math.sin(twist);
  return [radial*Math.cos(a)-shift*.33*Math.sin(a),-1.08+2.16*t+shift*.82,radial*Math.sin(a)+shift*.33*Math.cos(a)]
 },65),q.col);
 // Flexibility: the two actual botanical blades.
 for(const side of [-1,1]){
  function leaf(t,v){const arch=Math.sin(Math.PI*t),w=(side<0?.35:.41)*Math.pow(arch,.85);return [side*(.04+.64*t+.15*t*t)+v*w*.91,-.92+t*1.95-v*w*.38*side,.10+(.23+.10*side)*Math.sin(t*Math.PI)+.23*v*v*arch+side*.12*t+v*.08*Math.sin(t*7)]}
  add('stretch',[...sample(t=>leaf(t,-1),50),...sample(t=>leaf(1-t,1),50).slice(1)],tint.mint)
 }
 // Strength: precisely follow the machined round end plates, plus the narrow grip collars.
 for(const side of [-1,1]){
  for(const x of [.63,1.13])add('strength',loop(a=>[side*x,.47*.84*Math.cos(a),.47*.84*Math.sin(a)]),tint.champagne);
  add('strength',loop(a=>[side*1.131,.107*Math.cos(a),.107*Math.sin(a)],40),tint.ivory);
  add('strength',loop(a=>[side*.54,(.103+.043*Math.pow(.54/.63,8))*Math.cos(a),(.103+.043*Math.pow(.54/.63,8))*Math.sin(a)],40),tint.ivory)
 }
 // Back: anatomical cortical endplate rims, pedicles, laminae and processes.
 const rim=a=>[.55*Math.cos(a),.28+.38*Math.sin(a)+.095*Math.pow(Math.max(0,-Math.sin(a)),5)];
 for(const sign of [-1,1])add('back',loop(a=>{let [x,z]=rim(a);return [.935*x,sign*(.225)+.005*Math.cos(a*2),.28+(z-.28)*.935]}),tint.ivory);
 function boneEdges(path,radH){
  for(const v of [-1,1])add('back',sample(t=>{const p=path(t),p0=path(Math.max(0,t-.004)),p1=path(Math.min(1,t+.004)),dx=p1[0]-p0[0],dz=p1[2]-p0[2],len=Math.hypot(dx,dz)||1,r=radH(t);return[p[0]-v*dz/len*r,p[1],p[2]+v*dx/len*r]},28),tint.ivory)
 }
 for(const side of [-1,1]){
  boneEdges(t=>[side*(.33+.055*Math.sin(Math.PI*t)),.005,-.015-.35*t],t=>.105-.012*t);
  boneEdges(t=>[side*.385*(1-t),-.018+.026*Math.sin(Math.PI*t),-.35-.33*t],t=>.095+.025*Math.sin(Math.PI*t));
  boneEdges(t=>[side*(.34+.63*t),-.01-.045*t,-.28-.11*t+.035*Math.sin(Math.PI*t)],t=>.105*Math.pow(Math.max(.02,1-t*t),.65))
 }
 boneEdges(t=>[0,-.035-.035*t,-.65-.36*t],t=>.11*Math.sqrt(Math.max(.02,1-t*t)));
 // Elements: view-facing natural silhouettes of water and flames, crystal facets, soft air shell.
 const az=view=>Math.atan2(-view[1],view[0])+Math.PI/2;
 for(const side of [0,Math.PI])dynamic('elements',view=>sample(t=>{const a=az(view)+side,r=.34*Math.pow(Math.sin(Math.PI*t),.68)*(1.43-.92*t);return[-.60+r*Math.cos(a),.14+t*.95,.17+r*Math.sin(a)]},50),tint.blue);
 for(let j=0;j<3;j++)for(const side of [0,Math.PI])dynamic('elements',view=>sample(t=>{const a=az(view)+side,r=(j===0?.34:.145)*Math.pow(Math.sin(Math.PI*t),.72)*(1.22-.70*t);return[.60+(j-1)*.07+(j===0?.12:-.12)*Math.sin(t*2.7)+r*Math.cos(a),.09+t*(j===0?1.00:.69),-.12+(j===0?0:.12*(j-1))+r*Math.sin(a)]},38),tint.rose);
 for(let j=0;j<3;j++){
  const cx=-.58+(j-1)*.20,cz=-.12+(j-1)*.10,base=-.97,high=j===1?.83:.55,r=j===1?.23:.15;
  for(let k=0;k<6;k+=2){const a=(k+.5)*Math.PI/3;add('elements',sample(t=>{const rr=r*Math.min(1,(1-t)*5,t*12);return[cx+rr*Math.cos(a),base+high*t,cz+rr*Math.sin(a)]},32),tint.mint)}
  add('elements',Array.from({length:7},(_,k)=>{const a=(k+.5)*Math.PI/3;return[cx+r*Math.cos(a),base+high*.80,cz+r*Math.sin(a)]}),tint.mint)
 }
 dynamic('elements',view=>{
  const rx=.335,ry=.28,rz=.30;let n=[view[0]/rx,view[2]/ry,-view[1]/rz],l=Math.hypot(...n)||1;n=n.map(v=>v/l);
  let u=[-n[2],0,n[0]],vlen=Math.hypot(...u);if(vlen<.001){u=[1,0,0];vlen=1}u=u.map(v=>v/vlen);const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
  return loop(a=>{const d=u.map((x,i)=>x*Math.cos(a)+v[i]*Math.sin(a)),h=d[1],phi=Math.atan2(d[2],d[0]),r=.96*(1+.09*Math.sin(3*phi+1.6*h)+.065*Math.cos(4*phi-3*h)+.045*Math.sin(h*8));return[.59+rx*d[0]*r,-.55+ry*h*r,.17+rz*d[2]*r]},60)
 },tint.air,true);
 return bank;
}
function ellipseEdge(desc,view){
 const [rx,ry,rz]=desc.r,[cx,cy,cz]=desc.center;let x=view[0]/rx,y=view[1]/ry,z=view[2]/rz,l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let ux=-y,uy=x,uz=0,k=Math.hypot(ux,uy);if(k<.01){ux=1;uy=0;k=1}ux/=k;uy/=k;const vx=y*uz-z*uy,vy=z*ux-x*uz,vz=x*uy-y*ux;
 return Array.from({length:73},(_,i)=>{const t=i/72*TAU,c=Math.cos(t),s=Math.sin(t);return[cx+rx*(ux*c+vx*s),cy+ry*(uy*c+vy*s),Math.max(desc.clip??-Infinity,cz+rz*(uz*c+vz*s))]});
}
// Prepare immutable particle coordinates between frames, once per page; no WebGL work here.
let preparedBank=null,preparingBank=null;
export function prepareCoach(){
 if(preparedBank)return Promise.resolve(preparedBank);
 if(preparingBank)return preparingBank;
 preparingBank=(async()=>{const bank={};
  for(const kind of ['cloud','pearl','companion','relax','breath','stretch','strength','back','elements','seed','orbit','brand','idle']){
   await new Promise(resolve=>setTimeout(resolve,0));bank[kind]=build(kind);
  }
  preparedBank=bank;return bank;
 })().catch(err=>{preparingBank=null;throw err});
 return preparingBank;
}
export async function createCoach(THREE,anchor,camera,zoneSource=()=>({})){
 const root=new THREE.Group(),face=new THREE.Group(),world=new THREE.Group();root.add(face,world);root.position.set(0,0,.016);anchor.add(root);
 const dotCanvas=document.createElement('canvas');dotCanvas.width=dotCanvas.height=32;const dc=dotCanvas.getContext('2d'),g=dc.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.30,'rgba(255,255,255,.98)');g.addColorStop(.60,'rgba(255,255,255,.26)');g.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=g;dc.fillRect(0,0,32,32);const dotTex=new THREE.CanvasTexture(dotCanvas);
 const bank=await prepareCoach();
 const seed=Float32Array.from({length:N},(_,i)=>rand(i,11));
 const pos=new Float32Array(N*3),colors=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
 const material=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:THREE.NormalBlending,alphaTest:.12,size:.0098,sizeAttenuation:true,toneMapped:false});
 const cloud=new THREE.Points(geo,material);cloud.frustumCulled=false;cloud.renderOrder=10;world.add(cloud);
 const contourBank=contourDefinitions(),linePos=new Float32Array(18000*3),lineCol=new Float32Array(18000*3),lineIndex=new Uint16Array(90000),lineGeo=new THREE.BufferGeometry();
 for(let i=0;i<18000;i++){const c=(i%4===0||i%4===3)?[.70,.41,.13]:[1,.85,.45];lineCol.set(c,i*3);}
 lineGeo.setAttribute('position',new THREE.BufferAttribute(linePos,3).setUsage(THREE.DynamicDrawUsage));lineGeo.setAttribute('color',new THREE.BufferAttribute(lineCol,3).setUsage(THREE.DynamicDrawUsage));lineGeo.setIndex(new THREE.BufferAttribute(lineIndex,1).setUsage(THREE.DynamicDrawUsage));lineGeo.setDrawRange(0,0);
 // A real polygonal ribbon, not a WebGL one-pixel line. Its flat face follows the viewing direction.
 const lineMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.NormalBlending,toneMapped:false});
 const goldThread=new THREE.Mesh(lineGeo,lineMat);goldThread.frustumCulled=false;goldThread.renderOrder=20;world.add(goldThread);goldThread.visible=false;const eyeLocal=new THREE.Vector3();
 // Jewel accents: a sparse complementary layer on the existing sculpture, not a second cloud.
 const accentN=800,accentPos=new Float32Array(accentN*3),accentCol=new Float32Array(accentN*3),accentIDs=Uint16Array.from({length:accentN},(_,i)=>Math.min(N-1,Math.floor((i+.18+.64*rand(i,62))*N/accentN)));
 const accentGeo=new THREE.BufferGeometry();accentGeo.setAttribute('position',new THREE.BufferAttribute(accentPos,3));accentGeo.setAttribute('color',new THREE.BufferAttribute(accentCol,3));
 const accentMat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.20,blending:THREE.NormalBlending,size:.0113,sizeAttenuation:true,toneMapped:false});
 const jewels=new THREE.Points(accentGeo,accentMat);jewels.frustumCulled=false;jewels.renderOrder=12;world.add(jewels);
 const jewelPalettes={
  cloud:[[.12,.84,.83],[.67,.37,.98],[1,.65,.16],[1,.91,.74]],
  relax:[[.20,.85,.77],[1,.69,.22],[.91,.37,.81]],
  breath:[[.69,.32,.96],[1,.68,.19],[.11,.88,.68]],
  stretch:[[.67,.32,.93],[1,.73,.19],[.13,.77,.94]],
  strength:[[.10,.75,.93],[.26,.91,.63],[.76,.36,.91]],
  back:[[1,.65,.18],[.16,.85,.77],[.76,.39,.94]],
  elements:[[.96,.29,.26],[.12,.73,1],[.21,.87,.49],[1,.70,.16],[.73,.34,.96]],
  idle:[[1,.68,.18],[.55,.34,.91],[.10,.80,.81]]
 };
 const jewelChoice=Float32Array.from({length:accentN},(_,i)=>rand(i,63)),jewelPhase=Float32Array.from({length:accentN},(_,i)=>TAU*rand(i,64));
 const rings=Array.from({length:3},(_,i)=>{const mat=new THREE.MeshBasicMaterial({color:i===1?0x87ddff:0xffd18a,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});const obj=new THREE.Mesh(new THREE.RingGeometry(.975,1,80),mat);obj.position.z=.006+i*.003;root.add(obj);return {obj,mat}});
 // A separate surface birth effect: dense points visibly kindle on the calibrated mat zone before rising.
 const emergenceN=1600,ep=new Float32Array(emergenceN*3),ec=new Float32Array(emergenceN*3),es=Float32Array.from({length:emergenceN},(_,i)=>rand(i,53)),er=Float32Array.from({length:emergenceN},(_,i)=>Math.sqrt(rand(i,54))),ea=Float32Array.from({length:emergenceN},(_,i)=>TAU*rand(i,55));
 const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(ep,3));eg.setAttribute('color',new THREE.BufferAttribute(ec,3));
 const em=new THREE.PointsMaterial({map:dotTex,color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,alphaTest:.16,blending:THREE.NormalBlending,size:.0117,sizeAttenuation:true,toneMapped:false});
 const emergence=new THREE.Points(eg,em);emergence.frustumCulled=false;emergence.renderOrder=11;root.add(emergence);emergence.visible=false;
 const discMat=new THREE.MeshBasicMaterial({color:0xffdd9b,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false});
 const disc=new THREE.Mesh(new THREE.RingGeometry(.145,.155,100),discMat);disc.position.z=.008;root.add(disc);disc.visible=false;
 // V433: very fine surface light, clipped to the mat; no opaque background.
 const surfaceVertex='varying vec2 vUV; void main(){vUV=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
 const waveUniforms={uTime:{value:0},uRatio:{value:2.8}};
 const waveMat=new THREE.ShaderMaterial({uniforms:waveUniforms,vertexShader:surfaceVertex,fragmentShader:`
 varying vec2 vUV; uniform float uTime; uniform float uRatio;
 void main(){
  vec2 p=vec2((vUV.x-.5)*.98,(vUV.y-.5)*uRatio*.98);
  float progress=clamp(uTime/1.8,0.,1.); float front=progress*(uRatio*.49+.09);
  float d=abs(p.y)-front; float arc=0.024*cos(p.x*6.283);
  float filament=exp(-pow(abs((d+arc)/.018),2.)); float glow=exp(-pow(abs((d+arc+.035)/.073),2.));
  float edge=smoothstep(.0,.08,vUV.x)*smoothstep(0.,.08,1.-vUV.x)*smoothstep(0.,.035,vUV.y)*smoothstep(0.,.035,1.-vUV.y);
  float fade=smoothstep(0.,.12,uTime)*(1.-smoothstep(1.47,1.86,uTime));
  vec3 tint=mix(vec3(.32,.92,.89),vec3(1.,.85,.56),.62+.38*cos(p.x*6.283));
  gl_FragColor=vec4(tint,edge*fade*(.53*filament+.16*glow));
 }`,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
 const sweep=new THREE.Mesh(new THREE.PlaneGeometry(.98,1),waveMat);sweep.position.z=.002;sweep.renderOrder=2;root.add(sweep);sweep.visible=false;
 const zoneUniforms={uAge:{value:0},uStrength:{value:0},uTint:{value:new THREE.Color(0xffffff)}};
 const zoneMat=new THREE.ShaderMaterial({uniforms:zoneUniforms,vertexShader:surfaceVertex,fragmentShader:`
 varying vec2 vUV;uniform float uAge;uniform float uStrength;uniform vec3 uTint;
 void main(){
  float r=length(vUV-.5)*2.;float a=atan(vUV.y-.5,vUV.x-.5);
  float edge=1.-smoothstep(.88,.99,r);
  float halo=exp(-pow(abs((r-.55)/.18),2.))*.19+exp(-pow(r/.58,2.))*.15;
  float fine=exp(-pow(abs((r-.56)/.025),2.))*.42;
  float sweep=exp(-pow(abs((r-(.18+.65*clamp(uAge/.85,0.,1.)))/.038),2.))*.39*(1.-smoothstep(.65,1.15,uAge));
  float shimmer=.83+.17*cos(a*3.-uAge*2.6);
  gl_FragColor=vec4(mix(uTint,vec3(1.,.89,.65),.23),edge*uStrength*(halo+fine*shimmer+sweep));
 }`,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
 const zoneLight=new THREE.Mesh(new THREE.PlaneGeometry(.55,.55),zoneMat);zoneLight.position.z=.004;zoneLight.renderOrder=3;root.add(zoneLight);zoneLight.visible=false;
 function targets(){return[];}
 const facing=new THREE.Vector3(0,1,0),right=new THREE.Vector3(),up=new THREE.Vector3(0,0,1),wp=new THREE.Vector3(),basis=new THREE.Matrix4();
 const labels=['Relaxation','Respiration','Étirements','Renforcement','Dos','Éléments'],shapes=['relax','breath','stretch','strength','back','elements'],beats=[11.70,14.80,19.27,22.18,25.41,29.06,33.05],ends=[14.24,18.45,21.52,24.80,28.38,32.06],centerZ=.89;
 const phraseTimes=[2.5,5.38,11.70,14.80,19.27,22.18,25.41,29.06,33.05,36.49,41.69],phraseShapes=['pearl','companion','relax','breath','stretch','strength','back','elements','seed','orbit','brand'];
 let disposed=false,base=null,last=-1,previousGT=-1,lastCurrent=-2,voice=0,voicePhase=0,lastVoiceT=0,voiceKick=0,previousVoiceLevel=0,fit=1;
 function update(t,gt=t,voiceLevel=0,matRatio=2.8){
  if(disposed)return;const dt=clamp(t-lastVoiceT,0,.12);lastVoiceT=t;const level=clamp(voiceLevel),spoken=level<.04?0:Math.pow((level-.04)/.96,.68);voiceKick=Math.max(voiceKick*Math.exp(-dt*13),Math.max(0,spoken-previousVoiceLevel)*.85);previousVoiceLevel=spoken;voice+=(spoken-voice)*(1-Math.exp(-dt*(spoken>voice?32:15)));voicePhase+=dt*(.25+voice*2.5+voiceKick*.95);root.visible=true;anchor.updateMatrixWorld(true);camera.getWorldPosition(wp);anchor.worldToLocal(wp);const len=Math.hypot(wp.x,wp.y);
  if(len>.035){facing.set(wp.x/len,wp.y/len,0);if(base===null)base=Math.atan2(facing.y,facing.x)-Math.PI/2}
  right.crossVectors(up,facing).normalize();basis.makeBasis(right,up,facing);face.quaternion.setFromRotationMatrix(basis);
  root.scale.setScalar(1);
  // One three-dimensional point sculpture. It breathes, slowly rotates, and changes shape.
  const current=beats.findIndex((b,i)=>i<6&&gt>=b&&gt<beats[i+1]);
  const final=gt>=beats[6];let phrase=-1;for(let i=0;i<phraseTimes.length;i++)if(gt>=phraseTimes[i])phrase=i;
  const fromKind=phrase>0?phraseShapes[phrase-1]:'cloud',toKind=phrase>=0?phraseShapes[phrase]:'cloud',zoneMap=zoneSource()||{},zone=current>=0?(zoneMap[labels[current]]||[0,0]):[0,0],previousZone=current>0?(zoneMap[labels[current-1]]||[0,0]):final&&gt<33.60?(zoneMap['Éléments']||[0,0]):[0,0];
  const zx=Number.isFinite(zone[0])?zone[0]:0,zy=Number.isFinite(zone[1])?zone[1]:0,px=Number.isFinite(previousZone[0])?previousZone[0]:0,py=Number.isFinite(previousZone[1])?previousZone[1]:0,travel=current>=0?ease(beats[current],beats[current]+.28,gt):final?ease(33.05,33.60,gt):1;
  world.position.set(lerp(px,zx,travel)/fit,lerp(py,zy,travel)/fit,0);let from=bank[fromKind],to=bank[toKind],mix=phrase<0?0:ease(phraseTimes[phrase],phraseTimes[phrase]+1.08,gt),condense=0,energy=1,expand=1;
  if(current>=0){const b=beats[current],e=ends[current],arrival=beats[current+1]-.06;mix=ease(b+.18,b+1.06,gt);condense=ease(e,arrival,gt);expand=lerp(.12,1,ease(b+.18,b+.95,gt));energy=(1-.78*condense)*lerp(.25,1,expand);}
  else if(final){expand=lerp(.27,1,ease(33.05,33.05+.85,gt));energy=.83*lerp(.30,1,expand);}
  const brandSettle=toKind==='brand'?ease(41.69,44.06,gt):0;
  const roll=(base??0)+(1-brandSettle)*(.18*Math.sin(t*.85)+.12*Math.sin(t*.29)+(current<0?.18*Math.sin(voicePhase):0));world.rotation.z=roll;
  const surfaceTime=Math.min(gt,t<2.5?t+0.12:gt);waveUniforms.uTime.value=surfaceTime;waveUniforms.uRatio.value=matRatio;sweep.scale.y=matRatio*.98;sweep.visible=surfaceTime<1.86&&gt<2.5;
  zoneLight.visible=current>=0;if(current>=0){const age=gt-beats[current],theme=[C.violet,C.cyan,C.emerald,C.gold,C.cyan,C.aqua][current];zoneLight.position.set(zx,zy,.004);zoneUniforms.uAge.value=age;zoneUniforms.uTint.value.setRGB(...theme);zoneUniforms.uStrength.value=ease(0,.12,age)*(.86+.14*voice)*(1-.70*condense);}
  if(t-last>.033||last<0||Math.abs(gt-previousGT)>.5||lastCurrent!==current){last=t;previousGT=gt;lastCurrent=current;const rise=current>=0?ease(beats[current]+.17,beats[current]+1.02,gt):final?ease(beats[6],beats[6]+.85,gt):ease(0,2.4,t),breath=1+.14*Math.sin(t*1.7),scale=current>=0?.82:1,localCenter=current>=0?.73*(1-.68*condense):centerZ;
   for(let i=0;i<N;i++){const k=i*3,swirl=fromKind==='cloud'?(1-mix)*(.35*t+.5*seed[i]):Math.sin(Math.PI*mix)*(.37+.17*seed[i]),cs=Math.cos(swirl),sn=Math.sin(swirl),dx=lerp(from.pos[k]*cs-from.pos[k+1]*sn,to.pos[k],mix),dy=lerp(from.pos[k]*sn+from.pos[k+1]*cs,to.pos[k+1],mix),dz=lerp(from.pos[k+2],to.pos[k+2],mix);
    let x=dx,y=dy,z=dz;
    if(current===1){const a=t*.66*mix,cs=Math.cos(a),sn=Math.sin(a),xx=x*cs-y*sn;y=x*sn+y*cs;x=xx;}
    if(current===4){const a=t*.46*mix+.37*mix,tilt=.40*mix,ct=Math.cos(tilt),st=Math.sin(tilt),yy=y*ct-z*st;z=y*st+z*ct;y=yy;const cs=Math.cos(a),sn=Math.sin(a),xx=x*cs-y*sn;y=x*sn+y*cs;x=xx;}
    if(current===5&&to.airFlags?.[i]){const cx=.59*premiumScale.elements,cy=-.17*premiumScale.elements,cz=-.55*premiumScale.elements,breathAir=1+mix*(-.22+.44*(.5-.5*Math.cos(t*1.04)));x=cx+(x-cx)*breathAir;y=cy+(y-cy)*breathAir;z=cz+(z-cz)*breathAir;}
    const orb=current<0,react=orb?clamp(voice*.99+voiceKick*.31)*(toKind==='brand'?.45*(1-brandSettle):1):(1-mix)*voice+voice*.11*mix;
    if(orb){const wave=react*.22*Math.sin(voicePhase*5.2-z*8.5),lobes=react*.09*Math.cos(voicePhase*4.1+z*5.7);x*=1+react*.39+wave+lobes;y*=1+react*.39+wave-lobes;z=z*(1+react*.18)+react*.15*Math.sin(voicePhase*4.4+z*6.4)+voiceKick*.07;}
    else{const wave=react*.13*Math.sin(voicePhase*4.8-z*8);x*=1+react*.22+wave;y*=1+react*.22+wave;z+=react*.10*Math.sin(voicePhase*3.6+z*6);}
    if(current===2)y+=.085*Math.sin(t*1.9+z*4.2)*mix*(.35+Math.abs(x));
    const puls=current===1?breath:1+(1-brandSettle)*.018*Math.sin(t*3+i*.012),rnd=(1-brandSettle)*(current===1?.003:.005)*Math.sin(t*2.2+i*.33),shrink=expand*(1-.77*condense);
    const curl=current===1?.045*Math.sin(t*1.55+z*4.2)*mix:0,cc=Math.cos(curl),ss=Math.sin(curl);pos[k]=((x*cc-y*ss)*puls+rnd)*shrink*rise*scale;pos[k+1]=((x*ss+y*cc)*puls+rnd*.5)*shrink*rise*scale;pos[k+2]=Math.max(.025,.025+(localCenter+z*puls*shrink*scale)*rise);
    for(let j=0;j<3;j++)colors[k+j]=lerp(from.col[k+j],to.col[k+j],mix)*(.82+.18*lerp(Math.sin(t*2+i*.67)**2,.66,brandSettle))*(1+react*(orb?.32:.22));
    // Only the speaking entity: richer pigment, with more saturation on voiced syllables. Leave all activity objects and the final double C unchanged.
    if(orb&&toKind!=='brand'){const high=Math.max(colors[k],colors[k+1],colors[k+2]),peak=Math.min(1,high*(1.07+.10*react)),sat=1.46+.40*react;for(let j=0;j<3;j++)colors[k+j]=clamp(peak-(high-colors[k+j])*sat);}
   }
   geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;material.size=current>=0?.0088:.0098;accentMat.size=current>=0?.0092:.0113;material.opacity=ease(0,.85,t)*energy*(.89+.11*voice)*(current>=0?ease(beats[current]+.16,beats[current]+.44,gt):1);
   const palette=jewelPalettes[toKind]||jewelPalettes.cloud;for(let i=0;i<accentN;i++){const k=i*3,src=accentIDs[i]*3,choice=jewelChoice[i],c=palette[Math.min(palette.length-1,Math.floor(choice*palette.length))],tw=.78+.22*lerp(Math.sin(t*1.6+jewelPhase[i])**2,.66,brandSettle);for(let j=0;j<3;j++){accentPos[k+j]=pos[src+j];accentCol[k+j]=lerp(jewelPalettes.cloud[Math.floor(choice*4)][j],c[j],mix)*tw;}if(current>=0){for(let j=0;j<3;j++)accentCol[k+j]=clamp(colors[src+j]*1.12);}if(current<0&&toKind!=='brand'){const high=Math.max(accentCol[k],accentCol[k+1],accentCol[k+2]),peak=Math.min(1,high*(1.05+.12*voice)),sat=1.34+.35*voice;for(let j=0;j<3;j++)accentCol[k+j]=clamp(peak-(high-accentCol[k+j])*sat);}}accentGeo.attributes.position.needsUpdate=true;accentGeo.attributes.color.needsUpdate=true;accentMat.opacity=material.opacity*.96;
   const contourAlpha=current>=0?ease(.82,1,mix)*(1-ease(.08,.72,condense))*energy:0;goldThread.visible=contourAlpha>.015;lineMat.opacity=contourAlpha*.88;
   if(goldThread.visible){
    world.updateMatrixWorld(true);camera.getWorldPosition(eyeLocal);world.worldToLocal(eyeLocal);const view=[eyeLocal.x,eyeLocal.y,eyeLocal.z-localCenter],shrink=expand*(1-.77*condense),react=(1-mix)*voice+voice*.11*mix,puls=current===1?breath:1+.012*Math.sin(t*3),s=shrink*rise*scale;
    const distance=Math.hypot(...view),proj=Math.abs(camera.projectionMatrix.elements[5])||1.5,viewport=Math.max(360,window.innerHeight||750),halfWidth=clamp(1.45*distance/(viewport*proj),.00065,.0075);let count=0,indices=0;
    function transformed(p,air){
     let [x,y,z]=p;
     if(current===1){const a=t*.66*mix,c=Math.cos(a),d=Math.sin(a),xx=x*c-y*d;y=x*d+y*c;x=xx}
     if(current===4){const a=t*.46*mix+.37*mix,tilt=.40*mix,ct=Math.cos(tilt),st=Math.sin(tilt),yy=y*ct-z*st;z=y*st+z*ct;y=yy;const c=Math.cos(a),d=Math.sin(a),xx=x*c-y*d;y=x*d+y*c;x=xx}
     if(current===5&&air){const cx=.59*premiumScale.elements,cy=-.17*premiumScale.elements,cz=-.55*premiumScale.elements,b=1+mix*(-.22+.44*(.5-.5*Math.cos(t*1.04)));x=cx+(x-cx)*b;y=cy+(y-cy)*b;z=cz+(z-cz)*b}
     const wave=react*.13*Math.sin(voicePhase*4.8-z*8);x*=1+react*.22+wave;y*=1+react*.22+wave;z+=react*.10*Math.sin(voicePhase*3.6+z*6);
     if(current===2)y+=.085*Math.sin(t*1.9+z*4.2)*mix*(.35+Math.abs(x));
     const curl=current===1?.045*Math.sin(t*1.55+z*4.2)*mix:0,c=Math.cos(curl),d=Math.sin(curl);
     return[(x*c-y*d)*puls*s,(x*d+y*c)*puls*s,Math.max(.025,.025+(localCenter+z*puls*shrink*scale)*rise)]
    }
    for(const desc of contourBank[shapes[current]]||[]){
     const pp=(desc.points||desc.curve(view)).map(p=>transformed(p,desc.air)),start=count;
     if(count+pp.length*4>linePos.length/3)break;
     for(let n=0;n<pp.length;n++){
      const p=pp[n],a=pp[Math.max(0,n-1)],b=pp[Math.min(pp.length-1,n+1)],tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2],vx=eyeLocal.x-p[0],vy=eyeLocal.y-p[1],vz=eyeLocal.z-p[2];
      let nx=ty*vz-tz*vy,ny=tz*vx-tx*vz,nz=tx*vy-ty*vx,l=Math.hypot(nx,ny,nz);if(l<1e-8){nx=1;ny=0;nz=0;l=1;}nx/=l;ny/=l;nz/=l;
      for(const lane of [-1,-.32,.32,1]){const k=count++*3,offset=lane*halfWidth;linePos[k]=p[0]+nx*offset;linePos[k+1]=p[1]+ny*offset;linePos[k+2]=p[2]+nz*offset;const tint=desc.tint||[1,.88,.62],soft=Math.abs(lane)>.8?.55:1;for(let j=0;j<3;j++)lineCol[k+j]=tint[j]*soft;}
      if(n>0){const prev=start+(n-1)*4,cur=start+n*4;for(let j=0;j<3;j++){lineIndex[indices++]=prev+j;lineIndex[indices++]=prev+j+1;lineIndex[indices++]=cur+j;lineIndex[indices++]=cur+j;lineIndex[indices++]=prev+j+1;lineIndex[indices++]=cur+j+1;}}
     }
    }
    lineGeo.setDrawRange(0,indices);lineGeo.attributes.position.needsUpdate=true;lineGeo.attributes.color.needsUpdate=true;lineGeo.index.needsUpdate=true;
   } else lineGeo.setDrawRange(0,0);
  }
  // Light begins on the printed zone; then points travel upward in a continuous column.
  emergence.visible=current>=0;disc.visible=current>=0;
  if(current>=0){const elapsed=gt-beats[current],lift=ease(.16,1.10,elapsed),settle=ease(1.05,1.7,elapsed),theme=[C.violet,C.cyan,C.emerald,C.gold,C.cyan,C.aqua][current];
   emergence.position.set(zx,zy,.014);disc.position.set(zx,zy,.009);disc.scale.setScalar(.78+.36*ease(0,.35,elapsed)+.13*Math.sin(elapsed*5));discMat.opacity=(.95-.52*settle)*ease(0,.08,elapsed);discMat.color.setRGB(theme[0],theme[1],theme[2]);
   for(let i=0;i<emergenceN;i++){const k=i*3,seed=es[i],r=er[i],a=ea[i]+lift*1.6+elapsed*.8,up=ease(.12+seed*.29,.78+seed*.42,elapsed),isGround=i%4===0;
    const spread=(.075+.13*ease(0,.27,elapsed))*r,rad=isGround?spread:spread*(1-.46*up);ep[k]=rad*Math.cos(a);ep[k+1]=rad*Math.sin(a);ep[k+2]=isGround?.006+.009*seed:.008+up*(.50+.07*Math.sin(a))*seed;
    const tint=i%17===0?C.violet:i%19===0?C.aqua:i%5===0?C.cream:i%3===0?C.gold:theme;for(let j=0;j<3;j++)ec[k+j]=tint[j]*(.75+.25*r);
   }eg.attributes.position.needsUpdate=true;eg.attributes.color.needsUpdate=true;em.opacity=ease(0,.10,elapsed)*(.98-.78*settle)*(1-.4*condense);
  }
  for(const [i,r] of rings.entries()){const u=(t*.36+i/3)%1;r.obj.position.x=zx/fit;r.obj.position.y=zy/fit;r.obj.scale.setScalar(current>=0?(.10+u*.21)/fit:.17+u*.44);r.mat.opacity=(1-u)*(.50+(current<0?.35*voice:0))*ease(0,.35,t)*(final?.65:1);r.obj.visible=r.mat.opacity>.01}
 }
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});dotTex.dispose();}
 root.visible=false;return{update,dispose,targets};
}
