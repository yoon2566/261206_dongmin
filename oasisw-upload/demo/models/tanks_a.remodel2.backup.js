// tanks_a.js — 전차·기갑 유닛 3D 모델 (remaining-units.json cat==='tank' 앞 42종)
// three.js r160, 원시 도형만 사용(외부 모델·웹 텍스처 없음). 1칸=1, 발자국 ≤0.9, 지면 y=0, 앞=−Z.
// 헬퍼는 battlefield3d.html 에서 복사·확장(자립형 모듈).
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// ═════════ 공통 유틸 ═════════
const PI=Math.PI,Z=PI/2;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const _e=new THREE.Euler(),_q=new THREE.Quaternion();
function mat4(p=[0,0,0],r=[0,0,0],s=1){if(typeof s==='number')s=[s,s,s];r=r||[0,0,0];_e.set(r[0]||0,r[1]||0,r[2]||0,r[3]||'XYZ');_q.setFromEuler(_e);return new THREE.Matrix4().compose(V(p[0],p[1],p[2]),_q,V(s[0],s[1],s[2]))}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function std(color,rough=.8,metal=0,extra={}){const m=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});m.envMapIntensity=.5;return m}
const GC=new Map();const gc=(k,f)=>{if(!GC.has(k))GC.set(k,f());return GC.get(k)};
const boxG=()=>gc('box',()=>new THREE.BoxGeometry(1,1,1));
const cylG=(s=16)=>gc('cyl'+s,()=>new THREE.CylinderGeometry(1,1,1,s));
const sphG=()=>gc('sph',()=>new THREE.SphereGeometry(1,14,10));
const planeG=()=>gc('plane',()=>new THREE.PlaneGeometry(1,1));
const halfCylG=()=>gc('hcyl',()=>new THREE.CylinderGeometry(1,1,1,16,1,false,-PI/2,PI));
const rbox=(w,h,d,r)=>gc(`rb${w},${h},${d},${r}`,()=>new RoundedBoxGeometry(w,h,d,1,r??Math.min(w,h,d)*.18));
const torusG=(r,t,arc=PI*2)=>gc(`to${r},${t},${arc}`,()=>new THREE.TorusGeometry(r,t,8,24,arc));
const latheG=(pts,seg=24)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg);

const KEEP=['position','normal','uv'];
function boxUV(g,su,sv){const p=g.attributes.position,uv=g.attributes.uv,a=V(),b=V(),c=V(),n=V();
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.subVectors(c,b).cross(a.clone().sub(b));
  const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
  for(let k=0;k<3;k++){const x=p.getX(i+k),y=p.getY(i+k),z=p.getZ(i+k);let u,v;if(ay>=ax&&ay>=az){u=x;v=z}else if(ax>=az){u=z;v=y}else{u=x;v=y}uv.setXY(i+k,u*su,v*sv)}}}
// 같은 머티리얼끼리 하나의 메시로 병합
class Batch{
 constructor(){this.m=new Map();this.st=[new THREE.Matrix4()]}
 get cur(){return this.st[this.st.length-1]}
 tf(m,fn){this.st.push(this.cur.clone().multiply(m));fn();this.st.pop()}
 add(geo,mat,p,r,s){this.addM(geo,mat,mat4(p,r,s))}
 addM(geo,mat,m){const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(this.cur.clone().multiply(m));
  for(const k of Object.keys(g.attributes))if(!KEEP.includes(k))g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();
  if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  const ub=mat.userData.uvBox;if(ub)boxUV(g,ub[0],ub[1]);
  if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g)}
 build(cast=true,recv=true){const grp=new THREE.Group();for(const[mat,gs]of this.m){const mesh=new THREE.Mesh(mergeGeometries(gs),mat);mesh.castShadow=cast&&!mat.transparent;mesh.receiveShadow=recv;grp.add(mesh)}return grp}
}
const bx=(b,m,w,h,d,p,r,round=true)=>round?b.add(rbox(w,h,d),m,p,r):b.add(boxG(),m,p,r,[w,h,d]);
const cyl=(b,m,r,h,p,rot,seg=16)=>b.add(cylG(seg),m,p,rot,[r,h,r]);
const sph=(b,m,r,p,s=[1,1,1])=>b.add(sphG(),m,p,[0,0,0],[r*s[0],r*s[1],r*s[2]]);
function seg(b,m,a,c,r){const d=c.clone().sub(a),len=d.length();const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());b.addM(gc(`cap${r},${len.toFixed(3)}`,()=>new THREE.CapsuleGeometry(r,len,3,10)),m,new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5),q,V(1,1,1)))}
// 옆면 윤곽(z,y)을 x방향 압출 → 경사 장갑 차체
function sideExtrude(pts,width,bev=.06){const s=new THREE.Shape(pts.map(([z,y])=>new THREE.Vector2(z,y)));const d=width-2*bev;const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:6});g.rotateY(-Math.PI/2);g.translate(d/2,0,0);return g}
// 윗면 윤곽(x,z)을 위로 압출 → 포탑·선체
function topExtrude(pts,h,bev=.06){const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));const d=Math.max(.001,h-2*bev);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:6});g.rotateX(-Math.PI/2);g.translate(0,bev,0);return g}
function barrelG(prof){const g=latheG(prof,18);g.rotateX(-Math.PI/2);return g} // +y → -z(앞)
function arcPts(cz,cy,rz,ry,a0,a1,n=7){const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*PI/180;o.push([cz+rz*Math.cos(a),cy+ry*Math.sin(a)])}return o}

// ═════════ 캔버스 텍스처 ═════════
function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
function tex(c,srgb=true,rep=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function camoTex(base,cols,seed,blob=1){const[c,g]=canvas(256);const R=rng(seed);g.fillStyle=base;g.fillRect(0,0,256,256);
 for(const col of cols){g.fillStyle=col;for(let i=0;i<13;i++){const cx=R()*256,cy=R()*256,n=4+(R()*5|0);for(let j=0;j<n;j++){const x=cx+(R()-.5)*55*blob,y=cy+(R()-.5)*34*blob,rx=(9+R()*20)*blob,ry=(6+R()*12)*blob,a=R()*Math.PI;
  for(const ox of[-256,0,256])for(const oy of[-256,0,256]){g.beginPath();g.ellipse(x+ox,y+oy,rx,ry,a,0,Math.PI*2);g.fill()}}}}
 const id=g.getImageData(0,0,256,256),d=id.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*16;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0);return tex(c)}
function starPath(g,cx,cy,ro,ri,rot=-Math.PI/2){g.beginPath();for(let i=0;i<10;i++){const r=i%2?ri:ro,a=rot+i*Math.PI/5;g[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath()}
// 국적 표식 텍스처
function markTex(k){const[c,g]=canvas(128);const disc=(r,col)=>{g.fillStyle=col;g.beginPath();g.arc(64,64,r,0,7);g.fill()};
 switch(k){
 case 'nato':disc(58,'#1f4fa8');g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(64,64,58,0,7);g.stroke();g.fillStyle='#fff';starPath(g,64,67,44,17);g.fill();break;
 case 'us':g.strokeStyle='#eeeee4';g.lineWidth=7;g.beginPath();g.arc(64,64,56,0,7);g.stroke();g.fillStyle='#eeeee4';starPath(g,64,67,50,19);g.fill();break;
 case 'nva':disc(58,'#c4271f');g.fillStyle='#f2c230';starPath(g,64,68,46,18);g.fill();break;
 case 'kpa':disc(60,'#c4271f');disc(51,'#f4f1e8');g.fillStyle='#c4271f';starPath(g,64,68,48,19);g.fill();break;
 case 'pla':g.fillStyle='#f2c230';starPath(g,64,68,62,25);g.fill();g.fillStyle='#c4271f';starPath(g,64,68,52,21);g.fill();g.fillStyle='#f2c230';g.font='bold 26px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('八一',64,72);break;
 case 'japan':g.fillStyle='#3a2a10';starPath(g,64,68,62,25);g.fill();g.fillStyle='#e8b830';starPath(g,64,68,54,22);g.fill();break;
 case 'rok':disc(60,'#f4f1e8');g.fillStyle='#c4271f';g.beginPath();g.arc(64,64,48,PI,0);g.fill();g.fillStyle='#1f3f98';g.beginPath();g.arc(64,64,48,0,PI);g.fill();
  g.fillStyle='#c4271f';g.beginPath();g.arc(88,64,24,0,7);g.fill();g.fillStyle='#1f3f98';g.beginPath();g.arc(40,64,24,0,7);g.fill();break;
 case 'bw':g.fillStyle='#f4f1e8';g.fillRect(12,46,104,36);g.fillRect(46,12,36,104);g.fillStyle='#111';g.fillRect(20,53,88,22);g.fillRect(53,20,22,88);break;
 case 'fr':disc(58,'#1f3f98');disc(40,'#f4f1e8');disc(21,'#c4271f');break;
 case 'uk':{g.save();g.beginPath();g.rect(0,30,128,68);g.clip();g.fillStyle='#1d3d8f';g.fillRect(0,30,128,68);g.strokeStyle='#fff';g.lineWidth=14;g.beginPath();g.moveTo(0,30);g.lineTo(128,98);g.moveTo(128,30);g.lineTo(0,98);g.stroke();
  g.strokeStyle='#c4271f';g.lineWidth=5;g.stroke();g.fillStyle='#fff';g.fillRect(0,53,128,22);g.fillRect(53,30,22,68);g.fillStyle='#c4271f';g.fillRect(0,58,128,12);g.fillRect(58,30,12,68);g.restore();break}
 case 'pl':g.fillStyle='#c4271f';g.fillRect(14,14,100,100);g.fillStyle='#f4f1e8';g.fillRect(18,18,46,46);g.fillRect(64,64,46,46);g.fillStyle='#c4271f';g.fillRect(64,18,46,46);g.fillRect(18,64,46,46);break;
 case 'cs':{const sec=(a0,a1,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(64,64);g.arc(64,64,58,a0,a1);g.closePath();g.fill()};sec(PI*.5,PI*1.1666,'#1f3f98');sec(PI*1.1666,PI*1.8333,'#f4f1e8');sec(PI*1.8333,PI*2.5,'#c4271f');break}
 default:/* warsaw, su */g.fillStyle='#fff';starPath(g,64,68,62,25);g.fill();g.fillStyle='#c4271f';starPath(g,64,68,50,20);g.fill();
 }return tex(c,true,false)}

// ═════════ 진영·국적 도색 체계 ═════════
const SCH={
 nato:{c:['#56613a',['#3d4829','#66553a','#23261c'],1,1],dark:0x2f3527,mark:'nato',canvas:0x6b6a4a,uni:0x5b6141,helm:0x4d5636,nato:true},
 warsaw:{c:['#a08d5f',['#7d6b45','#5f5b39','#3b3427'],2,1],dark:0x3b3427,mark:'warsaw',canvas:0x857552,uni:0x8f8358,helm:0x5b6440},
 us:{c:['#4c5329',['#454b25','#535a2e'],11,1.6],dark:0x2c3019,mark:'us',canvas:0x5f5f3e,uni:0x50532f,helm:0x454b28,nato:true},
 nva:{c:['#4a5532',['#3f4a2a','#56603a'],12,1.2],dark:0x2a3020,mark:'nva',canvas:0x6a6a48,uni:0x55603e,helm:0x7a7550},
 kpa:{c:['#4f5b35',['#47522f','#56603a'],13,1.5],dark:0x2c3320,mark:'kpa',canvas:0x6e6a48,uni:0x6a6440,helm:0x4f5b35},
 pla:{c:['#58623c',['#4f5935','#606a42'],14,1.5],dark:0x30361f,mark:'pla',canvas:0x6e6c48,uni:0x5a6640,helm:0x58623c},
 japan:{c:['#8d7b52',['#4c5a34','#5e4430'],15,1.4],dark:0x3a3324,mark:'japan',canvas:0x8a7a52,uni:0x7a6c42,helm:0x6a6040,stripe:0xd8b23a},
 rok:{c:['#4c5329',['#43491f','#545b2f'],16,1.6],dark:0x2c3019,mark:'rok',canvas:0x5f5f3e,uni:0x50532f,helm:0x454b28,nato:true},
 bw_od:{c:['#5b5a3c',['#535337','#62613f'],17,1.6],dark:0x30301f,mark:'bw',canvas:0x5f5d40,uni:0x5f5d40,helm:0x4f4e35,nato:true},
 bw3:{c:['#4d5536',['#5b4732','#1f201a'],18,1.4],dark:0x2b2f20,mark:'bw',canvas:0x5f5d40,uni:0x5f5d40,helm:0x4f4e35,nato:true},
 fr:{c:['#59593b',['#525235','#606040'],19,1.6],dark:0x30301f,mark:'fr',canvas:0x666448,uni:0x5d5c40,helm:0x4f4e35,nato:true},
 fr3:{c:['#5a5b3c',['#6a5236','#22231c'],20,1.3],dark:0x2b2c1f,mark:'fr',canvas:0x666448,uni:0x5d5c40,helm:0x4f4e35,nato:true},
 uk:{c:['#4b5336',['#1d1f19'],21,1.5],dark:0x262a1c,mark:'uk',canvas:0x5f5f45,uni:0x5a5c40,helm:0x4b5336,nato:true},
 pl:{c:['#4b5631',['#3f4a2a','#56603a'],22,1.3],dark:0x2a3020,mark:'pl',canvas:0x6a6a48,uni:0x5a6040,helm:0x4b5631},
 cs:{c:['#4f5a36',['#45502f','#5b5a3a'],23,1.2],dark:0x2c3320,mark:'cs',canvas:0x6a6a48,uni:0x5a6040,helm:0x4f5a36},
 su:{c:['#56623a',['#4d5833','#5e6a40'],24,1.6],dark:0x2f361f,mark:'su',canvas:0x6e6a48,uni:0x6a6a45,helm:0x56623a},
};
const FC=new Map();
function fac(key){if(FC.has(key))return FC.get(key);const s=SCH[key]||SCH.nato;
 const camo=std(0xffffff,.78,.08,{map:camoTex(s.c[0],s.c[1],s.c[2],s.c[3])});camo.userData.uvBox=[.3,.3];
 const decal=new THREE.MeshStandardMaterial({map:markTex(s.mark),transparent:true,alphaTest:.4,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide});
 const flagCol={nato:0x2f6fd0,us:0xd8d8d0,rok:0xf0f0e8,bw:0x111111,fr:0x1f3f98,uk:0x1d3d8f,pl:0xc4271f,cs:0x1f3f98,japan:0xf0f0e8}[s.mark]??0xc8322a;
 const f={key,nato:!!s.nato,camo,decal,dark:std(s.dark,.75,.15),metal:std(0x45453f,.45,.65),track:std(0x2c2a26,.6,.7),rubber:std(0x1b1b1b,.9),
  glass:std(0x1a2a34,.12,.5),gun:std(0x1e1e1e,.5,.5),wood:std(0x6d4a2c,.8),canvas:std(s.canvas,.95),drum:std(s.dark+0x0c0c08,.7,.2),
  light:std(0xfff3c0,.3,0,{emissive:0x332a10}),flag:std(flagCol,.8),dish:std(0x5a5e55,.5,.5,{side:THREE.DoubleSide}),
  stripe:std(s.stripe||0xd8b23a,.7),white:std(0xe8e6dc,.7),red:std(0xb3261e,.7),yellow:std(0xe0b52a,.6),
  uni:std(s.uni,.92),helmet:std(s.helm,.7),skin:std(0xc89a78,.7),boot:std(0x1f1a15,.6),
  ox:std(0x3c3834,.92),horn:std(0x2a2520,.55),straw:std(0xb39a5e,.95),leaf:std(0x3f5a28,.9),
  fire:new THREE.MeshStandardMaterial({color:0xff8a2a,emissive:0xff5a10,emissiveIntensity:1.8,transparent:true,opacity:.82,roughness:1,depthWrite:false})};
 FC.set(key,f);return f}
const F=n=>fac(n==='nato'?'nato':'warsaw');

// ═════════ 부품 ═════════
// 궤도 장치(battlefield3d 확장: 바퀴 위치 wz, 바퀴 폭 ww)
function trackAssembly(b,f,{x,front,rear,sprY,wr,wheels=0,wz=null,linkW,rollers=0,ww=.38}){const R=sprY-.06,L=rear-front,per=2*L+2*Math.PI*R,n=Math.round(per/.19),st=per/n;
 for(let i=0;i<n;i++){let s=i*st,z,y,tz,ty;
  if(s<L){z=front+s;y=sprY-R;tz=1;ty=0}else if((s-=L)<Math.PI*R){const a=-Math.PI/2+s/R;z=rear+R*Math.cos(a);y=sprY+R*Math.sin(a);tz=-Math.sin(a);ty=Math.cos(a)}
  else if((s-=Math.PI*R)<L){z=rear-s;y=sprY+R;tz=-1;ty=0}else{s-=L;const a=Math.PI/2+s/R;z=front+R*Math.cos(a);y=sprY+R*Math.sin(a);tz=-Math.sin(a);ty=Math.cos(a)}
  const a=Math.atan2(-ty,tz);b.add(boxG(),f.track,[x,y,z],[a,0,0],[linkW,.07,st*.8]);b.add(boxG(),f.track,[x,y,z],[a,0,0],[.1,.15,st*.45])}
 const wy=sprY-R+.05+wr,sx=Math.sign(x);
 const zs=wz||(wheels>1?Array.from({length:wheels},(_,i)=>{const z0=front+.5+wr*.4,z1=rear-.5-wr*.4;return z0+i*(z1-z0)/(wheels-1)}):[]);
 for(const z of zs){cyl(b,f.rubber,wr,ww,[x,wy,z],[0,0,Z],20);cyl(b,f.camo,wr*.8,ww+.04,[x,wy,z],[0,0,Z],20);cyl(b,f.metal,wr*.28,ww+.1,[x,wy,z],[0,0,Z],10);b.add(torusG(+(wr*.55).toFixed(3),.025),f.dark,[x+sx*(ww/2+.02),wy,z],[0,Z,0])}
 cyl(b,f.metal,R*.82,ww*.9,[x,sprY,rear],[0,0,Z],20);cyl(b,f.dark,R*.35,ww*1.2,[x,sprY,rear],[0,0,Z],10);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;b.add(boxG(),f.metal,[x,sprY+Math.sin(a)*R*.86,rear+Math.cos(a)*R*.86],[a,0,0],[ww*.8,.09,.09])}
 cyl(b,f.metal,R*.78,ww*.85,[x,sprY,front],[0,0,Z],20);cyl(b,f.dark,R*.3,ww*1.1,[x,sprY,front],[0,0,Z],10);
 for(let i=0;i<rollers;i++){const z=front+L*(i+1)/(rollers+1);cyl(b,f.metal,.1,ww*.65,[x,sprY+R-.12,z],[0,0,Z],10)}}
function onSlope(z0,y0,z1,y1,t,off){const a=Math.atan2(y1-y0,z1-z0);const z=z0+(z1-z0)*t,y=y0+(y1-y0)*t;return{p:[0,y+Math.cos(a)*off,z-Math.sin(a)*off],rx:-a}}
function antenna(b,f,p,h=2.1,flag=true){cyl(b,f.dark,.05,.12,p,0,8);cyl(b,f.dark,.012,h,[p[0],p[1]+h/2,p[2]],0,5);if(flag)bx(b,f.flag,.015,.2,.34,[p[0],p[1]+h-.12,p[2]+.17],0,false)}
function periscopes(b,f,c,r,n,y,a0=0,a1=Math.PI*2){for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;bx(b,f.glass,.1,.08,.06,[c[0]+Math.sin(a)*r,y,c[2]-Math.cos(a)*r],[0,-a,0])}}
function smokeLaunchers(b,f,p,side,n=4){for(let k=0;k<n;k++){const q=[p[0]+side*(k>>1)*.02,p[1]+(k%2)*.13,p[2]-(k>>1)*.15];cyl(b,f.dark,.065,.3,q,[-.95,0,side*.35],10)}bx(b,f.dark,.12,.3,.38,[p[0]+side*.05,p[1]-.05,p[2]-.06])}
function decal(b,f,p,side,size=.55,tilt=0){b.add(planeG(),f.decal,p,[0,side*Math.PI/2,side*tilt,'ZYX'],[size,size,1])}
function decalF(b,f,p,size=.5,back=false){b.add(planeG(),f.decal,p,[0,back?0:PI,0],[size,size,1])}
function cupola(b,f,p,r=.36,h=.26,n=5,m){m=m||f.camo;cyl(b,m,r,h,[p[0],p[1]+h/2,p[2]],0,20);cyl(b,m,r*.9,.07,[p[0],p[1]+h+.035,p[2]],0,20);periscopes(b,f,p,r,n,p[1]+h*.6)}
function hatch(b,f,p,r=.3){cyl(b,f.camo,r,.07,[p[0],p[1]+.035,p[2]],0,18);bx(b,f.metal,.08,.06,.16,[p[0],p[1]+.08,p[2]+r*.6],0,false)}
function hmg(b,f,p,len=1.1,el=0,yaw=0){b.tf(mat4(p,[el,yaw,0,'YXZ']),()=>{bx(b,f.gun,.11,.13,.42,[0,0,0]);cyl(b,f.gun,.028,len,[0,.02,-.2-len/2],[Z,0,0],8);cyl(b,f.gun,.045,.32,[0,.02,-.36],[Z,0,0],8);bx(b,f.drum,.1,.11,.15,[.12,-.03,.02])})}
// 포신: 포구 −z. brake: 'double'|'T'|'single'|'flash', evac(배연기 위치 비율), sleeve(열차폐 마디 수)
function gun(b,m,p,o={}){const{len=4,r=.11,base=.22,brake=null,evac=0,evacR=1.55,evacL=.65,sleeve=0,el=0,yaw=0}=o;
 b.tf(mat4(p,[el,yaw,0,'YXZ']),()=>{
  b.add(barrelG([[0,0],[base,0],[base,.3],[r*1.3,.42],[r*1.08,.75],[r,len],[0,len]]),m);
  if(evac)b.add(barrelG([[0,0],[r*1.02,0],[r*evacR,evacL*.22],[r*evacR,evacL*.78],[r*1.02,evacL],[0,evacL]]),m,[0,0,-len*evac+evacL/2]);
  if(sleeve){const sl=len*.78/sleeve-.07;for(let k=0;k<sleeve;k++){const z0=-len*(.14+k*.78/sleeve);cyl(b,m,r*1.22,sl,[0,0,z0-sl/2],[Z,0,0],14)}}
  if(brake==='double'){cyl(b,m,r*1.35,.55,[0,0,-len-.2],[Z,0,0],14);bx(b,m,r*3.4,r*2.6,.14,[0,0,-len-.05],0,false);bx(b,m,r*3.4,r*2.6,.14,[0,0,-len-.36],0,false)}
  else if(brake==='T'){cyl(b,m,r*1.3,.36,[0,0,-len-.12],[Z,0,0],12);bx(b,m,r*4.4,r*1.7,.22,[0,0,-len-.24],0,false)}
  else if(brake==='single')cyl(b,m,r*1.7,.45,[0,0,-len-.15],[Z,0,0],14);
  else if(brake==='flash')b.add(barrelG([[0,0],[r*1.1,0],[r*1.9,.5],[r*1.6,.5],[0,.5]]),m,[0,0,-len+.05]);
 })}
