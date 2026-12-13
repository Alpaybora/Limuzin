// LİMUZİN TAVLA · 3B açılış sahnesi "Arka kabin" (kullanıcı, 23 Kasım 2026: "giriş animasyonunu 3B ve yüksek çözünürlüklü süper kalite yap";
// 6 Aralık 2026: oyun Limuzin Tavla adıyla yayına hazırlanıyor). Bu sahne yalnız Limuzin Tavla'nındır; ortak çekirdeğe konmaz (kullanıcı kararı:
// açılışlar oyuna özeldir).
// Kurgu (≈9,2 sn): karanlık arka kabin; ışık yavaşça açılır, okuma lambaları sırayla yanar, yıldızlı tavan kıpırdar, camdan şehir ışıkları akar.
// Kamera kapalı ceviz tahtanın üstünden alçaktan kayar, yüzeyde bir parıltı gezer. 2,6 sn'de tahta kitap gibi açılır, toplama kutularının kapakları
// kalkar, mermer pullar havadan klasik dizilime iner; kamera yükselip kabinin geniş planına oturur. Her şey kodla kurulur (dokular GPU'da
// pişirilir), dosya indirilmez. Kaynak: arka kabin 3B klasik tavla (v2.5 taslak) sahne kodu.
// Arayüz öteki açılışlarla aynı: import('game/giris-limuzin.js').then(m => m.oynat(kutu, { sure, cikis }).son.then(...)). WebGL yoksa hata atar.
import * as THREE from '../kit/3b/three.module.min.js';
import { RoomEnvironment } from '../kit/3b/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from './3b/RoundedBoxGeometry.js';

