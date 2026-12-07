// The gesture controller owns stops; browser snapping must not compete with it.
(() => {
  const style=document.createElement('style');
  style.textContent='html {scroll-behavior:auto;scroll-snap-type:none!important}';
  document.head.appendChild(style);
})();
