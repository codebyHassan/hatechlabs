(()=>{
const cv=document.querySelector('[data-shape]');if(!cv||!window.THREE)return;
const T=THREE,R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));
const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,50);cam.position.z=14;
sc.add(new T.HemisphereLight(0xffffff,0x222826,.9));const l=new T.DirectionalLight(0xffffff,.8);l.position.set(3,5,6);sc.add(l);
const kind=cv.dataset.shape,geo={box:new T.BoxGeometry(1.3,1.3,1.3),ring:new T.TorusGeometry(.8,.3,20,48),ball:new T.SphereGeometry(.85,32,24),knot:new T.TorusKnotGeometry(.6,.22,80,14)}[kind];
const mats=[0x00d6a0,0x151817,0xf5f5f2].map(c=>new T.MeshStandardMaterial({color:c,roughness:.25,metalness:.2}));
const items=Array.from({length:innerWidth<800?14:28},(_,i)=>{const m=new T.Mesh(geo,mats[i%3]);m.position.set((Math.random()-.5)*16,(Math.random()-.5)*10,(Math.random()-.5)*4);m.scale.setScalar(.6+Math.random()*.6);m.v=new T.Vector3();sc.add(m);return m});
const ptr=new T.Vector3(99,99,0),d=new T.Vector3();
const aim=e=>{const r=cv.getBoundingClientRect(),h=Math.tan(Math.PI/9)*14;ptr.set(((e.clientX-r.left)/r.width*2-1)*h*cam.aspect,-((e.clientY-r.top)/r.height*2-1)*h,0)};
cv.addEventListener('pointermove',aim);cv.addEventListener('pointerdown',aim);cv.addEventListener('pointerleave',()=>ptr.set(99,99,0));
const size=()=>{R.setSize(cv.clientWidth,cv.clientHeight,false);cam.aspect=cv.clientWidth/cv.clientHeight;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
let seen=true;new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
(function loop(){
  if(!calm)requestAnimationFrame(loop);if(!seen)return;
  items.forEach((a,i)=>{
    a.v.addScaledVector(a.position,-.0015);
    d.subVectors(a.position,ptr);d.z=0;if(d.length()<3)a.v.addScaledVector(d.normalize(),.035);
    for(let j=i+1;j<items.length;j++){const b=items[j];d.subVectors(a.position,b.position);const min=(a.scale.x+b.scale.x)*.8,len=d.length();if(len<min){d.normalize().multiplyScalar((min-len)*.02);a.v.add(d);b.v.sub(d)}}
    a.v.multiplyScalar(.94);a.position.add(a.v);a.rotation.x+=.004+a.v.y*.1;a.rotation.y+=.005+a.v.x*.1;
  });
  R.render(sc,cam);
})();
})();
