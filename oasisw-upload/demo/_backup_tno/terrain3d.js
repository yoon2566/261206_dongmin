/**
 * terrain3d.js — maps.json 의 2D 칸 지도를 3D 전장으로 바꾸는 모듈 (three.js r160, 기본 도형 + 캔버스 텍스처만 사용).
 *
 *  import {buildMap} from './maps/terrain3d.js';
 *  const api = buildMap(scene, maps.maps[key], maps.terrain, {key});
 *  api.group            — 장면에 추가된 그룹(조명 포함)
 *  api.heightAt(x,z)    — 월드 좌표의 지표 높이(건물 바닥·교량·갑판 포함)
 *  api.tileInfo(ix,iz)  — 칸 정보 {x,z,id,name,color,defense,shield,moveCost,passable,kind}
 *  api.pick(ray)        — THREE.Ray → {x,z} 칸 또는 null
 *  api.update(dt)       — 물결 애니메이션
 *  api.dispose()        — 장면에서 제거 + 지오메트리 해제(공유 텍스처·머티리얼은 캐시로 유지)
 *
 * 월드 좌표: 칸 (ix,iz) 의 중심 = (ix+.5-W/2, ?, iz+.5-H/2), 한 칸 = 1.
 */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// ═════════ 공통 유틸 ═════════
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const _e=new THREE.Euler(),_q=new THREE.Quaternion();
function mat4(p=[0,0,0],r=[0,0,0],s=1){if(typeof s==='number')s=[s,s,s];r=r||[0,0,0];_e.set(r[0]||0,r[1]||0,r[2]||0,r[3]||'XYZ');_q.setFromEuler(_e);return new THREE.Matrix4().compose(V(p[0],p[1],p[2]),_q,V(s[0],s[1],s[2]))}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function hash(x,z){const h=Math.sin(x*127.1+z*311.7)*43758.5453;return h-Math.floor(h)}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);const a=hash(xi,zi),b=hash(xi+1,zi),c=hash(xi,zi+1),d=hash(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fbm=(x,z)=>vnoise(x,z)*.5+vnoise(x*2.1+5,z*2.1+1)*.3+vnoise(x*4.3+9,z*4.3+3)*.2;
const rid=(x,z)=>1-Math.abs(2*fbm(x,z)-1);
function strHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
const C=h=>new THREE.Color(h);

// ═════════ 캔버스 텍스처(모듈 전체에서 공유) ═════════
const TXC={};const tcache=(k,f)=>TXC[k]||(TXC[k]=f());
function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
function tex(c,srgb=true,rep=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function grain(g,S,amp,R){const id=g.getImageData(0,0,S,S),d=id.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*amp;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0)}
function cracks(g,S,R,n,alpha=.6){g.lineCap='round';for(let i=0;i<n;i++){let x=R()*S,y=R()*S,a=R()*6.28;const k=8+(R()*26|0);g.strokeStyle=`rgba(14,13,12,${alpha*(.6+R()*.4)})`;g.lineWidth=.7+R()*1.5;g.beginPath();g.moveTo(x,y);
 for(let j=0;j<k;j++){a+=(R()-.5)*1.1;x+=Math.cos(a)*6;y+=Math.sin(a)*6;g.lineTo(x,y)}g.stroke()}}
function stains(g,S,R,n,rgb,a0){for(let i=0;i<n;i++){const x=R()*S,y=R()*S,r=8+R()*34;const gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,`rgba(${rgb},${a0})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}}
const groundTex=()=>tcache('ground',()=>{const S=256,[c,g]=canvas(S);const R=rng(3);g.fillStyle='#b8b8b8';g.fillRect(0,0,S,S);grain(g,S,60,R);
 for(let i=0;i<900;i++){g.strokeStyle=`rgba(${R()<.5?'60,60,60':'230,230,230'},${.18+R()*.25})`;const x=R()*S,y=R()*S;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*3,y-2-R()*4);g.stroke()}return tex(c)});
const asphaltTex=()=>tcache('asphalt',()=>{const S=256,[c,g]=canvas(S);const R=rng(41);g.fillStyle='#55585a';g.fillRect(0,0,S,S);grain(g,S,30,R);
 for(let i=0;i<10;i++){g.fillStyle=`rgba(${R()<.5?'28,30,32':'112,112,108'},${.12+R()*.16})`;g.fillRect(R()*S,R()*S,10+R()*40,8+R()*26)}stains(g,S,R,14,'14,14,14',.3);cracks(g,S,R,16);return tex(c)});
const dirtTex=()=>tcache('dirt',()=>{const S=256,[c,g]=canvas(S);const R=rng(45);g.fillStyle='#d0c8bc';g.fillRect(0,0,S,S);grain(g,S,40,R);
 for(let i=0;i<600;i++){g.fillStyle=R()<.6?`rgba(240,236,228,${.4+R()*.4})`:`rgba(90,80,70,${.1+R()*.15})`;g.fillRect(R()*S,R()*S,1+R()*4,1+R()*3)}stains(g,S,R,10,'60,50,40',.15);return tex(c)});
const slabTex=()=>tcache('slab',()=>{const S=256,[c,g]=canvas(S);const R=rng(42);g.fillStyle='#c4c2b9';g.fillRect(0,0,S,S);grain(g,S,22,R);
 for(let y=0;y<S;y+=32)for(let x=0;x<S;x+=32){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${R()*.07})`;g.fillRect(x,y,32,32)}
 g.strokeStyle='rgba(40,40,38,.5)';g.lineWidth=1.5;for(let i=0;i<=S;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,S);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(S,i);g.stroke()}
 stains(g,S,R,10,'30,28,25',.22);cracks(g,S,R,8,.45);return tex(c)});
const cobbleTex=()=>tcache('cobble',()=>{const S=256,[c,g]=canvas(S);const R=rng(43);g.fillStyle='#5f5b55';g.fillRect(0,0,S,S);
 for(let y=0,row=0;y<S;y+=12,row++)for(let x=-(row%2)*8;x<S;x+=16){const l=150+R()*45|0;g.fillStyle=`rgb(${l},${l-6},${l-16})`;g.fillRect(x+1,y+1,14,10)}grain(g,S,18,R);stains(g,S,R,12,'20,18,16',.25);return tex(c)});
function facadeTex(seed,o={}){return tcache('fac'+seed+JSON.stringify(o),()=>{const S=256,[c,g]=canvas(S);const R=rng(seed);g.fillStyle=o.base||'#ebe5d9';g.fillRect(0,0,S,S);grain(g,S,16,R);
 if(o.brick){g.strokeStyle='rgba(60,60,60,.35)';g.lineWidth=1;for(let y=0;y<S;y+=8){g.beginPath();g.moveTo(0,y);g.lineTo(S,y);g.stroke();for(let x=(y/8%2)*8;x<S;x+=16){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+8);g.stroke()}}}
 for(let cy=0;cy<4;cy++)for(let cx=0;cx<4;cx++){const x=cx*64,y=cy*64,st=R();if(o.blank&&R()<o.blank)continue;
  const ww=o.small?18:36,wh=o.small?22:36,ox=x+32-ww/2,oy=y+30-wh/2;
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(ox-3,oy+wh,ww+6,4);
  if(st<(o.dmg?.6:.92)){g.fillStyle=o.frame||'#7a766c';g.fillRect(ox-2,oy-2,ww+4,wh+4);const gr=g.createLinearGradient(0,oy,0,oy+wh);gr.addColorStop(0,'#64808f');gr.addColorStop(1,'#202c33');g.fillStyle=gr;
   if(o.arched){g.beginPath();g.moveTo(ox,oy+wh);g.lineTo(ox,oy+ww/2);g.arc(ox+ww/2,oy+ww/2,ww/2,Math.PI,0);g.lineTo(ox+ww,oy+wh);g.fill()}else g.fillRect(ox,oy,ww,wh);
   g.fillStyle=o.frame||'#7a766c';g.fillRect(ox+ww/2-1,oy,2,wh);if(!o.small)g.fillRect(ox,oy+wh/2-1,ww,2);
   if(o.shutter){g.fillStyle=o.shutter;g.fillRect(ox-9,oy,7,wh);g.fillRect(ox+ww+2,oy,7,wh)}}
  else if(st<.78){g.fillStyle='#0d0d0d';g.fillRect(ox,oy,ww,wh)}
  else{const gr=g.createLinearGradient(0,oy+wh,0,oy-20);gr.addColorStop(0,'rgba(10,9,8,.9)');gr.addColorStop(1,'rgba(10,9,8,0)');g.fillStyle=gr;g.fillRect(ox-8,oy-20,ww+16,wh+20);g.fillStyle='#070707';g.fillRect(ox,oy,ww,wh)}}
 for(let i=0;i<10;i++){const x=R()*S;const gr=g.createLinearGradient(0,0,0,S);gr.addColorStop(0,'rgba(40,36,30,0)');gr.addColorStop(1,'rgba(40,36,30,.2)');g.fillStyle=gr;g.fillRect(x,R()*S*.5,3+R()*8,S)}
 return tex(c)})}
const mudTex=()=>tcache('mud',()=>{const S=128,[c,g]=canvas(S);const R=rng(47);g.fillStyle='#e8dcc4';g.fillRect(0,0,S,S);grain(g,S,26,R);stains(g,S,R,10,'120,100,70',.25);cracks(g,S,R,8,.35);
 for(let i=0;i<160;i++){g.fillStyle=`rgba(180,150,90,${.4+R()*.4})`;g.fillRect(R()*S,R()*S,2+R()*3,1)}return tex(c)});
const thatchTex=()=>tcache('thatch',()=>{const S=128,[c,g]=canvas(S);const R=rng(48);g.fillStyle='#d8c389';g.fillRect(0,0,S,S);
 for(let i=0;i<1400;i++){const x=R()*S,y=R()*S;g.strokeStyle=R()<.5?`rgba(120,95,50,${.3+R()*.4})`:`rgba(250,235,180,${.3+R()*.3})`;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*2,y+4+R()*6);g.stroke()}
 for(let y=0;y<S;y+=16){g.fillStyle='rgba(80,60,30,.25)';g.fillRect(0,y,S,2)}return tex(c)});
const roofTileTex=()=>tcache('rooftile',()=>{const S=128,[c,g]=canvas(S);const R=rng(49);g.fillStyle='#d8d8d8';g.fillRect(0,0,S,S);grain(g,S,20,R);
 for(let y=0;y<S;y+=12){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y,S,2);for(let x=(y/12%2)*8;x<S;x+=16){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${R()*.12})`;g.fillRect(x,y+2,16,10);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,y+2,1,10)}}return tex(c)});
const plankTex=()=>tcache('plank',()=>{const S=128,[c,g]=canvas(S);const R=rng(50);g.fillStyle='#c8b090';g.fillRect(0,0,S,S);grain(g,S,24,R);
 for(let x=0;x<S;x+=16){g.fillStyle='rgba(40,25,10,.45)';g.fillRect(x,0,2,S);g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${R()*.1})`;g.fillRect(x+2,0,14,S)}return tex(c)});
const plateTex=()=>tcache('plate',()=>{const[c,g]=canvas(128);g.fillStyle='#7a858b';g.fillRect(0,0,128,128);const R=rng(5);for(let i=0;i<300;i++){g.fillStyle=`rgba(0,0,0,${R()*.06})`;g.fillRect(R()*128,R()*128,4+R()*12,2+R()*6)}
 g.strokeStyle='#4b5559';g.lineWidth=2;for(let i=0;i<=128;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(128,i);g.stroke()}
 g.fillStyle='#545e63';for(let x=8;x<128;x+=16)for(const y of[3,61,67,125]){g.beginPath();g.arc(x,y,1.3,0,7);g.fill()}return tex(c)});
const waterNormal=()=>tcache('wnorm',()=>{const S=128,[c,g]=canvas(S);const id=g.createImageData(S,S);const WV=[[1,2,0,1],[3,-1,1.3,.6],[-2,3,2.1,.5],[5,2,.4,.3],[-4,-5,3.3,.25],[7,-3,1.1,.18]];
 const hf=(x,y)=>{let h=0;for(const[a,b,ph,amp]of WV)h+=Math.sin(2*Math.PI*(a*x+b*y)/S+ph)*amp;return h};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=hf(x+1,y)-hf(x-1,y),dy=hf(x,y+1)-hf(x,y-1);const n=V(-dx*2,-dy*2,1).normalize();const i=(y*S+x)*4;id.data[i]=(n.x*.5+.5)*255;id.data[i+1]=(n.y*.5+.5)*255;id.data[i+2]=(n.z*.5+.5)*255;id.data[i+3]=255}
 g.putImageData(id,0,0);const t=tex(c,false);t.repeat.set(1,1);return t});
const scorchTex=()=>tcache('scorch',()=>{const S=128,[c,g]=canvas(S);const R=rng(46);for(let i=0;i<26;i++){const x=64+(R()-.5)*50,y=64+(R()-.5)*50,r=10+R()*30;const gr=g.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,'rgba(8,7,6,.5)');gr.addColorStop(1,'rgba(8,7,6,0)');g.fillStyle=gr;g.fillRect(0,0,S,S)}
 const gr=g.createRadialGradient(64,64,2,64,64,40);gr.addColorStop(0,'rgba(5,5,5,.9)');gr.addColorStop(1,'rgba(5,5,5,0)');g.fillStyle=gr;g.fillRect(0,0,S,S);return tex(c,true,false)});
const skyTex=cols=>tcache('sky'+cols.join(),()=>{const[c,g]=canvas(4,256);const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,cols[0]);gr.addColorStop(.55,cols[1]);gr.addColorStop(1,cols[2]);g.fillStyle=gr;g.fillRect(0,0,4,256);return tex(c,true,false)});

// ═════════ 공유 지오메트리 ═════════
const GC=new Map();const gc=(k,f)=>{if(!GC.has(k)){const g=f();g.userData.shared=true;GC.set(k,g)}return GC.get(k)};
const boxG=()=>gc('box',()=>new THREE.BoxGeometry(1,1,1));
const cylG=(s=12)=>gc('cyl'+s,()=>new THREE.CylinderGeometry(1,1,1,s));
const coneG=(s=8)=>gc('cone'+s,()=>{const g=new THREE.ConeGeometry(1,1,s);g.translate(0,.5,0);return g});
const sphG=()=>gc('sph',()=>new THREE.SphereGeometry(1,12,8));
const domeG=()=>gc('dome',()=>new THREE.SphereGeometry(1,14,7,0,Math.PI*2,0,Math.PI/2));
const planeTopG=()=>gc('ptop',()=>{const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);return g});
const rbox=(w,h,d,r)=>gc(`rb${w},${h},${d},${r}`,()=>new RoundedBoxGeometry(w,h,d,1,r??Math.min(w,h,d)*.18));
const torusG=(r,t)=>gc(`to${r},${t}`,()=>new THREE.TorusGeometry(r,t,6,18));
const moundG=()=>gc('mound',()=>new THREE.LatheGeometry([[0,0],[1,0],[.75,.35],[.45,.75],[.15,.97],[0,1]].map(([r,y])=>new THREE.Vector2(r,y)),10));
// 지붕: 너비 w(x) × 깊이 d(z), 높이 h, 용마루 반길이 r (r=w/2 → 맞배, r<w/2 → 우진각)
function roofGeo(w,d,h,r){const a=w/2,b=d/2;r=Math.min(a,Math.max(0,r));const P=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-r,h,0],[r,h,0]];
 const F=[[3,2,5],[3,5,4],[1,0,4],[1,4,5],[2,1,5],[0,3,4]];const pos=[];for(const f of F)for(const i of f)pos.push(...P[i]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
function jitterGeo(g,amt,seed){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const h=hash(Math.round(v.x*1e3)+seed,Math.round(v.y*1e3)*7+Math.round(v.z*1e3)*13);v.multiplyScalar(1+(h-.5)*amt);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}

// ═════════ 같은 머티리얼끼리 합치는 배처 ═════════
const KEEP=['position','normal','uv'];
function boxUV(g,su,sv){const p=g.attributes.position,uv=g.attributes.uv,a=V(),b=V(),c=V(),n=V();
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.subVectors(c,b).cross(a.clone().sub(b));
  const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
  for(let k=0;k<3;k++){const x=p.getX(i+k),y=p.getY(i+k),z=p.getZ(i+k);let u,v;if(ay>=ax&&ay>=az){u=x;v=z}else if(ax>=az){u=z;v=y}else{u=x;v=y}uv.setXY(i+k,u*su,v*sv)}}}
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
 build(cast=true,recv=true){const grp=new THREE.Group();for(const[mat,gs]of this.m){const geo=mergeGeometries(gs);for(const g of gs)g.dispose();const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=cast&&!mat.transparent;mesh.receiveShadow=recv;grp.add(mesh)}return grp}
}

