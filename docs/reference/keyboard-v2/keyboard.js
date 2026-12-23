// Real-time 3D keyboard. Reads window.Stage, set by page.js.
{const cv=document.getElementById('gl');let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false})}catch{cv.style.background='#e7e8ea url(../../../public/keyboard/poster.webp) center 85%/min(1200px,170vw) no-repeat'}
if(R){const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);cam.position.z=16;
{const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(20,20,20),new T.MeshBasicMaterial({color:0x8f9299,side:T.BackSide})));const L=(w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};L(10,5,0,9,2,2.6);L(3,9,-9,3,2,3);L(3,9,9,1,4,1.6);sc.environment=new T.PMREMGenerator(R).fromScene(e,.03).texture}
const sun=new T.DirectionalLight(0xffffff,1.05);sun.position.set(-4,9,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:30});sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun);
const kb=new T.Group();sc.add(kb);
const mat=(c,r=.42,m=0)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r,metalness:m,envMapIntensity:.55});
const box=(w,h,d,r)=>new T.RoundedBoxGeometry(w,h,d,5,r);
const base=new T.Mesh(box(7,.62,4.66,.24),mat('#b9bcc1',.34,.55));base.position.y=-.42;base.castShadow=base.receiveShadow=true;kb.add(base);
const well=new T.Mesh(box(6.66,.12,4.32,.05),mat('#1b1c1f',.8));well.position.y=-.13;well.receiveShadow=true;kb.add(well);
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=g.createRadialGradient(128,128,20,128,128,128);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,256,256);const m=new T.Mesh(new T.PlaneGeometry(12,9),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=-1.4;kb.add(m)}
const W='#f4f4f2',G='#303338',O='#ff4a12',M='#c4c7cc';
const rows=[[['Next.js',1.45,W],['React',1.2,W],['TypeScript',1.5,W],['Tailwind',1.25,M],['Zustand',1.1,G]],[['Node.js',1.25,W],['Express',1.2,W],['MongoDB',1.5,G],['MySQL',1.1,W],['Socket.io',1.45,M]],[['Voice agents',2,O],['Speech to text',2.1,G],['LLMs',1,W],['Webhooks',1.4,W]],[['WordPress',1.65,G],['Elementor',1.55,W],['Responsive',1.55,W],["Let's talk",1.75,O]]];
const keys={},hit=[];
const legend=(t,w,dark)=>{const s=300,c=document.createElement('canvas');c.width=w*s;c.height=s;const g=c.getContext('2d');g.fillStyle=dark?'#fff':'#17181a';g.font='600 68px "Inter Tight", Arial, sans-serif';g.textBaseline='top';let z=68;while(g.measureText(t).width>c.width-88&&z>30)g.font=`600 ${--z}px "Inter Tight", Arial, sans-serif`;g.fillText(t,46,50);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=8;return x};
const build=()=>{rows.forEach((r,j)=>{let x=-3.25;r.forEach(([n,w,c],i)=>{const g=box(w-.07,.52,.97,.1),a=g.attributes.position;for(let k=0;k<a.count;k++){const t=(a.getY(k)+.26)/.52,X=a.getX(k),Z=a.getZ(k);a.setX(k,X-Math.sign(X)*.085*t);a.setZ(k,Z*(1-.17*t)-.02*t)}
 const q=new T.Group(),m=new T.Mesh(g,mat(c,c===O?.62:.5));m.castShadow=m.receiveShadow=true;const l=new T.Mesh(new T.PlaneGeometry(w-.22,.8),new T.MeshBasicMaterial({map:legend(n,w-.22,c===G),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));l.rotation.x=-Math.PI/2;l.position.set(0,.263,-.01);q.add(m,l);
 q.position.set(x+w/2,.2,-1.56+j*1.04);x+=w;kb.add(q);m.userData.n=n;hit.push(m);keys[n]={q,m,l,y:calm?0:5+i*.5+j*.8,v:0,down:0,wait:calm?0:.15+(i+j*1.3)*.07,row:j,em:0};m.material.emissive.set(0)})})};
let cur=null,mx=0,my=0,sx=0,sy=0,down=null;const ray=new T.Raycaster(),v2=new T.Vector2(9,9);
const pose=()=>{const a=cam.aspect,mob=a<1,vw=7.98*a,p=Stage.p;
 if(Stage.at==='hero')return mob?{x:.05,y:-.25-p*.6,s:Math.min(1,vw/7.3),rx:.98,ry:-.42,rz:.1}:{x:vw*.155,y:-1.62+p*1.1,s:Math.min(1,vw/12.6),rx:.74-p*.3,ry:-.4+p*.3,rz:.1};
 if(Stage.at==='stack'){const g=Stage.group;return mob?{x:0,y:1.72,s:vw/8,rx:.95,ry:-.2+g*.13,rz:.05}:{x:-vw*.238,y:-.1,s:vw/16.4,rx:.95,ry:.34-g*.13,rz:-.07+g*.03}}
 const s=mob?vw/2.5:Math.min(2.9,vw/4.9),e=new T.Euler(.92,.3,-.08),k=new T.Vector3(2.375,.3,1.56).multiplyScalar(s).applyEuler(e),tx=mob?-.05:-vw*.235,ty=mob?.9:-.5;return{x:tx-k.x,y:ty-k.y,z:-k.z,s,rx:.92,ry:.3,rz:-.08}};
Stage.press=n=>n.forEach((k,i)=>keys[k]&&setTimeout(()=>keys[k].down=.34,i*90));
Stage.enter=()=>{if(calm){cur=null;return}cur={z:0,...pose()};cur.y-=Stage.at==='contact'?1.2:2.4;cur.rx+=.5};
const size=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,w<700?2:1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
addEventListener('resize',size);size();
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;v2.set(mx,-my)},{passive:true});
const pick=()=>{ray.setFromCamera(v2,cam);const h=ray.intersectObjects(hit,false)[0];return h&&h.object.userData.n};
addEventListener('click',e=>{if(!Stage.vis||e.target.closest('a,button,form,input,.sec,.pj,footer'))return;v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);const n=pick();if(!n)return;Stage.press([n]);if(n==="Let's talk"){if(Stage.at==='contact')document.getElementById('nm').focus();else document.getElementById('contact').scrollIntoView({behavior:calm?'auto':'smooth'})}});
const LIGHT=new T.Color('#e7e8ea'),DARK=new T.Color('#121315');
const step=dt=>{R.setClearColor(Stage.at==='stack'?DARK:LIGHT,1);const p=pose();p.z=p.z||0;if(!cur)cur={...p};const f=calm?1:1-Math.exp(-dt*5);for(const k in p)cur[k]+=(p[k]-cur[k])*f;sx+=(mx-sx)*f;sy+=(my-sy)*f;
 kb.position.set(cur.x,cur.y,cur.z);kb.scale.setScalar(cur.s);const t=calm?0:.16;kb.rotation.set(cur.rx+sy*t*.6,cur.ry+sx*t,cur.rz);
 const hov=matchMedia('(hover:hover)').matches&&pick();cv.style.cursor=hov?'pointer':'';
 for(const n in keys){const k=keys[n];if(k.wait>0){k.wait-=dt;k.q.visible=false;continue}k.q.visible=true;k.down=Math.max(0,k.down-dt);const on=Stage.at==='stack'&&k.row===Stage.group&&n!=="Let's talk";let y=on?.34:0;if(hov===n)y-=.12;if(k.down>0)y=on?.05:-.2;
  k.v+=((y-k.y)*(k.down>0?420:190)-k.v*(k.down>0?34:19))*dt;k.y+=k.v*dt;if(k.y<-.22){k.y=-.22;k.v*=-.2}if(calm){k.y=y;k.v=0}k.q.position.y=.2+k.y;
  const dim=Stage.at==='stack'&&!on?.42:1;k.em+=(dim-k.em||0)*Math.min(1,dt*7);if(!k.c)k.c=k.m.material.color.clone(),k.em=1;k.m.material.color.copy(k.c).multiplyScalar(k.em);k.m.material.envMapIntensity=(n==='Voice agents'||n==="Let's talk"?.3:.55)*k.em;k.l.material.opacity=.35+.65*k.em}};
let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.033,(t-last)/1000||.016);last=t;if(!Stage.vis||Stage.hold)return;step(dt);R.render(sc,cam)};
Stage.sim=s=>{Stage.hold=1;for(let i=0;i<s*60;i++)step(1/60);R.render(sc,cam)};
document.fonts.load('600 68px "Inter Tight"').finally(()=>{build();requestAnimationFrame(loop)});
}}
