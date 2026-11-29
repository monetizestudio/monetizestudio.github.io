(function(){
  "use strict";
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Nav background on scroll ---- */
  var nav = document.getElementById('nav');
  var waFloat = document.getElementById('waFloat');
  function onScroll(){
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if(y > 20) nav.classList.add('scrolled'); else nav.classList.remove('scrolled');
    if(y > 300) waFloat.classList.add('show'); else waFloat.classList.remove('show');
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---- Hero cycling word ---- */
  var words = ['Dominance','Revenue','Reach','Brands'];
  var cycle = document.getElementById('cycle');
  if(cycle && !reduce){
    var i = 0;
    setInterval(function(){
      cycle.classList.add('swap');
      setTimeout(function(){
        i = (i+1) % words.length;
        cycle.textContent = words[i];
        cycle.classList.remove('swap');
      }, 450);
    }, 2000);
  }

  /* ---- Particle canvas (subtle gold drift) ---- */
  var canvas = document.getElementById('particles');
  if(canvas && !reduce){
    var ctx = canvas.getContext('2d');
    var hero = canvas.parentElement, parts = [], DPR = Math.min(window.devicePixelRatio||1, 2);
    function size(){
      canvas.width = hero.offsetWidth * DPR;
      canvas.height = hero.offsetHeight * DPR;
      canvas.style.width = hero.offsetWidth+'px';
      canvas.style.height = hero.offsetHeight+'px';
    }
    function build(){
      size();
      var count = Math.min(70, Math.round((hero.offsetWidth*hero.offsetHeight)/16000));
      parts = [];
      for(var k=0;k<count;k++){
        parts.push({
          x: Math.random()*canvas.width,
          y: Math.random()*canvas.height,
          r: (Math.random()*1.6+0.4)*DPR,
          vy: -(Math.random()*0.28+0.06)*DPR,
          vx: (Math.random()-0.5)*0.18*DPR,
          a: Math.random()*0.4+0.12
        });
      }
    }
    function draw(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(var k=0;k<parts.length;k++){
        var p = parts[k];
        p.x += p.vx; p.y += p.vy;
        if(p.y < -10){ p.y = canvas.height+10; p.x = Math.random()*canvas.width; }
        if(p.x < -10) p.x = canvas.width+10;
        if(p.x > canvas.width+10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(184,151,90,'+p.a+')';
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    build();
    draw();
    var rt;
    window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(build, 200); });
  }

  /* ---- Stat counters (animate on view) ---- */
  function animateCount(el){
    var target = parseFloat(el.getAttribute('data-target'));
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1700, start = null;
    function step(ts){
      if(!start) start = ts;
      var prog = Math.min((ts-start)/dur, 1);
      var eased = 1 - Math.pow(1-prog, 3);
      el.textContent = Math.round(target*eased) + suffix;
      if(prog < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  }

  /* ---- IntersectionObserver: reveals + counters ---- */
  var counted = false;
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add('in');
          var nums = e.target.querySelectorAll('.num[data-target]');
          if(nums.length){ nums.forEach(function(n){ if(!n.dataset.done){ n.dataset.done='1'; animateCount(n); } }); }
          io.unobserve(e.target);
        }
      });
    }, {threshold:0.16, rootMargin:'0px 0px -40px 0px'});

    var reveals = document.querySelectorAll('.reveal');
    reveals.forEach(function(el, idx){
      // gentle stagger for grouped siblings
      var sibs = el.parentElement ? el.parentElement.querySelectorAll(':scope > .reveal') : [];
      if(sibs.length > 1){
        var pos = Array.prototype.indexOf.call(sibs, el);
        if(pos > -1) el.style.transitionDelay = (pos*0.09) + 's';
      }
      io.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('in'); });
    document.querySelectorAll('.num[data-target]').forEach(animateCount);
  }

  /* ---- What We Do: tabs + auto-rotate ---- */
  var wwd = document.querySelector('.wwd');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.wwd-tab'));
  var demos = {};
  tabs.forEach(function(t){ demos[t.dataset.demo] = document.getElementById(t.getAttribute('aria-controls')); });
  var ROT = 7000, rotTimer = null, inView = false;
  var mobileWWD = window.matchMedia && window.matchMedia('(max-width:980px)').matches;
  var autoOn = !reduce && !mobileWWD;
  var wwdDesc = document.getElementById('wwdDesc');
  if(mobileWWD){
    var br0 = document.getElementById('browser');
    if(br0){ br0.classList.add('mob'); document.querySelectorAll('.seg button').forEach(function(x){ x.setAttribute('aria-pressed', x.dataset.view === 'mob' ? 'true' : 'false'); }); }
  }

  function selectTab(tab, focus){
    tabs.forEach(function(t){
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var d = demos[t.dataset.demo];
      d.classList.toggle('on', on);
      d.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    if(focus) tab.focus();
    if(wwdDesc){ wwdDesc.innerHTML = tab.querySelector('.wwd-body > span').innerHTML; }
    if(mobileWWD && tab.scrollIntoView && !focus){ var tl = tab.parentElement; tl.scrollTo({left: tab.offsetLeft - 20, behavior:'smooth'}); }
    onDemoShown(tab.dataset.demo);
    if(autoOn){
      // restart the progress bar animation
      var bar = tab.querySelector('.wwd-bar i');
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      clearTimeout(rotTimer);
      rotTimer = setTimeout(nextTab, ROT);
    }
  }
  function nextTab(){
    if(!autoOn || !inView){ return; }
    var i = tabs.findIndex(function(t){ return t.getAttribute('aria-selected') === 'true'; });
    selectTab(tabs[(i + 1) % tabs.length]);
  }
  function stopAuto(){
    autoOn = false; clearTimeout(rotTimer);
    if(wwd) wwd.classList.remove('auto');
  }
  tabs.forEach(function(t, idx){
    t.addEventListener('click', function(){ stopAuto(); selectTab(t); });
    t.addEventListener('keydown', function(e){
      var k = e.key, n = null;
      if(k === 'ArrowDown' || k === 'ArrowRight') n = tabs[(idx + 1) % tabs.length];
      if(k === 'ArrowUp' || k === 'ArrowLeft') n = tabs[(idx - 1 + tabs.length) % tabs.length];
      if(k === 'Home') n = tabs[0];
      if(k === 'End') n = tabs[tabs.length - 1];
      if(n){ e.preventDefault(); stopAuto(); selectTab(n, true); }
    });
  });
  var stage = document.querySelector('.wwd-stage');
  if(stage){ stage.addEventListener('pointerdown', stopAuto); }
  if(wwd && autoOn && 'IntersectionObserver' in window){
    wwd.style.setProperty('--rot', (ROT/1000) + 's');
    new IntersectionObserver(function(es){
      es.forEach(function(e){
        inView = e.isIntersecting;
        if(inView && autoOn){
          wwd.classList.add('auto');
          var cur = tabs.find(function(t){ return t.getAttribute('aria-selected') === 'true'; });
          selectTab(cur);
        } else {
          clearTimeout(rotTimer);
          wwd.classList.remove('auto');
        }
      });
    }, {threshold:0.35}).observe(wwd);
  }

  if(wwdDesc && tabs.length){ wwdDesc.innerHTML = tabs[0].querySelector('.wwd-body > span').innerHTML; }
  function onDemoShown(name){
    if(name === 'social') planWeek();
    if(name === 'ads') runTest();
    if(name === 'web') rebuild();
  }

  /* ---- Content demo: real reel + progress + tap to like ---- */
  var vid = document.getElementById('reelVid');
  var segs = document.querySelectorAll('#reelProg i');
  if(vid){
    /* Lazy-load the reel: only fetch the video when the services section scrolls near view */
    var loadVid = function(){
      if(vid.getAttribute('src')) return;
      vid.src = vid.getAttribute('data-src');
      if(!reduce){ var pr = vid.play(); if(pr && pr.catch) pr.catch(function(){}); }
    };
    if('IntersectionObserver' in window){
      var vio = new IntersectionObserver(function(es){
        es.forEach(function(en){ if(en.isIntersecting){ loadVid(); vio.disconnect(); } });
      }, {rootMargin:'300px 0px'});
      vio.observe(vid);
    } else { loadVid(); }
    vid.addEventListener('timeupdate', function(){
      var d = vid.duration || 12, part = d / segs.length;
      var idx = Math.min(segs.length - 1, Math.floor(vid.currentTime / part));
      var f = (vid.currentTime - idx * part) / part;
      segs.forEach(function(sg, k){ sg.style.setProperty('--p', k < idx ? 1 : (k === idx ? f : 0)); });
    });
  }
  var phone = document.getElementById('phone');
  var railHeart = document.getElementById('railHeart');
  var heartSvg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.5 1.1 4.2 2.3.7-1.2 2.1-2.3 4.2-2.3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  if(phone){
    phone.addEventListener('click', function(e){
      var r = phone.getBoundingClientRect();
      var x = e.clientX ? e.clientX - r.left : r.width/2;
      var y = e.clientY ? e.clientY - r.top : r.height/2;
      var h = document.createElement('span');
      h.className = 'heart'; h.innerHTML = heartSvg;
      h.style.left = x + 'px'; h.style.top = y + 'px';
      phone.appendChild(h);
      setTimeout(function(){ h.remove(); }, 950);
      railHeart.classList.remove('liked'); void railHeart.getBoundingClientRect(); railHeart.classList.add('liked');
    });
  }

  /* ---- Social demo: plan a week ---- */
  var slots = document.querySelectorAll('#cal .cal-slot');
  var ticks = document.querySelectorAll('#ticks .tick');
  var types = [['reel','Reel'],['carousel','Carousel'],['story','Story']];
  var tickTimers = [];
  function planWeek(){
    tickTimers.forEach(clearTimeout); tickTimers = [];
    ticks.forEach(function(t){ t.classList.remove('ok'); });
    slots.forEach(function(s, i){
      var pick = (i % 2 === 0) ? types[0] : types[1 + Math.floor(Math.random() * 2)];
      if(Math.random() < 0.25) pick = types[Math.floor(Math.random() * 3)];
      s.innerHTML = '<span class="chip ' + pick[0] + '" style="--d:' + (i * 0.09) + 's">' + pick[1] + '</span>';
      var c = s.firstChild; void c.offsetWidth; c.classList.add('in');
    });
    ticks.forEach(function(t, i){
      tickTimers.push(setTimeout(function(){ t.classList.add('ok'); }, reduce ? 0 : 900 + i * 450));
    });
  }
  var planBtn = document.getElementById('planBtn');
  if(planBtn){ planBtn.addEventListener('click', function(){ stopAuto(); planWeek(); }); }
  if(slots.length) planWeek();

  /* ---- Ads demo: A/B test ---- */
  var abA = document.getElementById('abA'), abB = document.getElementById('abB');
  var abTimer = null;
  function runTest(){
    if(!abA) return;
    clearTimeout(abTimer);
    [abA, abB].forEach(function(c){
      c.classList.remove('win','lose');
      c.querySelector('.ab-verdict').textContent = '';
      c.querySelector('.ab-bar i').style.width = '0';
    });
    var a = 35 + Math.random() * 60, b = 35 + Math.random() * 60;
    if(Math.abs(a - b) < 12){ b = a > 60 ? a - 22 : a + 22; }
    setTimeout(function(){
      abA.querySelector('.ab-bar i').style.width = a + '%';
      abB.querySelector('.ab-bar i').style.width = b + '%';
    }, 120);
    abTimer = setTimeout(function(){
      var win = a > b ? abA : abB, lose = a > b ? abB : abA;
      win.classList.add('win'); win.querySelector('.ab-verdict').textContent = 'Scale budget ↑';
      lose.classList.add('lose'); lose.querySelector('.ab-verdict').textContent = 'Cut';
    }, reduce ? 150 : 1800);
  }
  var abRun = document.getElementById('abRun');
  if(abRun){ abRun.addEventListener('click', function(){ stopAuto(); runTest(); }); }
  runTest();

  /* ---- Web demo: build + desktop/mobile ---- */
  var browser = document.getElementById('browser');
  function rebuild(){
    if(!browser) return;
    browser.classList.remove('build'); void browser.offsetWidth; browser.classList.add('build');
  }
  document.querySelectorAll('.seg button').forEach(function(b){
    b.addEventListener('click', function(){
      stopAuto();
      document.querySelectorAll('.seg button').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      browser.classList.toggle('mob', b.dataset.view === 'mob');
      rebuild();
    });
  });

  /* ---- Packages: plan builder ---- */
  var needs = Array.prototype.slice.call(document.querySelectorAll('.need'));
  var tkts = Array.prototype.slice.call(document.querySelectorAll('.tkt'));
  var planName = document.getElementById('planName');
  var planSend = document.getElementById('planSend');
  var NAMES = {std:'Standard', prem:'Premium', web:'Website Creation', care:'Website Management'};
  function updatePlan(){
    var on = needs.filter(function(b){ return b.getAttribute('aria-pressed') === 'true'; });
    var has = {};
    on.forEach(function(b){ has[b.dataset.pkg] = true; });
    var picks = [];
    if(has.prem) picks.push('prem'); else if(has.std) picks.push('std');
    if(has.web) picks.push('web');
    if(has.care) picks.push('care');
    tkts.forEach(function(t){
      var m = picks.indexOf(t.dataset.id) > -1;
      t.classList.toggle('match', m);
      t.classList.toggle('dim', picks.length > 0 && !m);
      t.querySelector('details').open = m;
    });
    var planLbl = document.getElementById('planLbl');
    if(!picks.length){
      // default state: Premium recommended, nothing faded
      tkts.forEach(function(t){
        var p = t.dataset.id === 'prem';
        t.classList.toggle('match', p); t.classList.remove('dim');
        t.querySelector('details').open = p;
      });
      planLbl.textContent = 'Most picked';
      planName.textContent = 'Premium';
      planSend.classList.remove('off'); planSend.removeAttribute('aria-disabled');
      planSend.href = 'https://wa.me/923022222667?text=' + encodeURIComponent("Hi Monetize Studio! I'm interested in the Premium plan.");
      return;
    }
    planLbl.textContent = 'Your plan';
    var label = picks.map(function(p){ return NAMES[p]; }).join(' + ');
    planName.textContent = label;
    planSend.classList.remove('off');
    planSend.removeAttribute('aria-disabled');
    var list = on.map(function(b){ return b.textContent.trim(); }).join(', ');
    var msg = 'Hi Monetize Studio! I\'m interested in the ' + label + ' plan. What I need: ' + list + '.';
    planSend.href = 'https://wa.me/923022222667?text=' + encodeURIComponent(msg);
  }
  needs.forEach(function(b){
    b.addEventListener('click', function(){
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      updatePlan();
    });
  });
  if(needs.length) updatePlan();

  /* ---- Why us: flip switch ---- */
  var sw = document.getElementById('vsSwitch');
  var vs = document.querySelector('.vs');
  if(sw){
    sw.addEventListener('click', function(){
      var on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      vs.classList.toggle('them', on);
      document.querySelectorAll('.face.front').forEach(function(f){ f.setAttribute('aria-hidden', on ? 'true' : 'false'); });
      document.querySelectorAll('.face.back').forEach(function(f){ f.setAttribute('aria-hidden', on ? 'false' : 'true'); });
    });
  }
})();
