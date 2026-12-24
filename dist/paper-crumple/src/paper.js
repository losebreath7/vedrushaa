import * as THREE from "three";
import {reviews as PAPER_DESIGNS,ready} from "../../reviews.js";
export {PAPER_DESIGNS};
const TEX_W=1024,TEX_H=1400,designStates=[];
function drawStaticLayer(ctx,design){
  ctx.fillStyle='#faf8ed';ctx.fillRect(0,0,TEX_W,TEX_H);
  ctx.fillStyle='#c9d5df';
  for(let n=0;n<TEX_H;n+=41){ctx.fillRect(0,n,TEX_W,1.5);ctx.fillRect(n,0,1.5,TEX_H)}
  ctx.fillStyle='#151515';ctx.font='900 48px Arial';ctx.fillText('VEDRUSHAA.',50,95);
  ctx.font='bold 28px monospace';ctx.fillText('FEEDBACK / '+String(PAPER_DESIGNS.indexOf(design)+1).padStart(2,'0'),730,90);
  ctx.fillRect(50,112,924,4);
  if(!design.image){
    const text=[design.author,design.text].filter(Boolean).join(' — ');
    let size=68,lines,step;
    do{
      ctx.font=size+'px Arial';step=size*1.22;lines=[''];
      for(const word of text.split(/\s+/)){
        const row=lines.length-1,joined=(lines[row]+' '+word).trim();
        if(lines[row]&&ctx.measureText(joined).width>798)lines.push(word);
        else lines[row]=joined;
      }
      size-=2;
    }while(lines.length*step>870&&size>=26);
    const height=lines.length*step+114,top=646-height/2;
    ctx.save();ctx.beginPath();ctx.roundRect(54,top,916,height,[48,48,48,0]);
    ctx.fillStyle='white';ctx.fill();ctx.strokeStyle='#151515';ctx.lineWidth=4;ctx.stroke();
    ctx.textBaseline='middle';
    lines.forEach((line,i)=>{
      const y=top+57+(i+.5)*step;
      if(i===Math.floor(lines.length/2)){
        ctx.fillStyle='#edff36';ctx.fillRect(104,y-step*.31,Math.min(810,ctx.measureText(line).width+14),step*.69);
      }
      ctx.fillStyle='#171717';ctx.fillText(line,111,y,798);
    });
    ctx.translate(512,top+height+95);ctx.rotate(-.05);ctx.textAlign='center';
    ctx.fillStyle='#203cc2';ctx.font='68px FeedbackNote, cursive';
    if(design.note){ctx.fillText(design.note,0,0,858);ctx.fillRect(-180,47,360,3)}
    ctx.restore();
  }
}
function drawDesignImage({ctx,image,design,texture}){
  if(!image.naturalWidth){drawStaticLayer(ctx,design);texture.needsUpdate=true;return;}
  drawStaticLayer(ctx,design);
  const scale=Math.min(915/image.naturalWidth,985/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale,x=(1024-w)/2,y=650-h/2;
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.roundRect(0,0,w,h,[28,28,28,0]);ctx.lineWidth=5;ctx.strokeStyle='#151515';ctx.stroke();ctx.clip();
  ctx.drawImage(image,0,0,w,h);
  if(design.mark){
    const [a,b,l,t,dark]=design.mark;
    ctx.globalCompositeOperation=dark?'screen':'multiply';
    ctx.fillStyle=dark?'#edff3666':'#edff36';
    ctx.fillRect(a*scale,b*scale,l*scale,t*scale);
  }
  ctx.restore();
  ctx.save();ctx.translate(512,y+h+92);ctx.rotate(-.045);
  ctx.textAlign='center';ctx.font='64px FeedbackNote, cursive';ctx.fillStyle='#203cc2';
  const note=design.note||design.author||design.text||'';
  ctx.fillText(note,0,0,910);
  if(note)ctx.fillRect(-220,15,440,3);
  ctx.restore();texture.needsUpdate=true;
}
ready.then(()=>designStates.forEach(drawDesignImage));
export function getDesignMaterial(designIndex) {
  const idx = designIndex % PAPER_DESIGNS.length;
  if (designStates[idx]) return designStates[idx].material;

  const design = PAPER_DESIGNS[idx];
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d");
  drawStaticLayer(ctx, design);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.rotation = Math.PI; // UVに合わせて回転
  texture.center.set(0.5, 0.5);
  texture.repeat.set(1, -1); // UVに合わせて反転

  // 両面表示（紙は薄いので裏も見えてほしい）
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const image = new Image();
  const state = { design, canvas, ctx, texture, material, image };
  image.onload = () => drawDesignImage(state);
  // このファイル (src/) の1つ上の階層にある data/ を参照する
  // No external thumbnail: real student designs will replace these test cards.

  if(design.image)image.src=design.image;
  designStates[idx] = state;
  return material;
}

/**
 * animation.json のデータから Three.js のメッシュを作る
 * designIndex で紙面デザイン (PAPER_DESIGNS) を選ぶ
 * 戻り値: { mesh, positionAttr, normalAttr }
 */
export function createPaper(animData, designIndex = 0) {
  const { vertexCount, indices, uvs, positions, normals } = animData;

  const geometry = new THREE.BufferGeometry();

  // ===== 頂点位置（最初のフレームで初期化）=====
  // 毎フレーム書き換える前提なので Float32Array を直接持つ
  const positionArray = new Float32Array(vertexCount * 3);
  for (let i = 0; i < vertexCount * 3; i++) {
    positionArray[i] = positions[i]; // フレーム0
  }
  const positionAttr = new THREE.BufferAttribute(positionArray, 3);
  positionAttr.setUsage(THREE.DynamicDrawUsage); // 頻繁に更新される
  geometry.setAttribute("position", positionAttr);

  // ===== 法線 =====
  const normalArray = new Float32Array(vertexCount * 3);
  for (let i = 0; i < vertexCount * 3; i++) {
    normalArray[i] = normals[i];
  }
  const normalAttr = new THREE.BufferAttribute(normalArray, 3);
  normalAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("normal", normalAttr);

  // ===== UV =====
  const uvArray = new Float32Array(uvs.length);
  for (let i = 0; i < uvs.length; i++) {
    uvArray[i] = uvs[i];
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvArray, 2));

  // ===== インデックス =====
  // 140頂点なので Uint16 で十分
  const indexArray = new Uint16Array(indices);
  geometry.setIndex(new THREE.BufferAttribute(indexArray, 1));

  const mesh = new THREE.Mesh(geometry, getDesignMaterial(designIndex));

  return {
    mesh,
    positionAttr,
    normalAttr,
  };
}

