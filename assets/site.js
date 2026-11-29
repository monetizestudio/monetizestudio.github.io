(function(){
  "use strict";
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Floating WhatsApp button appears after the first screen */
  var wa = document.getElementById('waFloat');
  if(wa){
    var onScroll = function(){
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if(y > 500) wa.classList.add('show'); else wa.classList.remove('show');
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }

  /* Reel: only download the video when it is near the screen */
  var vid = document.getElementById('reelVid');
  if(vid){
    var load = function(){
      if(vid.getAttribute('src')) return;
      vid.src = vid.getAttribute('data-src');
      if(!reduce){ var p = vid.play(); if(p && p.catch) p.catch(function(){}); }
    };
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){
        es.forEach(function(e){ if(e.isIntersecting){ load(); io.disconnect(); } });
      }, {rootMargin:'200px 0px'});
      io.observe(vid);
    } else { load(); }
  }
})();
