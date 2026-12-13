// LİMUZİN TAVLA · arka kabinin malzemeleri, oyun içi 3B katman için (7 Aralık 2026). game/sahne3b.js Limuzin takımında pulları kabindeki
// damarlı mermer pullar, zarları kehribar zarlar olarak çizer. Dokular açılış sahnesindeki (game/giris-limuzin.js) GPU pişiricisiyle aynı
// gölgelendiriciden üretilir; kod oradan kopyalandı (açılış ayrı bir WebGL bağlamında çalışıp kapandığı için dokular paylaşılamıyor).
import * as THREE from '../../kit/3b/three.module.min.js';
import { RoundedBoxGeometry } from '../3b/RoundedBoxGeometry.js';
export function kur(renderer, MOBILE) {
const TEX = MOBILE ? 1024 : 2048, ANISO = renderer.capabilities.getMaxAnisotropy();
const FRAG=`
precision highp float;varying vec2 vUv;
uniform int kind,mode;uniform vec3 cA,cB,cC;uniform vec2 dims;uniform float angle,mirror,fiddle,pore,seed,freq,texel,nstr,rbase,gscale;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
 vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod289(i);
 vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;
 vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
 vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*snoise(p);p=p*2.03+17.1;a*=.5;}return s;}
vec2 hash2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec2 cell(vec2 x){vec2 n=floor(x),f=fract(x);float F1=8.,F2=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float d=dot(r,r);if(d<F1){F2=F1;F1=d;}else if(d<F2)F2=d;}return vec2(sqrt(F1),sqrt(F2));}
void S(vec2 uv,out vec3 col,out float h,out float r){
 if(kind==0){ // ahşap kaplama
  vec2 q=uv;if(mirror>.5)q.y=abs(q.y-.5)+.5;
  vec2 w=(q-.5)*dims;float ca=cos(angle),sa=sin(angle);w=vec2(ca*w.x-sa*w.y,sa*w.x+ca*w.y);w+=seed;
  float warp=fbm(vec2(w.x*.1,w.y*.7))*.45+fbm(vec2(w.x*.03,w.y*.25))*1.1;
  float g=w.y*freq+warp;
  float band=.5+.5*sin(g*6.2831);band=smoothstep(.1,.9,band);
  float fine=.5+.5*snoise(vec2(w.x*1.2,w.y*70.));
  float fine2=.5+.5*snoise(vec2(w.x*3.,w.y*190.));
  float fid=fiddle*(.5+.5*sin(w.x*22.+fbm(w*.4)*2.5));
  float pr=smoothstep(.62,.92,snoise(vec2(w.x*5.,w.y*150.)+seed*3.))*pore;
  col=mix(cA,cB,band);col=mix(col,cC,(1.-fine)*.45);col*=.92+fine2*.16;col*=1.+(fid-.5*fiddle)*.35;col*=1.-pr*.55;
  h=band*.25+fine*.15+fine2*.05-pr*.9;r=rbase+pr*.35+(1.-fine)*.05;
 }else if(kind==1){ // deri
  vec2 p=uv*dims*gscale+seed;vec2 c=cell(p);float cr=smoothstep(0.,.18,c.y-c.x);vec2 c2=cell(p*2.7+5.);float cr2=smoothstep(0.,.2,c2.y-c2.x);
  float n=fbm(p*.15);col=cA*(.8+.16*cr+.06*cr2)*(.94+.12*n);h=cr*.6+cr2*.25+n*.1;r=rbase-.12*cr+.05*n;
 }else if(kind==2){ // fırçalanmış alüminyum
  vec2 p=uv*dims;float s=snoise(vec2(p.x*2.,p.y*700.))*.5+snoise(vec2(p.x*.4,p.y*260.))*.35+snoise(vec2(p.x*8.,p.y*1600.))*.15;
  col=cA*(.95+.05*s);h=s;r=rbase+.06*s;
 }else if(kind==3){ // halı
  vec2 p=uv*dims;float a=fbm(p*6.),b=snoise(p*90.),c=snoise(p*40.+3.);
  col=cA*(.82+.12*a+.06*b+.05*c);h=b*.5+c*.5;r=.95;
 }else if(kind==6){ // cilalı mermer
  vec2 p=uv*dims+seed;float t=fbm(p*.8);float t2=fbm(p*2.1+7.);float t3=fbm(p*4.+13.);
  float v1=1.-smoothstep(0.,.075,abs(sin((p.x*.8+p.y*.5+t*2.6)*2.0)));v1*=.55+.45*smoothstep(-.3,.4,fbm(p*.7+21.));
  float v2=1.-smoothstep(0.,.035,abs(sin((p.x*.35-p.y*.9+t2*3.2)*3.3)));v2*=.4+.6*smoothstep(-.2,.5,fbm(p*1.3+5.));
  float v3=1.-smoothstep(0.,.02,abs(sin((p.x*1.4+p.y*1.1+t3*2.)*5.)));v3*=smoothstep(.1,.6,fbm(p*1.9+40.));
  float halo=1.-smoothstep(0.,.35,abs(sin((p.x*.8+p.y*.5+t*2.6)*2.0)));
  float cloud=fbm(p*.6)*.5+.5;float vv=clamp((v1*.95+v2*.7+v3*.45+halo*.18)*pore,0.,1.);
  col=mix(cA,cB,vv)*(0.95+.07*cloud);h=-(v1+v2*.6)*.1;r=rbase+.04*vv;
 }else if(kind==7){ // benekli granit
  vec2 p=uv*dims+seed;float n=snoise(p*55.)*.5+.5;float m=snoise(p*140.+3.)*.5+.5;float sp=smoothstep(.78,.86,n);float sp2=smoothstep(.85,.9,m);
  col=cA*(1.+.25*m)+cB*sp+vec3(.9,.85,.75)*sp2*.35;h=sp*.3;r=rbase-.06*sp2;
 }else if(kind==5){ // giyoş (guilloché) madalyon
  vec2 p=uv-.5;float rr=length(p)*2.;float a=atan(p.y,p.x);
  float w=sin(rr*150.+sin(a*14.)*3.2+sin(a*5.)*1.2);float rim=smoothstep(.86,.9,rr)-smoothstep(.95,.99,rr);float hexa=step(rr,.32+.04*cos(6.*a));
  h=w*.5*(1.-hexa)+rim*1.5+hexa*.8;col=cA*(.82+.18*(w*.5+.5))*(1.-rim*.25);r=rbase+.12*(w*.5+.5)*(1.-hexa);
 }else{ // süet tavan
  vec2 p=uv*dims;float a=snoise(p*60.),b=fbm(p*2.);col=cA*(.9+.06*a+.08*b);h=a;r=.95;
 }
}
void main(){vec3 c;float h,r;S(vUv,c,h,r);
 if(mode==0)gl_FragColor=vec4(c,1.);
 else if(mode==2)gl_FragColor=vec4(r,r,r,1.);
 else{vec3 c1,c2;float hx,hy,r1;S(vUv+vec2(texel,0.),c1,hx,r1);S(vUv+vec2(0.,texel),c2,hy,r1);
  vec3 n=normalize(vec3((h-hx)*nstr,(h-hy)*nstr,1.));gl_FragColor=vec4(n*.5+.5,1.);}
}`;
const bakeMat=new THREE.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FRAG,
 uniforms:{kind:{value:0},mode:{value:0},cA:{value:new THREE.Color()},cB:{value:new THREE.Color()},cC:{value:new THREE.Color()},dims:{value:new THREE.Vector2(1,1)},
 angle:{value:0},mirror:{value:0},fiddle:{value:0},pore:{value:0},seed:{value:0},freq:{value:1},texel:{value:.001},nstr:{value:1},rbase:{value:.5},gscale:{value:1}}});
