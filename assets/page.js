(function(){
  "use strict";
  var nav = document.getElementById('nav');
  var wa = document.getElementById('waFloat');
  function onScroll(){
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if(nav){ if(y > 20) nav.classList.add('scrolled'); else nav.classList.remove('scrolled'); }
    if(wa){ if(y > 300) wa.classList.add('show'); else wa.classList.remove('show'); }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
})();
