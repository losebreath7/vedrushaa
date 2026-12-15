import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
fs.mkdirSync('screens',{recursive:true});
for(const [type,viewports] of [[chromium,[[1536,736],[1280,720],[360,800],[1440,900],[1920,1080]]],[webkit,[[440,956],[402,874],[390,844],[375,667]]]]){
 const browser=await type.launch();
 for(const [width,height] of viewports){
  console.log('Viewport',width,height);
  const mobile=width<700;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&m.location().url.includes('quiz'))errors.push(m.text())});
  page.setDefaultTimeout(7500);
  await page.addInitScript(()=>{
    window.clips=[];
    const AudioConstructor=Audio;
    window.Audio=function(){const a=new AudioConstructor();window.clips.push(a);return a};
    window.micCalls=0;
    if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.micCalls++;throw Error('mic')};
  });
  await page.goto('http://127.0.0.1:8765/#check',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.vedrushaaScenes?.id==='check');
  await page.evaluate(()=>document.fonts.ready);
  const dialog=page.locator('#english-quiz');
  const open=i=>page.locator('#check .chip').nth(i).click();
  const click=name=>dialog.locator('.eq-'+name).click();
  const expect=async state=>assert.equal(await dialog.getAttribute('data-state'),state);
  async function gesture(dir){
    if(!mobile){
      await page.evaluate(d=>{
        for(let j=0;j<12;j++)document.body.dispatchEvent(new WheelEvent('wheel',{deltaY:d*(120-j*8),cancelable:true,bubbles:true}));
      },dir);
      return;
    }
    await page.evaluate(d=>{
      const target=document.querySelector('dialog[open] .eq-card')||document.body;
      for(let i=0;i<=10;i++){
        const event=new Event(i===0?'touchstart':i===10?'touchend':'touchmove',{bubbles:true,cancelable:true});
        Object.defineProperty(event,'touches',{value:i===10?[]:[{clientX:150,clientY:360-d*20*i}]});
        target.dispatchEvent(event);
      }
    },dir);
  }
  const seen=new Set();
  async function check(i,state){
    await expect(state);
    const key=i+'-'+state;
    if(seen.has(key))return;
    seen.add(key);
    await dialog.evaluate(async el=>{
      await Promise.all([...el.querySelectorAll('img')].map(img=>img.decode()));
      await document.fonts.ready;
    });
    const problems=await dialog.evaluate(el=>{
      const issues=[];
      if(el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1)issues.push('scroll');
      for(const node of el.querySelectorAll('.eq-answer,.eq-action,.eq-note,.eq-prompt,.eq-status,.eq-time,.eq-close')){
        // Check real line breaks after font loading, not just the source strings.
        const text=node.firstChild;
        if(text?.nodeType===Node.TEXT_NODE){
          const range=document.createRange();
          for(const match of text.data.matchAll(/(?<!\p{L})(?:с|на|не|для|к|из|по|за|и|в|а|но|у|как|что|после|или)\s+(?=\S)/giu)){
            const end=match.index+match[0].length;
            range.setStart(text,match.index);
            range.setEnd(text,end+1);
            const lines=range.getClientRects();
            if(lines.length && Math.abs(lines[0].top-lines[lines.length-1].top)>2)issues.push(['dangling',match[0],text.data]);
          }
        }
        const r=node.getBoundingClientRect();
        if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||node.scrollWidth>node.clientWidth+2||node.scrollHeight>node.clientHeight+3)issues.push([node.className,node.textContent,node.scrollHeight,node.clientHeight]);
        if(node.tagName==='BUTTON'&&getComputedStyle(node).borderRadius!=='50px')issues.push('radius');
      }
      return issues;
    });
    if([1536,1920,402,375,1280].includes(width))await page.screenshot({path:'screens/'+width+'-'+key+'.png'});
    assert.deepEqual(problems,[],key);
  }
  for(const [i,correct] of [0,1,2,1].entries()){
    await open(i);
    assert(!await page.locator('.eq-close').evaluate(el=>el===document.activeElement));
    await check(i,'question');
    await gesture(1);
    await page.keyboard.press('PageDown');
    assert.equal(await page.evaluate(()=>window.vedrushaaScenes.id),'check');
    if(i===3){
      assert(!/make it till/i.test(await dialog.innerText()));
      if(width===1920||width===402){
        const icon=dialog.locator('.eq-symbol');
        const play=await icon.getAttribute('d');
        await click('player');
        await page.waitForFunction(()=>window.clips.at(-1).currentTime>0.5);
        assert.notEqual(await icon.getAttribute('d'),play);
        await dialog.locator('.eq-player').screenshot({path:'screens/'+width+'-pause.png'});
        await click('player');
        assert(await page.evaluate(()=>window.clips.at(-1).paused));
        assert.equal(await icon.getAttribute('d'),play);
        await click('player');
        await page.waitForFunction(()=>{const a=window.clips.at(-1);return a.paused&&a.currentTime===0});
        await click('player');
        await click('close');
        assert(await page.evaluate(()=>window.clips.at(-1).paused));
        await open(i);
      }
    }
    for(const j of [0,1,2].filter(j=>j!==correct).concat(correct)){
      await dialog.locator('.eq-answer').nth(j).click();
      const state=j===correct?'passed':'failed';
      await check(i,state);
      assert.equal(await dialog.locator('.eq-stamp').getAttribute('alt'),state.toUpperCase());
      assert.equal(await dialog.locator('.eq-answer').count(),0);
      await click('action');
      await expect(j===correct?'closed':'question');
    }
  }
  await open(4);
  await check(4,'question');
  for(const j of [0,1]){
    await dialog.locator('.eq-answer').nth(j).click();
    await check(4,'recording');
    if(j===0&&width===1920){
      await page.waitForTimeout(20400);
      await expect('recording');
      assert.equal(await dialog.locator('.eq-time').textContent(),'0:20 / 0:20');
    }
    await click('action');
    await check(4,'completed');
    assert.equal(await dialog.locator('.eq-stamp').count(),0);
    await click('action');
    await open(4);
  }
  await dialog.locator('.eq-answer').first().click();
  await click('close');
  await open(4);await expect('question');await click('close');
  assert.equal(await page.evaluate(()=>window.micCalls),0);
  assert.equal(seen.size,15);
  for(const dir of [-1,1]){
    await page.waitForTimeout(300);
    await gesture(dir);
    await page.waitForTimeout(450);
    assert.equal(await page.evaluate(()=>window.vedrushaaScenes.id),dir===1?'check':'kate:12');
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 await browser.close();
}