function flame(b,f,p,len=1.8,w=.35){b.add(barrelG([[0,0],[w*.25,0],[w*.75,len*.3],[w,len*.62],[w*.6,len*.9],[0,len]]),f.fire,p)}
// 돔형(소련식) 포탑
function domeT(b,f,{R=1.2,H=.8,zs=1.12,z=0}={}){cyl(b,f.dark,R*.82,.12,[0,.06,z],0,24);b.add(latheG([[0,0],[R,0],[R*1.05,.08],[R,.3],[R*.85,.55*H/.8],[R*.55,.74*H/.8],[0,H]],32),f.camo,[0,.08,z],[0,0,0],[1,1,zs])}
// 주조형(미국식 타원) 포탑 — nose 로 앞쪽을 좁힘
function castT(b,f,{R=1.4,H=.85,xs=1,zs=1.2,z=0,nose=.25,flat=.55}={}){const g=latheG([[0,0],[R*.94,0],[R,.12*H],[R*.97,flat*H],[R*.75,.88*H],[R*.4,H],[0,H]],32);
 const p=g.attributes.position;for(let i=0;i<p.count;i++){const zz=p.getZ(i);if(zz<0)p.setX(i,p.getX(i)*(1-nose*(-zz/R)))}g.computeVertexNormals();
 b.add(g,f.camo,[0,.08,z],[0,0,0],[xs,1,zs]);cyl(b,f.dark,R*.8,.12,[0,.06,z],0,24)}
// 다각형 포탑 — 위로 갈수록 c 쪽으로 좁힘(k=[kx,kz])
function slabT(b,m,pts,h,k=.85,c=[0,0],y=0,bev=.06){const[kx,kz]=Array.isArray(k)?k:[k,k];const g=topExtrude(pts,h,bev);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const t=Math.max(0,p.getY(i))/h;p.setX(i,c[0]+(p.getX(i)-c[0])*(1-(1-kx)*t));p.setZ(i,c[1]+(p.getZ(i)-c[1])*(1-(1-kz)*t))}g.computeVertexNormals();b.add(g,m,[0,y,0])}
function wheel(b,f,x,y,z,r,w=.3){const s=Math.sign(x)||1;cyl(b,f.rubber,r,w,[x,y,z],[0,0,Z],20);b.add(torusG(+(r*.82).toFixed(3),+(r*.17).toFixed(3)),f.rubber,[x+s*w*.42,y,z],[0,Z,0]);cyl(b,f.camo,r*.58,w+.04,[x,y,z],[0,0,Z],16);cyl(b,f.dark,r*.22,w+.1,[x,y,z],[0,0,Z],10);
 for(let k=0;k<5;k++){const a=k/5*PI*2;cyl(b,f.metal,.025,w+.08,[x,y+Math.sin(a)*r*.38,z+Math.cos(a)*r*.38],[0,0,Z],6)}}
function trooper(b,f,p,yaw=0,pose='stand',hat=null){b.tf(mat4(p,[0,yaw,0]),()=>{const sit=pose==='sit',ly=sit?0:.86;
 if(!sit){seg(b,f.uni,V(-.1,.1,0),V(-.1,.82,0),.075);seg(b,f.uni,V(.1,.1,0),V(.1,.82,0),.075);bx(b,f.boot,.12,.1,.24,[-.1,.05,-.03]);bx(b,f.boot,.12,.1,.24,[.1,.05,-.03])}
 else{seg(b,f.uni,V(-.1,.05,0),V(-.1,.05,-.42),.075);seg(b,f.uni,V(.1,.05,0),V(.1,.05,-.42),.075)}
 b.add(rbox(.38,.55,.24,.08),f.uni,[0,ly+.3,0]);seg(b,f.uni,V(-.22,ly+.52,0),V(-.25,ly+.12,-.1),.06);seg(b,f.uni,V(.22,ly+.52,0),V(.25,ly+.12,-.1),.06);
 sph(b,f.skin,.11,[0,ly+.7,0]);
 if(hat==='cone')b.add(latheG([[0,0],[.3,0],[.29,.02],[0,.2]],14),f.straw,[0,ly+.76,0]);else sph(b,f.helmet,.135,[0,ly+.77,0],[1.05,.72,1.1])})}
function foliage(b,f,pts){for(const[x,y,z,r]of pts)sph(b,f.leaf,r,[x,y,z],[1.3,.6,1])}
// 마무리: 배치→그룹, 실측(m)→칸 단위로 축소, 지면·중앙 정렬
function fit(g,S=.085,max=.88){g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(g);const sz=bb.getSize(V());const s=Math.min(S,max/Math.max(sz.x,sz.z));
 g.scale.setScalar(s);g.position.set(-(bb.min.x+bb.max.x)/2*s,-bb.min.y*s,-(bb.min.z+bb.max.z)/2*s);const o=new THREE.Group();o.add(g);o.userData={...g.userData};return o}
function out(b,tb,tp=[0,0,0],extra=[]){const g=new THREE.Group();g.add(b.build());if(tb){const t=tb.build();t.position.set(tp[0],tp[1],tp[2]);g.add(t);g.userData.turret=t}for(const e of extra)g.add(e);return fit(g)}

// ═════════ 궤도 차체 (범용) ═════════
function hullStd(b,f,o){
 const{L=6.2,W=3.3,H=1.8,tw=.58,ww=.38,wheels=5,wz=null,wr=.4,rollers=0,sprY=.62,gl=1.3,nose=.7,rearS=.4,low=.32,upper=null,lower=null,skirt=0,skirtSeg=5,taper=0,uw=W}=o;
 const zF=-L/2,zR=L/2,R=sprY-.06,ySp=sprY+R+.04,xT=W/2-tw/2;
 for(const s of[-1,1])trackAssembly(b,f,{x:s*xT,front:o.tf??zF+.45,rear:o.tr??zR-.4,sprY,wr,wheels,wz,linkW:tw,rollers,ww});
 b.add(sideExtrude(lower||[[zF+nose,low],[zF,ySp],[zR-.08,ySp],[zR-.08,low+.2],[zR-.45,low]],W-2*tw-.06,.04),f.camo);
 const g=sideExtrude(upper||[[zF,ySp],[zF+gl,H],[zR-rearS,H],[zR,H-.28],[zR,ySp]],uw,.06);
 if(taper){const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>ySp+.01)p.setX(i,p.getX(i)*(1-taper*Math.min(1,(y-ySp)/(H-ySp))))}g.computeVertexNormals()}
 b.add(g,f.camo);
 if(uw<W-.05)for(const s of[-1,1])bx(b,f.camo,(W-uw)/2+.04,.05,L+.15,[s*(uw/2+(W-uw)/4),ySp+.02,0],0,false);
 if(skirt){const sl=(L-.1)/skirtSeg;for(const s of[-1,1])for(let k=0;k<skirtSeg;k++)bx(b,f.camo,.05,skirt,sl-.04,[s*(W/2+.03),ySp-skirt/2+.06,zF+.05+sl*(k+.5)],0,false)}
 return{zF,zR,ySp,xT,H,W,uw,R};
}
function grille(b,f,w,y,z0,n=7,dz=.25){for(let k=0;k<n;k++)bx(b,f.dark,w,.025,.09,[0,y+.01,z0+k*dz],0,false)}
function lights(b,f,x,y,z){for(const s of[-1,1])b.add(cylG(14),f.light,[s*x,y,z],[Z,0,0],[.09,.06,.09])}
function rearDrums(b,f,y,z,dx=.75){for(const s of[-1,1]){cyl(b,f.drum,.3,.9,[s*dx,y,z],[0,0,Z],16);cyl(b,f.metal,.31,.04,[s*dx+.3,y,z],[0,0,Z],16);cyl(b,f.metal,.31,.04,[s*dx-.3,y,z],[0,0,Z],16)}}