export function oynat(host, o = {}) {
const sure = o.sure || 9200;
const $=id=>document.getElementById(id);
const MOBILE=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<600;
let HIGH=!MOBILE;let PR_CAP=2;
const TEX=MOBILE?1024:2048,TEX_HI=MOBILE?2048:4096;
// ---------------- RENDERER (kutunun içine) ----------------
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
if(!renderer.getContext())throw new Error('webgl yok');
let W=Math.max(2,host.clientWidth||innerWidth),Hh=Math.max(2,host.clientHeight||innerHeight);
let pr=Math.min(window.devicePixelRatio||1,2.5,Math.sqrt(5.2e6/(W*Hh)));
renderer.setPixelRatio(pr);renderer.setSize(W,Hh);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.05;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';host.appendChild(cv);
const ANISO=renderer.capabilities.getMaxAnisotropy();
const scene=new THREE.Scene();scene.background=new THREE.Color('#020203');
const camera=new THREE.PerspectiveCamera(W<Hh?52:40,W/Hh,0.05,80);
// ---------------- PROSEDÜREL DOKU PİŞİRİCİ (GPU) ----------------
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

// ---------------- MALZEME TANIMLARI ----------------
const VENEERS={
 euc:{kind:0,cA:'#4a4038',cB:'#76695b',cC:'#2f2822',freq:2.2,fiddle:.9,pore:.25,rbase:.32,nstr:3},
 wal:{kind:0,cA:'#24140a',cB:'#5c3a20',cC:'#150b05',freq:1.6,fiddle:.15,pore:.7,rbase:.38,nstr:4},
 mak:{kind:0,cA:'#150d08',cB:'#6b4a2c',cC:'#0b0604',freq:2.8,fiddle:0,pore:.3,rbase:.3,nstr:3}
};
const LEATHERS={sand:'#b8966c',ochre:'#a56a28',stone:'#8f897e',night:'#24262c',oxblood:'#4e1916'};
let M={};
function makeVeneerField(key){const v=VENEERS[key],p={...v,dims:[2.64,3.84],angle:55*Math.PI/180,mirror:1,seed:3.1};return{map:bake(p,TEX_HI,0),normalMap:bake(p,TEX,1),roughnessMap:bake(p,TEX,2)}}
function phys(o){return new THREE.MeshPhysicalMaterial(o)}
function buildMaterials(){
 const ld=$('ldTxt');
 const f=makeVeneerField('wal');
 M.field=phys({...f,roughness:1,clearcoat:.45,clearcoatRoughness:.3,normalScale:new THREE.Vector2(.5,.5)});
 const pw=maps({kind:0,cA:'#2e1a0d',cB:'#4d2f19',cC:'#1a0e06',dims:[4,4],freq:1.8,fiddle:.1,pore:.75,rbase:.42,nstr:4,seed:8.2,angle:0,mirror:0},TEX/2);
 M.ptDark=phys({...pw,roughness:1,clearcoat:.5,clearcoatRoughness:.2,normalScale:new THREE.Vector2(.6,.6)});
 const pl=maps({kind:0,cA:'#6e4526',cB:'#9a6638',cC:'#4e2f17',dims:[4,4],freq:2.0,fiddle:.2,pore:.45,rbase:.32,nstr:3,seed:2.7,angle:0,mirror:0},TEX/2);
 M.ptLight=phys({...pl,roughness:1,clearcoat:.5,clearcoatRoughness:.2,normalScale:new THREE.Vector2(.4,.4)});
 const fr=maps({kind:0,cA:'#2e190c',cB:'#5a3519',cC:'#1c0e06',dims:[6,6],freq:1.2,fiddle:.2,pore:.4,rbase:.25,nstr:3,seed:5,angle:.15,mirror:0},TEX/2);
 M.frame=phys({...fr,roughness:1,clearcoat:1,clearcoatRoughness:.04});
 const tb=maps({kind:0,cA:'#2c1b0e',cB:'#55351c',cC:'#1a0e06',dims:[9,5.6],freq:1.1,fiddle:.2,pore:.5,rbase:.28,nstr:3,seed:11,angle:0,mirror:1},TEX);
 M.table=phys({...tb,roughness:1,clearcoat:1,clearcoatRoughness:.03});
 const dw=maps({kind:0,cA:'#2a170b',cB:'#5c3518',cC:'#170c05',dims:[4,5],freq:1.2,fiddle:.1,pore:.4,rbase:.25,nstr:3,seed:21,angle:0,mirror:0},TEX/2);
 M.trim=phys({...dw,roughness:1,clearcoat:1,clearcoatRoughness:.04});
 M.leatherMaps=maps({kind:1,cA:LEATHERS.sand,dims:[4,4],gscale:34,rbase:.62,nstr:1.6,seed:1},TEX);
 M.leather=phys({...M.leatherMaps,roughness:1,sheen:.4,sheenRoughness:.6,sheenColor:new THREE.Color('#fff1dc'),normalScale:new THREE.Vector2(.7,.7)});
 M.leatherDark=phys({map:bake({kind:1,cA:'#1b1714',dims:[4,4],gscale:34,rbase:.6,seed:4},TEX/2,0),normalMap:M.leatherMaps.normalMap,roughnessMap:M.leatherMaps.roughnessMap,roughness:1,sheen:.3,sheenColor:new THREE.Color('#ffffff')});
 const al=maps({kind:2,cA:'#a3a8ad',dims:[1,1],rbase:.42,nstr:1.2},TEX/2);
 M.alu=phys({color:'#ffffff',map:al.map,roughnessMap:al.roughnessMap,normalMap:al.normalMap,normalScale:new THREE.Vector2(.25,.25),metalness:1,roughness:1,anisotropy:.3});
 M.aluSpine=phys({color:'#e4e7ea',map:al.map,normalMap:al.normalMap,normalScale:new THREE.Vector2(.15,.15),metalness:1,roughness:.32,envMapIntensity:6.5});
 M.aluDark=phys({color:'#5c6167',metalness:1,roughness:.4});
 M.gold=phys({color:'#d9b66a',metalness:1,roughness:.22});
 M.goldPip=phys({color:'#b48a3a',metalness:1,roughness:.35});
 const cp=maps({kind:3,cA:'#c2b49b',dims:[6,6],nstr:2},TEX/2,false);
 M.carpet=new THREE.MeshStandardMaterial({map:cp.map,normalMap:cp.normalMap,roughness:.95});
 M.lambs=new THREE.MeshStandardMaterial({map:bake({kind:3,cA:'#e8ddca',dims:[12,12]},512,0),roughness:1});
 const su=maps({kind:4,cA:'#0c0d14',dims:[4,4],nstr:1},TEX/2,false);
 M.suede=new THREE.MeshStandardMaterial({map:su.map,normalMap:su.normalMap,roughness:.95});
 M.ivory=phys({color:'#e6ddcc',roughness:.38,clearcoat:.8,clearcoatRoughness:.14,sheen:.2});
 M.ebony=phys({color:'#100d0b',roughness:.3,clearcoat:1,clearcoatRoughness:.04});
 M.stitch=new THREE.MeshStandardMaterial({color:'#efe4cf',roughness:.7});
 const gw=maps({kind:5,cA:'#e2c27e',rbase:.18,nstr:6},MOBILE?512:1024);
 M.medW=phys({color:'#ffffff',map:gw.map,normalMap:gw.normalMap,roughnessMap:gw.roughnessMap,metalness:1,roughness:1,normalScale:new THREE.Vector2(.9,.9)});
 const gb=maps({kind:5,cA:'#c9ced3',rbase:.2,nstr:6},MOBILE?512:1024);
 M.medB=phys({color:'#ffffff',map:gb.map,normalMap:gb.normalMap,roughnessMap:gb.roughnessMap,metalness:1,roughness:1,normalScale:new THREE.Vector2(.9,.9)});
 M.inlay=phys({color:'#e3cfa8',roughness:.35,clearcoat:.6,clearcoatRoughness:.15});
 const fl=maps({kind:0,cA:'#5a3820',cB:'#93603a',cC:'#3a2212',dims:[3,3],freq:1.5,fiddle:.15,pore:.6,rbase:.34,nstr:3.5,seed:17,angle:0,mirror:0},TEX);
 M.frameLight=phys({...fl,roughness:1,clearcoat:.55,clearcoatRoughness:.12});
 M.lining=phys({map:bake({kind:1,cA:'#d6c3a2',dims:[4,4],gscale:40,rbase:.6,seed:9},TEX/2,0),normalMap:M.leatherMaps.normalMap,roughness:.62,sheen:.4,sheenColor:new THREE.Color('#fff4e0'),normalScale:new THREE.Vector2(.5,.5)});
 M.marbleW=[];M.marbleB=[];
 for(let k=0;k<3;k++){const S=MOBILE?512:1024;
  const w=maps({kind:6,cA:'#f4f2ee',cB:'#6f6b66',dims:[2.4,2.4],rbase:.1,nstr:1.4,seed:4+k*11.3,pore:1},S,false);
  M.marbleW.push(phys({map:w.map,normalMap:w.normalMap,roughness:.1,clearcoat:1,clearcoatRoughness:.02,sheen:.25,sheenColor:new THREE.Color('#ffffff'),normalScale:new THREE.Vector2(.35,.35)}));
  const b=maps({kind:6,cA:'#0b0a0a',cB:'#e2ddd3',dims:[2.4,2.4],rbase:.1,nstr:1.4,seed:31+k*7.7,pore:.95},S,false);
  M.marbleB.push(phys({map:b.map,normalMap:b.normalMap,roughness:.1,clearcoat:1,clearcoatRoughness:.02,normalScale:new THREE.Vector2(.35,.35)}))}
 const gr=maps({kind:7,cA:'#0c0b0a',cB:'#5d544a',dims:[1.2,1.2],rbase:.14,nstr:1,seed:2},MOBILE?512:1024);
 M.granite=phys({map:gr.map,normalMap:gr.normalMap,roughness:.14,clearcoat:1,clearcoatRoughness:.02,normalScale:new THREE.Vector2(.2,.2)});
 M.amber=MOBILE?phys({color:'#7a3a12',roughness:.08,clearcoat:1,clearcoatRoughness:.02,sheen:.6,sheenColor:new THREE.Color('#ff9a40')})
  :phys({color:'#e08a3c',transmission:.88,thickness:.32,ior:1.52,roughness:.06,attenuationColor:new THREE.Color('#6a2a08'),attenuationDistance:.16,clearcoat:1,clearcoatRoughness:.02});
 M.pipWhite=phys({color:'#f6f1e6',roughness:.4});
 M.chrome=phys({color:'#f1f2f4',metalness:1,roughness:.045,envMapIntensity:3.2});
 M.pipInk=phys({color:'#0d0b09',roughness:.25,clearcoat:1,clearcoatRoughness:.05});
 M.dieBody=phys({color:'#f6f2ea',roughness:.3,clearcoat:1,clearcoatRoughness:.06,sheen:.15});
 M.pipInk=phys({color:'#060505',roughness:.5,clearcoat:.4,clearcoatRoughness:.2});
}
function setLeather(k){const t=bake({kind:1,cA:LEATHERS[k],dims:[4,4],gscale:34,rbase:.62,seed:1},TEX,0);const old=M.leather.map;M.leather.map=t;M.leather.needsUpdate=true;old.dispose&&old.dispose();
 M.stitch.color.set(k==='night'||k==='oxblood'?'#d8b66a':'#efe4cf')}
function setVeneer(k){const f=makeVeneerField(k);for(const n of['map','normalMap','roughnessMap']){M.field[n].dispose();M.field[n]=f[n]}M.field.needsUpdate=true}

// ---------------- YARDIMCILAR ----------------
const rb=(w,h,d,r,m,seg=4)=>{const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-.001,h/2-.001,d/2-.001)),m);o.castShadow=o.receiveShadow=true;return o};
const at=(o,x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};

