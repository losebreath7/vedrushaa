/* Procedural PBR product render. No images or downloaded models.
 * One WebGL canvas and one renderer for all 30 products; vector fallback remains
 * visible if WebGL or the existing Three.js CDN is unavailable. */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const root=document.querySelector('#english-dealer');
const grid=root?.querySelector('.ed-window');
if(grid) {
 let renderer,environment,observer,frame=0;
 const scene=new THREE.Scene();
 const products=[];
 const styles=['star','redstar','blob','silver','oval','foil','star','silver','redcan','plain','plain','foil','star','redcan','blob','plain','silver','oval','foil','redstar','blob','silver','plain','redstar','oval','foil','star','redcan','blob','plain'];
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,30);
 camera.position.set(0,0,9);camera.lookAt(0,0,0);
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
  p.clearRect(0,0,256,384);p.strokeStyle=style==='redstar'?'#ead9c9':'#29231f';p.fillStyle='#27211f';p.lineWidth=12;
  if(style==='star'||style==='redstar'){
    p.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/4;p.moveTo(128+Math.cos(a)*72,192+Math.sin(a)*72);p.lineTo(128-Math.cos(a)*72,192-Math.sin(a)*72)}p.stroke();
  } else if(style==='oval'){
    p.strokeStyle='#a32b22';p.lineWidth=15;p.beginPath();p.ellipse(128,192,83,37,-.67,0,Math.PI*2);p.stroke();
  } else if(style==='blob'){
    p.beginPath();p.moveTo(208,3);p.bezierCurveTo(275,5,275,127,201,131);p.bezierCurveTo(115,134,97,26,208,3);p.fill();
    p.beginPath();p.moveTo(0,150);p.bezierCurveTo(84,98,125,179,93,242);p.bezierCurveTo(62,280,0,247,0,328);p.closePath();p.fill();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 }
 function makeCarton(style){
  const g=new THREE.Group(),red=style==='redstar',paper=matte(red?0xa82b21:0xc9b5a4,0,.61);
  g.add(mesh(roundedBox(.97,1.44,.52),paper,0,-.17));
  // Gabled shoulders and folded sealing strip.
  const sh=new THREE.Shape();sh.moveTo(-.485,0);sh.lineTo(-.39,.22);sh.lineTo(.39,.22);sh.lineTo(.485,0);sh.closePath();
  const shoulder=new THREE.ExtrudeGeometry(sh,{depth:.50,bevelEnabled:false});shoulder.translate(0,0,-.25);
  g.add(mesh(shoulder,matte(red?0xbd3829:0xe1cdbb,0,.65),0,.55));
  g.add(mesh(roundedBox(.78,.15,.49,.015),paper,0,.84));
  if(style!=='plain'){
   const decal=new THREE.MeshBasicMaterial({map:logoTexture(style),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
   g.add(mesh(new THREE.PlaneGeometry(.91,1.36),decal,0,-.17,.302));
  }
  return g;
 }
 function makeCan(style){
  const red=style==='redcan',g=new THREE.Group();
  const m=matte(red?0x9c2018:0xb8a79a,.94,.25);
  const points=[[0,-.9],[.35,-.9],[.45,-.86],[.48,-.77],[.48,.65],[.46,.75],[.40,.82],[.38,.88],[0,.88]].map(([x,y])=>new THREE.Vector2(x,y));
  g.add(mesh(new THREE.LatheGeometry(points,48),m));
  const rim=matte(red?0x9f4d40:0xb9aba0,.95,.20);
  for(const y of [-.85,.86]){
   const ring=mesh(new THREE.TorusGeometry(.385,.025,8,48),rim,0,y);ring.rotation.x=Math.PI/2;g.add(ring);
  }
  return g;
 }
 function makeFoil(){
  const g=new THREE.Group(),p=[],indices=[],cols=24,rows=28;
  // Closed, irregularly inflated foil surface with flattened crimped seals.
  for(let j=0;j<=rows;j++){
   const v=j/rows,y=-.89+1.78*v,inflate=Math.pow(Math.sin(Math.PI*v),.58);
   for(let k=0;k<=cols;k++){
    const a=2*Math.PI*k/cols,fold=.035*Math.sin(a*7+v*13)+.024*Math.sin(a*11-v*23);
    const w=.48-.08*inflate+.05*Math.sin(v*Math.PI*4);
    p.push(Math.cos(a)*(w+fold*inflate),y,Math.sin(a)*(.035+.22*inflate+fold));
   }
  }
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const a=j*(cols+1)+k,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();
  const material=matte(0xb9a99d,.97,.29);material.side=THREE.DoubleSide;g.add(mesh(geo,material));
  for(const y of [-.87,.87])g.add(mesh(roundedBox(.94,.065,.09,.013),material,0,y));
  return g;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
 function draw(){
  frame=0;if(!renderer)return;
  const slots=[...grid.querySelectorAll('.ed-slot')],rect=grid.getBoundingClientRect();
  if(rect.width<2||rect.height<2||root.classList.contains('ed-playing'))return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  renderer.setPixelRatio(dpr);renderer.setSize(rect.width,rect.height,false);
  renderer.setScissorTest(false);renderer.setClearColor(0,0);renderer.clear();renderer.setScissorTest(true);
  for(let i=0;i<slots.length;i++){
   if(!products[i]||slots[i].classList.contains('is-empty'))continue;
   const r=slots[i].getBoundingClientRect(),x=Math.round(r.left-rect.left),y=Math.round(rect.bottom-r.bottom),w=Math.round(r.width),h=Math.round(r.height);
   if(w<1||h<1)continue;
   const aspect=w/h;camera.left=-aspect*1.03;camera.right=aspect*1.03;camera.top=1.03;camera.bottom=-1.03;camera.updateProjectionMatrix();
   renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);
   scene.add(products[i]);renderer.render(scene,camera);scene.remove(products[i]);
  }
  renderer.setScissorTest(false);grid.classList.add('ed-webgl-ready');
 }
 try {
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
  renderer.domElement.className='ed-product-render';renderer.domElement.setAttribute('aria-hidden','true');
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
  renderer.autoClear=false;
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
  environment=pmrem.fromScene(room,.05);scene.environment=environment.texture;room.dispose();pmrem.dispose();
  const key=new THREE.DirectionalLight(0xffdfc1,2.1);key.position.set(-2,4,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0xe4c6aa,.55);fill.position.set(3,1,5);scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffe6d0,.32));
  for(const style of styles){const p=style==='silver'||style==='redcan'?makeCan(style):style==='foil'?makeFoil():makeCarton(style);products.push(p)}
  grid.append(renderer.domElement);
  observer=new ResizeObserver(schedule);observer.observe(grid);
  const changes=new MutationObserver(schedule);changes.observe(grid,{subtree:true,attributes:true,attributeFilter:['class']});
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();grid.classList.remove('ed-webgl-ready');renderer.domElement.style.display='none'});
  window.addEventListener('vedrushaa:scene-change',schedule);schedule();
 }catch(error){grid.classList.remove('ed-webgl-ready');renderer?.domElement.remove();renderer?.dispose();observer?.disconnect();}
}