// ═════════ 소련 T-54/55 계열 ═════════
function t55(f,o={}){const b=new Batch(),tb=new Batch();
 const h=hullStd(b,f,{L:6.2,W:3.27,H:1.75,wheels:5,wz:o.wz||[-2.05,-.72,.3,1.25,2.2],wr:.41,sprY:.6,gl:1.25,rearS:.3,nose:.75});
 const sl=onSlope(h.zF,h.ySp,h.zF+1.25,h.H,.55,.04);for(const s of[-1,1])bx(b,f.camo,1.25,.13,.05,[s*.58,sl.p[1],sl.p[2]+.05],[sl.rx,s*.38,0],false);
 hatch(b,f,[-.75,h.H,h.zF+1.5],.28);lights(b,f,1.0,1.55,h.zF+.55);
 for(let i=0;i<3;i++)bx(b,f.camo,.48,.32,.8,[1.38,h.H+.16,-1.0+i*.95]);for(let i=0;i<2;i++)bx(b,f.drum,.48,.38,1.0,[-1.38,h.H+.19,.4+i*1.1]);
 grille(b,f,2.2,h.H,.8);if(!o.noDrums)rearDrums(b,f,h.H+.1,h.zR+.25);
 cyl(b,f.wood,.13,2.6,[0,h.H+.1,h.zR-.25],[0,0,Z],10);
 for(const s of[-1,1])decal(b,f,[s*1.645,1.45,.9],s,.45);
 if(o.noTurret){o.extra?.(b,null,h);return out(b,null)}
 domeT(tb,f,{R:1.2,H:.82,zs:1.12});sph(tb,f.camo,.42,[0,.42,-1.22],[1.25,.85,.75]);
 gun(tb,f.camo,[0,.42,-1.25],{len:o.gunLen||4.6,r:.1,base:.2,evac:o.evac??.86,evacR:1.6});
 cupola(tb,f,[-.5,.6,.25],.38,.22,4);hatch(tb,f,[.5,.64,.3],.32);
 if(o.ir!==false){cyl(tb,f.dark,.2,.3,[.55,.82,-1.05],[Z,0,0],16);cyl(tb,f.glass,.17,.02,[.55,.82,-1.21],[Z,0,0],16);bx(tb,f.metal,.08,.25,.08,[.55,.62,-1.05],0,false)}
 if(o.dshk){cyl(tb,f.dark,.05,.35,[.5,.85,.3],0,8);hmg(tb,f,[.5,1.05,.25],1.3,.05)}
 cyl(tb,f.camo,.1,1.9,[0,.35,1.35],[0,0,Z],12);bx(tb,f.dark,.7,.3,.4,[-.6,.35,1.25]);
 antenna(tb,f,[-.75,.55,.75],o.antH||2.1);
 for(const s of[-1,1])decal(tb,f,[s*1.27,.36,.1],s,.42,.12);
 o.extra?.(b,tb,h);
 return out(b,tb,[0,h.H,-.55])}

// ═════════ T-34 차체 ═════════
function t34Hull(b,f){const h=hullStd(b,f,{L:6.1,W:3.0,H:1.68,tw:.5,ww:.32,wheels:5,wz:[-2.15,-1.1,-.05,1.0,2.05],wr:.41,sprY:.6,gl:1.55,rearS:.75,nose:.8,taper:.3});
 const o=onSlope(h.zF,h.ySp,h.zF+1.55,h.H,.55,.04);bx(b,f.camo,.55,.12,.45,[-.55,o.p[1],o.p[2]],[o.rx,0,0]);periscopes(b,f,[-.55,0,o.p[2]+.05],.25,2,o.p[1]+.08,-.6,.6);
 sph(b,f.camo,.16,[.6,o.p[1]-.05,o.p[2]-.1]);cyl(b,f.gun,.025,.5,[.6,o.p[1]-.05,o.p[2]-.4],[Z,0,0],8);
 lights(b,f,.85,1.45,h.zF+.35);
 for(const s of[-1,1])for(const z of[.55,1.55])cyl(b,f.drum,.19,.85,[s*1.38,1.42,z],[Z,0,0],14);
 for(const s of[-1,1])cyl(b,f.drum,.2,.6,[s*.7,h.H-.25,h.zR+.15],[Z,0,0],14);
 grille(b,f,1.3,h.H,.5,6,.2);return h}

// ═════════ M113 차체 ═════════
function m113Hull(b,f,pont=false){
 for(const s of[-1,1])trackAssembly(b,f,{x:s*1.05,front:-2.2,rear:2.05,sprY:.5,wr:.32,wheels:5,linkW:.48});
 b.add(sideExtrude([[-2.15,.62],[-2.75,1.25],[-2.0,2.05],[2.42,2.05],[2.46,.62]],2.72,.06),f.camo);bx(b,f.camo,1.5,.3,4.3,[0,.55,0]);
 const o=onSlope(-2.75,1.25,-2.0,2.05,.5,.06);bx(b,f.camo,2.4,.06,.62,o.p,[o.rx,0,0]);
 for(const s of[-1,1]){b.add(cylG(14),f.light,[s*1.05,1.2,-2.6],[Z,0,0],[.08,.06,.08]);bx(b,f.metal,.14,.12,.2,[s*.6,.7,-2.3]);decal(b,f,[s*1.425,1.45,.7],s,.62);
  if(pont)bx(b,f.camo,.22,.5,3.6,[s*1.5,1.55,.15])}
 cyl(b,f.camo,.3,.06,[-.72,2.08,-1.55]);periscopes(b,f,[-.72,0,-1.55],.32,4,2.12,-1.2,1.2);bx(b,f.dark,.5,.04,.4,[.75,2.08,-1.55],0,false);
 bx(b,f.camo,2.2,1.3,.06,[0,1.32,2.54]);bx(b,f.camo,.72,1.0,.05,[.45,1.38,2.59]);cyl(b,f.metal,.05,2.1,[0,.7,2.56],[0,0,Z],8);
 antenna(b,f,[1.1,2.1,1.9]);antenna(b,f,[-1.1,2.1,1.9],1.6,false)}

// ═════════ BMP 차체 ═════════
function bmpHull(b,f,{hatches=4,doorsOpen=false}={}){const L=6.74,W=2.94,zF=-L/2,zR=L/2,tw=.42;
 const h=hullStd(b,f,{L,W,H:1.6,tw,ww:.3,wheels:6,wr:.37,rollers:3,sprY:.55,tf:zF+.8,tr:zR-.38,taper:.2,
  lower:[[zF+1.15,.35],[zF-.1,.8],[zF+2.0,1.33],[zF+2.0,1.04],[zR-.05,1.04],[zR-.05,.5],[zR-.45,.35]],
  upper:[[zF+.9,1.04],[zF+2.0,1.33],[zF+2.7,1.6],[zR-.35,1.6],[zR,1.3],[zR,1.04]]});
 for(let k=0;k<5;k++){const t=.12+k*.17;bx(b,f.camo,1.95,.05,.06,[0,.8+.53*t+.03,zF-.1+2.1*t],[-.25,0,0],false)}
 lights(b,f,.7,1.0,zF+.15);
 hatch(b,f,[-.6,1.6,zF+2.95],.28);hatch(b,f,[-.6,1.6,zF+3.6],.26);for(let k=0;k<6;k++)bx(b,f.dark,.7,.025,.08,[.6,1.61,zF+2.8+k*.15],0,false);
 for(let i=0;i<hatches/2;i++)for(const s of[-1,1])bx(b,f.camo,.6,.06,.85,[s*.42,1.62,.9+i*.95]);
 for(const s of[-1,1]){for(let k=0;k<4;k++)cyl(b,f.dark,.05,.1,[s*1.36,1.32,-.2+k*.65],[0,0,Z],8);decal(b,f,[s*1.41,1.3,1.75],s,.4,.2)}
 for(const s of[-1,1]){if(doorsOpen){bx(b,f.camo,.08,.95,.7,[s*1.05,.95,zR+.38],[0,s*.3,0]);}else{bx(b,f.camo,.7,.95,.12,[s*.5,.95,zR+.06]);bx(b,f.drum,.45,.7,.1,[s*.5,.98,zR+.14])}}
 antenna(b,f,[-1.0,1.6,.1],1.8);return h}

// ═════════ 셔먼 차체 (VVSS) ═════════
function shermanHull(b,f,cast){const L=5.9,W=2.62,zF=-L/2,zR=L/2,tw=.42,xT=1.1;
 for(const s of[-1,1]){trackAssembly(b,f,{x:s*xT,front:zF+.5,rear:zR-.45,sprY:.62,wr:.26,wheels:0,linkW:cast?tw:.56,ww:.25});
  for(const z of[-1.6,-.05,1.5]){bx(b,f.camo,.22,.5,.75,[s*(xT-.02),.55,z]);for(const d of[-.36,.36]){cyl(b,f.rubber,.255,.22,[s*xT,.37,z+d],[0,0,Z],18);cyl(b,f.metal,.12,.26,[s*xT,.37,z+d],[0,0,Z],10)}
   cyl(b,f.metal,.09,.2,[s*xT,1.08,z+.15],[0,0,Z],10);cyl(b,f.dark,.07,.3,[s*(xT-.02),.6,z-.18],0,8);cyl(b,f.dark,.07,.3,[s*(xT-.02),.6,z+.18],0,8)}}
 cyl(b,f.camo,.48,1.8,[0,.72,zF+.42],[0,0,Z],18);bx(b,f.camo,1.75,.7,L-1.0,[0,.75,.3]);
 b.add(sideExtrude([[zF+.3,1.18],[zF+1.55,1.95],[zR-.25,1.95],[zR,1.55],[zR,1.18]],W,cast?.22:.05),f.camo);
 for(const s of[-1,1]){cyl(b,f.camo,.32,.1,[s*.55,1.97,zF+1.9]);periscopes(b,f,[s*.55,0,zF+1.9],.2,1,2.03,-.2,.2);lights(b,f,.9,1.5,zF+.55)}
 const o=onSlope(zF+.3,1.18,zF+1.55,1.95,.55,.06);sph(b,f.camo,.15,[.55,o.p[1],o.p[2]]);cyl(b,f.gun,.025,.5,[.55,o.p[1],o.p[2]-.3],[Z,0,0],8);
 if(!cast)for(const s of[-1,1])bx(b,f.camo,.85,.06,.7,[s*.55,o.p[1]+.04,o.p[2]+.1],[o.rx,0,0],false);
 grille(b,f,1.6,1.95,.9,6,.25);for(const s of[-1,1])decal(b,f,[s*1.32,1.55,.6],s,.55);
 return{zF,zR,H:1.95}}

// ═════════ 트럭 (M35 / Star 660) ═════════
function truck(f,kind){const b=new Batch(),m35=kind==='m35';const wr=.55,ax=m35?[-2.3,.8,2.15]:[-2.25,.9,2.2];
 for(const z of ax)for(const s of[-1,1]){wheel(b,f,s*.95,wr,z,wr,.3);if(m35&&z>0)wheel(b,f,s*.62,wr,z,wr,.28)}
 for(const s of[-1,1])bx(b,f.dark,.14,.25,6.2,[s*.45,.8,0],0,false);for(const z of ax)cyl(b,f.dark,.09,1.9,[0,wr,z],[0,0,Z],8);
 bx(b,f.dark,2.3,.18,.16,[0,.85,-3.45]);lights(b,f,.75,1.35,-3.42);
 if(m35){bx(b,f.camo,1.05,.65,1.45,[0,1.35,-2.65]);bx(b,f.dark,1.0,.6,.05,[0,1.32,-3.39],0,false);for(let k=0;k<6;k++)bx(b,f.metal,.9,.03,.03,[0,1.1+k*.09,-3.42],0,false);
  for(const s of[-1,1]){bx(b,f.camo,.6,.05,1.4,[s*.92,1.15,-2.55],0,false);bx(b,f.camo,.05,.45,.7,[s*1.2,.95,-1.95],0,false)}
  bx(b,f.camo,2.15,.75,1.2,[0,1.35,-1.4]);bx(b,f.glass,1.9,.55,.04,[0,2.02,-1.98],[-.12,0,0],false);bx(b,f.camo,2.0,.06,.06,[0,2.3,-2.0],0,false);
  bx(b,f.canvas,2.15,.1,1.15,[0,2.35,-1.45]);bx(b,f.canvas,2.15,.6,.05,[0,2.05,-.85],0,false);
  cyl(b,f.rubber,.5,.28,[-.7,1.8,-.62],[Z,0,0],18);
  bx(b,f.camo,2.4,.12,4.2,[0,1.3,1.15]);for(const s of[-1,1])bx(b,f.wood,.06,.5,4.2,[s*1.18,1.6,1.15],0,false);bx(b,f.wood,2.4,.5,.06,[0,1.6,3.23],0,false);
  b.add(halfCylG(),f.canvas,[0,1.85,1.15],[-Z,0,0],[1.22,4.25,.8]);for(let k=0;k<5;k++)b.add(torusG(1.23,.025,PI),f.dark,[0,1.85,-.85+k*1.0+.05],[0,0,0],[1,.66,1]);
  for(const s of[-1,1])decal(b,f,[s*1.09,1.45,-1.45],s,.5)}
 else{b.add(rbox(1.25,.8,1.35,.3),f.camo,[0,1.38,-2.65]);bx(b,f.dark,.9,.55,.05,[0,1.35,-3.33],0,false);for(let k=0;k<5;k++)bx(b,f.metal,.04,.5,.03,[-.36+k*.18,1.35,-3.36],0,false);
  for(const s of[-1,1])b.add(halfCylG(),f.camo,[s*.92,wr+.05,-2.25],[-Z,Z,0,'YXZ'],[.72,.42,.72]);
  b.add(rbox(2.25,1.15,1.45,.18),f.camo,[0,2.0,-1.35]);bx(b,f.glass,1.9,.48,.04,[0,2.2,-2.08],[-.1,0,0],false);for(const s of[-1,1])bx(b,f.glass,.04,.42,.8,[s*1.13,2.2,-1.45],0,false);
  cyl(b,f.camo,.32,.08,[.4,2.6,-1.3]);
  bx(b,f.camo,2.4,.12,4.3,[0,1.3,1.2]);for(const s of[-1,1])bx(b,f.camo,.06,.45,4.3,[s*1.18,1.58,1.2],0,false);bx(b,f.camo,2.4,.45,.06,[0,1.58,3.33],0,false);
  for(const s of[-1,1])bx(b,f.wood,.35,.06,4.0,[s*.85,1.75,1.2],0,false);
  for(let k=0;k<4;k++)b.add(torusG(1.15,.03,PI),f.dark,[0,1.8,-.6+k*1.25],[0,0,0],[1,.8,1]);
  for(let i=0;i<4;i++)for(const s of[-1,1])trooper(b,f,[s*.85,1.78,-.2+i*.95],s*Z,'sit');
  for(const s of[-1,1])decal(b,f,[s*1.14,2.0,-1.35],s,.45)}
 return out(b,null)}

// ═════════ 모델 정의 ═════════
export const MODELS={};