// ---------------- TAHTA ----------------
const PIVOT_Y=.26,FIELD_Y=.2365,PT_W=.44,PT_L=1.62,HALF_D=1.92,CR=.19;
const board=new THREE.Group();const halves={};let spine;
function pointGeom(x,top){ // tek bir hane üçgeni, 55° kitap eşlemeli UV
 const z0=top?-HALF_D:HALF_D,z1=top?-HALF_D+PT_L:HALF_D-PT_L;
 const P=[[x-PT_W/2,z0],[x+PT_W/2,z0],[x,z1]];if(!top)P.reverse();
 const a=(top?55:-55)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const pos=[],uv=[];for(const[px,pz]of P){pos.push(px,0,pz);const u=px*ca-pz*sa,v=px*sa+pz*ca;uv.push(u*.25+.5,v*.25+.5)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setIndex([0,2,1]);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){g.setIndex([0,1,2]);g.computeVertexNormals()}return g;
}
function stitches(w,d,y,m){
 const per=[];const step=.055;
 for(let x=-w/2+.06;x<=w/2-.06;x+=step){per.push([x,d/2+.002,0],[x,-d/2-.002,0])}
 for(let z=-d/2+.06;z<=d/2-.06;z+=step){per.push([w/2+.002,z,Math.PI/2],[-w/2-.002,z,Math.PI/2])}
 const geo=new THREE.CapsuleGeometry(.007,.026,2,6);geo.rotateZ(Math.PI/2);
 const im=new THREE.InstancedMesh(geo,m,per.length);const o=new THREE.Object3D();
 per.forEach(([a,b,r],k)=>{o.position.set(a,y,b);o.rotation.set(0,r,0);o.updateMatrix();im.setMatrixAt(k,o.matrix)});return im;
}
function buildHalf(side){ // side: -1 sol, +1 sağ
 const pivot=new THREE.Group();pivot.position.set(side*.15,PIVOT_Y,0);
 const g=new THREE.Group();g.position.set(side*1.5,-PIVOT_Y,0);pivot.add(g);
 g.add(at(rb(3.0,.16,4.2,.04,M.frameLight),0,.09,0));
 g.add(at(rb(2.98,.04,4.18,.015,M.leatherDark),0,.02,0));
 g.add(at(rb(3.0,.075,4.2,.02,M.frameLight),0,.198,0));
 const field=new THREE.Mesh(new THREE.PlaneGeometry(2.64,3.84),M.field);field.rotation.x=-Math.PI/2;field.position.y=FIELD_Y;field.receiveShadow=true;g.add(field);
 // yükseltilmiş masif ceviz çerçeve
 g.add(at(rb(3.0,.17,.18,.018,M.frameLight),0,.32,2.01));g.add(at(rb(3.0,.17,.18,.018,M.frameLight),0,.32,-2.01));
 g.add(at(rb(.18,.17,3.84,.018,M.frameLight),1.41,.32,0));g.add(at(rb(.18,.17,3.84,.018,M.frameLight),-1.41,.32,0));
 // krem deri iç astar
 for(const z of[1.905,-1.905])g.add(at(rb(2.64,.15,.03,.01,M.lining),0,FIELD_Y+.075,z));
 for(const x of[1.305,-1.305])g.add(at(rb(.03,.15,3.78,.01,M.lining),x,FIELD_Y+.075,0));
 // ince alüminyum iç fileto
 // köşelerde billet alüminyum
 // haneler
 for(let k=0;k<6;k++){const x=-1.32+PT_W*(k+.5);
  for(const top of[true,false]){const dark=(k+(top?0:1)+(side>0?1:0))%2===0;const m=new THREE.Mesh(pointGeom(x,top),dark?M.ptDark:M.ptLight);m.position.y=FIELD_Y+.0012;m.receiveShadow=true;g.add(m)}
  for(const top of[true,false]){const z0=top?-HALF_D:HALF_D,z1=top?-HALF_D+PT_L:HALF_D-PT_L;for(const sx of[-1,1]){const ax=x+sx*PT_W/2,dx=x-ax,dz=z1-z0,L=Math.hypot(dx,dz);const s=new THREE.Mesh(new THREE.BoxGeometry(.01,.003,L),M.inlay);s.position.set((ax+x)/2,FIELD_Y+.0026,(z0+z1)/2);s.rotation.y=Math.atan2(dx,dz);g.add(s)}}}
 return pivot;
}
function buildSpine(){
 const s=new THREE.Group();s.position.set(0,.14,0);
 const prof=[[0,-2.16],[.115,-2.16],[.14,-2.13],[.14,-2.06]];
 for(let y=-2.0;y<2.0;y+=.25){prof.push([.135,y],[.124,y+.012],[.124,y+.03],[.135,y+.042])}
 prof.push([.14,2.06],[.14,2.13],[.115,2.16],[0,2.16]);
 const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),96);g.rotateX(Math.PI/2);
 const m=new THREE.Mesh(g,M.aluSpine);m.castShadow=m.receiveShadow=true;s.add(m);
 const band=new THREE.Mesh(new THREE.BoxGeometry(.05,.012,3.9),M.aluDark);band.position.y=.134;s.add(band);
 for(const z of[-2.165,2.165]){const e=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.018,6),M.gold);e.rotation.x=Math.PI/2;e.position.z=z;s.add(e);
  const e2=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.024,6),M.aluDark);e2.rotation.x=Math.PI/2;e2.position.z=z*1.001;s.add(e2)}
 return s;
}
// taşlar
const checkerGeo=new THREE.LatheGeometry([[0,0],[.168,0],[.183,.004],[.19,.014],[.19,.044],[.186,.056],[.174,.066],[.15,.074],[.11,.079],[.06,.0815],[0,.082]].map(p=>new THREE.Vector2(p[0],p[1])),96);
{const P=checkerGeo.attributes.position,U=checkerGeo.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/.42+.5,P.getZ(i)/.42+.5);U.needsUpdate=true}
const LAYER=.083;
const ringGeo=new THREE.TorusGeometry(.144,.005,8,72);ringGeo.rotateX(Math.PI/2);
const hexGeo=new THREE.CylinderGeometry(.045,.045,.004,6);
const medGeo=new THREE.CircleGeometry(.112,72);medGeo.rotateX(-Math.PI/2);
const shadowGeo=new THREE.PlaneGeometry(.62,.62);shadowGeo.rotateX(-Math.PI/2);
const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,10,64,64,64);r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(.45,'rgba(0,0,0,.5)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const shadowMat=new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.6,polygonOffset:true,polygonOffsetFactor:-2});
const checkers={w:[],b:[]};
function makeChecker(c){const g=new THREE.Group();const vi=checkers[c].length%3;const m=new THREE.Mesh(checkerGeo,c==='w'?M.marbleW[vi]:M.marbleB[vi]);m.castShadow=m.receiveShadow=true;g.add(m);const sh=new THREE.Mesh(shadowGeo,shadowMat.clone());sh.position.y=.0015;sh.renderOrder=1;g.add(sh);g.userData.sh=sh;g.userData.ground=0;board.add(g);return g}
function posOf(i,k){let x;if(i<6)x=2.97-(i+.5)*PT_W;else if(i<12)x=-.33-(i-6+.5)*PT_W;else if(i<18)x=-2.97+(i-12+.5)*PT_W;else x=.33+(i-18+.5)*PT_W;
 const col=k%5,layer=Math.floor(k/5),d=HALF_D-CR-.035-col*.375;return new THREE.Vector3(x,FIELD_Y+.002+layer*LAYER,i>=12?-d:d)}
const SETUPS={classic:{w:[[23,2],[12,5],[7,3],[5,5]],b:[[0,2],[11,5],[16,3],[18,5]]},gul:{w:[[23,15]],b:[[0,15]]}};
let setup='classic';
function targets(){const out={w:[],b:[]};for(const c of['w','b'])for(const[i,n]of SETUPS[setup][c])for(let k=0;k<n;k++)out[c].push(posOf(c==='w'?i:i,k));
 // siyahlar, beyazın aynası olacak şekilde: klasik dizilimde verilen indeksler zaten tahta koordinatı
 return out}
// zarlar ve kupalar
function makeDie(){const g=new THREE.Group();const b=rb(.3,.3,.3,.045,M.amber,6);g.add(b);
 const pipG=new THREE.CylinderGeometry(.034,.03,.01,32),pip1=new THREE.CylinderGeometry(.046,.042,.01,32);
 const F={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
 const faces=[[1,new THREE.Vector3(0,1,0)],[6,new THREE.Vector3(0,-1,0)],[2,new THREE.Vector3(0,0,1)],[5,new THREE.Vector3(0,0,-1)],[3,new THREE.Vector3(1,0,0)],[4,new THREE.Vector3(-1,0,0)]];
 for(const[v,n]of faces){const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),n);
  for(const[a,b2]of F[v]){const p=new THREE.Mesh(v===1?pip1:pipG,M.pipWhite);p.quaternion.copy(q);p.position.copy(new THREE.Vector3(a*.08,.1472,b2*.08).applyQuaternion(q));g.add(p)}}
 const ds=new THREE.Mesh(shadowGeo,shadowMat.clone());ds.scale.setScalar(.95);ds.renderOrder=1;g.userData.sh=ds;
 return g}
