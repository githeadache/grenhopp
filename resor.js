// Världsresan: ten famous places built from simple shapes. A place is built the first time you travel there.
// Everything near you can be climbed: boxes, rotated boxes, poles (capsules) and turned shapes (lathes).
// Landmarks are smaller than the real ones (so they can be climbed), the cities around them are life size.
export function makeTravel(THREE,mergeGeometries,aniso){
const V=THREE.Vector3,V2=THREE.Vector2,PI=Math.PI;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function table(tb,y){if(y<=tb[0][0])return tb[0][1];for(let i=1;i<tb.length;i++)if(y<=tb[i][0])return lerp(tb[i-1][1],tb[i][1],(y-tb[i-1][0])/(tb[i][0]-tb[i-1][0]));return tb[tb.length-1][1];}

/* ---------- textures, drawn on canvases ---------- */
const texCache={};
function canvasTex(key,w,h,draw){
  if(texCache[key])return texCache[key];
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h,rng(key.length*977+w));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;
  return texCache[key]=t;
}
function noise(x,w,h,r,n,dark,light){for(let i=0;i<n;i++){x.fillStyle=r()<0.5?dark:light;x.globalAlpha=r()*0.12;x.fillRect(r()*w,r()*h,2+r()*6,2+r()*4);}x.globalAlpha=1;}
// a wall with a grid of windows; the top-left corner is plain wall, used for roofs
function facade(key,o){return canvasTex(key,o.w||128,o.h||128,(x,w,h,r)=>{
  x.fillStyle=o.bg;x.fillRect(0,0,w,h);noise(x,w,h,r,300,'#000','#fff');
  const cw=w/o.cols,rh=h/o.rows,mx=o.mx??0.2,my=o.my??0.22;
  for(let j=0;j<o.rows;j++)for(let i=0;i<o.cols;i++){
    const x0=i*cw+cw*mx,y0=j*rh+rh*my,ww=cw*(1-2*mx),hh=rh*(1-my-(o.mb??0.12));
    if(o.frame){x.fillStyle=o.frame;x.fillRect(x0-2,y0-2,ww+4,hh+4);}
    x.fillStyle=o.lit&&r()<0.25?o.lit:o.win;x.fillRect(x0,y0,ww,hh);
    if(o.shut){x.fillStyle=o.shut;x.fillRect(x0-ww*0.4,y0,ww*0.34,hh);x.fillRect(x0+ww*1.06,y0,ww*0.34,hh);}
    if(o.balc&&o.balc.includes(j)){x.fillStyle='#2b2b2b';x.fillRect(i*cw+2,y0+hh-2,cw-4,4);}
    if(o.arch){x.fillStyle=o.win;x.beginPath();x.arc(x0+ww/2,y0,ww/2,PI,0);x.fill();}
  }
  if(o.band){x.fillStyle=o.band;for(let j=0;j<o.rows;j++)x.fillRect(0,j*rh,w,3);}
  x.fillStyle=o.bg;x.fillRect(0,0,6,6);
});}
const TX={
  stone:()=>canvasTex('stone',256,128,(x,w,h,r)=>{x.fillStyle='#d6b67b';x.fillRect(0,0,w,h);noise(x,w,h,r,1800,'#6b5030','#fff3d0');
    x.strokeStyle='rgba(95,72,42,.6)';x.lineWidth=3;
    for(let row=0;row<2;row++){const y0=row*64;x.beginPath();x.moveTo(0,y0+1.5);x.lineTo(w,y0+1.5);x.stroke();
      let px=row*31;while(px<w){x.beginPath();x.moveTo(px,y0);x.lineTo(px,y0+64);x.stroke();px+=40+r()*55;}}}),
  wallbrick:()=>canvasTex('wallbrick',128,64,(x,w,h,r)=>{x.fillStyle='#8f877a';x.fillRect(0,0,w,h);noise(x,w,h,r,500,'#3d3a33','#d8d0c0');
    x.strokeStyle='rgba(55,50,44,.5)';x.lineWidth=2;for(let j=0;j<4;j++){x.beginPath();x.moveTo(0,j*16+1);x.lineTo(w,j*16+1);x.stroke();
      for(let i=0;i<4;i++){const px=i*32+(j%2)*16;x.beginPath();x.moveTo(px,j*16);x.lineTo(px,j*16+16);x.stroke();}}}),
  glass:()=>facade('glass',{bg:'#3e5870',win:'#27425c',lit:'#9fc3dd',frame:'#7d93a6',cols:4,rows:4,mx:0.08,my:0.12,mb:0.08}),
  office:()=>facade('office',{bg:'#b8b1a3',win:'#46525c',lit:'#e8dca8',cols:4,rows:4}),
  hauss:()=>facade('hauss',{bg:'#e6d8b8',win:'#4c5663',cols:3,rows:4,mx:0.28,my:0.18,mb:0.1,balc:[1,3]}),
  cairo:()=>facade('cairo',{bg:'#cdb48b',win:'#5a4a3a',cols:3,rows:3,mx:0.3,my:0.3,mb:0.25}),
  ochre:()=>facade('ochre',{bg:'#d9a35f',win:'#3d3326',shut:'#3f6b47',cols:3,rows:3,mx:0.33,my:0.25,mb:0.15}),
  cream:()=>facade('cream',{bg:'#eadcc0',win:'#4a4036',shut:'#6b7b4a',cols:3,rows:3,mx:0.33,my:0.25,mb:0.15}),
  rio:()=>facade('rio',{bg:'#ece7dc',win:'#5b6a74',lit:'#f2e6b8',cols:4,rows:4,mx:0.15}),
  brick:()=>facade('brick',{bg:'#9a5a45',win:'#2f3338',frame:'#e8e2d6',cols:4,rows:4,mx:0.25}),
  portland:()=>facade('portland',{bg:'#ddd6c6',win:'#3e464e',cols:4,rows:4,mx:0.25,band:'#c4bba8'}),
  gothic:()=>facade('gothic',{bg:'#cdb386',win:'#4d4436',frame:'#e0cba0',cols:4,rows:2,mx:0.32,my:0.15,mb:0.1,arch:true}),
  arches:()=>facade('arches',{bg:'#d9c9a3',win:'#5d4f3d',cols:1,rows:1,mx:0.22,my:0.32,mb:0.0,arch:true,band:'#bfae88'}),
  pisa:()=>facade('pisa',{bg:'#f1ece0',win:'#d8d0bd',cols:2,rows:1,mx:0.15,my:0.3,mb:0.05,arch:true,band:'#c9c0aa'}),
  redstone:()=>facade('redstone',{bg:'#a3523a',win:'#6e3424',frame:'#efe6d6',cols:2,rows:2,mx:0.25,my:0.25,mb:0.1,arch:true}),
  bus:()=>facade('bus',{bg:'#c8102e',win:'#27313b',cols:5,rows:2,w:128,h:64,mx:0.08,my:0.2,mb:0.2}),
  tiles:()=>canvasTex('tiles',256,256,(x,w,h,r)=>{x.fillStyle='#f4f1e8';x.fillRect(0,0,w,h);
    x.strokeStyle='#d9d4c4';x.lineWidth=2;for(let i=0;i<16;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16+8,h);x.stroke();x.beginPath();x.moveTo(i*16+16,0);x.lineTo(i*16+8,h);x.stroke();}
    for(let j=0;j<8;j++){x.fillStyle='#e6e1d2';x.fillRect(0,j*32,w,2);}}),
  iwan:()=>canvasTex('iwan',128,192,(x,w,h)=>{x.fillStyle='#f3efe7';x.fillRect(0,0,w,h);
    x.strokeStyle='#3d3a35';x.lineWidth=3;x.strokeRect(6,6,w-12,h-12);x.lineWidth=1;x.strokeRect(12,12,w-24,h-24);
    x.fillStyle='#d6d0c4';x.beginPath();x.moveTo(26,h-14);x.lineTo(26,70);x.quadraticCurveTo(26,34,64,22);x.quadraticCurveTo(102,34,102,70);x.lineTo(102,h-14);x.fill();
    x.strokeStyle='#8a7f6c';x.lineWidth=2;x.stroke();x.fillStyle='#4b5a4e';x.fillRect(48,h-60,32,46);
    x.fillStyle='#9c8a6a';for(let i=0;i<8;i++)x.fillRect(16+i*13,10,7,3);}),
  iwan2:()=>canvasTex('iwan2',128,192,(x,w,h)=>{x.fillStyle='#f3efe7';x.fillRect(0,0,w,h);x.strokeStyle='#3d3a35';x.lineWidth=2;x.strokeRect(6,6,w-12,h-12);
    for(const y0 of [20,104]){x.fillStyle='#d6d0c4';x.beginPath();x.moveTo(30,y0+78);x.lineTo(30,y0+30);x.quadraticCurveTo(30,y0+6,64,y0);x.quadraticCurveTo(98,y0+6,98,y0+30);x.lineTo(98,y0+78);x.fill();x.strokeStyle='#8a7f6c';x.stroke();}}),
  clock:()=>canvasTex('clock',256,256,(x)=>{
    x.fillStyle='#d4af37';x.beginPath();x.arc(128,128,126,0,2*PI);x.fill();x.fillStyle='#f6f1e1';x.beginPath();x.arc(128,128,112,0,2*PI);x.fill();
    x.fillStyle='#222';for(let i=0;i<60;i++){const a=i/60*2*PI,l=i%5?6:16;x.save();x.translate(128,128);x.rotate(a);x.fillRect(-1.5,-108,3,l);x.restore();}
    const d=new Date(),hr=(d.getHours()%12+d.getMinutes()/60)/12*2*PI,mi=d.getMinutes()/60*2*PI;
    x.lineCap='round';x.strokeStyle='#111';x.lineWidth=9;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(hr)*58,128-Math.cos(hr)*58);x.stroke();
    x.lineWidth=6;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(mi)*92,128-Math.cos(mi)*92);x.stroke();}),
};
// materials are shared between places; textured ones use white so the texture shows its own colours
const mc={};
function mat(c,tx,o){
  const k=c+'|'+(tx||'')+'|'+(o?JSON.stringify(o):'');if(mc[k])return mc[k];
  const p={color:c};if(tx)p.map=TX[tx]();
  if(o&&o.ds)p.side=THREE.DoubleSide;
  if(o&&o.po){p.polygonOffset=true;p.polygonOffsetFactor=-o.po;p.polygonOffsetUnits=-o.po*2;}
  if(o&&o.op){p.transparent=true;p.opacity=o.op;p.depthWrite=false;}
  if(o&&o.basic)return mc[k]=new THREE.MeshBasicMaterial(p);
  // flat ground overlays use their own (upward) normals: derivative-based flat shading turns huge flat triangles black near the camera
  p.flatShading=!(o&&(o.smooth||o.po));return mc[k]=new THREE.MeshLambertMaterial(p);
}
// box uv: repeat the texture every t[0] metres across and t[1] metres up; roofs get one plain pixel
function tileUV(g,w,h,d,t,roof){
  const uv=g.attributes.uv,span=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;
    if(roof&&(f===2||f===3)){uv.setXY(i,0.01,0.99);continue;}
    uv.setXY(i,uv.getX(i)*span[f][0]/t[0],uv.getY(i)*span[f][1]/t[1]);}
}

