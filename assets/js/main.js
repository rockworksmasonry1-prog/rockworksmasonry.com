
// Mobile nav
document.addEventListener('DOMContentLoaded',function(){
  var t=document.querySelector('.nav-toggle'),n=document.querySelector('.main-nav');
  if(t&&n){t.addEventListener('click',function(){n.classList.toggle('open');});}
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