function makeCup(){const g=new THREE.Group();
 const prof=[[0,-.4],[.3,-.4],[.322,-.39],[.33,-.37],[.33,.37],[.326,.395],[.316,.4],[.3,.395],[.298,.37],[.298,-.34],[0,-.34]];
 const c=new THREE.Mesh(new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),96),M.chrome);c.castShadow=c.receiveShadow=true;g.add(c);return g}

// ---------------- KABİN ----------------
const stars={mesh:null,base:[],on:true};const winTex=[];const FX={cones:[],dust:null,street:null,streetOn:true,streetT:3,streetSide:1};const ceiling=[];const lamps=[];const glowMats=[];
function nightTex(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#05070f');gr.addColorStop(.6,'#0b1020');gr.addColorStop(1,'#1a1410');g.fillStyle=gr;g.fillRect(0,0,1024,512);
 for(let i=0;i<70;i++){const x=Math.random()*1024,y=260+Math.random()*230,r=6+Math.random()*30,col=['255,190,110','255,230,190','160,190,255','255,140,90'][i%4];
  const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,`rgba(${col},${.25+Math.random()*.4})`);rg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=rg;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function buildCabin(){
 const cab=new THREE.Group();scene.add(cab);
 const add=(o)=>{cab.add(o);return o};
 // zemin ve kuzu postu paspas
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(16,20),M.carpet);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;add(fl);
 add(at(rb(5.5,.12,3.4,.05,M.lambs),-3.4,.06,1.6));add(at(rb(5.5,.12,3.4,.05,M.lambs),3.4,.06,1.6));
 // arka koltuk
 add(at(rb(14.6,1.5,5.2,.6,M.leather,6),0,4.1,6.2));
 const back=new THREE.Group();back.position.set(0,7.6,8.9);back.rotation.x=-.2;cab.add(back);
 back.add(rb(14.6,7.2,1.6,.6,M.leather,6));
 for(let x=-6.3;x<=6.3;x+=.9){const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,6.2,10),M.leather);p.position.set(x,-.2,-.81);p.castShadow=true;back.add(p)}
 add(at(rb(2.2,1.0,4.4,.4,M.leather,5),0,5.35,6.4));
 for(const x of[-4.2,4.2]){add(at(rb(3.4,2.4,.9,.4,M.leather,5),x,12.1,9.3,-.2))}
 // ön koltukların sırtı (ceviz kaplı arka panel)
 for(const x of[-4.3,4.3]){
  const sb=new THREE.Group();sb.position.set(x,7.6,-8.4);sb.rotation.x=.08;cab.add(sb);
  sb.add(rb(5.2,8.4,1.7,.7,M.leather,6));
  sb.add(at(rb(4.2,5.4,.12,.25,M.trim),0,.2,.86));
  sb.add(at(rb(4.0,.12,.04,.03,M.alu),0,3.0,.93));
  sb.add(at(rb(2.4,1.8,1.1,.5,M.leather,5),0,5.2,-.1));
 }
 // orta konsol ve katlanır masa
 add(at(rb(2.6,6.4,3.0,.3,M.leather),0,3.2,-6.6));
 add(at(rb(2.4,4.0,.1,.2,M.trim),0,3.6,-5.05));
 for(let k=0;k<3;k++)add(at(rb(1.6,.06,.05,.02,M.alu),0,2.4+k*1.0,-4.98));
 add(at(rb(9.2,.16,5.8,.07,M.table),0,6.82,-3.4));
 add(at(rb(9.24,.05,5.84,.02,M.alu),0,6.72,-3.4));
 // kapılar
 const ntex=nightTex();
 for(const s of[-1,1]){
  add(at(rb(.7,7.2,18,.25,M.leather),s*8.25,3.6,0));
  add(at(rb(.9,.3,18,.12,M.trim),s*8.1,7.3,0));
  const led=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,17.6),new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,2.1,1.2),toneMapped:false}));led.position.set(s*7.74,7.08,0);add(led);glowMats.push(led.material);
  add(at(rb(1.2,.9,3.2,.35,M.leather),s*7.6,6.2,3.8));
  const wt=ntex.clone();wt.wrapS=THREE.RepeatWrapping;wt.needsUpdate=true;wt.userData.dir=s;winTex.push(wt);
  const win=new THREE.Mesh(new THREE.PlaneGeometry(14,4.6),new THREE.MeshBasicMaterial({map:wt,color:new THREE.Color(.75,.75,.75)}));win.position.set(s*8.55,9.8,0);win.rotation.y=-s*Math.PI/2;add(win);
  add(at(rb(.8,5,.9,.3,M.leather),s*8.2,9.9,-7.4));add(at(rb(.8,5,1.6,.3,M.leather),s*8.2,9.9,7.6));
  ceiling.push(add(at(rb(.6,.4,16,.15,M.leather),s*8.2,12.3,0)));
 }
 // arka cam
 const rw=new THREE.Mesh(new THREE.PlaneGeometry(13,3),new THREE.MeshBasicMaterial({map:ntex,color:new THREE.Color(.5,.5,.5)}));rw.position.set(0,12.0,10.2);rw.rotation.y=Math.PI;add(rw);
 add(at(rb(16,3.2,.3,.1,M.leatherDark),0,9.4,-9.6));
 // süet tavan ve yıldızlar
 const hl=new THREE.Mesh(new THREE.PlaneGeometry(16,20),M.suede);hl.rotation.x=Math.PI/2;hl.position.y=12.6;add(hl);
 const N=MOBILE?700:1400;const sg=new THREE.SphereGeometry(.014,6,4);
 const sm=new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false});stars.mesh=new THREE.InstancedMesh(sg,sm,N);
 const o=new THREE.Object3D(),col=new THREE.Color();
 for(let k=0;k<N;k++){o.position.set((Math.random()-.5)*15.4,12.58,(Math.random()-.5)*19);const s=.6+Math.random()*1.4;o.scale.setScalar(s);o.updateMatrix();stars.mesh.setMatrixAt(k,o.matrix);
  const b=2.5+Math.random()*6;stars.base.push(b);col.setRGB(b,b*.97,b*.9);stars.mesh.setColorAt(k,col)}
 add(stars.mesh);ceiling.push(rw);
 // okuma lambaları
 for(const x of[-1.6,1.6]){
  const fx=new THREE.Group();fx.position.set(x,12.55,-2.4);cab.add(fx);ceiling.push(fx);
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(.32,.36,.08,48),M.alu);fx.add(ring);
  const lens=new THREE.Mesh(new THREE.CircleGeometry(.22,48),new THREE.MeshBasicMaterial({color:new THREE.Color(6,5,3.6),toneMapped:false}));lens.rotation.x=Math.PI/2;lens.position.y=-.045;fx.add(lens);glowMats.push(lens.material);
  const sp=new THREE.SpotLight('#ffd7a3',55,0,Math.PI/5.2,.75,2);sp.position.set(x,12.4,-2.4);sp.target.position.set(x*.4,6.9,-3.3);
  sp.castShadow=true;sp.shadow.mapSize.set(MOBILE?2048:4096,MOBILE?2048:4096);sp.shadow.bias=-.00015;sp.shadow.normalBias=.015;sp.shadow.camera.near=2;sp.shadow.camera.far=14;
  scene.add(sp,sp.target);lamps.push(sp);
 }
 // ışık hüzmeleri
 const coneMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  uniforms:{uCol:{value:new THREE.Color(1.0,.78,.5)},uI:{value:.16}},
  vertexShader:'varying float vH;varying vec3 vN;varying vec3 vV;void main(){vH=(position.y+2.75)/5.5;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uCol;uniform float uI;varying float vH;varying vec3 vN;varying vec3 vV;void main(){float f=pow(abs(dot(vN,vV)),2.2);float a=uI*f*smoothstep(0.,.35,vH)*(.35+.65*vH);gl_FragColor=vec4(uCol*a,a);}'});
 for(const x of[-1.6,1.6]){const cg=new THREE.ConeGeometry(2.35,5.5,48,1,true);const c=new THREE.Mesh(cg,coneMat);
  const top=new THREE.Vector3(x,12.5,-2.4),bot=new THREE.Vector3(x*.4,7.0,-3.3);c.position.copy(top).add(bot).multiplyScalar(.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),top.clone().sub(bot).normalize());c.renderOrder=5;add(c);FX.cones.push(c)}
 // havada süzülen toz zerreleri
 {const N=MOBILE?260:520,pos=new Float32Array(N*3),ph=new Float32Array(N);for(let k=0;k<N;k++){pos[k*3]=(Math.random()-.5)*5.5;pos[k*3+1]=7.3+Math.random()*5;pos[k*3+2]=-3.0+(Math.random()-.5)*4.5;ph[k]=Math.random()*6.28}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('ph',new THREE.BufferAttribute(ph,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uPR:{value:renderer.getPixelRatio()}},
   vertexShader:'attribute float ph;uniform float uT;uniform float uPR;varying float vA;void main(){vec3 p=position;p.x+=sin(uT*.13+ph)*.35;p.y+=sin(uT*.09+ph*1.7)*.4;p.z+=cos(uT*.11+ph)*.3;vec4 mv=modelViewMatrix*vec4(p,1.);float lx=min(abs(p.x-1.6*.7),abs(p.x+1.6*.7));vA=(.35+.65*(sin(uT*.7+ph*3.)*.5+.5))*smoothstep(2.2,.4,lx);gl_PointSize=uPR*26./-mv.z;gl_Position=projectionMatrix*mv;}',
   fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d)*vA*.55;gl_FragColor=vec4(vec3(1.,.86,.62)*a,a);}'});
  FX.dust=new THREE.Points(g,m);FX.dust.renderOrder=6;add(FX.dust)}
 // geçen sokak lambası
 FX.street=new THREE.PointLight('#ffb062',0,34,1.6);FX.street.position.set(11,10,-20);scene.add(FX.street);
 // şampanya kadehi (yalnız masaüstü)
 if(!MOBILE){const glass=phys({color:'#ffffff',transmission:1,roughness:.02,thickness:.03,ior:1.5,metalness:0,envMapIntensity:1.4,specularIntensity:1});
  const prof=[[0,0],[.16,0],[.165,.012],[.03,.03],[.022,.06],[.02,.62],[.03,.66],[.075,.75],[.098,.9],[.105,1.15],[.108,1.32],[.1,1.32],[.096,1.15],[.09,.9],[.068,.76],[.026,.68],[0,.67]];
  const fl=new THREE.Mesh(new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),64),glass);fl.position.set(-3.85,6.9,-1.0);fl.castShadow=true;add(fl);
  const liq=phys({color:'#f6dd93',transmission:.92,roughness:.05,thickness:.4,ior:1.33,attenuationColor:new THREE.Color('#d9a441'),attenuationDistance:.25});
  const lp=[[0,.68],[.028,.69],[.07,.77],[.088,.9],[.094,1.08],[0,1.08]];const lq=new THREE.Mesh(new THREE.LatheGeometry(lp.map(p=>new THREE.Vector2(p[0],p[1])),48),liq);lq.position.copy(fl.position);add(lq)}
 const fill=new THREE.PointLight('#ffb878',10,18,2);fill.position.set(0,9,3);scene.add(fill);lamps.push(fill);
 scene.add(new THREE.HemisphereLight('#2a3350','#2a1a10',.25));
}