// photo textures (CC0, polyhaven.com) in the tex folder, loaded the first time a place needs them
const loader=new THREE.TextureLoader(),ptexCache={};
function ptex(file,srgb,rep=1){const k=file+rep;if(ptexCache[k])return ptexCache[k];const t=loader.load('tex/'+file);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;t.repeat.set(rep,rep);if(srgb)t.colorSpace=THREE.SRGBColorSpace;return ptexCache[k]=t;}

/* ---------- builder: collects shapes per material (merged into a few meshes) and colliders ---------- */
class Build{
  constructor(seed){this.g=new THREE.Group();this.bk=new Map();this.col={boxes:[],caps:[],obst:[],obbs:[],lathes:[]};this.m=null;this.r=rng(seed);}
  R(a,b){return a+this.r()*(b-a);}
  put(geo,m){if(geo.index)geo=geo.toNonIndexed();if(this.m)geo.applyMatrix4(this.m);if(!this.bk.has(m))this.bk.set(m,[]);this.bk.get(m).push(geo);}
  // y is the bottom of the box. yaw turns it around the vertical axis (then it gets a rotated-box collider)
  box(x,y,z,w,h,d,m,o={}){
    const g=new THREE.BoxGeometry(w,h,d);if(o.tile)tileUV(g,w,h,d,o.tile,o.roof);if(o.uvf)o.uvf(g);
    if(o.yaw)g.rotateY(o.yaw);g.translate(x,y+h/2,z);this.put(g,m);
    if(o.col===false||this.m)return;
    if(o.yaw){const c=Math.cos(o.yaw),s=Math.sin(o.yaw),ex=Math.abs(c)*w/2+Math.abs(s)*d/2,ez=Math.abs(s)*w/2+Math.abs(c)*d/2;
      this.col.obbs.push({cx:x,cz:z,c,s,hx:w/2,hz:d/2,min:new V(x-ex,y,z-ez),max:new V(x+ex,y+h,z+ez)});}
    else this.col.boxes.push(new THREE.Box3(new V(x-w/2,y,z-d/2),new V(x+w/2,y+h,z+d/2)));
  }
  cap(a,b,r){
    if(this.m){a=a.clone().applyMatrix4(this.m);b=b.clone().applyMatrix4(this.m);}
    this.col.caps.push({a:a.clone(),b:b.clone(),r,min:a.clone().min(b).subScalar(r+0.3),max:a.clone().max(b).addScalar(r+0.3)});
  }
  // a pole from a to b (radius r at a, r2 at b) that can be grabbed
  cyl(a,b,r,m,o={}){
    const d=new V().subVectors(b,a),L=d.length();if(L<1e-4)return;const r2=o.r2??r;
    const g=new THREE.CylinderGeometry(r2,r,L,o.seg||6,1,!!o.open);g.translate(0,L/2,0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);this.put(g,m);
    if(o.col!==false)this.cap(a,b,Math.max(r,r2));
  }
  sph(x,y,z,r,m,o={}){
    const g=new THREE.SphereGeometry(r,o.ws||10,o.hs||7);if(o.s)g.scale(...o.s);g.translate(x,y,z);this.put(g,m);
    if(o.col)this.cap(new V(x,y,z),new V(x,y,z),r*Math.min(...(o.s||[1,1,1])));
  }
  ico(x,y,z,r,m,s){const g=new THREE.IcosahedronGeometry(r,0);if(s)g.scale(...s);g.rotateY(this.r()*6);g.translate(x,y,z);this.put(g,m);}
  // square pyramid / hip roof on a w x d footprint (top: fraction left flat on top)
  hip(x,y,z,w,d,h,m,o={}){
    const g=new THREE.CylinderGeometry(Math.SQRT1_2*(o.top||0),Math.SQRT1_2,h,4,1);g.rotateY(PI/4);g.scale(w,1,d);
    if(o.yaw)g.rotateY(o.yaw);g.translate(x,y+h/2,z);this.put(g,m);
    if(o.col)this.lc(x,y,z,[[Math.min(w,d)*0.5,0],[Math.min(w,d)*0.5*(o.top||0.05),h]]);
  }
  // a turned shape: pts are [radius, height] from the bottom up
  lathe(x,y,z,pts,m,o={}){
    const g=new THREE.LatheGeometry(pts.map(p=>new V2(Math.max(p[0],0.001),p[1])),o.seg||16);g.translate(x,y,z);this.put(g,m);
    if(o.col!==false)this.lc(x,y,z,pts);
  }
  lc(x,y,z,pts){
    let mr=0;for(const p of pts)mr=Math.max(mr,p[0]);
    const y0=pts[0][1],y1=pts[pts.length-1][1],L={cx:x,cy:y,cz:z,pts};
    if(this.m){
      const q=new THREE.Quaternion().setFromRotationMatrix(this.m),c=new V(x,y,z).applyMatrix4(this.m);
      L.cx=c.x;L.cy=c.y;L.cz=c.z;L.q=q;L.qi=q.clone().invert();
      const bb=new THREE.Box3();for(const sx of[-mr,mr])for(const sy of[y0,y1])for(const sz of[-mr,mr])bb.expandByPoint(new V(sx,sy,sz).applyQuaternion(q).add(c));
      L.min=bb.min;L.max=bb.max;
    }else{L.min=new V(x-mr,y+y0,z-mr);L.max=new V(x+mr,y+y1,z+mr);}
    this.col.lathes.push(L);
  }
  flat(x,z,w,d,m,o={}){const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);if(o.yaw)g.rotateY(o.yaw);g.translate(x,o.y||0,z);this.put(g,m);}
  disc(x,z,r,m,o={}){const g=new THREE.CircleGeometry(r,o.seg||40);g.rotateX(-PI/2);if(o.s)g.scale(o.s[0],1,o.s[1]);g.translate(x,o.y||0,z);this.put(g,m);}
  ground(c,y=0,r=1200){this.disc(0,0,r,mat(c),{y,seg:64});}
  tree(x,y,z,kind='round',s=1,col=true){
    const bark=mat(0x5d4330);
    if(kind==='cypress'){this.cyl(new V(x,y,z),new V(x,y+0.8*s,z),0.12*s,bark,{col:false});this.sph(x,y+3.2*s,z,1,mat(0x2c5326),{s:[0.75*s,2.9*s,0.75*s],ws:7,hs:6});}
    else if(kind==='pine'){this.cyl(new V(x,y,z),new V(x+0.6*s,y+6*s,z),0.25*s,bark,{col,r2:0.15*s});this.ico(x+0.6*s,y+6.6*s,z,1,mat(0x3d6b2f),[3.6*s,1.1*s,3.6*s]);}
    else if(kind==='palm'){
      const top=new V(x+0.8*s,y+6*s,z+0.3*s);this.cyl(new V(x,y,z),top,0.22*s,mat(0x8a6a48),{col,r2:0.14*s});
      for(let i=0;i<7;i++){const a=i/7*2*PI+this.r(),e=new V(top.x+Math.cos(a)*2.6*s,top.y-0.9*s,top.z+Math.sin(a)*2.6*s);
        this.cyl(top,e,0.32*s,mat(0x4e8a32),{col:false,r2:0.04*s,seg:3});}
    }else{
      this.cyl(new V(x,y,z),new V(x,y+2.2*s,z),0.2*s,bark,{col,r2:0.12*s});
      this.ico(x,y+3.2*s,z,1.7*s,mat([0x4f8a3a,0x5f9a45,0x467e35][this.r()*3|0]),[1,0.85,1]);
    }
  }
  // many buildings: at() picks a spot, types pick a facade
  city(o){
    for(let i=0;i<o.n;i++){
      const [x,z]=o.at(this);if(o.avoid&&o.avoid(x,z))continue;
      const t=o.types[this.r()*o.types.length|0],w=this.R(...o.w),d=this.R(...(o.d||o.w)),h=this.R(...o.h),y=o.y?o.y(x,z):0,yaw=o.yaw?o.yaw(x,z):0;
      this.box(x,y,z,w,h,d,mat(0xffffff,t),{tile:TILE[t],roof:true,col:!!o.col,yaw});
      if(o.roof)this.hip(x,y+h,z,w,d,o.roofH||2.5,mat(o.roof),{top:o.roofTop||0,yaw});
    }
  }
  terrain(fn,size,n,colour){
    const g=new THREE.PlaneGeometry(size,size,n,n);g.rotateX(-PI/2);
    const p=g.attributes.position,c=new Float32Array(p.count*3),col=new THREE.Color();
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=fn(x,z);p.setY(i,y);
      const sl=Math.hypot(fn(x+2,z)-fn(x-2,z),fn(x,z+2)-fn(x,z-2))/4;colour(x,y,z,sl,col);col.toArray(c,i*3);}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
    this.g.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true})));
  }
  water(y,c=0x3a7fa0,r=1200){const m=new THREE.Mesh(new THREE.CircleGeometry(r,64).rotateX(-PI/2),mat(c,null,{smooth:1}));m.position.y=y;this.g.add(m);}
  peaks(n,r0,r1,h0,h1,cols){for(let i=0;i<n;i++){const a=i/n*2*PI+this.r()*0.3,r=this.R(r0,r1),h=this.R(h0,h1);
    const g=new THREE.ConeGeometry(h*this.R(1.2,1.8),h,7);g.translate(Math.cos(a)*r,h/2-2,Math.sin(a)*r);this.put(g,mat(cols[i%cols.length]));}}
  finish(){for(const [m,list] of this.bk)this.g.add(new THREE.Mesh(mergeGeometries(list),m));this.bk.clear();}
}
// metres per texture repeat [across, up]
const TILE={glass:[12,12],office:[12,12],hauss:[9,14],cairo:[9,9],ochre:[9,9],cream:[9,9],rio:[10,10],brick:[10,10],portland:[12,12],gothic:[3,4],arches:[2.6,4],pisa:[2.4,3.4],redstone:[6,6],bus:[10,4.4],stone:[4,1],wallbrick:[2,1]};
const ring=(b,cx,cz,r0,r1,a0=0,a1=2*PI)=>{const a=b.R(a0,a1),r=Math.sqrt(b.R(r0*r0,r1*r1));return [cx+Math.cos(a)*r,cz+Math.sin(a)*r];};
const rect=(x0,x1,z0,z1)=>b=>[b.R(x0,x1),b.R(z0,z1)];

