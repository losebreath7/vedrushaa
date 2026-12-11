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
    p.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/4;p.moveTo(128+Math.cos(a)*108,192+Math.sin(a)*108);p.lineTo(128-Math.cos(a)*108,192-Math.sin(a)*108)}p.stroke();
  } else if(style==='oval'){
    p.strokeStyle='#a32b22';p.lineWidth=15;p.beginPath();p.ellipse(128,192,112,44,-.67,0,Math.PI*2);p.stroke();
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
 // Broad softboxes are reflected by metallic objects rather than painted
 // into their surfaces. This environment is generated entirely in code.
 function studioEnvironment(renderer){
  const room=new RoomEnvironment();
  const panel=(w,h,color,intensity,x,y,z,ry=0)=>{
   const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,toneMapped:false,side:THREE.DoubleSide}));
   p.material.color.multiplyScalar(intensity);p.position.set(x,y,z);p.rotation.y=ry;room.add(p);
  };
  panel(2.2,9,0xffeee0,3.8,-3,1,3,.48);
  panel(.9,8,0xffe6d3,2.1,3,0,3,-.48);
  panel(6,.65,0xffc7a1,3.0,0,4,2);
  const pmrem=new THREE.PMREMGenerator(renderer),target=pmrem.fromScene(room,.09);
  room.dispose();pmrem.dispose();return target;
 }
 function makeCarton(style){
  const g=new THREE.Group(),red=style==='redstar';
  const paper=new THREE.MeshPhysicalMaterial({color:red?0xa82319:0xc2aa99,metalness:0,roughness:.52,clearcoat:.13,clearcoatRoughness:.65,envMapIntensity:.62});
  paper.roughnessMap=grain;paper.bumpMap=grain;paper.bumpScale=.0008;
  const edge=matte(red?0x6f1711:0x9b8270,0,.76);
  const fold=new THREE.MeshPhysicalMaterial({color:red?0xa82b20:0xcdb5a5,roughness:.53,clearcoat:.09,envMapIntensity:.65});
  g.add(mesh(roundedBox(.91,1.42,.51,.044),paper,0,-.17));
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
   const decal=new THREE.MeshStandardMaterial({map:logoTexture(style),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,opacity:1,roughness:.72,metalness:0});
   g.add(mesh(new THREE.PlaneGeometry(.86,1.30),decal,0,-.17,.284));
  }
  g.scale.x=1.09;g.rotation.y=-.19;g.rotation.x=.012;
  return g;
 }
 function makeCan(style){
  const red=style==='redcan',g=new THREE.Group();
  const m=new THREE.MeshPhysicalMaterial({color:red?0xbb2015:0xbcb5b0,metalness:red?.86:.96,roughness:red?.29:.31,clearcoat:.24,clearcoatRoughness:.31,envMapIntensity:1.12});
  const points=[[0,-.9],[.35,-.9],[.45,-.86],[.49,-.77],[.49,.65],[.47,.75],[.42,.82],[.39,.88],[0,.88]].map(([x,y])=>new THREE.Vector2(x,y));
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
    const width=.55-.047*fill+.009*Math.sin(v*Math.PI*2);
    // Opposed diagonal shoulder folds, localized edge creases, no global twist.
    const crease=upper*(.043*gaussian(Math.abs(u)-(.17+.62*(v-.72)/.28),.11)-.034*gaussian(Math.abs(u)-(.36+.51*(v-.72)/.28),.10));
    const lowerFold=lower*(.018*gaussian(Math.abs(u)-.65,.16)-.012*gaussian(Math.abs(u)-.82,.12));
    const edgeFold=side*fill*(.012*Math.sin(v*18+u*2)+.005*Math.sin(v*33-u*5));
    const z=f*(.025+fill*(.195+.055*(1-u*u))+crease+lowerFold+edgeFold);
    p.push(u*width,y,z);
   }
  }
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const a=j*(cols+1)+k,b=a+cols+1;indices.push(a,a+1,b,b,a+1,b+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();
  // Weld the duplicated angular seam normals without changing the silhouette.
  const normals=geo.attributes.normal;
  for(let j=0;j<=rows;j++){const a=j*(cols+1),b=a+cols;const n=new THREE.Vector3().fromBufferAttribute(normals,a).add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z)}
  const material=new THREE.MeshPhysicalMaterial({color:0xb7b0aa,metalness:.88,roughness:.36,clearcoat:.12,clearcoatRoughness:.39,envMapIntensity:.99,side:THREE.DoubleSide});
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
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),120,.048,12,false),matte(0x8e8075,.91,.35)));
  return g;
 }
 const spirals=styles.map(makeSpiral);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=64;shadowCanvas.height=64;
 const sc=shadowCanvas.getContext('2d'),sg=sc.createRadialGradient(32,32,1,32,32,31);sg.addColorStop(0,'rgba(0,0,0,.65)');sg.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=sg;sc.fillRect(0,0,64,64);
 const shadowMap=new THREE.CanvasTexture(shadowCanvas);
 const landingShadow=mesh(new THREE.PlaneGeometry(1.95,.32),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.85,depthWrite:false}),0,-.55,-.7);
 const bounceLight=new THREE.DirectionalLight(0xff3524,0);bounceLight.position.set(0,-2,3);scene.add(bounceLight);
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
  spirals.forEach(s=>s.rotation.z=0);delete root.dataset.edDispensePhase;schedule();
 }
 // Separate the front drop shaft from the concealed receiving mechanism.
 // A fixed-step simulation is sampled before playback so frame rate cannot
 // stretch the dispensing time or leave a rigid body stuck on a guide.
 const STEP=1/120;
 const snapshot=body=>({x:body.position.x,y:body.position.y,z:body.position.z,q:[body.quaternion.x,body.quaternion.y,body.quaternion.z,body.quaternion.w]});
 function samplePath(path,t){
  const k=clamp(t/STEP,0,path.length-1),i=Math.floor(k),a=path[i],b=path[Math.min(i+1,path.length-1)],f=k-i;
  const q=new THREE.Quaternion(...a.q).slerp(new THREE.Quaternion(...b.q),f);
  return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f),q};
 }
 function createPhysics(f,box,trayBox,glassBox){
  const unit=box.h/2.06, x=(box.x+box.w/2)/unit,y=-(box.y+box.h/2)/unit;
  const left=trayBox.x/unit,right=(trayBox.x+trayBox.w)/unit;
  const top=-trayBox.y/unit,floor=-(trayBox.y+trayBox.h*.86)/unit;
  const endY=-(glassBox.y+glassBox.h)/unit-1.10;
  const mass=f.isCan?.34:f.isFoil?.065:.22;
  const hw=f.isFoil?.54:.49,hh=.93,hd=f.isCan?.46:.28;
  // Shaft: the product is in front of the shelf lips, not in their collision plane.
  const shaft=new CANNON.World({gravity:new CANNON.Vec3(0,-39,0)});
  const falling=new CANNON.Body({mass,shape:new CANNON.Box(new CANNON.Vec3(hw,hh,hd)),position:new CANNON.Vec3(x,y-.07,1.15),linearDamping:.03,angularDamping:.12});
  falling.quaternion.setFromEuler(.14,0,-.055);falling.velocity.set(0,-.15,0);falling.angularVelocity.set(.38,0,-1.7);
  shaft.addBody(falling);
  const drop=[snapshot(falling)];
  for(let n=0;n<180&&falling.position.y>endY;n++){shaft.step(STEP);drop.push(snapshot(falling));}
  const dropTime=(drop.length-1)*STEP;
  // In the opaque lower cabinet a concealed guide carries the item to the
  // receiving opening. It is not rendered through solid metal.
  const destX=x;
  const transfer=.12;
  // Receiving bay: a separate contact solver without the old intersecting
  // ramp/wall geometry. Enter on the side so the opening fits the item
  // without changing its projected size.
  const world=new CANNON.World({gravity:new CANNON.Vec3(0,-29,0)});
  world.allowSleep=true;world.solver.iterations=16;
  const pm=new CANNON.Material('pack'),sm=new CANNON.Material('bay');
  world.addContactMaterial(new CANNON.ContactMaterial(pm,sm,{friction:f.isFoil?.55:.39,restitution:f.isCan?.19:f.isFoil?.035:.09,contactEquationStiffness:1e7,contactEquationRelaxation:3}));
  function fixed(half,pos){world.addBody(new CANNON.Body({mass:0,material:sm,shape:new CANNON.Box(new CANNON.Vec3(...half)),position:new CANNON.Vec3(...pos)}));}
  fixed([(right-left)/2+.55,.12,1.7],[(left+right)/2,floor-.12,0]);
  fixed([.1,1.4,1.7],[left-.65,floor+1.25,0]);
  fixed([.1,1.4,1.7],[right+.65,floor+1.25,0]);
  fixed([(right-left)/2,1.4,.1],[(left+right)/2,floor+1.25,-1.6]);
  fixed([(right-left)/2,1.4,.1],[(left+right)/2,floor+1.25,1.6]);
  const body=new CANNON.Body({mass,material:pm,shape:new CANNON.Box(new CANNON.Vec3(hw,hh,hd)),position:new CANNON.Vec3(destX,Math.max(top+.65,floor+1.10),.12),linearDamping:.38,angularDamping:.55,allowSleep:true,sleepSpeedLimit:.22,sleepTimeLimit:.18});
  body.quaternion.setFromEuler(.08,0,-Math.PI/2+.11);
  body.velocity.set(0,-2.4,0);body.angularVelocity.set(0,0,-.55);
  world.addBody(body);
  const land=[snapshot(body)];
  let contact=false;
  body.addEventListener('collide',()=>{contact=true});
  for(let n=0;n<144;n++){
   world.step(STEP);land.push(snapshot(body));
   if(contact&&n>30&&(body.sleepState===CANNON.Body.SLEEPING||(body.velocity.length()<.14&&body.angularVelocity.length()<.18)))break;
  }
  const last=land[land.length-1];
  if(!contact||last.y<floor-.1||last.y>floor+1.12)throw Error('Pickup collision did not settle in bay');
  return {unit,drop,dropTime,transfer,land,landTime:(land.length-1)*STEP,contact};
 }
 function beginFlight(i){
  if(!renderer||!grid.classList.contains('ed-webgl-ready')||!products[i])return null;
  cancelFlight();
  return new Promise(resolve=>{
   const style=styles[i];
   flight={i,resolve,start:performance.now(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    push:560,isCan:style==='silver'||style==='redcan',isFoil:style==='foil',physics:null,settled:false};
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
   key.intensity=2.15-Math.floor(i/10)*.28;
   spirals[i].rotation.z=active&&flight.i===i?Math.PI*2*clamp(elapsed/(flight.push*1.15)):0;
   scene.add(spirals[i],shadow);
   if(occupied)scene.add(products[i]);
   drawAt(null,box,glassMask);
   scene.remove(spirals[i],shadow,products[i]);
  }
  if(flight){
   const f=flight,box=local(slots[f.i].getBoundingClientRect()),p=products[f.i];
   const originalRot=p.rotation.clone(),originalPos=p.position.clone(),originalScale=p.scale.clone();
   try{
    if(!f.physics)f.physics=createPhysics(f,box,trayMask,glassMask);
    const ph=f.physics,release=f.push/1000,arrival=release+ph.dropTime+ph.transfer,total=arrival+ph.landTime;
    const t=f.settled||f.reduced?total:Math.min(elapsed/1150,total);
    let cx=box.x+box.w/2,cy=box.y+box.h/2,clip=glassMask,visible=true;
    const originalQ=new THREE.Quaternion().setFromEuler(originalRot);
    let rot=originalQ.clone(),stage='release';
    if(t<release){
     const u=ease(clamp(t/release));cy+=box.h*.034*u;
     rot.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.14*u,0,-.055*u)));
    }else if(t<release+ph.dropTime){
     const s=samplePath(ph.drop,t-release);cx=s.x*ph.unit;cy=-s.y*ph.unit;rot=s.q.multiply(originalQ);stage='shaft';
    }else if(t<arrival){
     visible=false;stage='concealed';
    }else{
     const s=samplePath(ph.land,t-arrival);cx=s.x*ph.unit;cy=-s.y*ph.unit;rot=s.q.multiply(originalQ);
     clip={x:trayMask.x+trayMask.w*.025,y:trayMask.y+trayMask.h*.065,w:trayMask.w*.95,h:trayMask.h*.76};
     stage=t>=total?'landed':'landing';
    }
    root.dataset.edDispensePhase=stage;
    if(visible){
     const viewH=box.h*1.72,viewW=Math.max(box.w*1.8,viewH);
     p.quaternion.copy(rot);p.scale.copy(originalScale).multiplyScalar(box.h/viewH);
     key.intensity=stage==='shaft'?1.65:stage==='landing'||stage==='landed'?1.15:2.2;
     const inBay=stage==='landing'||stage==='landed';
     bounceLight.intensity=inBay?.7:0;
     if(inBay){landingShadow.scale.setScalar(box.h/viewH);landingShadow.position.y=-.52*box.h/viewH;scene.add(landingShadow);}
     scene.add(p);
     drawAt(p,{x:cx-viewW/2,y:cy-viewH/2,w:viewW,h:viewH},clip);
     scene.remove(p,landingShadow);bounceLight.intensity=0;p.rotation.copy(originalRot);p.position.copy(originalPos);p.scale.copy(originalScale);
    }
    if(t>=total&&!f.settled){f.settled=true;f.resolve?.(true);f.resolve=null;}
   }catch(error){scene.remove(p);p.rotation.copy(originalRot);p.position.copy(originalPos);p.scale.copy(originalScale);flight=null;root.dataset.edDispensePhase='fallback';f.resolve?.(false);}
  }
  renderer.setScissorTest(false);grid.classList.add('ed-webgl-ready');
  if(flight&&!flight.settled)schedule();
 }
 try {
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
  renderer.domElement.className='ed-product-render';renderer.domElement.setAttribute('aria-hidden','true');
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
  renderer.autoClear=false;
  environment=studioEnvironment(renderer);scene.environment=environment.texture;
  key=new THREE.DirectionalLight(0xffdfc1,2.3);key.position.set(-3,6,2);scene.add(key);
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
