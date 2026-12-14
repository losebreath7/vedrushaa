(() => {
  const stage = document.getElementById('money');
  if (!stage || typeof fileNotes === 'undefined') return;
  const mq = matchMedia('(max-width: 700px)');
  const css = `
#money .mp-root{display:none}
@media(max-width:700px){
main #money.stage.mp-ready{width:100%;max-width:none;margin:0;padding:0!important;height:100svh;height:100dvh;min-height:0;overflow:hidden;scroll-snap-align:start;scroll-snap-stop:always}
#money.mp-ready .services-video{bottom:auto;height:var(--mp-video-height)}
#money.mp-ready .services-video iframe{top:50%}
#money.mp-ready > .file{display:none!important}
#money .mp-root{display:block;position:absolute;inset:0;overflow:hidden;isolation:isolate;color:#242424;font:400 12px/1.25 Inter,Arial,sans-serif}
#money .mp-folder{position:absolute;left:0;right:0;width:100%;height:var(--mp-h);top:var(--mp-y);overflow:visible;pointer-events:none}
#money .mp-toggle{all:unset;box-sizing:border-box;position:absolute;inset:0;display:block;width:100%;height:100%;z-index:2;cursor:pointer;pointer-events:auto;color:inherit;text-align:left;-webkit-tap-highlight-color:transparent}
#money .mp-toggle:focus-visible{outline:2px solid currentColor;outline-offset:-4px}
#money .mp-art{position:absolute;left:0;top:0;width:100%;height:auto;max-width:none;margin:0;display:block;pointer-events:none;transform-origin:top;transform:scaleY(var(--mp-art-scale,1))}
#money .mp-number,#money .mp-label{position:absolute;left:var(--mp-x);margin:0;pointer-events:none}
#money .mp-number{top:var(--mp-number-y);font:500 clamp(8px,2vw,10px)/1.2 Inter,Arial,sans-serif}
#money .mp-label{top:var(--mp-label-y);font:700 clamp(12px,3.98vw,20px)/1.2 Inter,Arial,sans-serif;letter-spacing:0;white-space:pre;right:2%}
#money .mp-slot{position:absolute;left:var(--mp-inset);right:var(--mp-inset);top:var(--mp-offset);bottom:0;overflow:hidden;z-index:1;visibility:hidden;pointer-events:none;transition:visibility 0s .44s}
#money .mp-sheet{position:absolute;inset:0;background:#fff;transform:translateY(100%);transition:transform .44s cubic-bezier(.22,1,.36,1);overflow:hidden}
#money .mp-folder.mp-open .mp-slot{visibility:visible;transition-delay:0s}
#money .mp-folder.mp-open .mp-sheet{transform:translateY(0)}
#money .mp-visible{position:absolute;inset:0 0 var(--mp-h);display:flex;flex-direction:column;min-height:0;padding:var(--mp-pad-top) 10px var(--mp-pad-bottom);box-sizing:border-box}
#money .mp-folder.mp-open .mp-visible{pointer-events:auto}
#money .mp-meta{display:flex;justify-content:space-between;font:700 8px/1.2 Inter,Arial,sans-serif;color:#868686;text-transform:uppercase;margin-bottom:var(--mp-meta-gap);flex:none}
#money .mp-title{font:900 14px/1.2 Inter,Arial,sans-serif;text-transform:uppercase;white-space:pre-line;margin:0 0 var(--mp-title-gap);letter-spacing:0;flex:none}
#money .mp-copy{min-height:0;flex:1;overflow-y:auto;overscroll-behavior:contain;color:#868686;scrollbar-width:thin}
#money .mp-copy b{font-weight:700;color:#2e2e2e;display:block}
#money .mp-copy p{margin:4px 0 0}
#money .mp-copy ol{margin:5px 0 14px;padding-left:17px}
#money .mp-copy .mp-interest-title{margin-top:14px}
#money .mp-bottom{display:flex;align-items:center;justify-content:space-between;gap:6px;flex:none;margin-top:8px}
#money .mp-terms{display:flex;flex-wrap:wrap;gap:4px clamp(4px,2vw,14px);font:700 clamp(8px,2.4vw,10px)/1.2 Inter,Arial,sans-serif;color:#242424}
#money .mp-book{display:flex;align-items:center;justify-content:center;flex:none;min-width:94px;height:25px;padding:0 12px;border-radius:100px;background:#d01616;color:white;font:700 12px/1 Inter,Arial,sans-serif;text-transform:uppercase;white-space:nowrap}
#money .mp-pricing-grid{display:grid;grid-template-columns:1fr;margin:0;gap:0}
#money .mp-groups{margin-top:28px}
#money .mp-packages{margin-top:30px}
#money .mp-pricing-grid>div{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:5px;border-bottom:1px solid #d8d8d8;padding:0 0 12px;margin:0 0 18px}
#money .mp-pricing-grid>div:last-child{border:0;margin-bottom:0;padding-bottom:0}
#money .mp-pricing-grid>div>b{grid-column:1;grid-row:1;font-size:14px;color:#242424}
#money .mp-price{grid-column:2;grid-row:1;font:700 14px/1.25 Inter,Arial,sans-serif;letter-spacing:0;text-transform:none;text-align:right;color:#242424;margin:0}
#money .mp-pricing-grid p{font-size:12px;color:#555;margin:3px 0 0}
#money .mp-groups .mp-group-desc{grid-column:1;grid-row:2;color:#242424;margin:3px 0 6px}
#money .mp-groups>div>p:nth-child(3){grid-column:1;grid-row:3;color:#242424;margin:0}
#money .mp-groups>div>p:nth-child(4){grid-column:1;grid-row:4;margin:0}
#money .mp-groups>div>p:last-child{grid-column:2;grid-row:2;text-align:right}
#money .mp-packages>div{padding-bottom:24px;margin-bottom:24px}
#money .mp-packages>div>p:nth-child(3){grid-column:2;grid-row:2;text-align:right;margin-top:8px}
#money .mp-packages .mp-package-total{grid-column:1;grid-row:2;margin-top:8px}
#money .mp-team-description{max-width:285px;margin:0!important}
#money .mp-schedule{display:block}
}
/* iOS Safari: provide actual scrolling video pixels above the snap line.
   Keep the original folder layout in a separate, unchanged-height region. */
@supports (-webkit-touch-callout: none) {
  @media (max-width:700px) {
    main #money.stage.mp-ready {
      --mp-top-bleed: max(72px, env(safe-area-inset-top, 0px));
      height:calc(100dvh + var(--mp-top-bleed));
      scroll-margin-top:calc(0px - var(--mp-top-bleed));
    }
    #money.mp-ready .mp-root {top:var(--mp-top-bleed)}
    #money.mp-ready .services-video {height:calc(var(--mp-video-height) + var(--mp-top-bleed))}
  }
}
@media(prefers-reduced-motion:reduce){#money .mp-slot,#money .mp-sheet{transition:none}}
`;
  const staticCSS = `
@media(max-width:700px){
 #money .mp-root{--mp-unit:min(1vw * 100 / 402, 1px)}
 #money .mp-visible{padding:0 0 0;left:0;right:0;display:block;overflow:visible}
 #money .mp-meta,#money .mp-title,#money .mp-copy,#money .mp-bottom{position:absolute;left:calc(10 * var(--mp-u));right:calc(10 * var(--mp-u));margin:0}
 #money .mp-meta{top:calc(17 * var(--mp-v));font-size:calc(8 * var(--mp-u))}
 #money .mp-title{top:calc(var(--mp-title-y) * var(--mp-v));font:900 calc(14 * var(--mp-u))/1.2 "Kate Inter Black",Inter,Arial,sans-serif}
 #money .mp-copy{top:calc(var(--mp-copy-y) * var(--mp-v));bottom:auto;overflow:visible;flex:none;font-size:calc(12 * var(--mp-u));line-height:1.25}
 #money .mp-bottom{top:calc(var(--mp-cta-y) * var(--mp-v));height:calc(25 * var(--mp-u));gap:calc(6 * var(--mp-u))}
 #money .mp-terms{font-size:calc(10 * var(--mp-u));gap:calc(12 * var(--mp-u));flex-wrap:nowrap;white-space:nowrap}
 #money .mp-book{width:calc(102 * var(--mp-u));min-width:0;height:calc(25 * var(--mp-u));font-size:calc(12 * var(--mp-u));padding:0;gap:2px}
 #money .mp-book .ui-arrow{width:1em;height:1em}
 #money .mp-copy ol{margin:calc(5 * var(--mp-v)) 0 calc(10 * var(--mp-v));padding-left:calc(17 * var(--mp-u))}
 #money .mp-copy p{margin:calc(5 * var(--mp-v)) 0 0}
 #money .mp-copy .mp-interest-title{margin-top:calc(14 * var(--mp-v))}
 #money .mp-groups{margin-top:calc(16 * var(--mp-v))}
 #money .mp-packages{margin-top:calc(16 * var(--mp-v))}
 #money .mp-pricing-grid>div{padding-bottom:calc(8 * var(--mp-v));margin-bottom:calc(12 * var(--mp-v))}
 #money .mp-pricing-grid>div>b,#money .mp-price{font-size:calc(14 * var(--mp-u));line-height:1.2}
 #money .mp-pricing-grid p{font-size:calc(12 * var(--mp-u));line-height:1.2;margin:calc(3 * var(--mp-v)) 0 0}
 #money .mp-groups .mp-group-desc{margin:calc(3 * var(--mp-v)) 0 calc(5 * var(--mp-v))}
 #money .mp-packages>div{height:calc(92 * var(--mp-v));box-sizing:border-box;padding-bottom:0;margin:0;align-content:start;padding-top:calc(10 * var(--mp-v))}
 #money .mp-packages>div:last-child{height:auto}
 #money .mp-packages>div>p:nth-child(3),#money .mp-packages .mp-package-total{margin-top:calc(6 * var(--mp-v))}
 #money .mp-team-description{max-width:none}
 #money .mp-folder[data-index="0"]{--mp-title-y:57;--mp-copy-y:105;--mp-cta-y:286}
 #money .mp-folder[data-index="1"]{--mp-title-y:58;--mp-copy-y:105;--mp-cta-y:274}
 #money .mp-folder[data-index="2"]{--mp-title-y:59;--mp-copy-y:80;--mp-cta-y:465}
 #money .mp-folder[data-index="3"]{--mp-title-y:58;--mp-copy-y:80;--mp-cta-y:518}
 #money .mp-folder[data-index="3"] .mp-packages{margin-top:calc(12 * var(--mp-v))}
 #money .mp-folder[data-index="3"] .mp-terms{font-size:calc(9.2 * var(--mp-u));gap:calc(6 * var(--mp-u))}
 #money .mp-folder[data-index="2"] .mp-terms{gap:calc(7 * var(--mp-u))}
}
`;
const style = document.createElement('style'); style.textContent=css+staticCSS; document.head.append(style);
  const root=document.createElement('div');root.className='mp-root';root.dataset.from='bottom';
  const spec=[
    {color:'blue',ink:'#322b2b',height:128,y:444,x:20,ny:9,ly:31,sheet:96,ref:348,footer:37,gap:14,label:'Пробное занятие',title:'Полноценный урок,\nа не созвон на 15 минут.'},
    {color:'red',ink:'#151515',height:134,y:542,x:218,ny:11,ly:29,sheet:199,ref:343,footer:44,gap:30,label:'Индивидуальные\nс Кейт',title:fileTitles[1]},
    {color:'green',ink:'#fff',height:125,y:633,x:20,ny:18,ly:42,sheet:95,ref:538,footer:48,gap:5,label:'Мини-группы',title:'Мини-группы'},
    {color:'yellow',ink:'#322b2b',height:138,y:737,x:198,ny:11.5,ly:29,sheet:142,ref:595,footer:52,gap:5,label:'Индивидуальные\nс учителем команды',title:'Индивидуальные с учителем команды'}
  ];
  const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  const items=spec.map((s,i)=>{
    const folder=make('div','mp-folder');folder.dataset.index=String(i);folder.style.zIndex=String(2+i*2);folder.style.color=s.ink;
    const slot=make('div','mp-slot'),paper=make('article','mp-sheet'),visible=make('div','mp-visible');paper.id='mp-paper-'+i;paper.inert=true;paper.setAttribute('aria-hidden','true');
    const meta=make('div','mp-meta');meta.append(make('span','','VEDRUSHAA SCHOOL'),make('span','','FILE 0'+(i+1)));
    const title=make('h3','mp-title',s.title),copy=make('div','mp-copy');copy.innerHTML=fileNotes[i];
    for(const node of copy.querySelectorAll('[class]'))node.className=node.className.split(/\s+/).map(c=>'mp-'+c).join(' ');
    for(const br of copy.querySelectorAll('.mp-group-desc br'))br.replaceWith(' ');
    if(i===2)copy.prepend(make('span','mp-schedule','расписание по мск'));
    const bottom=make('div','mp-bottom'),terms=make('div','mp-terms');
    for(const term of fileTerms[i].slice(0,3))terms.append(make('span','',term));
    const book=make('a','mp-book','Запись');book.insertAdjacentHTML('beforeend',"<svg class=\"ui-arrow\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M5 19 19 5M8 5h11v11\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>");book.href='https://t.me/pizdatiy_english_bot';book.target='_blank';book.rel='noopener';bottom.append(terms,book);
    visible.append(meta,title,copy,bottom);paper.append(visible);slot.append(paper);
    const button=make('button','mp-toggle');button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',paper.id);button.setAttribute('aria-label',s.label.replace('\n',' '));
    const art=make('img','mp-art');art.src='pricing-folder-'+s.color+'.svg';art.alt='';art.width=402;art.height=s.height;art.draggable=false;
    button.append(art,make('span','mp-number','0'+(i+1)),make('b','mp-label',s.label));folder.append(slot,button);root.append(folder);
    return {folder,button,paper,s,copy};
  });
  stage.append(root);stage.classList.add('mp-ready');
  let active=-1;
  function select(index){active=index;items.forEach(({folder,button,paper,copy},i)=>{const open=i===index;folder.classList.toggle('mp-open',open);button.setAttribute('aria-expanded',String(open));paper.inert=!open;paper.setAttribute('aria-hidden',String(!open));if(open)copy.scrollTop=0;});}
  items.forEach(({button},i)=>button.addEventListener('click',()=>select(active===i?-1:i)));
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&active>=0){const previous=active;select(-1);items[previous].button.focus({preventScroll:true});}});
  function measure(){
    if(!mq.matches)return;
    const w=stage.clientWidth,h=root.clientHeight;if(!w||!h)return;
    const u=w/402;
    const verticalUnit=Math.min(u,h/874);
    const folderTop=s=>h-(874-s.y)*verticalUnit;
    // The blue SVG shoulder is 17.3752 units below its raised tab.
    const shoulder=folderTop(spec[0])+17.3752*verticalUnit;
    stage.style.setProperty('--mp-video-height',shoulder+'px');
    stage.style.setProperty('--mp-art-scale',verticalUnit/u);
    items.forEach(({folder,s})=>{
      const y=folderTop(s),fh=s.height*verticalUnit;
      const desired=s.sheet*h/874;
      const top=folderTop({y:s.sheet});
      const visible=Math.max(0,y-top),compact=Math.min(1,visible/s.ref);
      const props={'--mp-u':verticalUnit,'--mp-v':verticalUnit,'--mp-y':y,'--mp-h':fh,'--mp-x':s.x*u,'--mp-number-y':s.ny*verticalUnit,'--mp-label-y':s.ly*verticalUnit,'--mp-offset':top-y,'--mp-inset':20*u,'--mp-pad-top':Math.max(8,17*compact),'--mp-pad-bottom':Math.max(8,s.footer*compact*compact),'--mp-meta-gap':Math.max(8,30*compact),'--mp-title-gap':Math.max(4,s.gap*compact)};
      for(const [key,value] of Object.entries(props))folder.style.setProperty(key,value+'px');
    });
  }
  measure();
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(measure).observe(stage);
  else addEventListener('resize',measure,{passive:true});
  mq.addEventListener('change',()=>{select(-1);measure();});
})();
