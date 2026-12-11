/* Procedural PBR product render. No images or downloaded models.
 * One WebGL canvas and one renderer for all 30 products; vector fallback remains
 * visible if WebGL or the existing Three.js CDN is unavailable. */
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const root=document.querySelector('#english-dealer');
const grid=root?.querySelector('.ed-window');
const machine=root?.querySelector('.ed-machine');
const glass=root?.querySelector('.ed-glass');
const tray=root?.querySelector('.ed-tray');
if(grid) {
 let renderer,environment,observer,frame=0,key,flight=null;
 const scene=new THREE.Scene();
 const products=[];
 const styles=['star','redstar','blob','silver','oval','foil','star','silver','redcan','plain','plain','foil','star','redcan','blob','plain','silver','oval','foil','redstar','blob','silver','plain','redstar','oval','foil','star','redcan','blob','plain'];
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,30);
 camera.position.set(.13,.21,9);camera.lookAt(0,0,0);
 const matte=(color,metalness=0,roughness=.55,map=null)=>new THREE.MeshStandardMaterial({color,metalness,roughness,map});
 function mesh(geometry,material,x=0,y=0,z=0){
  const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);return m;
 }
 function roundedBox(w,h,d,r=.035){
  const shape=new THREE.Shape(),x=-w/2,y=-h/2;
  shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);
  shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:r,bevelThickness:r,curveSegments:5});
  geo.translate(0,0,-d/2+r);return geo;
 }
 function logoTexture(style){
  const c=document.createElement('canvas');c.width=256;c.height=384;const p=c.getContext('2d');
  p.clearRect(0,0,256,384);p.strokeStyle=style==='redstar'?'#ead9c9':'#29231f';p.fillStyle='#27211f';p.lineWidth=13;
  if(style==='star'||style==='redstar'){
    p.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/4;p.moveTo(128+Math.cos(a)*94,192+Math.sin(a)*94);p.lineTo(128-Math.cos(a)*94,192-Math.sin(a)*94)}p.stroke();
  } else if(style==='oval'){
    p.strokeStyle='#a32b22';p.lineWidth=15;p.beginPath();p.ellipse(128,192,99,44,-.67,0,Math.PI*2);p.stroke();
  } else if(style==='blob'){
    p.beginPath();p.moveTo(208,3);p.bezierCurveTo(275,5,275,127,201,131);p.bezierCurveTo(115,134,97,26,208,3);p.fill();
    p.beginPath();p.moveTo(0,150);p.bezierCurveTo(84,98,125,179,93,242);p.bezierCurveTo(62,280,0,247,0,328);p.closePath();p.fill();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 }
 // Deterministic micro-surface, generated in memory, shared by all paper objects.
 function microSurface(){
  const n=128,data=new Uint8Array(n*n*4);let seed=1234567;
  for(let i=0;i<n*n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=162+(seed>>>26);data.set([v,v,v,255],i*4)}
  const t=new THREE.DataTexture(data,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,3);t.needsUpdate=true;return t;
 }
 const grain=microSurface();
 function makeCarton(style){
  const g=new THREE.Group(),red=style==='redstar';
  const paper=matte(red?0x982218:0xbba18b,0,.72);
  paper.roughnessMap=grain;paper.bumpMap=grain;paper.bumpScale=.003;
  const edge=matte(red?0x6f1711:0x9b8270,0,.76);
  const fold=matte(red?0xbd3826:0xd9bfaa,0,.69);
  g.add(mesh(roundedBox(.91,1.42,.51,.025),paper,0,-.17));
  // True gable: front and rear panels slope inward along depth.
  const vertices=[-.455,.54,-.255,.455,.54,-.255,.455,.54,.255,-.455,.54,.255,-.455,.77,-.035,.455,.77,-.035,.455,.77,.035,-.455,.77,.035];
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex([0,4,5,0,5,1,3,2,6,3,6,7,0,3,7,0,7,4,1,5,6,1,6,2,4,7,6,4,6,5]);
  const faceted=geometry.toNonIndexed();faceted.computeVertexNormals();
  const roof=fold.clone();roof.side=THREE.DoubleSide;g.add(mesh(faceted,roof));
  g.add(mesh(roundedBox(.91,.17,.085,.012),paper,0,.855));
  g.add(mesh(roundedBox(.86,.018,.012,.003),fold,0,.79,.05));
  g.add(mesh(roundedBox(.022,1.35,.012,.004),edge,.44,-.17,.263));
  if(style!=='plain'){
   const decal=new THREE.MeshBasicMaterial({map:logoTexture(style),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,opacity:.91});
   g.add(mesh(new THREE.PlaneGeometry(.86,1.30),decal,0,-.17,.284));
  }
  g.scale.x=1.09;g.rotation.y=-.15;g.rotation.x=.025;
  return g;
 }
 function makeCan(style){
  const red=style==='redcan',g=new THREE.Group();
  const m=new THREE.MeshPhysicalMaterial({color:red?0xd02c20:0xe1dcd7,metalness:red?.76:.87,roughness:red?.27:.34,clearcoat:.3,clearcoatRoughness:.26,envMapIntensity:1.35});
  const points=[[0,-.9],[.35,-.9],[.45,-.86],[.48,-.77],[.48,.65],[.46,.75],[.40,.82],[.38,.88],[0,.88]].map(([x,y])=>new THREE.Vector2(x,y));
  g.add(mesh(new THREE.LatheGeometry(points,48),m));
  const rim=matte(red?0x9f4d40:0xd0c3ba,.94,.24);
  for(const y of [-.85,.86]){
   const ring=mesh(new THREE.TorusGeometry(.385,.025,8,48),rim,0,y);ring.rotation.x=Math.PI/2;g.add(ring);
  }
  return g;
 }
 // Heat-sealed pillow pouch. A rounded rectangular cross-section replaces
 // the old twisted elliptical surface. Local folds fade out into a smooth face.
 function makeFoil(){
  const g=new THREE.Group(),p=[],indices=[],cols=64,rows=48;
  const smooth=(a,b,x)=>{const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  const gaussian=(x,s)=>Math.exp(-x*x/(s*s));
  for(let j=0;j<=rows;j++){
   const v=j/rows,y=-.89+1.78*v;
   const fill=smooth(0,.19,v)*smooth(0,.17,1-v);
   const upper=gaussian(v-.85,.12),lower=gaussian(v-.14,.09);
   for(let k=0;k<=cols;k++){
    const a=2*Math.PI*k/cols,ca=Math.cos(a),sa=Math.sin(a);
    const u=Math.sign(ca)*Math.pow(Math.abs(ca),.53),f=Math.sign(sa)*Math.pow(Math.abs(sa),.53);
    const side=smooth(.48,.98,Math.abs(u));
    const width=.53-.055*fill+.013*Math.sin(v*Math.PI*2);
    // Opposed diagonal shoulder folds, localized edge creases, no global twist.
    const crease=upper*(.043*gaussian(Math.abs(u)-(.17+.62*(v-.72)/.28),.11)-.034*gaussian(Math.abs(u)-(.36+.51*(v-.72)/.28),.10));
    const lowerFold=lower*(.018*gaussian(Math.abs(u)-.65,.16)-.012*gaussian(Math.abs(u)-.82,.12));
    const edgeFold=side*fill*(.014*Math.sin(v*18+u*2)+.007*Math.sin(v*33-u*5));
    const z=f*(.025+fill*(.215+.027*(1-u*u))+crease+lowerFold+edgeFold);
    p.push(u*width,y,z);
   }
  }
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const a=j*(cols+1)+k,b=a+cols+1;indices.push(a,a+1,b,b,a+1,b+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();
  // Weld the duplicated angular seam normals without changing the silhouette.
  const normals=geo.attributes.normal;
  for(let j=0;j<=rows;j++){const a=j*(cols+1),b=a+cols;const n=new THREE.Vector3().fromBufferAttribute(normals,a).add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z)}
  const material=new THREE.MeshPhysicalMaterial({color:0xc9c2bd,metalness:.79,roughness:.43,clearcoat:.19,clearcoatRoughness:.35,envMapIntensity:1.13,side:THREE.DoubleSide});
  g.add(mesh(geo,material));
  const seam=new THREE.MeshPhysicalMaterial({color:0xc6beb6,metalness:.76,roughness:.47,clearcoat:.1});
  for(const y of [-.872,.872]){
   g.add(mesh(roundedBox(1.055,.084,.085,.012),seam,0,y));
   for(let k=0;k<3;k++)g.add(mesh(roundedBox(1.015,.009,.009,.002),seam,0,y-.024+k*.023,.046));
  }
  g.rotation.y=-.045;g.rotation.x=.012;
  return g;
 }
 // Four-turn chrome wire, running from the shelf front into its depth.
 function makeSpiral(){
  const points=[];for(let i=0;i<=120;i++){const t=i/120,a=Math.PI*2*3.25*t;points.push(new THREE.Vector3(.40*Math.cos(a), .37*Math.sin(a),.40-.78*t))}
  const g=new THREE.Group();g.position.y=-.77;
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),120,.042,10,false),matte(0x93837a,.83,.33)));
  return g;
 }
 const spirals=styles.map(makeSpiral);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=64;shadowCanvas.height=64;
 const sc=shadowCanvas.getContext('2d'),sg=sc.createRadialGradient(32,32,1,32,32,31);sg.addColorStop(0,'rgba(0,0,0,.65)');sg.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=sg;sc.fillRect(0,0,64,64);
 const shadowMap=new THREE.CanvasTexture(shadowCanvas);
 const shadow=mesh(new THREE.PlaneGeometry(1.48,.24),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),0,-.89,-.55);
 // The moving product is the same mesh that occupies its shelf. The
 // front glass and pickup opening are separate scissor masks; the metal
 // between them physically occludes the product during transit.
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t);
 function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
 function cancelFlight(){
  if(flight){const old=flight;flight=null;old.resolve?.(false);}
  spirals.forEach(s=>s.rotation.z=0);schedule();
 }
 // The physics world uses screen-aligned x/y and a real depth axis z.
 // Units are proportional to product height; one unit never changes size
 // during dispensing. Shelves remain behind the front drop shaft.
 function createPhysics(f,box,trayBox,glassBox){
  const unit=box.h/2.06, x=(box.x+box.w/2)/unit, y=-(box.y+box.h/2)/unit;
  const left=trayBox.x/unit,right=(trayBox.x+trayBox.w)/unit;
  const floor=-(trayBox.y+trayBox.h*.86)/unit;
  const world=new CANNON.World({gravity:new CANNON.Vec3(0,-29,0)});
  world.allowSleep=true;world.solver.iterations=18;
  const productMat=new CANNON.Material('product'),surfaceMat=new CANNON.Material('chute');
  world.addContactMaterial(new CANNON.ContactMaterial(productMat,surfaceMat,{friction:f.isFoil?.48:.31,restitution:f.isCan?.22:f.isFoil?.055:.12,contactEquationStiffness:1e7,contactEquationRelaxation:3}));
  const fixed=(shape,pos,angle=0)=>{
   const body=new CANNON.Body({mass:0,material:surfaceMat,shape,position:new CANNON.Vec3(...pos)});
   body.quaternion.setFromAxisAngle(new CANNON.Vec3(0,0,1),angle);world.addBody(body);return body;
  };
  // A floor and two walls define a genuine receiving bay. A sloped guide
  // catches products whose column is outside the opening, only below glass.
  fixed(new CANNON.Box(new CANNON.Vec3((right-left)/2,.12,2)),[(left+right)/2,floor-.12,0]);
  fixed(new CANNON.Box(new CANNON.Vec3(.1,1.3,2)),[left-.1,floor+1.15,0]);
  fixed(new CANNON.Box(new CANNON.Vec3(.1,1.3,2)),[right+.1,floor+1.15,0]);
  fixed(new CANNON.Box(new CANNON.Vec3((right-left)/2,1.3,.1)),[(left+right)/2,floor+1.15,-1.7]);
  fixed(new CANNON.Box(new CANNON.Vec3((right-left)/2,1.3,.1)),[(left+right)/2,floor+1.15,1.7]);
  const guideY=-(glassBox.y+glassBox.h)/unit;
  // Guide ramps are only required for the outermost columns (and mobile).
  // Their top is behind the opaque strip; the opening masks the impact.
  if(x<left+1.05||x>right-1.05){
   const target=x<left+1.05?left+1.22:right-1.22;
   const startX=x<target?x-1:x+1;
   const endX=target, startY=Math.max(guideY+.25,floor+Math.abs(endX-startX)*.55+1.15);
   const endY=floor+1.05, dx=endX-startX,dy=endY-startY;
   fixed(new CANNON.Box(new CANNON.Vec3(Math.hypot(dx,dy)/2,.11,1.8)),[(startX+endX)/2,(startY+endY)/2,0],Math.atan2(dy,dx));
  }
  const body=new CANNON.Body({mass:f.isCan?.34:f.isFoil?.065:.22,material:productMat,
    position:new CANNON.Vec3(x,y-.10,.35),linearDamping:f.isFoil?.28:.12,angularDamping:.28,
    allowSleep:true,sleepSpeedLimit:.18,sleepTimeLimit:.24});
  // Box proxy also bounds the rounded cylinder conservatively.
  body.addShape(new CANNON.Box(new CANNON.Vec3(f.isFoil?.52:.48,.90,f.isCan?.46:.28)));
  body.quaternion.setFromEuler(.24,0,-.045);
  body.velocity.set(0,-.2,.35);
  body.angularVelocity.set(.65,0,f.isCan?-1.35:-1.05);
  world.addBody(body);
  return {world,body,unit,left,right,floor,guideY,x,y,accumulator:0,last:null,steps:0};
 }
 function beginFlight(i){
  if(!renderer||!grid.classList.contains('ed-webgl-ready')||!products[i])return null;
  cancelFlight();
  return new Promise(resolve=>{
   const style=styles[i];
   flight={i,resolve,start:performance.now(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    push:440,isCan:style==='silver'||style==='redcan',isFoil:style==='foil',physics:null,settled:false};
   schedule();
  });
 }
 function draw(now=performance.now()){
  frame=0;if(!renderer)return;
  const slots=[...grid.querySelectorAll('.ed-slot')],rect=machine.getBoundingClientRect();
  if(rect.width<2||rect.height<2||root.classList.contains('ed-playing'))return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
  const size=renderer.getSize(new THREE.Vector2());
  if(Math.abs(size.x-rect.width)>.5||Math.abs(size.y-rect.height)>.5)renderer.setSize(rect.width,rect.height,false);
  renderer.setScissorTest(false);renderer.setClearColor(0,0);renderer.clear();renderer.setScissorTest(true);
  const local=r=>({x:r.left-rect.left,y:r.top-rect.top,w:r.width,h:r.height});
  const mask=r=>local(r.getBoundingClientRect());
  function drawAt(obj,box,clip){
   const x=Math.round(box.x),y=Math.round(rect.height-box.y-box.h),w=Math.max(1,Math.round(box.w)),h=Math.max(1,Math.round(box.h));
   const cx=Math.max(x,Math.ceil(clip.x)),cy=Math.max(y,Math.ceil(rect.height-clip.y-clip.h));
   const cr=Math.min(x+w,Math.floor(clip.x+clip.w)),ct=Math.min(y+h,Math.floor(rect.height-clip.y));
   if(cr<=cx||ct<=cy)return;
   camera.left=-w/h*1.03;camera.right=w/h*1.03;camera.top=1.03;camera.bottom=-1.03;camera.updateProjectionMatrix();
   renderer.setViewport(x,y,w,h);renderer.setScissor(cx,cy,cr-cx,ct-cy);
   renderer.clearDepth();renderer.render(scene,camera);
  }
  const glassMask=mask(glass),trayMask=mask(tray);
  const elapsed=flight?(flight.reduced?Infinity:Math.max(0,now-flight.start)):0;
  const active=flight&&!flight.settled;
  for(let i=0;i<slots.length;i++){
   if(!products[i])continue;
   const box=local(slots[i].getBoundingClientRect());if(box.w<1||box.h<1)continue;
   const occupied=!slots[i].classList.contains('is-empty')&&flight?.i!==i;
   key.intensity=2.3-Math.floor(i/10)*.34;
   spirals[i].rotation.z=active&&flight.i===i?Math.PI*2*ease(clamp(elapsed/flight.push)):0;
   scene.add(spirals[i],shadow);
   if(occupied)scene.add(products[i]);
   drawAt(null,box,glassMask);
   scene.remove(spirals[i],shadow,products[i]);
  }
  if(flight){
   const f=flight,box=local(slots[f.i].getBoundingClientRect()),p=products[f.i];
   const originalRot=p.rotation.clone(),originalPos=p.position.clone(),originalScale=p.scale.clone();
   const unit=box.h/2.06;
   let cx=box.x+box.w/2,cy=box.y+box.h/2;
   let rot=new THREE.Quaternion().setFromEuler(originalRot);
   if(elapsed<f.push){
    const u=ease(clamp(elapsed/f.push));cy+=box.h*.045*u;
    rot.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.24*u,0,-.045*u)));
   }else{
    if(!f.physics)f.physics=createPhysics(f,box,trayMask,glassMask);
    const ph=f.physics;
    if(!f.settled){
     const dt=f.reduced?5.0:Math.min(.10,Math.max(0,(now-(ph.last??now-16.7))/1000));
     ph.last=now;ph.accumulator+=dt;
     const step=1/120;
     while(ph.accumulator>=step&&ph.steps<600){
      ph.world.step(step);ph.accumulator-=step;ph.steps++;
      // The guide confines depth; no sideways attraction to the tray.
      if(ph.body.position.z>1.3)ph.body.velocity.z=Math.min(0,ph.body.velocity.z);
     }
     const pos=ph.body.position;
     const inside=pos.x>ph.left+.25&&pos.x<ph.right-.25&&pos.y<ph.floor+1.6;
     if(inside&&(ph.body.sleepState===CANNON.Body.SLEEPING||(ph.steps>240&&ph.body.velocity.length()<.24)||ph.steps>=600)){
      f.settled=true;f.resolve?.(true);f.resolve=null;
     }else if(ph.steps>=600||pos.y<ph.floor-3){
      // A missed guide is a failed physical run, not a teleport.
      const resolve=f.resolve;flight=null;resolve?.(false);
     }
    }
    const pos=ph.body.position,q=ph.body.quaternion;
    cx=pos.x*ph.unit;cy=-pos.y*ph.unit;
    rot=new THREE.Quaternion(q.x,q.y,q.z,q.w).multiply(new THREE.Quaternion().setFromEuler(originalRot));
   }
   if(flight){
    const viewH=box.h*1.65,viewW=Math.max(box.w*1.7,viewH);
    p.quaternion.copy(rot);p.scale.copy(originalScale).multiplyScalar(box.h/viewH);
    key.intensity=2.2;
    scene.add(p);
    const moving={x:cx-viewW/2,y:cy-viewH/2,w:viewW,h:viewH};
    // Vertical fall along the original column. Metal below the glass
    // conceals the transition to the chute. Constant projected size.
    drawAt(p,moving,glassMask);
    const lip={x:trayMask.x+trayMask.w*.015,y:trayMask.y+trayMask.h*.035,w:trayMask.w*.97,h:trayMask.h*.83};
    drawAt(p,moving,lip);
    scene.remove(p);p.rotation.copy(originalRot);p.position.copy(originalPos);p.scale.copy(originalScale);
   }
  }
  renderer.setScissorTest(false);grid.classList.add('ed-webgl-ready');
  if(flight&&!flight.settled)schedule();
 }
 try {
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
  renderer.domElement.className='ed-product-render';renderer.domElement.setAttribute('aria-hidden','true');
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
  renderer.autoClear=false;
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
  environment=pmrem.fromScene(room,.05);scene.environment=environment.texture;room.dispose();pmrem.dispose();
  key=new THREE.DirectionalLight(0xffdfc1,2.3);key.position.set(-3,5,3);scene.add(key);
  const fill=new THREE.DirectionalLight(0xffeee1,.48);fill.position.set(3,1,2);scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffe6d0,.15));
  for(const style of styles){const p=style==='silver'||style==='redcan'?makeCan(style):style==='foil'?makeFoil():makeCarton(style);products.push(p)}
  machine.append(renderer.domElement);
  root.edDispense=beginFlight;root.edCancelDispense=cancelFlight;
  observer=new ResizeObserver(schedule);observer.observe(grid);observer.observe(machine);
  const changes=new MutationObserver(records=>{if(records.some(r=>r.target!==grid||!grid.classList.contains('ed-webgl-ready')))schedule();});changes.observe(grid,{subtree:true,attributes:true,attributeFilter:['class']});
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelFlight();grid.classList.remove('ed-webgl-ready');renderer.domElement.style.display='none';root.edDispense=null});
  window.addEventListener('vedrushaa:scene-change',schedule);schedule();
 }catch(error){root.edDispense=null;root.edCancelDispense=null;grid.classList.remove('ed-webgl-ready');renderer?.domElement.remove();renderer?.dispose();observer?.disconnect();}
}