const bakeScene=new THREE.Scene(),bakeCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
bakeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),bakeMat));
const hex=c=>new THREE.Color(c);
function bake(p,size,mode){
 const rt=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:ANISO,depthBuffer:false});
 const u=bakeMat.uniforms;
 for(const k in p){if(!u[k])continue;if(u[k].value&&u[k].value.isColor)u[k].value.copy(hex(p[k]));else if(u[k].value&&u[k].value.isVector2)u[k].value.set(p[k][0],p[k][1]);else u[k].value=p[k]}
 u.mode.value=mode;u.texel.value=1/size;
 renderer.setRenderTarget(rt);renderer.render(bakeScene,bakeCam);renderer.setRenderTarget(null);
 const t=rt.texture;if(mode===0)t.colorSpace=THREE.SRGBColorSpace;return t;
}
function maps(p,size=TEX,withRough=true){return{map:bake(p,size,0),normalMap:bake(p,size,1),roughnessMap:withRough?bake(p,size,2):null}}
function phys(o){return new THREE.MeshPhysicalMaterial(o)}
const rb=(w,h,d,r,m,seg=4)=>{const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-.001,h/2-.001,d/2-.001)),m);o.castShadow=o.receiveShadow=true;return o};
const M={};
M.marbleW=[];M.marbleB=[];
for(let k=0;k<3;k++){const S=MOBILE?512:1024;
 const w=maps({kind:6,cA:'#ece5d8',cB:'#5e564c',dims:[1.6,1.6],rbase:.1,nstr:1.4,seed:4+k*11.3,pore:1.25},S,false);
 M.marbleW.push(phys({map:w.map,normalMap:w.normalMap,color:'#e9e4da',roughness:.16,clearcoat:.8,clearcoatRoughness:.05,envMapIntensity:.55,normalScale:new THREE.Vector2(.35,.35)}));
 const b=maps({kind:6,cA:'#0b0a0a',cB:'#bdb6aa',dims:[1.6,1.6],rbase:.1,nstr:1.4,seed:31+k*7.7,pore:.8},S,false);
 M.marbleB.push(phys({map:b.map,normalMap:b.normalMap,roughness:.12,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.8,normalScale:new THREE.Vector2(.35,.35)}))}
