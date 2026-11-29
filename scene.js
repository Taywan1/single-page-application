/* Cena 3D (three.js r128, script clássico: funciona até abrindo o arquivo direto do disco).
   Uma forma orgânica que se acalma conforme as tarefas são concluídas. */
(function(){
const cv=document.getElementById("c3d");
const VS=`uniform float t,amp,pop;varying vec3 n,v;
float h(vec3 q){return sin(q.x*2.1+t)*sin(q.y*1.9-t*.8)*sin(q.z*2.3+t*.6)*.5+sin(q.x*4.1-t*1.3+q.y*3.)*.12;}
void main(){
  vec3 q=position;float A=amp*(1.+pop*.8);
  vec3 e=vec3(.02,0.,0.);
  vec3 g=vec3(h(q+e.xyy)-h(q-e.xyy),h(q+e.yxy)-h(q-e.yxy),h(q+e.yyx)-h(q-e.yyx))/.04;
  vec3 nn=normalize(normal-g*A);
  q+=normal*h(q)*A;
  vec4 mv=modelViewMatrix*vec4(q,1.);
  n=normalize(normalMatrix*nn);v=-mv.xyz;
  gl_Position=projectionMatrix*mv;
}`;
const FS=`uniform vec3 c1,c2,c3;varying vec3 n,v;
void main(){
  vec3 N=normalize(n),V=normalize(v),L=normalize(vec3(.4,.8,.7));
  float fr=pow(1.-max(dot(N,V),0.),2.4),df=max(dot(N,L),0.),sp=pow(max(dot(reflect(-L,N),V),0.),48.);
  vec3 c=mix(c1,c2,clamp(N.y*.5+.5+N.x*.15,0.,1.));
  c=c*(.5+.7*df);
  c=mix(c,c3,fr*.75)+sp*.55;
  gl_FragColor=vec4(c,1.);
}`;
try{
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,dark=matchMedia("(prefers-color-scheme: dark)"),
  r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
  r.setPixelRatio(Math.min(devicePixelRatio,2));
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,50),g=new THREE.Group();
  cam.position.z=7;sc.add(g);
  const U={t:{value:0},amp:{value:.32},pop:{value:0},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()},c3:{value:new THREE.Color()}};
  const blob=new THREE.Mesh(new THREE.IcosahedronGeometry(1.3,16),new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS}));
  const rm=new THREE.MeshBasicMaterial({transparent:true,opacity:.6}),ring=new THREE.Mesh(new THREE.TorusGeometry(1.95,.02,12,120),rm);
  ring.rotation.x=1.15;
  const N=40,pa=new Float32Array(N*3);
  for(let i=0;i<N;i++){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),d=2.1+Math.random()*1.1;pa.set([d*Math.sin(b)*Math.cos(a),d*Math.cos(b),d*Math.sin(b)*Math.sin(a)],i*3)}
  const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(pa,3));
  const dc=document.createElement("canvas");dc.width=dc.height=32;
  const cx=dc.getContext("2d"),gr=cx.createRadialGradient(16,16,0,16,16,16);
  gr.addColorStop(0,"#fff");gr.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=gr;cx.fillRect(0,0,32,32);
  const pm=new THREE.PointsMaterial({size:.16,map:new THREE.CanvasTexture(dc),transparent:true,depthWrite:false,opacity:.9}),pts=new THREE.Points(pg,pm);
  g.add(blob,ring,pts);

  const col=()=>{
    const d=dark.matches,s=getComputedStyle(document.documentElement),v=n=>s.getPropertyValue(n).trim();
    U.c1.value.set(d?v("--pc"):v("--p"));U.c2.value.set(d?v("--p"):"#D0BCFF");U.c3.value.set(d?"#EFB8C8":"#FFD8E4");
    rm.color.set(d?"#EFB8C8":v("--p"));pm.color.copy(rm.color);
  };
  let k=0,kt=0,spin=0,pop=0,tx=0,ty=0,vis=true,last=0,T=0;
  const p0=window.__prog;if(p0&&p0.total)k=kt=p0.done/p0.total;
  const draw=()=>{U.t.value=T;U.amp.value=.32-.2*k;U.pop.value=pop;g.scale.setScalar(1+.1*pop);r.render(sc,cam)};
  const loop=ts=>{
    const dt=Math.min((ts-(last||ts))/1000,.05);last=ts;
    T+=dt*(.8-.4*k);k+=(kt-k)*Math.min(1,dt*3);spin*=Math.pow(.03,dt);pop*=Math.pow(.02,dt);
    g.rotation.y+=(tx*.9-g.rotation.y)*dt*3;g.rotation.x+=(ty*.7-g.rotation.x)*dt*3;
    blob.rotation.y+=dt*.2;ring.rotation.z+=dt*(.4+spin);pts.rotation.y+=dt*(.12+spin*.3);
    draw();
  };
  const go=()=>{last=0;r.setAnimationLoop(!reduce&&vis&&!document.hidden?loop:null)};
  const rs=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.position.z=Math.max(7,2.7/(Math.tan(20*Math.PI/180)*cam.aspect));cam.updateProjectionMatrix();draw()};
  col();new ResizeObserver(rs).observe(cv);
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;go()}).observe(cv);
  document.addEventListener("visibilitychange",go);
  dark.addEventListener("change",()=>{col();draw()});
  addEventListener("progress",e=>{const{done,total}=e.detail;kt=total?done/total:0;if(reduce){k=kt;draw()}});
  addEventListener("celebrate",()=>{spin=14;pop=1;if(reduce)draw()});
  const hero=cv.parentElement;
  hero.addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect();tx=(e.clientX-b.left)/b.width-.5;ty=(e.clientY-b.top)/b.height-.5});
  hero.addEventListener("pointerleave",()=>{tx=ty=0});
  hero.addEventListener("pointerdown",()=>{spin=8;pop=.6});
  go();
}catch(e){cv.hidden=true}
})();
