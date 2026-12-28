function tcGridEvidence(sample,id){
 const W=[414,427,422][id],H=995;if(!W)return {count:0};
 const ringSets=[
 [[208,187,55],[116,321,55],[295,321,55],[206,477,40],[115,644,55],[295,644,55],[208,807,55]],
 [[216,187,55],[121,321,55],[303,321,55],[214,477,40],[121,644,55],[303,644,55],[216,807,55]],
 [[213,187,55],[121,321,55],[300,321,55],[211,477,40],[121,644,55],[299,644,55],[212,807,55]]
 ];
 let count=0,total=0;
 for(const [cx,cy,r] of ringSets[id]){
  let best=0;
  // Small tolerance for rounded frame corners and raster/print variation.
  for(const [ox,oy] of [[0,0],[-5,0],[5,0],[0,-5],[0,5]]){
   let strength=0,support=0;
   for(let i=0;i<24;i++){
    const a=2*Math.PI*i/24,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    const at=k=>sample((cx+ox+k*dx)/W,(cy+oy+k*dy)/H);
    const peak=Math.max(at(.91),at(1),at(1.09));
    const contrast=peak-Math.max(at(.76),at(1.24));
    strength+=Math.max(0,Math.min(contrast,45));if(contrast>=7)support++;
   }
   if(support>=12)best=Math.max(best,strength/24);
  }
  if(best>=7){count++;total+=best}
 }
 return {count,quality:total/(7*45)};
}
function tcFrameClassifier(pixels,rows,cols,rowBytes,refs,useGrid=false){
 if(!pixels||rows<40||cols<40||!refs.length||rowBytes<cols)return null;
 const n=rows*cols,gray=new Uint8Array(n),min=Math.min(rows,cols);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)gray[y*cols+x]=pixels[y*rowBytes+x];
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function hull(pts){pts.sort((a,b)=>a.x-b.x||a.y-b.y);const l=[],u=[];for(const p of pts){while(l.length>1&&cross(l[l.length-2],l[l.length-1],p)<=0)l.pop();l.push(p)}for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(u.length>1&&cross(u[u.length-2],u[u.length-1],p)<=0)u.pop();u.push(p)}l.pop();u.pop();return l.concat(u)}
 function project(q,u,v){const [a,b,c,d]=q,dx1=b.x-c.x,dx2=d.x-c.x,dx3=a.x-b.x+c.x-d.x,dy1=b.y-c.y,dy2=d.y-c.y,dy3=a.y-b.y+c.y-d.y,det=dx1*dy2-dx2*dy1;if(Math.abs(det)<1e-6)return null;const g=(dx3*dy2-dx2*dy3)/det,h=(dx1*dy3-dx3*dy1)/det,k=1+g*u+h*v;if(Math.abs(k)<1e-6)return null;return {x:(a.x+(b.x-a.x+g*b.x)*u+(d.x-a.x+h*d.x)*v)/k,y:(a.y+(b.y-a.y+g*b.y)*u+(d.y-a.y+h*d.y)*v)/k}}
 function score(a,b){let sa=0,sb=0,aa=0,bb=0,ab=0;for(let i=0;i<a.length;i++){sa+=a[i];sb+=b[i];aa+=a[i]*a[i];bb+=b[i]*b[i];ab+=a[i]*b[i]}let n=a.length;return (ab-sa*sb/n)/Math.sqrt(Math.max(1,(aa-sa*sa/n)*(bb-sb*sb/n)))}
 let bestByModel=new Map();
 for(const threshold of [135,175,205]){
  const mask=new Uint8Array(n),marked=new Uint8Array(n),queue=new Int32Array(n);
  for(let y=1;y<rows-1;y++)for(let x=1;x<cols-1;x++){let k=y*cols+x;mask[k]=(gray[k]<threshold||gray[k-1]<threshold||gray[k+1]<threshold||gray[k-cols]<threshold||gray[k+cols]<threshold)?1:0}
  const comps=[];
  for(let k=0;k<n;k++){if(!mask[k]||marked[k])continue;let head=0,tail=1;queue[0]=k;marked[k]=1;let pts=[],touch=false;while(head<tail){const j=queue[head++],x=j%cols,y=(j/cols)|0;if(x<3||x>cols-4||y<3||y>rows-4)touch=true;let boundary=false;for(const z of [j-1,j+1,j-cols,j+cols]){if(z<0||z>=n||Math.abs(z%cols-x)>1){boundary=true;continue}if(!mask[z]){boundary=true;continue}if(!marked[z]){marked[z]=1;queue[tail++]=z}}if(boundary)pts.push({x,y})}if(!touch&&tail>n*.035&&tail<n*.8&&pts.length>=4)comps.push({pts,tail})}
  comps.sort((a,b)=>b.tail-a.tail);
  for(const comp of comps.slice(0,4)){let q=hull(comp.pts);if(q.length<4)continue;const perimeter=q.slice();while(q.length>4){let idx=0,cost=Infinity;for(let i=0;i<q.length;i++){let c=Math.abs(cross(q[(i+q.length-1)%q.length],q[i],q[(i+1)%q.length]));if(c<cost){cost=c;idx=i}}q.splice(idx,1)}
   let area=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];area+=a.x*b.y-a.y*b.x}area=Math.abs(area)/2;if(area<n*.045||comp.tail/area<.48||comp.tail/area>1.3)continue;
   let a=(dist(q[0],q[1])+dist(q[2],q[3]))/2,b=(dist(q[1],q[2])+dist(q[3],q[0]))/2;
   if(a>b){q.push(q.shift());[a,b]=[b,a]}
   // Rounded corners bias a four-vertex hull; extrapolate the straight border segments.
   let refined=null;
   if(useGrid){
    const lines=q.map((p,i)=>{
     const z=q[(i+1)%4],vx=z.x-p.x,vy=z.y-p.y,len=Math.hypot(vx,vy);
     let best=null,bestLen=0;
     for(let j=0;j<perimeter.length;j++){
      const c=perimeter[j],d=perimeter[(j+1)%perimeter.length],wx=d.x-c.x,wy=d.y-c.y,L=Math.hypot(wx,wy);
      if(L<3||Math.abs((vx*wx+vy*wy)/(len*L))<.89)continue;
      const mx=(c.x+d.x)/2-p.x,my=(c.y+d.y)/2-p.y,t=(mx*vx+my*vy)/(len*len),off=Math.abs(mx*vy-my*vx)/len;
      if(t<-.1||t>1.1||off>Math.min(a,b)*.24)continue;
      if(L>bestLen){bestLen=L;best={x:c.x,y:c.y,dx:wx,dy:wy}}
     }return best;
    });
    if(lines.every(Boolean)){
     const intersections=lines.map((l,i)=>{const p=lines[(i+3)%4],det=p.dx*l.dy-p.dy*l.dx;if(Math.abs(det)<.001)return null;const t=((l.x-p.x)*l.dy-(l.y-p.y)*l.dx)/det;return {x:p.x+t*p.dx,y:p.y+t*p.dy}});
     if(intersections.every((p,i)=>p&&dist(p,q[i])<Math.min(a,b)*.36&&p.x>=0&&p.x<cols&&p.y>=0&&p.y<rows))refined=intersections;
    }
   }
   // Projected ratio is only a permissive prefilter; perspective changes it.
   let aspect=b/Math.max(a,1);if(aspect<1.15||aspect>5.5||a<min*.10)continue;
   for(let rot=0;rot<2;rot++){for(const pad of useGrid?(refined?[0,.035,.065,-1]:[0,.035,.065]):[0]){const qq=pad===-1?refined:pad?[project(q,0,-pad),project(q,1,-pad),project(q,1,1+pad),project(q,0,1+pad)]:q;if(qq.some(p=>!p))continue;let vals=[];for(let y=0;y<60;y++)for(let x=0;x<24;x++){let p=project(qq,(x+.5)/24,(y+.5)/60);if(!p){vals=[];break}let xx=Math.max(0,Math.min(cols-1,Math.round(p.x))),yy=Math.max(0,Math.min(rows-1,Math.round(p.y)));vals.push(gray[yy*cols+xx])}if(vals.length===1440)for(const r of refs){
    let v=score(vals,r.values),rings=0;
    if(useGrid&&v>.44){
     const geometry=tcGridEvidence((u,v)=>{const p=project(qq,u,v);if(!p||p.x<0||p.y<0||p.x>=cols-1||p.y>=rows-1)return 0;const x=Math.floor(p.x),y=Math.floor(p.y),dx=p.x-x,dy=p.y-y,k=y*cols+x;return (gray[k]*(1-dx)+gray[k+1]*dx)*(1-dy)+(gray[k+cols]*(1-dx)+gray[k+cols+1]*dx)*dy},r.id);
     rings=geometry.count;
     // Keep the original route available even if rings are too small or occluded.
     if(rings>=5)v=Math.min(1,v+.045+.045*geometry.quality);
    }
    if(v>(bestByModel.get(r.id)?.score??-1))bestByModel.set(r.id,{id:r.id,score:v,aspect,rings});
   }}q.push(q.shift());q.push(q.shift());if(refined){refined.push(refined.shift());refined.push(refined.shift());}}
  }
 }
 const ranked=[...bestByModel.values()].sort((a,b)=>b.score-a.score);return ranked[0]&&ranked[0].score>=.59&&(ranked.length===1||ranked[0].score-ranked[1].score>=.075)?ranked[0]:null;
}

self.onmessage=e=>{const d=e.data;try{const hit=tcFrameClassifier(new Uint8Array(d.buffer),d.rows,d.cols,d.rowBytes,d.refs,d.useGrid);self.postMessage({id:d.id,epoch:d.epoch,hit})}catch(err){self.postMessage({id:d.id,epoch:d.epoch,hit:null,error:String(err)})}};