function plaqueTex(txt){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#f2dc9e');gr.addColorStop(.5,'#c79d4c');gr.addColorStop(1,'#e8cd86');g.fillStyle=gr;g.fillRect(0,0,512,128);
 g.strokeStyle='rgba(70,45,10,.55)';g.lineWidth=3;g.strokeRect(10,10,492,108);
 g.font='600 62px "Cormorant Garamond",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,245,215,.6)';g.fillText(txt,257,67);g.fillStyle='#3d2a0c';g.fillText(txt,256,65);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function buildOffBox(c){
 const g=new THREE.Group();g.position.set(BOX_X,0,(c==='w'?1:-1)*BOX_Z);
 const W=.6,L=1.78,H=.47,T=.045;
 g.add(at(rb(W,.05,L,.018,M.frameLight),0,.025,0));
 g.add(at(rb(T,H,L,.014,M.frameLight),-(W-T)/2,H/2,0));g.add(at(rb(T,H,L,.014,M.frameLight),(W-T)/2,H/2,0));
 g.add(at(rb(W,H,T,.014,M.frameLight),0,H/2,-(L-T)/2));g.add(at(rb(W,H,T,.014,M.frameLight),0,H/2,(L-T)/2));
 g.add(at(rb(W-2*T,.012,L-2*T,.004,M.lining),0,.056,0));
 for(const x of[-(W/2-T-.006),(W/2-T-.006)])g.add(at(rb(.012,H-.07,L-2*T,.004,M.lining),x,.06+(H-.07)/2,0));
 for(const x of[-.11,.11]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,L-2*T-.02,16),M.chrome);r.rotation.x=Math.PI/2;r.position.set(x,.075,0);g.add(r)}
 for(const x of[-(W-T)/2,(W-T)/2])g.add(at(rb(T+.004,.012,L+.004,.004,M.chrome),x,H+.004,0));
 for(const z of[-(L-T)/2,(L-T)/2])g.add(at(rb(W+.004,.012,T+.004,.004,M.chrome),0,H+.004,z));
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(.62,.13),phys({map:plaqueTex(c==='w'?'SEN':'ŞOFÖR BEY'),metalness:.9,roughness:.25}));pl.rotation.y=-Math.PI/2;pl.position.set(-W/2-.002,H*.55,0);g.add(pl);
 // açık kapak
 const hinge=new THREE.Group();hinge.position.set(W/2,H+.01,0);hinge.rotation.z=0;g.add(hinge);g.userData.hinge=hinge;
 hinge.add(at(rb(W,.04,L,.016,M.frameLight),-W/2,0,0));
 hinge.add(at(rb(W-.08,.008,L-.08,.003,M.lining),-W/2,-.022,0));
 const em=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.008,6),M.gold);em.position.set(-W/2,-.027,0);hinge.add(em);
 const em2=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.01,6),M.frameLight);em2.position.set(-W/2,-.029,0);hinge.add(em2);
 for(const z of[-L/2+.15,L/2-.15]){const k=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.12,16),M.chrome);k.rotation.x=Math.PI/2;k.position.set(W/2,H+.01,z);g.add(k)}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 return g;
}

