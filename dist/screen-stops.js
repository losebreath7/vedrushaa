// Native proximity stops only. Story transitions own their gesture handling;
 // do not schedule a second scroll after input has ended.
(() => {
  const style = document.createElement('style');
  style.textContent = [
    'html {scroll-behavior:auto;scroll-snap-type:y proximity}',
    '#home,#kate,#check,#journal,#feedback,#gallery,#money,#money-talks,#site-footer {scroll-snap-align:start;scroll-snap-stop:always}',
    'html.story-overlap {scroll-snap-type:none!important}',
    '@media(prefers-reduced-motion:reduce){html{scroll-snap-type:none}}'
  ].join('\n');
  document.head.appendChild(style);
})();