/* ================= the places ================= */
const B={};

/* --- Paris: the Eiffel Tower on the Champ de Mars, the Seine in a stone channel --- */
B.paris=()=>{
  const b=new Build(11),brown=mat(0x6b5440),gravel=mat(0xd8cba6,null,{po:1}),grass=mat(0x6fae4f,null,{po:1}),stoneC=mat(0xcfc4ac);
  b.ground(0x8f8a7e,-3);
  b.box(0,-3,280.75,1400,3,638.5,mat(0xa9a395));b.box(0,-3,-329.75,1400,3,540.5,mat(0xa9a395));
  b.flat(0,-49,1400,21,mat(0x4f7f93,null,{smooth:1}),{y:-1.6});
  b.flat(0,0,48,48,gravel);b.flat(0,100,56,176,grass);b.flat(-24,100,6,176,mat(0xd8cba6,null,{po:2}));b.flat(24,100,6,176,mat(0xd8cba6,null,{po:2}));
  for(let z=20;z<=180;z+=8)for(const x of[-29,-34,29,34])b.tree(x,0,z,'round',1.1);
  // the tower: four lattice legs that join into one shaft, three platforms
  const W=[[0,16],[9,10.8],[19,6.2],[28,3.8],[38,2.4],[46,1.5]],w=y=>table(W,y),LW=y=>lerp(5.5,3.8,Math.min(1,y/28));
  const legY=[0,3,6,9,12.5,16,19,22,25,28],shY=[28,31,34,37,40,43,46];
  const faces=[[[0,0],[0,1]],[[0,0],[1,0]],[[0,1],[1,1]],[[1,0],[1,1]]];
  for(const sx of[-1,1])for(const sz of[-1,1]){
    const pt=(y,c)=>new V(sx*(w(y)-(c[0]?LW(y):0)),y,sz*(w(y)-(c[1]?LW(y):0)));
    for(let k=0;k<legY.length-1;k++){const y0=legY[k],y1=legY[k+1];
      for(const c of[[0,0],[0,1],[1,0],[1,1]])b.cyl(pt(y0,c),pt(y1,c),0.22,brown);
      for(const [A,C] of faces){b.cyl(pt(y0,k%2?A:C),pt(y1,k%2?C:A),0.1,brown);b.cyl(pt(y1,A),pt(y1,C),0.12,brown);}
    }
  }
  const cn=[[1,1],[1,-1],[-1,-1],[-1,1]],sc=(y,a)=>new V(cn[a][0]*w(y),y,cn[a][1]*w(y));
  for(let k=0;k<shY.length-1;k++){const y0=shY[k],y1=shY[k+1];
    for(let a=0;a<4;a++){b.cyl(sc(y0,a),sc(y1,a),0.2,brown);b.cyl(sc(k%2?y0:y1,a),sc(k%2?y1:y0,(a+1)%4),0.09,brown);b.cyl(sc(y1,a),sc(y1,(a+1)%4),0.11,brown);}}
  // the big arches between the legs
  for(let s=0;s<4;s++){const X0=w(0)-LW(0);let prev=null;
    for(let i=0;i<=12;i++){const t=i/12*PI,y=7.6*Math.sin(t),u=-X0*Math.cos(t),off=w(y)-0.1,p=s<2?new V(u,y,(s?1:-1)*off):new V((s===2?1:-1)*off,y,u);
      if(prev)b.cyl(prev,p,0.2,brown);prev=p;}}
  const o1=w(9)+0.9,i1=6.5,plat=mat(0x5a4636);
  b.box(0,9,(o1+i1)/2,2*o1,0.8,o1-i1,plat);b.box(0,9,-(o1+i1)/2,2*o1,0.8,o1-i1,plat);
  b.box((o1+i1)/2,9,0,o1-i1,0.8,2*i1,plat);b.box(-(o1+i1)/2,9,0,o1-i1,0.8,2*i1,plat);
  for(const s of[-1,1]){b.box(0,9.8,s*(o1-0.1),2*o1,1,0.15,brown);b.box(s*(o1-0.1),9.8,0,0.15,1,2*o1,brown);}
  const o2=w(19)+0.8;b.box(0,19,0,2*o2,0.8,2*o2,plat);
  for(const s of[-1,1]){b.box(0,19.8,s*(o2-0.1),2*o2,1,0.15,brown);b.box(s*(o2-0.1),19.8,0,0.15,1,2*o2,brown);}
  b.box(0,45.6,0,5,0.5,5,plat);b.box(0,46.1,0,3.4,2.6,3.4,mat(0xd9c9a5));b.box(0,48.7,0,4.2,0.4,4.2,plat);
  b.cyl(new V(0,49.1,0),new V(0,55,0),0.3,mat(0xe8e1d0),{r2:0.08});
  // the Seine: stone bridge (Pont d'Iéna) and the Trocadéro across the river
  b.box(0,-0.8,-49,18,0.8,24,stoneC);for(const z of[-55,-49,-43])b.box(0,-3,z,17,2.2,1.4,stoneC);
  for(const s of[-1,1])b.box(s*8.8,0,-49,0.4,0.9,24,stoneC);
  for(const s of[-1,1])b.box(s*42,0,-125,62,15,12,mat(0xffffff,'hauss'),{yaw:-s*0.35,tile:[9,14]});
  b.flat(0,-95,22,30,mat(0x5d93ad,null,{po:1}));
  b.box(0,0,190,80,16,20,mat(0xffffff,'hauss'),{tile:[9,14]});b.lathe(0,16,190,[[5,0],[5,3],[3.5,6],[0.01,7.5]],mat(0x5d6670),{seg:12});
  // Haussmann blocks on both sides, mansard roofs
  const mans=mat(0x5d6670);
  for(const s of[-1,1])for(let x=62;x<=250;x+=36)for(let z=-25;z<=230;z+=44){if(b.r()<0.08)continue;
    const h=b.R(15,19);b.box(s*x,0,z,28,h,36,mat(0xffffff,'hauss'),{tile:[9,14],roof:true,col:x<140});b.hip(s*x,h,z,28,36,4,mans,{top:0.75});}
  b.city({n:160,at:rect(-330,330,-420,-150),w:[18,34],h:[15,20],types:['hauss'],roof:0x5d6670,roofH:4,roofTop:0.75});
  // far away: Arc de Triomphe, Sacré-Cœur on its hill, Notre-Dame, Montparnasse tower
  const pale=mat(0xe7dcc4);
  b.box(-185,0,-235,15,36,22,pale);b.box(-155,0,-235,15,36,22,pale);b.box(-170,36,-235,45,14,22,pale);
  b.sph(240,0,-330,1,mat(0x6f9a50),{s:[90,45,70],ws:12,hs:6});
  b.box(240,40,-330,30,20,40,pale);b.lathe(240,60,-330,[[9,0],[9,4],[8,8],[4,13],[0.01,15]],pale,{seg:14,col:false});
  for(const s of[-1,1])b.lathe(240+s*12,60,-315,[[4,0],[3.5,4],[0.01,7]],pale,{seg:10,col:false});
  b.box(380,0,-49,50,30,16,pale);for(const s of[-1,1])b.box(352,0,-49+s*5,12,62,8,pale);b.cyl(new V(385,30,-49),new V(385,75,-49),2,pale,{r2:0.2,col:false});
  b.box(130,0,330,34,140,22,mat(0x2e3a44));
  return {b,spawn:[0,0,40],focus:[0,22,0,14],R:140,groundH:()=>-3,fog:[90,520],far:700};
};

