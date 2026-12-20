(function(){
var box=document.querySelector('#sampling .photo.mpcbox');if(!box)return;
var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function lite(){return root.classList.contains('lite')}
var cv=null,api=null,loading=null,visible=false;
function boot(){
  if(lite()){sprite();return loading}
  if(loading)return loading;
  loading=import('./vendor/mask3d.js').then(function(m){
    if(!m.webglOK())throw new Error('nowebgl');
    cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');box.appendChild(cv);
    return m.createMpc(cv,{url:'models/mpc-one-plus.glb',dracoPath:'vendor/draco/',still:reduce});
  }).then(function(a){
    api=a;(window.requestIdleCallback||function(f){setTimeout(f,200)})(function(){
      if(lite())return;spin();a.renderOnce();cv.classList.add('on');box.classList.add('live');if(visible&&!reduce)a.start()});return a;
  }).catch(function(){if(cv)cv.remove();cv=null;sprite();return null});
  return loading;
}
var sp=false,sc=null,sx=null,fr=[],NF=24,ang=0,shown=-1,ticking=false,lastT=0,drag=null;
function draw(){var i=((Math.round(ang)%NF)+NF)%NF,im=fr[i];if(!im||!im.complete||!im.naturalWidth||i===shown)return;shown=i;sx.clearRect(0,0,sc.width,sc.height);sx.drawImage(im,0,0,sc.width,sc.height)}
function tick(){if(ticking||!sc)return;ticking=true;lastT=performance.now();requestAnimationFrame(function f(n){
  if(!visible||!sc){ticking=false;return}
  var dt=Math.min(.05,(n-lastT)/1000);lastT=n;
  if(!drag){if(T>.85&&!reduce)ang+=dt*2;else if(T<.3&&ang!==0)ang=0}
  draw();requestAnimationFrame(f)})}
function sprite(){if(sp||reduce&&false)return;sp=true;
  sc=document.createElement('canvas');sc.width=600;sc.height=492;sc.setAttribute('aria-hidden','true');sx=sc.getContext('2d');box.appendChild(sc);
  for(var i=0;i<NF;i++){var im=new Image();im.decoding='async';im.src='img/mpc-spin/'+(i<10?'0':'')+i+'.webp';fr.push(im)}
  fr[0].onload=function(){draw();sc.classList.add('on');box.classList.add('live')};
  sc.addEventListener('pointerdown',function(e){drag={x:e.clientX,a:ang};try{sc.setPointerCapture(e.pointerId)}catch(_){}});
  sc.addEventListener('pointermove',function(e){if(drag){ang=drag.a-(e.clientX-drag.x)/18;draw()}});
  var up=function(){drag=null};sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
  if(visible)tick()}
var sec=document.getElementById('sampling'),sr=box.parentNode,sl=sec&&sec.querySelector('.sl'),T=0;
function fly(){var w=innerWidth;if(w<=860){box.style.transform='';if(sl)sl.style.opacity='';T=1;return}
var q=sr.getBoundingClientRect(),t=(innerHeight-q.top)/(innerHeight*.7);t=t<0?0:t>1?1:t;t=t*t*(3-2*t);T=t;
var dx=(q.left+q.width/2)-w/2;
box.style.transform='translate3d('+(-(1-t)*dx).toFixed(1)+'px,0,0) scale('+(1+.22*(1-t)).toFixed(3)+')';
if(sl)sl.style.opacity=(.12+.88*t).toFixed(2)}
function spin(){fly();if(!api)return;api.setSpin(T>.85?1:0)}
var tk=false;addEventListener('resize',fly);fly();addEventListener('scroll',function(){if(tk||!visible)return;tk=true;requestAnimationFrame(function(){tk=false;spin()})},{passive:true});
function down(){if(api)api.stop();if(cv)cv.classList.remove('on');box.classList.remove('live')}
addEventListener('lite',function(){down();sprite()});
new IntersectionObserver(function(es){if(es[0].isIntersecting){boot();this.disconnect()}},{rootMargin:'700px 0px'}).observe(box);
new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(sp&&visible){fly();tick()}if(!api||lite())return;if(visible&&!reduce){spin();api.start()}else api.stop()},{threshold:.05}).observe(box);
})();