M.amber=phys({color:'#8a4512',emissive:'#4a1a03',emissiveIntensity:.55,roughness:.05,clearcoat:1,clearcoatRoughness:.015,envMapIntensity:1.4,sheen:.5,sheenColor:new THREE.Color('#ffb060')});
M.pipWhite=phys({color:'#f6f1e6',roughness:.4});
// pul: yarıçap 1, kalınlık birimi yarıçapa oranla (.082/.19); ekseni +z (tahtadan yukarı), tabanı z=0
const pulGeo=new THREE.LatheGeometry([[0,0],[.168,0],[.183,.004],[.19,.014],[.19,.044],[.186,.056],[.174,.066],[.15,.074],[.11,.079],[.06,.0815],[0,.082]].map(p=>new THREE.Vector2(p[0]/.19,p[1]/.19)),96);
{const P=pulGeo.attributes.position,U=pulGeo.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)*.5+.5,P.getZ(i)*.5+.5+P.getY(i)*.15);U.needsUpdate=true}
pulGeo.rotateX(Math.PI/2);
const PUL_KAL=.082/.19;
function makeDie(){const g=new THREE.Group();const b=rb(.3,.3,.3,.045,M.amber,6);g.add(b);
 const pipG=new THREE.CylinderGeometry(.034,.03,.01,32),pip1=new THREE.CylinderGeometry(.046,.042,.01,32);
 const F={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
 const faces=[[1,new THREE.Vector3(0,1,0)],[6,new THREE.Vector3(0,-1,0)],[2,new THREE.Vector3(0,0,1)],[5,new THREE.Vector3(0,0,-1)],[3,new THREE.Vector3(1,0,0)],[4,new THREE.Vector3(-1,0,0)]];
 for(const[v,n]of faces){const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),n);
  for(const[a,b2]of F[v]){const p=new THREE.Mesh(v===1?pip1:pipG,M.pipWhite);p.quaternion.copy(q);p.position.copy(new THREE.Vector3(a*.08,.1472,b2*.08).applyQuaternion(q));g.add(p)}}
 return g}
// zar: kenar 1 birim, merkez başlangıçta; v üstte (+z) duracak dönüş
const YON={1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1],3:[1,0,0],4:[-1,0,0]};
function zar(){const g=new THREE.Group(),d=makeDie(),mats=new Map();d.traverse(n=>{if(n.isMesh){if(!mats.has(n.material)){const m=n.material.clone();m.userData.c0=m.color.clone();m.userData.e0=m.emissiveIntensity;mats.set(n.material,m)}n.material=mats.get(n.material)}});g.userData.mats=[...mats.values()];d.scale.setScalar(1/.3);d.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});g.add(d);return g}
const zarYon=(v,yaw)=>{const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...YON[v]),new THREE.Vector3(0,0,1));return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),yaw||0).multiply(q)};
const zarSon=(g,used)=>g.userData.mats.forEach(m=>{m.color.copy(m.userData.c0).multiplyScalar(used?.5:1);m.emissiveIntensity=m.userData.e0*(used?.3:1)});
return{zarSon,pulGeo,PUL_KAL,pulMalz:(P,i)=>(P?M.marbleB:M.marbleW)[i%3],zar,zarYon}
}
