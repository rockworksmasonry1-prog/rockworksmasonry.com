// Rock Works site JS.
// 1) Layout (runs immediately, before first paint): page heroes, content bands,
//    service imagery, showcase, marquee. It only regroups and decorates the
//    generated HTML. Text, headings, links and JSON-LD are never changed, so
//    what search engines and AI crawlers read stays exactly as built.
// 2) Behaviour kept from the original build: mobile nav, header state,
//    before/after pairing, pending-photo swap, counters, estimate form.
// 3) Motion: GSAP + ScrollTrigger + Lenis from jsDelivr, loaded after the
//    page is usable. Reduced-motion visitors and failed loads get a still page.
(function(){
  var d=document,html=d.documentElement,body=d.body;
  var reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop=window.matchMedia('(min-width: 861px)').matches;
  var finePointer=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var path=location.pathname.replace(/index\.html$/,'');
  var isHome=path==='/'||path==='';
  html.classList.add('js');
  if(!reduceMotion){html.classList.add('mp');setTimeout(function(){html.classList.remove('mp');},2500);}
  else{html.classList.add('no-motion');}

  var IMG='/assets/img/',FB='/assets/facebook/';
  // Decorative photography per service (alt="" on purpose: these are visual
  // accents; each page's own content images keep their descriptive alt text).
  var SERVICE_IMG={
    'flagstone-patios':IMG+'flagstone-patio-with-fire-pit.jpg',
    'fire-pits':FB+'fire-boulders-flames.jpg',
    'outdoor-kitchens':IMG+'outdoor-kitchen-grill-island-umbrella.jpg',
    'paver-driveways':FB+'award-driveway-aerial-2.jpg',
    'stone-veneer':FB+'river-rock-veneer-home.jpg',
    'ponds-waterfalls':IMG+'pondless-waterfall.jpg',
    'fireplaces':FB+'interior-stone-fireplace.jpg',
    'stone-mailboxes-columns':IMG+'stone-mailbox.jpg',
    'restoration':IMG+'stone-steps-house-entry.jpg',
    'new-construction':IMG+'stone-columns-in-front-of-house.jpg',
    'chimney-repair':IMG+'chimney.jpg',
    'new-chimneys':FB+'chimney-under-construction.jpg',
    'before-after':FB+'june-2026-home-makeover-1.jpg'
  };
  var SECTION_IMG={
    'services':IMG+'flagstone-patio-with-landscape.jpg',
    'service-area':IMG+'patio-fire-pit-woods-1.jpg',
    'projects':FB+'award-driveway-aerial-2.jpg',
    'about':FB+'award-driveway-aerial-2.jpg',
    'contact':IMG+'flagstone-patio-walkway.jpg',
    'blog':IMG+'flagstone-walkway-house.jpg',
    'town':IMG+'patio-fire-pit-woods-1.jpg'
  };
  function el(tag,cls,htmlStr){var e=d.createElement(tag);if(cls){e.className=cls;}if(htmlStr){e.innerHTML=htmlStr;}return e;}
  function decoImg(src,cls){var i=el('img',cls||'');i.src=src;i.alt='';i.setAttribute('aria-hidden','true');i.decoding='async';return i;}
  function slugOf(href){return (href||'').replace(/^https?:\/\/[^/]+/,'').replace(/^\/|\/$/g,'').split('/')[0];}

  // Before & After gallery link in the main nav (after Projects)
  (function(){
    var nav=d.querySelector('.main-nav');if(!nav||nav.querySelector('a[href="/before-after/"]')){return;}
    var pj=nav.querySelector('a[href="/projects/"]');var a=el('a','','Before &amp; After');a.href='/before-after/';
    if(pj&&pj.nextSibling){nav.insertBefore(a,pj.nextSibling);}else{nav.appendChild(a);}
  })();
  var header=d.querySelector('.site-header');
  var main=d.querySelector('main');
  var wrap=main&&main.querySelector(':scope > .wrap');
  var hero=d.querySelector('.hero');

  /* ---------------- 1. LAYOUT ---------------- */
  if(main&&wrap){
    var seg=path.split('/').filter(Boolean);

    // Inner pages: build a cinematic page hero from the existing breadcrumb,
    // H1 and lead paragraph (moved, not copied, so there is still one H1).
    if(!hero){
      var crumbs=wrap.querySelector(':scope > .breadcrumbs');
      var h1=wrap.querySelector(':scope > h1');
      var lead=wrap.querySelector(':scope > p.lead');
      if(h1){
        var firstFig=wrap.querySelector('figure img:not([data-pending])');
        var key=seg[0]||'';
        var src=SERVICE_IMG[key]||(firstFig&&firstFig.getAttribute('src'))||
          SECTION_IMG[/-ny$/.test(key)?'town':key]||SECTION_IMG.services;
        var ph=el('section','page-hero');
        var media=el('div','ph-media');media.appendChild(decoImg(src));ph.appendChild(media);
        ph.appendChild(el('div','ph-grain'));
        var inner=el('div','ph-inner');
        if(crumbs){inner.appendChild(crumbs);}
        inner.appendChild(h1);
        if(lead){inner.appendChild(lead);}
        var upd=wrap.querySelector(':scope > .page-updated');if(upd){inner.appendChild(upd);}
        ph.appendChild(inner);
        main.parentNode.insertBefore(ph,main);
        body.classList.add('has-hero');
      }
    }else{
      body.classList.add('has-hero');
      var cue=el('div','scroll-cue','Scroll<i></i>');cue.setAttribute('aria-hidden','true');hero.appendChild(cue);
    }

    // Home: trust strip becomes an infinite marquee straight under the hero.
    var trust=wrap.querySelector('.trust');
    if(trust){
      var ul=trust.querySelector('ul');
      if(ul&&!reduceMotion){
        var track=el('div','mq-track');
        track.appendChild(ul);
        var clone=ul.cloneNode(true);clone.setAttribute('aria-hidden','true');
        clone.querySelectorAll('[data-count]').forEach(function(c){c.removeAttribute('data-count');});
        track.appendChild(clone);
        trust.appendChild(track);trust.classList.add('marquee');
      }
      main.insertBefore(trust,main.firstChild);
    }
    var hb=wrap.querySelector(':scope > .breadcrumbs');
    if(hb&&isHome){hb.remove();}

    // Group the flat content into bands, one per H2.
    var nodes=Array.prototype.slice.call(wrap.childNodes);
    var groups=[],cur={head:null,nodes:[]};
    nodes.forEach(function(n){
      if(n.nodeType===1&&n.tagName==='H2'){
        if(cur.head||cur.nodes.some(function(x){return x.nodeType===1;})){groups.push(cur);}
        cur={head:n,nodes:[]};
      }else{cur.nodes.push(n);}
    });
    groups.push(cur);

    var bands=[],firstH2Band=true,ctaBand=null;
    groups.forEach(function(g){
      var elems=g.nodes.filter(function(x){return x.nodeType===1;});
      if(!g.head&&!elems.length){return;}
      // the CTA lives inside the last group: lift it into its own band
      elems.forEach(function(x){
        if(x.classList.contains('cta-band')){ctaBand=x;}
      });
      g.nodes=g.nodes.filter(function(x){return x!==ctaBand;});
      elems=elems.filter(function(x){return x!==ctaBand;});
      if(!g.head&&!elems.length){return;}

      var sec=el('section','band'),inn=el('div','wrap inner');sec.appendChild(inn);
      var has=function(sel){return elems.some(function(x){return x.matches(sel)||x.querySelector(sel);});};
      var type='prose';
      if(!g.head){type='intro';}
      else if(has('.cards')&&has('.card img, .card [data-pending]')){type='showcase';}
      else if(has('.cards')){type='services';}
      else if(has('.steps')){type='process';}
      else if(has('details.faq')){type='faq';}
      else if(has('.town-list, .town-line')){type='towns';}
      else if(has('.award-collage')){type='award';}
      else if(elems.filter(function(x){return x.tagName==='FIGURE'&&/^\s*[^:]{0,40}before:/i.test((x.querySelector('figcaption')||{}).textContent||'');}).length){type='compare';}
      else if(elems.filter(function(x){return x.tagName==='P'&&x.firstElementChild&&x.firstElementChild.tagName==='STRONG'&&x.innerHTML.trim().indexOf('<strong>')===0;}).length>=3){type='pillars';}
      if(isHome&&type==='prose'&&firstH2Band){type='statement';}
      if(g.head){firstH2Band=false;}
      sec.classList.add('band--'+type);

      if(type==='prose'||type==='faq'){
        var bh=el('div','band-head');bh.appendChild(g.head);
        var bb=el('div','band-body');g.nodes.forEach(function(x){bb.appendChild(x);});
        inn.appendChild(bh);inn.appendChild(bb);
      }else if(type==='intro'||type==='statement'||type==='towns'){
        var b2=el('div','band-body');
        if(g.head){inn.appendChild(g.head);}
        g.nodes.forEach(function(x){b2.appendChild(x);});inn.appendChild(b2);
        if(type==='towns'){b2.style.maxWidth='none';}
      }else{
        var top=el('div','band-top');top.appendChild(g.head);
        var rest=[];
        g.nodes.forEach(function(x){
          if(x.nodeType===1&&x.tagName==='P'&&!rest.length&&type!=='pillars'){top.appendChild(x);}
          else{rest.push(x);}
        });
        inn.appendChild(top);
        if(type==='pillars'){
          var pil=el('div','pillars'),others=[];
          rest.forEach(function(x){
            if(x.nodeType===1&&x.tagName==='P'&&x.innerHTML.trim().indexOf('<strong>')===0){pil.appendChild(x);}
            else{others.push(x);}
          });
          var tb=el('div','band-body');others.forEach(function(x){tb.appendChild(x);});
          if(tb.children.length){top.appendChild(tb);}
          inn.appendChild(pil);
        }else{
          var b3=el('div','band-body band-wide');b3.style.maxWidth='none';
          rest.forEach(function(x){b3.appendChild(x);});inn.appendChild(b3);
        }
      }
      bands.push(sec);
    });

    // tones: alternate light / stone; showcase, process are dark
    var light=true;
    bands.forEach(function(b){
      if(b.classList.contains('band--showcase')||b.classList.contains('band--process')||b.classList.contains('band--compare')||b.classList.contains('band--award')){b.classList.add('tone-dark');light=true;return;}
      if(b.classList.contains('band--statement')||b.classList.contains('band--intro')){light=false;return;}
      if(!light){b.classList.add('tone-stone');}
      light=!light;
    });

    bands.forEach(function(b){main.appendChild(b);});
    wrap.remove();

    // Home: full-bleed cinematic image after the statement
    if(isHome){
      var st=main.querySelector('.band--statement');
      if(st){
        var ib=el('section','band band--image');ib.setAttribute('aria-hidden','true');
        var fr=el('div','bi-frame');fr.appendChild(decoImg(IMG+'patio-fire-pit-dusk-pool.jpg'));ib.appendChild(fr);
        ib.appendChild(el('div','bi-cap','Built for every summer.<br>Built through every winter.'));
        st.parentNode.insertBefore(ib,st.nextSibling);
      }
    }

    // Services grid: photography, numbering
    main.querySelectorAll('.band--services .card').forEach(function(c,i){
      var a=c.querySelector('a[href]');var s=a&&slugOf(a.getAttribute('href'));
      var src=SERVICE_IMG[s]||SECTION_IMG.services;
      c.insertBefore(decoImg(src,'card-img'),c.firstChild);
      var n=el('span','card-num',(i+1<10?'0':'')+(i+1));n.setAttribute('aria-hidden','true');c.appendChild(n);
      c.querySelector('.card-img').loading='lazy';
    });

    // Showcase: wrap images, build a horizontal track
    main.querySelectorAll('.band--showcase').forEach(function(b){
      var cards=b.querySelector('.cards');if(!cards){return;}
      cards.querySelectorAll('.card > img').forEach(function(im){var m=el('div','card-media');im.parentNode.insertBefore(m,im);m.appendChild(im);});
      var vp=el('div','showcase-viewport');cards.parentNode.insertBefore(vp,cards);vp.appendChild(cards);cards.classList.add('showcase-track');
      var pr=el('div','showcase-progress','<i></i>');vp.parentNode.insertBefore(pr,vp.nextSibling);
    });

    // Process line
    main.querySelectorAll('.band--process .steps').forEach(function(s){s.insertBefore(el('span','line'),s.firstChild);});

    // CTA band: own full-bleed section with a photo behind it
    if(ctaBand){
      var cb=el('section','band band--cta');cb.appendChild(ctaBand);main.appendChild(cb);
      var cm=el('div','cta-media');cm.appendChild(decoImg(FB+'fire-boulders-flames.jpg'));cm.querySelector('img').loading='lazy';
      ctaBand.insertBefore(cm,ctaBand.firstChild);
    }

    // Figures: frame for clip/parallax
    main.querySelectorAll('figure > img').forEach(function(im){
      var f=el('div','fig-frame');im.parentNode.insertBefore(f,im);f.appendChild(im);
    });
  }

  // Footer: giant outlined wordmark
  var foot=d.querySelector('.site-footer');
  if(foot){
    var g=el('span','footer-giant','Rock Works');g.setAttribute('aria-hidden','true');
    var cr=foot.querySelector('.copyright');foot.insertBefore(g,cr);
  }
  // Buttons get an arrow
  d.querySelectorAll('a.btn:not(.btn-outline)').forEach(function(b){
    if(!b.querySelector('.arr')){var s=el('span','arr','&rarr;');s.setAttribute('aria-hidden','true');b.appendChild(s);}
  });

  /* ---------------- 2. BEHAVIOUR (from the original build) ---------------- */
  var t=d.querySelector('.nav-toggle'),n=d.querySelector('.main-nav');
  if(t&&n){
    t.addEventListener('click',function(){
      var open=n.classList.toggle('open');
      t.setAttribute('aria-expanded',open?'true':'false');
      if(header){header.classList.toggle('menu-open',open);}
    });
    n.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){n.classList.remove('open');if(header){header.classList.remove('menu-open');}});
    });
    d.addEventListener('keydown',function(e){
      if(e.key==='Escape'){n.classList.remove('open');if(header){header.classList.remove('menu-open');}t.setAttribute('aria-expanded','false');}
    });
  }

  var lastY=0;
  function onScroll(){
    if(!header){return;}
    var y=window.scrollY;
    header.classList.toggle('scrolled',y>40);
    lastY=y;
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  // Before / after: consecutive figures captioned "before:" then "after:"
  // become a drag-to-compare slider (keyboard accessible via a range input).
  // The figures and captions stay in the page; the slider sits above them.
  var figs=Array.prototype.slice.call(d.querySelectorAll('main figure'));
  for(var i=0;i<figs.length-1;i++){
    var c1=figs[i].querySelector('figcaption'),c2=figs[i+1].querySelector('figcaption');
    if(!c1||!c2){continue;}
    var t1=c1.textContent.toLowerCase(),t2=c2.textContent.toLowerCase();
    if(t1.indexOf('before:')!==-1&&t2.indexOf('after:')!==-1){
      var bi=figs[i].querySelector('img'),ai=figs[i+1].querySelector('img');
      var w=el('div','ba');
      var sl=el('div','ba-slider');
      var bImg=bi.cloneNode();bImg.className='ba-img ba-img-before';bImg.removeAttribute('data-pending');
      var aWrap=el('div','ba-after');var aImg=ai.cloneNode();aImg.className='ba-img';aImg.removeAttribute('data-pending');aImg.alt='';
      aWrap.appendChild(aImg);sl.appendChild(bImg);sl.appendChild(aWrap);
      sl.insertBefore(el('span','ba-tag ba-tag-b','Before'),aWrap);aWrap.appendChild(el('span','ba-tag ba-tag-a','After'));
      var handle=el('div','ba-handle','<i></i><b aria-hidden="true">&larr; &rarr;</b>');sl.appendChild(handle);
      var rng=el('input','ba-range');rng.type='range';rng.min=0;rng.max=100;rng.value=50;rng.setAttribute('aria-label','Drag to compare before and after');
      sl.appendChild(rng);
      var caps=el('div','ba-caps');
      figs[i].parentNode.insertBefore(w,figs[i]);
      w.appendChild(sl);w.appendChild(caps);caps.appendChild(figs[i]);caps.appendChild(figs[i+1]);
      figs[i].classList.add('ba-src');figs[i+1].classList.add('ba-src');
      (function(sl,rng){
        function setPos(v){sl.style.setProperty('--pos',v+'%');}
        rng.addEventListener('input',function(){sl.classList.add('touched');setPos(rng.value);});
        setPos(50);
        sl.baSet=function(v){rng.value=v;setPos(v);};
      })(sl,rng);
      [bImg,aImg].forEach(function(im){
        im.addEventListener('error',function(){
          if(!w.isConnected||w.classList.contains('ba-missing')){return;}
          w.classList.add('ba-missing');
          sl.replaceWith(el('div','photo-pending','<b>Before &amp; after photos coming soon</b><span>Drag-to-compare slider appears here once the June 2026 photos are uploaded.</span>'));
        });
      });
      i++;
    }
  }

  // Award band (About): giant outlined year behind the collage
  d.querySelectorAll('.award-collage').forEach(function(c){
    var bd=c.closest('.band'),tp=bd&&bd.querySelector('.band-top'),fp=bd&&bd.querySelector('.band-body > p');if(tp&&fp){tp.appendChild(fp);}
    var y=el('div','ac-year','2026');y.setAttribute('aria-hidden','true');c.insertBefore(y,c.firstChild);
    var st=el('div','ac-stat','<b>220+</b><span>entries &middot; Best Driveway Finalist</span>');st.setAttribute('aria-hidden','true');c.appendChild(st);
  });

  // Compare bands (Before & After page): chapter numbers + giant word that flips
  d.querySelectorAll('.band--compare').forEach(function(b,i){
    var top=b.querySelector('.band-top');
    if(top){top.insertBefore(el('span','cmp-num',(i<9?'0':'')+(i+1)+' / '+(d.querySelectorAll('.band--compare').length<10?'0':'')+d.querySelectorAll('.band--compare').length),top.firstChild);}
    var fp=b.querySelector('.band-body > p');if(top&&fp&&b.querySelector('.band-body > .ba')&&fp.compareDocumentPosition(b.querySelector('.band-body > .ba'))&4){top.appendChild(fp);}
    var ba=b.querySelector('.ba');
    if(ba){var sl0=ba.querySelector('.ba-slider'),aw=sl0&&sl0.querySelector('.ba-after');
      if(sl0&&aw){var wb=el('span','cmp-word cmp-b','Before'),wa=el('span','cmp-word cmp-a','After');
        wb.setAttribute('aria-hidden','true');wa.setAttribute('aria-hidden','true');sl0.insertBefore(wb,aw);aw.appendChild(wa);}}
  });

  // Photos not on disk yet: swap in a "photo coming soon" block.
  d.querySelectorAll('img[data-pending]').forEach(function(img){
    function swap(){
      if(img.closest('.hero')){img.closest('.hero').classList.add('hero-nophoto');return;}
      if(img.closest('.ba-src')){img.closest('.ba-src').querySelector('.fig-frame, img').style.display='none';return;}
      var x=d.createElement('div');x.className='photo-pending';
      x.innerHTML='<b>Photo coming soon</b><span>'+img.alt+'</span>';img.replaceWith(x);
    }
    if(img.complete&&img.naturalWidth===0){swap();}else{img.addEventListener('error',swap);}
  });

  // Animated stat counters: <span data-count="4.3" data-decimals="1">4.3</span>
  d.querySelectorAll('[data-count]').forEach(function(c){
    var target=parseFloat(c.getAttribute('data-count'));
    var dec=parseInt(c.getAttribute('data-decimals')||'0',10);
    var suffix=c.getAttribute('data-suffix')||'';
    function fmt(v){return v.toFixed(dec)+suffix;}
    if(reduceMotion||!('IntersectionObserver' in window)){c.textContent=fmt(target);return;}
    var done=false;
    var io=new IntersectionObserver(function(es){es.forEach(function(en){
      if(en.isIntersecting&&!done){
        done=true;io.disconnect();var t0=null,dur=1600,from=target>1000?target-40:0;
        (function tick(ts){if(!t0){t0=ts;}var p=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-p,3);
          c.textContent=fmt(from+(target-from)*e);if(p<1){requestAnimationFrame(tick);}else{c.textContent=fmt(target);}})(performance.now());
      }
    });},{threshold:.6});
    io.observe(c);
  });

  // Free-estimate form: no server backend yet (admin backend is a later
  // phase), so compose an email to Rock Works with the details filled in.
  var f=d.getElementById('estimate-form');
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();
    var gv=function(id){var x=d.getElementById(id);return x?x.value:'';};
    var subject='Free estimate request - '+gv('f-service')+' in '+gv('f-town');
    var bodyTxt='Name: '+gv('f-name')+'%0D%0APhone: '+gv('f-phone')+'%0D%0ATown: '+gv('f-town')+
      '%0D%0AService: '+gv('f-service')+'%0D%0A%0D%0A'+encodeURIComponent(gv('f-notes'))+
      '%0D%0A%0D%0A(Photos: please attach them to this email, or text them to (716) 984-6848.)';
    window.location.href='mailto:rockworksmasonry@yahoo.com?subject='+encodeURIComponent(subject)+'&body='+bodyTxt;
    var ok=d.getElementById('form-sent');if(ok){ok.style.display='block';}
  });}

  /* ---------------- 3. MOTION ---------------- */
  if(reduceMotion){return;}

  // Page transitions. Browsers with cross-document View Transitions get the
  // CSS version in style.css (no JS, no delay). Others get a curtain that
  // wipes up on the way out.
  if(!('onpagereveal' in window)){
    d.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href]');
      if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey){return;}
      var href=a.getAttribute('href');
      if(!href||a.target==='_blank'||a.hasAttribute('download')||/^(#|tel:|mailto:|sms:|javascript:)/i.test(href)){return;}
      var u=new URL(a.href,location.href);
      if(u.origin!==location.origin||(u.pathname===location.pathname&&u.hash)){return;}
      e.preventDefault();
      var cu=el('div','pt-curtain','<span>Rock Works</span>');body.appendChild(cu);
      requestAnimationFrame(function(){cu.classList.add('in');});
      setTimeout(function(){location.href=u.href;},620);
    });
    window.addEventListener('pageshow',function(e){if(e.persisted){d.querySelectorAll('.pt-curtain').forEach(function(c){c.remove();});}});
  }

  function splitWords(root){
    if(!root||root.dataset.split){return [];}
    root.dataset.split='1';
    var out=[];
    (function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(ch){
        if(ch.nodeType===3){
          var parts=ch.textContent.split(/(\s+)/),frag=d.createDocumentFragment();
          parts.forEach(function(p){
            if(!p){return;}
            if(/^\s+$/.test(p)){frag.appendChild(d.createTextNode(p));return;}
            var o=el('span','w'),ii=el('span','wi');ii.textContent=p;o.appendChild(ii);frag.appendChild(o);out.push(ii);
          });
          node.replaceChild(frag,ch);
        }else if(ch.nodeType===1&&ch.tagName!=='BR'){walk(ch);}
      });
    })(root);
    return out;
  }

  function fallbackReveal(){
    html.classList.remove('mp');
    if(!('IntersectionObserver' in window)){return;}
    var items=d.querySelectorAll('main h2, .band-body > *, .band--services .card, .band--showcase .card, .pillars p, .band--process .step, details.faq');
    items.forEach(function(x){x.classList.add('reveal');});
    var ro=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');ro.unobserve(en.target);}});},{threshold:.12});
    items.forEach(function(x){ro.observe(x);});
  }

  function load(src){return new Promise(function(res,rej){var s=d.createElement('script');s.src=src;s.async=true;s.onload=res;s.onerror=rej;d.head.appendChild(s);});}
  var CDN='https://cdn.jsdelivr.net/npm/';
  load(CDN+'gsap@3.12.5/dist/gsap.min.js')
    .then(function(){return Promise.all([load(CDN+'gsap@3.12.5/dist/ScrollTrigger.min.js'),desktop?load(CDN+'lenis@1.1.13/dist/lenis.min.js').catch(function(){}):null]);})
    .then(initMotion)
    .catch(fallbackReveal);

  function initMotion(){
    var gsap=window.gsap,ST=window.ScrollTrigger;
    if(!gsap||!ST){fallbackReveal();return;}
    gsap.registerPlugin(ST);
    var E='expo.out';

    // Smooth scroll (desktop only)
    if(desktop&&window.Lenis){
      var lenis=new window.Lenis({lerp:.09,smoothWheel:true});
      lenis.on('scroll',ST.update);
      gsap.ticker.add(function(time){lenis.raf(time*1000);});
      gsap.ticker.lagSmoothing(0);
      html.classList.add('lenis');
      d.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var tg=d.querySelector(a.getAttribute('href'));if(tg){e.preventDefault();lenis.scrollTo(tg,{offset:-90});}});});
    }

    // Scroll progress bar
    var bar=el('div','scroll-bar');body.appendChild(bar);
    gsap.to(bar,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});

    // ---- Home hero intro + scroll
    if(hero){
      var hImg=hero.querySelector('.hero-media img');
      var hWords=splitWords(hero.querySelector('h1'));
      var tl=gsap.timeline({defaults:{ease:E}});
      if(hImg){tl.fromTo(hImg,{scale:1.35,clipPath:'inset(18% 22% 18% 22%)'},{scale:1,clipPath:'inset(0% 0% 0% 0%)',duration:2,ease:'expo.inOut'},0);}
      tl.from('.hero-eyebrow',{y:30,opacity:0,duration:1.1},0.9)
        .from(hWords,{yPercent:115,duration:1.3,stagger:.06},1.0)
        .from('.hero-actions > *',{y:30,opacity:0,duration:1,stagger:.1},1.4)
        .from('.scroll-cue',{opacity:0,duration:1},1.8);
      gsap.set(['.hero-eyebrow','.hero h1','.hero-actions'],{opacity:1});
      if(hImg){gsap.to(hero.querySelector('.hero-media'),{yPercent:22,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});}
      gsap.to('.hero-inner',{y:-90,opacity:0,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom 20%',scrub:true}});
    }

    // ---- Inner page hero
    var ph=d.querySelector('.page-hero');
    if(ph){
      var pImg=ph.querySelector('.ph-media img');
      var pWords=splitWords(ph.querySelector('h1'));
      gsap.set(['.page-hero h1','.page-hero .lead','.page-hero .breadcrumbs'],{opacity:1});
      var pt=gsap.timeline({defaults:{ease:E}});
      if(pImg){pt.fromTo(pImg,{scale:1.25,opacity:0},{scale:1,opacity:.62,duration:2.2},0);}
      pt.from('.page-hero .breadcrumbs',{y:20,opacity:0,duration:1},.2)
        .from(pWords,{yPercent:115,duration:1.2,stagger:.045},.3)
        .from('.page-hero .lead',{y:30,opacity:0,duration:1.1},.8);
      if(pImg){gsap.to(pImg,{yPercent:-12,ease:'none',scrollTrigger:{trigger:ph,start:'top top',end:'bottom top',scrub:true}});}
      gsap.to('.page-hero .ph-inner',{y:-60,opacity:.2,ease:'none',scrollTrigger:{trigger:ph,start:'top top',end:'bottom top',scrub:true}});
    }

    // ---- Section headings: masked word rise
    d.querySelectorAll('main h2').forEach(function(h){
      if(h.closest('.band--statement')){return;}
      var ws=splitWords(h);gsap.set(h,{opacity:1});
      gsap.from(ws,{yPercent:115,duration:1.2,ease:E,stagger:.05,scrollTrigger:{trigger:h,start:'top 88%'}});
    });

    // ---- Statement: words light up as you scroll
    var st=d.querySelector('.band--statement');
    if(st){
      var sh=st.querySelector('h2');gsap.set(sh,{opacity:1});
      gsap.from(sh,{x:-30,opacity:0,duration:1,ease:E,scrollTrigger:{trigger:sh,start:'top 85%'}});
      var firstP=st.querySelector('.band-body > p');
      if(firstP){
        var sw=splitWords(firstP);
        gsap.set(st.querySelectorAll('.band-body > *'),{opacity:1});
        gsap.fromTo(sw,{opacity:.12},{opacity:1,ease:'none',stagger:.1,scrollTrigger:{trigger:firstP,start:'top 80%',end:'bottom 45%',scrub:true}});
      }
      st.querySelectorAll('.band-body > *:not(:first-child)').forEach(function(x){
        gsap.from(x,{y:40,opacity:0,duration:1.2,ease:E,scrollTrigger:{trigger:x,start:'top 88%'}});
      });
    }

    // ---- Cinematic image band: frame opens up as it scrolls in
    d.querySelectorAll('.band--image').forEach(function(b){
      var fr=b.querySelector('.bi-frame'),im=b.querySelector('img'),cap=b.querySelector('.bi-cap');
      gsap.fromTo(fr,{clipPath:'inset(14% 18% 14% 18%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:b,start:'top bottom',end:'top 15%',scrub:true}});
      gsap.fromTo(im,{scale:1.3,yPercent:-8},{scale:1,yPercent:0,ease:'none',scrollTrigger:{trigger:b,start:'top bottom',end:'bottom top',scrub:true}});
      if(cap){var cw=splitWords(cap);gsap.from(cw,{yPercent:115,duration:1.2,ease:E,stagger:.04,scrollTrigger:{trigger:b,start:'top 30%'}});}
    });

    // ---- Body copy: staggered rise
    d.querySelectorAll('.band:not(.band--statement) .band-body').forEach(function(bb){
      var kids=Array.prototype.filter.call(bb.children,function(k){return !k.classList.contains('cards');});
      gsap.set(bb.children,{opacity:1});
      ST.batch(kids,{start:'top 90%',once:true,onEnter:function(batch){
        gsap.fromTo(batch,{y:46,opacity:0},{y:0,opacity:1,duration:1.2,ease:E,stagger:.08,overwrite:true});
      }});
    });

    // ---- Figures: clip wipe + inner parallax
    d.querySelectorAll('main .fig-frame').forEach(function(f){
      if(f.closest('.award-collage')){return;}
      var im=f.querySelector('img');
      gsap.fromTo(f,{clipPath:'inset(100% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.6,ease:'expo.inOut',scrollTrigger:{trigger:f,start:'top 85%'}});
      gsap.fromTo(im,{scale:1.25},{scale:1.05,ease:'none',scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}});
    });

    // ---- Award collage (About): photos arrive one by one at different
    // speeds, the plaque tilts into place, the year slides behind them
    d.querySelectorAll('.award-collage').forEach(function(c){
      var team=c.querySelector('.ac-team .fig-frame'),plq=c.querySelector('.ac-plaque'),drv=c.querySelector('.ac-drive .fig-frame'),yr=c.querySelector('.ac-year'),stat=c.querySelector('.ac-stat');
      var tl=gsap.timeline({scrollTrigger:{trigger:c,start:'top 75%'}});
      if(team){tl.fromTo(team,{clipPath:'inset(100% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'expo.inOut'},0)
        .fromTo(team.querySelector('img'),{scale:1.3},{scale:1,duration:2,ease:'expo.out'},0);}
      if(drv){tl.fromTo(drv,{clipPath:'inset(0% 0% 0% 100%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'expo.inOut'},.25);}
      if(plq){tl.fromTo(plq,{y:120,rotate:-9,opacity:0},{y:0,rotate:-3,opacity:1,duration:1.6,ease:'expo.out'},.5);}
      if(stat){tl.fromTo(stat,{y:40,opacity:0},{y:0,opacity:1,duration:1.2,ease:'expo.out'},.9);}
      if(desktop){
        if(plq){gsap.to(plq,{yPercent:-22,rotate:2,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}});}
        if(team){gsap.fromTo(team.querySelector('img'),{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}});}
        if(yr){gsap.fromTo(yr,{xPercent:12},{xPercent:-18,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}});}
      }
    });

    // ---- Service cards: staggered clip reveal
    var sc=d.querySelectorAll('.band--services .card');
    if(sc.length){
      gsap.set(sc,{opacity:1});
      ST.batch(sc,{start:'top 90%',once:true,onEnter:function(batch){
        gsap.fromTo(batch,{clipPath:'inset(100% 0% 0% 0%)',y:60},{clipPath:'inset(0% 0% 0% 0%)',y:0,duration:1.4,ease:'expo.out',stagger:.12});
        batch.forEach(function(c){var im=c.querySelector('.card-img');if(im){gsap.fromTo(im,{scale:1.4},{scale:1.04,duration:1.8,ease:E});}});
      }});
    }

    // ---- Showcase: pinned horizontal scroll on desktop
    d.querySelectorAll('.band--showcase').forEach(function(b){
      var track=b.querySelector('.showcase-track'),cards=b.querySelectorAll('.card');
      gsap.set(cards,{opacity:1});
      var prog=b.querySelector('.showcase-progress i');
      if(desktop&&track){
        var dist=function(){return Math.max(0,track.scrollWidth-b.querySelector('.inner').clientWidth);};
        if(dist()>40){
          gsap.to(track,{x:function(){return -dist();},ease:'none',scrollTrigger:{trigger:b,start:'top top',end:function(){return '+='+dist();},pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1,
            onUpdate:function(s){if(prog){prog.style.transform='scaleX('+s.progress+')';}}}});
        }
      }
      gsap.from(cards,{y:80,opacity:0,duration:1.4,ease:E,stagger:.12,scrollTrigger:{trigger:b,start:'top 75%'}});
    });

    // ---- Pillars
    var pl=d.querySelectorAll('.pillars p');
    if(pl.length){gsap.set(pl,{opacity:1});gsap.from(pl,{y:60,opacity:0,duration:1.3,ease:E,stagger:.12,scrollTrigger:{trigger:'.pillars',start:'top 80%'}});}

    // ---- Process: line draws, steps follow
    d.querySelectorAll('.band--process').forEach(function(b){
      var steps=b.querySelectorAll('.step'),line=b.querySelector('.steps .line');gsap.set(steps,{opacity:1});
      if(line){gsap.fromTo(line,{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:b.querySelector('.steps'),start:'top 80%',end:'bottom 55%',scrub:true}});}
      gsap.from(steps,{y:70,opacity:0,duration:1.3,ease:E,stagger:.15,scrollTrigger:{trigger:b.querySelector('.steps'),start:'top 80%'}});
    });

    // ---- Before/after.
    // Before & After page (desktop): each pair pins full-screen and the
    // scroll itself drags the wipe from before to after, the giant word
    // flips, and the frame opens up. Elsewhere: an automatic sweep.
    d.querySelectorAll('.ba-slider').forEach(function(sl){
      var band=sl.closest('.band--compare'),o={v:100};
      // Labels live inside their own photo layer, so they wipe with it and
      // always match what is on screen, whether scrolled or dragged.
      function paint(){if(!sl.classList.contains('touched')){sl.baSet(o.v);}}
      if(band&&desktop){
        gsap.timeline({scrollTrigger:{trigger:band,start:'top top',end:'+=170%',pin:true,scrub:.6,anticipatePin:1},onUpdate:paint})
          .fromTo(sl,{clipPath:'inset(9% 14% 9% 14% round 2px)',scale:.94},{clipPath:'inset(0% 0% 0% 0% round 2px)',scale:1,duration:.5,ease:'power2.out'},0)
          .fromTo(sl.querySelectorAll('.ba-img'),{scale:1.16},{scale:1,duration:1.6,ease:'none'},0)
          .to(o,{v:0,duration:1.1,ease:'power1.inOut'},.35)
          .to({},{duration:.25});
        paint();
      }else{
        gsap.timeline({scrollTrigger:{trigger:sl,start:'top 70%'},onUpdate:paint})
          .fromTo(sl,{clipPath:'inset(8% 8% 8% 8%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.2,ease:'expo.out'},0)
          .to(o,{v:6,duration:1.3,ease:'power2.inOut'},.3)
          .to(o,{v:50,duration:1.1,ease:'expo.out'});
      }
    });

    // ---- FAQ rows
    var fq=d.querySelectorAll('details.faq');
    if(fq.length){gsap.set(fq,{opacity:1});ST.batch(fq,{start:'top 92%',once:true,onEnter:function(bt){gsap.fromTo(bt,{y:30,opacity:0},{y:0,opacity:1,duration:1,ease:E,stagger:.07});}});}

    // ---- CTA: background drift + giant phone
    d.querySelectorAll('.band--cta').forEach(function(b){
      var cm=b.querySelector('.cta-media');
      if(cm){gsap.fromTo(cm,{yPercent:-10},{yPercent:10,ease:'none',scrollTrigger:{trigger:b,start:'top bottom',end:'bottom top',scrub:true}});}
      var pb=b.querySelector('.phone-big');
      if(pb){gsap.from(pb,{scale:.85,opacity:0,duration:1.6,ease:E,scrollTrigger:{trigger:pb,start:'top 90%'}});}
    });

    // ---- Footer wordmark slides
    var fg=d.querySelector('.footer-giant');
    if(fg){gsap.fromTo(fg,{xPercent:12},{xPercent:-6,ease:'none',scrollTrigger:{trigger:fg,start:'top bottom',end:'bottom bottom',scrub:true}});}

    // ---- Magnetic buttons + cursor (fine pointers only)
    if(finePointer&&desktop){
      d.querySelectorAll('.btn, .header-phone, .band--services a.more').forEach(function(btn){
        var xTo=gsap.quickTo(btn,'x',{duration:.6,ease:'power3'}),yTo=gsap.quickTo(btn,'y',{duration:.6,ease:'power3'});
        btn.addEventListener('mousemove',function(e){var r=btn.getBoundingClientRect();xTo((e.clientX-r.left-r.width/2)*.28);yTo((e.clientY-r.top-r.height/2)*.38);});
        btn.addEventListener('mouseleave',function(){xTo(0);yTo(0);});
      });
      var cur=el('div','cursor','<span>View</span>');cur.setAttribute('aria-hidden','true');body.appendChild(cur);
      var cx=gsap.quickTo(cur,'x',{duration:.35,ease:'power3'}),cy=gsap.quickTo(cur,'y',{duration:.35,ease:'power3'});
      window.addEventListener('mousemove',function(e){cur.classList.add('on');cx(e.clientX);cy(e.clientY);},{passive:true});
      d.addEventListener('mouseleave',function(){cur.classList.remove('on');});
      d.querySelectorAll('.band--services .card, .band--showcase .card, .photo-grid img').forEach(function(c){
        c.addEventListener('mouseenter',function(){cur.classList.add('view');});c.addEventListener('mouseleave',function(){cur.classList.remove('view');});
      });
      d.querySelectorAll('a:not(.card a), button, summary').forEach(function(a){
        a.addEventListener('mouseenter',function(){if(!cur.classList.contains('view')){cur.classList.add('link');}});a.addEventListener('mouseleave',function(){cur.classList.remove('link');});
      });
    }

    html.classList.remove('mp');
    window.addEventListener('load',function(){ST.refresh();});
    d.querySelectorAll('details').forEach(function(x){x.addEventListener('toggle',function(){ST.refresh();});});
  }
})();