/* --- Giza: the three pyramids, the Sphinx, the Nile and Cairo beyond it --- */
B.giza=()=>{
  const b=new Build(22),cas=mat(0xf3ead6);
  // real photo textures: sandstone blocks (with a normal map for the joints) and desert sand
  const st=new THREE.MeshLambertMaterial({map:ptex('large_sandstone_blocks_diff_1k.jpg',1),normalMap:ptex('large_sandstone_blocks_nor_gl_1k.jpg'),color:new THREE.Color(2.1,1.65,1.1)});
  const sandM=new THREE.MeshLambertMaterial({map:ptex('sand_01_diff_1k.jpg',1,700),normalMap:ptex('sand_01_nor_gl_1k.jpg',0,700),color:new THREE.Color(1.5,1.3,1.0)});
  b.disc(0,0,1200,sandM,{seg:64});
  // the texture is 3 x 3 m: each 1 m step shows one row band of blocks, shifted so joints don't line up
  const pyrUV=(g,w,d,k)=>{const uv=g.attributes.uv,span=[d,d,w,w,w,w];
    for(let f=0;f<6;f++)for(let i=0;i<4;i++){const j=f*4+i,u=uv.getX(j),v=uv.getY(j);
      if(f===2||f===3)uv.setXY(j,u*w/3,v*d/3);else uv.setXY(j,u*span[f]/3+k*0.37,0.22+v*0.333);}};
  const pyr=(x,z,half,steps,inset,casing=0)=>{for(let k=0;k<steps;k++){const h=half-k*inset,top=k>=steps-casing;b.box(x,k,z,2*h,1,2*h,top?cas:st,{uvf:top?null:g=>pyrUV(g,2*h,2*h,k)});}};
  pyr(0,0,22,28,0.78);pyr(-52,-46,20,25,0.79,5);pyr(-92,-88,10.5,13,0.78);
  for(let k=0;k<3;k++)pyr(36,-14+k*11,4,5,0.75);
  b.box(0,6,22.05,2.4,2.6,0.4,mat(0x3b2f22),{col:false});
  // the Sphinx, facing the visitors
  const sm=mat(0xcfa765),sx=30,sz=32;
  b.box(sx,0,sz-3,5,3.2,13,sm);b.box(sx,0,sz-8,5.4,3.6,4,sm);b.box(sx,0,sz+3.5,4.6,4.4,3,sm);
  for(const s of[-1,1])b.box(sx+s*1.6,0,sz+7.5,1.3,1.1,5,sm);
  b.box(sx,4.4,sz+3.6,3.6,2.6,1.6,mat(0xbf9656));b.box(sx,4.4,sz+4.4,2.4,2.9,1.8,sm);b.box(sx,5.4,sz+5.35,0.45,0.6,0.3,mat(0xa9844f),{col:false});
  b.cyl(new V(sx+2.6,0.2,sz-9.5),new V(sx+2.8,0.2,sz-2),0.25,sm);
  b.flat(sx,sz,22,30,mat(0xc9a86e,null,{po:1}));
  // camels resting near the Sphinx
  for(const [cx,cz,yaw] of[[10,34,0.4],[14,30,2.2]]){const cm=mat(0xb08558),c=Math.cos(yaw),s=Math.sin(yaw),P=(u,y,v)=>new V(cx+c*u+s*v,y,cz-s*u+c*v);
    for(const [u,v] of[[-0.4,-0.8],[0.4,-0.8],[-0.4,0.8],[0.4,0.8]])b.cyl(P(u,0,v),P(u,1.2,v),0.09,cm,{col:false});
    b.sph(P(0,0,0).x,1.5,P(0,0,0).z,1,cm,{s:[0.6,0.5,1.2]});b.sph(P(0,0,-0.1).x,2.0,P(0,0,-0.1).z,0.45,cm);
    b.cyl(P(0,1.6,1.1),P(0,2.5,1.6),0.16,cm,{col:false});b.sph(P(0,0,1.85).x,2.55,P(0,0,1.85).z,0.25,cm,{s:[0.8,0.8,1.6]});}
  // dunes, the Nile with green banks and palms, Cairo beyond
  for(let i=0;i<30;i++){const [x,z]=ring(b,0,0,160,420,PI*0.55,PI*1.45);b.sph(x,-1,z,1,mat(0xd2b073),{s:[b.R(20,40),b.R(4,9),b.R(15,30)],ws:9,hs:5});}
  b.flat(170,0,40,1600,mat(0x3f7f8f,null,{po:2}));b.flat(170,0,80,1600,mat(0x5f9a45,null,{po:1}));
  for(let i=0;i<50;i++)b.tree(b.R(132,148)+(i%2?76:0),0,b.R(-400,400),'palm',b.R(0.9,1.3),false);
  b.city({n:420,at:rect(215,470,-380,380),w:[10,22],h:[6,32],types:['cairo','cairo','office'],y:()=>0});
  const mi=mat(0xe6dcc6);
  for(let i=0;i<22;i++){const x=b.R(220,460),z=b.R(-360,360),h=b.R(28,45);b.cyl(new V(x,0,z),new V(x,h,z),1.1,mi,{col:false,r2:0.8});
    b.lathe(x,h,z,[[1.4,0],[1.4,0.6],[0.01,3.5]],mi,{seg:8,col:false});}
  for(let i=0;i<12;i++){const x=b.R(220,460),z=b.R(-360,360),r=b.R(5,10);b.box(x,0,z,2.4*r,b.R(8,14),2.4*r,mat(0xd9c6a0),{col:false});}
  b.cyl(new V(250,0,-40),new V(250,95,-40),3.5,mat(0xc6b79a),{col:false,r2:2.5});b.lathe(250,95,-40,[[2.5,0],[5,3],[5,6],[2,8],[0.01,12]],mat(0xc6b79a),{seg:12,col:false});
  return {b,spawn:[12,0,52],focus:[0,12,0,16],R:130,fog:[90,480],far:700};
};

/* --- New York: the Statue of Liberty on its island, Manhattan across the water --- */
B.ny=()=>{
  const b=new Build(33),cu=mat(0x6aa88f),gr=mat(0xc7bba2),grass=mat(0x6aa64c,null,{po:1});
  b.ground(0x4b5f66,-3);b.water(-1.6,0x2d6684);
  b.lathe(0,-3,0,[[42,0],[42,3]],gr,{seg:40});b.disc(0,0,42,mat(0x6aa64c),{seg:40});b.lc(0,-3,0,[[42,0],[42,3]]);
  // eleven-pointed star fort
  const sh=new THREE.Shape();for(let i=0;i<22;i++){const a=i/22*2*PI,r=i%2?14:19;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(r,0);}
  const eg=new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:false});eg.rotateX(-PI/2);b.put(eg,mat(0xcabfa6));
  b.lc(0,0,0,[[14,0],[14,3]]);
  for(let i=0;i<11;i++){const a=(2*i+1)/22*2*PI,r=16.4;b.box(Math.cos(a)*r,0,-Math.sin(a)*r,4.6,3,3.4,gr,{col:true,yaw:a,tile:null});}
  // pedestal
  b.box(0,3,0,13,4,13,gr);b.box(0,7,0,9,6.4,9,gr);b.box(0,13.4,0,10.2,0.6,10.2,gr);b.box(0,14,0,7.6,1,7.6,gr);
  for(const s of[-1,1]){b.box(s*4.55,8.5,0,0.2,3.6,3,mat(0x9c917a),{col:false});b.box(0,8.5,s*4.55,3,3.6,0.2,mat(0x9c917a),{col:false});}
  // the statue (faces the visitors): robe, head, crown, torch arm and tablet
  const Y=15;
  b.lathe(0,Y,0,[[3,0],[2.9,2],[2.6,7],[2.3,11],[2.5,13],[2.2,14.2],[1.2,15],[0.75,15.5],[0.8,16.2],[1.25,16.6],[1.35,17.4],[1.2,18.2],[0.7,18.8],[0.01,19]],cu,{seg:16});
  b.box(0,Y+1.5,2.6,1.6,1.2,1,cu);
  const sp=new V(1.9,Y+14.3,0),el=new V(2.3,Y+17.5,0.2),hd=new V(2.1,Y+20.5,0.3);
  b.cyl(sp,el,0.55,cu);b.cyl(el,hd,0.5,cu);b.sph(hd.x,hd.y,hd.z,0.55,cu,{col:true});
  b.cyl(hd,new V(2.1,Y+21.7,0.3),0.35,cu);b.cyl(new V(2.1,Y+21.7,0.3),new V(2.1,Y+22.4,0.3),0.45,mat(0xc9a440),{r2:0.8});
  b.cyl(new V(2.1,Y+22.4,0.3),new V(2.1,Y+23.7,0.3),0.6,mat(0xffc94a,null,{basic:1}),{r2:0.03,col:false});
  const ls=new V(-1.9,Y+14,0),le=new V(-2.4,Y+11.4,0.9);b.cyl(ls,le,0.5,cu);b.cyl(le,new V(-2.1,Y+12.4,1.9),0.45,cu);
  b.box(-2.3,Y+10.2,1.7,0.6,3,2,cu);
  const hc=new V(0,Y+17.6,0);
  for(let k=0;k<7;k++){const t=(-75+k*25)*PI/180,d=new V(Math.sin(t)*Math.cos(0.45),Math.sin(0.45),Math.cos(t)*Math.cos(0.45));
    b.cyl(hc.clone().addScaledVector(d,1.15),hc.clone().addScaledVector(d,2.7),0.2,cu,{r2:0.03,seg:4});}
  b.lathe(0,Y+17.9,0,[[1.45,0],[1.45,0.35],[0.01,0.4]],cu,{seg:16,col:false});
  for(let i=0;i<24;i++){const a=i/24*2*PI,r=b.R(30,39);b.tree(Math.cos(a)*r,0,Math.sin(a)*r,'round',b.R(0.8,1.1));}
  b.disc(0,0,24,mat(0xd5ccb4,null,{po:1}),{seg:30});b.flat(0,30,6,14,mat(0xd5ccb4,null,{po:2}));
  // Manhattan, Jersey City and Brooklyn
  const land=mat(0x7b7d78);b.box(220,-3,-400,300,3.5,200,land,{col:false});b.box(-160,-3,-330,220,3.5,120,land,{col:false});b.box(420,-3,-150,140,3.5,320,land,{col:false});
  b.city({n:130,at:rect(85,360,-480,-310),w:[14,30],h:[30,150],types:['glass','glass','office','brick'],y:()=>0.5});
  b.city({n:50,at:rect(-260,-60,-380,-280),w:[14,26],h:[20,90],types:['glass','office'],y:()=>0.5});
  b.city({n:80,at:rect(360,480,-300,0),w:[10,22],h:[8,30],types:['brick','office'],y:()=>0.5});
  const g1=new THREE.CylinderGeometry(4.5*Math.SQRT2,10*Math.SQRT2,170,4,1);g1.rotateY(PI/4);g1.translate(140,85.5,-330);b.put(g1,mat(0xffffff,'glass'));
  b.cyl(new V(140,170,-330),new V(140,215,-330),0.8,mat(0xdddddd),{r2:0.2,col:false});
  const es=[[0,60,30],[60,25,22],[85,18,16],[103,10,10]];for(const [y,h,w] of es)b.box(240,y,-440,w,h,w*0.7,mat(0xffffff,'office'),{tile:TILE.office,roof:true,col:false});
  b.cyl(new V(240,113,-440),new V(240,140,-440),2,mat(0xc0c0c0),{r2:0.2,col:false});
  // Ellis Island and a ferry
  b.lathe(-95,-3,-45,[[20,0],[20,3.3]],gr,{seg:24});b.disc(-95,-45,20,mat(0x6aa64c),{seg:24,y:0.3});
  b.box(-95,0.3,-45,26,10,12,mat(0xffffff,'brick'),{tile:[10,10],roof:true});
  for(const s of[-1,1])for(const t of[-1,1]){b.box(-95+s*12,10.3,-45+t*5,2.4,4,2.4,mat(0xe8e2d6));b.lathe(-95+s*12,14.3,-45+t*5,[[1.5,0],[1.2,1.5],[0.01,2.6]],mat(0x7a8f8a),{seg:8});}
  b.box(28,-2.8,-34,5,2.4,16,mat(0xf2f2f2));b.box(28,-0.4,-34,4.2,2,10,mat(0x2c5a8c));b.box(28,1.6,-34,4.6,0.2,11,mat(0xf2f2f2));
  return {b,spawn:[0,0,30],focus:[0,24,0,9],R:48,groundH:()=>-3,fog:[120,700],far:900};
};