// ═════════ 테마 ═════════
const BASE_PAL={plain:'#7b9748',forest:'#4a6630',hill:'#8a9050',rock:'#8b8573',settle:'#85857d',dirt:'#8a7a5c',mud:'#4c4834',far:'#667f41',paddy:'#6a8a40',sand:'#b8a57a',snow:'#eef2f5'};
const THEMES={
 generic:{label:'일반(온대)',sky:['#6f97b8','#b3c6cf','#d4dbd4'],fog:0xc6d0cc,sun:0xffe6c4,sunI:2.7,hemi:[0xdfe9ff,0x4a5530,.6],exp:1.05,pal:{},
  water:0x235468,trees:[['pine',.5],['broad',.5]],scatter:'broad',build:'urban',village:'euro',road:'asphalt',bridge:'truss',fort:'concrete',trench:'bags',bag:'#a3916a',war:.5,hs:1,bush:[.22,.35,.24]},
 china1940s:{label:'국공 내전 · 1940년대 중국',sky:['#8ea3b0','#c9c7b5','#d8d0bb'],fog:0xcfc8b3,sun:0xffe2b8,sunI:2.6,hemi:[0xe6e2d0,0x5a5235,.62],exp:1.05,
  pal:{plain:'#8f9a55',forest:'#4d6632',hill:'#9a8d5c',rock:'#8e8270',settle:'#8a8070',dirt:'#94805a',far:'#7f8a4c',mud:'#5a5038'},
  water:0x4d6658,trees:[['pine',.35],['broad',.45],['bamboo',.2]],scatter:'broad',build:'china',village:'china',road:'dirt',bridge:'stone',fort:'brick',trench:'earth',bag:'#9b8a68',war:.45,hs:.95,bush:[.2,.35,.25],poles:true},
 vietnam:{label:'베트남 · 정글과 논',sky:['#7d9fb0','#c3cfc6','#dde2d2'],fog:0xc8d2c4,sun:0xfff0d0,sunI:2.8,hemi:[0xe2ecdf,0x405a2a,.66],exp:1.04,
  pal:{plain:'#6f9a3c',forest:'#3a5c22',hill:'#6e8a3a',rock:'#7d7360',settle:'#8f7a58',dirt:'#a0633c',far:'#4f7a2e',mud:'#4c4428',paddy:'#5f8a3a'},
  water:0x55603e,trees:[['palm',.3],['jungle',.5],['bamboo',.2]],scatter:'palm',build:'viet',village:'viet',road:'dirt',bridge:'wood',fort:'log',trench:'logs',bag:'#8f8462',war:.35,hs:.9,bush:[.25,.45,.22],poles:true},
 korea:{label:'한국 전쟁 · 1950 여름',sky:['#7b9cba','#bccad2','#d8dcd2'],fog:0xc9d0cb,sun:0xffe8c8,sunI:2.7,hemi:[0xdfe8f0,0x4d5530,.6],exp:1.05,
  pal:{plain:'#8a9650',forest:'#41602e',hill:'#86844f',rock:'#857e6c',settle:'#857c6c',dirt:'#8f7f5c',far:'#6c7f42'},
  water:0x2f5a68,trees:[['pine',.65],['broad',.35]],scatter:'pine',build:'korea',village:'korea',road:'dirt',bridge:'truss',fort:'log',trench:'bags',bag:'#9f8e68',war:.5,hs:1.05,bush:[.22,.35,.24],poles:true},
 korea_winter:{label:'한국 전쟁 · 장진호 겨울',sky:['#8e9db0','#c3cad3','#e1e4e8'],fog:0xd8dde2,sun:0xdfe8ff,sunI:2.0,hemi:[0xe8eeff,0x9aa0a8,.95],exp:1.0,
  pal:{plain:'#e6ebee',forest:'#dfe5e8',hill:'#e2e6e9',rock:'#7f858c',settle:'#cfd4d6',dirt:'#b9bbb8',mud:'#8f9ba3',far:'#e0e5e8',paddy:'#e6ebee'},
  water:0xb7cbd6,ice:true,trees:[['snowpine',1]],scatter:'snowpine',build:'korea',village:'korea',road:'snow',bridge:'truss',fort:'log',trench:'bags',bag:'#cfcbbf',war:.5,hs:1.15,snowRoof:true,bush:[.4,.08,.75],snowLine:-9,poles:true,backdrop:'#c9d0d6'},
 afghan:{label:'아프가니스탄 · 산악',sky:['#4f86c0','#a9c3d8','#e0d8c4'],fog:0xd9d2bf,sun:0xfff0d8,sunI:3.0,hemi:[0xe8eef5,0x6a5a40,.55],exp:1.02,
  pal:{plain:'#a99d72',forest:'#6a7040',hill:'#9c8c66',rock:'#8a7d66',settle:'#b09a72',dirt:'#b4a47c',far:'#a39570',mud:'#6a6250'},
  water:0x4f7d80,trees:[['poplar',1]],scatter:null,build:'qala',village:'qala',road:'gravel',bridge:'stone',fort:'stone',trench:'bags',bag:'#a8956c',war:.35,hs:1.25,bush:[.15,.25,.3],snowLine:1.55,backdrop:'#9a8d72'},
 west_germany:{label:'서독 · 풀다~라인',sky:['#7f97ad','#b9c4ca','#d3d8d4'],fog:0xc3cbcc,sun:0xfff0dc,sunI:2.5,hemi:[0xdfe8f0,0x45602c,.65],exp:1.05,
  pal:{plain:'#6e8c4a',forest:'#3a5a28',hill:'#7a8f50',rock:'#878376',settle:'#8a8a82',far:'#5f8a3e',dirt:'#857a5e'},
  water:0x2c5562,trees:[['broad',.55],['pine',.45]],scatter:'broad',build:'euro',village:'euro',road:'asphalt',bridge:'girder',fort:'concrete',trench:'bags',bag:'#8f8a68',war:.35,hs:.9,bush:[.24,.4,.24]},
 czech1968:{label:'체코슬로바키아 · 1968',sky:['#8197aa','#bcc3c4','#d6d3c8'],fog:0xc6c8c2,sun:0xffeedc,sunI:2.5,hemi:[0xe0e6ea,0x4d5838,.65],exp:1.05,
  pal:{plain:'#7a9a4a',forest:'#3e5c2c',hill:'#83965a',rock:'#878274',settle:'#8d8a82',far:'#6a8a44'},
  water:0x2e5866,trees:[['broad',.65],['pine',.35]],scatter:'broad',build:'prague',village:'euro',road:'asphalt',bridge:'girder',fort:'concrete',trench:'barricade',bag:'#9a8e6c',war:.2,hs:.85,bush:[.24,.4,.24]},
 desert:{label:'중동 1973 · 시나이 사막',sky:['#5f95c8','#b4cde0','#efe2c4'],fog:0xe6dcc4,sun:0xfff2dc,sunI:3.2,hemi:[0xeef2f8,0x8a7550,.55],exp:1.0,
  pal:{plain:'#c8b083',forest:'#6f7a40',hill:'#b49c70',rock:'#a08b68',settle:'#c2b08a',dirt:'#b8a27a',far:'#c6ae82',mud:'#8a7a5a'},
  water:0x2f7f86,trees:[['palm',1]],scatter:null,build:'mideast',village:'mideast',road:'desert',bridge:'pontoon',fort:'sand',trench:'bags',bag:'#c2ad80',war:.35,hs:.85,bush:[.13,.25,.32],dunes:true},
 naval_deck:{label:'함상전 · 군함 갑판',sky:['#5f8fb8','#a9c2d4','#d0dbe0'],fog:0xbccad4,sun:0xfff0dc,sunI:2.8,hemi:[0xe2ecf5,0x2a4050,.6],exp:1.05,pal:{},
  water:0x16465e,naval:true,trees:[],scatter:null,build:'urban',village:'urban',road:'asphalt',bridge:'girder',fort:'concrete',trench:'bags',bag:'#a3916a',war:.3,hs:1,bush:[.22,.35,.24]},
};
for(const[k,t]of Object.entries(THEMES)){t.key=k;t.pal={...BASE_PAL,...t.pal}}
export const THEME_LIST=Object.fromEntries(Object.entries(THEMES).map(([k,t])=>[k,t.label]));

/** 지도 key·이름·설명·규칙 이름으로 테마 선택 */
export function pickTheme(key,mapDef,rules){
 const k=(key||'').toLowerCase(),txt=`${mapDef?.name||''} ${mapDef?.desc||''}`,names=Object.values(rules||{}).map(r=>r.name||'').join(' ');
 if(/carrier|tonkin|deck/.test(k)||/함상|갑판/.test(txt)||/비행갑판|함교/.test(names))return 'naval_deck';
 if(/korea5|winter|chosin/.test(k)||/장진|설원|겨울|혹한/.test(txt+names))return 'korea_winter';
 if(/^korea/.test(k))return 'korea';
 if(/^campaign|^new_order/.test(k)||/국공|양쯔|상하이|대아/.test(txt))return 'china1940s';
 if(/vietnam|river_village/.test(k)||/정글|베트남|메콩/.test(txt+names))return 'vietnam';
 if(/slovak|prague|czech/.test(k)||/프라하|체코|블타바|다뉴브/.test(txt+names))return 'czech1968';
 if(/afghan/.test(k)||/흙벽|아프간|카불/.test(txt+names))return 'afghan';
 if(/europe/.test(k)||/풀다|라인|베저|카셀/.test(txt))return 'west_germany';
 if(/middle_east/.test(k)||/사막|수에즈|시나이|운하/.test(txt+names))return 'desert';
 if(/mountain/.test(k))return 'generic';
 return 'generic';
}

// ═════════ 칸 종류(규칙 이름 → 3D 변형) ═════════
const DEFAULT_NAMES={11:'절벽',12:'바위 엄폐호'};
function kindOf(id,nm,th,txt){
 nm=nm||'';
 if(th.naval){
  if(id===4||/해수|해면|바다/.test(nm))return 'sea';
  if(/함교/.test(nm))return 'island';
  if(/격납고/.test(nm))return 'hangarBay';
  if(/격벽/.test(nm))return 'bulkhead';
  if(/방폭/.test(nm))return 'blastwall';
  if(/사다리|현문/.test(nm))return id===10?'hatch':'gangway';
  if(/활주/.test(nm))return 'deckRunway';
  if(/통로|연결교/.test(nm))return 'deckWalk';
  if(/적재|보급/.test(nm))return 'cargo';
  if(/포좌|포대/.test(nm))return 'gunmount';
  if(/상부/.test(nm))return 'deckRaised';
  if(/진지|참호/.test(nm))return 'deckNest';
  return {1:'cargo',2:'deckRaised',3:'island',5:'gangway',6:'bulkhead',7:'blastwall',8:'deckWalk',10:'hatch'}[id]||'deck';
 }
 switch(id){
  case 0: if(/논/.test(nm)||(th.key==='vietnam'&&/논/.test(txt)&&/개활|평야/.test(nm)))return 'paddy';if(/광장/.test(nm))return 'plaza';return 'plain';
  case 1: if(/공원/.test(nm))return 'park';if(/정글/.test(nm)||th.key==='vietnam')return 'jungle';return 'forest';
  case 2: if(/붕괴|잔해/.test(nm))return 'rubble';if(/제방/.test(nm))return 'berm';if(/고원/.test(nm))return 'plateau';if(/능선|바위|암석/.test(nm))return 'ridge';return 'hill';
  case 3: if(/공항|비행/.test(nm))return 'airport';if(/흙벽/.test(nm)||th.key==='afghan')return 'qala';if(/취락/.test(nm)||th.key==='desert')return 'settle';if(/마을|촌/.test(nm))return 'village';return 'city';
  case 4: if(/운하/.test(nm))return 'canal';if(/배수/.test(nm))return 'ditch';return 'water';
  case 5: return 'bridge';
  case 6: if(/검문/.test(nm))return 'checkpoint';return 'fort';
  case 7: if(/활주로/.test(nm))return 'rwbar';if(/바리케이드/.test(nm))return 'barricade';return th.trench==='barricade'&&/시가|도심/.test(nm)?'barricade':'trench';
  case 8: if(/활주로/.test(nm))return 'runway';return 'road';
  case 9: return 'deck';
  case 10: return 'hatch';
  case 11: return 'cliff';
  case 12: if(/고개|고갯|산길/.test(nm))return 'pass';return 'bunker';
 }
 return 'plain';
}
const KT={hill:.7,ridge:1.15,plateau:.62,berm:.5,cliff:1.85,bunker:.5,pass:.3,forest:.02,jungle:.03};
const KR={hill:.08,ridge:.34,plateau:.05,berm:.02,cliff:.55,bunker:.22,pass:.06};
const WETK=new Set(['water','canal','ditch','bridge','sea']);
const SLABK=new Set(['city','village','qala','settle','airport','fort','checkpoint','plaza','apron','runway','rwbar','rubble']);
const SETTLEK=new Set(['city','village','qala','settle','airport']);
const ROADLINK=new Set(['road','pass','bridge','checkpoint','runway','apron','barricade','rwbar']);
const DECK_Y=.42,WATER_Y=-.08,BED=-.3;