// 0. 북베트남 소달구지 — 물소 + 바퀴 2개 목제 수레, 보급 화물
MODELS.ox_cart=()=>{const f=fac('nva'),b=new Batch();
 sph(b,f.ox,.5,[0,1.05,-1.75],[1,.95,1.85]);sph(b,f.ox,.42,[0,1.15,-2.3],[1,1,.9]);
 for(const sx of[-1,1])for(const zz of[-2.35,-1.15]){seg(b,f.ox,V(sx*.28,1.0,zz),V(sx*.3,.5,zz+.02),.12);seg(b,f.ox,V(sx*.3,.5,zz+.02),V(sx*.3,.08,zz-.04),.09);bx(b,f.horn,.16,.08,.18,[sx*.3,.04,zz-.04],0,false)}
 seg(b,f.ox,V(0,1.15,-2.6),V(0,1.05,-2.95),.2);sph(b,f.ox,.24,[0,1.0,-3.15],[.85,.85,1.3]);sph(b,f.dark,.16,[0,.92,-3.4],[1,.75,.8]);
 for(const s of[-1,1]){seg(b,f.horn,V(s*.12,1.18,-3.05),V(s*.5,1.28,-2.95),.065);seg(b,f.horn,V(s*.5,1.28,-2.95),V(s*.62,1.36,-2.6),.05);seg(b,f.horn,V(s*.62,1.36,-2.6),V(s*.45,1.4,-2.38),.035);
  sph(b,f.ox,.08,[s*.24,1.05,-3.0],[1.6,.6,.8])}
 seg(b,f.ox,V(0,1.35,-.95),V(0,.7,-.85),.035);
 cyl(b,f.wood,.06,1.3,[0,1.52,-2.6],[0,0,Z],8);for(const s of[-1,1]){seg(b,f.wood,V(s*.55,1.08,-.1),V(s*.6,1.5,-2.6),.05);seg(b,f.wood,V(s*.2,1.42,-2.6),V(s*.2,1.1,-2.6),.025)}
 bx(b,f.wood,1.5,.1,2.1,[0,1.05,.55]);for(const s of[-1,1]){bx(b,f.wood,.06,.08,2.1,[s*.74,1.4,.55],0,false);bx(b,f.wood,.06,.08,2.1,[s*.74,1.22,.55],0,false);for(let k=0;k<5;k++)bx(b,f.wood,.06,.45,.06,[s*.74,1.28,-.4+k*.48],0,false)}
 bx(b,f.wood,1.5,.4,.06,[0,1.28,1.58],0,false);
 for(const s of[-1,1]){const x=s*.95;b.add(torusG(.62,.05),f.wood,[x,.66,.55],[0,Z,0]);cyl(b,f.wood,.11,.25,[x,.66,.55],[0,0,Z],10);for(let k=0;k<10;k++){const a=k/10*PI*2;b.add(boxG(),f.wood,[x,.66+Math.sin(a)*.32,.55+Math.cos(a)*.32],[a,0,0],[.05,.04,.62])}}
 cyl(b,f.dark,.05,2.0,[0,.66,.55],[0,0,Z],8);
 for(const[x,z,r]of[[-.35,.1,.3],[.32,.2,.28],[-.3,.75,.3],[.05,.5,.27],[.36,.85,.26]])sph(b,f.straw,r,[x,1.3,z],[1,.75,1.25]);
 bx(b,f.drum,.7,.35,.45,[.2,1.55,1.2]);bx(b,f.wood,.55,.3,.4,[-.35,1.5,1.25]);
 for(let k=0;k<3;k++)cyl(b,f.leaf,.035,2.2,[-.55+k*.08,1.55,.55],[Z,0,0],6);
 cyl(b,f.wood,.025,1.5,[.62,1.85,1.45],0,6);bx(b,f.red,.02,.32,.48,[.62,2.42,1.68],0,false);b.add(planeG(),f.decal,[.635,2.42,1.68],[0,Z,0],[.26,.26,1]);
 trooper(b,f,[-.85,0,-1.9],0,'stand','cone');
 return out(b,null)};

// 1. M3A1 스카우트카 — 4x4 개방형, 앞 롤러 범퍼, 스케이트 레일 기관총
MODELS.m3_scout=n=>{const f=F(n),b=new Batch();
 for(const z of[-1.6,1.45])for(const s of[-1,1])wheel(b,f,s*.88,.47,z,.47,.28);
 bx(b,f.dark,1.0,.2,5.0,[0,.62,0],0,false);cyl(b,f.dark,.24,1.6,[0,.58,-2.95],[0,0,Z],16);for(const s of[-1,1])bx(b,f.dark,.08,.1,.6,[s*.7,.6,-2.65],0,false);
 b.add(sideExtrude([[-2.7,.72],[-2.7,1.3],[-1.35,1.5],[-1.35,.72]],1.25,.05),f.camo);bx(b,f.dark,1.0,.45,.04,[0,1.05,-2.73],0,false);
 for(const s of[-1,1]){b.add(halfCylG(),f.camo,[s*.88,.5,-1.6],[-Z,Z,0,'YXZ'],[.62,.34,.62]);bx(b,f.camo,.34,.05,1.0,[s*.88,1.0,-2.35],[-.25,0,0],false)}
 lights(b,f,.55,1.3,-2.72);
 bx(b,f.camo,1.98,.55,3.9,[0,1.0,.75]);bx(b,f.camo,1.98,.55,.06,[0,1.78,-1.28],[-.25,0,0],false);for(const s of[-1,1])bx(b,f.glass,.5,.06,.02,[s*.45,1.82,-1.32],[-.25,0,0],false);
 for(const s of[-1,1])bx(b,f.camo,.05,.5,3.6,[s*.97,1.52,.85],0,false);bx(b,f.camo,1.98,.5,.05,[0,1.52,2.68],0,false);bx(b,f.dark,1.88,.04,3.6,[0,1.28,.85],0,false);
 for(const s of[-1,1]){cyl(b,f.metal,.03,3.7,[s*.92,1.95,.8],[Z,0,0],6);for(const z of[-.9,.8,2.5])cyl(b,f.metal,.025,.25,[s*.92,1.83,z],0,6)}for(const z of[-1.05,2.65])cyl(b,f.metal,.03,1.84,[0,1.95,z],[0,0,Z],6);
 hmg(b,f,[0,2.05,-.9],1.15,.05);hmg(b,f,[.55,2.05,2.4],.75,.05,PI);
 trooper(b,f,[-.45,1.28,-.4],0,'sit');trooper(b,f,[.4,1.28,.9],0,'sit');trooper(b,f,[-.4,1.28,1.5],PI,'sit');
 for(const s of[-1,1])decal(b,f,[s*1.0,1.08,.4],s,.5);
 return out(b,null)};

// 2. 97식 치하 — 일본 육군, 소형 차체·우측 편심 포탑·말굽형 안테나
MODELS.chi_ha=()=>{const f=fac('japan'),b=new Batch(),tb=new Batch();
 const L=5.5,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:2.33,H:1.55,tw:.33,ww:.2,wz:[-1.85,-1.2,-.62,.3,.88,1.55],wr:.22,rollers:4,sprY:.5,tf:zF+.4,tr:zR-.45,
  upper:[[zF,1.0],[zF+.45,1.3],[zF+.75,1.55],[.7,1.55],[1.1,1.42],[zR,1.35],[zR,1.0]]});
 bx(b,f.camo,.55,.42,.08,[-.4,1.42,zF+.62],[-.35,0,0]);bx(b,f.glass,.3,.05,.03,[-.4,1.47,zF+.57],[-.35,0,0],false);sph(b,f.camo,.13,[.45,1.38,zF+.6]);cyl(b,f.gun,.022,.5,[.45,1.38,zF+.3],[Z,0,0],8);
 for(const s of[-1,1]){bx(b,f.stripe,.02,.08,L*.84,[s*1.175,1.25,.1],0,false);for(let k=0;k<12;k++)sph(b,f.dark,.025,[s*1.17,1.45,zF+.5+k*.4])}
 cyl(b,f.dark,.14,1.4,[.95,1.62,1.3],[Z,0,0],12);cyl(b,f.metal,.05,.5,[.95,1.62,2.1],[Z,0,0],8);grille(b,f,1.2,1.42,1.3,4,.25);
 decalF(b,f,[0,1.28,zF+.42],.4);
 slabT(tb,f.camo,[[-.45,-.75],[.45,-.75],[.72,-.35],[.72,.4],[.5,.72],[-.5,.72],[-.72,.4],[-.72,-.35]],.62,.82,[0,0],0,.05);
 cupola(tb,f,[.1,.6,.05],.26,.22,6);bx(tb,f.camo,.42,.36,.3,[0,.3,-.78]);gun(tb,f.gun,[0,.3,-.8],{len:.95,r:.065,base:.13});
 cyl(tb,f.gun,.02,.4,[0,.32,.85],[Z,0,0],8);
 tb.add(torusG(.78,.022,PI*1.65),f.metal,[0,.78,0],[Z,0,-PI*.32]);for(let k=0;k<5;k++){const a=-PI*.32+PI*1.65*k/4;cyl(tb,f.metal,.015,.25,[Math.cos(a)*.78,.66,-Math.sin(a)*.78],0,5)}
 bx(tb,f.stripe,1.46,.06,.02,[0,.45,-.77],0,false);
 return out(b,tb,[.22,1.55,-.35])};

// 3. T-38 수륙전차 (재모델) — 초소형 수륙 탱켓: 낮은 보트형 차체(뾰족한 경사 선수·궤도 위로 넘친 부력 펜더),
//    좌측 편심 1인 원통 포탑(DT 7.62mm 기관총만), 우측 후방 기관실, 꼬리 아래 3엽 프로펠러+방향타,
//    보기 2조(소형 바퀴 4)·상부 롤러·좁은 궤도, 앞 유동륜/뒤 기동륜, 전조등 1, 소련 올리브 + 작은 붉은 별.
//    중형전차(≈0.85칸)보다 확실히 작게 길이 ≈0.6칸으로 맞춘다.
MODELS.t38=()=>{const f=fac('su'),b=new Batch(),tb=new Batch();const L=3.7,zF=-L/2,zR=L/2,tw=.24,xT=.98,sprY=.4,DK=1.22,W2=1.16;
 const wz=[-1.02,-.58,.42,.86];
 // 주행장치(앞 유동륜·뒤 기동륜 — trackAssembly 의 front/rear)
 for(const s of[-1,1])trackAssembly(b,f,{x:s*xT,front:zF+.42,rear:zR-.3,sprY,wr:.19,wz,linkW:tw,rollers:3,ww:.17});
 // 보기(2륜 1조) 암·코일 스프링 하우징
 for(const s of[-1,1])for(const[z0,z1]of[[wz[0],wz[1]],[wz[2],wz[3]]]){const zm=(z0+z1)/2,xi=s*(xT-.13);
  bx(b,f.dark,.05,.09,z1-z0+.12,[xi,.29,zm]);cyl(b,f.metal,.045,.06,[xi,.29,zm],[0,0,Z],10);
  bx(b,f.dark,.06,.22,.06,[xi,.43,zm],0,false);for(let k=0;k<3;k++)b.add(torusG(.045,.012),f.metal,[xi,.36+k*.06,zm],[Z,0,0]);
  bx(b,f.camo,.12,.08,.32,[s*(xT-.18),.55,zm])}
 // 아래 욕조형 차체(경사진 선수 하부)
 b.add(sideExtrude([[zF+.66,.2],[zF-.06,.8],[zR-.04,.8],[zR-.04,.36],[zR-.38,.2]],2*xT-tw-.04,.04),f.camo);
 // 위 보트형 부력 차체 — 평면상 뾰족한 선수, 궤도 위로 넘친 펜더(위로 갈수록 살짝 벌어짐)
 const plan=[[0,zF-.22],[.4,zF+.1],[.82,zF+.52],[W2,zF+1.02],[W2,zR-.24],[W2-.14,zR+.02],[-W2+.14,zR+.02],[-W2,zR-.24],[-W2,zF+1.02],[-.82,zF+.52],[-.4,zF+.1]];
 {const hh=DK-.8,g=topExtrude(plan,hh,.05),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,p.getY(i)/hh)),z=p.getZ(i),bow=Math.min(1,Math.max(0,(zF+1.1-z)/1.3));
   p.setX(i,p.getX(i)*(.86+.14*t));p.setZ(i,z+(1-t)*bow*.42)} // 아래로 갈수록 좁고(보트 단면), 선수는 아래가 뒤로 물러남(경사 선수)
  g.computeVertexNormals();b.add(g,f.camo,[0,.8,0])}
 // 흘수선 띠·손잡이 레일·견인 고리
 for(const s of[-1,1]){bx(b,f.dark,.035,.045,3.1,[s*(W2+.02),.86,.12],0,false);for(const z of[-.6,.25,1.1])b.add(torusG(.07,.012,PI),f.metal,[s*(W2+.03),1.02,z],[0,s*Z,0])}
 for(const s of[-1,1])b.add(torusG(.06,.016),f.metal,[s*.3,.82,zF+.06],[0,0,0]);
 // 선수 경사판 이음선·전조등(좌측)·경적
 bx(b,f.dark,1.1,.03,.03,[0,DK-.02,zF+.62],0,false);
 cyl(b,f.dark,.1,.1,[-.42,DK+.06,zF+.62],[Z,0,0],14);b.add(cylG(14),f.light,[-.42,DK+.06,zF+.56],[Z,0,0],[.075,.03,.075]);bx(b,f.dark,.05,.08,.05,[-.42,DK,zF+.66],0,false);
 cyl(b,f.dark,.04,.12,[-.2,DK+.04,zF+.6],[Z,0,0],8);
 // 조종수석(우측 앞) — 경사 전면판·관측창
 bx(b,f.camo,.56,.2,.5,[.42,DK+.1,zF+1.0]);bx(b,f.camo,.56,.04,.26,[.42,DK+.12,zF+.7],[-.75,0,0],false);
 bx(b,f.glass,.28,.03,.012,[.42,DK+.15,zF+.65],[-.75,0,0],false);hatch(b,f,[.42,DK+.2,zF+1.08],.18);
 // 기관실(우측 후방) — 솟은 기관실 덮개·루버·배기 소음기
 bx(b,f.camo,.98,.12,1.5,[.36,DK+.06,.78]);for(let k=0;k<7;k++)bx(b,f.dark,.8,.025,.07,[.36,DK+.13,.16+k*.19],0,false);
 bx(b,f.camo,.5,.06,.6,[-.55,DK+.03,1.1]);for(let k=0;k<4;k++)bx(b,f.dark,.4,.02,.06,[-.55,DK+.07,.88+k*.14],0,false);
 cyl(b,f.dark,.075,.7,[.3,DK-.08,zR+.08],[0,0,Z],12);cyl(b,f.metal,.03,.12,[.68,DK-.08,zR+.08],[0,0,Z],8);
 // 공구(삽·도끼) 펜더 위
 bx(b,f.wood,.04,.04,.7,[-1.0,DK+.02,.55],0,false);bx(b,f.metal,.14,.02,.18,[-1.0,DK+.02,.12],0,false);
 // 꼬리 아래 프로펠러(3엽)·축 하우징·방향타
 cyl(b,f.dark,.06,.42,[0,.38,zR+.14],[Z,0,0],10);bx(b,f.dark,.08,.2,.3,[0,.5,zR+.08],0,false);
 sph(b,f.metal,.07,[0,.38,zR+.38],[1,1,1.3]);
 for(let k=0;k<3;k++){const a=k/3*PI*2+.3;b.add(boxG(),f.metal,[Math.cos(a)*.15,.38+Math.sin(a)*.15,zR+.38],[0,.45,a-Z,'ZYX'],[.11,.24,.02])}
 cyl(b,f.dark,.02,.62,[0,.6,zR+.62],0,6);bx(b,f.camo,.035,.4,.3,[0,.42,zR+.72],0,false);bx(b,f.dark,.05,.05,.62,[0,.9,zR+.32],0,false);
 // 포탑(1인, 원통) — 좌측 편심, 앞쪽 볼마운트 DT 기관총만
 tb.add(latheG([[0,0],[.48,0],[.48,.38],[.44,.46],[0,.48]],24),f.camo);cyl(tb,f.dark,.5,.05,[0,.025,0],0,24);
 hatch(tb,f,[-.06,.46,.08],.22);for(const a of[-1.2,1.2,PI])bx(tb,f.glass,.1,.025,.02,[Math.sin(a)*.475,.3,-Math.cos(a)*.475],[0,-a,0],false);
 sph(tb,f.camo,.11,[.1,.24,-.45]);cyl(tb,f.gun,.034,.42,[.1,.24,-.72],[Z,0,0],10);cyl(tb,f.gun,.016,.22,[.1,.24,-1.02],[Z,0,0],6);
 tb.add(cylG(8),f.gun,[.1,.24,-1.14],[Z,0,0],[.026,.05,.026]);for(let k=0;k<4;k++)cyl(tb,f.dark,.036,.015,[.1,.24,-.58-k*.09],[Z,0,0],10);
 for(const s of[-1,1])decal(tb,f,[s*.485,.22,.02],s,.2);
 const g=new THREE.Group();g.add(b.build());const t=tb.build();t.position.set(-.42,DK,-.32);g.add(t);g.userData.turret=t;
 return fit(g,1,.6)};