/* --- London: Big Ben, the Houses of Parliament, the Thames and the London Eye --- */
B.london=()=>{
  const b=new Build(44),go=mat(0xffffff,'gothic'),slate=mat(0x3f4b55),gold=mat(0xd4af37),gr=mat(0x3e6a52);
  b.ground(0x4c5a5e,-3);
  b.box(-339,-3,0,722,3,1400,mat(0x8e8a80));b.box(396,-3,0,608,3,1400,mat(0x8e8a80));
  b.flat(57,0,70,1400,mat(0x5b7682,null,{smooth:1}),{y:-1.4});
  b.flat(-12,0,12,1400,mat(0x55585a,null,{po:1}));b.flat(-30,30,26,26,mat(0x6fa64c,null,{po:1}));
  // Westminster Bridge
  b.box(57,-1.2,10,70,1.2,12,mat(0x6f8a7a));for(let x=29;x<90;x+=12)b.box(x,-3,10,2,1.8,11,mat(0xb9b2a3));
  for(const s of[-1,1])b.box(57,0,10+s*5.8,70,1,0.3,gr);
  // Elizabeth Tower (Big Ben)
  b.box(0,0,0,5,27,5,go,{tile:[2.5,4]});b.box(0,27,0,6,6.5,6,go,{tile:[3,3.25]});
  const cf=mat(0xffffff,'clock',{basic:1});
  for(const [nx,nz] of[[0,1],[0,-1],[1,0],[-1,0]]){const g=new THREE.CircleGeometry(2.45,32);g.rotateY(Math.atan2(nx,nz));g.translate(nx*3.03,30.2,nz*3.03);b.put(g,cf);}
  b.box(0,33.5,0,5.2,4,5.2,go,{tile:[2.6,4]});
  for(const sx of[-1,1])for(const sz of[-1,1])b.lathe(sx*2.8,33.5,sz*2.8,[[0.35,0],[0.01,2.5]],gold,{seg:6,col:false});
  b.hip(0,37.5,0,6.4,6.4,10,slate,{top:0.06,col:true});b.cyl(new V(0,47.5,0),new V(0,50,0),0.2,gold,{r2:0.05});
  // Palace of Westminster and Victoria Tower
  b.box(8,0,-90,24,15,160,go,{tile:[3,4]});b.box(8,15,-90,20,3,156,slate);
  for(let z=-12;z>=-168;z-=6)for(const x of[-3.6,19.6])b.lathe(x,15,z,[[0.4,0],[0.01,2.6]],mat(0xcdb386),{seg:6,col:false});
  b.lathe(8,18,-75,[[4,0],[4,10],[0.01,22]],go,{seg:8});
  b.box(6,0,-176,14,48,14,go,{tile:[3,4]});for(const sx of[-1,1])for(const sz of[-1,1])b.lathe(6+sx*6.5,48,-176+sz*6.5,[[0.6,0],[0.01,4]],mat(0xcdb386),{seg:6,col:false});
  b.cyl(new V(6,48,-176),new V(6,56,-176),0.12,mat(0xeeeeee),{col:false});b.box(7,54.5,-176,2,1.3,0.05,mat(0xc8102e),{col:false});
  // London Eye on the far bank
  const E=new V(128,27,10),RR=24,eye=mat(0xe8eef2),pod=mat(0xcfe8f2);
  const at=(r,a,dx=0)=>new V(E.x+dx,E.y+Math.sin(a)*r,E.z+Math.cos(a)*r);
  for(let k=0;k<48;k++){const a0=k/48*2*PI,a1=(k+1)/48*2*PI;b.cyl(at(RR,a0),at(RR,a1),0.45,eye);b.cyl(at(RR-2,a0),at(RR-2,a1),0.22,eye);
    if(k%2===0)b.cyl(at(RR,a0),at(RR-2,a0),0.12,eye,{col:false});if(k%3===0)b.cyl(E,at(RR-2,a0),0.07,eye,{col:false});}
  for(let k=0;k<32;k++){const a=k/32*2*PI,p=at(RR+1.6,a);const g=new THREE.CapsuleGeometry(0.9,1.8,3,8);g.rotateZ(PI/2);g.translate(p.x,p.y,p.z);b.put(g,pod);b.cap(p.clone().add(new V(-0.9,0,0)),p.clone().add(new V(0.9,0,0)),0.9);}
  b.cyl(new V(124,27,10),new V(141,27,10),1.2,eye);for(const s of[-1,1])b.cyl(new V(142,0,10+s*10),new V(140,27,10),0.8,eye);
  // red buses, phone boxes and a black cab
  for(const [x,z,yaw] of[[-14,22,0],[-10,-30,PI]]){b.box(x,0.4,z,2.5,4,10,mat(0xffffff,'bus'),{tile:[10,4.4],roof:true});
    for(const s of[-1,1])for(const t of[-1,1])b.cyl(new V(x+s*1.3,0.5,z+t*3.5),new V(x+s*1.1,0.5,z+t*3.5),0.5,mat(0x1d1d1d),{col:false,seg:10});}
  for(let i=0;i<3;i++){b.box(-20,0,30+i*1.6,1,2.5,1,mat(0xc8102e));b.box(-20,2.5,30+i*1.6,1.1,0.25,1.1,mat(0xc8102e));}
  b.box(-10,0.3,8,1.9,1.5,4.4,mat(0x1d1d1d));
  for(let i=0;i<12;i++)b.tree(-42+(i%4)*8,0,18+(i/4|0)*8,'round',1);
  // Westminster Abbey, the City: St Paul's, the Gherkin and the Shard
  b.box(-70,0,-60,15,22,70,go,{tile:[3,4]});for(const s of[-1,1])b.box(-70+s*5,0,-22,7,38,7,go,{tile:[3,4]});
  b.city({n:170,at:rect(-420,-40,-350,350),w:[16,34],h:[14,32],types:['portland','portland','brick','office'],avoid:(x,z)=>x>-90&&z>-110&&z<0,col:false});
  b.city({n:120,at:rect(165,480,-350,350),w:[16,34],h:[14,60],types:['glass','office','portland'],avoid:(x,z)=>x<160&&Math.abs(z-10)<30});
  b.lathe(300,25,260,[[14,0],[14,10],[13,14],[8,22],[0.01,26]],mat(0xc9c3b4),{seg:16,col:false});b.box(300,0,260,40,25,60,mat(0xffffff,'portland'),{tile:[12,12],roof:true,col:false});
  b.lathe(340,0,180,[[9,0],[13,30],[12,60],[7,80],[0.01,88]],mat(0x5f7d8f),{seg:14,col:false});
  const sh=new THREE.CylinderGeometry(0.5,26,170,4,1);sh.rotateY(PI/4);sh.translate(380,85,-120);b.put(sh,mat(0xa9c7d8));
  return {b,spawn:[-8,0,40],focus:[0,24,0,8],R:160,groundH:()=>-3,fog:[100,560],far:750};
};

