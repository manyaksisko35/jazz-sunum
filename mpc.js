(function(){
var sec=document.getElementById('sampling');if(!sec)return;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var cv=document.createElement('canvas');cv.className='mpcbg';cv.setAttribute('aria-hidden','true');sec.insertBefore(cv,sec.firstChild);
var api=null,loading=null,visible=false;
function boot(){
  if(loading)return loading;
  loading=import('./vendor/mask3d.js').then(function(m){
    if(!m.webglOK())throw new Error('nowebgl');
    return m.createMpc(cv,{url:'models/mpc-one-plus.glb',dracoPath:'vendor/draco/',still:reduce});
  }).then(function(a){
    api=a;(window.requestIdleCallback||function(f){setTimeout(f,200)})(function(){a.renderOnce();cv.classList.add('on');if(visible&&!reduce)a.start()});return a;
  }).catch(function(){cv.remove();return null});
  return loading;
}
new IntersectionObserver(function(es){if(es[0].isIntersecting){boot();this.disconnect()}},{rootMargin:'800px 0px'}).observe(sec);
new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(!api)return;if(visible&&!reduce)api.start();else api.stop()},{threshold:.05}).observe(sec);
})();