// 4. M41A3 워커 불독 — 경전차, T형 포구, 배연기
function m41Hull(b,f){const h=hullStd(b,f,{L:5.82,W:3.2,H:1.7,uw:2.6,tw:.53,wheels:5,wr:.33,rollers:3,sprY:.58,gl:1.0,rearS:.45,nose:.6});
 for(const s of[-1,1]){bx(b,f.camo,.38,.28,1.1,[s*1.38,h.ySp+.16,.4]);bx(b,f.camo,.38,.28,.8,[s*1.38,h.ySp+.16,1.75]);bx(b,f.dark,.12,.2,.25,[s*1.35,h.ySp+.12,-2.6]);decal(b,f,[s*1.305,1.5,-1.4],s,.42)}
 lights(b,f,.95,h.ySp+.15,-2.85);hatch(b,f,[-.6,1.7,-2.0],.26);grille(b,f,2.2,1.7,.85,7,.25);return h}
MODELS.m41a3=n=>{const f=F(n),b=new Batch(),tb=new Batch();const h=m41Hull(b,f);
 slabT(tb,f.camo,[[-.7,-1.25],[.7,-1.25],[1.2,-.55],[1.25,.9],[1.05,1.85],[-1.05,1.85],[-1.25,.9],[-1.2,-.55]],.78,.82,[0,.2],.08);cyl(tb,f.dark,1.0,.12,[0,.04,0],0,24);
 bx(tb,f.camo,.85,.48,.4,[0,.44,-1.3]);gun(tb,f.camo,[0,.44,-1.4],{len:3.9,r:.075,base:.17,evac:.66,evacR:1.6,evacL:.5,brake:'T'});
 cupola(tb,f,[.5,.78,.35],.34,.26,5);hmg(tb,f,[.5,1.2,.3],1.1);hatch(tb,f,[-.5,.78,.35],.28);
 bx(tb,f.dark,1.9,.3,.5,[0,.55,2.05]);bx(tb,f.canvas,1.6,.25,.4,[0,.75,2.05]);antenna(tb,f,[.85,.7,1.4]);antenna(tb,f,[-.85,.7,1.4],1.6,false);
 for(const s of[-1,1])decal(tb,f,[s*1.13,.4,.4],s,.4,.2);
 return out(b,tb,[0,1.7,-.45])};

// 6. M42A1 더스터 — M41 차체, 개방형 포탑 쌍열 40mm
MODELS.m42a1=n=>{const f=F(n),b=new Batch(),tb=new Batch();m41Hull(b,f);
 cyl(tb,f.dark,1.05,.12,[0,.04,0],0,24);bx(tb,f.dark,2.4,.08,2.6,[0,.1,.15],0,false);
 bx(tb,f.camo,2.4,.62,.07,[0,.42,-1.15],[-.3,0,0],false);for(const s of[-1,1])bx(tb,f.camo,.07,.65,2.6,[s*1.2,.42,.15],0,false);bx(tb,f.camo,2.4,.42,.07,[0,.3,1.45],0,false);
 bx(tb,f.camo,.9,.55,1.0,[0,.55,-.45]);for(const s of[-1,1]){cyl(tb,f.dark,.1,1.1,[s*.3,.78,-1.1],[Z+.3,0,0],12);gun(tb,f.gun,[s*.3,.72,-.7],{len:2.8,r:.05,base:.1,brake:'flash',el:.3})}
 for(const s of[-1,1])bx(tb,f.drum,.35,.35,.9,[s*.85,.4,.6]);trooper(tb,f,[-.6,.1,.0],0,'sit');trooper(tb,f,[.6,.1,.0],0,'sit');
 for(const s of[-1,1])decal(tb,f,[s*1.24,.45,.3],s,.42);
 return out(b,tb,[0,1.7,-.25])};

// 8. M32B1 전차회수차 — 셔먼(주조 차체) + 고정 포탑 + A형 크레인 붐
MODELS.m32cev=n=>{const f=F(n),b=new Batch();const h=shermanHull(b,f,true);
 slabT(b,f.camo,[[-.7,-1.0],[.7,-1.0],[1.05,-.55],[1.05,.75],[.75,1.1],[-.75,1.1],[-1.05,.75],[-1.05,-.55]],.95,.9,[0,0],1.95,.12);
 cupola(b,f,[.45,2.88,.3],.32,.24,5);hmg(b,f,[.45,3.3,.25],1.0);hatch(b,f,[-.45,2.88,.3],.28);
 cyl(b,f.gun,.12,.9,[-.55,2.45,-1.25],[Z-.2,0,0],12);bx(b,f.camo,.5,.45,.4,[0,2.35,-1.0]);cyl(b,f.dark,.22,.9,[0,2.4,-1.15],[0,0,Z],14);
 const ap=V(0,4.0,h.zF-1.1);for(const s of[-1,1]){seg(b,f.camo,V(s*1.15,1.55,h.zF+.75),ap,.08);seg(b,f.metal,V(s*.9,2.1,1.5),ap,.02)}
 cyl(b,f.metal,.12,.4,[ap.x,ap.y,ap.z],[0,0,Z],10);seg(b,f.metal,V(0,2.45,-1.2),ap,.025);seg(b,f.metal,ap,V(0,1.6,ap.z),.022);
 b.add(torusG(.15,.04,PI*1.5),f.dark,[0,1.45,ap.z],[0,0,PI*.25]);bx(b,f.dark,.12,.18,.12,[0,1.65,ap.z],0,false);
 bx(b,f.wood,1.8,.2,.3,[0,1.75,h.zF+.25]);
 return out(b,null)};

// 9. MTU-12 교량전차 — T-54 차체 위 12m 강체 궤도교
MODELS.mtu12=n=>{const f=F(n);return t55(f,{noTurret:true,noDrums:true,extra:(b)=>{
 cyl(b,f.camo,1.0,.15,[0,1.82,-.55],0,20);bx(b,f.camo,1.0,.7,1.2,[-.6,2.1,-2.0]);bx(b,f.glass,.7,.12,.04,[-.6,2.3,-2.62],0,false);
 for(const s of[-1,1]){const x=s*.95;
  b.add(sideExtrude([[-6.1,.15],[-5.0,-.4],[5.0,-.4],[6.1,.15],[6.1,.3],[-6.1,.3]],.9,.03),f.camo,[x,2.7,0]);
  bx(b,f.metal,1.1,.05,12.2,[x,3.03,0],0,false);for(const d of[-.52,.52])bx(b,f.camo,.07,.14,12.2,[x+d,3.12,0],0,false);
  for(let k=0;k<11;k++)bx(b,f.dark,.92,.03,.06,[x,3.06,-5.5+k*1.1],0,false)}
 for(let k=0;k<6;k++)bx(b,f.dark,.9,.12,.14,[0,2.55,-4.5+k*1.8],0,false);
 for(const z of[-2.4,1.8])for(const s of[-1,1])seg(b,f.metal,V(s*1.25,1.78,z),V(s*.95,2.4,z),.07);
 seg(b,f.dark,V(0,1.8,2.6),V(0,2.4,1.6),.09);bx(b,f.dark,2.2,.12,.2,[0,2.42,1.8],0,false);bx(b,f.dark,2.2,.12,.2,[0,2.42,-2.4],0,false)}})};

// 10. M67 Zippo — M48 차체·포탑 + 굵고 짧은 화염방사포(베트남 미 해병대)
function m48(f,{flamer=false,bwStyle=false}={}){const b=new Batch(),tb=new Batch();const L=6.9,zF=-L/2,zR=L/2,H=1.85,ySp=1.22;
 hullStd(b,f,{L,W:3.63,uw:3.1,H,tw:.66,ww:.32,wheels:6,wr:.33,rollers:5,sprY:.6,tf:zF+.55,tr:zR-.45,
  lower:[...arcPts(zF+1.3,ySp,1.25,ySp-.35,180,270),[zR-.5,.35],[zR-.1,.55],[zR-.1,ySp]],
  upper:[...arcPts(zF+1.65,ySp,1.65,H-ySp,180,90),[zR-.4,H],[zR,H-.3],[zR,ySp]]});
 for(const s of[-1,1]){bx(b,f.camo,.66,.04,.7,[s*1.48,ySp+.12,zF+.05],[.3,0,0],false);bx(b,f.dark,.3,.22,.25,[s*1.35,ySp+.2,zF+.25]);b.add(cylG(14),f.light,[s*1.35,ySp+.2,zF+.12],[Z,0,0],[.08,.04,.08]);
  bx(b,f.camo,.45,.3,1.2,[s*1.55,ySp+.17,.9]);decal(b,f,[s*1.555,1.55,-.6],s,.48)}
 hatch(b,f,[0,H,zF+1.85],.28);grille(b,f,2.6,H,1.1,8,.25);
 castT(tb,f,{R:1.45,H:.85,zs:1.28,nose:.35});bx(tb,f.dark,2.4,.36,.7,[0,.5,2.05]);bx(tb,f.canvas,2.0,.3,.5,[0,.72,2.05]);
 cyl(tb,f.camo,.5,.48,[.55,1.1,.35],0,20);periscopes(tb,f,[.55,0,.35],.5,6,1.1);sph(tb,f.camo,.46,[.55,1.33,.35],[1,.4,1]);cyl(tb,f.gun,.035,1.1,[.55,1.18,-.5],[Z,0,0],8);
 hatch(tb,f,[-.6,.88,.35],.32);
 if(flamer){bx(tb,f.camo,.8,.6,.45,[0,.45,-1.65]);gun(tb,f.gun,[0,.45,-1.75],{len:1.9,r:.16,base:.26});cyl(tb,f.camo,.23,1.1,[0,.45,-2.3],[Z,0,0],16);cyl(tb,f.dark,.1,.3,[0,.45,-3.7],[Z,0,0],10);flame(tb,f,[0,.45,-3.8],2.6,.42)}
 else{bx(tb,bwStyle?f.camo:f.canvas,.95,.62,.45,[0,.45,-1.65]);gun(tb,f.camo,[0,.45,-1.8],{len:4.3,r:.09,base:.2,evac:.74,evacR:1.6,brake:'T'})}
 antenna(tb,f,[.95,.7,1.4]);antenna(tb,f,[-.95,.7,1.4],1.6,false);for(const s of[-1,1])decal(tb,f,[s*1.47,.45,.4],s,.45,.1);
 return out(b,tb,[0,H,-.3])}
MODELS.m67=()=>m48(fac('us'),{flamer:true});

// 11. TO-55 화염방사전차 — T-55 + 우측 화염방사기
MODELS.to55=n=>{const f=F(n);return t55(f,{extra:(b,tb)=>{cyl(tb,f.dark,.12,.6,[.42,.55,-1.35],[Z,0,0],10);cyl(tb,f.gun,.06,1.2,[.42,.55,-2.0],[Z,0,0],10);cyl(tb,f.dark,.09,.15,[.42,.55,-2.6],[Z,0,0],10);flame(tb,f,[.42,.55,-2.68],2.2,.38);
 bx(b,f.drum,1.0,.5,.9,[-.9,1.95,1.6])}})};

// 12. 미군 M35 보급 트럭
MODELS.us_supply_truck=()=>truck(fac('us'),'m35');

// 13. 북베트남 구형 37mm 대공전차 — 63식(T-34 차체 + 개방 포탑 쌍열 37mm)
MODELS.nva_vintage_aa=()=>{const f=fac('nva'),b=new Batch(),tb=new Batch();const h=t34Hull(b,f);
 slabT(tb,f.camo,[[-.9,-1.2],[.9,-1.2],[1.35,-.5],[1.35,1.2],[-1.35,1.2],[-1.35,-.5]],.9,.85,[0,0],0,.05);bx(tb,f.dark,2.0,.03,2.0,[0,.86,0],0,false);
 bx(tb,f.camo,.9,.5,.7,[0,.95,-.6]);for(const s of[-1,1])gun(tb,f.gun,[s*.28,1.05,-.6],{len:2.7,r:.045,base:.1,brake:'flash',el:.45});
 trooper(tb,f,[-.6,.3,.3],0,'sit');trooper(tb,f,[.6,.3,.3],0,'sit');
 foliage(b,f,[[-1.1,1.75,1.8,.35],[1.0,1.75,2.2,.3],[.6,1.75,-2.3,.28]]);for(const s of[-1,1])decal(tb,f,[s*1.27,.42,.2],s,.42,.1);
 return out(b,tb,[0,h.H,-.6])};

// 14. 공수전차 — NATO: M551 셰리던(152mm 건런처) / 바르샤바: ASU-85
MODELS.airborne_tank=n=>{const f=F(n),b=new Batch();
 if(f.nato){const tb=new Batch();const h=hullStd(b,f,{L:6.3,W:2.82,H:1.55,tw:.45,ww:.32,wheels:5,wr:.36,sprY:.56,gl:1.5,rearS:.3,nose:.8});
  for(const s of[-1,1]){cyl(b,f.canvas,.11,5.4,[s*1.32,h.H+.06,.2],[Z,0,0],10);decal(b,f,[s*1.415,1.38,.9],s,.42)}
  hatch(b,f,[0,h.H,-1.75],.28);grille(b,f,2.0,h.H,1.2,6,.25);
  slabT(tb,f.camo,[[-.8,-1.1],[.8,-1.1],[1.15,-.5],[1.15,.9],[.9,1.4],[-.9,1.4],[-1.15,.9],[-1.15,-.5]],.75,.76,[0,.1],.06);
  bx(tb,f.camo,.9,.6,.5,[0,.4,-1.05]);gun(tb,f.camo,[0,.4,-1.2],{len:2.0,r:.17,base:.26});bx(tb,f.dark,.4,.3,.35,[.5,.8,-.85]);
  cupola(tb,f,[.5,.66,.4],.34,.24,6);hmg(tb,f,[.5,1.06,.25],1.1);bx(tb,f.camo,.75,.45,.04,[.5,1.08,-.2],[0,0,0],false);
  hatch(tb,f,[-.5,.66,.4],.28);for(const s of[-1,1])smokeLaunchers(tb,f,[s*1.05,.4,-.6],s);bx(tb,f.dark,1.6,.3,.4,[0,.45,1.55]);antenna(tb,f,[-.8,.6,1.0]);
  return out(b,tb,[0,h.H,-.3])}
 const L=6.2,zF=-L/2,zR=L/2;const h=hullStd(b,f,{L,W:2.97,H:2.05,tw:.42,ww:.3,wheels:6,wr:.35,sprY:.55,taper:.15,
  upper:[[zF,1.1],[zF+1.4,2.05],[.6,2.05],[1.0,1.6],[zR-.3,1.6],[zR,1.3],[zR,1.1]]});
 bx(b,f.camo,.6,.55,.45,[.15,1.62,zF+.85],[-.6,0,0]);gun(b,f.camo,[.15,1.62,zF+.7],{len:4.0,r:.075,base:.15,brake:'double',evac:.62,evacR:1.5});
 cupola(b,f,[-.6,2.05,-.6],.32,.22,5);hatch(b,f,[.6,2.05,-.4],.28);hmg(b,f,[.6,2.4,-.5],1.25);cyl(b,f.dark,.05,.3,[.6,2.18,-.45],0,8);
 cyl(b,f.dark,.17,.28,[-.55,1.7,zF+1.0],[Z,0,0],14);grille(b,f,1.9,1.6,1.3,6,.24);rearDrums(b,f,1.55,zR+.2,.6);
 for(const s of[-1,1])decal(b,f,[s*1.35,1.5,-.4],s,.5,.15);antenna(b,f,[-.9,2.05,.2]);
 return out(b,null)};