/* --- Pisa: the leaning tower (you can walk round its galleries), cathedral and baptistery --- */
B.pisa=()=>{
  const b=new Build(55),mar=mat(0xf1ece0),mar2=mat(0xe2dccd),stripe=mat(0xffffff,'pisa');
  b.ground(0x7fb55a);
  b.flat(0,20,6,40,mat(0xe8e2d0,null,{po:1}));b.flat(-60,10,150,6,mat(0xe8e2d0,null,{po:1}));
  // the tower leans about 4 degrees
  b.m=new THREE.Matrix4().makeRotationZ(-0.07);
  b.lathe(0,0,0,[[4.3,0],[4.3,0.6],[0.01,0.6]],mar2,{seg:28});
  b.lathe(0,0.6,0,[[3.3,0],[3.3,5.4],[3.0,5.4],[3.0,26.4],[0.01,26.4]],mar,{seg:28});
  const FL=[6,9.4,12.8,16.2,19.6,23];
  for(let i=0;i<FL.length;i++){const y=FL[i],top=i<5?FL[i+1]:26.4;
    b.lathe(0,y,0,[[0.01,0],[3.9,0],[3.9,0.35],[0.01,0.35]],mar2,{seg:28});
    b.lathe(0,top-0.55,0,[[3.75,0],[3.75,0.55]],stripe,{seg:28,col:false});
    for(let k=0;k<16;k++){const a=k/16*2*PI;b.cyl(new V(Math.cos(a)*3.6,y+0.35,Math.sin(a)*3.6),new V(Math.cos(a)*3.6,top-0.55,Math.sin(a)*3.6),0.13,mar,{seg:6});}}
  b.lathe(0,26.4,0,[[0.01,0],[3.9,0],[3.9,0.35],[0.01,0.35]],mar2,{seg:28});
  b.lathe(0,26.75,0,[[2.5,0],[2.5,2.9],[0.01,2.9]],mar,{seg:20});
  for(let k=0;k<12;k++){const a=k/12*2*PI;b.cyl(new V(Math.cos(a)*2.9,26.75,Math.sin(a)*2.9),new V(Math.cos(a)*2.9,29.6,Math.sin(a)*2.9),0.12,mar);}
  b.lathe(0,29.6,0,[[0.01,0],[3.1,0],[3.1,0.3],[1.2,1.2],[0.01,1.3]],mar2,{seg:20});
  b.m=null;
  // cathedral, baptistery and the long cemetery wall
  b.box(-55,0,-5,62,20,14,stripe,{tile:[2.4,3.4]});b.box(-55,0,-5,62,13,26,stripe,{tile:[2.4,3.4]});b.box(-48,0,-5,16,18,50,stripe,{tile:[2.4,3.4]});
  b.lathe(-24,0,-5,[[7,0],[7,16],[0.01,16]],stripe,{seg:16});b.lathe(-48,20,-5,[[6,0],[6,4],[5.6,6.5],[4.3,9],[2.3,10.7],[0.01,11.3]],mar,{seg:18});
  b.box(-86.5,0,-5,1.5,25,28,stripe,{tile:[2.4,3.4]});
  b.hip(-55,20,-5,62,14,3,mat(0x9a6b4a),{top:0.6});
  b.lathe(-125,0,-5,[[17,0],[17,14],[15.5,14],[15.5,18],[11,22],[4,28],[2,30],[0.01,31]],stripe,{seg:28});
  b.box(-60,0,-42,110,9,12,mar);
  b.box(-60,0,-62,220,10,3,mat(0xb9875a));b.box(-170,0,0,3,10,124,mat(0xb9875a));
  // tourists holding the tower up
  for(const [x,z,c] of[[5,14,0xd94f4f],[8,16,0x3a86ff],[3,17,0xffbe0b]]){const m=mat(c),sk=mat(0xe0b08a);
    b.cyl(new V(x,0,z),new V(x,0.9,z),0.18,mat(0x2b3a55),{col:false});b.cyl(new V(x,0.9,z),new V(x,1.5,z),0.24,m,{col:false});
    b.sph(x,1.72,z,0.18,sk);b.cyl(new V(x,1.4,z),new V(x-0.6,1.75,z-0.2),0.06,sk,{col:false});b.cyl(new V(x,1.4,z),new V(x-0.6,1.85,z+0.2),0.06,sk,{col:false});}
  // the old town, Tuscan hills with cypresses
  b.city({n:300,at:b=>ring(b,-40,0,95,340),w:[8,16],h:[8,16],types:['ochre','cream','ochre'],roof:0xb5532f,roofH:2.5,avoid:(x,z)=>x>-180&&x<40&&z>-70&&z<45});
  for(let i=0;i<26;i++){const [x,z]=ring(b,0,0,380,520);b.sph(x,-6,z,1,mat(i%2?0x8aa85a:0x9cb469),{s:[b.R(60,110),b.R(20,40),b.R(50,90)],ws:10,hs:6});}
  for(let i=0;i<40;i++){const [x,z]=ring(b,0,0,60,200);if(x>-180&&x<40&&z>-70&&z<45)continue;b.tree(x,0,z,'cypress',b.R(1,1.5),false);}
  return {b,spawn:[6,0,40],focus:[1,15,0,8],R:140,fog:[90,480],far:700};
};

/* --- Rome: the Colosseum (walk in through a gate), the Arch of Constantine and the Forum --- */
B.rome=()=>{
  const b=new Build(66),trav=mat(0xd8c8a2),arch=mat(0xffffff,'arches');
  b.ground(0xa9a27a);b.disc(0,0,1,mat(0xc8bfa8,null,{po:1}),{s:[44,38],seg:48});
  const A=31,Bz=26,N=64,gate=k=>[15,16,31,32,47,48,63,0].includes(k);
  const ringW=(s,h,t,m,hf)=>{for(let k=0;k<N;k++){if(gate(k))continue;
    const a0=k/N*2*PI,a1=(k+1)/N*2*PI,p0=[A*s*Math.cos(a0),Bz*s*Math.sin(a0)],p1=[A*s*Math.cos(a1),Bz*s*Math.sin(a1)];
    const dx=p1[0]-p0[0],dz=p1[1]-p0[1],L=Math.hypot(dx,dz)+0.25,hh=hf?hf(k,(a0+a1)/2):h;
    b.box((p0[0]+p1[0])/2,0,(p0[1]+p1[1])/2,t,hh,L,m,{yaw:Math.atan2(dx,dz),tile:m===arch?[L,4]:null});}};
  ringW(1,16,2.2,arch,(k,a)=>a>3.5&&a<5.0?8+6*Math.abs(Math.sin(k*1.7)):16);
  ringW(0.9,13,2.4,trav);ringW(0.82,11,2.4,trav);ringW(0.74,8.5,2.4,trav);ringW(0.66,6,2.4,trav);ringW(0.6,3.2,1.2,mat(0xcbb994));
  b.disc(0,0,1,mat(0xd9c08a,null,{po:2}),{s:[A*0.58,Bz*0.58],seg:40});
  for(let i=0;i<5;i++)b.flat(-10+i*5,0,1.6,14,mat(0x6b5a44,null,{po:3}));
  // Arch of Constantine
  const ac=mat(0xe2d6bc),ax=34,az=40;
  for(const [x0,x1] of[[-7,-5.5],[-3.7,-2.1],[2.1,3.7],[5.5,7]])b.box(ax+(x0+x1)/2,0,az,x1-x0,12,5,ac);
  for(const s of[-1,1])b.box(ax+s*4.6,4.5,az,1.8,7.5,5,ac);b.box(ax,7.5,az,4.2,4.5,5,ac);b.box(ax,12,az,14,3.2,5,ac);
  for(const x of[-6.2,-2.9,2.9,6.2])b.cyl(new V(ax+x,0,az+2.7),new V(ax+x,9,az+2.7),0.35,ac);
  // the Forum: temple columns and fallen stones
  const fo=mat(0xd8cdb4);for(let i=0;i<8;i++)b.cyl(new V(-80+i*3,0,10),new V(-80+i*3,11,10),0.7,fo,{seg:10});
  for(const s of[-1,1])b.cyl(new V(-80+(s<0?0:21),0,6),new V(-80+(s<0?0:21),11,6),0.7,fo,{seg:10});
  b.box(-69.5,11,8,24,2,6,fo);for(let i=0;i<3;i++)b.cyl(new V(-60+i*3,0,-14),new V(-60+i*3,12,-14),0.65,fo,{seg:10});b.box(-57,12,-14,8,1.5,2,fo);
  for(let i=0;i<8;i++){const x=b.R(-95,-50),z=b.R(-25,30);b.cyl(new V(x,0.6,z),new V(x+b.R(-3,3),0.6,z+b.R(-3,3)),0.6,fo,{seg:10});}
  b.box(-95,0,-30,30,6,2,mat(0xb98a63));b.box(-110,0,-15,2,8,30,mat(0xb98a63));
  for(let i=0;i<30;i++){const [x,z]=ring(b,0,0,50,110);if(Math.abs(x)<12&&z>30)continue;b.tree(x,0,z,i%3?'pine':'cypress',b.R(1,1.4));}
  // Rome around: ochre houses, the white Vittoriano and St Peter's dome far away
  b.city({n:280,at:b=>ring(b,0,0,120,360),w:[10,20],h:[10,22],types:['ochre','cream','ochre'],roof:0xb5532f,roofH:2.5,avoid:(x,z)=>x<-110&&x>-200&&z<-40&&z>-120});
  b.box(-150,0,-80,70,22,20,mat(0xf2efe6));b.box(-150,22,-80,60,8,14,mat(0xffffff,'pisa'),{tile:[2.4,3.4]});for(const s of[-1,1])b.box(-150+s*28,30,-80,4,4,4,mat(0x3f4a3c));
  b.box(-380,0,-160,40,30,60,mat(0xe7dcc4));b.lathe(-380,30,-160,[[14,0],[14,12],[13,16],[9,24],[3,29],[0.01,30]],mat(0x8a9a9e),{seg:18,col:false});
  return {b,spawn:[0,0,52],focus:[0,8,0,22],R:140,fog:[90,480],far:700};
};