// ---------------- SAHNE KURULUMU ----------------
const BOX_X=3.88,BOX_Z=1.4;
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.24;pm.dispose();
buildMaterials();buildCabin();
const BOARD_POS=new THREE.Vector3(0,6.9,-3.3);
board.position.copy(BOARD_POS);scene.add(board);
halves.L=buildHalf(-1);halves.R=buildHalf(1);board.add(halves.L,halves.R);
spine=buildSpine();board.add(spine);
for(const c of['w','b'])for(let k=0;k<15;k++)checkers[c].push(makeChecker(c));
const d1=makeDie(),d2=makeDie();d1.position.set(3.86,.15,-.21);d2.position.set(3.9,.15,.22);d2.rotation.set(0,.5,0);board.add(d1,d2);
for(const d of[d1,d2]){d.userData.sh.position.set(d.position.x,.0016,d.position.z);board.add(d.userData.sh)}
const cups=[];for(const c of['w','b']){const cp=makeCup();cp.position.set(-3.8,.4,(c==='w'?1:-1)*1.25);board.add(cp);cups.push(cp)}
const boxes=[];for(const c of['w','b']){const bx=buildOffBox(c);boxes.push(bx);board.add(bx)}
board.traverse(n=>{if(n.isMesh&&n.material&&!n.material.transparent){n.castShadow=true;n.receiveShadow=true}});
// pulların hedefleri (klasik dizilim) ve uçuş sırası
const hedef=targets(),src=new THREE.Vector3(0,.4,0),ucus=[];let sira=0;
for(const c of['w','b'])checkers[c].forEach((g,i)=>{ucus.push({g,p:hedef[c][i],d:sira++*.04});g.visible=false;g.userData.ground=FIELD_Y+.002});
// ışıklar: açılışta sıfırdan yanar
lamps.forEach(l=>l.userData.base=l.intensity);glowMats.forEach(m=>m.userData.base=m.color.clone());
const parilti=new THREE.PointLight('#fff1d6',0,3.2,2);scene.add(parilti);
// ---------------- ZAMAN ÇİZELGESİ ----------------
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>cl((t-a)/(b-a)),smooth=u=>u*u*u*(u*(u*6-15)+10),ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const P=(x,y,z)=>new THREE.Vector3(x,y,z);
let yol=null;
function yolKur(){const port=W<Hh;camera.fov=port?52:40;camera.aspect=W/Hh;camera.updateProjectionMatrix();
 const ps=port?[P(-2.8,8.0,.6),P(-1.0,7.7,.4),P(1.4,7.75,.3),P(2.6,9.4,2.6),P(2.2,13.6,5.6),P(1.0,18.6,7.2)]
              :[P(-5.2,8.15,.6),P(-2.6,7.72,.25),P(.6,7.66,.05),P(2.9,8.1,.6),P(4.8,9.9,2.4),P(4.6,11.4,5.2)];
 const ts=[P(-2.2,7.16,-3.0),P(-.8,7.12,-3.1),P(.9,7.12,-3.15),P(.6,7.05,-3.1),P(.2,7.0,-3.05),port?P(0,7,-3.1):P(0,7.0,-3.0)];
 yol={pos:new THREE.CatmullRomCurve3(ps,false,'centripetal'),tgt:new THREE.CatmullRomCurve3(ts,false,'centripetal')}}