// 15. M901 ITV — M113 + 해머헤드 TOW 발사기
MODELS.m901=n=>{const f=F(n),b=new Batch();m113Hull(b,f);
 cyl(b,f.camo,.62,.25,[0,2.17,-.15],0,20);cyl(b,f.camo,.2,1.0,[0,2.75,-.15],0,12);bx(b,f.camo,.32,.9,.3,[0,2.7,.1]);
 bx(b,f.camo,1.0,.6,1.0,[0,3.45,-.15]);bx(b,f.glass,.4,.25,.03,[0,3.5,-.66],0,false);
 for(const s of[-1,1]){cyl(b,f.camo,.15,1.7,[s*.66,3.45,-.25],[Z,0,0],14);cyl(b,f.dark,.12,.02,[s*.66,3.45,-1.11],[Z,0,0],14)}
 cupola(b,f,[.75,2.05,.85],.3,.22,5);bx(b,f.drum,.9,.3,.5,[-.6,2.2,1.2]);
 return out(b,null)};

// 16. BMP-2 — 2인 포탑 30mm 2A42 + 콘쿠르스
MODELS.bmp2=n=>{const f=F(n),b=new Batch(),tb=new Batch();bmpHull(b,f,{hatches:2});
 slabT(tb,f.camo,[[-.7,-1.0],[.7,-1.0],[1.12,-.4],[1.15,.6],[.8,1.0],[-.8,1.0],[-1.15,.6],[-1.12,-.4]],.6,.7,[0,0],0,.05);
 bx(tb,f.camo,.38,.3,.35,[0,.32,-.95]);cyl(tb,f.gun,.07,.9,[0,.34,-1.4],[Z,0,0],12);gun(tb,f.gun,[0,.34,-1.2],{len:2.9,r:.033,base:.08,brake:'single',el:.04});
 hatch(tb,f,[-.45,.58,.2],.27);hatch(tb,f,[.45,.58,.2],.27);periscopes(tb,f,[-.45,0,.2],.3,3,.6,-.8,.8);
 cyl(tb,f.dark,.05,.25,[.15,.72,.1],0,8);cyl(tb,f.drum,.11,1.25,[.15,.88,.05],[Z,0,0],12);cyl(tb,f.dark,.12,.04,[.15,.88,-.6],[Z,0,0],12);
 for(const s of[-1,1])for(let k=0;k<3;k++)cyl(tb,f.dark,.06,.25,[s*(1.0-k*.05),.42,-.45+k*.15],[-.95,0,s*.4],10);
 for(const s of[-1,1])decal(tb,f,[s*1.08,.3,.15],s,.36,.4);
 return out(b,tb,[0,1.6,-.25])};

// 17. M3 브래들리 기병전투차 — 25mm 부시마스터, 좌측 TOW 상자
MODELS.m3_bradley=n=>{const f=F(n),b=new Batch(),tb=new Batch();const L=6.55,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:3.6,H:1.95,tw:.55,ww:.3,wheels:6,wr:.32,rollers:3,sprY:.58,skirt:.55,skirtSeg:4,taper:.04,
  upper:[[zF,1.18],[zF+.25,1.42],[zF+1.6,1.95],[zR-.05,1.95],[zR,1.18]]});
 for(const s of[-1,1]){decal(b,f,[s*1.84,.98,.8],s,.45);for(let k=0;k<8;k++)sph(b,f.metal,.03,[s*1.83,1.15,zF+.5+k*.8])}
 lights(b,f,1.2,1.4,zF+.1);hatch(b,f,[-.8,1.95,zF+1.75],.28);for(let k=0;k<5;k++)bx(b,f.dark,.9,.025,.08,[.8,1.96,zF+1.5+k*.15],0,false);
 bx(b,f.camo,2.0,1.2,.08,[0,1.3,zR+.05],[.1,0,0]);bx(b,f.dark,2.6,.35,.4,[0,2.1,zR-.3]);
 slabT(tb,f.camo,[[-1.0,-1.3],[1.0,-1.3],[1.2,-.8],[1.2,1.15],[-1.2,1.15],[-1.2,-.8]],.92,.86,[0,0],0,.05);
 bx(tb,f.camo,.45,.4,.3,[0,.42,-1.3]);gun(tb,f.gun,[0,.44,-1.4],{len:2.5,r:.04,base:.09,brake:'single'});cyl(tb,f.gun,.02,.6,[.25,.38,-1.4],[Z,0,0],8);
 bx(tb,f.camo,.5,.48,1.35,[-1.48,.55,-.05]);bx(tb,f.dark,.42,.4,.02,[-1.48,.55,-.74],0,false);for(const y of[.43,.67])cyl(tb,f.dark,.11,.03,[-1.48,y,-.75],[Z,0,0],12);bx(tb,f.metal,.2,.15,.3,[-1.05,.45,.2]);
 bx(tb,f.camo,.35,.32,.4,[.6,1.05,-.6]);bx(tb,f.glass,.25,.18,.02,[.6,1.07,-.81],0,false);cupola(tb,f,[.5,.9,.4],.32,.18,5);
 for(const s of[-1,1])smokeLaunchers(tb,f,[s*.85,.55,-1.0],s);antenna(tb,f,[-.75,.75,.8]);antenna(tb,f,[.85,.75,.85],1.5,false);
 return out(b,tb,[.25,1.95,-.45])};

// 18. BRM-1K 정찰장갑차 — BMP-1 차체, 대형 2인 포탑 + 접이식 PSNR-5 레이더
MODELS.brm1k=n=>{const f=F(n),b=new Batch(),tb=new Batch();bmpHull(b,f,{hatches:2});
 tb.add(latheG([[0,0],[1.28,0],[1.25,.12],[1.0,.48],[.62,.6],[0,.6]],28),f.camo,[0,0,0],[0,0,0],[1,1,.95]);
 bx(tb,f.camo,.35,.3,.3,[0,.3,-1.1]);gun(tb,f.gun,[0,.3,-1.15],{len:2.0,r:.065,base:.12});
 hatch(tb,f,[-.45,.58,.15],.27);hatch(tb,f,[.45,.58,.15],.27);periscopes(tb,f,[0,0,0],.75,6,.55,-1.3,1.3);
 cyl(tb,f.dark,.08,.5,[0,.75,.85],0,8);bx(tb,f.dark,1.3,.65,.1,[0,1.25,.85],[-.25,0,0]);for(let k=0;k<5;k++)bx(tb,f.metal,.04,.6,.12,[-.5+k*.25,1.25,.82],[-.25,0,0],false);
 antenna(tb,f,[-.8,.4,.6],2.2);antenna(tb,f,[.8,.4,.6],1.6,false);for(const s of[-1,1])decal(tb,f,[s*1.2,.28,0],s,.38,.3);
 return out(b,tb,[0,1.6,-.2])};

// BMP-1 포탑 (Malyutka 또는 BMP-1P 콘쿠르스)
function bmp1Turret(tb,f,p1=false){tb.add(latheG([[0,0],[1.0,0],[.96,.15],[.66,.55],[.35,.65],[0,.65]],24),f.camo);
 bx(tb,f.camo,.3,.28,.3,[0,.3,-.82]);gun(tb,f.gun,[0,.32,-.85],{len:2.05,r:.065,base:.12});cyl(tb,f.gun,.085,.15,[0,.32,-2.85],[Z,0,0],12);
 cyl(tb,f.dark,.14,.25,[.4,.55,-.6],[Z,0,0],14);cyl(tb,f.glass,.12,.02,[.4,.55,-.73],[Z,0,0],14);hatch(tb,f,[-.15,.63,.15],.26);periscopes(tb,f,[0,0,0],.7,4,.45,-1,1);
 if(!p1){bx(tb,f.dark,.07,.06,.8,[0,.72,-.85],0,false);cyl(tb,f.drum,.065,.86,[0,.82,-.95],[Z,0,0],10);b4(tb,f.drum,[0,.82,-1.38]);for(let k=0;k<4;k++)bx(tb,f.drum,.02,.22,.18,[0,.82,-.6],[0,0,k*PI/4],false)}
 else{cyl(tb,f.dark,.05,.3,[.35,.72,.2],0,8);cyl(tb,f.drum,.1,1.2,[.35,.88,.1],[Z,0,0],12);for(const s of[-1,1])for(let k=0;k<3;k++)cyl(tb,f.dark,.06,.22,[s*(.7-k*.1),.38,.55+k*.12],[-.9,0,s*.4],10)}
 for(const s of[-1,1])decal(tb,f,[s*.86,.24,.1],s,.32,.55)}
function b4(b,m,p){b.add(latheG([[0,0],[.065,0],[0,.22]],10),m,p,[-Z,0,0])}

// 19. BMP-1 근위연대 — 73mm 그롬 + 말류트카
MODELS.bmp1_guards=n=>{const f=F(n),b=new Batch(),tb=new Batch();bmpHull(b,f);bmp1Turret(tb,f);
 bx(b,f.red,.02,.25,.5,[1.415,1.3,.9],[0,0,.2],false);bx(b,f.yellow,.025,.06,.5,[1.42,1.32,.9],[0,0,.2],false);
 return out(b,tb,[0,1.6,-.35])};

// 20. 폴란드 Star 660 차량화소총대대 — 6x6 트럭 + 탑승 보병
MODELS.polish_motor_rifle=()=>truck(fac('pl'),'star');

// 21. 소련 BMP-1 차량화소총대대 — BMP-1P(콘쿠르스) + 후문 개방, 하차 보병
MODELS.soviet_motor_rifle=n=>{const f=F(n),b=new Batch(),tb=new Batch();bmpHull(b,f,{doorsOpen:true});bmp1Turret(tb,f,true);
 trooper(b,f,[-.6,0,4.1],PI*.9);trooper(b,f,[.5,0,4.3],PI*1.1);trooper(b,f,[1.7,0,3.2],PI*1.4);
 for(const s of[-1,1])bx(b,f.canvas,.5,.3,.9,[s*1.05,1.72,1.4]);
 return out(b,tb,[0,1.6,-.35])};

// 22. 연방 개혁근위 T-55 지휘대대 — 체코슬로바키아 T-55AK(안테나 3, 접이식 마스트, 발전기)
MODELS.czech_t55_command=()=>{const f=fac('cs');return t55(f,{dshk:true,antH:3.2,extra:(b,tb,h)=>{antenna(tb,f,[.8,.55,.85],2.6);antenna(b,f,[1.2,h.H,1.9],2.4);
 cyl(b,f.metal,.07,4.2,[-.95,h.H+.2,.2],[Z,0,0],8);bx(b,f.drum,.8,.45,.6,[1.0,h.H+.22,2.35]);for(const s of[-1,1])bx(b,f.white,.02,.07,1.4,[s*1.646,1.6,-1.2],0,false)}})};

// 23. 소련 T-62 근위돌파대대 — 115mm 활강포(포신 중간 배연기), T-62 바퀴 간격
MODELS.soviet_t62_guards=n=>{const f=F(n),b=new Batch(),tb=new Batch();
 const h=hullStd(b,f,{L:6.63,W:3.3,H:1.75,wheels:5,wz:[-2.3,-1.32,-.35,1.0,2.3],wr:.41,sprY:.6,gl:1.25,rearS:.3,nose:.75});
 const sl=onSlope(h.zF,h.ySp,h.zF+1.25,h.H,.55,.04);for(const s of[-1,1])bx(b,f.camo,1.25,.13,.05,[s*.58,sl.p[1],sl.p[2]+.05],[sl.rx,s*.38,0],false);
 hatch(b,f,[-.75,h.H,h.zF+1.5],.28);lights(b,f,1.0,1.55,h.zF+.55);for(let i=0;i<3;i++)bx(b,f.camo,.5,.32,.85,[1.4,h.H+.16,-.9+i*1.0]);for(let i=0;i<3;i++)bx(b,f.drum,.5,.38,.85,[-1.4,h.H+.19,-.6+i*1.0]);
 grille(b,f,2.3,h.H,1.0);rearDrums(b,f,h.H+.1,h.zR+.25);for(const s of[-1,1]){decal(b,f,[s*1.66,1.45,1.0],s,.45);bx(b,f.red,.02,.3,.5,[s*1.66,1.45,.2],0,false);bx(b,f.yellow,.025,.07,.5,[s*1.665,1.45,.2],0,false)}
 domeT(tb,f,{R:1.3,H:.8,zs:1.02});sph(tb,f.camo,.38,[0,.4,-1.25],[1.1,.8,.6]);gun(tb,f.camo,[0,.4,-1.3],{len:5.3,r:.095,base:.19,evac:.62,evacR:1.5,evacL:.7});
 cupola(tb,f,[-.55,.6,.2],.38,.22,4);hatch(tb,f,[.55,.62,.25],.32);cyl(tb,f.dark,.05,.35,[.55,.8,.25],0,8);hmg(tb,f,[.55,1.0,.2],1.3);
 cyl(tb,f.dark,.2,.3,[.58,.8,-1.1],[Z,0,0],16);cyl(tb,f.glass,.17,.02,[.58,.8,-1.26],[Z,0,0],16);
 for(const s of[-1,1])for(let k=0;k<3;k++)bx(tb,f.metal,.04,.04,.4,[s*(1.15-k*.12),.5+k*.08,.4-k*.5],[0,s*.3,0],false);
 cyl(tb,f.camo,.1,1.9,[0,.35,1.32],[0,0,Z],12);antenna(tb,f,[-.8,.55,.7]);for(const s of[-1,1])decal(tb,f,[s*1.36,.36,0],s,.42,.12);
 return out(b,tb,[0,h.H,-.35])};

// 24. M163 VADS — M113(부력함 장착) + 20mm 발칸 + 거리측정 레이더
MODELS.m163=n=>{const f=F(n),b=new Batch(),tb=new Batch();m113Hull(b,f,true);
 cyl(tb,f.camo,.85,.25,[0,.12,0],0,20);bx(tb,f.camo,1.4,.55,.07,[0,.5,-.7],[-.2,0,0],false);for(const s of[-1,1])bx(tb,f.camo,.07,.5,1.2,[s*.75,.45,-.1],0,false);
 bx(tb,f.dark,.5,.45,.9,[-.25,.55,-.1]);for(let k=0;k<6;k++){const a=k/6*PI*2;cyl(tb,f.metal,.034,2.3,[-.25+Math.cos(a)*.1,.72+Math.sin(a)*.1,-1.5],[Z+.15,0,0],6)}cyl(tb,f.dark,.2,.5,[-.25,.62,-.45],[Z+.15,0,0],14);
 for(const z of[-1.1,-2.4])cyl(tb,f.dark,.16,.07,[-.25,.72+(-z-1.5)*.15,z],[Z+.15,0,0],12);
 cyl(tb,f.dark,.05,.35,[.55,.7,-.2],0,8);const dg=latheG([[0,0],[.12,.01],[.24,.04],[.32,.09]],16);dg.rotateX(-Z);tb.add(dg,f.dish,[.55,.95,-.35]);
 bx(tb,f.drum,1.0,.5,.55,[0,.5,.7]);trooper(tb,f,[.25,.25,.15],0,'sit');
 return out(b,tb,[0,2.05,-.4])};