/* --- The Great Wall: a wall with stairs and watchtowers along mountain ridges --- */
B.wall=()=>{
  const b=new Build(77),wb=mat(0xffffff,'wallbrick');
  const xr=z=>22*(Math.cos(z/55)-1)+7*(Math.cos(z/19)-1),Hc=z=>15+8*Math.sin(z/40+0.6)+5*Math.sin(z/13+1.3);
  const H=(x,z)=>{const dx=x-xr(z);return Hc(z)*Math.exp(-((dx/32)**2))+Math.max(0,18*Math.sin(x/47+1)*Math.sin(z/53)+10*Math.sin(x/23)*Math.sin(z/29+2))*sst(30,80,Math.abs(dx));};
  b.terrain(H,640,160,(x,y,z,sl,c)=>{c.setHex(sl>0.9?0x8b8577:y>20?0x6b8f45:0x5b8a3a);if(sl<0.9&&Math.sin(x*0.13+z*0.21)>0.7)c.setHex(0xa8823a);});
  let spawnY=0;
  for(let i=0,z=-232;z<232;i++,z+=2.5){
    const z0=z,z1=z+2.5,x0=xr(z0),x1=xr(z1),xm=(x0+x1)/2,zm=(z0+z1)/2,dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz)+0.2,yaw=Math.atan2(dx,dz);
    const c=Math.cos(yaw),s=Math.sin(yaw),top=Math.round((Hc(zm)+5)*2)/2;
    let g=1e9;for(const l of[-3,0,3])for(const t of[-1.3,1.3])g=Math.min(g,H(xm+c*l+s*t,zm-s*l+c*t));g-=1;
    if(Math.abs(zm)<1.3)spawnY=top;
    const tower=i%24===12&&Math.abs(zm)>20;
    if(tower){b.box(xm,g,zm,8,top+4-g,8,wb,{yaw,tile:[2,1]});
      for(const [lx,lz,w,d] of[[3.8,0,0.4,8],[-3.8,0,0.4,8],[0,3.8,8,0.4],[0,-3.8,8,0.4]])b.box(xm+c*lx+s*lz,top+4,zm-s*lx+c*lz,w,1,d,wb,{yaw});
      if(i%48===12)b.hip(xm,top+5,zm,5,5,2.5,mat(0x6b3a2a),{yaw});
      continue;}
    b.box(xm,g,zm,5,top-g,L,wb,{yaw,tile:[2,1]});
    for(const lx of[-2.3,2.3]){b.box(xm+c*lx,top,zm-s*lx,0.45,1,L,wb,{yaw});
      for(const lz of[-0.62,0.62])b.box(xm+c*lx+s*lz,top+1,zm-s*lx+c*lz,0.45,0.55,0.6,wb,{yaw,col:false});}
  }
  for(let i=0;i<260;i++){const x=b.R(-300,300),z=b.R(-300,300);if(Math.abs(x-xr(z))<10)continue;const y=H(x,z);b.tree(x,y-0.2,z,'round',b.R(0.6,1),false);}
  b.peaks(28,330,470,60,150,[0x7d93a6,0x8aa0b3,0x94a9ba]);
  return {b,spawn:[0,spawnY,0],focus:[xr(-40),Hc(-40)+6,-40,10],R:230,groundH:H,fog:[60,430],far:650};
};

/* --- Sydney: the Opera House shells, and the Harbour Bridge you can climb --- */
B.sydney=()=>{
  const b=new Build(88),gran=mat(0xc9a98a),steel=mat(0x8a9298),tile=mat(0xffffff,'tiles',{ds:1}),glassM=mat(0x6b5a3a,null,{ds:1,op:0.75});
  b.ground(0x3d5560,-3);b.water(-1.2,0x2f7ea3);
  const pav=mat(0xb9b2a4);b.box(0,-3,330,1400,3,540,pav);b.box(0,-3,2.5,52,3,115,pav);b.box(0,-3,-385,1400,3,430,mat(0x8b8f7c));
  b.flat(160,155,260,170,mat(0x6aa64c,null,{po:1}));b.flat(0,-300,1400,250,mat(0x6a9a4f,null,{po:1}));
  // podium and the monumental steps
  b.box(0,0,-20,46,5,60,gran);for(let k=0;k<9;k++)b.box(0,0,10.6+1.2*k,40,4.5-0.5*k,1.2,gran);
  const shell=(x,z,w,h,d,yaw,tilt)=>{
    b.m=new THREE.Matrix4().compose(new V(x,5,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,yaw,0,'YXZ')),new V(w,h,d));
    b.put(new THREE.SphereGeometry(1,16,10,0,PI,0,PI/2),tile);b.put(new THREE.CircleGeometry(1,16,0,PI),glassM);
    const P=(ph,th)=>new V(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));
    for(let i=0;i<=6;i++){const ph=i/6*PI;for(let j=0;j<5;j++)b.cap(P(ph,PI/2-j/5*PI/2),P(ph,PI/2-(j+1)/5*PI/2),0.45);}
    for(let i=0;i<6;i++)b.cap(P(i/6*PI,PI/4),P((i+1)/6*PI,PI/4),0.4);
    b.m=null;};
  for(const [gx,sc] of[[-10,1],[10,0.86]]){
    shell(gx,-6,7*sc,12*sc,9*sc,0,0.12);shell(gx,-16,8*sc,16*sc,11*sc,0,0.12);shell(gx,-27,8.5*sc,20*sc,12*sc,0,0.12);shell(gx,4,5*sc,7*sc,5*sc,PI,0.1);}
  shell(0,-44,5,8,5,0,0.1);
  // Harbour Bridge: two steel arches, a deck in the middle, granite pylons at both ends
  const BX=-140,C=-55,S=95,yl=s=>4+36*(1-s*s),yu=s=>16+27*(1-s*s),NP=24;
  for(const side of[-10,10]){for(let i=0;i<NP;i++){const s0=-1+2*i/NP,s1=-1+2*(i+1)/NP,x=BX+side;
    const L0=new V(x,yl(s0),C+s0*S),L1=new V(x,yl(s1),C+s1*S),U0=new V(x,yu(s0),C+s0*S),U1=new V(x,yu(s1),C+s1*S);
    b.cyl(L0,L1,0.6,steel);b.cyl(U0,U1,0.5,steel);b.cyl(L0,U0,0.3,steel);b.cyl(i%2?L0:U0,i%2?U1:L1,0.25,steel);
    if(yl(s0)>16.5)b.cyl(L0,new V(x,15.2,L0.z),0.15,steel);
    if(i%2===0)b.cyl(U0,new V(BX-side,yu(s0),U0.z),0.3,steel);}
    b.cyl(new V(BX+side,yl(1),C+S),new V(BX+side,yu(1),C+S),0.3,steel);}
  b.box(BX,14,-55-50,18,1.2,230,mat(0x6e767c));for(const s of[-1,1])b.box(BX+s*8.8,15.2,-105,0.3,1,230,steel);
  for(const zc of[40,-150])for(const s of[-1,1])b.box(BX+s*12.5,-3,zc,8,33,12,gran);
  for(const z of[70,90])for(const s of[-1,1])b.box(BX+s*7,0,z,2.5,14,2.5,gran);
  for(let k=0;k<13;k++)b.box(BX,0,112+2*k,16,13-k,2,gran);
  for(const z of[-175,-190])for(const s of[-1,1])b.box(BX+s*7,0,z,2.5,14,2.5,gran);
  b.cyl(new V(BX,43.5,C),new V(BX,48,C),0.08,steel,{col:false});b.box(BX+0.7,46.8,C,1.4,0.9,0.05,mat(0x1f3c88),{col:false});
  // the city, the botanic garden, the north shore and two ferries
  b.city({n:120,at:rect(-330,-55,90,330),w:[16,30],h:[25,120],types:['glass','glass','office'],avoid:(x,z)=>x>-165&&x<-115});
  b.city({n:16,at:rect(-60,-25,62,90),w:[8,14],h:[6,12],types:['office']});
  for(let i=0;i<70;i++)b.tree(b.R(40,280),0,b.R(75,235),'round',b.R(1,1.5));
  b.city({n:170,at:rect(-420,420,-430,-185),w:[8,14],h:[5,9],types:['cream','brick'],roof:0xa64b2a,roofH:2.5,avoid:(x,z)=>Math.abs(x-BX)<16});
  for(const [fx,fz] of[[-50,20],[-75,-10]]){b.box(fx,-1.6,fz,4,1.8,13,mat(0x2f6b3a));b.box(fx,0.2,fz,3.4,2,9,mat(0xe9dfb8));b.box(fx,2.2,fz,3.8,0.2,10,mat(0x2f6b3a));}
  return {b,spawn:[0,0,42],focus:[-10,12,-15,16],R:230,groundH:()=>-3,fog:[100,560],far:750};
};