yolKur();
const col=new THREE.Color();let sonT=0,sokakT=1.2,sokakYon=1,sokakU=2;
const AC=2.6,ACS=2.2,DUR=sure/1000;
function ciz(ms){
 const t=ms/1000,dt=Math.max(0,Math.min(.1,t-sonT));sonT=t;
 const u=smooth(cl(t/DUR));
 camera.position.copy(yol.pos.getPointAt(u));const hd=yol.tgt.getPointAt(u);camera.up.set(0,1,0);camera.lookAt(hd);
 if(o.kamera){camera.position.set(...o.kamera.p);camera.lookAt(...o.kamera.t)}   // yalnız simge ve mağaza görseli üretimi için (tools)
 renderer.toneMappingExposure=.05+.95*smooth(seg(t,0,2.6));
 lamps.forEach((l,i)=>l.intensity=l.userData.base*smooth(seg(t,.3+i*.35,2.5+i*.35)));
 const gl=smooth(seg(t,.3,2.3));glowMats.forEach(m=>m.color.copy(m.userData.base).multiplyScalar(gl));
 const gu=seg(t,.6,4.0);parilti.position.set(BOARD_POS.x-4.5+9*gu,BOARD_POS.y+1.0,BOARD_POS.z+1.7);parilti.intensity=Math.sin(Math.PI*gu)*26;
 // tahta açılır, kutu kapakları kalkar
 const e=ease(seg(t,AC,AC+ACS));halves.L.rotation.z=(-Math.PI+.002)*(1-e);spine.rotation.z=e*Math.PI;halves.L.position.y=PIVOT_Y+Math.sin(Math.PI*e)*.05;
 const k=ease(seg(t,AC,AC+1.6));boxes.forEach(b=>b.userData.hinge.rotation.z=-1.92*k);
 // pullar iner
 const t0=AC+ACS;
 for(const f of ucus){const v=seg(t,t0+f.d,t0+f.d+.7);f.g.visible=t>=t0+f.d;if(!f.g.visible)continue;f.g.position.lerpVectors(src,f.p,ease(v));f.g.position.y+=Math.sin(Math.PI*v)*.9;
  const sh=f.g.userData.sh,hg=Math.max(0,f.g.position.y-f.g.userData.ground);sh.position.y=-hg+.0015;sh.material.opacity=.6*Math.max(0,1-hg*1.6);sh.scale.setScalar(1+hg*.8)}
 // yıldızlar, akan şehir ışıkları, geçen sokak lambası, toz
 if(stars.mesh){for(let i=0;i<24;i++){const j=Math.floor(Math.random()*stars.base.length);const b=stars.base[j]*(.3+Math.random()*1.2)*gl;col.setRGB(b,b*.97,b*.9);stars.mesh.setColorAt(j,col)}stars.mesh.instanceColor.needsUpdate=true}
 for(const w of winTex)w.offset.x+=dt*.045*w.userData.dir;
 if(FX.street){sokakT-=dt;if(sokakT<=0){sokakT=4+Math.random()*4;sokakYon=Math.random()<.5?-1:1;sokakU=0}
  if(sokakU<1){sokakU+=dt/2.4;const q=Math.min(1,sokakU);FX.street.position.set(sokakYon*10.5,10.5,-18+36*q);FX.street.intensity=Math.pow(Math.sin(Math.PI*q),2)*70}else FX.street.intensity=0}
 if(FX.dust)FX.dust.material.uniforms.uT.value=t;
 if(!cikti&&ms>=sure-(o.cikisMs||700)){cikti=true;if(o.cikis)o.cikis()}
 renderer.render(scene,camera);
}
let bitti,durdu=false,raf=0,onceki=0,kare=0,toplamDt=0,cikti=false;
const son=new Promise(r=>bitti=r);
function temizle(){durdu=true;cancelAnimationFrame(raf);removeEventListener('resize',yeniden);
 scene.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material){(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{for(const kk in m){const v=m[kk];if(v&&v.isTexture)v.dispose()}m.dispose()})}});
 renderer.dispose();try{renderer.forceContextLoss()}catch(er){}cv.remove()}
