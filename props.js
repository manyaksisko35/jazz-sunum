(function(){
var slots=[].slice.call(document.querySelectorAll('.m3slot'));if(!slots.length)return;
var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function lt(){return root.classList.contains('lite')}
var api=null,cv=null,tried=false,vis=new Map();
function boot(){
  if(tried||lt())return;tried=true;
  import('./vendor/mask3d.js').then(function(mod){
    if(!mod.webglOK())return;
    cv=document.createElement('canvas');cv.className='props3d';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
    api=mod.createProps(cv,slots.map(function(el){return {el:el,kind:el.getAttribute('data-kind')}}),{still:reduce,dracoPath:'vendor/draco/'});
    vis.forEach(function(v,el){api.setVisible(el,v)});
  }).catch(function(){if(cv)cv.remove();api=null});
}
var io=new IntersectionObserver(function(es){es.forEach(function(e){vis.set(e.target,e.isIntersecting);if(api)api.setVisible(e.target,e.isIntersecting)})},{rootMargin:'60px 0px'});
slots.forEach(function(s){io.observe(s)});
new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){boot();this.disconnect()}},{rootMargin:'900px 0px'}).observe(slots[0]);
addEventListener('lite',function(){if(api){api.dispose();api=null}if(cv){cv.remove();cv=null}});
})();