// 25. ZSU-23-4 쉴카 — 4연장 23mm, 후방 레이더 접시
MODELS.shilka=n=>{const f=F(n),b=new Batch(),tb=new Batch();const h=hullStd(b,f,{L:6.5,W:3.12,H:1.6,tw:.45,ww:.3,wheels:6,wr:.36,sprY:.56,gl:1.1,rearS:.35,nose:.7});
 for(const s of[-1,1]){bx(b,f.dark,.4,.3,.9,[s*1.35,1.75,1.6]);decal(b,f,[s*1.565,1.38,.8],s,.42)}hatch(b,f,[-.6,1.6,-2.1],.27);grille(b,f,2.2,1.6,1.4,6,.24);lights(b,f,1.0,1.4,-3.2);
 cyl(tb,f.dark,1.2,.12,[0,.05,0],0,24);tb.add(topExtrude([[-1.45,-1.55],[1.45,-1.55],[1.55,-.85],[1.55,1.45],[-1.55,1.45],[-1.55,-.85]],.95,.08),f.camo,[0,.1,0]);
 bx(tb,f.camo,1.4,.65,.45,[0,.55,-1.7]);
 for(const[x,y]of[[.38,.72],[-.38,.72],[.38,.42],[-.38,.42]]){cyl(tb,f.gun,.045,2.2,[x,y,-2.95],[Z,0,0],10);cyl(tb,f.gun,.075,.22,[x,y,-4.0],[Z,0,0],10);cyl(tb,f.dark,.07,.6,[x,y,-2.1],[Z,0,0],10)}
 for(const s of[-1,1]){bx(tb,f.dark,.4,.5,1.2,[s*1.72,.55,.2]);decal(tb,f,[s*1.94,.55,.2],s,.36)}
 cyl(tb,f.camo,.32,.25,[.6,1.2,.2],0,18);periscopes(tb,f,[.6,0,.2],.32,4,1.2);cyl(tb,f.dark,.12,.6,[0,1.3,1.0],0,10);
 const sd=latheG([[0,0],[.25,.02],[.5,.07],[.72,.16]],24);sd.rotateX(Z);tb.add(sd,f.dish,[0,1.85,1.05]);bx(tb,f.dark,.3,.3,.3,[0,1.6,1.0]);
 antenna(tb,f,[-1.1,1.05,1.2],1.5);
 return out(b,tb,[0,1.6,.1])};

// 26. 국군 M8 그레이하운드 — 6x6 장갑차, 개방형 원형 포탑 37mm
MODELS.kr_legacy_armor=()=>{const f=fac('rok'),b=new Batch(),tb=new Batch();
 for(const z of[-1.5,.6,1.75])for(const s of[-1,1])wheel(b,f,s*1.0,.5,z,.5,.3);
 const g=sideExtrude([[-2.5,.62],[-2.5,1.0],[-1.55,1.45],[2.2,1.45],[2.5,1.15],[2.5,.62]],1.95,.05);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>1.0)p.setX(i,p.getX(i)*(1-(y-1.0)*.35))}g.computeVertexNormals()}b.add(g,f.camo);
 for(const s of[-1,1]){bx(b,f.camo,.45,.05,4.6,[s*1.05,1.08,.15],0,false);bx(b,f.camo,.32,.3,1.0,[s*1.08,1.25,-.45]);decal(b,f,[s*1.245,1.25,-.45],s,.42)}
 bx(b,f.camo,.9,.3,.06,[0,1.25,-1.95],[-.9,0,0],false);for(const s of[-1,1])bx(b,f.glass,.3,.05,.02,[s*.35,1.3,-2.0],[-.9,0,0],false);lights(b,f,.7,1.0,-2.52);
 cyl(tb,f.camo,.85,.5,[0,.25,0],0,24);cyl(tb,f.dark,.79,.02,[0,.49,0],0,24);bx(tb,f.camo,.45,.35,.25,[0,.28,-.85]);gun(tb,f.gun,[0,.28,-.9],{len:1.9,r:.04,base:.09});
 cyl(tb,f.dark,.04,.6,[.35,.6,.4],0,8);hmg(tb,f,[.35,.95,.35],1.1,.1);trooper(tb,f,[-.25,.0,.15],0,'sit');
 for(const s of[-1,1])decal(tb,f,[s*.86,.25,0],s,.36);
 return out(b,tb,[0,1.45,.15])};

// 27. UN M4A3E2 점보 셔먼 — 용접 차체·증가장갑, 수직 측면 두꺼운 포탑
MODELS.kr_un_sherman=()=>{const f=fac('us'),b=new Batch(),tb=new Batch();const h=shermanHull(b,f,false);
 slabT(tb,f.camo,[[-.75,-1.05],[.75,-1.05],[1.05,-.6],[1.1,.7],[.85,1.3],[-.85,1.3],[-1.1,.7],[-1.05,-.6]],.82,.95,[0,0],0,.1);cyl(tb,f.dark,.95,.1,[0,.04,0],0,22);
 bx(tb,f.camo,1.25,.72,.38,[0,.4,-1.15]);gun(tb,f.camo,[0,.4,-1.3],{len:3.0,r:.075,base:.16});
 cupola(tb,f,[.45,.82,.3],.34,.28,6);hmg(tb,f,[.45,1.25,.2],1.1);hatch(tb,f,[-.45,.82,.35],.28);antenna(tb,f,[-.7,.82,.9]);
 for(const s of[-1,1])decal(tb,f,[s*1.1,.42,.2],s,.45,.05);
 return out(b,tb,[0,1.95,-.35])};

// 28. UN M26 퍼싱 — 각진 차체, 6륜·상부롤러 5, 90mm 2중 제퇴기
MODELS.kr_un_pershing=()=>{const f=fac('us'),b=new Batch(),tb=new Batch();const L=6.3,zF=-L/2;
 const h=hullStd(b,f,{L,W:3.51,uw:2.95,H:1.8,tw:.6,ww:.3,wheels:6,wr:.33,rollers:5,sprY:.6,gl:1.15,rearS:.5,nose:.7});
 const o=onSlope(zF,h.ySp,zF+1.15,h.H,.5,.06);sph(b,f.camo,.15,[.65,o.p[1],o.p[2]]);cyl(b,f.gun,.025,.5,[.65,o.p[1],o.p[2]-.3],[Z,0,0],8);
 hatch(b,f,[-.6,h.H,zF+1.4],.28);hatch(b,f,[.6,h.H,zF+1.4],.28);lights(b,f,1.25,h.ySp+.2,zF+.1);
 for(const s of[-1,1]){bx(b,f.camo,.45,.3,1.0,[s*1.5,h.ySp+.17,.5]);bx(b,f.camo,.45,.3,.8,[s*1.5,h.ySp+.17,1.9]);decal(b,f,[s*1.48,1.5,-.6],s,.45)}grille(b,f,2.4,h.H,1.0,7,.25);
 castT(tb,f,{R:1.35,H:.8,zs:1.25,nose:.2,flat:.68});bx(tb,f.camo,1.3,.75,.35,[0,.42,-1.55]);gun(tb,f.camo,[0,.42,-1.7],{len:4.1,r:.085,base:.18,brake:'double'});
 cupola(tb,f,[.55,.78,.35],.34,.26,6);hmg(tb,f,[.55,1.2,.3],1.1);hatch(tb,f,[-.55,.78,.35],.3);bx(tb,f.camo,1.4,.35,.5,[0,.5,1.65]);antenna(tb,f,[-.8,.7,1.2]);
 for(const s of[-1,1])decal(tb,f,[s*1.36,.42,.3],s,.45,.08);
 return out(b,tb,[0,h.H,-.35])};

// 29. T-34-85 (북한군) — 경사 측면, 크리스티 대형 보기륜 5개, 85mm
MODELS.kp_t34=()=>{const f=fac('kpa'),b=new Batch(),tb=new Batch();const h=t34Hull(b,f);
 slabT(tb,f.camo,[[-.75,-1.25],[.75,-1.25],[1.3,-.6],[1.35,.6],[1.1,1.45],[-1.1,1.45],[-1.35,.6],[-1.3,-.6]],.85,.78,[0,.1],0,.12);cyl(tb,f.dark,.95,.1,[0,.04,0],0,22);
 bx(tb,f.camo,.85,.55,.45,[0,.42,-1.33]);gun(tb,f.camo,[0,.42,-1.45],{len:4.3,r:.075,base:.16});
 cupola(tb,f,[-.45,.75,.65],.38,.3,5);hatch(tb,f,[.45,.75,.3],.3);for(const s of[-1,1])sph(tb,f.camo,.14,[s*.35,.82,1.05],[1,.5,1]);antenna(tb,f,[.8,.6,.9],1.8);
 for(const s of[-1,1])decal(tb,f,[s*1.2,.42,.3],s,.45,.25);
 return out(b,tb,[0,h.H,-.75])};

// 30. IS-1 중전차 — 계단형 전면, 소형 보기륜 6개, 대형 주조 포탑 85mm
MODELS.kp_is1=()=>{const f=fac('kpa'),b=new Batch(),tb=new Batch();const L=6.77,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:3.07,H:1.75,tw:.55,ww:.3,wheels:6,wr:.3,rollers:3,sprY:.6,taper:.06,
  upper:[[zF,1.2],[zF+.35,1.45],[zF+.6,1.45],[zF+1.35,1.75],[zR-.6,1.75],[zR,1.4],[zR,1.2]]});
 for(const s of[-1,1]){cyl(b,f.drum,.2,.9,[s*1.35,1.45,1.9],[Z,0,0],14);bx(b,f.camo,.4,.3,1.0,[s*1.3,1.9,-.9])}
 hatch(b,f,[0,1.75,zF+1.55],.28);lights(b,f,.9,1.5,zF+.25);grille(b,f,2.0,1.75,.9,6,.26);
 castT(tb,f,{R:1.3,H:.9,zs:1.32,nose:.3,flat:.6});bx(tb,f.camo,.75,.6,.4,[0,.45,-1.6]);cyl(tb,f.camo,.3,.5,[0,.45,-1.85],[Z,0,0],14);gun(tb,f.camo,[0,.45,-1.9],{len:4.4,r:.075,base:.15});
 cupola(tb,f,[-.5,.8,.6],.38,.3,6);hatch(tb,f,[.5,.82,.35],.3);sph(tb,f.camo,.12,[0,.45,1.72]);cyl(tb,f.gun,.025,.3,[0,.45,1.9],[Z,0,0],8);antenna(tb,f,[.8,.6,.9],1.8);
 for(const s of[-1,1])decal(tb,f,[s*1.31,.45,.2],s,.45,.1);
 return out(b,tb,[0,1.75,-.3])};

// 31. 서독 M48A2 패튼 — 보트형 주조 차체, 타원 포탑, 90mm T형 포구
MODELS.nato_de_m48=()=>m48(fac('bw_od'),{bwStyle:true});

// 32. 서독 레오파르트 1 — 7륜, 쐐기 선수, 주조 포탑 + 상부 탐조등
MODELS.nato_de_leopard1=()=>{const f=fac('bw_od'),b=new Batch(),tb=new Batch();const L=7.09,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:3.25,H:1.6,tw:.55,ww:.3,wheels:7,wr:.35,rollers:4,sprY:.6,skirt:.42,skirtSeg:6,taper:.15,nose:.9,
  upper:[[zF-.05,1.18],[zF+1.4,1.6],[zR-.25,1.6],[zR,1.35],[zR,1.18]]});
 lights(b,f,1.1,1.3,zF+.1);hatch(b,f,[-.65,1.6,zF+1.7],.28);grille(b,f,2.0,1.6,1.1,8,.25);for(const s of[-1,1])decal(b,f,[s*1.55,1.32,1.2],s,.4,.15);decalF(b,f,[0,1.38,zR+.01],.4,true);
 castT(tb,f,{R:1.32,H:.98,zs:1.45,nose:.42,flat:.58});bx(tb,f.camo,1.0,.5,.5,[0,.4,-1.85],[-.2,0,0]);gun(tb,f.camo,[0,.4,-1.95],{len:4.9,r:.085,base:.17,sleeve:3,evac:.42,evacR:1.45});
 bx(tb,f.dark,.62,.5,.45,[0,.95,-1.75]);bx(tb,f.glass,.5,.38,.02,[0,.95,-1.98],0,false);
 cupola(tb,f,[.55,.72,.35],.36,.28,6);bx(tb,f.dark,.25,.25,.15,[.55,1.12,.15]);hatch(tb,f,[-.55,.72,.4],.3);
 for(const s of[-1,1])smokeLaunchers(tb,f,[s*1.3,.45,-.3],s);bx(tb,f.dark,2.1,.35,.6,[0,.45,2.15]);antenna(tb,f,[.85,.65,1.4]);antenna(tb,f,[-.85,.65,1.4],1.6,false);
 for(const s of[-1,1])decal(tb,f,[s*1.47,.4,.5],s,.42,.1);
 return out(b,tb,[0,1.6,-.4])};

// 33. 서독 레오파르트 2A4 — 수직 평판 포탑, EMES-15, 120mm, 중장 사이드스커트
MODELS.nato_de_leopard2=()=>{const f=fac('bw3'),b=new Batch(),tb=new Batch();const L=7.72,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:3.7,H:1.68,tw:.63,ww:.32,wheels:7,wr:.36,rollers:4,sprY:.62,skirt:.62,skirtSeg:6,
  upper:[[zF,1.2],[zF+.6,1.4],[zF+1.6,1.68],[zR-.15,1.68],[zR,1.33],[zR,1.2]]});
 for(const s of[-1,1]){bx(b,f.camo,.12,.66,2.4,[s*1.93,.94,zF+1.35]);decal(b,f,[s*2.0,.95,zF+1.35],s,.42)}
 lights(b,f,1.3,1.38,zF+.4);hatch(b,f,[-.7,1.68,zF+1.85],.28);grille(b,f,2.6,1.68,1.2,9,.25);
 slabT(tb,f.camo,[[-1.6,-1.65],[1.6,-1.65],[1.75,-1.2],[1.75,1.9],[1.55,2.3],[-1.55,2.3],[-1.75,1.9],[-1.75,-1.2]],.82,[.97,.985],[0,0],0,.05);
 bx(tb,f.dark,1.0,.55,.2,[0,.42,-1.7]);gun(tb,f.camo,[0,.42,-1.75],{len:5.3,r:.1,base:.2,sleeve:3,evac:.55,evacR:1.5});
 bx(tb,f.camo,.55,.42,.8,[.72,1.0,-1.25]);bx(tb,f.glass,.4,.25,.02,[.72,1.02,-1.66],0,false);
 cyl(tb,f.camo,.22,.45,[.6,1.05,.1],0,14);bx(tb,f.glass,.25,.14,.12,[.6,1.32,.0],0,false);cupola(tb,f,[.75,.8,.65],.36,.22,6);hatch(tb,f,[-.7,.8,.55],.32);hmg(tb,f,[-.7,1.0,.35],1.0);
 for(const s of[-1,1])for(let k=0;k<2;k++)smokeLaunchers(tb,f,[s*1.78,.35,.9+k*.5],s);bx(tb,f.dark,3.2,.4,.5,[0,.5,2.5]);
 antenna(tb,f,[1.3,.8,1.8]);antenna(tb,f,[-1.3,.8,1.8],1.6,false);for(const s of[-1,1])decal(tb,f,[s*1.765,.45,1.2],s,.42);
 return out(b,tb,[0,1.68,-.25])};

