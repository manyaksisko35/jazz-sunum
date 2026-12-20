(function(){
var box=document.querySelector('#sampling .photo.mpcbox');if(!box)return;
var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function lite(){return root.classList.contains('lite')}
var cv=null,api=null,loading=null,visible=false;
function boot(){
  if(loading||lite())return loading;
  loading=import('./vendor/mask3d.js').then(function(m){
    if(!m.webglOK())throw new Error('nowebgl');
    cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');box.appendChild(cv);
    return m.createMpc(cv,{url:'models/mpc-one-plus.glb',dracoPath:'vendor/draco/',still:reduce});
  }).then(function(a){
    api=a;(window.requestIdleCallback||function(f){setTimeout(f,200)})(function(){
      if(lite())return;spin();a.renderOnce();cv.classList.add('on');box.classList.add('live');if(visible&&!reduce)a.start()});return a;
  }).catch(function(){if(cv)cv.remove();return null});
  return loading;
}
function spin(){if(!api)return;var r=box.getBoundingClientRect();api.setSpin(r.top<innerHeight*.55?1:0)}
var tk=false;addEventListener('scroll',function(){if(tk||!api||!visible)return;tk=true;requestAnimationFrame(function(){tk=false;spin()})},{passive:true});
function down(){if(api)api.stop();if(cv)cv.classList.remove('on');box.classList.remove('live')}
addEventListener('lite',down);
new IntersectionObserver(function(es){if(es[0].isIntersecting){boot();this.disconnect()}},{rootMargin:'700px 0px'}).observe(box);
new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(!api||lite())return;if(visible&&!reduce){spin();api.start()}else api.stop()},{threshold:.05}).observe(box);
})();