// ═════════ 테마별 머티리얼(캐시) ═════════
const ENV_I=.5;
function std(color,rough=.8,metal=0,extra={}){const m=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});m.envMapIntensity=ENV_I;return m}
const uvb=(m,s,t=s)=>{m.userData.uvBox=[s,t];return m};
let COMMON=null;
function common(){if(COMMON)return COMMON;COMMON={
 fol:std(0xffffff,.88,0,{flatShading:true}),rock:std(0xffffff,.92,0,{flatShading:true}),chunk:std(0xffffff,.92,0,{flatShading:true}),bag:std(0xffffff,.95),
 bark:std(0x5b4230,.9),barkPalm:std(0x7a6448,.9),bamboo:std(0x9aa860,.7),snow:std(0xf2f5f8,.9),
 scorch:new THREE.MeshStandardMaterial({map:scorchTex(),transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
};return COMMON}
const MCACHE={};
function mats(th){if(MCACHE[th.key])return MCACHE[th.key];const P=th.pal;
 const fac=(seed,o,cols,s=1)=>{const t=facadeTex(seed,o);return cols.map(c=>uvb(std(c,.88,0,{map:t}),s/(.075*4),s/(.1*4)))};
 const M={
  asphalt:uvb(std(0xffffff,.9,0,{map:asphaltTex()}),.6),dash:std(0xe8e2c8,.7),
  dirtRoad:uvb(std(C(P.dirt).multiplyScalar(1.15),.97,0,{map:dirtTex()}),.8),gravel:uvb(std(C(P.dirt).lerp(C('#e8e0d0'),.35),.95,0,{map:dirtTex()}),.9),
  snowRoad:uvb(std(0xc8c6c0,.95,0,{map:dirtTex()}),.8),desertRoad:uvb(std(0xc4b8a0,.9,0,{map:asphaltTex()}),.6),
  concrete:uvb(std(th.key==='desert'?0xd8c8a4:0xffffff,.92,0,{map:slabTex()}),1),concreteDk:std(0x6f7169,.9),slit:std(0x111312,.9),
  sidewalk:uvb(std(0xffffff,.9,0,{map:slabTex()}),1),pave:uvb(std(0xffffff,.9,0,{map:cobbleTex()}),.9),
  yard:uvb(std(C(P.settle).multiplyScalar(1.25),.97,0,{map:dirtTex()}),.8),
  roof:std(0x54575a,.85),
  roofRed:uvb(std(th.snowRoof?0xf0f2f4:0xa04a30,.8,0,{map:roofTileTex()}),2.4),roofBrown:uvb(std(th.snowRoof?0xe8eaec:0x6e4a36,.8,0,{map:roofTileTex()}),2.4),
  roofSlate:uvb(std(th.snowRoof?0xe8eaec:0x4c5054,.75,0,{map:roofTileTex()}),2.4),roofDark:uvb(std(th.snowRoof?0xeef0f2:0x45494d,.75,0,{map:roofTileTex()}),2.8),
  thatch:uvb(std(th.snowRoof?0xeceff1:0xc2a868,.95,0,{map:thatchTex()}),2.2),straw:uvb(std(th.snowRoof?0xe6e9eb:0xa98f58,.95,0,{map:thatchTex()}),2.2),
  mud:uvb(std(0xc8ab80,.95,0,{map:mudTex()}),1.6),mudLt:uvb(std(0xd8c4a0,.95,0,{map:mudTex()}),1.6),plaster:uvb(std(0xe8e2d6,.9,0,{map:mudTex()}),1.4),
  whitewash:uvb(std(0xe6e2d6,.9,0,{map:mudTex()}),1.4),
  wood:uvb(std(0x7a5a3a,.85,0,{map:plankTex()}),2),woodDk:std(0x4a3626,.85),bambooWall:uvb(std(0xc8b478,.9,0,{map:plankTex()}),3),
  stone:uvb(std(0xb2ab9c,.88,0,{map:slabTex()}),2),stoneDk:std(0x7d776c,.9),brick:uvb(std(0x8f8c88,.88,0,{map:facadeTex(77,{base:'#c8c8c8',brick:true,blank:.75,small:true,frame:'#4a3a2a'})}),1/(.075*4),1/(.1*4)),
  steel:std(0x56603f,.55,.5),steelGrey:std(0x6d777c,.5,.55),rust:std(0x5a4232,.7,.4),steelRust:std(0x4a3b30,.6,.5),wire:std(0x8a8c8e,.4,.8),
  glass:std(0x22303a,.15,.4),red:std(0xb33a2a,.6),white:std(0xe8e8e2,.6),yellow:std(0xd8b030,.6),black:std(0x161616,.8),olive:std(0x55603a,.75),drum:std(0x5b3d2c,.7,.4),
  copper:std(0x5d8c74,.6,.3),bronze:std(0x4f5a48,.45,.65),gold:std(0xc9a040,.4,.7),dome:std(th.key==='desert'?0x3d8a6e:0x9aa0a4,.6,.2),
  runway:uvb(std(0x8e908c,.9,0,{map:asphaltTex()}),.5),
  hull:std(0x59656b,.55,.45),waterline:std(0x7a3328,.6,.2),deck:uvb(std(0xffffff,.6,.5,{map:plateTex()}),1.6),deckDark:uvb(std(0x9aa2a6,.85,.3,{map:asphaltTex()}),.8),super:std(0x8e999e,.5,.4),
  canvas:std(0x6b6a4a,.95),crate:uvb(std(0x8a7350,.85,0,{map:plankTex()}),3),
  paddy:std(0x5a6a48,.12,.05,{envMapIntensity:.9}),dike:std(C(P.dirt).multiplyScalar(.9),.95),
  euroWalls:fac(71,{shutter:'#5a4a38'},['#ece4d0','#ddd3bc','#cfc8b8','#e8dcc0']),
  pragueWalls:fac(72,{arched:true},['#e9cc80','#dba57e','#eadab2','#cdb592','#ddbaa8','#bccab4']),
  urbanWalls:fac(73,{dmg:true},['#dcd3be','#c9b493','#aeb2ad','#bfa89a']),
  brickWalls:fac(74,{brick:true,frame:'#3a3530'},['#9a5a44','#8a4e3a','#a26a50']),
  concWalls:fac(75,{},['#b8b5aa','#a9a69c','#c4c0b4']),
  chinaWalls:fac(76,{brick:true,blank:.55,small:true,frame:'#4a3424'},['#9a9a96','#8c8a84','#e2ddd0']),
  meWalls:fac(78,{blank:.45,small:true,frame:'#6a5a44'},['#e8dfcc','#dccb9e','#cdbb94','#efe8d8']),
 };
 if(th.ice){M.water=std(0xc4d6df,.35,.05);}
 else M.water=new THREE.MeshStandardMaterial({color:th.water,roughness:th.naval?.32:.18,metalness:.05,transparent:!th.naval,opacity:th.naval?1:.9,normalMap:waterNormal(),normalScale:new THREE.Vector2(th.naval?.16:.32,th.naval?.16:.32),envMapIntensity:th.naval?.5:.8});
 MCACHE[th.key]=M;return M}

// ═════════ 나무 종류(공유 지오메트리) ═════════
let SPECIES=null;
function species(){if(SPECIES)return SPECIES;const CM=common();const SRGB=THREE.SRGBColorSpace;
 const cones=(L)=>{const g=mergeGeometries(L.map(([r,h,y])=>{const c=new THREE.ConeGeometry(r,h,8).toNonIndexed();c.translate(0,y,0);return c}));g.computeVertexNormals();return g};
 const trunk=(r,h)=>{const g=new THREE.CylinderGeometry(r*.6,r,h,6);g.translate(0,h/2,0);return g};
 const blobs=(L,seed)=>mergeGeometries(L.map(([x,y,z,r],i)=>{const g=jitterGeo(new THREE.IcosahedronGeometry(r,1),.3,seed+i);g.translate(x,y,z);return g}));
 const green=(h0,h1,s0,l0,l1)=>(R,c)=>c.setHSL(h0+R()*(h1-h0),s0+R()*.12,l0+R()*(l1-l0),SRGB);
 const pineL=[[.17,.26,.2],[.135,.22,.32],[.095,.18,.43]];
 // 야자: 휜 줄기 + 늘어진 잎
 const palmTrunk=(()=>{const gs=[];let x=0,y=0;for(let i=0;i<6;i++){const h=.09,g=new THREE.CylinderGeometry(.013-.0012*i,.016-.0012*i,h,6).toNonIndexed();const lean=.07+i*.03;g.rotateZ(-lean);g.translate(x+Math.sin(lean)*h/2,y+h/2,0);x+=Math.sin(lean)*h;y+=Math.cos(lean)*h*.98;gs.push(g)}const g=mergeGeometries(gs);g.userData.top=[x,y];return g})();
 const [ptx,pty]=palmTrunk.userData.top;
 const palmCrown=mergeGeometries(Array.from({length:9},(_,i)=>{const g=new THREE.ConeGeometry(.03,.24,4).toNonIndexed();g.scale(1,1,.25);g.translate(0,.12,0);g.rotateZ(-1.1-(i%3)*.25);g.rotateY(i*Math.PI*2/9);g.translate(ptx,pty,0);return g}).concat([(()=>{const s=new THREE.IcosahedronGeometry(.03,0).toNonIndexed();s.translate(ptx,pty,0);return s})()]));palmCrown.computeVertexNormals();
 // 대나무: 가는 줄기 묶음 + 잎
 const R=rng(77);const stalks=[],leaves=[];for(let i=0;i<9;i++){const a=R()*6.28,q=R()*.07,h=.42+R()*.2,x=Math.cos(a)*q,z=Math.sin(a)*q;const g=new THREE.CylinderGeometry(.006,.008,h,5).toNonIndexed();g.translate(0,h/2,0);g.rotateZ((R()-.5)*.25);g.rotateX((R()-.5)*.25);g.translate(x,0,z);stalks.push(g);
  for(let k=0;k<3;k++){const l=jitterGeo(new THREE.IcosahedronGeometry(.045,0),.4,i*7+k);l.scale(1,.55,1);l.translate(x*1.6+(R()-.5)*.04,h*(.55+k*.18),z*1.6+(R()-.5)*.04);leaves.push(l)}}
 const snowCaps=cones(pineL.map(([r,h,y])=>[r*.82,h*.5,y+h*.22]));
 SPECIES={
  pine:[[cones(pineL),CM.fol,green(.28,.33,.36,.18,.24)],[trunk(.025,.2),CM.bark,null]],
  broad:[[(()=>{const g=jitterGeo(new THREE.IcosahedronGeometry(.16,1),.28,3);g.scale(1,.9,1);g.translate(0,.3,0);return g})(),CM.fol,(R,c)=>R()<.08?c.setHSL(.12,.45,.3,SRGB):c.setHSL(.22+R()*.06,.42+R()*.12,.25+R()*.08,SRGB)],[trunk(.024,.22),CM.bark,null]],
  jungle:[[blobs([[0,.36,0,.17],[.09,.3,.05,.12],[-.08,.31,-.04,.13],[.02,.46,-.02,.11]],11),CM.fol,green(.25,.33,.5,.15,.22)],[trunk(.026,.32),CM.bark,null]],
  palm:[[palmCrown,CM.fol,green(.22,.28,.45,.24,.32)],[palmTrunk,CM.barkPalm,null]],
  bamboo:[[mergeGeometries(leaves),CM.fol,green(.2,.26,.45,.28,.36)],[mergeGeometries(stalks),CM.bamboo,null]],
  snowpine:[[cones(pineL),CM.fol,green(.3,.36,.25,.12,.17)],[snowCaps,CM.snow,null],[trunk(.025,.2),CM.bark,null]],
  poplar:[[(()=>{const g=jitterGeo(new THREE.IcosahedronGeometry(.08,1),.25,9);g.scale(1,3,1);g.translate(0,.33,0);return g})(),CM.fol,green(.17,.24,.4,.28,.36)],[trunk(.018,.14),CM.bark,null]],
 };
 for(const parts of Object.values(SPECIES))for(const p of parts)p[0].userData.shared=true;
 SPECIES._bush=(()=>{const g=jitterGeo(new THREE.IcosahedronGeometry(.07,1),.35,5);g.scale(1,.7,1);g.translate(0,.03,0);g.userData.shared=true;return g})();
 SPECIES._rock=(()=>{const g=jitterGeo(new THREE.DodecahedronGeometry(.05,0),.4,9);g.scale(1,.6,1);g.userData.shared=true;return g})();
 SPECIES._chunk=(()=>{const g=jitterGeo(new THREE.DodecahedronGeometry(.02,0),.5,7);g.scale(1,.7,1);g.userData.shared=true;return g})();
 SPECIES._bag=rbox(.072,.03,.042,.012);
 SPECIES._mtn=(()=>{const g=jitterGeo(new THREE.ConeGeometry(1,1,9,3),.18,21);g.translate(0,.5,0);g.userData.shared=true;return g})();
 return SPECIES}

// ═════════════════════════════════════════════════════════════
//  buildMap
// ═════════════════════════════════════════════════════════════
export function buildMap(scene,mapDef,baseTerrain,opts={}){
 const key=opts.key||mapDef.key||'';
 const data=mapDef.data,H=data.length,Wd=data[0].length;
 const rules={};for(const t of baseTerrain||[])rules[t.id]={...t};
 for(const r of mapDef.terrainRules||[])rules[r.id]={...(rules[r.id]||{}),...r};
 const ruleOf=id=>rules[id]||{id,name:DEFAULT_NAMES[id]||('지형 '+id),color:'#888888',defense:0,shield:0,moveCost:1,passable:true};
 const usedRules={};for(const row of data)for(const id of row)usedRules[id]=ruleOf(id);
 const themeKey=opts.theme||pickTheme(key,mapDef,usedRules);const th=THEMES[themeKey]||THEMES.generic;
 const M=mats(th),CM=common(),SP=species(),P=th.pal;
 const R=rng(strHash(key||mapDef.name||'map'));
 const txt=`${mapDef.name||''} ${mapDef.desc||''}`;
 const K=data.map(row=>row.map(id=>kindOf(id,ruleOf(id).name,th,txt)));
 const inB=(x,z)=>x>=0&&z>=0&&x<Wd&&z<H;
 const clx=x=>Math.max(0,Math.min(Wd-1,x)),clz=z=>Math.max(0,Math.min(H-1,z));
 const kB=(x,z)=>inB(x,z)?K[z][x]:null;
 const kC=(x,z)=>th.naval&&!inB(x,z)?'sea':K[clz(z)][clx(x)];
 const wx=bx=>bx-Wd/2,wz=bz=>bz-H/2;
 const forestPine=Object.values(usedRules).some(r=>r.id===1&&/침엽/.test(r.name));
 const roadStyleName=(usedRules[8]?.name)||'';
 const ROAD_STYLE=/고갯|산길/.test(roadStyleName)?'gravel':/간선/.test(roadStyleName)&&th.road==='dirt'?'asphalt':/사막/.test(roadStyleName)?'desert':th.road;
 const FORT_STYLE=/콘크리트/.test(usedRules[6]?.name||'')?'concrete':th.fort;
 const bridgeName=(usedRules[5]?.name)||'';
 const BRIDGE_STYLE=/카를/.test(bridgeName)?'charles':/아치|석조/.test(bridgeName)?'stone':/new_order|shanghai/.test(key)?'truss':th.bridge;

 // ── 비행장(도로로 둘러싸인 작은 평지 묶음) 감지 ──
 if(/비행장/.test(txt)){const seen=new Set();for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){if(K[z][x]!=='plain'||seen.has(x+','+z))continue;
  const comp=[],st=[[x,z]];seen.add(x+','+z);let enclosed=true;
  while(st.length){const[cx,cz]=st.pop();comp.push([cx,cz]);for(const[dx,dz]of D4){const nx=cx+dx,nz=cz+dz;if(!inB(nx,nz)){enclosed=false;continue}const k=K[nz][nx];
   if(k==='plain'){const s=nx+','+nz;if(!seen.has(s)){seen.add(s);st.push([nx,nz])}}else if(k!=='road')enclosed=false}}
  if(enclosed&&comp.length<=9)for(const[cx,cz]of comp)K[cz][cx]='apron'}}

 const group=new THREE.Group();group.name='map3d:'+key;
 const tb=new Batch();const I=new THREE.Matrix4();
 const LIST={bag:[],chunk:[],rock:[],bush:[],mtn:[]};const TREES={};
 const plant=(sp,bx,bz,s,y)=>{(TREES[sp]||(TREES[sp]=[])).push([wx(bx),y??hAt(bx,bz),wz(bz),R()*6.28,s])};
 const pickSp=list=>{let r=R(),acc=0;for(const[s,w]of list){acc+=w;if(r<=acc)return s}return list[0]?.[0]};
 const forestList=forestPine?[['pine',1]]:th.trees;

 // ═════════ 높이장 ═════════
 const MG=th.naval?3:8;const res=Wd*H<=225?10:Math.max(Wd,H)<=23?8:7;
 const gx0=-MG,gz0=-MG,GW=(Wd+2*MG)*res+1,GH=(H+2*MG)*res+1;const hg=new Float32Array(GW*GH);
 const E=MG+3,TW=Wd+2*E,TH=H+2*E;const Ta=new Float32Array(TW*TH),Ra=new Float32Array(TW*TH);
 for(let tz=-E;tz<H+E;tz++)for(let tx=-E;tx<Wd+E;tx++){const k=kC(tx,tz),i=(tz+E)*TW+tx+E;Ta[i]=(KT[k]||0)*th.hs;Ra[i]=KR[k]||0}
 const isWet=(x,z)=>WETK.has(kC(x,z));
 function carve(bx,bz){const tx=Math.floor(bx),tz=Math.floor(bz);if(!isWet(tx,tz))return 0;let dm=1;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if((!dx&&!dz)||isWet(tx+dx,tz+dz))continue;const x0=tx+dx,z0=tz+dz;dm=Math.min(dm,Math.hypot(Math.max(x0-bx,0,bx-x0-1),Math.max(z0-bz,0,bz-z0-1)))}
  return ss(.04,.34,dm)}
 function rawH(bx,bz){const fx=Math.floor(bx),fz=Math.floor(bz);let st=0,sr=0,sw=0;
  for(let j=fz-2;j<=fz+2;j++){if(j<-E||j>=H+E)continue;for(let i=fx-2;i<=fx+2;i++){if(i<-E||i>=Wd+E)continue;const dx=bx-i-.5,dz=bz-j-.5,w=Math.exp(-(dx*dx+dz*dz)*2.6),q=(j+E)*TW+i+E;st+=w*Ta[q];sr+=w*Ra[q];sw+=w}}
  const r=sr/sw;let h=st/sw+(fbm(bx*.9+3,bz*.9+7)-.5)*.05+r*(rid(bx*1.5+11,bz*1.5+4)*.85+(fbm(bx*3.1,bz*3.1)-.5)*.5-.3);
  if(th.dunes)h+=(Math.sin(bx*2.3+fbm(bx*.5,bz*.5)*4)*.5+.5)*.025;return h}
 let maxH=0;
 if(!th.naval){for(let iz=0;iz<GH;iz++)for(let ix=0;ix<GW;ix++){const bx=gx0+ix/res,bz=gz0+iz/res;const c=carve(bx,bz);let h=rawH(bx,bz);h=h+(BED-h)*c;
  const dOut=Math.max(0,-bx,bx-Wd,-bz,bz-H);h*=1-ss(MG-3,MG-.2,dOut);hg[iz*GW+ix]=h;if(h>maxH)maxH=h}}
 function hAt(bx,bz){if(th.naval)return WATER_Y;const fx=(bx-gx0)*res,fz=(bz-gz0)*res;if(fx<0||fz<0||fx>=GW-1||fz>=GH-1)return 0;const ix=fx|0,iz=fz|0,u=fx-ix,v=fz-iz,i=iz*GW+ix;return(hg[i]*(1-u)+hg[i+1]*u)*(1-v)+(hg[i+GW]*(1-u)+hg[i+GW+1]*u)*v}
 // 건물·요새 바닥판 높이
 const slabTop={},slabMin={};
 const slabOf=(x,z)=>{const s=x+','+z;if(slabTop[s]==null){let mx=-9,mn=9;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const h=hAt(x+i/4,z+j/4);mx=Math.max(mx,h);mn=Math.min(mn,h)}slabTop[s]=Math.max(mx,0)+.03;slabMin[s]=mn}return slabTop[s]};
 const bridgeY={};
 const extraTop={};// 갑판 위 구조물 윗면(유닛 높이용)
 function surfB(bx,bz){const tx=Math.floor(bx),tz=Math.floor(bz);if(!inB(tx,tz))return th.naval?WATER_Y:Math.max(hAt(bx,bz),WATER_Y);const k=K[tz][tx];
  if(th.naval){if(k==='sea')return WATER_Y;return extraTop[tx+','+tz]??DECK_Y}
  if(k==='bridge')return bridgeY[tx+','+tz]??.075;
  if(SLABK.has(k))return slabOf(tx,tz);
  if(WETK.has(k))return Math.max(hAt(bx,bz),WATER_Y);
  return hAt(bx,bz)}
 function conformRect(cx,cz,w,d,nx,nz,yoff){const g=new THREE.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const bx=cx+p.getX(i),bz=cz+p.getZ(i);p.setXYZ(i,wx(bx),hAt(bx,bz)+yoff,wz(bz))}g.computeVertexNormals();return g}
 const flat=(m,bx,bz,w,d,y,ry=0)=>tb.add(planeTopG(),m,[wx(bx),y,wz(bz)],[0,ry,0],[w,1,d]);
 const box=(m,bx,y,bz,w,h,d,r)=>tb.add(boxG(),m,[wx(bx),y,wz(bz)],r||0,[w,h,d]);
 const cyl=(m,bx,y,bz,r,h,seg=12,rot)=>tb.add(cylG(seg),m,[wx(bx),y,wz(bz)],rot||0,[r,h,r]);
 const seg=(m,a,c,r)=>{const d=c.clone().sub(a),len=Math.max(.001,d.length());const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());tb.addM(cylG(6),m,new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5),q,V(r,len,r)))};
 const chunk=(bx,y,bz,s,col)=>LIST.chunk.push([wx(bx),y,wz(bz),R()*6.28,s,col??(R()<.7?[0x8e8b84,0x9d9a92,0x77746e][R()*3|0]:[0x8a4e38,0x7a4632][R()*2|0])]);
 const rock=(bx,bz,s,y,col)=>LIST.rock.push([wx(bx),(y??hAt(bx,bz))-.008*s,wz(bz),R()*6.28,s,col]);
 const bush=(bx,bz,s,y,col)=>LIST.bush.push([wx(bx),y??hAt(bx,bz),wz(bz),R()*6.28,s,col]);
 const bagAt=(bx,y,bz,yaw)=>LIST.bag.push([wx(bx),y,wz(bz),yaw]);
 const scorch=(bx,y,bz,w,d,ry=0)=>flat(CM.scorch,bx,bz,w,d,y,ry);
 const okFree=(bx,bz)=>!isWet(Math.floor(bx),Math.floor(bz))&&carve(bx,bz)===0;

 // ═════════ 지면 메시 ═════════
 if(!th.naval){
  const g=new THREE.PlaneGeometry(Wd+2*MG,H+2*MG,GW-1,GH-1);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv;const col=new Float32Array(p.count*3);const c=new THREE.Color();
  const KC={plain:P.plain,paddy:P.paddy,plaza:P.settle,apron:P.settle,forest:P.forest,jungle:P.forest,park:P.forest,hill:P.hill,ridge:P.rock,plateau:P.hill,berm:P.sand,cliff:P.rock,bunker:P.rock,pass:P.dirt,
   city:P.settle,village:P.settle,qala:P.settle,settle:P.settle,airport:P.settle,water:P.mud,canal:P.mud,ditch:P.mud,bridge:P.mud,fort:P.settle,checkpoint:P.settle,trench:P.dirt,barricade:P.settle,rwbar:P.settle,road:P.plain,runway:P.settle,rubble:P.settle};
  if(th.key==='desert')KC.berm=P.hill;
  const KCC={};for(const k in KC)KCC[k]=C(KC[k]);const HILLC=C(P.hill),ROCKC=C(P.rock),MUD=C(P.mud),FAR=C(P.far),SNOW=C(P.snow);
  const J=[[.11,.07],[-.08,.12],[.07,-.11],[-.12,-.06]];const step=1/res;
  for(let i=0;i<p.count;i++){const bx=p.getX(i)+Wd/2,bz=p.getZ(i)+H/2;const ix=Math.round((bx-gx0)*res),iz=Math.round((bz-gz0)*res);const q=iz*GW+ix;const h=hg[q];p.setY(i,h);
   uv.setXY(i,bx*.9,bz*.9);
   const hx=(hg[Math.min(q+1,hg.length-1)]-hg[Math.max(q-1,0)])/(2*step),hz=(hg[Math.min(q+GW,hg.length-1)]-hg[Math.max(q-GW,0)])/(2*step);const slope=Math.hypot(hx,hz);
   c.setRGB(0,0,0);for(const[ox,oz]of J)c.add(KCC[kC(Math.floor(bx+ox),Math.floor(bz+oz))]||KCC.plain);c.multiplyScalar(.25);
   const cv=carve(bx,bz);
   if(!th.ice||true){c.lerp(HILLC,ss(.1,.45,h)*.5);c.lerp(ROCKC,ss(.5,1.3,slope)*.85+ss(.9,1.5,h)*.2)}
   if(th.snowLine!=null)c.lerp(SNOW,ss(th.snowLine,th.snowLine+.35,h)*(1-ss(1.1,2.2,slope)*.8));
   c.lerp(MUD,cv);
   c.multiplyScalar(.86+.28*fbm(bx*2.7,bz*2.7));
   const dOut=Math.max(0,-bx,bx-Wd,-bz,bz-H);c.lerp(FAR,ss(MG-4,MG-.3,dOut));
   col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const gm=M._ground||(M._ground=std(0xffffff,.96,0,{vertexColors:true,map:groundTex()}));
  const ground=new THREE.Mesh(g,gm);ground.receiveShadow=true;group.add(ground);
  const hw=Wd/2+MG-.05,hh=H/2+MG-.05;const fs=new THREE.Shape([[-300,-300],[300,-300],[300,300],[-300,300]].map(([x,y])=>new THREE.Vector2(x,y)));fs.holes.push(new THREE.Path([[-hw,-hh],[-hw,hh],[hw,hh],[hw,-hh]].map(([x,y])=>new THREE.Vector2(x,y))));
  const farM=M._far||(M._far=std(C(P.far),1));const far=new THREE.Mesh(new THREE.ShapeGeometry(fs),farM);far.rotation.x=-Math.PI/2;far.position.y=-.005;far.receiveShadow=true;group.add(far);
  // 물(젖은 칸 + 보드 밖 연장)
  const wq=[];for(let tz=-MG;tz<H+MG;tz++)for(let tx=-MG;tx<Wd+MG;tx++){if(!isWet(tx,tz))continue;const q=new THREE.PlaneGeometry(1.02,1.02);q.rotateX(-Math.PI/2);q.translate(wx(tx+.5),0,wz(tz+.5));wq.push(q)}
  if(wq.length){const wg=mergeGeometries(wq);wq.forEach(q=>q.dispose());const uvw=wg.attributes.uv,pw=wg.attributes.position;for(let i=0;i<pw.count;i++)uvw.setXY(i,pw.getX(i)*.35,pw.getZ(i)*.35);
   const water=new THREE.Mesh(wg,M.water);water.position.y=WATER_Y;water.receiveShadow=true;group.add(water)}
 }else{
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,400),M.water);sea.rotation.x=-Math.PI/2;sea.position.y=WATER_Y;sea.receiveShadow=true;
  const uvs=sea.geometry.attributes.uv;for(let i=0;i<uvs.count;i++)uvs.setXY(i,uvs.getX(i)*45,uvs.getY(i)*45);group.add(sea);
 }

 // ═════════ 공용 소품 ═════════
 function carWreck(bx,y,bz,yaw){const body=R()<.6?M.black:M.rust;tb.tf(mat4([wx(bx),y,wz(bz)],[0,yaw,0]),()=>{
  tb.add(boxG(),body,[0,.04,0],0,[.15,.045,.36]);tb.add(boxG(),body,[0,.08,.02],0,[.13,.04,.18]);tb.add(boxG(),M.slit,[0,.082,.02],0,[.135,.025,.15]);
  for(const sx of[-1,1])for(const sz of[-1,1])tb.add(cylG(8),M.black,[sx*.07,.025,sz*.11],[0,0,Math.PI/2],[.025,.02,.025])});scorch(bx,y+.003,bz,.3,.5,yaw)}
 function hedgehog(bx,y,bz,s=1){for(const r of[[0,0,.75],[0,0,-.75],[0,Math.PI/2,.75]])tb.add(boxG(),M.steelRust,[wx(bx),y+.045*s,wz(bz)],r,[.13*s,.012*s,.012*s])}
 function crater(bx,bz,r=.12){const y=hAt(bx,bz);scorch(bx,y+.004,bz,r*2.6,r*2.6,R()*6);tb.add(torusG(.7,.25),M.dike,[wx(bx),y,wz(bz)],[Math.PI/2,0,0],[r,r,r*.5]);for(let i=0;i<5;i++)chunk(bx+(R()-.5)*r*3,y+.005,bz+(R()-.5)*r*3,.6+R()*.5,0x5e5040)}
 function hangar(cx,cz,top,yaw){tb.tf(mat4([wx(cx),top,wz(cz)],[0,yaw,0]),()=>{const g=gc('hangarArch',()=>{const g=new THREE.CylinderGeometry(.38,.38,.8,14,1,true,0,Math.PI);g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);return g});
  tb.add(g,M.steelGrey,[0,0,0],0,[1,.6,1]);tb.add(boxG(),M.slit,[0,.1,.399],0,[.6,.2,.004]);tb.add(boxG(),M.steelGrey,[0,.11,-.399],0,[.74,.22,.006]);for(let i=-3;i<=3;i++)tb.add(boxG(),M.steel,[i*.1,.0,0],0,[.012,.01,.8])})}
 function lamp(bx,y,bz){seg(M.steelRust,V(wx(bx),y,wz(bz)),V(wx(bx),y+.2,wz(bz)),.004);box(M.steelRust,bx,y+.2,bz,.03,.01,.018)}
 function bench(bx,y,bz,yaw){tb.tf(mat4([wx(bx),y,wz(bz)],[0,yaw,0]),()=>{tb.add(boxG(),M.woodDk,[0,.028,0],0,[.13,.006,.035]);tb.add(boxG(),M.woodDk,[0,.05,.016],0,[.13,.024,.005]);for(const s of[-1,1])tb.add(boxG(),M.steelRust,[s*.055,.014,.005],0,[.008,.028,.036])})}
 function pole(bx,bz){const y=hAt(bx,bz);seg(M.woodDk,V(wx(bx),y,wz(bz)),V(wx(bx),y+.32,wz(bz)),.006);box(M.woodDk,bx,y+.3,bz,.09,.008,.008)}
 function sandbagRing(bx,bz,y,r,layers=3,gap=0){for(let L=0;L<layers;L++){const n=Math.round(2*Math.PI*r/.068);for(let i=0;i<n;i++){const a=(i+(L%2)*.5)/n*Math.PI*2;if(gap&&Math.cos(a-gap)>.85)continue;bagAt(bx+Math.cos(a)*r,y+.015+L*.028,bz+Math.sin(a)*r,-a+Math.PI/2)}}}
 function bagWall(x0,z0,x1,z1,y0,layers,yfn){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/.068)),yaw=-Math.atan2(z1-z0,x1-x0);
  for(let l=0;l<layers;l++)for(let i=0;i<n;i++){const t=(i+.5+(l%2)*.5)/n;if(t>1)continue;const bx=x0+(x1-x0)*t,bz=z0+(z1-z0)*t;bagAt(bx,(yfn?yfn(bx,bz):y0)+.015+l*.028,bz,yaw)}}

 // ═════════ 건물 양식 ═════════
 const sameK=(x,z,k)=>inB(x,z)&&K[z][x]===k;
 function lots(x,z,k,merge,inner=.03){const out=[];for(const qx of[-1,1])for(const qz of[-1,1]){
  const ox=merge&&sameK(x+qx,z,k)?.5:.42,oz=merge&&sameK(x,z+qz,k)?.5:.42;
  const x0=x+.5+qx*inner,x1=x+.5+qx*ox,z0=z+.5+qz*inner,z1=z+.5+qz*oz;out.push({cx:(x0+x1)/2,cz:(z0+z1)/2,w:Math.abs(x1-x0),d:Math.abs(z1-z0),qx,qz})}return out}
 const pick=a=>a[R()*a.length|0];
 // 지붕(길쭉한 쪽으로 용마루)
 function roof(m,bx,by,bz,w,d,h,hip=false,ov=.02){const L=Math.max(w,d)+ov*2,S=Math.min(w,d)+ov*2;const g=roofGeo(L,S,h,hip?(L-S)/2:L/2);tb.add(g,m,[wx(bx),by,wz(bz)],[0,w>=d?0:Math.PI/2,0]);g.dispose()}
 function collapse(bx,bz,w,d,top,wm,h){box(wm,bx,top+h*.25,bz,w,h*.5,d);box(wm,bx-w*.3,top+h*.6,bz,w*.35,h*.3,d*.9);for(let i=0;i<12;i++)chunk(bx+(R()-.5)*w*1.4,top+.01+R()*h*.4,bz+(R()-.5)*d*1.4,.6+R()*1.2);scorch(bx,top+.004,bz,w*1.4,d*1.4)}
 const dmg=()=>R()<th.war*.22;
 const STYLE={
  euro(l,top,o){const fl=o.big?3+(R()*3|0):2+(R()*2|0),h=fl*.1+.02,wm=pick(M.euroWalls),w=l.w-.01,d=l.d-.01;
   if(dmg()){collapse(l.cx,l.cz,w,d,top,wm,h);return}
   box(wm,l.cx,top+h/2,l.cz,w,h,d);
   if(o.big&&R()<.3){box(M.roof,l.cx,top+h+.006,l.cz,w+.01,.012,d+.01);box(M.concreteDk,l.cx+(R()-.5)*w*.4,top+h+.03,l.cz+(R()-.5)*d*.4,.05,.04,.05)}
   else{roof(pick([M.roofRed,M.roofRed,M.roofBrown,M.roofSlate]),l.cx,top+h,l.cz,w,d,.06+Math.min(w,d)*.3);if(R()<.6)box(M.brick,l.cx+(R()-.5)*w*.4,top+h+.07,l.cz+(R()-.5)*d*.3,.025,.07,.025)}},
  prague(l,top,o){const fl=3+(R()*3|0),h=fl*.1+.03,wm=pick(M.pragueWalls),w=l.w-.008,d=l.d-.008;
   if(dmg()){collapse(l.cx,l.cz,w,d,top,wm,h);return}
   box(wm,l.cx,top+h/2,l.cz,w,h,d);box(M.stoneDk,l.cx,top+.02,l.cz,w+.006,.04,d+.006);box(M.stone,l.cx,top+h-.006,l.cz,w+.012,.012,d+.012);
   const rh=.1+Math.min(w,d)*.35;roof(R()<.75?M.roofRed:M.roofSlate,l.cx,top+h,l.cz,w,d,rh,R()<.3,.015);
   if(R()<.5){const long=w>=d;for(const s of[-1,1]){const px=l.cx+(long?s*w*.22:0),pz=l.cz+(long?0:s*d*.22);box(wm,px,top+h+rh*.3,pz,.05,.06,.05);roof(M.roofRed,px,top+h+rh*.3+.03,pz,.06,.06,.035)}}},
  urban(l,top,o){const fl=1+(R()*(o.big?6:4)|0),h=fl*.1+.02,wm=pick(R()<.7?M.urbanWalls:M.concWalls),w=l.w-.02,d=l.d-.02;
   if(dmg()||R()<th.war*.15){collapse(l.cx,l.cz,w,d,top,wm,h);return}
   box(wm,l.cx,top+h/2,l.cz,w,h,d);box(M.roof,l.cx,top+h+.004,l.cz,w+.006,.008,d+.006);box(M.concreteDk,l.cx,top+.035,l.cz,w+.008,.07,d+.008);
   if(fl<=2&&R()<.5)roof(M.roofRed,l.cx,top+h,l.cz,w,d,.08,true);else if(R()<.5)cyl(M.rust,l.cx-w*.2,top+h+.03,l.cz+d*.2,.025,.05,10)},
  china(l,top,o){const city=o.big&&(R()<(/shanghai|new_order/.test(key)?.55:.18));const w=l.w-.03,d=l.d-.03;
   if(city){const fl=3+(R()*4|0),h=fl*.1+.02,wm=pick(R()<.5?M.concWalls:M.brickWalls);if(dmg()){collapse(l.cx,l.cz,w,d,top,wm,h);return}box(wm,l.cx,top+h/2,l.cz,w,h,d);box(M.roof,l.cx,top+h+.005,l.cz,w+.01,.01,d+.01);
    for(const s of[-1,1])box(M.concreteDk,l.cx,top+h+.015,l.cz+s*d/2,w+.01,.02,.012);return}
   const fl=o.big&&R()<.5?2:1,h=fl*.1+.02,wm=pick(M.chinaWalls);if(dmg()){collapse(l.cx,l.cz,w*.9,d*.9,top,wm,h);return}
   box(wm,l.cx,top+h/2,l.cz,w*.9,h,d*.9);box(M.woodDk,l.cx,top+h-.008,l.cz,w*.92,.016,d*.92);
   const rh=.06+Math.min(w,d)*.18;roof(M.roofDark,l.cx,top+h,l.cz,w,d,rh,true,.05);
   const long=w>=d,L=Math.max(w,d),S=Math.min(w,d);box(M.roofDark,l.cx,top+h+rh+.006,l.cz,long?L*.55:.02,.02,long?.02:L*.55);
   for(const sx of[-1,1])for(const sz of[-1,1]){const px=l.cx+sx*(w/2+.04),pz=l.cz+sz*(d/2+.04);tb.add(boxG(),M.roofDark,[wx(px),top+h+.012,wz(pz)],[0,Math.atan2(sz,sx),.5],[.05,.012,.012])}
   if(fl===2)box(M.woodDk,l.cx,top+.1,l.cz,w*.95,.012,d*.95)},
  viet(l,top,o){const w=Math.min(l.w,l.d)*.82,d=w*(.75+R()*.2),cx=l.cx+(R()-.5)*.04,cz=l.cz+(R()-.5)*.04,yaw=R()<.5?0:Math.PI/2;
   if(dmg()){for(let i=0;i<8;i++)chunk(cx+(R()-.5)*w,top+.01,cz+(R()-.5)*d,.6+R(),0x6e5a3a);scorch(cx,top+.004,cz,w*1.4,d*1.4);return}
   tb.tf(mat4([wx(cx),top,wz(cz)],[0,yaw,0]),()=>{const stilt=R()<.6,py=stilt?.06:0;
    if(stilt){for(const sx of[-1,1])for(const sz of[-1,1])tb.add(cylG(5),M.woodDk,[sx*w*.42,py/2,sz*d*.42],0,[.008,py,.008]);tb.add(boxG(),M.wood,[0,py+.006,0],0,[w*.98,.012,d*.98])}
    const wm=R()<.7?M.bambooWall:M.mud;tb.add(boxG(),wm,[0,py+.05,0],0,[w*.86,.09,d*.86]);tb.add(boxG(),M.slit,[0,py+.035,d*.43+.001],0,[.035,.06,.004]);
    const g=roofGeo(w+.08,d+.08,.11+R()*.03,(w+.08)/2);tb.add(g,M.thatch,[0,py+.095,0]);g.dispose()});
   if(R()<.5)plant('palm',cx+(R()<.5?-1:1)*l.w*.45,cz+(R()-.5)*l.d*.6,.6+R()*.3,top);if(R()<.4)bush(cx+(R()-.5)*l.w,cz+(R()<.5?-1:1)*l.d*.45,1,top)},
  korea(l,top,o){const w=l.w-.04,d=l.d-.04;
   if(o.big&&R()<.28){const fl=2+(R()*2|0),h=fl*.1+.02,wm=pick(R()<.6?M.brickWalls:M.concWalls);if(dmg()){collapse(l.cx,l.cz,w,d,top,wm,h);return}box(wm,l.cx,top+h/2,l.cz,w,h,d);box(M.roof,l.cx,top+h+.005,l.cz,w+.01,.01,d+.01);return}
   const choga=R()<(o.big?.35:.62);const ww=w*.86,dd=d*.7;
   if(dmg()){for(let i=0;i<9;i++)chunk(l.cx+(R()-.5)*w,top+.01,l.cz+(R()-.5)*d,.6+R(),0x7a6a50);scorch(l.cx,top+.004,l.cz,w*1.3,d*1.3);return}
   if(choga){box(M.mudLt,l.cx,top+.045,l.cz,ww,.09,dd);for(const s of[-1,1])box(M.woodDk,l.cx+s*ww/2,top+.045,l.cz+dd/2+.002,.012,.09,.006);
    tb.add(domeG(),M.straw,[wx(l.cx),top+.085,wz(l.cz)],0,[ww*.62,.075,dd*.68])}
   else{box(M.whitewash,l.cx,top+.05,l.cz,ww,.1,dd);for(let i=0;i<=3;i++)box(M.woodDk,l.cx-ww/2+i*ww/3,top+.05,l.cz+dd/2+.002,.012,.1,.006);box(M.stoneDk,l.cx,top+.01,l.cz,ww+.03,.02,dd+.03);
    const rh=.075;roof(M.roofDark,l.cx,top+.1,l.cz,ww,dd,rh,true,.045);const long=ww>=dd;box(M.roofDark,l.cx,top+.1+rh+.006,l.cz,long?ww*.6:.02,.018,long?.02:dd*.6);
    for(const sx of[-1,1])for(const sz of[-1,1])tb.add(boxG(),M.roofDark,[wx(l.cx+sx*(ww/2+.04)),top+.108,wz(l.cz+sz*(dd/2+.04))],[0,Math.atan2(sz,sx),.45],[.045,.01,.01])}
   if(R()<.35)tb.add(domeG(),M.straw,[wx(l.cx+(R()-.5)*w*.6),top,wz(l.cz+(R()<.5?-1:1)*d*.42)],0,[.03,.06,.03])},
  qala(l,top,o){const w=l.w*(.55+R()*.3),d=l.d*(.55+R()*.3);const px=l.cx+l.qx*(l.w-w)/2*.9,pz=l.cz+l.qz*(l.d-d)/2*.9,h=.08+R()*.06;
   if(dmg()){collapse(px,pz,w,d,top,M.mud,h);return}
   box(M.mud,px,top+h/2,pz,w,h,d);for(const s of[-1,1]){box(M.mud,px,top+h+.008,pz+s*(d/2-.006),w,.016,.012);box(M.mud,px+s*(w/2-.006),top+h+.008,pz,.012,.016,d)}
   box(M.slit,px,top+h*.55,pz+d/2+.001,.02,.03,.004);if(R()<.2)tb.add(domeG(),M.mud,[wx(px),top+h,wz(pz)],0,[Math.min(w,d)*.35,.05,Math.min(w,d)*.35]);
   if(R()<.3)for(let i=0;i<3;i++)tb.add(cylG(5),M.woodDk,[wx(px-w/2+.02+i*.03),top+h-.01,wz(pz+d/2+.01)],[Math.PI/2,0,0],[.005,.03,.005])},
  mideast(l,top,o){const fl=1+(R()<.35?1:0)+(o.big&&R()<.2?1:0),h=fl*.1+.02,wm=pick(M.meWalls),w=l.w*(.75+R()*.2),d=l.d*(.75+R()*.2);
   if(dmg()){collapse(l.cx,l.cz,w,d,top,wm,h);return}
   box(wm,l.cx,top+h/2,l.cz,w,h,d);for(const s of[-1,1]){box(wm,l.cx,top+h+.01,l.cz+s*(d/2-.005),w,.02,.01);box(wm,l.cx+s*(w/2-.005),top+h+.01,l.cz,.01,.02,d)}
   if(R()<.35)cyl(M.black,l.cx+(R()-.5)*w*.4,top+h+.03,l.cz+(R()-.5)*d*.4,.025,.05,10);if(R()<.25)box(M.canvas,l.cx+l.qx*w*.5,top+.06,l.cz,.02,.005,d*.6)},
  airport(l,top,o){const w=l.w-.03,d=l.d-.03;box(pick(M.concWalls),l.cx,top+.1,l.cz,w,.2,d);box(M.glass,l.cx,top+.15,l.cz,w+.004,.03,d+.004);box(M.roof,l.cx,top+.205,l.cz,w+.01,.01,d+.01)},
 };
 const styleFor=k=>k==='qala'?'qala':k==='settle'?'mideast':k==='airport'?'airport':k==='village'?th.village:th.build;
 // 정착지 묶음 → 랜드마크
 const clusters=[];{const seen=new Set();for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const k=K[z][x];if(!SETTLEK.has(k)||seen.has(x+','+z))continue;
  const c={k,tiles:[]},st=[[x,z]];seen.add(x+','+z);while(st.length){const[a,b]=st.pop();c.tiles.push([a,b]);for(const[dx,dz]of D4){const nx=a+dx,nz=b+dz;if(sameK(nx,nz,k)&&!seen.has(nx+','+nz)){seen.add(nx+','+nz);st.push([nx,nz])}}}
  const mx=c.tiles.reduce((s,t)=>s+t[0],0)/c.tiles.length,mz=c.tiles.reduce((s,t)=>s+t[1],0)/c.tiles.length;c.center=c.tiles.reduce((b,t)=>Math.hypot(t[0]-mx,t[1]-mz)<Math.hypot(b[0]-mx,b[1]-mz)?t:b);clusters.push(c)}}
 const clusterOf={};for(const c of clusters)for(const t of c.tiles)clusterOf[t[0]+','+t[1]]=c;
 function landmark(x,z,style,top,c){const cx=x+.5,cz=z+.5;
  if(style==='euro'||style==='prague'){const pr=style==='prague';const wm=pr?M.pragueWalls[2]:M.euroWalls[0];
   box(wm,cx,top+.15,cz+.08,.36,.3,.6);roof(pr?M.roofSlate:M.roofRed,cx,top+.3,cz+.08,.36,.6,.16);
   const tw=pr?.15:.16,th2=pr?.62:.55;for(const s of pr?[-1,1]:[0]){const tx=cx+s*.1;box(wm,tx,top+th2/2,cz-.28,tw,th2,tw);tb.add(coneG(pr?8:4),pr?M.roofSlate:M.copper,[wx(tx),top+th2,wz(cz-.28)],[0,Math.PI/4,0],[tw*.72,pr?.3:.32,tw*.72]);
    tb.add(sphG(),M.gold,[wx(tx),top+th2+(pr?.31:.33),wz(cz-.28)],0,[.012,.012,.012]);box(M.slit,tx,top+th2-.08,cz-.28-tw/2-.001,.04,.06,.004)}}
  else if(style==='china'){for(let i=0;i<5;i++){const s=.3-i*.045,y=top+i*.13;box(M.chinaWalls[2],cx,y+.05,cz,s,.1,s);roof(M.roofDark,cx,y+.1,cz,s+.04,s+.04,.05,true,.04)}tb.add(coneG(6),M.gold,[wx(cx),top+.7,wz(cz)],0,[.015,.08,.015])}
  else if(style==='mideast'){box(M.meWalls[3],cx,top+.1,cz,.42,.2,.42);tb.add(domeG(),M.dome,[wx(cx),top+.2,wz(cz)],0,[.17,.16,.17]);cyl(M.meWalls[3],cx+.3,top+.25,cz-.3,.035,.5,10);tb.add(coneG(10),M.dome,[wx(cx+.3),top+.5,wz(cz-.3)],0,[.04,.1,.04]);box(M.meWalls[3],cx+.3,top+.4,cz-.3,.09,.02,.09)}
  else if(style==='airport'){cyl(M.concWalls[2],cx,top+.25,cz,.07,.5,12);cyl(M.glass,cx,top+.54,cz,.11,.08,12);cyl(M.roof,cx,top+.59,cz,.12,.02,12);seg(M.steelGrey,V(wx(cx),top+.6,wz(cz)),V(wx(cx),top+.75,wz(cz)),.004);box(M.concWalls[0],cx,top+.07,cz+.2,.6,.14,.3)}
  else if(style==='qala'){cyl(M.mud,cx,top+.2,cz,.09,.4,10);cyl(M.mud,cx,top+.42,cz,.105,.04,10)}}
 function settlementTile(x,z,k){const top=slabOf(x,z),cx=x+.5,cz=z+.5,style=styleFor(k);const c=clusterOf[x+','+z];const big=(c&&c.tiles.length>=5)||(k==='city'&&/shanghai/.test(key));
  const urbanGround=['euro','prague','urban','airport'].includes(style)||(style==='china'&&big&&/shanghai|new_order/.test(key));
  const gm=style==='airport'?M.concrete:urbanGround?M.sidewalk:M.yard;const sm=slabMin[x+','+z];
  box(gm,cx,(top+sm-.06)/2,cz,1,top-sm+.06,1);
  if(urbanGround&&style!=='airport')for(const[dx,dz]of D4){if(sameK(x+dx,z+dz,k))continue;flat(M.asphalt,cx+dx*.46,cz+dz*.46,dx?.08:1,dx?1:.08,top+.002)}
  // 랜드마크
  const lmStyle={euro:3,prague:3,china:5,mideast:2,airport:1,qala:4};
  if(c&&c.center[0]===x&&c.center[1]===z&&lmStyle[style]&&c.tiles.length>=lmStyle[style]){landmark(x,z,style,top,c);return}
  if(style==='airport'){const nearRw=D4.some(([dx,dz])=>{const k2=kB(x+dx,z+dz);return k2==='runway'||k2==='rwbar'});
   if(nearRw){const along=D4.find(([dx,dz])=>{const k2=kB(x+dx,z+dz);return k2==='runway'||k2==='rwbar'});hangar(cx,cz,top,Math.atan2(along[0],along[1]));return}
   STYLE.airport({cx,cz,w:.8,d:.8},top,{});return}
  const merge=['euro','prague','urban'].includes(style)||(style==='china'&&big);
  if(style==='qala'){// 담장 + 모서리 망루
   const out=d=>!sameK(x+d[0],z+d[1],k);const roadSide=D4.find(d=>{const k2=kB(x+d[0],z+d[1]);return k2&&ROADLINK.has(k2)});
   for(const d of D4){if(!out(d))continue;const ex=cx+d[0]*.45,ez=cz+d[1]*.45,gate=roadSide&&roadSide[0]===d[0]&&roadSide[1]===d[1];
    for(const part of gate?[[-.47,-.08],[.08,.47]]:[[-.47,.47]]){const len=part[1]-part[0],mid=(part[0]+part[1])/2;box(M.mud,ex+(d[0]?0:mid),top+.075,ez+(d[0]?mid:0),d[0]?.04:len,.15,d[0]?len:.04)}
    if(gate)box(M.woodDk,ex,top+.05,ez,d[0]?.02:.16,.1,d[0]?.16:.02)}
   for(const[a,b]of[[[1,0],[0,1]],[[1,0],[0,-1]],[[-1,0],[0,1]],[[-1,0],[0,-1]]]){if(!out(a)||!out(b))continue;cyl(M.mud,cx+a[0]*.45,top+.11,cz+b[1]*.45,.055,.22,10);cyl(M.mud,cx+a[0]*.45,top+.225,cz+b[1]*.45,.062,.02,10)}
   for(const l of lots(x,z,k,false,.06))if(R()<.8)STYLE.qala(l,top,{big});
   if(R()<.5)plant('poplar',cx+(R()-.5)*.2,cz+(R()-.5)*.2,.8+R()*.4,top);return}
  for(const l of lots(x,z,k,merge,merge?.03:.06)){if(!merge&&R()<.18)continue;STYLE[style](l,top,{big})}
  if(!merge&&style!=='mideast'){if(R()<.5&&th.scatter)plant(th.scatter,cx+(R()-.5)*.15,cz+(R()-.5)*.15,.7+R()*.3,top)}
  for(let i=0;i<3;i++)if(R()<th.war)chunk(cx+(R()-.5)*.8,top+.005,cz+(R()-.5)*.8,.4+R()*.4)}

 // ═════════ 도로 ═════════
 const roadLinkB=(x,z)=>inB(x,z)&&ROADLINK.has(K[z][x]);
 const roadMat=s=>s==='asphalt'?M.asphalt:s==='gravel'?M.gravel:s==='snow'?M.snowRoad:s==='desert'?M.desertRoad:M.dirtRoad;
 function roadTile(x,z,style){const cx=x+.5,cz=z+.5,asph=style==='asphalt'||style==='desert',wR=asph?.44:.4,mat=roadMat(style);
  const ns=v=>Math.max(2,Math.ceil(v*res*1.2));tb.addM(conformRect(cx,cz,wR,wR,ns(wR),ns(wR),.026),mat,I);const dirs=[];
  for(const[dx,dz]of D4){const nx=x+dx,nz=z+dz;const cont=!inB(nx,nz)&&roadLinkB(x-dx,z-dz);if(!roadLinkB(nx,nz)&&!cont)continue;dirs.push([dx,dz]);
   const L=cont?MG-.6:.505-wR/2,mid=wR/2+L/2;const ax=cx+dx*mid,az=cz+dz*mid,w=dx?L:wR,d=dx?wR:L;
   tb.addM(conformRect(ax,az,w,d,ns(w),ns(d),.026),mat,I);
   if(asph&&!(roadLinkB(x+dz,z+dx)||roadLinkB(x-dz,z-dx)))for(let o=wR/2+.07;o<wR/2+L;o+=.25){const px=cx+dx*(o+.04),pz=cz+dz*(o+.04);tb.addM(conformRect(px,pz,dx?.1:.022,dx?.022:.1,1,1,.03),M.dash,I)}}
  {const cw=(1-wR)/2;for(const dx of[-1,1])for(const dz of[-1,1]){if(!(roadLinkB(x+dx,z)&&roadLinkB(x,z+dz)&&roadLinkB(x+dx,z+dz)))continue;tb.addM(conformRect(cx+dx*(wR/2+cw/2),cz+dz*(wR/2+cw/2),cw+.002,cw+.002,ns(cw),ns(cw),.026),mat,I)}}
  if(!dirs.length&&asph)return;
  const straight=dirs.length===2&&dirs[0][0]===-dirs[1][0]&&dirs[0][1]===-dirs[1][1];
  if(straight&&th.poles&&(x*3+z*5)%3===0){const ax=dirs[0][0]!==0;pole(cx+(ax?0:.34),cz+(ax?.34:0))}
  if(straight&&asph&&R()<th.war*.12){const ax=dirs[0][0]!==0;carWreck(cx+(ax?(R()-.5)*.4:.12),hAt(cx,cz)+.016,cz+(ax?.12:(R()-.5)*.4),ax?Math.PI/2:0)}
  if(th.key!=='west_germany'&&R()<th.war*.1)crater(cx+(R()-.5)*.3,cz+(R()-.5)*.3,.07)}
 // 활주로·갑판 활주선 표시: 연속 구간을 찾아 중앙선·가장자리선·시단 표시
 function runInfo(set,x,z){let xs=x,xe=x,zs=z,ze=z;while(inB(xs-1,z)&&set.has(K[z][xs-1]))xs--;while(inB(xe+1,z)&&set.has(K[z][xe+1]))xe++;while(inB(x,zs-1)&&set.has(K[zs-1][x]))zs--;while(inB(x,ze+1)&&set.has(K[ze+1][x]))ze++;return{xs,xe,zs,ze,vert:(ze-zs)>=(xe-xs)}}
 function runwayMarks(set,x,z,y,cLine,cEdge,thr=true){const ri=runInfo(set,x,z);const v=ri.vert;
  // u: 진행 방향, s: 폭 방향
  const s0=v?ri.xs:ri.zs,s1=(v?ri.xe:ri.ze)+1,u0=v?ri.zs:ri.xs,u1=(v?ri.ze:ri.xe)+1;const sc=(s0+s1)/2;const ts=v?x:z,tu=v?z:x;
  const P=(u,s)=>v?[s,u]:[u,s];const F=(m,u,s,lu,ls)=>{const[bx,bz]=P(u,s);flat(m,bx,bz,v?ls:lu,v?lu:ls,y)};
  if(sc>=ts&&sc<ts+1)for(let k=0;k<2;k++)F(cLine,tu+.25+k*.5,sc,.24,.03);
  if(ts===s0)F(cEdge,tu+.5,s0+.06,1,.02);if(ts+1===s1)F(cEdge,tu+.5,s1-.06,1,.02);
  if(thr){
   if(tu===u0||tu+1===u1){const ue=tu===u0?u0+.2:u1-.2;for(let k=0;k<4;k++)F(cLine,ue,ts+.125+k*.25,.3,.08)}}}

 // ═════════ 다리 ═════════
 function bridgeTile(x,z){const sc=(xx,zz)=>{const k=kC(xx,zz);return WETK.has(k)&&k!=='bridge'?0:ROADLINK.has(k)?2:1};
  const sx=sc(x-1,z)+sc(x+1,z),sz=sc(x,z-1)+sc(x,z+1),alongX=sx>=sz,yaw=alongX?0:Math.PI/2;const st=BRIDGE_STYLE;
  const y=st==='pontoon'?-.01:st==='stone'||st==='charles'?.1:.075;bridgeY[x+','+z]=y+.008;
  // 이어지는 다리(같은 방향의 이웃 다리)
  const nb=s=>{const k=alongX?kC(x+s,z):kC(x,z+s);return k==='bridge'};
  tb.tf(mat4([wx(x+.5),0,wz(z+.5)],[0,yaw,0]),()=>{const A=(m,p,s,r)=>tb.add(boxG(),m,p,r||0,s);
   if(st==='truss'){A(M.concrete,[0,.045,0],[1.04,.06,.52]);A(M.asphalt,[0,.078,0],[1.04,.008,.42]);for(let i=0;i<4;i++)A(M.dash,[-.4+i*.27,.083,0],[.1,.004,.022]);
    A(M.concrete,[0,-.15,0],[.1,.4,.46]);
    for(const s of[-1,1]){const zz=s*.25;A(M.steel,[0,.24,zz],[1.02,.025,.025]);A(M.steel,[0,.09,zz],[1.02,.03,.03]);
     for(let i=0;i<=5;i++){const xx=-.5+i*.2;A(M.steel,[xx,.165,zz],[.022,.15,.022]);if(i<5)A(M.steel,[xx+.1,.165,zz],[.25,.016,.016],[0,0,(i%2?1:-1)*.64])}
     if(!nb(-1))A(M.concrete,[-.52,-.1,zz*.9],[.1,.4,.12]);if(!nb(1))A(M.concrete,[.52,-.1,zz*.9],[.1,.4,.12])}
    for(let i=0;i<=5;i++)A(M.steel,[-.5+i*.2,.245,0],[.016,.016,.5])}
   else if(st==='girder'){A(M.concrete,[0,.04,0],[1.04,.07,.5]);A(M.asphalt,[0,.078,0],[1.04,.008,.4]);for(let i=0;i<4;i++)A(M.dash,[-.4+i*.27,.083,0],[.1,.004,.022]);
    for(const s of[-1,1]){A(M.concrete,[0,.1,s*.235],[1.04,.04,.03]);A(M.concreteDk,[0,.012,s*.2],[1.04,.04,.06])}A(M.concrete,[0,-.15,0],[.1,.42,.42]);A(M.concreteDk,[0,.03,0],[.16,.03,.5])}
   else if(st==='stone'||st==='charles'){const sh=new THREE.Shape([[-.52,-.36],[.52,-.36],[.52,.1],[-.52,.1]].map(([a,b])=>new THREE.Vector2(a,b)));
    const hole=new THREE.Path();hole.moveTo(-.36,-.35);hole.lineTo(-.36,-.22);hole.absarc(0,-.22,.36,Math.PI,0,true);hole.lineTo(.36,-.35);hole.lineTo(-.36,-.35);sh.holes.push(hole);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.46,bevelEnabled:false,curveSegments:10});g.translate(0,0,-.23);tb.add(g,M.stone,[0,0,0]);g.dispose();
    A(st==='charles'?M.pave:M.dirtRoad,[0,.103,0],[1.04,.008,.4]);for(const s of[-1,1])A(M.stone,[0,.13,s*.215],[1.04,.06,.04]);
    if(st==='charles')for(const s of[-1,1])for(const u of[-.25,.25]){A(M.stone,[u,.17,s*.215],[.05,.02,.05]);A(M.bronze,[u,.215,s*.215],[.025,.07,.025]);tb.add(sphG(),M.bronze,[u,.258,s*.215],0,[.013,.013,.013])}}
   else if(st==='wood'){A(M.wood,[0,.06,0],[1.04,.025,.4]);for(let i=0;i<9;i++)A(M.woodDk,[-.48+i*.12,.075,0],[.015,.006,.4]);
    for(const u of[-.3,.3])for(const s of[-1,1]){tb.add(cylG(6),M.woodDk,[u,-.13,s*.17],0,[.018,.42,.018]);}for(const u of[-.3,.3])A(M.woodDk,[u,.035,0],[.04,.03,.42]);
    for(const s of[-1,1]){A(M.woodDk,[0,.14,s*.19],[1.04,.012,.012]);for(let i=0;i<=4;i++)A(M.woodDk,[-.5+i*.25,.11,s*.19],[.012,.07,.012])}}
   else if(st==='pontoon'){for(const u of[-.3,0,.3]){A(M.olive,[u,WATER_Y+.01,0],[.26,.07,.5])}A(M.steelGrey,[0,-.01,0],[1.04,.02,.36]);for(const s of[-1,1])A(M.steel,[0,.0,s*.12],[1.04,.012,.1]);
    for(const s of[-1,1])A(M.steelGrey,[0,.03,s*.19],[1.04,.006,.006])}
  });
  if(st!=='pontoon')for(const s of[-1,1]){if(nb(s))continue;}
 }

 // ═════════ 요새·검문소·참호·바리케이드 ═════════
 function fortTile(x,z){const top=slabOf(x,z),sm=slabMin[x+','+z],cx=x+.5,cz=z+.5,st=FORT_STYLE;const isF=(a,b)=>inB(a,b)&&K[b][a]==='fort';const out=d=>!isF(x+d[0],z+d[1]);
  const baseM=st==='concrete'||st==='sand'?M.concrete:st==='brick'?M.yard:st==='stone'?M.yard:M.yard;box(baseM,cx,(top+sm-.06)/2,cz,1,top-sm+.06,1);
  const corners=[[[1,0],[0,1]],[[1,0],[0,-1]],[[-1,0],[0,1]],[[-1,0],[0,-1]]];
  if(st==='concrete'||st==='sand'){const wm=st==='sand'?M.concrete:M.concrete;
   for(const d of D4){if(!out(d))continue;const ex=cx+d[0]*.44,ez=cz+d[1]*.44;box(wm,ex,top+.075,ez,d[0]?.07:.98,.15,d[0]?.98:.07);
    for(let t=-.42;t<=.43;t+=.14)box(wm,ex+(d[0]?0:t),top+.17,ez+(d[0]?t:0),.08,.045,.08);
    if(st==='sand')tb.add(moundG(),M.dike,[wx(cx+d[0]*.5),top-.02,wz(cz+d[1]*.5)],0,[d[0]?.12:.55,.12,d[0]?.55:.12])}
   for(const[a,b]of corners){if(!out(a)||!out(b))continue;const px=cx+a[0]*.38,pz=cz+b[1]*.38;cyl(wm,px,top+.11,pz,.13,.22,8);cyl(M.slit,px,top+.16,pz,.133,.028,8);cyl(M.concreteDk,px,top+.235,pz,.15,.04,8)}
   if(D4.every(out)){box(M.concreteDk,cx,top+.06,cz,.3,.12,.3);box(M.slit,cx,top+.08,cz+.151,.2,.025,.004)}}
  else if(st==='brick'){for(const d of D4){if(!out(d))continue;const ex=cx+d[0]*.45,ez=cz+d[1]*.45;box(M.brick,ex,top+.09,ez,d[0]?.07:1,.18,d[0]?1:.07);
    for(let t=-.44;t<=.45;t+=.11)box(M.brick,ex+(d[0]?0:t),top+.2,ez+(d[0]?t:0),.075,.04,.075)}
   for(const[a,b]of corners){if(!out(a)||!out(b))continue;const px=cx+a[0]*.4,pz=cz+b[1]*.4;box(M.brick,px,top+.15,pz,.2,.3,.2);box(M.woodDk,px,top+.33,pz,.16,.06,.16);roof(M.roofDark,px,top+.36,pz,.22,.22,.08,true,.03)}
   if(D4.every(out))roof(M.roofDark,cx,top+.18,cz,.4,.3,.1,true,.04)}
  else if(st==='stone'){for(const d of D4){if(!out(d))continue;const ex=cx+d[0]*.42,ez=cz+d[1]*.42;for(let t=-.45;t<=.45;t+=.06)for(let L=0;L<3;L++)rock(ex+(d[0]?0:t)+(R()-.5)*.02,ez+(d[0]?t:0)+(R()-.5)*.02,1.2+R()*.6,top+.02+L*.045,0x8a7d66)}
   box(M.mud,cx,top+.06,cz,.32,.12,.28);box(M.slit,cx,top+.08,cz+.141,.18,.025,.004)}
  else{// log: 모래주머니 담 + 통나무 지붕 벙커
   for(const d of D4){if(!out(d))continue;const a=.44;const x0=cx+(d[0]?d[0]*a:-a),x1=cx+(d[0]?d[0]*a:a),z0=cz+(d[1]?d[1]*a:-a),z1=cz+(d[1]?d[1]*a:a);bagWall(x0,z0,x1,z1,top,3)}
   tb.add(moundG(),M.dike,[wx(cx),top,wz(cz)],0,[.26,.1,.22]);for(let i=0;i<6;i++)tb.add(cylG(6),M.woodDk,[wx(cx),top+.1+(i%2)*.005,wz(cz-.15+i*.06)],[0,0,Math.PI/2],[.02,.34,.02]);box(M.slit,cx,top+.07,cz+.2,.18,.025,.03)}
 }
 function checkpointTile(x,z){const top=slabOf(x,z),sm=slabMin[x+','+z],cx=x+.5,cz=z+.5;box(M.asphalt,cx,(top+sm-.06)/2,cz,1,top-sm+.06,1);
  const v=roadLinkB(x,z-1)||roadLinkB(x,z+1)||!(roadLinkB(x-1,z)||roadLinkB(x+1,z));const P=(a,l)=>v?[cx+l,cz+a]:[cx+a,cz+l];const yaw=v?0:Math.PI/2;
  for(const s of[-1,1])for(let a=-.45;a<=.45;a+=.15){const[px,pz]=P(a,s*.4);tb.add(boxG(),M.concrete,[wx(px),top+.03,wz(pz)],[0,yaw+Math.PI/2,0],[.13,.06,.05])}
  {const[px,pz]=P(-.1,-.3);box(M.concrete,px,top+.04,pz,.04,.08,.04);for(let i=0;i<6;i++){const[qx,qz]=P(-.1,-.27+i*.08);tb.add(boxG(),i%2?M.white:M.red,[wx(qx),top+.075,wz(qz)],[0,yaw,0],[.012,.012,.08])}}
  {const[px,pz]=P(.25,.3);box(M.concWalls[0],px,top+.06,pz,.12,.12,.12);box(M.glass,px,top+.09,pz,.124,.03,.124);box(M.roof,px,top+.125,pz,.15,.01,.15)}
  {const[px,pz]=P(.25,-.3);sandbagRing(px,pz,top,.08,3,0)}}
 const trenchSet=new Set(['trench']);
 function trenchTile(x,z){const cx=x+.5,cz=z+.5;const hx=trenchSet.has(kB(x-1,z))||trenchSet.has(kB(x+1,z)),hz=trenchSet.has(kB(x,z-1))||trenchSet.has(kB(x,z+1));
  const lines=hx||!hz?['x']:['z'];const st=th.trench==='barricade'?'bags':th.trench;
  for(const ax of lines){const AX=ax==='x';const has0=AX?trenchSet.has(kB(x-1,z)):trenchSet.has(kB(x,z-1)),has1=AX?trenchSet.has(kB(x+1,z)):trenchSet.has(kB(x,z+1));
   const u0=has0?0:.08,u1=has1?1:.92;const line=u=>.5+.04*Math.sin((AX?x:z)*4+u*Math.PI*2);
   const P=(u,s)=>AX?[x+u,z+line(u)+s]:[x+line(u)+s,z+u];
   // 도랑(어두운 바닥) + 널판
   for(let u=u0;u<u1-.01;u+=.1){const[px,pz]=P(u+.05,0);const y=hAt(px,pz);flat(M.dike,px,pz,AX?.11:.12,AX?.12:.11,y+.006);tb.add(boxG(),M.woodDk,[wx(px),y+.009,wz(pz)],[0,AX?0:Math.PI/2,0],[.02,.006,.08])}
   for(let u=u0;u<u1;u+=.068){for(const s of[-1,1]){const[px,pz]=P(u,s*.1);const y=hAt(px,pz);
     if(st==='earth'){if(Math.round(u/.068)%3===0)tb.add(moundG(),M.dike,[wx(px),y,wz(pz)],[0,R()*3,0],[.07,.045,.07])}
     else if(st==='logs'&&s<0){if(Math.round(u/.068)%3===0)tb.add(cylG(6),M.woodDk,[wx(px),y+.02,wz(pz)],[AX?0:Math.PI/2,0,Math.PI/2*(AX?1:0)],[.016,.2,.016])}
     else for(let L=0;L<(s>0?3:2);L++)bagAt(px+(AX?(L%2)*.034:0),y+.014+L*.028,pz+(AX?0:(L%2)*.034),AX?0:Math.PI/2)}}
   if(st==='logs'||st==='earth')for(let u=u0;u<u1;u+=.068){const[px,pz]=P(u,.1);const y=hAt(px,pz);bagAt(px,y+.014,pz,AX?0:Math.PI/2)}
  }
  if(R()<.25){const[px,pz]=[cx+(R()-.5)*.5,cz+(hx?-.3:0)];for(let i=0;i<3;i++){const y=hAt(px+i*.05,pz)+.05;for(const r of[.7,-.7])tb.add(boxG(),M.rust,[wx(px+i*.1),y,wz(pz)],[0,0,r],[.16,.016,.016])}}
 }
 function barricadeTile(x,z,onConcrete){const cx=x+.5,cz=z+.5;const top=onConcrete?slabOf(x,z):hAt(cx,cz);
  if(onConcrete){const sm=slabMin[x+','+z];box(M.concrete,cx,(top+sm-.06)/2,cz,1,top-sm+.06,1)}else tb.addM(conformRect(cx,cz,1,1,6,6,.012),M.asphalt,I);
  const y0=onConcrete?top:top+.012;const vert=roadLinkB(x,z-1)&&roadLinkB(x,z+1);const s=vert?(z<H/2?1:-1):(x<Wd/2?1:-1);
  const P=(a,l)=>vert?[cx+l,cz+a]:[cx+a,cz+l];const yaw=vert?0:Math.PI/2;
  const wall=(a,l0,l1,layers)=>{for(let L=0;L<layers;L++)for(let l=l0+(L%2)*.034;l<l1;l+=.068){const[px,pz]=P(a,l);bagAt(px,y0+.015+L*.028,pz,yaw)}};
  if(!onConcrete){for(const sd of[-1,1]){const[l0,l1]=sd<0?[-.49,-.21]:[.21,.49];wall(s*.37,l0,l1,3)}wall(-s*.3,.2,.49,2)}
  for(const sd of[-1,1]){const[px,pz]=P(s*.06,sd*.38);hedgehog(px,y0,pz);const[qx,qz]=P(-s*.12,sd*.15);hedgehog(qx,y0,qz,.85)}
  for(const sd of[-1,1]){const[px,pz]=P(-s*.42,sd*.33);cyl(M.drum,px,y0+.03,pz,.025,.06,10);cyl(M.drum,px+.05,y0+.03,pz+.02,.025,.06,10)}
  if(onConcrete){for(let i=-2;i<=2;i++){const[px,pz]=P(s*.3,i*.18);tb.add(boxG(),M.concrete,[wx(px),y0+.03,wz(pz)],[0,yaw,0],[.14,.06,.05])}}
  else if(th.key==='czech1968'&&R()<.45){const[px,pz]=P(-s*.05,0);tb.tf(mat4([wx(px),y0,wz(pz)],[0,yaw+Math.PI/2+(R()-.5)*.4,R()<.4?.0:0]),()=>{const tm=R()<.5?M.red:M.yellow;
    tb.add(boxG(),tm,[0,.07,0],0,[.62,.1,.15]);tb.add(boxG(),M.glass,[0,.09,0],0,[.6,.035,.152]);tb.add(boxG(),M.white,[0,.125,0],0,[.6,.012,.14]);tb.add(boxG(),M.black,[0,.015,0],0,[.5,.03,.12]);
    seg(M.steelGrey,V(0,.13,0),V(.05,.2,0),.003)});scorch(px,y0+.003,pz,.6,.4,yaw)}
  else{const[px,pz]=P(-s*.05,(R()-.5)*.3);carWreck(px,y0,pz,yaw+Math.PI/2+(R()-.5)*.5)}
  for(let i=0;i<8;i++){const[px,pz]=P((R()-.5)*.9,(R()-.5)*.9);chunk(px,y0+.005,pz,.4+R()*.5)}}
 function rubbleTile(x,z){const top=slabOf(x,z),sm=slabMin[x+','+z],cx=x+.5,cz=z+.5;box(M.yard,cx,(top+sm-.06)/2,cz,1,top-sm+.06,1);const wm=pick(M.urbanWalls);
  const ws=R()*4|0,along=ws<2,sg=ws%2===0?1:-1;for(let i=0;i<6;i++){const u=-.42+i*.168,hh=.04+R()*.24*(1-Math.abs(u)*.8);box(wm,along?cx+sg*.44:cx+u,top+hh/2,along?cz+u:cz+sg*.44,along?.03:.168,hh,along?.168:.03)}
  for(const o of[-1,1]){const px=along?cx+sg*.25:cx+o*.28,pz=along?cz+o*.28:cz+sg*.25,r=.14+R()*.07,h=.06+R()*.05;tb.add(moundG(),M.yard,[wx(px),top,wz(pz)],[0,R()*6,0],[r,h,r]);for(let i=0;i<20;i++){const a=R()*6.28,q=Math.sqrt(R())*r;chunk(px+Math.cos(a)*q,top+h*(1-q/r)*.9,pz+Math.sin(a)*q,.6+R()*1.2)}}
  if(R()<.6)carWreck(along?cx-sg*.33:cx,top,along?cz:cz-sg*.33,along?0:Math.PI/2);for(let i=0;i<12;i++)chunk(cx+(R()-.5)*.9,top+.005,cz+(R()-.5)*.9,.4+R()*.6)}

 // ═════════ 자연 지형 칸 ═════════
 const BUSHC=th.bush;
 function plainTile(x,z,ib){const cx=x+.5,cz=z+.5;
  if(th.key==='desert'){if(R()<.35)bush(x+R(),z+R(),.6+R()*.4);if(R()<.3)rock(x+R(),z+R(),.6+R());return}
  if(th.key==='afghan'){if(R()<.5)rock(x+R(),z+R(),.7+R()*.9);if(R()<.25)bush(x+R(),z+R(),.6+R()*.4);return}
  if(R()<.45){const px=x+(R()<.5?.12:.88),pz=z+.15+R()*.7;if(okFree(px,pz))bush(px,pz,.7+R()*.6)}
  if(th.scatter&&R()<(ib?.14:.2)){const px=x+(R()<.5?.15:.85),pz=z+(R()<.5?.15:.85);if(okFree(px,pz))plant(th.scatter,px,pz,.75+R()*.4)}
  if(ib&&R()<th.war*.12)crater(cx+(R()-.5)*.4,cz+(R()-.5)*.4)}
 function paddyTile(x,z){const y=hAt(x+.5,z+.5);
  for(const qx of[0,1])for(const qz of[0,1]){const px=x+.25+qx*.5,pz=z+.25+qz*.5;let mx=-9;for(const[a,b]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2],[0,0]])mx=Math.max(mx,hAt(px+a,pz+b));flat(M.paddy,px,pz,.44,.44,mx+.01);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(R()<.7)bush(px-.14+i*.14+(R()-.5)*.03,pz-.14+j*.14,.32+R()*.15,mx+.006,0x7ea83c)}
  for(const t of[0,.5,1]){tb.addM(conformRect(x+t,z+.5,.04,1,1,8,.012),M.dike,I);tb.addM(conformRect(x+.5,z+t,1,.04,8,1,.012),M.dike,I)}}
 function forestTile(x,z,ib,kind){const n=kind==='jungle'?(ib?11:7):(ib?8:5);const list=kind==='jungle'?th.trees:forestList;
  for(let i=0;i<n;i++){const px=x+.07+R()*.86,pz=z+.07+R()*.86;if(!okFree(px,pz))continue;plant(pickSp(list)||'broad',px,pz,(.75+R()*.6)*(kind==='jungle'?1.15:1))}
  const nb=kind==='jungle'?4:2;for(let i=0;i<nb;i++){const px=x+R(),pz=z+R();if(okFree(px,pz))bush(px,pz,(kind==='jungle'?1.3:.8)+R()*.5)}}
 function parkTile(x,z){const cx=x+.5,cz=z+.5,y=hAt(cx,cz);tb.addM(conformRect(cx,cz,.13,.96,1,8,.01),M.gravel,I);tb.addM(conformRect(cx,cz,.96,.13,8,1,.012),M.gravel,I);
  for(const[ox,oz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const px=cx+ox*.28,pz=cz+oz*.28;if(R()<.85)plant(R()<.75?'broad':'pine',px+(R()-.5)*.08,pz+(R()-.5)*.08,.85+R()*.4);if(R()<.5)bush(cx+ox*.44,cz+oz*(.1+R()*.25),.8)}
  bench(cx+.17,hAt(cx+.17,cz+.42),cz+.42,0);lamp(cx+.1,hAt(cx+.1,cz-.42),cz-.42)}
 function plazaTile(x,z){const top=slabOf(x,z),sm=slabMin[x+','+z],cx=x+.5,cz=z+.5;box(M.pave,cx,(top+sm-.06)/2,cz,1,top-sm+.06,1);const r=R();
  if(r<.3){tb.add(gc('basin',()=>new THREE.LatheGeometry([[0,0],[1,0],[1,.22],[.88,.22],[.88,.07],[0,.07]].map(([a,b])=>new THREE.Vector2(a,b)),24)),M.stone,[wx(cx),top,wz(cz)],0,[.18,.16,.18]);cyl(M.water,cx,top+.022,cz,.155,.002,20)}
  else if(r<.55){box(M.stone,cx,top+.02,cz,.2,.04,.2);box(M.stone,cx,top+.08,cz,.08,.08,.08);box(M.bronze,cx,top+.15,cz,.03,.07,.02);tb.add(sphG(),M.bronze,[wx(cx),top+.195,wz(cz)],0,[.014,.014,.014])}
  for(const s of[-1,1])bench(cx+s*.38,top,cz+.3*s,s>0?-Math.PI/2:Math.PI/2);lamp(cx-.38,top,cz-.38);lamp(cx+.38,top,cz+.38);for(let i=0;i<4;i++)if(R()<th.war)chunk(cx+(R()-.5)*.8,top+.005,cz+(R()-.5)*.8,.4+R()*.4,0x9a8d7c)}
 function apronTile(x,z){const top=slabOf(x,z),sm=slabMin[x+','+z],cx=x+.5,cz=z+.5;box(M.concrete,cx,(top+sm-.06)/2,cz,1,top-sm+.06,1);
  const c=[];for(let zz=0;zz<H;zz++)for(let xx=0;xx<Wd;xx++)if(K[zz][xx]==='apron')c.push([xx,zz]);const first=c[0],last=c[c.length-1];
  if(first[0]===x&&first[1]===z){hangar(cx,cz,top,0)}
  else if(last[0]===x&&last[1]===z){seg(M.steelGrey,V(wx(cx+.3),top,wz(cz+.3)),V(wx(cx+.3),top+.25,wz(cz+.3)),.004);tb.add(coneG(8),M.red,[wx(cx+.34),top+.23,wz(cz+.3)],[0,0,-Math.PI/2],[.018,.08,.018]);
   for(const s of[-1,1])flat(M.white,cx+s*.1,cz,.03,.36,top+.002);flat(M.white,cx,cz,.2,.03,top+.002)}
  else{flat(M.yellow,cx,cz,.03,1,top+.002);flat(M.yellow,cx,cz,1,.03,top+.002)}}
 function hillTile(x,z,ib,kind){const n=kind==='ridge'?6:kind==='plateau'?4:3,rc=C(P.rock).getHex();
  for(let i=0;i<n;i++){const px=x+.1+R()*.8,pz=z+.1+R()*.8;rock(px,pz,(kind==='ridge'?1:.7)+R()*(kind==='ridge'?1.4:.9),undefined,null)}
  if(kind==='berm'){if(ib&&R()<.35){const px=x+.5,pz=z+.5;sandbagRing(px,pz,hAt(px,pz),.09,2,R()*6)}return}
  const sp=th.key==='afghan'||th.key==='desert'?null:(kind==='ridge'?(th.key==='korea_winter'?'snowpine':'pine'):th.scatter);
  if(sp&&R()<(kind==='ridge'?.5:.65)){const px=x+(R()<.5?.18:.82),pz=z+.15+R()*.7;if(okFree(px,pz))plant(sp,px,pz,.7+R()*.4)}
  if(th.key!=='afghan'&&R()<.6){const px=x+R(),pz=z+R();if(okFree(px,pz))bush(px,pz,.7+R()*.5)}}
 function cliffTile(x,z){for(let i=0;i<4;i++){const px=x+.15+R()*.7,pz=z+.15+R()*.7;rock(px,pz,3+R()*3.5,hAt(px,pz)+.02,0x6f6a60)}for(let i=0;i<6;i++)rock(x+R(),z+R(),1+R()*1.5,undefined,0x7d776c)}
 function bunkerTile(x,z){const cx=x+.5,cz=z+.5,y=hAt(cx,cz);for(let L=0;L<3;L++){const n=16;for(let i=0;i<n;i++){const a=(i+L*.5)/n*Math.PI*2;if(Math.cos(a-.6)>.9)continue;rock(cx+Math.cos(a)*.2,cz+Math.sin(a)*.2,1.3+R()*.5,y+.02+L*.04,0x8f8470)}}
  tb.add(planeTopG(),M.canvas,[wx(cx),y+.13,wz(cz)],[.1,0,.05],[.32,1,.32]);for(let i=0;i<3;i++)rock(x+R(),z+R(),1+R())}
 function waterTile(x,z,k){if(th.key==='vietnam'||th.key==='china1940s'){for(const[dx,dz]of D4){if(isWet(x+dx,z+dz))continue;if(R()<.6)bush(x+.5+dx*.42+(dz?(R()-.5)*.6:0),z+.5+dz*.42+(dx?(R()-.5)*.6:0),.6+R()*.4,WATER_Y+.01,0x6e8a3a)}}
  if(k==='ditch'){const rv=(kB(x,z-1)==='runway'&&kB(x,z+1)==='runway')||(kB(x-1,z)==='runway'&&kB(x+1,z)==='runway');
   if(rv){const v=kB(x,z-1)==='runway';box(M.concrete,x+.5,.05,z+.5,v?1:1.04,.06,v?1.04:1);for(let i=0;i<5;i++)box(M.slit,x+.5+(v?-.4+i*.2:0),.081,z+.5+(v?0:-.4+i*.2),v?.06:.9,.004,v?.9:.06);bridgeY[x+','+z]=.08;
    for(const s of[-1,1])box(M.concrete,x+.5+(v?s*.45:0),-.1,z+.5+(v?0:s*.45),v?.08:1,.3,v?1:.08)}}
  if(k==='canal'&&th.key==='desert'&&R()<.15){}}

 // ═════════ 함상(갑판) ═════════
 function navalTiles(){const isDeck=(x,z)=>inB(x,z)&&K[z][x]!=='sea';
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){if(!isDeck(x,z))continue;const cx=x+.5,cz=z+.5,k=K[z][x];
   box(M.hull,cx,(DECK_Y-.02-.6)/2,cz,1,DECK_Y-.02+.6,1);
   box(k==='deckRunway'?M.deckDark:M.deck,cx,DECK_Y-.01,cz,1,.02,1);
   for(const[dx,dz]of D4){if(isDeck(x+dx,z+dz))continue;const ex=cx+dx*.5,ez=cz+dz*.5;
    box(M.waterline,ex+dx*.004,WATER_Y+.02,ez+dz*.004,dx?.01:1,.08,dx?1:.01);box(M.white,ex+dx*.004,DECK_Y-.14,ez+dz*.004,dx?.006:1,.01,dx?1:.006);
    if(k==='gangway')continue;const ix=ex-dx*.03,iz=ez-dz*.03;box(M.super,ix,DECK_Y+.09,iz,dx?.012:1,.012,dx?1:.012);box(M.super,ix,DECK_Y+.05,iz,dx?.008:1,.008,dx?1:.008);
    for(let t=-.5;t<.5;t+=.2)cyl(M.super,ix+(dx?0:t),DECK_Y+.045,iz+(dx?t:0),.007,.09,6)}}
  const seaDir=(x,z)=>D4.find(([dx,dz])=>!isDeck(x+dx,z+dz))||[0,1];
  const comp=(k)=>{const seen=new Set(),out=[];for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){if(K[z][x]!==k||seen.has(x+','+z))continue;const c=[],st=[[x,z]];seen.add(x+','+z);while(st.length){const[a,b]=st.pop();c.push([a,b]);for(const[dx,dz]of D4){const nx=a+dx,nz=b+dz;if(sameK(nx,nz,k)&&!seen.has(nx+','+nz)){seen.add(nx+','+nz);st.push([nx,nz])}}}out.push(c)}return out};
  const islandCenters=new Set();for(const c of comp('island')){const mx=c.reduce((s,t)=>s+t[0],0)/c.length,mz=c.reduce((s,t)=>s+t[1],0)/c.length;const t=c.reduce((b,t)=>Math.hypot(t[0]-mx,t[1]-mz)<Math.hypot(b[0]-mx,b[1]-mz)?t:b);islandCenters.add(t[0]+','+t[1])}
  const Y=DECK_Y;
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const k=K[z][x];if(k==='sea')continue;const cx=x+.5,cz=z+.5,key2=x+','+z;
   switch(k){
    case 'deckRunway':runwayMarks(new Set(['deckRunway']),x,z,Y+.002,M.white,M.yellow,false);break;
    case 'deckWalk':{const ri=runInfo(new Set(['deckWalk','gangway','hatch']),x,z);const v=ri.vert;flat(M.deckDark,cx,cz,v?.5:1,v?1:.5,Y+.001);for(const s of[-1,1])flat(M.yellow,cx+(v?s*.25:0),cz+(v?0:s*.25),v?.02:1,v?1:.02,Y+.002);break}
    case 'cargo':{for(let i=0;i<5;i++){const px=x+.2+R()*.6,pz=z+.2+R()*.6,s=.1+R()*.08,st=1+(R()*2|0);for(let j=0;j<st;j++)box(R()<.5?M.crate:M.olive,px,Y+s/2+j*s,pz,s,s,s*(1+R()*.4))}
     for(let i=0;i<4;i++)cyl(M.drum,x+.15+R()*.7,Y+.04,z+.15+R()*.7,.03,.08,10);tb.add(planeTopG(),M.canvas,[wx(cx),Y+.2,wz(cz)],[.15,.3,.1],[.4,1,.3]);break}
    case 'gunmount':{const[dx,dz]=seaDir(x,z);const yaw=Math.atan2(-dz,dx)+Math.PI/2;cyl(M.super,cx,Y+.03,cz,.22,.06,16);tb.tf(mat4([wx(cx),Y+.06,wz(cz)],[0,Math.atan2(dx,dz),0]),()=>{tb.add(rbox(.3,.16,.36,.04),M.super,[0,.08,0]);
      tb.add(cylG(10),M.steelGrey,[0,.1,.36],[Math.PI/2,0,0],[.022,.42,.022]);tb.add(boxG(),M.glass,[0,.12,-.05],0,[.2,.025,.2])});extraTop[key2]=Y;break}
    case 'deckRaised':{box(M.super,cx,Y+.07,cz,.92,.14,.92);box(M.deck,cx,Y+.145,cz,.92,.01,.92);for(const s of[-1,1]){box(M.super,cx+s*.45,Y+.2,cz,.01,.01,.92);box(M.super,cx,Y+.2,cz+s*.45,.92,.01,.01)}extraTop[key2]=Y+.15;break}
    case 'island':{const ctr=islandCenters.has(key2);const out=D4.filter(([dx,dz])=>!sameK(x+dx,z+dz,'island')).length;const h=out>=2?.3:.48;
     box(M.super,cx,Y+h/2,cz,1,h,1);box(M.glass,cx,Y+h-.06,cz,1.004,.035,1.004);box(M.super,cx,Y+h+.008,cz,1.02,.016,1.02);box(M.glass,cx,Y+.12,cz,1.003,.02,1.003);
     if(ctr){box(M.super,cx,Y+h+.12,cz,.5,.24,.5);box(M.glass,cx,Y+h+.2,cz,.51,.05,.51);cyl(M.super,cx+.3,Y+h+.15,cz+.2,.11,.3,12);cyl(M.black,cx+.3,Y+h+.31,cz+.2,.112,.03,12);
      seg(M.super,V(wx(cx),Y+h+.24,wz(cz)),V(wx(cx),Y+h+.75,wz(cz)),.012);box(M.super,cx,Y+h+.6,cz,.36,.015,.015);box(M.slit,cx,Y+h+.7,cz,.2,.04,.06);box(M.super,cx,Y+h+.45,cz,.2,.012,.012)}
     extraTop[key2]=Y+h+.016;break}
    case 'hangarBay':{box(M.super,cx,Y+.11,cz,.96,.22,.96);box(M.slit,cx,Y+.09,cz+.481,.6,.17,.004);for(let i=0;i<8;i++)box(i%2?M.yellow:M.black,cx-.42+i*.12,Y+.225,cz+.47,.12,.01,.03);extraTop[key2]=Y+.22;break}
    case 'bulkhead':{box(M.steelGrey,cx,Y+.14,cz,.86,.28,.86);box(M.super,cx,Y+.285,cz,.9,.012,.9);for(const[dx,dz]of D4){box(M.slit,cx+dx*.431,Y+.1,cz+dz*.431,dx?.004:.14,.18,dx?.14:.004);for(const t of[-.25,.25])cyl(M.glass,cx+dx*.432+(dx?0:t),Y+.21,cz+dz*.432+(dx?t:0),.025,.006,10,[dx?0:Math.PI/2,0,dx?Math.PI/2:0])}extraTop[key2]=Y+.29;break}
    case 'blastwall':{const ri=runInfo(new Set(['blastwall']),x,z);const v=ri.vert&&ri.ze>ri.zs;tb.tf(mat4([wx(cx),Y,wz(cz)],[0,v?Math.PI/2:0,0]),()=>{tb.add(boxG(),M.steelGrey,[0,.12,0],[-.75,0,0],[.98,.02,.32]);for(const u of[-.35,0,.35])tb.add(boxG(),M.steel,[u,.07,.06],[.4,0,0],[.02,.14,.02])});break}
    case 'deckNest':sandbagRing(cx,cz,Y,.22,3,R()*6);sandbagRing(cx,cz,Y,.14,1,0);cyl(M.black,cx,Y+.06,cz,.012,.12,6);break;
    case 'gangway':{const[dx,dz]=seaDir(x,z);const ex=cx+dx*.5,ez=cz+dz*.5;const L=Math.hypot(.4,Y-WATER_Y),ang=Math.atan2(Y-WATER_Y,.4);
     tb.tf(mat4([wx(ex),0,wz(ez)],[0,Math.atan2(-dz,dx),0]),()=>{tb.add(boxG(),M.wood,[.2,(Y+WATER_Y)/2,0],[0,0,-ang],[L,.02,.22]);for(let t=.05;t<1;t+=.1)tb.add(boxG(),M.woodDk,[.4*t,Y-(Y-WATER_Y)*t+.012,0],[0,0,-ang],[.012,.01,.2]);
      for(const s of[-1,1])tb.add(boxG(),M.steelGrey,[.2,(Y+WATER_Y)/2+.08,s*.11],[0,0,-ang],[L,.01,.01]);tb.add(boxG(),M.olive,[.5,WATER_Y+.02,0],0,[.2,.05,.3])});break}
    case 'hatch':{box(M.black,cx,Y+.004,cz,.4,.01,.4);for(const s of[-1,1]){box(M.yellow,cx+s*.21,Y+.02,cz,.02,.04,.44);box(M.yellow,cx,Y+.02,cz+s*.21,.44,.04,.02)}for(let i=0;i<4;i++)box(M.steelGrey,cx,Y-.01-i*.05,cz-.17,.18,.008,.02);seg(M.steelGrey,V(wx(cx-.08),Y,wz(cz-.17)),V(wx(cx-.08),Y+.12,wz(cz-.17)),.005);seg(M.steelGrey,V(wx(cx+.08),Y,wz(cz-.17)),V(wx(cx+.08),Y+.12,wz(cz-.17)),.005);break}
    default:{if(R()<.15)cyl(M.black,x+.2+R()*.6,Y+.005,z+.2+R()*.6,.03,.01,10)}}}}

 // ═════════ 전체 생성 ═════════
 if(th.naval)navalTiles();
 else{
  for(let z=0;z<H;z++)for(let x=0;x<Wd;x++){const k=K[z][x];
   switch(k){
    case 'plain':plainTile(x,z,true);break;case 'paddy':paddyTile(x,z);break;case 'plaza':plazaTile(x,z);break;case 'apron':apronTile(x,z);break;
    case 'forest':case 'jungle':forestTile(x,z,true,k);break;case 'park':parkTile(x,z);break;
    case 'hill':case 'ridge':case 'plateau':case 'berm':hillTile(x,z,true,k);break;case 'cliff':cliffTile(x,z);break;case 'bunker':bunkerTile(x,z);break;
    case 'city':case 'village':case 'qala':case 'settle':case 'airport':settlementTile(x,z,k);break;case 'rubble':rubbleTile(x,z);break;
    case 'water':case 'canal':case 'ditch':waterTile(x,z,k);break;case 'bridge':bridgeTile(x,z);break;
    case 'fort':fortTile(x,z);break;case 'checkpoint':checkpointTile(x,z);break;case 'trench':trenchTile(x,z);break;
    case 'barricade':barricadeTile(x,z,false);break;case 'rwbar':barricadeTile(x,z,true);break;
    case 'road':roadTile(x,z,ROAD_STYLE);break;case 'pass':roadTile(x,z,'gravel');for(let i=0;i<3;i++)rock(x+(R()<.5?.1:.9),z+R(),1+R());break;
    case 'runway':{const top=slabOf(x,z),sm=slabMin[x+','+z];box(M.runway,x+.5,(top+sm-.06)/2,z+.5,1,top-sm+.06,1);runwayMarks(new Set(['runway']),x,z,top+.002,M.white,M.white);break}
   }}
  // 보드 밖(가장자리 연장): 숲·평야·마을을 띄엄띄엄
  for(let z=-MG;z<H+MG;z++)for(let x=-MG;x<Wd+MG;x++){if(inB(x,z))continue;const dOut=Math.max(-x,x-Wd+1,-z,z-H+1);if(dOut>MG-2)continue;const k=kC(x,z);
   if(k==='forest'||k==='jungle'){if(R()<.85)forestTile(x,z,false,k)}
   else if(k==='plain'||k==='paddy'||k==='plaza'||k==='apron'){if(k==='paddy'&&dOut<3)paddyTile(x,z);else plainTile(x,z,false)}
   else if(k==='hill'||k==='ridge'||k==='plateau'){if(R()<.6)hillTile(x,z,false,k)}
   else if(k==='cliff'){if(R()<.6)cliffTile(x,z)}
   else if(SETTLEK.has(k)&&dOut<=3&&R()<.55-dOut*.1){const y=hAt(x+.5,z+.5);const st=styleFor(k);if(STYLE[st]&&st!=='airport'){box(st==='qala'||st==='mideast'||st==='viet'||st==='korea'||st==='china'?M.yard:M.sidewalk,x+.5,y-.02,z+.5,.9,.08,.9);for(const l of lots(x,z,'__',false,.06))if(R()<.6)STYLE[st](l,y+.02,{big:false})}}}
 }
 // 먼 산(배경)
 if(th.backdrop||th.key==='korea'||th.key==='china1940s'){const R0=Math.max(Wd,H)*.9+MG+6;const n=26;const mc=C(th.backdrop||P.far).getHex();
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*.2,r=R0+R()*10,s=(th.backdrop?4:2.4)+R()*(th.backdrop?5:2.5);LIST.mtn.push([Math.cos(a)*r,-.1,Math.sin(a)*r,R()*6,s,mc])}}

 group.add(tb.build());
 // ── 인스턴싱 ──
 const inst=(geo,mat,list,mfn,cfn,cast=true)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,mat,list.length);const c=new THREE.Color();list.forEach((d,i)=>{im.setMatrixAt(i,mfn(d));if(cfn)im.setColorAt(i,cfn(d,c))});im.castShadow=cast;im.receiveShadow=true;group.add(im);return im};
 const SRGB=THREE.SRGBColorSpace;const Ri=rng(9);
 inst(SP._bag,CM.bag,LIST.bag,([x,y,z,yaw])=>mat4([x,y,z],[0,yaw+(Ri()-.5)*.25,0]),(d,c)=>c.set(th.bag).multiplyScalar(.82+Ri()*.3));
 inst(SP._chunk,CM.chunk,LIST.chunk,([x,y,z,r,s])=>mat4([x,y+.006*s,z],[Ri()*3,r,Ri()*3],s),(d,c)=>c.setHex(d[5]).multiplyScalar(.85+Ri()*.3));
 const rockBase=C(P.rock);inst(SP._rock,CM.rock,LIST.rock,([x,y,z,r,s])=>mat4([x,y,z],[0,r,0],[s,s*(.7+Ri()*.5),s]),(d,c)=>(d[5]!=null?c.setHex(d[5]):c.copy(rockBase)).multiplyScalar(.8+Ri()*.35));
 inst(SP._bush,CM.fol,LIST.bush,([x,y,z,r,s])=>mat4([x,y,z],[0,r,0],s),(d,c)=>d[5]!=null?c.setHex(d[5]).multiplyScalar(.85+Ri()*.3):c.setHSL(BUSHC[0]+Ri()*.05,BUSHC[1],BUSHC[2]+Ri()*.06,SRGB));
 inst(SP._mtn,CM.rock,LIST.mtn,([x,y,z,r,s])=>mat4([x,y,z],[0,r,0],[s*1.6,s,s*1.6]),(d,c)=>c.setHex(d[5]).multiplyScalar(.8+Ri()*.25),false);
 if(th.backdrop&&(th.snowLine!=null)){inst(SP._mtn,CM.snow,LIST.mtn,([x,y,z,r,s])=>mat4([x,y+s*.62,z],[0,r,0],[s*1.6*.4,s*.4,s*1.6*.4]),null,false)}
 for(const[sp,list]of Object.entries(TREES)){const parts=SP[sp];if(!parts)continue;for(const[geo,mat,cf]of parts)inst(geo,mat,list,([x,y,z,r,s])=>mat4([x,y,z],[0,r,0],s),cf?(d,c)=>cf(Ri,c):null)}

 // ── 격자선 ──
 let grid=null;{const pts=[];const st=1/8;const lh=(bx,bz)=>surfB(Math.min(Wd-1e-4,Math.max(0,bx)),Math.min(H-1e-4,Math.max(0,bz)))+.012;
  for(let i=0;i<=Wd;i++)for(let t=0;t<H-1e-6;t+=st){const bx=Math.min(i,Wd-1e-4);pts.push(V(wx(i),Math.max(lh(bx,t),lh(Math.max(0,i-1e-3),t)),wz(t)),V(wx(i),Math.max(lh(bx,t+st),lh(Math.max(0,i-1e-3),t+st)),wz(t+st)))}
  for(let j=0;j<=H;j++)for(let t=0;t<Wd-1e-6;t+=st){const bz=Math.min(j,H-1e-4);pts.push(V(wx(t),Math.max(lh(t,bz),lh(t,Math.max(0,j-1e-3))),wz(j)),V(wx(t+st),Math.max(lh(t+st,bz),lh(t+st,Math.max(0,j-1e-3))),wz(j)))}
  grid=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:th.key==='korea_winter'?0x3a4550:0x10180c,transparent:true,opacity:.22,depthWrite:false}));grid.visible=opts.grid!==false;group.add(grid)}

 // ── 하늘·안개·조명 ──
 const size=Math.max(Wd,H);
 if(opts.applyEnv!==false){scene.background=skyTex(th.sky);scene.fog=new THREE.Fog(th.fog,size*1.1+6,size*2.6+18)}
 const hemi=new THREE.HemisphereLight(th.hemi[0],th.hemi[1],th.hemi[2]);group.add(hemi);
 const sun=new THREE.DirectionalLight(th.sun,th.sunI);sun.position.set(size*.55,size*.95+4,size*.35);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 const sh=size/2+2.5;Object.assign(sun.shadow.camera,{left:-sh,right:sh,top:sh,bottom:-sh,near:1,far:size*3+20});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;group.add(sun);group.add(sun.target);
 scene.add(group);

 // ═════════ API ═════════
 const waterTex=waterNormal();
 const api={group,theme:themeKey,themeLabel:th.label,W:Wd,H,exposure:th.exp,size,kinds:K,
  heightAt:(x,z)=>surfB(x+Wd/2,z+H/2),
  tileCenter:(ix,iz)=>new THREE.Vector3(wx(ix+.5),surfB(ix+.5,iz+.5),wz(iz+.5)),
  worldToTile:(x,z)=>{const ix=Math.floor(x+Wd/2),iz=Math.floor(z+H/2);return inB(ix,iz)?{x:ix,z:iz}:null},
  tileInfo:(ix,iz)=>{if(!inB(ix,iz))return null;const id=data[iz][ix],r=ruleOf(id);return{x:ix,z:iz,id,name:r.name,color:r.color,defense:r.defense??0,shield:r.shield??0,moveCost:r.moveCost??1,passable:r.passable!==false&&(r.moveCost??1)<99,kind:K[iz][ix]}},
  pick:(ray)=>{const o=ray.origin,d=ray.direction;const top=Math.max(maxH,DECK_Y+1)+.8;let t=0;if(o.y>top){if(d.y>=0)return null;t=(o.y-top)/-d.y}
   for(let i=0;i<600;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;const s=surfB(x+Wd/2,z+H/2);const gap=y-s;if(gap<.004){const ix=Math.floor(x+Wd/2),iz=Math.floor(z+H/2);return inB(ix,iz)?{x:ix,z:iz,point:V(x,s,z)}:null}
    t+=Math.max(.01,gap*.5);if(y<-2)break}return null},
  setGrid:v=>{if(grid)grid.visible=v},
  update:(dt)=>{waterTex.offset.x+=dt*.012;waterTex.offset.y+=dt*.02},
  dispose:()=>{scene.remove(group);group.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();if(o.material&&o.material.isLineBasicMaterial)o.material.dispose();if(o.isDirectionalLight&&o.shadow?.map)o.shadow.map.dispose()})},
 };
 return api;
}