// 34. 프랑스 AMX-13 — 후방 요동포탑(FL-10), 75mm 장포신, 쌍 큐폴라
MODELS.nato_fr_amx13=()=>{const f=fac('fr'),b=new Batch(),tb=new Batch();const L=4.88,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:2.51,H:1.4,tw:.35,ww:.25,wheels:5,wr:.3,rollers:2,sprY:.52,gl:.9,rearS:.15,nose:.65});
 grille(b,f,.8,1.4,zF+1.0,5,.18);hatch(b,f,[-.55,1.4,zF+1.1],.25);lights(b,f,.85,1.25,zF+.2);for(const s of[-1,1])decal(b,f,[s*1.265,1.15,-.6],s,.42);
 cyl(tb,f.camo,.95,.24,[0,.12,0],0,24);for(const s of[-1,1])cyl(tb,f.camo,.16,.2,[s*.92,.35,-.1],[0,0,Z],12);
 slabT(tb,f.camo,[[-.5,-1.15],[.5,-1.15],[.85,-.6],[.95,.4],[.82,1.65],[-.82,1.65],[-.95,.4],[-.85,-.6]],.55,.8,[0,.2],.22,.05);
 for(const s of[-1,1])cupola(tb,f,[s*.42,.7,-.2],.26,.22,5);
 gun(tb,f.camo,[0,.45,-1.15],{len:4.0,r:.062,base:.13,brake:'double'});bx(tb,f.dark,1.5,.3,.45,[0,.6,1.85]);antenna(tb,f,[-.6,.7,1.2]);
 for(const s of[-1,1])decal(tb,f,[s*.88,.5,.6],s,.36,.2);
 return out(b,tb,[0,1.4,.85])};

// AMX-30 공통
function amx30(f,b2){const b=new Batch(),tb=new Batch();const L=6.59,zF=-L/2;
 const h=hullStd(b,f,{L,W:3.1,uw:2.55,H:1.55,tw:.55,ww:.32,wheels:5,wr:.4,rollers:5,sprY:.62,gl:1.35,rearS:.2,nose:.8,skirt:b2?.45:0,skirtSeg:5});
 lights(b,f,1.1,1.3,zF+.1);hatch(b,f,[-.6,1.55,zF+1.6],.27);grille(b,f,2.2,1.55,1.0,7,.25);
 for(const s of[-1,1]){bx(b,f.camo,.25,.25,1.2,[s*1.42,h.ySp+.15,.6]);decal(b,f,[s*1.28,1.45,-.9],s,.4)}
 slabT(tb,f.camo,[[-.25,-2.0],[.25,-2.0],[1.05,-1.0],[1.3,0],[1.3,1.0],[1.1,1.5],[-1.1,1.5],[-1.3,1.0],[-1.3,0],[-1.05,-1.0]],.92,[.8,.84],[0,.3],0,.08);
 gun(tb,f.camo,[0,.4,-1.7],{len:5.0,r:.085,base:.17,sleeve:3});gun(tb,f.gun,[-.45,.48,-1.2],{len:1.5,r:.035,base:.07,el:.04});
 cupola(tb,f,[.5,.82,.25],.4,.3,7);hmg(tb,f,[.5,1.22,.05],.8);cyl(tb,f.dark,.2,.3,[.9,1.15,.05],[Z,0,0],14);hatch(tb,f,[-.5,.82,.45],.28);
 bx(tb,f.dark,2.2,.35,.5,[0,.5,1.75]);antenna(tb,f,[-.85,.6,1.1]);antenna(tb,f,[.85,.6,1.1],1.6,false);
 if(b2){bx(tb,f.camo,.5,.42,.55,[.5,.62,-1.45]);bx(tb,f.glass,.38,.28,.02,[.5,.64,-1.73],0,false);for(const s of[-1,1])for(let k=0;k<2;k++)cyl(tb,f.dark,.09,.35,[s*(1.2-k*.08),.55,-.1+k*.2],[-.9,0,s*.4],10)}
 for(const s of[-1,1])decal(tb,f,[s*1.2,.42,.5],s,.42,.15);
 return out(b,tb,[0,1.55,-.35])}
// 35. 프랑스 AMX-30B — 뾰족한 주조 포탑, 105mm, 좌측 20mm 동축포
MODELS.nato_fr_amx30=()=>amx30(fac('fr'),false);
// 36. 프랑스 AMX-30B2 — 사격통제 상자·사이드스커트·3색 위장
MODELS.nato_fr_amx30b2=()=>amx30(fac('fr3'),true);

// 37. 영국 센추리온 — 호스트만 3쌍 보기, 바주카 판, 수납함 두른 포탑, 105mm L7
MODELS.nato_uk_centurion=()=>{const f=fac('uk'),b=new Batch(),tb=new Batch();const L=7.6,zF=-L/2;
 const h=hullStd(b,f,{L,W:3.39,uw:2.75,H:1.75,tw:.6,ww:.3,wz:[-2.35,-1.75,-.35,.25,1.6,2.2],wr:.32,rollers:3,sprY:.62,gl:1.4,rearS:.3,nose:.95,skirt:.6,skirtSeg:5});
 for(const s of[-1,1]){for(let k=0;k<3;k++)bx(b,f.camo,.5,.32,1.1,[s*1.45,h.ySp+.22,-1.9+k*1.3]);decal(b,f,[s*1.72,h.ySp+.22,.7],s,.38)}
 hatch(b,f,[.65,1.75,zF+1.65],.27);lights(b,f,1.0,1.4,zF+.2);grille(b,f,2.2,1.75,1.0,8,.26);
 slabT(tb,f.camo,[[-.85,-1.4],[.85,-1.4],[1.25,-.95],[1.35,-.2],[1.35,1.6],[1.2,1.85],[-1.2,1.85],[-1.35,1.6],[-1.35,-.2],[-1.25,-.95]],.85,.86,[0,.2],0,.1);
 bx(tb,f.camo,.85,.6,.4,[0,.42,-1.45]);gun(tb,f.camo,[0,.42,-1.55],{len:4.9,r:.085,base:.18,evac:.5,evacR:1.5});
 for(const s of[-1,1]){bx(tb,f.camo,.38,.55,2.1,[s*1.5,.42,.45]);decal(tb,f,[s*1.7,.45,.6],s,.42)}bx(tb,f.camo,2.6,.5,.4,[0,.45,2.05]);
 cupola(tb,f,[.55,.8,.4],.38,.3,6);hmg(tb,f,[.55,1.22,.3],.9);hatch(tb,f,[-.55,.8,.45],.3);for(const s of[-1,1])smokeLaunchers(tb,f,[s*1.15,.5,-1.0],s);
 antenna(tb,f,[.9,.8,1.5]);antenna(tb,f,[-.9,.8,1.5],1.6,false);
 return out(b,tb,[0,1.75,-.45])};

// 38. 영국 치프틴 — 극경사 장포탑, 좌측 탐조등 상자, 120mm L11
MODELS.nato_uk_chieftain=()=>{const f=fac('uk'),b=new Batch(),tb=new Batch();const L=7.52,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:3.5,uw:3.0,H:1.55,tw:.6,ww:.3,wz:[-2.4,-1.85,-.35,.2,1.6,2.15],wr:.3,rollers:3,sprY:.6,gl:1.95,rearS:.3,nose:.9,skirt:.55,skirtSeg:6});
 hatch(b,f,[0,1.55,zF+1.95],.27);lights(b,f,1.15,1.3,zF+.1);grille(b,f,2.4,1.55,1.0,8,.26);bx(b,f.dark,2.0,.5,.4,[0,1.45,zR+.15]);
 for(const s of[-1,1])bx(b,f.camo,.5,.3,1.4,[s*1.5,h.ySp+.2,.8]);
 slabT(tb,f.camo,[[-.55,-2.3],[.55,-2.3],[1.4,-.8],[1.55,.5],[1.4,1.6],[1.0,1.95],[-1.0,1.95],[-1.4,1.6],[-1.55,.5],[-1.4,-.8]],.82,[.86,.55],[0,1.1],0,.08);
 gun(tb,f.camo,[0,.38,-1.6],{len:5.6,r:.09,base:.19,sleeve:3,evac:.5,evacR:1.45});
 bx(tb,f.camo,.5,.55,1.0,[-1.48,.55,-.5]);bx(tb,f.glass,.42,.45,.02,[-1.48,.55,-1.01],0,false);
 bx(tb,f.camo,2.0,.5,.55,[0,.4,2.15]);for(const s of[-1,1]){bx(tb,f.camo,.35,.45,1.2,[s*1.55,.4,1.0]);decal(tb,f,[s*1.73,.42,1.0],s,.4)}
 cupola(tb,f,[.6,.72,.6],.4,.3,7);hmg(tb,f,[.6,1.12,.4],.8);hatch(tb,f,[-.55,.72,.7],.3);for(const s of[-1,1])smokeLaunchers(tb,f,[s*1.1,.45,-.6],s,6);
 antenna(tb,f,[.9,.75,1.6]);antenna(tb,f,[-.9,.75,1.6],1.6,false);
 return out(b,tb,[0,1.55,-.2])};

// 39. 영국 챌린저 1 — 초밤 장갑 각진 포탑, TOGS 상자, 120mm L11
MODELS.nato_uk_challenger=()=>{const f=fac('uk'),b=new Batch(),tb=new Batch();const L=8.3,zF=-L/2,zR=L/2;
 const h=hullStd(b,f,{L,W:3.52,uw:3.1,H:1.7,tw:.62,ww:.32,wheels:6,wr:.34,rollers:4,sprY:.62,skirt:.62,skirtSeg:4,
  upper:[[zF,1.2],[zF+.7,1.52],[zF+1.7,1.7],[zR-.3,1.7],[zR,1.4],[zR,1.2]]});
 for(const s of[-1,1]){bx(b,f.camo,.08,.62,1.6,[s*1.82,.98,zF+1.0],[0,s*.15,0]);decal(b,f,[s*1.81,1.0,.6],s,.4)}
 hatch(b,f,[0,1.7,zF+1.95],.27);lights(b,f,1.2,1.42,zF+.4);grille(b,f,2.6,1.7,1.1,10,.26);
 slabT(tb,f.camo,[[-1.0,-2.1],[1.0,-2.1],[1.75,-1.2],[1.75,1.4],[1.45,1.9],[-1.45,1.9],[-1.75,1.4],[-1.75,-1.2]],.85,[.95,.9],[0,.5],0,.05);
 bx(tb,f.dark,.75,.5,.3,[0,.42,-2.1]);gun(tb,f.camo,[0,.42,-2.15],{len:5.6,r:.09,base:.19,sleeve:3,evac:.5,evacR:1.45});
 bx(tb,f.camo,.45,.5,1.3,[.75,.55,-2.2]);bx(tb,f.glass,.3,.3,.02,[.75,.55,-2.86],0,false);
 cupola(tb,f,[.65,.85,.4],.4,.28,7);hmg(tb,f,[.65,1.22,.2],.8);hatch(tb,f,[-.65,.85,.45],.32);hmg(tb,f,[-.65,1.05,.25],.8);
 for(const s of[-1,1])smokeLaunchers(tb,f,[s*1.65,.55,-1.3],s,5);bx(tb,f.dark,2.9,.45,.55,[0,.5,2.15]);for(const s of[-1,1])bx(tb,f.dark,.35,.4,1.1,[s*1.92,.5,.8]);
 antenna(tb,f,[1.1,.85,1.4]);antenna(tb,f,[-1.1,.85,1.4],1.6,false);for(const s of[-1,1])decal(tb,f,[s*2.1,.5,.8],s,.36);
 return out(b,tb,[0,1.7,-.3])};

// 40. 폴란드 SKOT 기계화보병대 — OT-64 8x8, 보트형 경사 차체, 소형 원추 포탑 KPVT
MODELS.wp_pl_mech=()=>{const f=fac('pl'),b=new Batch(),tb=new Batch();
 for(const z of[-2.55,-1.2,.75,2.1])for(const s of[-1,1])wheel(b,f,s*1.08,.55,z,.55,.32);
 const g=sideExtrude([[-3.3,.6],[-3.75,1.1],[-3.2,1.7],[-2.5,2.05],[3.3,2.05],[3.72,1.6],[3.72,.9],[3.3,.6]],2.5,.06);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>1.2)p.setX(i,p.getX(i)*(1-(y-1.2)*.25))}g.computeVertexNormals()}b.add(g,f.camo);
 bx(b,f.dark,2.0,.3,6.6,[0,.62,0]);
 for(const s of[-1,1]){bx(b,f.glass,.45,.2,.04,[s*.45,1.85,-2.9],[-.95,0,0],false);decal(b,f,[s*1.21,1.4,.0],s,.45,.25);bx(b,f.camo,.04,.4,.6,[s*1.27,1.15,-.3],0,false)}
 for(const s of[-1,1])for(const z of[1.0,2.2])bx(b,f.camo,.75,.06,.9,[s*.5,2.08,z]);cyl(b,f.dark,.1,.5,[.9,1.6,3.6],[Z,0,0],8);lights(b,f,.8,1.4,-3.45);
 antenna(b,f,[-.8,2.05,-1.6],1.8);
 tb.add(latheG([[0,0],[.58,0],[.58,.1],[.46,.42],[0,.48]],18),f.camo);bx(tb,f.camo,.22,.2,.25,[0,.22,-.55]);gun(tb,f.gun,[0,.22,-.6],{len:1.8,r:.045,base:.08});cyl(tb,f.gun,.02,.5,[.13,.25,-.85],[Z,0,0],6);
 return out(b,tb,[0,2.05,-.9])};

// 41. 소련 T-55A — 표준형(IR 탐조등, 연료드럼)
MODELS.wp_su_t55=n=>t55(F(n),{});

// 7. ZSU-57-2 — T-54 경량 차체(4륜), 대형 개방 포탑 쌍열 57mm
{MODELS.zsu57=n=>{const f=F(n);const b=new Batch();const g={wz:[-1.85,-.5,.85,2.15]};
 // 직접 구성(포탑 포함)
 const h=hullStd(b,f,{L:6.2,W:3.27,H:1.6,wheels:4,wz:g.wz,wr:.41,sprY:.6,gl:1.2,rearS:.3,nose:.75});
 hatch(b,f,[-.75,h.H,h.zF+1.45],.28);lights(b,f,1.0,1.5,h.zF+.55);grille(b,f,2.2,h.H,.9);for(let i=0;i<2;i++)bx(b,f.drum,.48,.36,1.0,[-1.38,h.H+.18,.6+i*1.1]);
 for(const s of[-1,1])decal(b,f,[s*1.645,1.4,1.2],s,.42);
 const tb=new Batch();cyl(tb,f.dark,1.25,.12,[0,.04,0],0,24);bx(tb,f.dark,2.9,.08,3.0,[0,.1,.1],0,false);
 bx(tb,f.camo,2.95,1.05,.08,[0,.55,-1.35],[-.38,0,0],false);for(const s of[-1,1])bx(tb,f.camo,.08,1.05,3.0,[s*1.48,.55,.1],[0,0,s*-.12],false);bx(tb,f.camo,2.8,.75,.08,[0,.42,1.6],0,false);
 bx(tb,f.dark,2.4,.45,.6,[0,.45,1.95],0,false);
 bx(tb,f.camo,1.1,.55,1.1,[0,.75,-.85]);for(const s of[-1,1]){cyl(tb,f.dark,.11,1.3,[s*.38,.88+.15,-1.5],[Z+.25,0,0],12);gun(tb,f.gun,[s*.38,.85,-1.1],{len:4.4,r:.055,base:.12,brake:'flash',el:.25})}
 trooper(tb,f,[-.9,.1,-.1],0,'sit');trooper(tb,f,[.9,.1,-.1],0,'sit');for(const s of[-1,1])decal(tb,f,[s*1.53,.5,.4],s,.45);
 return out(b,tb,[0,h.H,-.35])}}
// 5. 59식 중형전차 — 중국 T-54A 사본, 장전수 DShK + 인민해방군 표식 + 적기
MODELS.type59=()=>{const f=fac('pla');return t55(f,{ir:false,dshk:true,evac:.9,extra:(b,tb)=>{antenna(tb,f,[.75,.55,.8],1.6);bx(b,f.white,.02,.18,.6,[1.646,1.15,-.6],0,false);bx(b,f.white,.02,.18,.6,[-1.646,1.15,-.6],0,false)}})};

// ═════════ 레지스트리 등록 ═════════
import('./registry.js').then(r=>{for(const[id,fn]of Object.entries(MODELS))r.register?.(id,fn,{cat:'tank'})}).catch(()=>{});