/**
 * 指定フレーム（小数可）の positions と normals でジオメトリを更新する。
 * 小数の場合は隣接フレーム間を線形補間する。
 */
export function updatePaperFrame(paper, animData, frameIdx) {
  const { vertexCount, frameCount, positions, normals } = animData;
  const { positionAttr, normalAttr } = paper;

  const len = vertexCount * 3;
  const f0 = Math.floor(frameIdx);
  const t = frameIdx - f0;

  const off0 = f0 * len;

  const posArray = positionAttr.array;
  const nrmArray = normalAttr.array;

  if (t < 1e-6) {
    // 整数フレーム — コピーだけ
    for (let i = 0; i < len; i++) {
      posArray[i] = positions[off0 + i];
      nrmArray[i] = normals[off0 + i];
    }
  } else {
    // 小数フレーム — lerp
    const f1 = (f0 + 1) % frameCount;
    const off1 = f1 * len;
    const s = 1 - t;
    for (let i = 0; i < len; i++) {
      posArray[i] = positions[off0 + i] * s + positions[off1 + i] * t;
      nrmArray[i] = normals[off0 + i] * s + normals[off1 + i] * t;
    }
  }

  positionAttr.needsUpdate = true;
  normalAttr.needsUpdate = true;

  paper.mesh.geometry.computeBoundingSphere();
  paper.mesh.geometry.computeBoundingBox();
}