/* --- Rio de Janeiro: Christ the Redeemer on the summit, the city and Sugarloaf far below --- */
B.rio=()=>{
  const b=new Build(99),soap=mat(0xe9e6dc);
  const mts=[[150,-260,68,28,3],[112,-232,30,22,2.5],[-250,-190,85,45,1.8],[-150,230,165,90,1.6],[110,170,95,70,1.6],[-40,-330,40,40,2],[260,60,60,60,2]];
  const zc=x=>-150-25*Math.sin(x/70);
  const H=(x,z)=>{const d=Math.hypot(x,z);if(d<18)return 0;
    let h=-125+125*Math.exp(-Math.pow((d-18)/38,1.4));
    for(const m of mts){const e=-125+m[2]*Math.exp(-Math.pow(Math.hypot(x-m[0],z-m[1])/m[3],m[4]));if(e>h)h=e;}
    let base=x>230&&z<120?-128:lerp(-128,-118,sst(zc(x)-6,zc(x)+6,z));
    const lg=Math.hypot(x+70,z+95);if(lg<38)base=Math.min(base,lerp(-124,-118,sst(28,38,lg)));
    return Math.max(h,base);};
  b.terrain(H,900,180,(x,y,z,sl,c)=>{const d=Math.hypot(x,z);
    if(d<19)c.setHex(0xa9a497);else if(y<-120.5)c.setHex(0xd8c99a);else if(y<-116&&z-zc(x)<12)c.setHex(0xeadcaa);
    else if(y<-112)c.setHex(0xb9b4aa);else if(sl>1.4)c.setHex(0x7f7a70);else c.setHex(Math.sin(x*0.07)*Math.sin(z*0.09)>0.3?0x2c5e2a:0x3a7a33);});
  b.water(-120,0x2f86b0,1200);
  // the summit: railing round the edge, pedestal with a chapel, the statue with open arms
  for(let k=0;k<36;k++){const a0=k/36*2*PI,a1=(k+1)/36*2*PI,r=17.6,x0=Math.cos(a0)*r,z0=Math.sin(a0)*r,x1=Math.cos(a1)*r,z1=Math.sin(a1)*r;
    const rl=mat(0xd8d2c4);b.cyl(new V(x0,0,z0),new V(x0,1.05,z0),0.06,rl);b.cyl(new V(x0,1.05,z0),new V(x1,1.05,z1),0.07,rl);b.cyl(new V(x0,0.5,z0),new V(x1,0.5,z1),0.04,rl);}
  b.box(0,0,0,6,8,6,mat(0xcfcac0));b.box(0,0,3.02,1.6,2.6,0.1,mat(0x5a4632),{col:false});
  b.lathe(0,8,0,[[1.9,0],[1.75,2],[1.5,5],[1.4,8],[1.65,10.5],[1.75,12],[1.3,12.9],[0.55,13.2],[0.6,13.6],[0.78,14.2],[0.62,15],[0.01,15.25]],soap,{seg:12});
  for(const s of[-1,1]){b.cyl(new V(s*1.2,19.9,0),new V(s*7.2,20.1,0),0.55,soap,{r2:0.38});b.sph(s*7.5,20.1,0,0.42,soap,{col:true});
    b.box(s*3.4,17.6,0,3.2,2.5,0.7,soap);}
  // clouds drifting below the summit
  const cl=mat(0xffffff,null,{op:0.85});
  for(let i=0;i<14;i++){const [x,z]=ring(b,0,0,70,320),y=b.R(-70,-30);for(let k=0;k<4;k++)b.ico(x+b.R(-12,12),y+b.R(-2,3),z+b.R(-8,8),b.R(6,11),cl,[1.3,0.6,1]);}
  // the city by the beaches, Maracanã and the cable car to Sugarloaf
  b.city({n:900,at:rect(-330,330,-260,120),w:[8,18],h:[5,32],types:['rio','rio','cream','office'],y:(x,z)=>H(x,z)-1,
    avoid:(x,z)=>{const h=H(x,z);return h<-119.5||h>-112||Math.hypot(x+70,z+95)<42;}});
  b.lathe(-200,-118,120,[[30,0],[30,6],[24,7]],mat(0xdcdcdc),{seg:24,col:false});b.disc(-200,120,24,mat(0x4f9a3a),{y:-117.5,seg:24});
  b.cyl(new V(112,H(112,-232)+1,-232),new V(150,H(150,-260)+1,-260),0.08,mat(0x333333),{col:false});b.box(131,H(112,-232)-6,-246,2,2,2.6,mat(0xd94f4f),{col:false});
  return {b,spawn:[0,0,12.5],focus:[0,16,0,8],R:400,groundH:H,fog:[150,820],far:950};
};

/* --- Agra: the Taj Mahal at the end of the long pool, with its four minarets --- */
B.taj=()=>{
  const b=new Build(111),mar=mat(0xf3efe7),red=mat(0xffffff,'redstone'),gold=mat(0xd4af37),edge=mat(0xe8e0d0);
  b.ground(0x6fa64c);
  b.flat(0,62,6,66,mat(0x5d8fa8,null,{po:2}));b.flat(0,62,120,5,mat(0x5d8fa8,null,{po:2}));
  for(const s of[-1,1]){b.flat(s*6,62,4.4,66,mat(0xe8e0d0,null,{po:1}));b.box(s*3.3,0,62,0.6,0.4,66,edge);}
  b.box(0,0,62,10,0.8,10,mar);
  for(let z=31;z<=93;z+=5)for(const s of[-1,1])b.tree(s*10,0,z,'cypress',1.2,false);
  for(let x=-55;x<=55;x+=6)if(Math.abs(x)>8)for(const s of[-1,1])b.tree(x,0,62+s*4.5,'cypress',1.1,false);
  // riverside terrace, the white plinth, the main tomb
  b.box(0,0,0,130,1.5,64,mat(0xb3644a));b.box(0,1.5,0,46,5,46,mar);
  const Y=6.5,oc=new THREE.CylinderGeometry(15.15,15.15,18,8,1);oc.rotateY(PI/8);oc.translate(0,Y+9,0);b.put(oc,mar);b.lc(0,Y,0,[[14.6,0],[14.6,18]]);
  for(let i=0;i<8;i++){const a=i/8*2*PI,big=i%2===0,g=new THREE.PlaneGeometry(big?10.5:9.5,big?16:15);
    g.translate(0,0,14.04);g.rotateY(a);g.translate(0,Y+9,0);b.put(g,mat(0xffffff,big?'iwan':'iwan2'));}
  b.lathe(0,Y+18,0,[[7.2,0],[7.2,4.5]],mar,{seg:24});
  b.lathe(0,Y+22.5,0,[[7.4,0],[8.6,2],[9.4,4.5],[9.3,7],[8.2,10],[6,13],[3.2,15.5],[1.2,17],[0.5,18],[0.01,18.4]],mar,{seg:24});
  b.cyl(new V(0,Y+40.8,0),new V(0,Y+44.5,0),0.25,gold);b.sph(0,Y+42,0,0.5,gold);
  const chh=(x,y,z,r,hp)=>{for(let k=0;k<6;k++){const a=k/6*2*PI;b.cyl(new V(x+Math.cos(a)*r*0.8,y,z+Math.sin(a)*r*0.8),new V(x+Math.cos(a)*r*0.8,y+hp,z+Math.sin(a)*r*0.8),0.15*r,mar);}
    b.lathe(x,y+hp,z,[[r*1.1,0],[r*1.15,r*0.4],[r,r*0.9],[r*0.6,r*1.3],[0.01,r*1.6]],mar,{seg:12});b.cyl(new V(x,y+hp+r*1.55,z),new V(x,y+hp+r*2.2,z),0.06*r+0.05,gold,{col:false});};
  for(const sx of[-1,1])for(const sz of[-1,1])chh(sx*9.5,Y+18,sz*9.5,2,3);
  // minarets with three balconies each
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*21,z=sz*21;
    b.lathe(x,Y,z,[[1.8,0],[1.65,9],[2.5,9],[2.5,9.5],[1.6,9.5],[1.5,18],[2.4,18],[2.4,18.5],[1.45,18.5],[1.35,26],[2.3,26],[2.3,26.5],[1.3,26.5],[1.3,28]],mar,{seg:12});
    chh(x,Y+28,z,1.4,2.2);}
  // red sandstone mosque and its twin, the great gate, the garden walls
  for(const s of[-1,1]){b.box(s*45,1.5,0,14,10,38,red,{tile:[6,6]});for(const z of[-11,0,11])b.lathe(s*45,11.5,z,[[3,0],[3.4,1.2],[2.8,3],[1.2,4.4],[0.01,5]],mar,{seg:12});}
  b.box(0,0,110,32,21,14,red,{tile:[6,6]});for(const s of[-1,1]){const g=new THREE.PlaneGeometry(11,16);if(s>0)g.rotateY(PI);g.translate(0,9,110-s*7.05);b.put(g,mat(0xffffff,'iwan'));}
  for(let i=0;i<11;i++)b.lathe(-14+i*2.8,21,110,[[1,0],[1.1,0.4],[0.9,0.9],[0.01,1.6]],mar,{seg:8,col:false});
  for(const s of[-1,1]){b.lathe(s*16,0,110,[[2.6,0],[2.6,24]],red,{seg:8});b.lathe(s*16,24,110,[[2.2,0],[2.3,0.8],[1.8,2],[0.01,3]],mar,{seg:10});}
  for(const s of[-1,1])b.box(s*70,0,39,2,6,142,red,{tile:[6,6]});b.box(-42.5,0,110,53,6,2,red,{tile:[6,6]});b.box(42.5,0,110,53,6,2,red,{tile:[6,6]});
  // the Yamuna river behind, Agra around
  b.flat(0,-95,1400,120,mat(0x6d8f8a,null,{po:1}));b.flat(0,-250,1400,190,mat(0xc9b48a,null,{po:1}));
  b.city({n:240,at:b=>ring(b,0,30,130,380),w:[8,18],h:[6,16],types:['cairo','cream','ochre'],avoid:(x,z)=>z<-30});
  for(let i=0;i<60;i++){const x=b.R(-400,400),z=b.R(-330,-170);b.tree(x,0,z,'round',b.R(1,1.6),false);}
  return {b,spawn:[0,0,88],focus:[0,25,0,16],R:120,fog:[90,480],far:700};
};

const PLACES=[
  {key:'paris',name:'Eiffeltornet',sub:'Paris, Frankrike',fact:'Byggt 1889, 330 meter högt'},
  {key:'giza',name:'Pyramiderna',sub:'Giza, Egypten',fact:'Över 4 500 år gamla'},
  {key:'ny',name:'Frihetsgudinnan',sub:'New York, USA',fact:'En gåva från Frankrike 1886'},
  {key:'london',name:'Big Ben',sub:'London, England',fact:'Klockan Big Ben väger 13,7 ton'},
  {key:'pisa',name:'Lutande tornet',sub:'Pisa, Italien',fact:'Lutar nästan 4 grader'},
  {key:'rome',name:'Colosseum',sub:'Rom, Italien',fact:'Invigt år 80, 50 000 åskådare'},
  {key:'wall',name:'Kinesiska muren',sub:'Kina',fact:'Över 20 000 km lång'},
  {key:'sydney',name:'Operahuset',sub:'Sydney, Australien',fact:'Invigt 1973 · klättra på bron!'},
  {key:'rio',name:'Kristusstatyn',sub:'Rio de Janeiro, Brasilien',fact:'Står på berget Corcovado, 700 m'},
  {key:'taj',name:'Taj Mahal',sub:'Agra, Indien',fact:'Vit marmor, byggt 1632–1653'},
];
function build(key){
  const info=PLACES.find(p=>p.key===key),p=B[key]();p.b.finish();
  return {key,g:p.b.g,col:p.b.col,spawn:p.spawn,focus:p.focus,R:p.R,fog:p.fog||[90,480],far:p.far||700,groundH:p.groundH||null,...info};
}
return {PLACES,build};
}
