(() => {
  const footer=document.getElementById('site-footer');
  if(!footer || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  footer.classList.toggle('footer-visible',footer.getBoundingClientRect().top<innerHeight && footer.getBoundingClientRect().bottom>0);
  footer.classList.add('footer-motion');
  new IntersectionObserver(([entry])=>footer.classList.toggle('footer-visible',entry.isIntersecting),{threshold:0.15}).observe(footer);
})();
