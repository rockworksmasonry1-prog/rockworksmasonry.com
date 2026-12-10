
// Rock Works site JS: nav, pending-photo swap, estimate form, scroll reveal,
// animated counters, before/after pairing, header shadow.
document.addEventListener('DOMContentLoaded',function(){
  var reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile nav
  var t=document.querySelector('.nav-toggle'),n=document.querySelector('.main-nav');
  if(t&&n){
    t.addEventListener('click',function(){
      var open=n.classList.toggle('open');
      t.setAttribute('aria-expanded',open?'true':'false');
    });
    n.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){n.classList.remove('open');});
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'){n.classList.remove('open');}
    });
  }

  // Header shadow once scrolled
  var header=document.querySelector('.site-header');
  function onScroll(){if(header){header.classList.toggle('scrolled',window.scrollY>8);}}
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  // Before / after pairing: two consecutive figures captioned "before:" then
  // "after:" become a side-by-side comparison (labels added by CSS).
  var figs=Array.prototype.slice.call(document.querySelectorAll('main figure'));
  for(var i=0;i<figs.length-1;i++){
    var c1=figs[i].querySelector('figcaption'),c2=figs[i+1].querySelector('figcaption');
    if(!c1||!c2){continue;}
    var t1=c1.textContent.toLowerCase(),t2=c2.textContent.toLowerCase();
    if(t1.indexOf('before:')!==-1&&t2.indexOf('after:')!==-1){
      var wrap=document.createElement('div');
      wrap.className='before-after';
      var parent=figs[i].parentNode;
      parent.insertBefore(wrap,figs[i]);
      wrap.appendChild(figs[i]);
      wrap.appendChild(figs[i+1]);
      figs[i].classList.add('ba-before');
      figs[i+1].classList.add('ba-after');
      i++;
    }
  }

  // Photos that are not on disk yet: swap in a "photo coming soon" block.
  document.querySelectorAll('img[data-pending]').forEach(function(img){
    function swap(){
      var d=document.createElement('div');
      d.className='photo-pending';
      d.innerHTML='<b>Photo coming soon</b><span>'+img.alt+'</span>';
      img.replaceWith(d);
    }
    if(img.complete && img.naturalWidth===0){swap();}
    else{img.addEventListener('error',swap);}
  });

  // Scroll reveal: content is visible by default; JS adds .reveal and then
  // .in as elements enter view. Skipped entirely for reduced motion.
  if(!reduceMotion && 'IntersectionObserver' in window){
    var items=document.querySelectorAll(
      'main .card, main figure, main .step, main details.faq, main .answer,'+
      ' main .needs-john, main .photo-grid img, main h2, main .cta-band, .trust li');
    items.forEach(function(el){el.classList.add('reveal');});
    var ro=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){en.target.classList.add('in');ro.unobserve(en.target);}
      });
    },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    items.forEach(function(el,i){
      if(el.classList.contains('card')){el.style.transitionDelay=((i%3)*90)+'ms';}
      ro.observe(el);
    });
  }

  // Animated stat counters: <span data-count="4.3" data-decimals="1">4.3</span>
  document.querySelectorAll('[data-count]').forEach(function(el){
    var target=parseFloat(el.getAttribute('data-count'));
    var dec=parseInt(el.getAttribute('data-decimals')||'0',10);
    var suffix=el.getAttribute('data-suffix')||'';
    function fmt(v){return v.toFixed(dec)+suffix;}
    if(reduceMotion||!('IntersectionObserver' in window)){el.textContent=fmt(target);return;}
    var done=false;
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting&&!done){
          done=true;io.disconnect();
          var t0=null,dur=1400;
          function tick(ts){
            if(!t0){t0=ts;}
            var p=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-p,3);
            el.textContent=fmt(target*e);
            if(p<1){requestAnimationFrame(tick);}else{el.textContent=fmt(target);}
          }
          requestAnimationFrame(tick);
        }
      });
    },{threshold:.6});
    io.observe(el);
  });

  // Free-estimate form: no server backend yet (admin backend is a later
  // phase), so compose an email to Rock Works with the details filled in.
  var f=document.getElementById('estimate-form');
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();
    var g=function(id){var el=document.getElementById(id);return el?el.value:'';};
    var subject='Free estimate request - '+g('f-service')+' in '+g('f-town');
    var body='Name: '+g('f-name')+'%0D%0APhone: '+g('f-phone')+'%0D%0ATown: '+g('f-town')+
      '%0D%0AService: '+g('f-service')+'%0D%0A%0D%0A'+encodeURIComponent(g('f-notes'))+
      '%0D%0A%0D%0A(Photos: please attach them to this email, or text them to (716) 984-6848.)';
    window.location.href='mailto:rockworksmasonry@yahoo.com?subject='+encodeURIComponent(subject)+'&body='+body;
    var ok=document.getElementById('form-sent');
    if(ok){ok.style.display='block';}
  });}
});