function yeniden(){W=Math.max(2,host.clientWidth||innerWidth);Hh=Math.max(2,host.clientHeight||innerHeight);renderer.setSize(W,Hh);yolKur()}
addEventListener('resize',yeniden);
if(!o.elle){
 ciz(0);   // ilk kare gölgelendiricileri derler; film saati ondan sonra başlar
 let t0=-1;const gercek0=performance.now();
 const dongu=()=>{const now=performance.now();   // rAF zaman damgasına güvenilmez (bazı ortamlarda farklı saat tabanı); saat hep performance.now
  if(durdu)return;const ms=t0<0?0:onceki+Math.min(now-t0,100);t0=now;ciz(ms);
  if(ms-onceki>0&&++kare>3&&kare<=15){toplamDt+=ms-onceki;if(kare===15&&toplamDt/12>40){pr=Math.max(1,pr*.62);renderer.setPixelRatio(pr);renderer.setSize(W,Hh)}}   // yavaş telefonda çözünürlük iner
  onceki=ms;
  if(ms>=sure||now-gercek0>sure*1.8){temizle();bitti();return}
  raf=requestAnimationFrame(dongu)};
 raf=requestAnimationFrame(dongu);
}
return{son,ciz,dur(){if(!durdu){temizle();bitti()}},ic:{THREE,scene,board,renderer,camera,checkers,boxes,cups,zarlar:[d1,d2],halves,spine,posOf,BOARD_POS,stars,FX,ceiling,lamps}};   // ic: yalnız araçlar için (tahta görseli, mağaza görselleri)
}
